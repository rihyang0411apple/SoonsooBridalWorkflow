import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { STORE_CONFIG } from '../constants/bridal';

export default function CreateWeddingModal({ isOpen, onClose, onCreate }) {
  const [store, setStore] = useState('kobe');
  const [weddingDate, setWeddingDate] = useState('');
  const [groomName, setGroomName] = useState('');
  const [brideName, setBrideName] = useState('');
  const [venueName, setVenueName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreate({
        store,
        weddingDate: weddingDate.trim(),
        groomName: groomName.trim(),
        brideName: brideName.trim(),
        venueName: venueName.trim()
      });
      setStore('kobe');
      setWeddingDate('');
      setGroomName('');
      setBrideName('');
      setVenueName('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/35 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-[#FAF8F5]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-500" />
            <h2 className="text-base font-medium text-stone-900">新規婚礼登録</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">担当店舗</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(STORE_CONFIG).map(([key, cfg]) => {
                const active = store === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStore(key)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-2 transition ${
                      active ? `${cfg.badge} ring-1 ring-stone-300` : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">挙式日</label>
            <input type="date" value={weddingDate} onChange={(e) => setWeddingDate(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">新郎のお名前（任意）</label>
              <input type="text" value={groomName} onChange={(e) => setGroomName(e.target.value)} placeholder="未記入なら ---" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">新婦のお名前（任意）</label>
              <input type="text" value={brideName} onChange={(e) => setBrideName(e.target.value)} placeholder="未記入なら ---" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">会場名</label>
            <input type="text" value={venueName} onChange={(e) => setVenueName(e.target.value)} placeholder="例：ザ・ガーデンオリエンタル神戸" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
          </div>

          <p className="text-[11px] text-stone-400">※ 登録後に詳細画面からToDo・未確定/確定・申し送りなどを入力できます。</p>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100">キャンセル</button>
            <button type="submit" disabled={submitting} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-stone-900 hover:bg-stone-800 text-white disabled:opacity-60">
              {submitting ? '登録中...' : '登録する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
