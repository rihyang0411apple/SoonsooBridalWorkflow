import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Plus,
  X
} from 'lucide-react';
import { formatDateWithWeekday } from '../constants/bridal';

const GROOM_COSTUME_TYPES = ['古典', 'TX', 'スーツ', 'その他'];
const BRIDE_COSTUME_TYPES = ['チマチョゴリ', 'ドレス', '古典', 'その他']; // 必要に応じて調整
const COSTUME_SCENES = ['', '挙式', '披露宴①', '披露宴②', '披露宴③', '撮影', 'その他'];
const COSTUME_TYPES = ['古典', '唐衣', 'チョゴリ', 'その他'];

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
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600 truncate max-w-[180px] sm:max-w-[300px]">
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

function SegmentedTabs({ value, onChange, options }) {
  return (
    <div className="inline-flex rounded-lg bg-stone-100 p-0.5 border border-stone-200 shrink-0">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
              active
                ? 'bg-white text-slate-900 shadow-2xs border border-stone-200'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function DrawerAccordionSections({
  costumeInfo,
  onUpdateCostumeInfo,
  sections,
  onUpdateSections,
  todoGroups = [],
  tasks = [],
  onToggleTask,
  onTaskNoteChange,
  onAddTask,
  onRemoveTask
}) {
  const [openSections, setOpenSections] = useState({
    costume: false,
    arrangements: false,
    guests: false,
    billing: false,
    rehearsal: false,
    schedule: false,
    venue: false,
    sharing: false,
    remarks: false
  });

  const [newTaskInputs, setNewTaskInputs] = useState({
    schedule: '',
    venue: '',
    sharing: ''
  });

  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const renderCostumeSide = (sideKey, label) => {
    const items = costumeInfo[sideKey] || [];
    const setItems = (nextItems) => onUpdateCostumeInfo({ [sideKey]: nextItems });
    const typeOptions =
      sideKey === 'groomItems' ? GROOM_COSTUME_TYPES : COSTUME_TYPES;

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
                    {typeOptions.map((type) => (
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

  const rental = sections.guests?.rental || {
    groomCount: 0,
    groomNames: [],
    brideCount: 0,
    brideNames: []
  };
  const hairMakeup = sections.guests?.hairMakeup || {
    groomCount: 0,
    brideCount: 0
  };
  const statements = sections.billing?.statements || [];
  const rehearsal = sections.rehearsal || { date: '', docStatus: 'undone' };

  const handleRentalCountChange = (countKey, _namesKey, rawValue) => {
    const nextCount = Math.max(0, Number(rawValue) || 0);
    onUpdateSections((prev) => ({
      ...prev,
      guests: {
        ...prev.guests,
        rental: {
          ...(prev.guests?.rental || {}),
          [countKey]: nextCount
        }
      }
    }));
  };

  const handleAddGroupTask = (groupId) => {
    const label = (newTaskInputs[groupId] || '').trim();
    if (!label) return;
    onAddTask(groupId, label);
    setNewTaskInputs((prev) => ({ ...prev, [groupId]: '' }));
    setOpenSections((prev) => ({ ...prev, [groupId]: true }));
  };

  return (
    <div className="space-y-3">
      {/* 1. 衣裳 */}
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
            value={costumeInfo.note || ''}
            onChange={(e) => onUpdateCostumeInfo({ note: e.target.value })}
            placeholder="返却期限、ベール・アクセサリー、手配メモなど..."
            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
          />
        </div>
      </AccordionCard>

      {/* 2. 手配 */}
      {(() => {
        const arr = sections?.arrangements || {};
        const confirmed = sections?.arrangementConfirmed || {};
        const badges = [
          arr.soonsooStaff?.trim()
            ? `${confirmed.soonsooStaff ? '✓' : ''}${arr.soonsooStaff.trim()}`
            : null,
          arr.mainHairMakeup?.trim()
            ? `${confirmed.mainHairMakeup ? '✓' : ''}${arr.mainHairMakeup.trim()}`
            : null,
          arr.familyHairMakeup?.trim()
            ? `${confirmed.familyHairMakeup ? '✓' : ''}${arr.familyHairMakeup.trim()}`
            : null,
          arr.other?.trim() ? arr.other.trim() : null
        ].filter(Boolean);

        return (
          <AccordionCard
            title="手配"
            badge={badges.length ? badges.join(' / ') : null}
            isOpen={openSections.arrangements}
            onToggle={() => toggleSection('arrangements')}
          >
            {[
              ['soonsooStaff', '出張すんすスタッフ'],
              ['mainHairMakeup', 'メインヘアメイク'],
              ['familyHairMakeup', '親族ヘアメイク'],
              ['other', 'その他']
            ].map(([key, label]) => {
              const canConfirm = [
                'soonsooStaff',
                'mainHairMakeup',
                'familyHairMakeup'
              ].includes(key);
              const isConfirmed = Boolean(sections.arrangementConfirmed?.[key]);

              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-700">
                      {label}
                    </span>
                    {canConfirm && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSections((prev) => ({
                            ...prev,
                            arrangementConfirmed: {
                              ...(prev.arrangementConfirmed || {}),
                              [key]: !prev.arrangementConfirmed?.[key]
                            }
                          }))
                        }
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition ${
                          isConfirmed
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {isConfirmed ? '確定済み' : '確定'}
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={sections.arrangements?.[key] || ''}
                    onChange={(e) =>
                      onUpdateSections((prev) => ({
                        ...prev,
                        arrangements: {
                          ...(prev.arrangements || {}),
                          [key]: e.target.value
                        }
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                  />
                </div>
              );
            })}
          </AccordionCard>
        );
      })()}

      {/* 3. 参列者対応 */}
      <AccordionCard
        title="参列者対応"
        badge={`レンタル ${Number(rental.groomCount || 0) + Number(rental.brideCount || 0)}名`}
        isOpen={openSections.guests}
        onToggle={() => toggleSection('guests')}
      >
        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-3">
          <div className="text-xs font-bold text-slate-800">参列レンタル</div>
          {[
            ['新郎家', 'groomCount', 'groomNames'],
            ['新婦家', 'brideCount', 'brideNames']
          ].map(([label, countKey, namesKey]) => {
            const count = Number(rental[countKey] || 0);
            const names = Array.isArray(rental[namesKey]) ? rental[namesKey] : [];

            const handleAddName = () => {
              onUpdateSections((prev) => {
                const curRental = prev.guests?.rental || {};
                const curNames = Array.isArray(curRental[namesKey]) ? curRental[namesKey] : [];
                return {
                  ...prev,
                  guests: {
                    ...prev.guests,
                    rental: {
                      ...curRental,
                      [namesKey]: [...curNames, '']
                    }
                  }
                };
              });
            };

            const handleRemoveName = (targetIdx) => {
              onUpdateSections((prev) => {
                const curRental = prev.guests?.rental || {};
                const curNames = Array.isArray(curRental[namesKey]) ? curRental[namesKey] : [];
                return {
                  ...prev,
                  guests: {
                    ...prev.guests,
                    rental: {
                      ...curRental,
                      [namesKey]: curNames.filter((_, i) => i !== targetIdx)
                    }
                  }
                };
              });
            };

            return (
              <div
                key={countKey}
                className="space-y-2 p-2.5 rounded-lg bg-[#FAF8F5] border border-stone-200"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <span>{label}</span>
                    <input
                      type="number"
                      min={0}
                      value={count}
                      onChange={(e) => handleRentalCountChange(countKey, namesKey, e.target.value)}
                      className="w-16 px-2 py-1 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                    <span>人</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddName}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-[11px] font-medium text-stone-700"
                  >
                    <Plus className="w-3 h-3" />
                    名前を追加
                  </button>
                </div>

                {names.length > 0 && (
                  <div className="space-y-1.5">
                    {names.map((name, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={name}
                          onChange={(e) =>
                            onUpdateSections((prev) => {
                              const curRental = prev.guests?.rental || {};
                              const curNames = Array.isArray(curRental[namesKey])
                                ? [...curRental[namesKey]]
                                : [];
                              curNames[idx] = e.target.value;
                              return {
                                ...prev,
                                guests: {
                                  ...prev.guests,
                                  rental: {
                                    ...curRental,
                                    [namesKey]: curNames
                                  }
                                }
                              };
                            })
                          }
                          placeholder={`${label} ${idx + 1}人目のお名前`}
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveName(idx)}
                          className="p-1 text-stone-400 hover:text-rose-600 shrink-0"
                          title="削除"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2">
          <div className="text-xs font-bold text-slate-800">参列ヘアメイク</div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ['新郎家', 'groomCount'],
              ['新婦家', 'brideCount']
            ].map(([label, key]) => (
              <label key={key} className="text-xs text-slate-700 flex items-center gap-2">
                <span>{label}</span>
                <input
                  type="number"
                  min={0}
                  value={hairMakeup[key] ?? 0}
                  onChange={(e) =>
                    onUpdateSections((prev) => ({
                      ...prev,
                      guests: {
                        ...prev.guests,
                        hairMakeup: {
                          ...prev.guests?.hairMakeup,
                          [key]: Math.max(0, Number(e.target.value) || 0)
                        }
                      }
                    }))
                  }
                  className="w-16 px-2 py-1 rounded-lg border border-stone-300 text-xs"
                />
                <span>人</span>
              </label>
            ))}
          </div>
        </div>
      </AccordionCard>

      {/* 4. 請求関係 */}
      <AccordionCard
        title="請求関係"
        badge={`計算書 ${statements.length}件`}
        isOpen={openSections.billing}
        onToggle={() => toggleSection('billing')}
      >
        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2">
          <div className="text-xs font-bold text-slate-800">見積書</div>
          <textarea
            rows={2}
            value={sections.billing?.estimateNote || ''}
            onChange={(e) =>
              onUpdateSections((prev) => ({
                ...prev,
                billing: { ...prev.billing, estimateNote: e.target.value }
              }))
            }
            placeholder="見積書メモ（自由記入）"
            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
          />
        </div>

        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">計算書</span>
            <button
              type="button"
              onClick={() =>
                onUpdateSections((prev) => ({
                  ...prev,
                  billing: {
                    ...prev.billing,
                    statements: [
                      ...(prev.billing?.statements || []),
                      { id: uid('stmt'), note: '', dueDate: '', paymentStatus: 'unpaid' }
                    ]
                  }
                }))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[11px] font-medium text-stone-700"
            >
              <Plus className="w-3 h-3" />
              計算書を追加
            </button>
          </div>

          {statements.length === 0 ? (
            <p className="text-[11px] text-stone-400">
              「計算書を追加」からセットで追加できます
            </p>
          ) : (
            <div className="space-y-2">
              {statements.map((stmt, idx) => (
                <div
                  key={stmt.id}
                  className="p-2.5 rounded-lg bg-[#FAF8F5] border border-stone-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-semibold text-stone-600">
                      計算書 {idx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <SegmentedTabs
                        value={stmt.paymentStatus || 'unpaid'}
                        onChange={(val) =>
                          onUpdateSections((prev) => ({
                            ...prev,
                            billing: {
                              ...prev.billing,
                              statements: (prev.billing?.statements || []).map((row) =>
                                row.id === stmt.id ? { ...row, paymentStatus: val } : row
                              )
                            }
                          }))
                        }
                        options={[
                          { value: 'unpaid', label: '未入金' },
                          { value: 'paid', label: '入金済' }
                        ]}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSections((prev) => ({
                            ...prev,
                            billing: {
                              ...prev.billing,
                              statements: (prev.billing?.statements || []).filter(
                                (row) => row.id !== stmt.id
                              )
                            }
                          }))
                        }
                        className="text-[11px] text-rose-600 hover:underline"
                      >
                        削除
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-600 shrink-0">
                      <span>期日</span>
                      <input
                        type="date"
                        value={stmt.dueDate || ''}
                        onChange={(e) =>
                          onUpdateSections((prev) => ({
                            ...prev,
                            billing: {
                              ...prev.billing,
                              statements: (prev.billing?.statements || []).map((row) =>
                                row.id === stmt.id ? { ...row, dueDate: e.target.value } : row
                              )
                            }
                          }))
                        }
                        className="px-2 py-1 rounded-lg border border-stone-300 bg-white text-xs"
                      />
                    </label>
                    <input
                      type="text"
                      value={stmt.note || ''}
                      onChange={(e) =>
                        onUpdateSections((prev) => ({
                          ...prev,
                          billing: {
                            ...prev.billing,
                            statements: (prev.billing?.statements || []).map((row) =>
                              row.id === stmt.id ? { ...row, note: e.target.value } : row
                            )
                          }
                        }))
                      }
                      placeholder="自由記入メモ（金額・送付内容など）"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </AccordionCard>

      {/* 5. リハーサル/最終衣装合わせ */}
      <AccordionCard
        title="リハーサル/最終衣装合わせ"
        badge={formatDateWithWeekday(rehearsal.date, '未定')}
        isOpen={openSections.rehearsal}
        onToggle={() => toggleSection('rehearsal')}
      >
        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
              <span>日程</span>
              <input
                type="date"
                value={rehearsal.date || ''}
                onChange={(e) =>
                  onUpdateSections((prev) => ({
                    ...prev,
                    rehearsal: { ...prev.rehearsal, date: e.target.value }
                  }))
                }
                className="px-2.5 py-1 rounded-lg border border-stone-300 text-xs"
              />
            </label>
            {!rehearsal.date && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
                未定
              </span>
            )}
          </div>

          <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 flex-wrap">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-slate-800">衣裳書類貼り付け</div>
              <div className="text-[11px] text-stone-400">
                ファイル貼り付け機能は今後対応予定
              </div>
            </div>
            <SegmentedTabs
              value={rehearsal.docStatus || 'undone'}
              onChange={(val) =>
                onUpdateSections((prev) => ({
                  ...prev,
                  rehearsal: { ...prev.rehearsal, docStatus: val }
                }))
              }
              options={[
                { value: 'undone', label: '未作成' },
                { value: 'done', label: '作成済' }
              ]}
            />
          </div>
        </div>
      </AccordionCard>

      {/* 6〜8. TODO系（スケジュール / 会場 / 各所スケジュール共有） */}
      {todoGroups.map((group) => {
        const groupTasks = tasks.filter((t) => t.category === group.id);
        const doneCount = groupTasks.filter((t) => t.completed).length;

        return (
          <AccordionCard
            key={group.id}
            title={group.label}
            badge={`TODO ${doneCount}/${groupTasks.length}`}
            isOpen={Boolean(openSections[group.id])}
            onToggle={() => toggleSection(group.id)}
          >
            <div className="rounded-xl bg-white border border-stone-200 divide-y divide-stone-100 overflow-hidden">
              {groupTasks.map((task) => (
                <div key={task.id} className="px-3.5 py-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="flex items-center gap-2 text-left min-w-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-medium ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {task.label}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveTask(task.id)}
                      className="p-1 text-slate-300 hover:text-rose-500 shrink-0"
                      title="削除"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 pl-6">
                    <span className="text-xs font-bold text-slate-400">→</span>
                    <input
                      type="text"
                      value={task.note || ''}
                      onChange={(e) => onTaskNoteChange(task.id, e.target.value)}
                      placeholder={task.placeholder || 'メモ'}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-300"
                    />
                  </div>
                </div>
              ))}

              <div className="px-3.5 py-2.5 bg-[#FAF8F5] flex items-center gap-2">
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
                  onClick={() => handleAddGroupTask(group.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  追加
                </button>
              </div>
            </div>
          </AccordionCard>
        );
      })}

      {/* 9. 備考欄 */}
      <AccordionCard
        title="備考欄"
        badge={sections.remarks?.trim() ? '入力あり' : null}
        isOpen={openSections.remarks}
        onToggle={() => toggleSection('remarks')}
      >
        <textarea
          rows={3}
          value={sections.remarks || ''}
          onChange={(e) =>
            onUpdateSections((prev) => ({ ...prev, remarks: e.target.value }))
          }
          placeholder="今後の共有・メモ用に残せます..."
          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
        />
      </AccordionCard>
    </div>
  );
}
