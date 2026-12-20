import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, Circle, MessageSquare, Plus, Send, Trash2, X } from 'lucide-react';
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

export default function WeddingDetailDrawer({ wedding, onClose, onUpdate, onDelete }) {
  const [commentText, setCommentText] = useState('');
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('other');

  if (!wedding) return null;

  const baseTasks = wedding.tasks || createDefaultTasks();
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
  const currentStore = wedding.store || 'kobe';
  const storeCfg = STORE_CONFIG[currentStore] || STORE_CONFIG.kobe;

  const updateTasks = (nextTasks) => onUpdate(wedding.id, { tasks: nextTasks });

  const handleTaskToggle = (taskId) =>
    updateTasks(tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)));

  const handleConfirmationToggle = (taskId) =>
    updateTasks(
      tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextState = t.confirmationState === '確定' ? '未確定' : '確定';
        return { ...t, confirmationState: nextState, completed: nextState === '確定' ? true : t.completed };
      })
    );

  const handleAddStatementTask = () => {
    const count = tasks.filter(isStatementTask).length;
    updateTasks([
      ...tasks,
      { id: `statement-${Date.now()}`, category: 'billing', label: `計算書 ${count + 1}回目`, completed: false, statusMode: 'statement', confirmationState: '未確定', dueDate: '', note: '', placeholder: '金額・送付メモ' }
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
        return { ...t, groomFamilyCount: nextGroom, brideFamilyCount: nextBride, note: parts.join(' / ') };
      })
    );

  const handleAddTask = (e) => {
    e.preventDefault();
    const trimmed = newTaskLabel.trim();
    if (!trimmed) return;
    updateTasks([
      ...tasks,
      { id: `custom-${Date.now()}`, category: newTaskCategory, label: trimmed, completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: 'メモを入力' }
    ]);
    setNewTaskLabel('');
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    onUpdate(wedding.id, {
      comments: [{ id: `c-${Date.now()}`, text: trimmed, createdAt: stamp }, ...(wedding.comments || [])]
    });
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/35 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-[#FAF8F5]">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${storeCfg.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${storeCfg.dot}`} />
                {storeCfg.label}
              </span>
              <span className="text-xs font-medium text-stone-500">{wedding.weddingDate || '挙式日未設定'}</span>
            </div>
            <h2 className="text-lg font-medium text-stone-900">{formatCoupleDisplay(wedding.groomName, wedding.brideName)}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onDelete(wedding.id)} className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50" title="削除">
              <Trash2 className="w-4 h-4" />
            </button>
            <button type="button" onClick={onClose} className="p-2 rounded-xl text-stone-500 hover:bg-stone-200/70">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <section className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/80 space-y-4">
            <div>
              <label className="block text-[11px] font-medium text-stone-500 mb-1.5">担当店舗（色分け）</label>
              <div className="inline-flex rounded-xl bg-white p-1 border border-stone-200 gap-1">
                {Object.entries(STORE_CONFIG).map(([key, cfg]) => (
                  <button key={key} type="button" onClick={() => onUpdate(wedding.id, { store: key })} className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${currentStore === key ? cfg.badge : 'text-stone-500 hover:bg-stone-50'}`}>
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
                <div key={field}>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">{label}</label>
                  <input type={type} value={wedding[field] || ''} onChange={(e) => onUpdate(wedding.id, { [field]: e.target.value })} placeholder={ph} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm" />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5">
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <button key={key} type="button" onClick={() => onUpdate(wedding.id, { status: key })} className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${wedding.status === key ? `${cfg.bg} ${cfg.text} ${cfg.border}` : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-100'}`}>
                    {cfg.label}
                  </button>
                ))}
              </div>
              <div className="text-xs font-medium text-stone-600">進捗率: <span className="text-stone-900 font-semibold">{progress}%</span></div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-500 mb-1">要確認memo</label>
              <textarea rows={2} value={wedding.memo || ''} onChange={(e) => onUpdate(wedding.id, { memo: e.target.value })} placeholder="注意点や確認事項を記入..." className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm" />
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
                <button key={field} type="button" onClick={() => onUpdate(wedding.id, { [field]: !wedding[field] })} className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition inline-flex items-center gap-1.5 ${wedding[field] ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-50'}`}>
                  {wedding[field] ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">業務チェックリスト（ToDo）</h3>
              <span className="text-xs text-slate-400">{tasks.filter((t) => t.completed).length} / {tasks.length} 完了</span>
            </div>

            {Object.entries(TASK_CATEGORIES).map(([catKey, catCfg]) => {
              const catTasks = tasks.filter((t) => t.category === catKey);
              if (!catTasks.length) return null;
              return (
                <div key={catKey} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${catCfg.badge}`}>{catCfg.label}</span>
                    <div className="flex items-center gap-2">
                      {catKey === 'billing' && (
                        <button type="button" onClick={handleAddStatementTask} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-medium transition">
                          <Plus className="w-3 h-3" />計算書を追加
                        </button>
                      )}
                      <span className="text-[11px] text-slate-400">{catTasks.filter((t) => t.completed).length}/{catTasks.length}</span>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {catTasks.map((task) => {
                      const statementRow = isStatementTask(task);
                      const overdueUnpaid = statementRow && isTaskOverdueUnpaid(task);
                      return (
                        <div key={task.id} className="px-4 py-3 flex flex-col gap-2 hover:bg-slate-50/60">
                          <div className="flex items-center justify-between gap-2">
                            <button type="button" onClick={() => handleTaskToggle(task.id)} className="flex items-center gap-2.5 text-left min-w-0">
                              {task.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> : <Circle className="w-5 h-5 text-slate-300 shrink-0" />}
                              <span className={`text-sm font-medium truncate ${task.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{task.label}</span>
                            </button>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {overdueUnpaid && <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">未入金</span>}
                              {task.statusMode === 'confirmation' && (
                                <button type="button" onClick={() => handleConfirmationToggle(task.id)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${task.confirmationState === '確定' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                  {task.confirmationState || '未確定'}
                                </button>
                              )}
                              {(task.id.startsWith('custom-') || task.id.startsWith('statement-')) && (
                                <button type="button" onClick={() => updateTasks(tasks.filter((t) => t.id !== task.id))} className="p-1 text-slate-300 hover:text-rose-500">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pl-7">
                            <span className="text-xs font-bold text-slate-400">→</span>
                            {task.statusMode === 'family' ? (
                              <div className="flex flex-wrap items-center gap-2 flex-1">
                                {[['groom', '新郎家', 'groomFamilyCount'], ['bride', '新婦家', 'brideFamilyCount']].map(([side, label, key]) => (
                                  <label key={side} className="inline-flex items-center gap-1.5 text-xs text-stone-600 bg-[#FAF8F5] border border-stone-200 rounded-lg px-2.5 py-1">
                                    <span>{label}</span>
                                    <input type="number" min="0" value={task[key] ?? ''} onChange={(e) => handleFamilyCountChange(task.id, side, e.target.value)} placeholder="0" className="w-14 px-1.5 py-0.5 rounded border border-stone-300 bg-white text-xs text-right" />
                                    <span>人</span>
                                  </label>
                                ))}
                              </div>
                            ) : statementRow ? (
                              <div className="flex flex-wrap items-center gap-2 flex-1">
                                <label className="inline-flex items-center gap-1.5 text-xs text-stone-600 bg-[#FAF8F5] border border-stone-200 rounded-lg px-2 py-1">
                                  <span>期日</span>
                                  <input type="date" value={task.dueDate || ''} onChange={(e) => updateTasks(tasks.map((t) => (t.id === task.id ? { ...t, dueDate: e.target.value } : t)))} className="bg-transparent text-xs text-stone-800 focus:outline-none" />
                                </label>
                                <input type="text" value={task.note || ''} onChange={(e) => updateTasks(tasks.map((t) => (t.id === task.id ? { ...t, note: e.target.value } : t)))} placeholder={task.placeholder || '金額・送付メモ'} className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-300" />
                              </div>
                            ) : (
                              <input type="text" value={task.note || ''} onChange={(e) => updateTasks(tasks.map((t) => (t.id === task.id ? { ...t, note: e.target.value } : t)))} placeholder={task.placeholder || 'メモ・名前を入力'} className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2 pt-1">
              <select value={newTaskCategory} onChange={(e) => setNewTaskCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
                {Object.entries(TASK_CATEGORIES).map(([k, cfg]) => <option key={k} value={k}>{cfg.label}</option>)}
              </select>
              <input type="text" value={newTaskLabel} onChange={(e) => setNewTaskLabel(e.target.value)} placeholder="追加するToDo名" className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shrink-0">ToDo追加</button>
            </form>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-slate-500" />申し送り・共有メモ
            </h3>
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="共有したい連絡事項を入力..." className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-1.5">
                <Send className="w-4 h-4" />送信
              </button>
            </form>
            <div className="space-y-2">
              {(wedding.comments || []).length === 0 ? (
                <p className="text-xs text-slate-400 py-3">申し送り履歴はまだありません。</p>
              ) : (
                (wedding.comments || []).map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                    <p className="text-sm text-slate-800">{c.text}</p>
                    <p className="text-[11px] text-slate-400">{c.createdAt}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
