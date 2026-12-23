export const createDefaultTasks = () => [
  { id: 'hair_makeup', category: 'arrangement', label: 'ヘアメイク', completed: false, statusMode: 'confirmation', confirmationState: '未確定', note: '', placeholder: '名前を入力' },
  { id: 'sunsu_dispatch', category: 'arrangement', label: 'すんす出張', completed: false, statusMode: 'confirmation', confirmationState: '未確定', note: '', placeholder: '備考・メモ' },
  { id: 'family_rental', category: 'arrangement', label: '親族レンタル', completed: false, statusMode: 'family', confirmationState: '未確定', note: '', placeholder: '新郎家 何人 / 新婦家 何人' },
  { id: 'family_hair', category: 'arrangement', label: '親族ヘアメイク', completed: false, statusMode: 'family', confirmationState: '未確定', note: '', placeholder: '新郎家 何人 / 新婦家 何人' },
  { id: 'staff_in_charge', category: 'arrangement', label: '担当', completed: false, statusMode: 'confirmation', confirmationState: '未確定', note: '', placeholder: '名前を入力' },
  { id: 'estimate_issue', category: 'billing', label: '見積書発行', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '発行日・メモ' },
  { id: 'statement_issue', category: 'billing', label: '計算書発行', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '発行回・期日メモ' },
  { id: 'payment_confirm', category: 'billing', label: '入金確認', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '着金日・メモ' },
  { id: 'cust_day_schedule', category: 'customer', label: '当日スケジュール(会場 等)', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '共有・確認メモ' },
  { id: 'cust_program', category: 'customer', label: '式、宴進行表(会場 等)', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '受領・確認メモ' },
  { id: 'cust_sunsu_schedule', category: 'customer', label: '当日スケジュール（すんす作成分)', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '作成・送付メモ' },
  { id: 'cust_final_sheet', category: 'customer', label: '婚礼スケジュール最終確認シート（すんす作成分）', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '確認メモ' },
  { id: 'cust_family_hair_schedule', category: 'customer', label: '親族ヘアメイクスケジュール(すんす作成分)', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '共有メモ' },
  { id: 'costume_rehearsal_doc', category: 'costume', label: 'リハ書類', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '作成・提出メモ' },
  { id: 'delivery_general', category: 'delivery', label: '搬入・郵送手配', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '発送日・伝票メモ' },
  { id: 'other_venue_tel', category: 'other', label: '会場担当者へTEL', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '通話内容・担当者' },
  { id: 'other_hair_doc_send', category: 'other', label: '当日ヘアメイクへ書類送付', completed: false, statusMode: 'simple', confirmationState: '未確定', note: '', placeholder: '送付方法・日付' }
];



export const STATUS_CONFIG = {
  in_progress: { label: '進行中', bg: 'bg-stone-100', text: 'text-stone-700', border: 'border-stone-200', dot: 'bg-stone-500' },
  attention: { label: '要確認', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', dot: 'bg-amber-500' },
  completed: { label: '完了', bg: 'bg-emerald-50/80', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' }
};

export const STORE_CONFIG = {
  nagoya: { label: '名古屋店', shortLabel: '名古屋', badge: 'bg-rose-50/90 text-rose-800 border-rose-200/80', dot: 'bg-rose-400', accentText: 'text-rose-700', bar: 'bg-rose-400', cardBorder: 'border-l-4 border-l-rose-400' },
  kobe: { label: '神戸店', shortLabel: '神戸', badge: 'bg-sky-50 text-sky-800 border-sky-200/80', dot: 'bg-sky-500', accentText: 'text-sky-700', bar: 'bg-sky-400', cardBorder: 'border-l-4 border-l-sky-400' }
};

export const createDefaultStatements = () => [
  { id: 'stmt-1', label: '計算書 1回目', issued: true, dueDate: '', paid: false, note: '' }
];

export const INITIAL_DEMO_WEDDINGS = [
  {
    id: 'demo-1',
    store: 'kobe',
    groomName: '高橋 健太',
    brideName: '佐藤 美咲',
    weddingDate: '2026-12-26',
    venueName: 'ザ・ガーデンオリエンタル神戸',
    status: 'in_progress',
    memo: '親族控え室の席次最終確認が必要。',
    checkTwoWeeksBefore: false,
    checkOneWeekBefore: false,
    statements: [{ id: 'stmt-demo-1', label: '計算書 1回目', issued: true, dueDate: '2026-12-10', paid: false, note: '最終精算前' }],
    tasks: createDefaultTasks(),
    comments: [{ id: 'c-1', text: '見積書発行済み。入金確認待ちです。', createdAt: '2026-12-18 14:20' }],
    updatedAt: Date.now()
  },
  {
    id: 'demo-2',
    store: 'nagoya',
    groomName: '',
    brideName: '鈴木 彩花',
    weddingDate: '2027-02-14',
    venueName: '名古屋マリオットアソシアホテル',
    status: 'attention',
    memo: '新郎名未入力。ヘアメイク確定待ち。',
    checkTwoWeeksBefore: true,
    checkOneWeekBefore: false,
    statements: createDefaultStatements(),
    tasks: createDefaultTasks().map((t) =>
      t.id === 'estimate_issue' ? { ...t, completed: true, note: '12/10 送付済' } : t
    ),
    comments: [],
    updatedAt: Date.now() - 10000
  }
];

export const buildSixMonthForecast = (weddingList = []) => {
  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonthIndex = now.getMonth();
  const months = [];

  for (let i = 0; i < 6; i++) {
    const d = new Date(baseYear, baseMonthIndex + i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const matched = weddingList.filter((w) => w.weddingDate?.startsWith(key));
    months.push({
      key,
      year,
      month,
      label: `${month}月`,
      count: matched.length,
      nagoyaCount: matched.filter((w) => (w.store || 'kobe') === 'nagoya').length,
      kobeCount: matched.filter((w) => (w.store || 'kobe') === 'kobe').length
    });
  }
  return months;
};

export const formatCoupleDisplay = (groomName, brideName) => {
  const g = (groomName || '').trim() || '---';
  const b = (brideName || '').trim() || '---';
  return `${g} 様 / ${b} 様`;
};

export const calculateProgress = (tasks = []) => {
  if (!Array.isArray(tasks) || tasks.length === 0) return 0;
  const completedCount = tasks.filter((t) => t.completed).length;
  return Math.round((completedCount / tasks.length) * 100);
};

export const isStatementTask = (task) =>
  task?.category === 'billing' &&
  (task.id === 'statement_issue' || task.id?.startsWith('statement-') || task.statusMode === 'statement');

export const isTaskOverdueUnpaid = (task) => {
  if (!task?.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${task.dueDate}T00:00:00`);
  if (Number.isNaN(due.getTime())) return false;
  return due.getTime() < today.getTime();
};

export const hasIssuedInvoice = (wedding) => {
  const tasks = wedding?.tasks || [];
  const taskIssued = tasks.some(
    (t) =>
      (t.id === 'estimate_issue' || t.id === 'statement_issue' || t.id.startsWith('statement-')) &&
      (t.completed || Boolean((t.note || '').trim()) || Boolean(t.dueDate))
  );
  const statements = wedding?.statements || [];
  const statementIssued = statements.some((s) => Boolean(s.issued || s.dueDate || (s.label || '').trim()));
  return taskIssued || statementIssued;
};

export const isPaymentConfirmed = (wedding) => {
  const tasks = wedding?.tasks || [];
  const statementTasks = tasks.filter(isStatementTask);
  if (statementTasks.length > 0 && statementTasks.some((t) => !t.completed)) {
    return false;
  }
  const statements = wedding?.statements || [];
  if (statements.length === 0) {
    const paymentTask = tasks.find((t) => t.id === 'payment_confirm');
    return paymentTask ? Boolean(paymentTask.completed) : true;
  }
  return statements.every((s) => !s.issued || Boolean(s.paid));
};

export const getOverdueStatements = (wedding) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdueTasks = (wedding?.tasks || []).filter((t) => {
    if (!isStatementTask(t) || !t.dueDate || t.completed) return false;
    const due = new Date(`${t.dueDate}T00:00:00`);
    return !Number.isNaN(due.getTime()) && due.getTime() < today.getTime();
  });
  const overdueLegacy = (wedding?.statements || []).filter((s) => {
    if (!s.dueDate || s.paid) return false;
    const due = new Date(`${s.dueDate}T00:00:00`);
    return !Number.isNaN(due.getTime()) && due.getTime() < today.getTime();
  });
  return [...overdueTasks, ...overdueLegacy];
};

export const hasOverdueUnpaidStatement = (wedding) => getOverdueStatements(wedding).length > 0;

export const TASK_CATEGORIES = [
  { id: 'arrangement', label: '手配' },
  { id: 'billing', label: 'お会計・計算書' },
  { id: 'customer', label: 'お客様対応' },
  { id: 'costume', label: '衣装' },
  { id: 'delivery', label: '搬入・郵送' },
  { id: 'other', label: 'その他' },
];

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export const formatDateWithWeekday = (dateStr, fallback = '未定') => {
  if (!dateStr) return fallback;
  const normalized = String(dateStr).replace(/\//g, '-');
  const [y, m, d] = normalized.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return dateStr;
  return `${normalized} (${WEEKDAYS[date.getDay()]})`;
};
