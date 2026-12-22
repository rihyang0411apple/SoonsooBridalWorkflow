import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  X
} from 'lucide-react';
import {
  calculateProgress,
  createDefaultTasks,
  formatCoupleDisplay,
  isStatementTask,
  isTaskOverdueUnpaid,
  STATUS_CONFIG,
  STORE_CONFIG,
  TASK_CATEGORIES
} from '../constants/bridal';

const normalizeCategories = (categories) => {
  if (Array.isArray(categories)) {
    return categories.map((cat) => ({
      id: cat.id,
      label: cat.label,
      badge: cat.badge || 'bg-slate-100 text-slate-700 border-slate-200'
    }));
  }
  return Object.entries(categories || {}).map(([id, cfg]) => ({
    id,
    label: cfg.label,
    badge: cfg.badge || 'bg-slate-100 text-slate-700 border-slate-200'
  }));
};

const cloneWedding = (w) => {
  if (!w) return null;
  if (typeof structuredClone === 'function') {
    return structuredClone(w);
  }
  return JSON.parse(JSON.stringify(w));
};

const COSTUME_SCENES = ['', '挙式', '披露宴①', '披露宴②', '披露宴③', '撮影', 'その他'];
const COSTUME_TYPES = ['古典', '唐衣', 'チョゴリ', 'その他'];

const normalizeCostumeInfo = (costumeInfo) => {
  if (!costumeInfo || typeof costumeInfo !== 'object') {
    return { groomItems: [], brideItems: [], note: '' };
  }
  return {
    groomItems: Array.isArray(costumeInfo.groomItems) ? costumeInfo.groomItems : [],
    brideItems: Array.isArray(costumeInfo.brideItems) ? costumeInfo.brideItems : [],
    note: costumeInfo.note || ''
  };
};

const EMPTY_SECTIONS = {
  rehearsalDocs: [],
  scheduleNote: '',
  delivery: {
    method: '',
    destination: '',
    shipDate: '',
    arriveDate: '',
    note: ''
  },
  billing: {
    estimateDone: false,
    paid: false,
    dueDate: '',
    statementItems: [],
    note: ''
  },
  guests: {
    rental: {
      groomCount: 0,
      groomNames: [],
      brideCount: 0,
      brideNames: []
    },
    hairMakeup: {
      groomCount: 0,
      brideCount: 0,
      note: ''
    }
  },
  arrangements: {
    staff: '',
    mainHairMakeup: '',
    familyHairMakeup: '',
    other: ''
  },
  infoSharing: {
    toCouple: { done: false, date: '', note: '' },
    toGuests: { done: false, date: '', note: '' },
    toHairMakeup: { done: false, date: '', note: '' },
    venueLogs: []
  }
};

const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

function AccordionCard({ title, badge, isOpen, onToggle, children }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-[#FAF8F5] overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-stone-100/70 transition"
      >
        <div className="flex items-center gap-2 min-w-0">
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-stone-500 shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-stone-500 shrink-0" />
          )}
          <span className="text-xs font-bold text-slate-800 truncate">{title}</span>
          {badge ? (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600 shrink-0">
              {badge}
            </span>
          ) : null}
        </div>
        <span className="text-[11px] text-stone-400 shrink-0">
          {isOpen ? '閉じる' : '開く'}
        </span>
      </button>
      {isOpen && (
        <div className="px-4 pb-4 pt-3 space-y-3 border-t border-stone-200/80">
          {children}
        </div>
      )}
    </section>
  );
}

export default function WeddingDetailDrawer({ wedding, onClose, onUpdate, onDelete }) {
  const [draftWedding, setDraftWedding] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('other');
  const [collapsedCategories, setCollapsedCategories] = useState(() => {
    const initial = {};
    normalizeCategories(TASK_CATEGORIES).forEach((cat) => {
      initial[cat.id] = true;
    });
    return initial;
  });

  // 追加セクションの折りたたみ（初期はすべて閉じた状態）
  const [openSections, setOpenSections] = useState({
    costume: false,
    schedule: false,
    delivery: false,
    billing: false,
    guests: false,
    arrangements: false,
    infoSharing: false
  });

  useEffect(() => {
    if (!wedding) {
      setDraftWedding(null);
      setIsDirty(false);
      setCommentText('');
      return;
    }
    const cloned = cloneWedding(wedding);
    if (!cloned.drawerSections) {
      cloned.drawerSections = cloneWedding(EMPTY_SECTIONS);
    }
    setDraftWedding(cloned);
    setIsDirty(false);
    setCommentText('');
  }, [wedding?.id]);

  if (!wedding || !draftWedding) return null;

  const categories = normalizeCategories(TASK_CATEGORIES);

  const baseTasks = draftWedding.tasks || createDefaultTasks();
  const tasks = [
    ...baseTasks,
    ...(!baseTasks.some((t) => t.id === 'statement_issue')
      ? [{ id: 'statement_issue', category: 'billing', label: '計算書', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '発行回・期日メモ' }]
      : []),
    ...(!baseTasks.some((t) => t.id === 'payment_confirm')
      ? [{ id: 'payment_confirm', category: 'billing', label: '入金確認', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '着金日・メモ' }]
      : [])
  ];

  const progress = calculateProgress(tasks);
  const currentStore = draftWedding.store || 'kobe';
  const storeCfg = STORE_CONFIG[currentStore] || STORE_CONFIG.kobe;
  const costumeInfo = normalizeCostumeInfo(draftWedding.costumeInfo);
  const sections = draftWedding.drawerSections || EMPTY_SECTIONS;

  const updateDraft = (patch) => {
    setDraftWedding((prev) => ({ ...prev, ...patch }));
    setIsDirty(true);
  };

  const updateSections = (updater) => {
    setDraftWedding((prev) => {
      const base = prev.drawerSections || EMPTY_SECTIONS;
      const next = typeof updater === 'function' ? updater(base) : { ...base, ...updater };
      return { ...prev, drawerSections: next };
    });
    setIsDirty(true);
  };

  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const updateTasks = (nextTasks) => updateDraft({ tasks: nextTasks });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { id, createdAt, ...payload } = draftWedding;
      await onUpdate(wedding.id, {
        ...payload,
        tasks
      });
      setIsDirty(false);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      const ok = window.confirm('編集内容は保存されませんが、閉じますか？');
      if (!ok) return;
    }
    setIsDirty(false);
    onClose();
  };

  const toggleCategory = (catId) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const allCollapsed =
    categories.length > 0 && categories.every((cat) => Boolean(collapsedCategories[cat.id]));

  const toggleAllCategories = () => {
    if (allCollapsed) {
      setCollapsedCategories({});
    } else {
      const next = {};
      categories.forEach((cat) => {
        next[cat.id] = true;
      });
      setCollapsedCategories(next);
    }
  };

  const handleTaskToggle = (taskId) =>
    updateTasks(tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)));

  const handleConfirmationToggle = (taskId) =>
    updateTasks(
      tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextState = t.confirmationState === '確定' ? '未確定' : '確定';
        return {
          ...t,
          confirmationState: nextState,
          completed: nextState === '確定' ? true : t.completed
        };
      })
    );

  const handleAddStatementTask = () => {
    const count = tasks.filter(isStatementTask).length;
    setCollapsedCategories((prev) => ({ ...prev, billing: false }));
    updateTasks([
      ...tasks,
      {
        id: `statement-${Date.now()}`,
        category: 'billing',
        label: `計算書 ${count + 1}回目`,
        completed: false,
        statusMode: 'statement',
        confirmationState: '未確定',
        dueDate: '',
        note: '',
        placeholder: '金額・送付メモ'
      }
    ]);
  };

  const handleFamilyCountChange = (taskId, side, value) =>
    updateTasks(
      tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextGroom = side === 'groom' ? value : (t.groomFamilyCount ?? '');
        const nextBride = side === 'bride' ? value : (t.brideFamilyCount ?? '');
        const parts = [];
        if (nextGroom !== '') parts.push(`新郎家${nextGroom}名`);
        if (nextBride !== '') parts.push(`新婦家${nextBride}名`);
        return {
          ...t,
          groomFamilyCount: nextGroom,
          brideFamilyCount: nextBride,
          note: parts.join(' / ')
        };
      })
    );

  const handleAddTask = (e) => {
    e.preventDefault();
    const trimmed = newTaskLabel.trim();
    if (!trimmed) return;
    setCollapsedCategories((prev) => ({ ...prev, [newTaskCategory]: false }));
    updateTasks([
      ...tasks,
      {
        id: `custom-${Date.now()}`,
        category: newTaskCategory,
        label: trimmed,
        completed: false,
        statusMode: 'simple',
        confirmationState: '未確定',
        note: '',
        placeholder: 'メモを入力'
      }
    ]);
    setNewTaskLabel('');
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    updateDraft({
      comments: [
        { id: `c-${Date.now()}`, text: trimmed, createdAt: stamp },
        ...(draftWedding.comments || [])
      ]
    });
    setCommentText('');
  };

  const updateCostumeInfo = (patch) =>
    updateDraft({
      costumeInfo: {
        ...costumeInfo,
        ...patch
      }
    });

  const renderCostumeSide = (sideKey, label) => {
    const items = costumeInfo[sideKey] || [];
    const setItems = (nextItems) => updateCostumeInfo({ [sideKey]: nextItems });

    const handleAdd = () =>
      setItems([
        ...items,
        {
          id: `${sideKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          scene: '',
          type: '古典',
          note: ''
        }
      ]);

    const handlePatch = (id, patch) =>
      setItems(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

    const handleRemove = (id) =>
      setItems(items.filter((item) => item.id !== id));

    return (
      <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-2.5 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700">
            {label}（{items.length}着）
          </span>
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 text-[11px] font-medium text-stone-700 transition"
          >
            <Plus className="w-3 h-3" />
            衣裳を追加
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-[11px] text-stone-400">
            未登録（「衣裳を追加」から1着ずつ入力）
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="p-2.5 rounded-lg bg-[#FAF8F5] border border-stone-200/80 space-y-2"
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-semibold text-stone-500 shrink-0 mr-0.5">
                    {idx + 1}着目
                  </span>
                  <select
                    value={item.scene || ''}
                    onChange={(e) => handlePatch(item.id, { scene: e.target.value })}
                    className="px-2 py-1 rounded-md border border-slate-300 bg-white text-xs text-stone-900"
                  >
                    {COSTUME_SCENES.map((scene) => (
                      <option key={scene || 'empty'} value={scene}>
                        {scene ? scene : 'シーン未選択'}
                      </option>
                    ))}
                  </select>
                  <select
                    value={item.type || '古典'}
                    onChange={(e) => handlePatch(item.id, { type: e.target.value })}
                    className="px-2 py-1 rounded-md border border-slate-300 bg-white text-xs text-stone-900"
                  >
                    {COSTUME_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    className="ml-auto p-1 text-stone-400 hover:text-rose-600 rounded"
                    title="この着を削除"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={item.note || ''}
                  onChange={(e) => handlePatch(item.id, { note: e.target.value })}
                  placeholder="自由記述（デザイン・色味・サイズ調整など）"
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs text-stone-900"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const billingItems = sections.billing?.statementItems || [];
  const billingTotal = billingItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const rehearsalDocs = sections.rehearsalDocs || [];
  const venueLogs = sections.infoSharing?.venueLogs || [];

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/35 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
        {/* ヘッダー */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-[#FAF8F5]">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${storeCfg.badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${storeCfg.dot}`} />
                {storeCfg.label}
              </span>
              <span className="text-xs font-medium text-stone-500">
                {draftWedding.weddingDate || '挙式日未設定'}
              </span>
              {isDirty && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  未保存の変更あり
                </span>
              )}
            </div>
            <h2 className="text-lg font-medium text-stone-900 truncate">
              {formatCoupleDisplay(draftWedding.groomName, draftWedding.brideName)}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onDelete(wedding.id)}
              className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50"
              title="削除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="p-2 rounded-xl text-stone-500 hover:bg-stone-200/70"
              title="キャンセルして閉じる"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 本体スクロール */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* 基本情報 */}
          <section className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/80 space-y-4">
            <div>
              <label className="block text-[11px] font-medium text-stone-500 mb-1.5">
                担当店舗（色分け）
              </label>
              <div className="inline-flex rounded-xl bg-white p-1 border border-stone-200 gap-1">
                {Object.entries(STORE_CONFIG).map(([key, cfg]) => (
