import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import * as seed from './data';
import type { Account, BankCard, BudgetLine, Goal, Transaction, TxCategory } from './data';

/* ==========================================================================
   Store — the single place where the demo data lives and changes.

   Every CTA in the template (Send, Request, Top up, New entry, Add card,
   Add goal, Set budget, Save profile…) calls one of the actions below.
   In the demo they update in-memory state so the UI reacts immediately.

   To connect a real backend, replace the body of each action with your API
   call (fetch, tRPC, Supabase, Firebase…) and update state from the
   response. Components never need to change.
   ========================================================================== */

export interface Profile {
  firstName: string;
  lastName: string;
  email: string;
  currency: string;
  plan: string;
}

interface State {
  transactions: Transaction[];
  accounts: Account[];
  cards: BankCard[];
  goals: Goal[];
  budgets: BudgetLine[];
  /** Overall monthly cap; spent is derived from budgets. */
  spendingLimit: { limit: number };
  /** December income so far, and expenses that have no budget category. */
  monthIncome: number;
  unbudgeted: number;
  profile: Profile;
  unread: number;
  roundUps: boolean;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface Store extends Omit<State, 'spendingLimit'> {
  spendingLimit: { spent: number; limit: number };
  /** This month: spent = budget categories + unbudgeted; saved = income − spent. */
  monthSpent: number;
  monthSaved: number;
  /** Cash you can move right now: checking + savings + cash. */
  totalBalance: number;
  /** Everything you own minus what you owe. */
  netWorth: number;
  everyday: Account;
  sendMoney: (to: string, amount: number, note?: string) => ActionResult;
  requestMoney: (from: string, amount: number) => ActionResult;
  topUp: (fromAccountId: string, amount: number) => ActionResult;
  addEntry: (e: { name: string; amount: number; category: TxCategory; date: string; kind: 'expense' | 'income' }) => ActionResult;
  addAccount: (a: { type: Account['type'] | 'Credit card'; nickname: string }) => ActionResult;
  addGoal: (g: { name: string; target: number; due: string }) => ActionResult;
  setBudget: (category: 'All spending' | TxCategory, limit: number) => ActionResult;
  updateProfile: (p: Partial<Profile>) => ActionResult;
  markAllRead: () => void;
  setRoundUps: (on: boolean) => void;
}

const StoreContext = createContext<Store | null>(null);

let uid = 1000;
const nextId = (p: string) => `${p}${++uid}`;
const today = '2026-12-22';
const EVERYDAY = 'a1';
const CASH_TYPES: Account['type'][] = ['Checking', 'Savings', 'Cash'];
const monthLabel = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y!, (m ?? 1) - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState<State>(() => ({
    transactions: seed.transactions,
    accounts: seed.accounts,
    cards: seed.cards,
    goals: seed.goals,
    budgets: seed.budgets,
    spendingLimit: seed.spendingLimit,
    monthIncome: seed.totals.income.value,
    unbudgeted: 0,
    profile: { ...seed.user, currency: 'USD' } as Profile,
    unread: seed.notifications.length,
    roundUps: false,
  }));

  // Latest state for validation (setState updaters may run later than the call).
  const ref = useRef(s);
  ref.current = s;

  const adjust = (accounts: Account[], id: string, delta: number) => accounts.map((a) => (a.id === id ? { ...a, balance: Math.round((a.balance + delta) * 100) / 100 } : a));

  const sendMoney = useCallback<Store['sendMoney']>((to, amount, note) => {
    // API: POST /transfers { to, amount, note }
    const available = ref.current.accounts.find((a) => a.id === EVERYDAY)!;
    if (amount > available.balance) return { ok: false, error: `Only $${available.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} available in ${available.name}` };
    set((st) => {
      const from = st.accounts.find((a) => a.id === EVERYDAY)!;
      const tx: Transaction = { id: nextId('t'), date: today, name: note ? `${to} — ${note}` : `Transfer to ${to}`, category: 'Transfers', account: `${from.name} ••${from.mask}`, amount: -amount, status: 'Completed' };
      return {
        ...st,
        accounts: adjust(st.accounts, EVERYDAY, -amount),
        transactions: [tx, ...st.transactions],
        // A transfer to a person is not spending, so budgets and the limit don't change.
      };
    });
    return { ok: true };
  }, []);

  const requestMoney = useCallback<Store['requestMoney']>((from, amount) => {
    // API: POST /requests { from, amount } — money arrives when they pay.
    set((st) => ({
      ...st,
      transactions: [{ id: nextId('t'), date: today, name: `Request from ${from}`, category: 'Transfers', account: 'Everyday ••4821', amount, status: 'Pending' }, ...st.transactions],
    }));
    return { ok: true };
  }, []);

  const topUp = useCallback<Store['topUp']>((fromId, amount) => {
    // API: POST /transfers/internal { from, to: 'everyday', amount }
    const check = ref.current.accounts.find((a) => a.id === fromId);
    if (!check) return { ok: false, error: 'Choose an account' };
    if (amount > check.balance) return { ok: false, error: `Only $${check.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} available in ${check.name}` };
    set((st) => {
      const src = st.accounts.find((a) => a.id === fromId)!;
      return {
        ...st,
        accounts: adjust(adjust(st.accounts, fromId, -amount), EVERYDAY, amount),
        transactions: [{ id: nextId('t'), date: today, name: `Top up from ${src.name}`, category: 'Transfers', account: 'Everyday ••4821', amount, status: 'Completed' }, ...st.transactions],
      };
    });
    return { ok: true };
  }, []);

  const addEntry = useCallback<Store['addEntry']>(({ name, amount, category, date, kind }) => {
    // API: POST /transactions
    const signed = kind === 'expense' ? -amount : amount;
    const thisMonth = date.startsWith(today.slice(0, 7)); // only this month's entries move the month totals
    set((st) => {
      const budgeted = st.budgets.some((b) => b.category === category);
      return {
      ...st,
      accounts: adjust(st.accounts, EVERYDAY, signed),
      transactions: [{ id: nextId('t'), date, name, category, account: 'Everyday ••4821', amount: signed, status: 'Completed' } as Transaction, ...st.transactions].sort((a, b) => b.date.localeCompare(a.date)),
      budgets: kind === 'expense' && thisMonth ? st.budgets.map((b) => (b.category === category ? { ...b, spent: b.spent + amount } : b)) : st.budgets,
      unbudgeted: kind === 'expense' && thisMonth && !budgeted ? st.unbudgeted + amount : st.unbudgeted,
      monthIncome: kind === 'income' && thisMonth ? st.monthIncome + amount : st.monthIncome,
      };
    });
    return { ok: true };
  }, []);

  const addAccount = useCallback<Store['addAccount']>(({ type, nickname }) => {
    // API: POST /accounts (usually via Plaid / TrueLayer / your aggregator)
    set((st) => {
      const mask = String(1000 + ((st.accounts.length * 7919) % 8999));
      const accType: Account['type'] = type === 'Credit card' ? 'Credit' : type;
      const account: Account = { id: nextId('a'), name: nickname, type: accType, institution: 'Linked just now', mask, balance: 0, change: 0, spark: [10, 10, 10, 10, 10, 10, 10, 10] };
      const card: BankCard | null = type === 'Credit card' || type === 'Checking' ? { id: nextId('c'), kind: type === 'Credit card' ? 'Credit' : 'Debit', last4: mask, holder: `${st.profile.firstName} ${st.profile.lastName}`, expires: '12/30', network: 'VISA', balance: 0, tone: 'light' } : null;
      return { ...st, accounts: [...st.accounts, account], cards: card ? [...st.cards, card] : st.cards };
    });
    return { ok: true };
  }, []);

  const addGoal = useCallback<Store['addGoal']>(({ name, target, due }) => {
    // API: POST /goals
    set((st) => ({
      ...st,
      goals: [...st.goals, { id: nextId('g'), name, icon: 'shield', saved: 0, target, due: monthLabel(due), term: due <= '2027-12' ? 'short' : 'long', monthly: Math.max(1, Math.round(target / 12)), status: 'On track' }],
    }));
    return { ok: true };
  }, []);

  const setBudget = useCallback<Store['setBudget']>((category, limit) => {
    // API: PUT /budgets/:category { limit }
    set((st) =>
      category === 'All spending'
        ? { ...st, spendingLimit: { ...st.spendingLimit, limit } }
        : {
            ...st,
            budgets: st.budgets.some((b) => b.category === category)
              ? st.budgets.map((b) => (b.category === category ? { ...b, limit } : b))
              : [...st.budgets, { id: nextId('b'), category, spent: 0, limit }],
          },
    );
    return { ok: true };
  }, []);

  const updateProfile = useCallback<Store['updateProfile']>((p) => {
    // API: PATCH /me
    set((st) => ({ ...st, profile: { ...st.profile, ...p } }));
    return { ok: true };
  }, []);

  const markAllRead = useCallback(() => set((st) => ({ ...st, unread: 0 })), []);
  const setRoundUps = useCallback((on: boolean) => set((st) => ({ ...st, roundUps: on })), []);

  const value = useMemo<Store>(() => {
    const totalBalance = s.accounts.filter((a) => CASH_TYPES.includes(a.type)).reduce((x, a) => x + a.balance, 0);
    const netWorth = s.accounts.reduce((x, a) => x + a.balance, 0);
    const monthSpent = s.budgets.reduce((x, b) => x + b.spent, 0) + s.unbudgeted;
    return { ...s, totalBalance, netWorth, monthSpent, monthSaved: s.monthIncome - monthSpent, spendingLimit: { spent: monthSpent, limit: s.spendingLimit.limit }, everyday: s.accounts.find((a) => a.id === EVERYDAY)!, sendMoney, requestMoney, topUp, addEntry, addAccount, addGoal, setBudget, updateProfile, markAllRead, setRoundUps };
  }, [s, sendMoney, requestMoney, topUp, addEntry, addAccount, addGoal, setBudget, updateProfile, markAllRead, setRoundUps]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
}
