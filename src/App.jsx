import React, { useState, useEffect, useMemo } from 'react';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { AlertCircle, Building2, Calendar, ChevronRight, Clock, MapPin, Plus, RefreshCw, Search, Sparkles } from 'lucide-react';
import { auth, AUTH_SESSION_KEY, COLLECTION_NAME, db } from './firebase';
import {
  buildSixMonthForecast,
  calculateProgress,
  createDefaultStatements,
  createDefaultTasks,
  formatCoupleDisplay,
  hasIssuedInvoice,
  hasOverdueUnpaidStatement,
  INITIAL_DEMO_WEDDINGS,
  isPaymentConfirmed,
  STATUS_CONFIG,
  STORE_CONFIG
} from './constants/bridal';
import PasswordGate from './components/PasswordGate';
import CreateWeddingModal from './components/CreateWeddingModal';
import WeddingDetailDrawer from './components/WeddingDetailDrawer';

const ARRANGEMENT_TODO_KEYS = [
  'soonsooStaff',
  'mainHairMakeup',
  'familyHairMakeup',
];

const STORE_FILTER_OPTIONS = [
  ['all', '全店'],
  ['nagoya', '名古屋店'],
  ['kobe', '神戸店'],
];

const STATUS_FILTER_OPTIONS = [
  ['all', 'すべて'],
  ['in_progress', '進行中'],
  ['attention', '要確認'],
  ['completed', '完了'],
];

const CHECK_BADGE_FIELDS = [
  ['checkTwoWeeksBefore', '2週間前'],
  ['checkOneWeekBefore', '1週間前'],
];

function getArrangementConfirmedMap(wedding) {
  return (
    wedding?.drawerSections?.arrangementConfirmed ||
    wedding?.sections?.arrangementConfirmed ||
    wedding?.arrangementConfirmed ||
    {}
  );
}

function getCombinedTodoProgress(wedding) {
  const tasks = Array.isArray(wedding?.tasks) ? wedding.tasks : [];
  const taskDone = tasks.filter((t) => Boolean(t?.done || t?.completed || t?.checked)).length;
  const taskTotal = tasks.length;

  const confirmedMap = getArrangementConfirmedMap(wedding);
  const arrDone = ARRANGEMENT_TODO_KEYS.filter((k) => Boolean(confirmedMap[k])).length;
  const arrTotal = ARRANGEMENT_TODO_KEYS.length;

  const total = taskTotal + arrTotal;
  if (total === 0) return calculateProgress(tasks);
  return Math.round(((taskDone + arrDone) / total) * 100);
}

function isUnpaidIssuedInvoice(wedding) {
  return hasOverdueUnpaidStatement(wedding) || (hasIssuedInvoice(wedding) && !isPaymentConfirmed(wedding));
}

function getInitialUnlockedState() {
  try {
    return window.sessionStorage.getItem(AUTH_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(getInitialUnlockedState);
  const [weddings, setWeddings] = useState(INITIAL_DEMO_WEDDINGS);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [storeFilter, setStoreFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedWeddingId, setSelectedWeddingId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    window.clearTimeout(window.__bridalToastTimer);
    window.__bridalToastTimer = window.setTimeout(() => setToastMsg(''), 2600);
  };

  useEffect(() => {
    if (!isUnlocked || !auth || !db) return;
    let unsubscribeSnapshot = () => {};

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        try {
          await signInAnonymously(auth);
        } catch (err) {
          console.error('Anonymous sign-in failed:', err);
        }
        return;
      }
      unsubscribeSnapshot = onSnapshot(
        collection(db, COLLECTION_NAME),
        (snapshot) => {
          setWeddings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
          setIsCloudConnected(true);
        },
        (err) => {
          console.error('Firestore snapshot error:', err);
          setIsCloudConnected(false);
        }
      );
    });

    return () => {
      unsubscribeSnapshot();
      unsubscribeAuth();
    };
  }, [isUnlocked]);

  const stats = useMemo(() => {
    const sixMonths = buildSixMonthForecast(weddings);
    return {
      total: weddings.length,
      nagoyaTotal: weddings.filter((w) => (w.store || 'kobe') === 'nagoya').length,
      kobeTotal: weddings.filter((w) => (w.store || 'kobe') === 'kobe').length,
      sixMonths,
      unpaidIssuedInvoices: weddings.filter(isUnpaidIssuedInvoice).length
    };
  }, [weddings]);

  const selectedWedding = useMemo(
    () => weddings.find((w) => w.id === selectedWeddingId) || null,
    [weddings, selectedWeddingId]
  );

  const filteredWeddings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return weddings
      .filter((w) => {
        if (storeFilter !== 'all' && (w.store || 'kobe') !== storeFilter) return false;
        if (statusFilter !== 'all' && w.status !== statusFilter) return false;
        if (!q) return true;
        return (
          (w.groomName || '').toLowerCase().includes(q) ||
          (w.brideName || '').toLowerCase().includes(q) ||
          (w.venueName || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        !a.weddingDate && !b.weddingDate
          ? 0
          : !a.weddingDate
            ? 1
            : !b.weddingDate
              ? -1
              : a.weddingDate.localeCompare(b.weddingDate)
      );
  }, [weddings, searchQuery, storeFilter, statusFilter]);

  const handleCreateWedding = async (payload) => {
    const id = `wedding-${Date.now()}`;
    const newDoc = {
      id,
      store: payload.store || 'kobe',
      groomName: payload.groomName || '',
      brideName: payload.brideName || '',
      weddingDate: payload.weddingDate || '',
      venueName: payload.venueName || '',
      status: 'in_progress',
      memo: '',
      checkTwoWeeksBefore: false,
      checkOneWeekBefore: false,
      statements: createDefaultStatements(),
      tasks: createDefaultTasks(),
      comments: [],
      updatedAt: Date.now()
    };
    setWeddings((prev) => [newDoc, ...prev]);
    setSelectedWeddingId(id);
    showToast('婚礼を登録しました');
    if (isCloudConnected && db) {
      try {
        await setDoc(doc(db, COLLECTION_NAME, id), { ...newDoc, createdAt: serverTimestamp() });
      } catch (err) {
        console.error('Failed to create wedding in Firestore:', err);
      }
    }
  };

  const handleUpdateWedding = async (id, patch) => {
    const nextPatch = { ...patch, updatedAt: Date.now() };
    setWeddings((prev) => prev.map((w) => (w.id === id ? { ...w, ...nextPatch } : w)));
    if (isCloudConnected && db) {
      try {
        await updateDoc(doc(db, COLLECTION_NAME, id), nextPatch);
      } catch (err) {
        console.error('Failed to update wedding:', err);
      }
    }
  };

  const handleDeleteWedding = async (id) => {
    setWeddings((prev) => prev.filter((w) => w.id !== id));
    if (selectedWeddingId === id) setSelectedWeddingId(null);
    showToast('婚礼データを削除しました');
    if (isCloudConnected && db) {
      try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
      } catch (err) {
        console.error('Failed to delete wedding:', err);
      }
    }
  };

  if (!isUnlocked) return <PasswordGate onUnlock={() => setIsUnlocked(true)} />;

  const forecastRangeLabel = `${stats.sixMonths[0]?.label}〜${stats.sixMonths[stats.sixMonths.length - 1]?.label}`;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/70 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="truncate">
              <h1 className="text-base sm:text-lg font-medium tracking-wide truncate">Bridal Workflow</h1>
              <p className="text-[11px] text-stone-400 hidden sm:block">
                {isCloudConnected ? 'クラウド同期中（soonsoo-1a335）' : 'ローカルプレビューモード'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-3.5 sm:px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-medium flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>新規登録</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <section className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
          <div className="md:col-span-3 bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500">婚礼数（名古屋 / 神戸）</span>
              <Building2 className="w-4 h-4 text-stone-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-semibold text-rose-700">{stats.nagoyaTotal}</span>
              <span className="text-stone-300 font-light">/</span>
              <span className="text-xl sm:text-2xl font-semibold text-sky-700">{stats.kobeTotal}</span>
              <span className="text-xs text-stone-400 ml-auto">計 {stats.total}組</span>
            </div>
          </div>

          <div className="md:col-span-6 bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-stone-600">
                今後6ヶ月の婚礼数（{forecastRangeLabel}）
              </span>
              <div className="flex items-center gap-3 text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400" />名古屋</span>
                <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-400" />神戸</span>
              </div>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {stats.sixMonths.map((m) => (
                <div key={m.key} className="bg-[#FAF8F5] border border-stone-200/70 rounded-xl py-2 px-1 text-center space-y-1">
                  <div className="text-[11px] font-medium text-stone-500">{m.label}</div>
                  <div className="text-sm font-semibold text-stone-900">
                    {m.count}<span className="text-[10px] font-normal text-stone-400 ml-0.5">組</span>
                  </div>
                  <div className="text-[10px] text-stone-500 flex items-center justify-center gap-1">
                    <span className="text-rose-700">{m.nagoyaCount}</span>
                    <span className="text-stone-300">/</span>
                    <span className="text-sky-700">{m.kobeCount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-amber-800">発行済みの未入金</span>
              <AlertCircle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex items-baseline justify-between">
              <p className="text-2xl sm:text-3xl font-semibold text-amber-700">
                {stats.unpaidIssuedInvoices}<span className="text-sm font-normal text-amber-600/80 ml-1">件</span>
              </p>
              <span className="text-[11px] text-stone-400">入金確認未完了</span>
            </div>
          </div>
        </section>

        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200/80">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="新郎・新婦・会場名で検索..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#FAF8F5] p-1 border border-stone-200/80">
              {STORE_FILTER_OPTIONS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setStoreFilter(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    storeFilter === id
                      ? 'bg-white text-stone-900 shadow-2xs border border-stone-200/60'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {STATUS_FILTER_OPTIONS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setStatusFilter(id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                    statusFilter === id ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWeddings.length === 0 ? (
            <div className="col-span-full bg-white rounded-2xl border border-dashed border-stone-300 p-12 text-center space-y-2">
              <RefreshCw className="w-7 h-7 text-stone-300 mx-auto" />
              <p className="text-sm font-medium text-stone-600">該当する婚礼がありません</p>
              <p className="text-xs text-stone-400">検索条件を変えるか、「新規登録」から婚礼を追加してください。</p>
            </div>
          ) : (
            filteredWeddings.map((w) => {
              const cfg = STATUS_CONFIG[w.status] || STATUS_CONFIG.in_progress;
              const storeCfg = STORE_CONFIG[w.store || 'kobe'] || STORE_CONFIG.kobe;
              const progress = getCombinedTodoProgress(w);
              const overdueStmt = hasOverdueUnpaidStatement(w);
              const unpaidInvoice = isUnpaidIssuedInvoice(w);

              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedWeddingId(w.id)}
                  className={`text-left bg-white rounded-2xl border border-stone-200/90 ${storeCfg.cardBorder} hover:shadow-md transition p-5 flex flex-col justify-between gap-4 group`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${storeCfg.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${storeCfg.dot}`} />{storeCfg.shortLabel}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />{cfg.label}
                        </span>
                      </div>
                      {unpaidInvoice && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            overdueStmt
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          未入金
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-medium text-stone-900 group-hover:text-rose-700 transition flex items-center justify-between">
                      <span>{formatCoupleDisplay(w.groomName, w.brideName)}</span>
                      <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-rose-500" />
                    </h2>

                    <div className="space-y-1 text-xs text-stone-500">
                      <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-stone-400" /><span>{w.weddingDate || '挙式日未設定'}</span></div>
                      <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-stone-400" /><span className="truncate">{w.venueName || '会場未設定'}</span></div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-0.5">
                      {CHECK_BADGE_FIELDS.map(([field, label]) => (
                        <span
                          key={field}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                            w[field]
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-stone-50 text-stone-400 border-stone-200'
                          }`}
                        >
                          {w[field] ? '✓' : '○'} {label}
                        </span>
                      ))}
                    </div>

                    {w.memo && (
                      <p className="text-xs text-stone-700 bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3 py-2 line-clamp-2">
                        {w.memo}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />ToDo進捗</span>
                      <span className="text-stone-800">{progress}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-stone-100 overflow-hidden">
                      <div className={`h-full ${storeCfg.bar} rounded-full transition-all`} style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </section>
      </main>

      <CreateWeddingModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onCreate={handleCreateWedding} />
      <WeddingDetailDrawer
        wedding={selectedWedding}
        onClose={() => setSelectedWeddingId(null)}
        onUpdate={handleUpdateWedding}
        onDelete={handleDeleteWedding}
      />

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
