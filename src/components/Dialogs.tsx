import { useEffect, useState, type FormEvent } from 'react';
import { BookOpen, Check, Mail, MessageCircle } from 'lucide-react';
import type { DialogKind } from '../app-context';
import { contacts, notifications, type TxCategory } from '../data';
import { useStore, type ActionResult } from '../store';

const CATEGORIES: TxCategory[] = ['Housing', 'Food & dining', 'Transport', 'Health', 'Shopping', 'Subscriptions', 'Utilities', 'Entertainment', 'Travel', 'Income', 'Transfers', 'Investments'];
import { money } from '../format';
import { Dialog, useToast } from './overlays';
import { Button, Field, IconTile } from './ui';

const TITLES: Record<Exclude<DialogKind, null>, { title: string; desc?: string }> = {
  send: { title: 'Send money', desc: 'Transfers between Limewell users arrive instantly.' },
  request: { title: 'Request money', desc: 'We will send them a secure payment link.' },
  topup: { title: 'Top up balance', desc: 'Move money in from a linked account.' },
  newTx: { title: 'New entry', desc: 'Log a cash payment or a manual transaction.' },
  addCard: { title: 'Add a card or account', desc: 'Demo only — no real connection is made.' },
  addGoal: { title: 'New savings goal', desc: 'Set a target and we will suggest a monthly amount.' },
  addBudget: { title: 'Set a budget', desc: 'Get alerts at 85% and 100% of the limit.' },
  upgrade: { title: 'Limewell Plus', desc: 'Everything in Personal, plus forecasting and sharing.' },
  notifications: { title: 'Notifications', desc: 'Latest activity on your accounts' },
  help: { title: 'Help center', desc: 'How can we help?' },
};

export function AppDialogs({ kind, payload, onClose }: { kind: DialogKind; payload?: string; onClose: () => void }) {
  const toast = useToast();
  const store = useStore();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const meta = kind ? TITLES[kind] : { title: '' };

  // Fresh form every time a dialog opens (Cancel / Esc used to keep the old amount).
  useEffect(() => {
    setAmount('');
    setError(null);
    if (kind === 'notifications') store.markAllRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  const value = Number(amount);
  const field = (e: FormEvent<HTMLFormElement>, name: string) => (e.currentTarget.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null)?.value ?? '';

  /** Validate the amount, run the store action, then confirm with a toast. */
  const submit = (e: FormEvent<HTMLFormElement>, run: () => ActionResult, title: string, description?: string) => {
    e.preventDefault();
    if (!(value > 0)) {
      setError('Enter an amount greater than $0');
      return;
    }
    const res = run();
    if (!res.ok) {
      setError(res.error ?? 'Something went wrong');
      return;
    }
    toast({ title, description });
    onClose();
  };

  const amountField = (hint?: string) => (
    <Field label="Amount" hint={hint} error={error}>
      {(id) => (
        <input
          id={id}
          name="amount"
          className="input tabular"
          inputMode="decimal"
          placeholder="$0.00"
          autoComplete="off"
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          value={amount}
          onChange={(e) => {
            const v = e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').replace(/(\.\d{2})\d+/, '$1');
            setAmount(v);
            setError(null);
          }}
          style={{ fontSize: 'var(--fs-20)', fontWeight: 600, height: 48 }}
        />
      )}
    </Field>
  );
  const amt = money(value || 0);
  const footer = (submitLabel: string) => (
    <div className="dialog__foot">
      <Button variant="ghost" size={40} onClick={onClose}>
        Cancel
      </Button>
      <Button type="submit" variant="primary" size={40}>
        {submitLabel}
      </Button>
    </div>
  );

  let body: JSX.Element | null = null;
  switch (kind) {
    case 'send':
    case 'request':
      body = (
        <form
          className="stack-16"
          noValidate
          onSubmit={(e) => {
            const who = field(e, 'to');
            const note = field(e, 'note').trim();
            if (kind === 'send') submit(e, () => store.sendMoney(who, value, note), `Sent ${amt}`, `To ${who} · from ${store.everyday.name} ••${store.everyday.mask}`);
            else submit(e, () => store.requestMoney(who, value), `Requested ${amt}`, `${who} will get a payment link · shows as Pending`);
          }}
        >
          <Field label={kind === 'send' ? 'To' : 'From'}>
            {(id) => (
              <select id={id} name="to" className="select" defaultValue={payload ?? contacts[0]!.name}>
                {contacts.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.handle})
                  </option>
                ))}
              </select>
            )}
          </Field>
          {amountField(kind === 'send' ? `${money(store.everyday.balance)} available in ${store.everyday.name}` : undefined)}
          <Field label="Note (optional)">{(id) => <input id={id} name="note" className="input" placeholder="Dinner on Friday" maxLength={60} />}</Field>
          {footer(kind === 'send' ? 'Send now' : 'Send request')}
        </form>
      );
      break;
    case 'topup': {
      const sources = store.accounts.filter((a) => a.type === 'Savings' || a.type === 'Brokerage');
      body = (
        <form
          className="stack-16"
          noValidate
          onSubmit={(e) => {
            const src = sources.find((a) => a.id === field(e, 'from'))!;
            submit(e, () => store.topUp(src.id, value), `Added ${amt}`, `From ${src.name} to ${store.everyday.name} ••${store.everyday.mask}`);
          }}
        >
          <Field label="From account">
            {(id) => (
              <select id={id} name="from" className="select" onChange={() => setError(null)}>
                {sources.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} — {money(a.balance)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {amountField(`Goes to ${store.everyday.name} ••${store.everyday.mask}`)}
          {footer('Top up')}
        </form>
      );
      break;
    }
    case 'newTx':
      body = (
        <form
          className="stack-16"
          noValidate
          onSubmit={(e) => {
            const name = field(e, 'desc').trim();
            const kindV = field(e, 'kind') as 'expense' | 'income';
            const category = field(e, 'category') as TxCategory;
            const date = field(e, 'date') || '2026-12-22';
            if (!name) {
              e.preventDefault();
              (e.currentTarget.elements.namedItem('desc') as HTMLInputElement).focus();
              return;
            }
            submit(e, () => store.addEntry({ name, amount: value, category, date, kind: kindV }), 'Entry added', `${kindV === 'expense' ? '−' : '+'}${amt} · ${name}`);
          }}
        >
          <Field label="Description">{(id) => <input id={id} name="desc" className="input" placeholder="Farmers market" required maxLength={60} />}</Field>
          <Field label="Type">
            {(id) => (
              <select id={id} name="kind" className="select" defaultValue="expense">
                <option value="expense">Expense (money out)</option>
                <option value="income">Income (money in)</option>
              </select>
            )}
          </Field>
          <div className="grid grid-2" style={{ gap: 12 }}>
            {amountField()}
            <Field label="Category">
              {(id) => (
                <select id={id} name="category" className="select">
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              )}
            </Field>
          </div>
          <Field label="Date">{(id) => <input id={id} name="date" className="input" type="date" defaultValue="2026-12-22" max="2026-12-22" />}</Field>
          {footer('Add entry')}
        </form>
      );
      break;
    case 'addCard':
      body = (
        <form
          className="stack-16"
          onSubmit={(e) => {
            e.preventDefault();
            const type = field(e, 'type') as 'Checking' | 'Savings' | 'Credit card' | 'Brokerage';
            const nickname = field(e, 'nickname').trim();
            store.addAccount({ type, nickname });
            toast({ title: 'Account linked', description: `${nickname} · ${type}${type === 'Credit card' || type === 'Checking' ? ' · card added to My cards' : ''}` });
            onClose();
          }}
        >
          <Field label="Account type">
            {(id) => (
              <select id={id} name="type" className="select">
                <option>Checking</option>
                <option>Savings</option>
                <option>Credit card</option>
                <option>Brokerage</option>
              </select>
            )}
          </Field>
          <Field label="Nickname">{(id) => <input id={id} name="nickname" className="input" placeholder="Travel card" required maxLength={32} />}</Field>
          {footer('Link account')}
        </form>
      );
      break;
    case 'addGoal':
      body = (
        <form
          className="stack-16"
          noValidate
          onSubmit={(e) => {
            const name = field(e, 'goal').trim();
            const due = field(e, 'due') || '2027-12';
            if (!name) {
              e.preventDefault();
              (e.currentTarget.elements.namedItem('goal') as HTMLInputElement).focus();
              return;
            }
            submit(e, () => store.addGoal({ name, target: value, due }), 'Goal created', `${name} · ${amt} by ${due}`);
          }}
        >
          <Field label="Goal name">{(id) => <input id={id} name="goal" className="input" placeholder="Sabbatical" required maxLength={40} />}</Field>
          {amountField(value > 0 ? `About ${money(Math.round(value / 12))} a month for 12 months` : 'Target amount')}
          <Field label="Target date">{(id) => <input id={id} name="due" className="input" type="month" defaultValue="2027-12" min="2027-01" />}</Field>
          {footer('Create goal')}
        </form>
      );
      break;
    case 'addBudget': {
      const preset = payload ?? 'All spending';
      const current = preset === 'All spending' ? store.spendingLimit.limit : store.budgets.find((b) => b.category === preset)?.limit;
      body = (
        <form
          className="stack-16"
          noValidate
          onSubmit={(e) => {
            const category = field(e, 'category') as 'All spending' | TxCategory;
            submit(e, () => store.setBudget(category, value), 'Budget saved', `${category} · ${amt} per month`);
          }}
        >
          <Field label="Category">
            {(id) => (
              <select id={id} name="category" className="select" defaultValue={preset}>
                <option>All spending</option>
                {CATEGORIES.filter((c) => c !== 'Income' && c !== 'Transfers').map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            )}
          </Field>
          {amountField(current ? `Current limit ${money(current)}` : 'Monthly limit')}
          {footer('Save budget')}
        </form>
      );
      break;
    }
    case 'upgrade':
      body = (
        <form
          className="stack-16"
          onSubmit={(e) => {
            e.preventDefault();
            store.updateProfile({ plan: 'Plus trial' });
            toast({ title: 'Plus trial started', description: '14 days free · cancel anytime in Settings' });
            onClose();
          }}
        >
          <ul className="list" style={{ gap: 8 }}>
            {['12-month cash flow forecast', 'Shared budgets with a partner', 'Unlimited savings goals', 'CSV & PDF exports'].map((f) => (
              <li key={f} className="row" style={{ gap: 8 }}>
                <span className="toast__icon" aria-hidden="true">
                  <Check />
                </span>
                {f}
              </li>
            ))}
          </ul>
          <p className="amount amount--md">
            $6 <span className="label">/ month, billed yearly</span>
          </p>
          {footer('Start free trial')}
        </form>
      );
      break;
    case 'notifications':
      body = (
        <ul className="list" style={{ gap: 8 }}>
          {notifications.map((n, i) => (
            <li key={n.id} className="row-in" style={{ ['--i' as string]: i, padding: 12, borderRadius: 'var(--r-inner)', background: 'var(--surface-2)' }}>
              <p style={{ fontWeight: 600 }}>{n.title}</p>
              <p className="label">{n.body}</p>
              <p className="label" style={{ marginTop: 4 }}>
                {n.time}
              </p>
            </li>
          ))}
        </ul>
      );
      break;
    case 'help':
      body = (
        <div className="stack">
          {[
            { icon: <BookOpen />, t: 'Guides', d: 'Budgets, goals and imports' },
            { icon: <MessageCircle />, t: 'Live chat', d: 'Average reply in 3 minutes' },
            { icon: <Mail />, t: 'Email support', d: 'support@example.com' },
          ].map((x) => (
            <div key={x.t} className="row" style={{ gap: 12, padding: 12, borderRadius: 'var(--r-inner)', border: '1px solid var(--border)' }}>
              <IconTile icon={x.icon} bg="var(--accent-soft)" color="var(--accent-text)" />
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontWeight: 600 }}>{x.t}</span>
                <span className="label">{x.d}</span>
              </span>
              <Button
                size={32}
                aria-label={`Open ${x.t}`}
                onClick={() => {
                  toast({ title: `${x.t} opened`, description: 'Demo action' });
                  onClose();
                }}
              >
                Open
              </Button>
            </div>
          ))}
        </div>
      );
      break;
  }

  return (
    <Dialog open={kind !== null} onClose={onClose} title={meta.title} description={meta.desc}>
      {body}
    </Dialog>
  );
}
