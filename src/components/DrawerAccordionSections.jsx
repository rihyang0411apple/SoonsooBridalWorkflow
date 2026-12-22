import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react';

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

export default function DrawerAccordionSections({
  costumeInfo,
  onUpdateCostumeInfo,
  sections,
  onUpdateSections
}) {
  const [openSections, setOpenSections] = useState({
    costume: false,
    schedule: false,
    delivery: false,
    billing: false,
    guests: false,
    arrangements: false,
    infoSharing: false
  });

  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const renderCostumeSide = (sideKey, label) => {
    const items = costumeInfo[sideKey] || [];
    const setItems = (nextItems) => onUpdateCostumeInfo({ [sideKey]: nextItems });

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
            onChange={(e) => onUpdateCostumeInfo({ note: e.target.value })}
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
                onUpdateSections((prev) => ({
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
                        onUpdateSections((prev) => ({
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
                        onUpdateSections((prev) => ({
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
                      onUpdateSections((prev) => ({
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
                      onUpdateSections((prev) => ({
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
            onUpdateSections((prev) => ({ ...prev, scheduleNote: e.target.value }))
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
              onUpdateSections((prev) => ({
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
              onUpdateSections((prev) => ({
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
                onUpdateSections((prev) => ({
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
                onUpdateSections((prev) => ({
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
            onUpdateSections((prev) => ({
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
                onUpdateSections((prev) => ({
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
                onUpdateSections((prev) => ({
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
                onUpdateSections((prev) => ({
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
                onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
            onUpdateSections((prev) => ({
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
                        onUpdateSections((prev) => ({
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
                      onUpdateSections((prev) => ({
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
                        onUpdateSections((prev) => ({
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
                        onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
              onUpdateSections((prev) => ({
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
                onUpdateSections((prev) => ({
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
                      onUpdateSections((prev) => ({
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
                    onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
                onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
                  onUpdateSections((prev) => ({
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
  );
}
