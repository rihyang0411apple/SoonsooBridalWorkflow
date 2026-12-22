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
<button
                    key={key}
                    type="button"
                    onClick={() => updateDraft({ store: key })}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                      currentStore === key ? cfg.badge : 'text-stone-500 hover:bg-stone-50'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                ['groomName', '新郎のお名前', 'text', '---'],
                ['brideName', '新婦のお名前', 'text', '---'],
                ['weddingDate', '挙式日', 'date', ''],
                ['venueName', '会場名', 'text', '会場名を入力']
              ].map(([field, label, type, ph]) => (
                <div key={field} className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    {label}
                  </label>
                  <input
                    type={type}
                    value={draftWedding[field] || ''}
                    onChange={(e) => updateDraft({ [field]: e.target.value })}
                    placeholder={ph}
                    className={`w-full max-w-full min-w-0 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-stone-900 ${
                      type === 'date' ? 'block appearance-none' : ''
                    }`}
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5">
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateDraft({ status: key })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      draftWedding.status === key
                        ? `${cfg.bg} ${cfg.text}${cfg.border}`
                        : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
              <div className="text-xs font-medium text-stone-600">
                進捗率: <span className="text-stone-900 font-semibold">{progress}%</span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                要確認memo
              </label>
              <textarea
                rows={2}
                value={draftWedding.memo || ''}
                onChange={(e) => updateDraft({ memo: e.target.value })}
                placeholder="注意点や確認事項を記入..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
              />
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-stone-500 inline-flex items-center gap-1 mr-1">
                <CalendarCheck className="w-3.5 h-3.5 text-stone-400" />
                挙式前チェック:
              </span>
              {[
                ['checkTwoWeeksBefore', '2週間前CHK'],
                ['checkOneWeekBefore', '1週間前CHK']
              ].map(([field, label]) => (
                <button
                  key={field}
                  type="button"
                  onClick={() => updateDraft({ [field]: !draftWedding[field] })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition inline-flex items-center gap-1.5 ${
                    draftWedding[field]
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {draftWedding[field] ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5" />
                  )}
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* 折り畳みセクション群 */}
          <div className="space-y-3">
            {/* 1. 衣裳 + リハーサル書類 */}
            <AccordionCard
              title="衣裳"
              badge={`新郎${costumeInfo.groomItems.length} / 新婦${costumeInfo.brideItems.length}`}
              isOpen={openSections.costume}
              onToggle={() => toggleSection('costume')}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {renderCostumeSide('groomItems', '新郎衣裳')}
                {renderCostumeSide('brideItems', '新婦衣裳')}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  全体メモ（返却日・小物・移動など）
                </label>
                <textarea
                  rows={2}
                  value={costumeInfo.note}
                  onChange={(e) => updateCostumeInfo({ note: e.target.value })}
                  placeholder="返却期限、ベール・アクセサリー、手配メモなど..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                />
              </div>

              <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">リハーサル書類</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSections((prev) => ({
                        ...prev,
                        rehearsalDocs: [
                          ...(prev.rehearsalDocs || []),
                          { id: uid('doc'), title: '', url: '', note: '' }
                        ]
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[11px] font-medium text-stone-700"
                  >
                    <Plus className="w-3 h-3" />
                    書類を追加
                  </button>
                </div>

                {rehearsalDocs.length === 0 ? (
                  <p className="text-[11px] text-stone-400">
                    無課金運用のためリンクURL・メモで追加できます
                  </p>
                ) : (
                  <div className="space-y-2">
                    {rehearsalDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-2.5 rounded-lg bg-[#FAF8F5] border border-stone-200 space-y-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={doc.title || ''}
                            onChange={(e) =>
                              updateSections((prev) => ({
                                ...prev,
                                rehearsalDocs: (prev.rehearsalDocs || []).map((d) =>
                                  d.id === doc.id ? { ...d, title: e.target.value } : d
                                )
                              }))
                            }
                            placeholder="書類名（例：リハーサル指示書）"
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-md border border-stone-300 bg-white text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSections((prev) => ({
                                ...prev,
                                rehearsalDocs: (prev.rehearsalDocs || []).filter((d) => d.id !== doc.id)
                              }))
                            }
                            className="text-[11px] text-rose-600 hover:underline shrink-0"
                          >
                            削除
                          </button>
                        </div>
                        <input
                          type="url"
                          value={doc.url || ''}
                          onChange={(e) =>
                            updateSections((prev) => ({
                              ...prev,
                              rehearsalDocs: (prev.rehearsalDocs || []).map((d) =>
                                d.id === doc.id ? { ...d, url: e.target.value } : d
                              )
                            }))
                          }
                          placeholder="リンクURL（任意）"
                          className="w-full px-2.5 py-1.5 rounded-md border border-stone-300 bg-white text-xs"
                        />
                        <input
                          type="text"
                          value={doc.note || ''}
                          onChange={(e) =>
                            updateSections((prev) => ({
                              ...prev,
                              rehearsalDocs: (prev.rehearsalDocs || []).map((d) =>
                                d.id === doc.id ? { ...d, note: e.target.value } : d
                              )
                            }))
                          }
                          placeholder="メモ"
                          className="w-full px-2.5 py-1.5 rounded-md border border-stone-300 bg-white text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </AccordionCard>

            {/* 2. スケジュール */}
            <AccordionCard
              title="スケジュール"
              isOpen={openSections.schedule}
              onToggle={() => toggleSection('schedule')}
            >
              <textarea
                rows={4}
                value={sections.scheduleNote || ''}
                onChange={(e) =>
                  updateSections((prev) => ({ ...prev, scheduleNote: e.target.value }))
                }
                placeholder="お客様対応・進行スケジュール"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
              />
            </AccordionCard>

            {/* 3. 搬入・郵送 */}
            <AccordionCard
              title="搬入・郵送"
              badge={sections.delivery?.method || null}
              isOpen={openSections.delivery}
              onToggle={() => toggleSection('delivery')}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={sections.delivery?.method || ''}
                  onChange={(e) =>
                    updateSections((prev) => ({
                      ...prev,
                      delivery: { ...prev.delivery, method: e.target.value }
                    }))
                  }
                  placeholder="搬入・郵送手配（例：宅急便 / 会場搬入）"
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                />
                <input
                  type="text"
                  value={sections.delivery?.destination || ''}
                  onChange={(e) =>
                    updateSections((prev) => ({
                      ...prev,
                      delivery: { ...prev.delivery, destination: e.target.value }
                    }))
                  }
                  placeholder="送り先・搬入先"
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                />
                <label className="text-[11px] text-slate-600 space-y-1">
                  <span>発送日</span>
                  <input
                    type="date"
                    value={sections.delivery?.shipDate || ''}
                    onChange={(e) =>
                      updateSections((prev) => ({
                        ...prev,
                        delivery: { ...prev.delivery, shipDate: e.target.value }
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-xs"
                  />
                </label>
                <label className="text-[11px] text-slate-600 space-y-1">
                  <span>到着・搬入予定日</span>
                  <input
                    type="date"
                    value={sections.delivery?.arriveDate || ''}
                    onChange={(e) =>
                      updateSections((prev) => ({
                        ...prev,
                        delivery: { ...prev.delivery, arriveDate: e.target.value }
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-xs"
                  />
                </label>
              </div>
              <textarea
                rows={2}
                value={sections.delivery?.note || ''}
                onChange={(e) =>
                  updateSections((prev) => ({
                    ...prev,
                    delivery: { ...prev.delivery, note: e.target.value }
                  }))
                }
                placeholder="伝票番号・搬入メモ"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
              />
            </AccordionCard>

            {/* 4. 請求関係 */}
            <AccordionCard
              title="請求関係"
              badge={sections.billing?.paid ? '入金済' : '未入金'}
              isOpen={openSections.billing}
              onToggle={() => toggleSection('billing')}
            >
              <div className="flex flex-wrap items-center gap-4 p-2.5 rounded-xl bg-white border border-stone-200">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={Boolean(sections.billing?.estimateDone)}
                    onChange={(e) =>
                      updateSections((prev) => ({
                        ...prev,
                        billing: { ...prev.billing, estimateDone: e.target.checked }
                      }))
                    }
                  />
                  見積書
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={Boolean(sections.billing?.paid)}
                    onChange={(e) =>
                      updateSections((prev) => ({
                        ...prev,
                        billing: { ...prev.billing, paid: e.target.checked }
                      }))
                    }
                  />
                  入金（済）
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 ml-auto">
                  <span>期日</span>
                  <input
                    type="date"
                    value={sections.billing?.dueDate || ''}
                    onChange={(e) =>
                      updateSections((prev) => ({
                        ...prev,
                        billing: { ...prev.billing, dueDate: e.target.value }
                      }))
                    }
                    className="px-2 py-1 rounded-lg border border-stone-300 text-xs"
                  />
                </label>
              </div>

              <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    計算書（合計 ¥{billingTotal.toLocaleString()}）
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSections((prev) => ({
                        ...prev,
                        billing: {
                          ...prev.billing,
                          statementItems: [
                            ...(prev.billing?.statementItems || []),
                            { id: uid('stmt'), label: '', amount: '', note: '' }
                          ]
                        }
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[11px] font-medium text-stone-700"
                  >
                    <Plus className="w-3 h-3" />
                    明細を追加
                  </button>
                </div>

                {billingItems.map((item) => (
                  <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={item.label || ''}
                      onChange={(e) =>
                        updateSections((prev) => ({
                          ...prev,
                          billing: {
                            ...prev.billing,
                            statementItems: (prev.billing?.statementItems || []).map((row) =>
                              row.id === item.id ? { ...row, label: e.target.value } : row
                            )
                          }
                        }))
                      }
                      placeholder="項目名"
                      className="sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
                    />
                    <input
                      type="number"
                      value={item.amount ?? ''}
                      onChange={(e) =>
                        updateSections((prev) => ({
                          ...prev,
                          billing: {
                            ...prev.billing,
                            statementItems: (prev.billing?.statementItems || []).map((row) =>
                              row.id === item.id ? { ...row, amount: e.target.value } : row
                            )
                          }
                        }))
                      }
                      placeholder="金額"
                      className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
                    />
                    <input
                      type="text"
                      value={item.note || ''}
                      onChange={(e) =>
                        updateSections((prev) => ({
                          ...prev,
                          billing: {
                            ...prev.billing,
                            statementItems: (prev.billing?.statementItems || []).map((row) =>
                              row.id === item.id ? { ...row, note: e.target.value } : row
                            )
                          }
                        }))
                      }
                      placeholder="メモ"
                      className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSections((prev) => ({
                          ...prev,
                          billing: {
                            ...prev.billing,
                            statementItems: (prev.billing?.statementItems || []).filter(
                              (row) => row.id !== item.id
                            )
                          }
                        }))
                      }
                      className="sm:col-span-1 text-[11px] text-rose-600 hover:underline text-right"
                    >
                      削除
                    </button>
                  </div>
                ))}
              </div>

              <textarea
                rows={2}
                value={sections.billing?.note || ''}
                onChange={(e) =>
                  updateSections((prev) => ({
                    ...prev,
                    billing: { ...prev.billing, note: e.target.value }
                  }))
                }
                placeholder="請求メモ（自由入力）"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
              />
            </AccordionCard>

            {/* 5. 参列者対応 */}
            <AccordionCard
              title="参列者対応"
              isOpen={openSections.guests}
              onToggle={() => toggleSection('guests')}
            >
              <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-3">
                <div className="text-xs font-bold text-slate-800">参列レンタル</div>
                {[
                  ['groom', '新郎家', 'groomCount', 'groomNames'],
                  ['bride', '新婦家', 'brideCount', 'brideNames']
                ].map(([sideKey, label, countKey, namesKey]) => {
                  const names = sections.guests?.rental?.[namesKey] || [];
                  return (
                    <div
                      key={sideKey}
                      className="space-y-2 p-2.5 rounded-lg bg-[#FAF8F5] border border-stone-200"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                          <span>{label}</span>
                          <input
                            type="number"
                            min={0}
                            value={sections.guests?.rental?.[countKey] ?? 0}
                            onChange={(e) =>
                              updateSections((prev) => ({
                                ...prev,
                                guests: {
                                  ...prev.guests,
                                  rental: {
                                    ...prev.guests.rental,
                                    [countKey]: Number(e.target.value) || 0
                                  }
                                }
                              }))
                            }
                            className="w-16 px-2 py-1 rounded-lg border border-stone-300 bg-white text-xs"
                          />
                          <span>人</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateSections((prev) => ({
                              ...prev,
                              guests: {
                                ...prev.guests,
                                rental: {
                                  ...prev.guests.rental,
                                  [namesKey]: [...(prev.guests.rental?.[namesKey] || []), '']
                                }
                              }
                            }))
                          }
                          className="px-2 py-1 rounded-lg border border-stone-300 bg-white text-[11px] text-stone-700"
                        >
                          + 名前を追加
                        </button>
                      </div>
                      {names.map((name, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={name}
                            onChange={(e) =>
                              updateSections((prev) => ({
                                ...prev,
                                guests: {
                                  ...prev.guests,
                                  rental: {
                                    ...prev.guests.rental,
                                    [namesKey]: (prev.guests.rental?.[namesKey] || []).map((n, i) =>
                                      i === idx ? e.target.value : n
                                    )
                                  }
                                }
                              }))
                            }
                            placeholder={`${label} 参列者名`}
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSections((prev) => ({
                                ...prev,
                                guests: {
                                  ...prev.guests,
                                  rental: {
                                    ...prev.guests.rental,
                                    [namesKey]: (prev.guests.rental?.[namesKey] || []).filter(
                                      (_, i) => i !== idx
                                    )
                                  }
                                }
                              }))
                            }
                            className="text-[11px] text-rose-600 hover:underline"
                          >
                            削除
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2">
                <div className="text-xs font-bold text-slate-800">参列ヘアメイク</div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="text-xs text-slate-700 flex items-center gap-2">
                    <span>新郎家</span>
                    <input
                      type="number"
                      min={0}
                      value={sections.guests?.hairMakeup?.groomCount ?? 0}
                      onChange={(e) =>
                        updateSections((prev) => ({
                          ...prev,
                          guests: {
                            ...prev.guests,
                            hairMakeup: {
                              ...prev.guests.hairMakeup,
                              groomCount: Number(e.target.value) || 0
                            }
                          }
                        }))
                      }
                      className="w-16 px-2 py-1 rounded-lg border border-stone-300 text-xs"
                    />
                    <span>人</span>
                  </label>
                  <label className="text-xs text-slate-700 flex items-center gap-2">
                    <span>新婦家</span>
                    <input
                      type="number"
                      min={0}
                      value={sections.guests?.hairMakeup?.brideCount ?? 0}
                      onChange={(e) =>
                        updateSections((prev) => ({
                          ...prev,
                          guests: {
                            ...prev.guests,
                            hairMakeup: {
                              ...prev.guests.hairMakeup,
                              brideCount: Number(e.target.value) || 0
                            }
                          }
                        }))
                      }
                      className="w-16 px-2 py-1 rounded-lg border border-stone-300 text-xs"
                    />
                    <span>人</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={sections.guests?.hairMakeup?.note || ''}
                  onChange={(e) =>
                    updateSections((prev) => ({
                      ...prev,
                      guests: {
                        ...prev.guests,
                        hairMakeup: { ...prev.guests.hairMakeup, note: e.target.value }
                      }
                    }))
                  }
                  placeholder="参列ヘアメイクメモ（名前・時間など）"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
                />
              </div>
            </AccordionCard>

            {/* 6. 手配 */}
            <AccordionCard
              title="手配"
              isOpen={openSections.arrangements}
              onToggle={() => toggleSection('arrangements')}
            >
              {[
                ['staff', 'すんすスタッフ'],
                ['mainHairMakeup', 'メインヘアメイク'],
                ['familyHairMakeup', '親族ヘアメイク'],
                ['other', 'その他']
              ].map(([key, label]) => (
                <label key={key} className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">{label}</span>
                  <input
                    type="text"
                    value={sections.arrangements?.[key] || ''}
                    onChange={(e) =>
                      updateSections((prev) => ({
                        ...prev,
                        arrangements: { ...prev.arrangements, [key]: e.target.value }
                      }))
                    }
                    placeholder={`${label}の担当・メモ`}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                  />
                </label>
              ))}
            </AccordionCard>

            {/* 7. 情報共有 */}
            <AccordionCard
              title="情報共有"
              badge={`TEL ${venueLogs.length}件`}
              isOpen={openSections.infoSharing}
              onToggle={() => toggleSection('infoSharing')}
            >
              {[
                ['toCouple', '新郎新婦へ送付'],
                ['toGuests', '参列者へ送付'],
                ['toHairMakeup', 'ヘアメイクスタッフへ送付']
              ].map(([key, label]) => {
                const row = sections.infoSharing?.[key] || { done: false, date: '', note: '' };
                return (
                  <div key={key} className="p-2.5 rounded-xl bg-white border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                        <input
                          type="checkbox"
                          checked={Boolean(row.done)}
                          onChange={(e) =>
                            updateSections((prev) => ({
                              ...prev,
                              infoSharing: {
                                ...prev.infoSharing,
                                [key]: { ...row, done: e.target.checked }
                              }
                            }))
                          }
                        />
                        {label}
                      </label>
                      <input
                        type="date"
                        value={row.date || ''}
                        onChange={(e) =>
                          updateSections((prev) => ({
                            ...prev,
                            infoSharing: {
                              ...prev.infoSharing,
                              [key]: { ...row, date: e.target.value }
                            }
                          }))
                        }
                        className="px-2 py-1 rounded-lg border border-stone-300 text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      value={row.note || ''}
                      onChange={(e) =>
                        updateSections((prev) => ({
                          ...prev,
                          infoSharing: {
                            ...prev.infoSharing,
                            [key]: { ...row, note: e.target.value }
                          }
                        }))
                      }
                      placeholder="送付方法・メモ"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
                    />
                  </div>
                );
              })}

              <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">会場担当とTEL</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSections((prev) => ({
                        ...prev,
                        infoSharing: {
                          ...prev.infoSharing,
                          venueLogs: [
                            ...(prev.infoSharing?.venueLogs || []),
                            { id: uid('tel'), date: '', note: '' }
                          ]
                        }
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[11px] font-medium text-stone-700"
                  >
                    + 履歴を追加
                  </button>
                </div>

                {venueLogs.map((log) => (
                  <div key={log.id} className="flex items-center gap-2">
                    <input
                      type="date"
                      value={log.date || ''}
                      onChange={(e) =>
                        updateSections((prev) => ({
                          ...prev,
                          infoSharing: {
                            ...prev.infoSharing,
                            venueLogs: (prev.infoSharing?.venueLogs || []).map((row) =>
                              row.id === log.id ? { ...row, date: e.target.value } : row
                            )
                          }
                        }))
                      }
                      className="px-2 py-1.5 rounded-lg border border-stone-300 text-xs shrink-0"
                    />
                    <input
                      type="text"
                      value={log.note || ''}
                      onChange={(e) =>
                        updateSections((prev) => ({
                          ...prev,
                          infoSharing: {
                            ...prev.infoSharing,
                            venueLogs: (prev.infoSharing?.venueLogs || []).map((row) =>
                              row.id === log.id ? { ...row, note: e.target.value } : row
                            )
                          }
                        }))
                      }
                      placeholder="担当者・連絡内容"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSections((prev) => ({
                          ...prev,
                          infoSharing: {
                            ...prev.infoSharing,
                            venueLogs: (prev.infoSharing?.venueLogs || []).filter(
                              (row) => row.id !== log.id
                            )
                          }
                        }))
                      }
                      className="text-[11px] text-rose-600 hover:underline shrink-0"
                    >
                      削除
                    </button>
                  </div>
                ))}
              </div>
            </AccordionCard>
          </div>

          {/* 業務チェックリスト（ToDo） */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-800">業務チェックリスト（ToDo）</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleAllCategories}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-600 transition"
                >
                  {allCollapsed ? 'すべて開く' : 'すべて閉じる'}
                </button>
                <span className="text-xs text-slate-400">
                  {tasks.filter((t) => t.completed).length} / {tasks.length} 完了
                </span>
              </div>
            </div>

            {categories.map((cat) => {
              const catTasks = tasks.filter(
                (t) => t.category === cat.id || t.category === cat.label
              );
              const isCollapsed = Boolean(collapsedCategories[cat.id]);

              return (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className="flex items-center gap-1.5 text-left min-w-0 flex-1"
                      aria-expanded={!isCollapsed}
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border truncate ${cat.badge}`}
                      >
                        {cat.label}
                      </span>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {cat.id === 'billing' && (
                        <button
                          type="button"
                          onClick={handleAddStatementTask}
                          className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                        >
                          <Plus className="w-3 h-3" />
                          計算書を追加
                        </button>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {catTasks.filter((t) => t.completed).length}/{catTasks.length}
                      </span>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <div className="divide-y divide-slate-100">
                      {catTasks.map((task) => {
                        const statementRow = isStatementTask(task);
                        const overdueUnpaid = statementRow && isTaskOverdueUnpaid(task);
                        return (
                          <div
                            key={task.id}
                            className="px-4 py-3 flex flex-col gap-2 hover:bg-slate-50/60"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleTaskToggle(task.id)}
                                className="flex items-center gap-2.5 text-left min-w-0"
                              >
                                {task.completed ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                                )}
                                <span
                                  className={`text-sm font-medium truncate ${
                                    task.completed
                                      ? 'line-through text-slate-400'
                                      : 'text-slate-800'
                                  }`}
                                >
                                  {task.label}
                                </span>
                              </button>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {overdueUnpaid && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                                    未入金
                                  </span>
                                )}
                                {task.statusMode === 'confirmation' && (
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmationToggle(task.id)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                                      task.confirmationState === '確定'
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-amber-50 text-amber-700 border-amber-200'
                                    }`}
                                  >
                                    {task.confirmationState || '未確定'}
                                  </button>
                                )}
                                {(task.id.startsWith('custom-') ||
                                  task.id.startsWith('statement-')) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateTasks(tasks.filter((t) => t.id !== task.id))
                                    }
                                    className="p-1 text-slate-300 hover:text-rose-500"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pl-7">
                              <span className="text-xs font-bold text-slate-400">→</span>
                              {task.statusMode === 'family' ? (
                                <div className="flex flex-wrap items-center gap-2 flex-1">
                                  {[
                                    ['groom', '新郎家', 'groomFamilyCount'],
                                    ['bride', '新婦家', 'brideFamilyCount']
                                  ].map(([side, label, key]) => (
                                    <label
                                      key={side}
                                      className="inline-flex items-center gap-1.5 text-xs text-stone-600 bg-[#FAF8F5] border border-stone-200 rounded-lg px-2.5 py-1"
                                    >
                                      <span>{label}</span>
                                      <input
                                        type="number"
                                        min="0"
                                        value={task[key] ?? ''}
                                        onChange={(e) =>
                                          handleFamilyCountChange(task.id, side, e.target.value)
                                        }
                                        placeholder="0"
                                        className="w-14 px-1.5 py-0.5 rounded border border-stone-300 bg-white text-xs text-right"
                                      />
                                      <span>人</span>
                                    </label>
                                  ))}
                                </div>
                              ) : statementRow ? (
                                <div className="flex flex-wrap items-center gap-2 flex-1">
                                  <label className="inline-flex items-center gap-1.5 text-xs text-stone-600 bg-[#FAF8F5] border border-stone-200 rounded-lg px-2 py-1">
                                    <span>期日</span>
                                    <input
                                      type="date"
                                      value={task.dueDate || ''}
                                      onChange={(e) =>
                                        updateTasks(
                                          tasks.map((t) =>
                                            t.id === task.id
                                              ? { ...t, dueDate: e.target.value }
                                              : t
                                          )
                                        )
                                      }
                                      className="bg-transparent text-xs text-stone-800 focus:outline-none min-w-0 max-w-full"
                                    />
                                  </label>
                                  <input
                                    type="text"
                                    value={task.note || ''}
                                    onChange={(e) =>
                                      updateTasks(
                                        tasks.map((t) =>
                                          t.id === task.id ? { ...t, note: e.target.value } : t
                                        )
                                      )
                                    }
                                    placeholder={task.placeholder || '金額・送付メモ'}
                                    className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-300"
                                  />
                                </div>
                              ) : (
                                <input
                                  type="text"
                                  value={task.note || ''}
                                  onChange={(e) =>
                                    updateTasks(
                                      tasks.map((t) =>
                                        t.id === task.id ? { ...t, note: e.target.value } : t
                                      )
                                    )
                                  }
                                  placeholder={task.placeholder || 'メモ・名前を入力'}
                                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2 pt-1">
              <select
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newTaskLabel}
                onChange={(e) => setNewTaskLabel(e.target.value)}
                placeholder="追加するToDo名"
                className="flex-1 px-
