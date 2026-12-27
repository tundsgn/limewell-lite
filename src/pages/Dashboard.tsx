import { useState, type ReactNode } from 'react';
import {
  ArrowDownLeft,
  Check,
  Gauge as GaugeIcon,
  Lightbulb,
  PieChart,
  CreditCard,
  ListOrdered,
  Target,
  BarChart3,
  Receipt,
  LayoutDashboard,
  RotateCcw,
  ArrowUpRight,
  ChevronRight,
  Ellipsis,
  History,
  Laptop,
  Pencil,
  Plane,
  Car,
  House,
  Plus,
  Shield,
  GraduationCap,
  Wallet,
} from 'lucide-react';
import { BlockStairs, Gauge, Sparkline, StackedBars } from '../charts';
import { useApp } from '../app-context';
import { useToast } from '../components/overlays';
import { SortableGrid, resetLayout } from '../components/Sortable';
import { PRO_URL } from '../components/Shell';
import { CardStack } from '../components/BankCard';
import { TxIcon, statusTone } from '../components/TxIcon';
import { Avatar, Badge, Button, Card, CardHeader, CountUp, RollingNumber, Delta, IconButton, PageHead, Progress, Tabs } from '../components/ui';
import { useDragScroll } from '../components/useDragScroll';
import { balanceSeries, contacts, costAnalysis, health, type Goal, type Period } from '../data';
import { useStore } from '../store';
import { compactMoney, money, shortDate, signedMoney } from '../format';

const GOAL_ICON: Record<Goal['icon'], JSX.Element> = {
  shield: <Shield />,
  plane: <Plane />,
  car: <Car />,
  home: <House />,
  laptop: <Laptop />,
  graduation: <GraduationCap />,
};

/* ==========================================================================
   KPI strip — one colour-filled feature tile + three quiet tiles
   ========================================================================== */

function KpiStrip() {
  const { netWorth, monthIncome, monthSpent, monthSaved } = useStore();
  const nov = balanceSeries['12m'][10]!;
  const pct = (now: number, before: number) => Math.round(((now - before) / before) * 1000) / 10;
  const year = balanceSeries['12m'];
  const net = year.reduce<number[]>((acc, d) => [...acc, (acc[acc.length - 1] ?? 18_000) + d.income - d.expenses], []);
  const tiles = [
    { id: 'income', label: 'Income', value: monthIncome, delta: pct(monthIncome, nov.income), invert: false, values: year.map((d) => d.income), color: 'var(--accent)' },
    { id: 'expenses', label: 'Expenses', value: monthSpent, delta: pct(monthSpent, nov.expenses), invert: true, values: year.map((d) => d.expenses), color: 'var(--coral)' },
    { id: 'saved', label: 'Saved this month', value: monthSaved, delta: pct(monthSaved, nov.savings), invert: false, values: year.map((d) => d.savings), color: 'var(--sand)' },
  ];
  return (
    <div className="kpis">
      <section className="kpi kpi--feature rise" style={{ ['--i' as string]: 0 }} aria-labelledby="kpi-net">
        <div className="kpi__top">
          <h2 id="kpi-net" className="kpi__label">
            Net worth
          </h2>
          <span className="kpi__chip">+{health['30d'].delta}% · 30d</span>
        </div>
        <RollingNumber value={netWorth} format={(n) => money(n, false)} className="kpi__value" />
        <Sparkline values={net} color="currentColor" width={220} height={40} />
      </section>
      {tiles.map((t, i) => (
        <section key={t.id} className="kpi rise" style={{ ['--i' as string]: i + 1 }} aria-labelledby={`kpi-${t.id}`}>
          <div className="kpi__top">
            <h2 id={`kpi-${t.id}`} className="kpi__label">
              {t.label}
            </h2>
            <Delta value={t.delta} invert={t.invert} suffix="" />
          </div>
          <RollingNumber value={t.value} format={(n) => money(n, false)} className="kpi__value" />
          <Sparkline values={t.values} color={t.color} width={220} height={40} />
        </section>
      ))}
    </div>
  );
}

function RankedCost() {
  const { budgets, monthSpent } = useStore();
  const [month, setMonth] = useState(costAnalysis[0]!.month);
  // This month comes live from the budgets (same numbers as the Budget page); past months are history.
  const live = month === costAnalysis[0]!.month;
  const m = live
    ? { month, total: monthSpent, slices: budgets.map((b) => ({ name: b.category, pct: Math.round((b.spent / Math.max(1, monthSpent)) * 100), color: '' })) }
    : costAnalysis.find((c) => c.month === month)!;
  const ranked = [...m.slices].filter((s) => s.name !== 'Other').sort((x, y) => y.pct - x.pct).slice(0, 5);
  const top = ranked[0]!;
  return (
    <Card index={3} labelledBy="cost-title">
      <div className="card__head">
        <h2 id="cost-title" className="card__title">
          Where it went
        </h2>
        <label htmlFor="cost-month" className="sr-only">
          Month
        </label>
        <select id="cost-month" className="select select--sm" value={month} onChange={(e) => setMonth(e.target.value)}>
          {costAnalysis.map((c) => (
            <option key={c.month}>{c.month}</option>
          ))}
        </select>
      </div>
      <div>
        <RollingNumber value={m.total} format={(n) => money(n, false)} className="amount amount--md" />
        <p className="label">
          {top.name} leads at {top.pct}%
        </p>
      </div>
      <ol className="rank" aria-label={`Spending by category, ${month}`}>
        {ranked.map((s, i) => (
          <li key={`${month}-${s.name}`} className={`rank__row row-in${i === 0 ? ' is-top' : ''}`} style={{ ['--i' as string]: i }}>
            <span className="rank__n" aria-hidden="true">
              {i + 1}
            </span>
            <span className="rank__name">{s.name}</span>
            <span className="rank__bar" aria-hidden="true">
              <span className="grow-x" style={{ width: `${(s.pct / top.pct) * 100}%`, ['--i' as string]: i }} />
            </span>
            <span className="rank__v tabular">{s.pct}%</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function LimitStatus() {
  const { openDialog } = useApp();
  const { spendingLimit, transactions } = useStore();
  const { spent, limit } = spendingLimit;
  const pending = transactions.filter((t) => t.status === 'Pending' && t.amount < 0).reduce((x, t) => x - t.amount, 0);
  const left = Math.max(0, limit - spent - pending);
  const over = spent + pending > limit;
  const rows = [
    { name: 'Spent', v: spent, color: 'var(--accent)' },
    { name: 'Pending', v: pending, color: 'var(--sand)' },
    { name: 'Left to spend', v: left, color: 'var(--text-muted)' },
  ];
  return (
    <Card index={4} labelledBy="limit-title">
      <div className="card__head">
        <h2 id="limit-title" className="card__title">
          Spending limit
        </h2>
        <IconButton label="Edit spending limit" icon={<Pencil />} variant="ghost" size={32} onClick={() => openDialog('addBudget', 'All spending')} />
      </div>
      <div>
        <p className="amount amount--md tabular">
          <CountUp value={Math.round((spent / limit) * 100)} format={(n) => `${Math.round(n)}`} />
          <span className="amount__unit">% used</span>
        </p>
        <p className="label">{over ? `Over your ${money(limit, false)} limit` : `of ${money(limit, false)} · resets in 9 days`}</p>
      </div>
      <ul className="status-rows">
        {rows.map((r, i) => (
          <li key={r.name} className="row-in" style={{ ['--i' as string]: i }}>
            <span>{r.name}</span>
            <span className="status-rows__bar" aria-hidden="true">
              <span className="grow-x" style={{ width: `${Math.min(100, (r.v / limit) * 100)}%`, background: r.color, ['--i' as string]: i }} />
            </span>
            <span className="tabular">{money(r.v, false)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function HealthCard() {
  const [range, setRange] = useState<keyof typeof health>('30d');
  const h = health[range];
  // Savings rate for the same range, from the monthly series.
  const months = balanceSeries['12m'].slice(range === '30d' ? -1 : range === '90d' ? -3 : 0);
  const inc = months.reduce((x, d) => x + d.income, 0);
  const saved = months.reduce((x, d) => x + d.savings, 0);
  return (
    <Card index={1} className="tint tint--accent" labelledBy="health-title">
      <div className="card__head">
        <h2 id="health-title" className="card__title">
          Financial health
        </h2>
        <Tabs label="Health range" size="sm" value={range} onChange={setRange} options={['30d', '90d', '12m'] as const} />
      </div>
      <Gauge key={range} value={h.score} label="Financial health score out of 100" size={208}>
        <p className="label">health score</p>
      </Gauge>
      <div className="row row--between">
        <span className="tabular">
          Saved <CountUp key={`v${range}`} value={saved} format={(n) => money(n, false)} />
        </span>
        <span className="label tabular">{Math.round((saved / inc) * 1000) / 10}% of income</span>
      </div>
    </Card>
  );
}

/* ---------- Balance ---------- */

function BalanceCard() {
  const [period, setPeriod] = useState<Period>('7d');
  const data = balanceSeries[period];
  const sum = data.reduce((a, d) => a + d.income - d.expenses + d.savings, 0);
  const { totalBalance } = useStore();

  return (
    <Card index={0} labelledBy="bal-title">
      <div className="card__head">
        <div>
          <h2 id="bal-title" className="label">
            Total balance · checking, savings & cash
          </h2>
          <RollingNumber value={totalBalance} className="amount amount--xl" />
          <p className="label">
            Net <RollingNumber value={sum} format={signedMoney} /> this period
          </p>
        </div>
        <Tabs label="Chart period" value={period} onChange={setPeriod} options={['7d', '30d', '12m'] as const} size="sm" />
      </div>
      <div className="legend" aria-hidden="true">
        <span className="legend__item">
          <span className="legend__dot" style={{ background: 'var(--sand)' }} />
          Savings
        </span>
        <span className="legend__item">
          <span className="legend__dot" style={{ background: 'var(--accent)' }} />
          Income
        </span>
        <span className="legend__item">
          <span className="legend__dot" style={{ background: 'var(--coral)' }} />
          Expenses
        </span>
      </div>
      <StackedBars key={period} data={data} label={`Savings, income and expenses, ${period}`} />
    </Card>
  );
}

/* ---------- Allocation (fill columns) ---------- */

function Allocation() {
  const { accounts } = useStore();
  const pots = accounts.filter((a) => a.balance > 0);
  const total = pots.reduce((x, a) => x + a.balance, 0);
  const max = Math.max(...pots.map((a) => a.balance));
  const colors = ['var(--accent)', 'var(--sand)', 'var(--accent-2)', 'var(--coral)'];
  return (
    <Card index={5} labelledBy="alloc-title">
      <CardHeader
        id="alloc-title"
        title="Where your money sits"
        sub={`${money(total, false)} across ${pots.length} accounts`}
        actions={
          <Button variant="ghost" size={32} onClick={() => window.open(PRO_URL, '_blank', 'noreferrer')}>
            View all <ChevronRight aria-hidden="true" />
          </Button>
        }
      />
      <ul className="fill-cols">
        {pots.map((a, i) => {
          const pct = Math.round((a.balance / total) * 100);
          return (
            <li key={a.id} className="fill-col" style={{ ['--i' as string]: i }}>
              <span className="fill-col__v tabular">{compactMoney(a.balance)}</span>
              <span className="fill-col__track" aria-hidden="true">
                <span className="fill-col__fill grow-y" style={{ height: `${Math.max(6, (a.balance / max) * 100)}%`, ['--c' as string]: colors[i % colors.length], ['--i' as string]: i }} />
              </span>
              <span className="fill-col__name">{a.type}</span>
              <span className="label tabular">{pct}%</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function TipsCard() {
  const { roundUps, setRoundUps } = useStore();
  const toast = useToast();
  return (
    <Card index={3} className="tint tint--sand" labelledBy="tip-title">
      <div className="row" style={{ alignItems: 'flex-start', gap: 16 }}>
        <div className="stack" style={{ flex: 1 }}>
          <Badge tone={roundUps ? 'pos' : 'accent'}>{roundUps ? 'Round-ups on' : 'Tip of the week'}</Badge>
          <h2 id="tip-title" className="card__title">
            Round up to save without thinking
          </h2>
          <p className="label">Turn on round-ups and spare change from every card payment flows into your Emergency fund.</p>
          <div>
            <Button
              variant={roundUps ? 'secondary' : 'primary'}
              size={32}
              aria-pressed={roundUps}
              onClick={() => {
                setRoundUps(!roundUps);
                toast(roundUps ? { title: 'Round-ups paused' } : { title: 'Round-ups on', description: 'Spare change now goes to Emergency fund' });
              }}
            >
              {roundUps ? 'Pause round-ups' : 'Turn on round-ups'}
            </Button>
          </div>
        </div>
        <BlockStairs />
      </div>
    </Card>
  );
}

/* ---------- Goals (monitor cards) ---------- */

const GOAL_TONE: Record<Goal['status'], { badge: 'pos' | 'warn' | 'accent'; bar: string }> = {
  'On track': { badge: 'pos', bar: 'var(--accent)' },
  Behind: { badge: 'warn', bar: 'var(--sand)' },
  Ahead: { badge: 'accent', bar: 'var(--accent-2)' },
};

function GoalBoard() {
  const { openDialog } = useApp();
  const [term, setTerm] = useState<'all' | Goal['term']>('all');
  const { goals } = useStore();
  const list = goals.filter((g) => term === 'all' || g.term === term);
  return (
    <Card index={6} labelledBy="goal-title">
      <CardHeader
        id="goal-title"
        title="Savings goals"
        sub={`${goals.length} active · ${goals.filter((g) => g.status !== 'Behind').length} on track or ahead`}
        actions={
          <>
            <Tabs
              label="Goal term"
              size="sm"
              value={term}
              onChange={setTerm}
              options={[
                { value: 'all', label: 'All' },
                { value: 'short', label: 'This year' },
                { value: 'long', label: 'Long term' },
              ]}
            />
          </>
        }
      />
      <ul className="goal-board">
        {list.map((g, i) => {
          const tone = GOAL_TONE[g.status];
          const pct = Math.round((g.saved / g.target) * 100);
          const left = g.target - g.saved;
          return (
            <li key={`${term}-${g.id}`} className="goal-tile pop" style={{ ['--i' as string]: i }}>
              <div className="goal-tile__head">
                <span className="goal-tile__name">
                  <span className="goal-tile__icon" aria-hidden="true">
                    {GOAL_ICON[g.icon]}
                  </span>
                  {g.name}
                </span>
                <Badge tone={tone.badge}>{g.status}</Badge>
              </div>
              <p className="goal-tile__v tabular">
                {money(g.saved, false)}
                <span className="amount__unit"> / {compactMoney(g.target)}</span>
              </p>
              <Progress value={g.saved} max={g.target} size="sm" label={`${g.name} progress`} color={tone.bar} index={i} />
              <div className="row row--between label">
                <span>{pct}% saved</span>
                <span>Due {g.due}</span>
              </div>
              <dl className="goal-tile__stats">
                <div>
                  <dt>Monthly</dt>
                  <dd className="tabular">{money(g.monthly, false)}</dd>
                </div>
                <div>
                  <dt>Left</dt>
                  <dd className="tabular">{compactMoney(left)}</dd>
                </div>
                <div>
                  <dt>ETA</dt>
                  <dd className="tabular">{left <= 0 ? 'Done' : `${Math.ceil(left / g.monthly)} mo`}</dd>
                </div>
              </dl>
            </li>
          );
        })}
        <li className="pop" style={{ ['--i' as string]: list.length }}>
          <button type="button" className="goal-add" onClick={() => openDialog('addGoal')}>
            <Plus aria-hidden="true" />
            Add a goal
          </button>
        </li>
      </ul>
    </Card>
  );
}

function MyCards() {
  const rail = useDragScroll<HTMLDivElement>();
  const { openDialog, navigate } = useApp();
  const { cards } = useStore();
  const [selected, setSelected] = useState<string | null>(null);
  const actions = [
    { id: 'topup', label: 'Top up', icon: <Wallet />, run: () => openDialog('topup') },
    { id: 'send', label: 'Send', icon: <ArrowUpRight />, run: () => openDialog('send') },
    { id: 'request', label: 'Request', icon: <ArrowDownLeft />, run: () => openDialog('request') },
    { id: 'history', label: 'History', icon: <History />, run: () => navigate('transactions', 'all') },
    { id: 'more', label: 'More', icon: <Ellipsis />, run: () => window.open(PRO_URL, '_blank', 'noreferrer') },
  ];
  return (
    <Card index={1} labelledBy="cards-title">
      <CardHeader
        id="cards-title"
        title="My cards"
        sub="Quick actions"
        actions={
          <Button size={32} onClick={() => openDialog('addCard')}>
            <Plus aria-hidden="true" /> Add card
          </Button>
        }
      />
      <CardStack cards={cards} />
      <div className="quick-actions">
        {actions.map((a, i) => (
          <div key={a.id} className="tile pop" style={{ ['--i' as string]: i }}>
            <button type="button" className="tile__btn" aria-labelledby={`qa-${a.id}`} onClick={a.run}>
              {a.icon}
            </button>
            <span id={`qa-${a.id}`} className="tile__caption">
              {a.label}
            </span>
          </div>
        ))}
      </div>
      <hr className="divider" />
      <div className="row row--between">
        <h3 className="card__title" style={{ fontSize: 'var(--fs-14)' }}>
          Quick transfer
        </h3>
        <IconButton label="Manage contacts" icon={<Ellipsis />} variant="ghost" size={32} onClick={() => navigate('settings')} />
      </div>
      <div ref={rail} className="contacts" role="group" aria-label="Choose a contact to send money">
        {contacts.map((c, i) => (
          <div key={c.id} className="tile pop" style={{ ['--i' as string]: i + 5 }}>
            <button
              type="button"
              className="tile__btn tile__btn--round"
              aria-pressed={selected === c.id}
              aria-labelledby={`ct-${c.id}`}
              onClick={() => {
                setSelected(c.id);
                openDialog('send', c.name);
              }}
            >
              <Avatar name={c.name} color={c.color} />
            </button>
            <span id={`ct-${c.id}`} className="tile__caption">
              {c.name}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TxHistory() {
  const { navigate } = useApp();
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const { transactions } = useStore();
  // Demo "today" is 22 Dec 2026; filter by real dates, newest first.
  const since = range === '7d' ? '2026-12-15' : '2026-11-22';
  const list = transactions.filter((t) => t.date >= since).slice(0, 8);
  return (
    <Card index={2} labelledBy="txh-title">
      <CardHeader
        id="txh-title"
        title="Transaction history"
        sub="Latest activity"
        actions={
          <>
            <label htmlFor="txh-range" className="sr-only">
              Range
            </label>
            <select id="txh-range" className="select select--sm" value={range} onChange={(e) => setRange(e.target.value as '7d' | '30d')}>
              <option value="7d">7d</option>
              <option value="30d">30d</option>
            </select>
          </>
        }
      />
      <ul className="list">
        {list.map((t, i) => (
          <li key={t.id} className="list-row row-in" style={{ ['--i' as string]: i }}>
            <TxIcon category={t.category} size={40} />
            <div className="list-row__main">
              <p className="list-row__title">{t.name}</p>
              <p className="list-row__meta">{shortDate(t.date)}</p>
            </div>
            <div className="list-row__end">
              <p className={`list-row__amount ${t.amount >= 0 ? 'pos' : ''}`}>{signedMoney(t.amount)}</p>
              <Badge tone={statusTone(t.status)}>{t.status}</Badge>
            </div>
          </li>
        ))}
      </ul>
      <Button variant="secondary" size={40} block onClick={() => navigate('transactions', 'all')}>
        View all transactions
      </Button>
    </Card>
  );
}

const ZONES = ['dash-main', 'dash-rail'];

/* ---------- Widget library ----------
   Every widget the dashboard can show. `on` = shown by default.
   To add your own: write a component, add one line here. */
type Zone = 'dash-main' | 'dash-rail';
interface WidgetDef {
  id: string;
  zone: Zone;
  title: string;
  desc: string;
  icon: typeof Plus;
  className?: string;
  on: boolean;
  node: ReactNode;
}
const WIDGETS: WidgetDef[] = [
  { id: 'balance', zone: 'dash-main', title: 'Total balance', desc: 'Daily money in and out, 7d to 12m', icon: BarChart3, className: 'w-full', on: true, node: <BalanceCard /> },
  { id: 'cost', zone: 'dash-main', title: 'Where it went', desc: 'Top spending categories by month', icon: ListOrdered, on: true, node: <RankedCost /> },
  { id: 'limit', zone: 'dash-main', title: 'Spending limit', desc: 'Monthly limit, spent and pending', icon: Receipt, on: true, node: <LimitStatus /> },
  { id: 'health', zone: 'dash-main', title: 'Financial health', desc: 'Share of income you saved', icon: GaugeIcon, on: false, node: <HealthCard /> },
  { id: 'alloc', zone: 'dash-main', title: 'Where your money sits', desc: 'Balance split across accounts', icon: PieChart, on: false, node: <Allocation /> },
  { id: 'goals', zone: 'dash-main', title: 'Savings goals', desc: 'Progress, monthly amount and ETA', icon: Target, className: 'w-full', on: true, node: <GoalBoard /> },
  { id: 'cards', zone: 'dash-rail', title: 'My cards', desc: 'Cards, quick actions and transfers', icon: CreditCard, on: true, node: <MyCards /> },
  { id: 'history', zone: 'dash-rail', title: 'Transaction history', desc: 'Latest activity, 7 or 30 days', icon: History, on: true, node: <TxHistory /> },
  { id: 'tips', zone: 'dash-rail', title: 'Tip of the week', desc: 'Round-ups and saving tips', icon: Lightbulb, on: false, node: <TipsCard /> },
];
const WIDGETS_KEY = 'lw-widgets';
const defaultShown = () => WIDGETS.filter((w) => w.on).map((w) => w.id);
function loadShown(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(WIDGETS_KEY) ?? 'null') as string[] | null;
    return Array.isArray(saved) ? saved.filter((id) => WIDGETS.some((w) => w.id === id)) : defaultShown();
  } catch {
    return defaultShown();
  }
}

function WidgetLibrary({ shown, onAdd }: { shown: string[]; onAdd: (id: string) => void }) {
  const hidden = WIDGETS.filter((w) => !shown.includes(w.id));
  return (
    <Card className="widget-lib" labelledBy="wl-title">
      <CardHeader id="wl-title" title="Add widgets" sub={hidden.length ? `${hidden.length} more available · remove any widget with ×` : 'Every widget is on your dashboard · remove any with ×'} />
      {hidden.length > 0 && (
        <ul className="widget-lib__list">
          {hidden.map((w) => (
            <li key={w.id}>
              <button type="button" className="widget-lib__item" onClick={() => onAdd(w.id)} aria-label={`Add ${w.title}`}>
                <span className="widget-lib__icon">
                  <w.icon aria-hidden="true" />
                </span>
                <span className="widget-lib__text">
                  <span className="widget-lib__name">{w.title}</span>
                  <span className="widget-lib__desc">{w.desc}</span>
                </span>
                <span className="widget-lib__add" aria-hidden="true">
                  <Plus />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function Dashboard() {
  const { openDialog } = useApp();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [version, setVersion] = useState(0);
  const [announce, setAnnounce] = useState('');
  const [shown, setShown] = useState<string[]>(loadShown);
  const saveShown = (next: string[]) => {
    setShown(next);
    localStorage.setItem(WIDGETS_KEY, JSON.stringify(next));
  };
  const removeWidget = (id: string) => {
    const w = WIDGETS.find((x) => x.id === id);
    saveShown(shown.filter((x) => x !== id));
    setAnnounce(`${w?.title} removed. Add it back from Add widgets.`);
  };
  const addWidget = (id: string) => {
    const w = WIDGETS.find((x) => x.id === id);
    saveShown([...shown, id]);
    setAnnounce(`${w?.title} added to the end of the dashboard.`);
    requestAnimationFrame(() => document.querySelector(`[data-sort-id="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };
  const zoneItems = (zone: Zone) =>
    WIDGETS.filter((w) => w.zone === zone && shown.includes(w.id)).map((w) => ({ id: w.id, title: w.title, className: w.className, node: w.node }));

  const actions = editing ? (
    <>
      <Button
        variant="secondary"
        size={40}
        onClick={() => {
          resetLayout(ZONES);
          saveShown(defaultShown());
          setVersion((v) => v + 1);
          toast({ title: 'Layout reset', description: 'Default widgets are back in their default order.' });
        }}
      >
        <RotateCcw aria-hidden="true" /> Reset
      </Button>
      <Button
        variant="primary"
        size={40}
        onClick={() => {
          setEditing(false);
          toast({ title: 'Layout saved', description: 'Your widgets and their order are remembered on this device.' });
        }}
      >
        <Check aria-hidden="true" /> Done
      </Button>
    </>
  ) : (
    <>
      <Button variant="secondary" size={40} onClick={() => window.open(PRO_URL, '_blank', 'noreferrer')}>
        <LayoutDashboard aria-hidden="true" /> Customize · Pro
      </Button>
      <Button variant="primary" size={40} onClick={() => openDialog('send')}>
        <ArrowUpRight aria-hidden="true" /> Send money
      </Button>
    </>
  );

  const { profile } = useStore();
  return (
    <>
      <PageHead
        title={`Good morning, ${profile.firstName}`}
        sub={editing ? 'Drag to rearrange, × to remove, or add widgets below' : 'Tuesday, 22 December · 5 accounts synced 2 min ago'}
        actions={actions}
      />
      <p className="sr-only" aria-live="assertive">
        {announce}
      </p>
      <KpiStrip />
      {editing && <WidgetLibrary shown={shown} onAdd={addWidget} />}
      <div className={`dash${editing ? ' is-editing' : ''}`}>
        <SortableGrid zone="dash-main" version={version} editing={editing} onAnnounce={setAnnounce} onRemove={removeWidget} className="dash__widgets" items={zoneItems('dash-main')} />
        <SortableGrid zone="dash-rail" version={version} editing={editing} onAnnounce={setAnnounce} onRemove={removeWidget} className="dash__rail" items={zoneItems('dash-rail')} />
      </div>
    </>
  );
}
