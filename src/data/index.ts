/* ==========================================================================
   Sample data — replace with your own API calls.
   Every page reads from here, so swapping data sources happens in one file.
   All names, merchants and numbers are fictional.
   ========================================================================== */

export const user = {
  firstName: 'Wren',
  lastName: 'Okafor',
  email: 'wren.okafor@example.com',
  plan: 'Personal',
  currency: 'USD',
};

export type Period = '7d' | '30d' | '12m';

export interface BalancePoint {
  label: string;
  full: string;
  savings: number;
  income: number;
  expenses: number; // positive number, drawn below zero
}

export const balanceSeries: Record<Period, BalancePoint[]> = {
  '7d': [
    { label: 'Mon', full: 'Monday, 14 Dec 2026', savings: 120, income: 640, expenses: 310 },
    { label: 'Tue', full: 'Tuesday, 15 Dec 2026', savings: 80, income: 420, expenses: 520 },
    { label: 'Wed', full: 'Wednesday, 16 Dec 2026', savings: 240, income: 900, expenses: 460 },
    { label: 'Thu', full: 'Thursday, 17 Dec 2026', savings: 60, income: 380, expenses: 260 },
    { label: 'Fri', full: 'Friday, 18 Dec 2026', savings: 180, income: 1240, expenses: 690 },
    { label: 'Sat', full: 'Saturday, 19 Dec 2026', savings: 40, income: 210, expenses: 740 },
    { label: 'Sun', full: 'Sunday, 20 Dec 2026', savings: 150, income: 320, expenses: 180 },
  ],
  '30d': [
    { label: 'W1', full: 'Week of 23 Nov', savings: 620, income: 3100, expenses: 2240 },
    { label: 'W2', full: 'Week of 30 Nov', savings: 480, income: 2650, expenses: 2610 },
    { label: 'W3', full: 'Week of 7 Dec', savings: 910, income: 4200, expenses: 2380 },
    { label: 'W4', full: 'Week of 14 Dec', savings: 870, income: 4110, expenses: 3160 },
  ],
  '12m': [
    { label: 'Jan', full: 'January 2026', savings: 1800, income: 6900, expenses: 5100 },
    { label: 'Feb', full: 'February 2026', savings: 1450, income: 6800, expenses: 5350 },
    { label: 'Mar', full: 'March 2026', savings: 2200, income: 7400, expenses: 5200 },
    { label: 'Apr', full: 'April 2026', savings: 1500, income: 7100, expenses: 5600 },
    { label: 'May', full: 'May 2026', savings: 2450, income: 7900, expenses: 5450 },
    { label: 'Jun', full: 'June 2026', savings: 1500, income: 7600, expenses: 6100 },
    { label: 'Jul', full: 'July 2026', savings: 500, income: 7200, expenses: 6700 },
    { label: 'Aug', full: 'August 2026', savings: 2500, income: 8100, expenses: 5600 },
    { label: 'Sep', full: 'September 2026', savings: 2300, income: 7800, expenses: 5500 },
    { label: 'Oct', full: 'October 2026', savings: 2500, income: 8300, expenses: 5800 },
    { label: 'Nov', full: 'November 2026', savings: 1950, income: 8000, expenses: 6050 },
    { label: 'Dec', full: 'December 2026', savings: 2200, income: 8600, expenses: 6400 },
  ],
};

export const totals = {
  balance: 24_860.42,
  // December vs November (see balanceSeries['12m']). Saved = income − expenses.
  income: { value: 8_600, delta: 7.5 },
  expenses: { value: 6_400, delta: 5.8 },
  saved: { value: 2_200, delta: 12.8 },
};

export interface BankCard {
  id: string;
  kind: 'Debit' | 'Credit' | 'Virtual';
  last4: string;
  holder: string;
  expires: string;
  network: 'VISA' | 'MC';
  balance: number;
  limit?: number;
  tone: 'accent' | 'dark' | 'light';
  frozen?: boolean;
}

export const cards: BankCard[] = [
  { id: 'c1', kind: 'Debit', last4: '4821', holder: 'Wren Okafor', expires: '08/29', network: 'VISA', balance: 6_284.1, tone: 'accent' },
  { id: 'c2', kind: 'Credit', last4: '9036', holder: 'Wren Okafor', expires: '02/28', network: 'MC', balance: 1_420.55, limit: 8_000, tone: 'dark' },
  { id: 'c3', kind: 'Virtual', last4: '7710', holder: 'Wren Okafor', expires: '11/27', network: 'VISA', balance: 250, tone: 'light' },
];

export interface Contact {
  id: string;
  name: string;
  handle: string;
  color: string;
}

export const contacts: Contact[] = [
  { id: 'p1', name: 'Daniel', handle: '@daniel.r', color: '#f2c98a' },
  { id: 'p2', name: 'Priya', handle: '@priya.s', color: '#3cc6b0' },
  { id: 'p3', name: 'Leo', handle: '@leo.m', color: '#ff8a7a' },
  { id: 'p4', name: 'Hana', handle: '@hana.k', color: '#b9a2ff' },
  { id: 'p5', name: 'Omar', handle: '@omar.f', color: '#6cc3f5' },
  { id: 'p6', name: 'Sofia', handle: '@sofia.v', color: '#f49ac1' },
];

/** Overall monthly cap. What you spent comes from the budgets below (one source). */
export const spendingLimit = { limit: 7_500 };

export interface CostSlice {
  name: string;
  pct: number;
  color: string;
}

export const costAnalysis: { month: string; total: number; slices: CostSlice[] }[] = [
  {
    month: 'December',
    total: 6_400,
    slices: [
      { name: 'Housing', pct: 32, color: 'var(--coral)' },
      { name: 'Food & dining', pct: 18, color: 'var(--sand)' },
      { name: 'Transport', pct: 9, color: '#f8dcae' },
      { name: 'Health', pct: 8, color: 'var(--accent)' },
      { name: 'Subscriptions', pct: 6, color: 'var(--accent-2)' },
      { name: 'Other', pct: 27, color: 'var(--track)' },
    ],
  },
  {
    month: 'November',
    total: 6_050,
    slices: [
      { name: 'Housing', pct: 34, color: 'var(--coral)' },
      { name: 'Food & dining', pct: 16, color: 'var(--sand)' },
      { name: 'Transport', pct: 11, color: '#f8dcae' },
      { name: 'Health', pct: 6, color: 'var(--accent)' },
      { name: 'Subscriptions', pct: 7, color: 'var(--accent-2)' },
      { name: 'Other', pct: 26, color: 'var(--track)' },
    ],
  },
  {
    month: 'October',
    total: 5_800,
    slices: [
      { name: 'Housing', pct: 35, color: 'var(--coral)' },
      { name: 'Food & dining', pct: 15, color: 'var(--sand)' },
      { name: 'Transport', pct: 10, color: '#f8dcae' },
      { name: 'Health', pct: 9, color: 'var(--accent)' },
      { name: 'Subscriptions', pct: 6, color: 'var(--accent-2)' },
      { name: 'Other', pct: 25, color: 'var(--track)' },
    ],
  },
];

export const health = {
  '30d': { score: 78, value: 18_420, delta: 12.4 },
  '90d': { score: 71, value: 16_980, delta: 8.1 },
  '12m': { score: 64, value: 14_300, delta: 21.7 },
} as const;

export interface Goal {
  id: string;
  name: string;
  icon: 'shield' | 'plane' | 'car' | 'home' | 'laptop' | 'graduation';
  saved: number;
  target: number;
  due: string;
  term: 'short' | 'long';
  monthly: number;
  status: 'On track' | 'Behind' | 'Ahead';
}

export const goals: Goal[] = [
  { id: 'g1', name: 'Emergency fund', icon: 'shield', saved: 7_200, target: 9_000, due: 'Mar 2027', term: 'short', monthly: 400, status: 'On track' },
  { id: 'g2', name: 'New laptop', icon: 'laptop', saved: 980, target: 2_200, due: 'Feb 2027', term: 'short', monthly: 150, status: 'Behind' },
  { id: 'g3', name: 'Lisbon trip', icon: 'plane', saved: 2_650, target: 4_500, due: 'Jul 2027', term: 'long', monthly: 260, status: 'On track' },
  { id: 'g4', name: 'Car upgrade', icon: 'car', saved: 3_100, target: 14_000, due: 'Dec 2028', term: 'long', monthly: 480, status: 'On track' },
  { id: 'g5', name: 'Home deposit', icon: 'home', saved: 18_400, target: 60_000, due: 'Jun 2030', term: 'long', monthly: 1_050, status: 'Ahead' },
];

export type TxStatus = 'Completed' | 'Pending' | 'Declined';
export type TxCategory =
  | 'Income'
  | 'Housing'
  | 'Food & dining'
  | 'Transport'
  | 'Health'
  | 'Shopping'
  | 'Subscriptions'
  | 'Utilities'
  | 'Investments'
  | 'Transfers'
  | 'Travel'
  | 'Entertainment';

export interface Transaction {
  id: string;
  date: string; // ISO
  name: string;
  category: TxCategory;
  account: string;
  amount: number; // + income, - expense
  status: TxStatus;
  recurring?: boolean;
}

const raw: [string, string, TxCategory, string, number, TxStatus, boolean?][] = [
  ['2026-12-20', 'Halden & Co. payroll', 'Income', 'Everyday ••4821', 4_300, 'Completed', true],
  ['2026-12-20', 'Corner Bakery', 'Food & dining', 'Debit ••4821', -18.4, 'Completed'],
  ['2026-12-19', 'Weekend market', 'Food & dining', 'Debit ••4821', -64.2, 'Completed'],
  ['2026-12-19', 'Cinema Club', 'Entertainment', 'Credit ••9036', -32, 'Completed'],
  ['2026-12-18', 'Index fund deposit', 'Investments', 'Brokerage', -500, 'Completed', true],
  ['2026-12-18', 'Freelance — logo project', 'Income', 'Everyday ••4821', 1_240, 'Completed'],
  ['2026-12-17', 'City Transit pass', 'Transport', 'Debit ••4821', -92, 'Completed', true],
  ['2026-12-17', 'Streamly subscription', 'Subscriptions', 'Virtual ••7710', -15.99, 'Declined', true],
  ['2026-12-16', 'Fernwood Utilities', 'Utilities', 'Everyday ••4821', -128.35, 'Completed', true],
  ['2026-12-16', 'Transfer from Daniel', 'Transfers', 'Everyday ••4821', 85, 'Completed'],
  ['2026-12-15', 'Pharmacy Plus', 'Health', 'Debit ••4821', -41.7, 'Completed'],
  ['2026-12-15', 'Homeware Depot', 'Shopping', 'Credit ••9036', -236.9, 'Pending'],
  ['2026-12-14', 'Maple Court rent', 'Housing', 'Everyday ••4821', -1_850, 'Completed', true],
  ['2026-12-13', 'Ride share', 'Transport', 'Credit ••9036', -23.6, 'Completed'],
  ['2026-12-12', 'Dividend payout', 'Investments', 'Brokerage', 112.4, 'Completed'],
  ['2026-12-12', 'Noodle House', 'Food & dining', 'Credit ••9036', -38.2, 'Completed'],
  ['2026-12-11', 'Gym membership', 'Health', 'Debit ••4821', -49, 'Completed', true],
  ['2026-12-10', 'Cloud storage plan', 'Subscriptions', 'Virtual ••7710', -2.99, 'Completed', true],
  ['2026-12-09', 'Bookshop on 5th', 'Shopping', 'Debit ••4821', -27.5, 'Completed'],
  ['2026-12-08', 'Transfer to Savings', 'Transfers', 'Everyday ••4821', -600, 'Completed', true],
  ['2026-12-07', 'Fresh Grocers', 'Food & dining', 'Debit ••4821', -112.85, 'Completed'],
  ['2026-12-06', 'Flight deposit — Lisbon', 'Travel', 'Credit ••9036', -320, 'Pending'],
  ['2026-12-05', 'Halden & Co. payroll', 'Income', 'Everyday ••4821', 4_300, 'Completed', true],
  ['2026-12-05', 'Phone plan', 'Utilities', 'Everyday ••4821', -35, 'Completed', true],
  ['2026-12-04', 'Concert tickets', 'Entertainment', 'Credit ••9036', -96, 'Completed'],
  ['2026-12-03', 'Fuel station', 'Transport', 'Debit ••4821', -54.1, 'Completed'],
  ['2026-12-02', 'Coffee Lab', 'Food & dining', 'Debit ••4821', -6.8, 'Completed'],
  ['2026-12-01', 'Interest earned', 'Income', 'High-yield savings', 46.12, 'Completed'],
  ['2026-11-30', 'Dental check-up', 'Health', 'Credit ••9036', -140, 'Completed'],
  ['2026-11-29', 'Outdoor gear sale', 'Shopping', 'Credit ••9036', -184.3, 'Completed'],
  ['2026-11-28', 'Transfer to Priya', 'Transfers', 'Everyday ••4821', -60, 'Completed'],
  ['2026-11-27', 'Music stream family', 'Subscriptions', 'Virtual ••7710', -16.99, 'Completed', true],
];

export const transactions: Transaction[] = raw.map(([date, name, category, account, amount, status, recurring], i) => ({
  id: `t${i + 1}`,
  date,
  name,
  category,
  account,
  amount,
  status,
  recurring: !!recurring,
}));

export interface Account {
  id: string;
  name: string;
  type: 'Checking' | 'Savings' | 'Credit' | 'Brokerage' | 'Cash';
  institution: string;
  mask: string;
  balance: number;
  change: number; // % this month
  apy?: number;
  spark: number[];
}

export const accounts: Account[] = [
  { id: 'a1', name: 'Everyday', type: 'Checking', institution: 'Harbor Bank', mask: '4821', balance: 6_284.1, change: 4.2, spark: [52, 55, 49, 58, 60, 57, 63, 62] },
  { id: 'a2', name: 'High-yield savings', type: 'Savings', institution: 'Harbor Bank', mask: '1173', balance: 14_620.0, change: 2.1, apy: 4.1, spark: [40, 42, 44, 45, 47, 49, 50, 52] },
  { id: 'a3', name: 'Rewards credit', type: 'Credit', institution: 'Summit Card', mask: '9036', balance: -1_420.55, change: -8.4, spark: [30, 34, 28, 36, 40, 33, 38, 31] },
  { id: 'a4', name: 'Brokerage', type: 'Brokerage', institution: 'Ledgerline Invest', mask: '0552', balance: 32_918.77, change: 6.7, spark: [44, 46, 43, 48, 52, 51, 56, 59] },
  { id: 'a5', name: 'Wallet', type: 'Cash', institution: 'Cash on hand', mask: '—', balance: 180, change: 0, spark: [20, 22, 18, 21, 19, 20, 22, 20] },
];

export interface MonthFlow {
  month: string;
  income: number;
  expenses: number;
}

export const cashflow: MonthFlow[] = balanceSeries['12m'].map((p) => ({ month: p.label, income: p.income, expenses: p.expenses }));

export const inflows = [
  // Sums to the 12-month income in balanceSeries ($91,700).
  { name: 'Salary', value: 72_000, color: 'var(--accent)' },
  { name: 'Freelance', value: 13_750, color: 'var(--sand)' },
  { name: 'Investments', value: 4_100, color: 'var(--coral)' },
  { name: 'Other', value: 1_850, color: 'var(--accent-2)' },
];

export const outflows = [
  { name: 'Housing', value: 22_200, color: 'var(--coral)' },
  { name: 'Food & dining', value: 11_480, color: 'var(--sand)' },
  { name: 'Transport', value: 6_200, color: '#f8dcae' },
  { name: 'Shopping', value: 8_350, color: 'var(--accent)' },
  { name: 'Health', value: 4_120, color: 'var(--accent-2)' },
  { name: 'Other', value: 16_500, color: 'var(--border-strong)' }, // outflows sum to $68,850
];

export interface BudgetLine {
  id: string;
  category: TxCategory;
  spent: number;
  limit: number;
}

/* December spending by category. Sums to totals.expenses ($6,400) so every page agrees. */
export const budgets: BudgetLine[] = [
  { id: 'b1', category: 'Housing', spent: 2_050, limit: 2_100 },
  { id: 'b2', category: 'Food & dining', spent: 1_150, limit: 1_200 },
  { id: 'b3', category: 'Utilities', spent: 665, limit: 700 },
  { id: 'b4', category: 'Shopping', spent: 640, limit: 600 },
  { id: 'b5', category: 'Transport', spent: 580, limit: 650 },
  { id: 'b6', category: 'Health', spent: 510, limit: 600 },
  { id: 'b7', category: 'Entertainment', spent: 420, limit: 500 },
  { id: 'b8', category: 'Subscriptions', spent: 385, limit: 400 },
];

export interface Holding {
  id: string;
  symbol: string;
  name: string;
  type: 'ETF' | 'Stock' | 'Bond' | 'Crypto' | 'Cash';
  shares: number;
  price: number;
  change: number; // % today
  color: string;
}

/* Fictional tickers — not real securities. */
export const holdings: Holding[] = [
  { id: 'h1', symbol: 'WRLD', name: 'Global All-Cap Index', type: 'ETF', shares: 84, price: 128.4, change: 0.82, color: 'var(--accent)' },
  { id: 'h2', symbol: 'BNDX', name: 'Aggregate Bond Fund', type: 'Bond', shares: 120, price: 48.9, change: -0.14, color: 'var(--sand)' },
  { id: 'h3', symbol: 'SOLR', name: 'Solaris Energy', type: 'Stock', shares: 35, price: 61.25, change: 2.41, color: 'var(--coral)' },
  { id: 'h4', symbol: 'MEDX', name: 'Medexa Health', type: 'Stock', shares: 18, price: 142.1, change: -1.06, color: 'var(--accent-2)' },
  { id: 'h5', symbol: 'TECQ', name: 'Tech Quality Index', type: 'ETF', shares: 22, price: 214.75, change: 1.18, color: '#f8dcae' },
  { id: 'h6', symbol: 'CASH', name: 'Money market', type: 'Cash', shares: 1, price: 2_418.6, change: 0.01, color: '#c9ccc4' },
];

export const portfolioHistory: Record<'1M' | '6M' | '1Y' | 'All', number[]> = {
  '1M': [31.2, 31.0, 31.4, 31.9, 31.6, 32.1, 32.4, 32.0, 32.3, 32.6, 32.9, 32.7, 32.9],
  '6M': [27.4, 28.1, 27.6, 28.9, 29.7, 29.2, 30.4, 31.1, 30.6, 31.8, 32.2, 32.9],
  '1Y': [22.1, 22.8, 23.9, 23.4, 24.7, 25.9, 26.4, 27.6, 28.8, 29.5, 31.2, 32.9],
  All: [4.2, 6.1, 8.4, 9.9, 11.6, 13.2, 15.8, 18.1, 21.4, 24.6, 28.3, 32.9],
};

export const notifications = [
  { id: 'n1', title: 'Shopping budget exceeded', body: 'You are $40 over your December shopping budget.', time: '2h ago' },
  { id: 'n2', title: 'Payroll received', body: '$4,300.00 from Halden & Co. landed in Everyday.', time: 'Yesterday' },
  { id: 'n3', title: 'Card payment declined', body: 'Streamly subscription on virtual card ••7710.', time: '3 days ago' },
];
