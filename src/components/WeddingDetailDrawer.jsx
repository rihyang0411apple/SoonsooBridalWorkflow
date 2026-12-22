import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import {
  calculateProgress,
  formatCoupleDisplay,
  STATUS_CONFIG,
  STORE_CONFIG
} from '../constants/bridal';
import DrawerAccordionSections from './DrawerAccordionSections';

const TODO_GROUPS = [
  {
    id: 'schedule',
    label: 'スケジュール',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    items: [
      { id: 'sched-venue-day', label: '当日スケジュール(会場 等)', placeholder: 'メモ' },
      { id: 'sched-ceremony', label: '式進行表(会場 等)', placeholder: 'メモ' },
      { id: 'sched-reception', label: '宴進行表(会場 等)', placeholder: 'メモ' },
      { id: 'sched-soonsu-day', label: '当日スケジュール（すんす作成分)', placeholder: 'メモ' },
      { id: 'sched-final-sheet', label: '婚礼スケジュール最終確認シート（すんす作成分）', placeholder: 'メモ' },
      { id: 'sched-family-hm', label: '親族ヘアメイクスケジュール(すんす作成分)', placeholder: 'メモ' }
    ]
  },
  {
    id: 'venue',
    label: '会場',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    items: [
      { id: 'venue-delivery', label: '搬入・郵送手配', placeholder: 'いつ・どこに（メモ）' },
      { id: 'venue-tel', label: '会場担当者とのTELメモ', placeholder: '自由入力' }
    ]
  },
  {
    id: 'sharing',
    label: '各所スケジュール共有',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    items: [
      { id: 'share-hm', label: 'ヘアメイクスタッフへ送付', placeholder: 'メモ' },
      { id: 'share-couple', label: '新郎新婦へ送付', placeholder: 'メモ' },
      { id: 'share-guests', label: '参列者へ送付', placeholder: 'メモ' },
      { id: 'share-other', label: 'その他', placeholder: 'メモ' }
    ]
  }
];

const EMPTY_SECTIONS = {
  arrangements: {
    soonsuStaff: '',
    mainHairMakeup: '',
    familyHairMakeup: '',
    other: ''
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
      brideCount: 0
    }
  },
  billing: {
    estimateNote: '',
    statements: []
  },
  rehearsal: {
    date: '',
    docStatus: 'undone'
  },
  remarks: ''
};

const cloneWedding = (w) => {
  if (!w) return null;
  if (typeof structuredClone === 'function') return structuredClone(w);
  return JSON.parse(JSON.stringify(w));
};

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

const createInitialTodoItems = (existingTasks) => {
  const existingMap = new Map(
    (Array.isArray(existingTasks) ? existingTasks : []).map((t) => [t.id, t])
  );
  const builtInIds = new Set(TODO_GROUPS.flatMap((g) => g.items.map((i) => i.id)));

  const base = TODO_GROUPS.flatMap((group) =>
    group.items.map((item) => {
      const saved = existingMap.get(item.id);
      return {
        id: item.id,
        category: group.id,
        label: item.label,
        placeholder: item.placeholder,
        completed: Boolean(saved?.completed),
        note: saved?.note || '',
        isCustom: false
      };
    })
  );

  const customs = (Array.isArray(existingTasks) ? existingTasks : [])
    .filter((t) => !builtInIds.has(t.id) && TODO_GROUPS.some((g) => g.id === t.category))
    .map((t) => ({
      id: t.id,
      category: t.category,
      label: t.label,
      placeholder: 'メモ',
      completed: Boolean(t.completed),
      note: t.note || '',
      isCustom: true
    }));

  return [...base, ...customs];
};

export default function WeddingDetailDrawer({ wedding, onClose, onUpdate, onDelete }) {
  const [draftWedding, setDraftWedding] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    schedule: false,
    venue: false,
    sharing: false
  });
  const [newTaskInputs, setNewTaskInputs] = useState({
    schedule: '',
    venue: '',
    sharing: ''
  });

  useEffect(() => {
    if (!wedding) {
      setDraftWedding(null);
      setIsDirty(false);
      return;
    }
    const cloned = cloneWedding(wedding);
    cloned.drawerSections = {
      ...cloneWedding(EMPTY_SECTIONS),
      ...(cloned.drawerSections || {})
    };
    cloned.tasks = createInitialTodoItems(cloned.tasks);
    setDraftWedding(cloned);
    setIsDirty(false);
  }, [wedding?.id]);

  if (!wedding || !draftWedding) return null;

  const tasks = draftWedding.tasks || [];
  const progress = calculateProgress(tasks);
  const currentStore = draftWedding.store || 'kobe';
  const storeCfg = STORE_CONFIG[currentStore] || STORE_CONFIG.kobe;
  const costumeInfo = normalizeCostumeInfo(draftWedding.costumeInfo);
  const sections = draftWedding.drawerSections || EMPTY_SECTIONS;

  const updateDraft = (patch) => {
    setDraftWedding((prev) => ({ ...prev, ...patch }));
    setIsDirty(true);
  };

  const updateCostumeInfo = (patch) =>
    updateDraft({ costumeInfo: { ...costumeInfo, ...patch } });

  const updateSections = (updater) => {
    setDraftWedding((prev) => {
      const base = prev.drawerSections || EMPTY_SECTIONS;
      const next = typeof updater === 'function' ? updater(base) : { ...base, ...updater };
      return { ...prev, drawerSections: next };
    });
    setIsDirty(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { id, createdAt, ...payload } = draftWedding;
      await onUpdate(wedding.id, { ...payload, tasks });
      setIsDirty(false);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm('編集内容は保存されませんが、閉じますか？')) return;
    setIsDirty(false);
    onClose();
  };

  const toggleGroup = (groupId) =>
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));

  const handleToggleTask = (taskId) =>
    updateDraft({
      tasks: tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    });

  const handleTaskNoteChange = (taskId, note) =>
    updateDraft({
      tasks: tasks.map((t) => (t.id === taskId ? { ...t, note } : t))
    });

  const handleAddTask = (groupId) => {
    const label = (newTaskInputs[groupId] || '').trim();
    if (!label) return;
    updateDraft({
      tasks: [
        ...tasks,
        {
          id: `todo-${groupId}-${Date.now()}`,
          category: groupId,
          label,
          placeholder: 'メモ',
          completed: false,
          note: '',
          isCustom: true
        }
      ]
    });
    setNewTaskInputs((prev) => ({ ...prev, [groupId]: '' }));
    setOpenGroups((prev) => ({ ...prev, [groupId]: true }));
  };

  const handleRemoveTask = (taskId) =>
    updateDraft({ tasks: tasks.filter((t) => t.id !== taskId) });

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/35 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
        {/* ヘッダー（そのまま） */}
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
          {/* 基本情報（そのまま） */}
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

          {/* 折りたたみセクション群 */}
          <DrawerAccordionSections
            costumeInfo={costumeInfo}
            onUpdateCostumeInfo={updateCostumeInfo}
            sections={sections}
            onUpdateSections={updateSections}
          />

          {/* TODO（すべて > 折りたたみ） */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">TODO</h3>
              <span className="text-xs text-slate-400">
                {tasks.filter((t) => t.completed).length} / {tasks.length} 完了
              </span>
            </div>

            {TODO_GROUPS.map((group) => {
              const groupTasks = tasks.filter((t) => t.category === group.id);
              const isOpen = Boolean(openGroups[group.id]);
              const doneCount = groupTasks.filter((t) => t.completed).length;

              return (
                <div
                  key={group.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isOpen}
                    className="w-full px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-left hover:bg-slate-100/70 transition"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border truncate ${group.badge}`}
                      >
                        {group.label}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {doneCount}/{groupTasks.length}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-slate-100">
                      {groupTasks.map((task) => (
                        <div key={task.id} className="px-4 py-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleTask(task.id)}
                              className="flex items-center gap-2.5 text-left min-w-0"
                            >
                              {task.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                              )}
                              <span
                                className={`text-sm font-medium ${
                                  task.completed
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-800'
                                }`}
                              >
                                {task.label}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveTask(task.id)}
                              className="p-1 text-slate-300 hover:text-rose-500 shrink-0"
                              title="削除"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2 pl-7">
                            <span className="text-xs font-bold text-slate-400">→</span>
                            <input
                              type="text"
                              value={task.note || ''}
                              onChange={(e) => handleTaskNoteChange(task.id, e.target.value)}
                              placeholder={task.placeholder || 'メモ'}
                              className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-300"
                            />
                          </div>
                        </div>
                      ))}

                      <div className="px-4 py-3 bg-[#FAF8F5] flex items-center gap-2">
                        <input
                          type="text"
                          value={newTaskInputs[group.id] || ''}
                          onChange={(e) =>
                            setNewTaskInputs((prev) => ({
                              ...prev,
                              [group.id]: e.target.value
                            }))
                          }
                          placeholder={`${group.label}にTODOを追加`}
                          className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddTask(group.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          追加
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* 備考欄（将来拡張用に残す） */}
          <section className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4 space-y-2">
            <label className="block text-xs font-bold text-slate-800">備考欄</label>
            <textarea
              rows={3}
              value={sections.remarks || ''}
              onChange={(e) =>
                updateSections((prev) => ({ ...prev, remarks: e.target.value }))
              }
              placeholder="今後の共有・メモ用に残せます..."
              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
            />
          </section>
        </div>

        {/* フッター */}
        <div className="px-6 py-4 border-t border-stone-200 bg-[#FAF8F5] flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSaving}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-stone-600 bg-white border border-stone-300 hover:bg-stone-100 disabled:opacity-60 transition"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-stone-900 hover:bg-stone-800 text-white disabled:opacity-60 transition"
          >
            {isSaving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}
