import { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, Download, Plus, Repeat, Search, X } from 'lucide-react';
import { useApp } from '../app-context';
import { useToast } from '../components/overlays';
import { TxIcon, statusTone } from '../components/TxIcon';
import { Badge, Button, Card, RollingNumber, PageHead, Tabs, revealListTop } from '../components/ui';
import { type TxCategory } from '../data';
import { useStore } from '../store';
import { money, shortDate, signedMoney } from '../format';

type View = 'all' | 'recurring' | 'pending';
type Flow = 'any' | 'in' | 'out';
const PAGE = 10;

export function Transactions() {
  const { sub, navigate, openDialog } = useApp();
  const toast = useToast();
  const view = (sub as View) ?? 'all';
  const { transactions } = useStore();
  // A search typed in the topbar arrives here; clear it once read so it does not stick.
  const [q, setQ] = useState(() => sessionStorage.getItem('lw-search') ?? '');
  useEffect(() => sessionStorage.removeItem('lw-search'), []);
  const [cat, setCat] = useState<'all' | TxCategory>('all');
  const [flow, setFlow] = useState<Flow>('any');
  const [account, setAccount] = useState('all');
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(0);

  const categories = useMemo(() => Array.from(new Set(transactions.map((t) => t.category))).sort(), [transactions]);
  const accountsList = useMemo(() => Array.from(new Set(transactions.map((t) => t.account))).sort(), [transactions]);

  const rows = useMemo(() => {
    let r = transactions.filter((t) => {
      if (view === 'recurring' && !t.recurring) return false;
      if (view === 'pending' && t.status !== 'Pending') return false;
      if (cat !== 'all' && t.category !== cat) return false;
      if (account !== 'all' && t.account !== account) return false;
      if (flow === 'in' && t.amount < 0) return false;
      if (flow === 'out' && t.amount > 0) return false;
      if (q && !`${t.name} ${t.category} ${t.account}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
    r = [...r].sort((a, b) => (sortDesc ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
    return r;
  }, [transactions, view, cat, account, flow, q, sortDesc]);

  useEffect(() => setPage(0), [view, cat, account, flow, q]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const visible = rows.slice(page * PAGE, page * PAGE + PAGE);
  const inSum = rows.filter((r) => r.amount > 0).reduce((s, r) => s + r.amount, 0);
  const outSum = rows.filter((r) => r.amount < 0).reduce((s, r) => s + r.amount, 0);
  const filtersOn = q || cat !== 'all' || flow !== 'any' || account !== 'all';

  return (
    <>
      <PageHead
        title="Transactions"
        sub="Every payment, transfer and deposit across your accounts"
        actions={
          <>
            <Button size={40} onClick={() => toast({ title: 'Export started', description: `${rows.length} transactions → CSV` })}>
              <Download aria-hidden="true" /> Export
            </Button>
            <Button variant="primary" size={40} onClick={() => openDialog('newTx')}>
              <Plus aria-hidden="true" /> Add
            </Button>
          </>
        }
      />

      <div className="grid grid-stats">
        <Card index={1} className="stat stat--feature">
          <p className="label">Money in</p>
          <RollingNumber value={inSum} className="amount pos" />
        </Card>
        <Card index={2} className="stat">
          <p className="label">Money out</p>
          <RollingNumber value={Math.abs(outSum)} className="amount" />
        </Card>
        <Card index={3} className="stat">
          <p className="label">Transactions shown</p>
          <RollingNumber value={rows.length} format={(n) => `${Math.round(n)}`} className="amount" />
        </Card>
      </div>

      <Card index={4} labelledBy="tx-table-title">
        <div className="row row--between row--wrap sticky-bar" style={{ gap: 12 }}>
          <h2 id="tx-table-title" className="card__title">
            {view === 'recurring' ? 'Recurring payments' : view === 'pending' ? 'Pending' : 'History'}
          </h2>
          <Tabs
            label="Transaction view"
            value={view}
            onChange={(v) => {
              navigate('transactions', v);
              revealListTop(document.getElementById('tx-table-title'));
            }}
            options={[
              { value: 'all', label: 'All' },
              { value: 'recurring', label: 'Recurring' },
              { value: 'pending', label: 'Pending' },
            ]}
            controls="tx-table"
          />
        </div>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 8 }} role="group" aria-label="Filters">
          <div className="input-icon">
            <Search aria-hidden="true" />
            <label htmlFor="tx-q" className="sr-only">
              Search
            </label>
            <input id="tx-q" className="input" type="search" placeholder="Search name or category" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div>
            <label htmlFor="tx-cat" className="sr-only">
              Category
            </label>
            <select id="tx-cat" className="select" value={cat} onChange={(e) => setCat(e.target.value as TxCategory | 'all')}>
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tx-acc" className="sr-only">
              Account
            </label>
            <select id="tx-acc" className="select" value={account} onChange={(e) => setAccount(e.target.value)}>
              <option value="all">All accounts</option>
              {accountsList.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tx-flow" className="sr-only">
              Direction
            </label>
            <select id="tx-flow" className="select" value={flow} onChange={(e) => setFlow(e.target.value as Flow)}>
              <option value="any">Money in & out</option>
              <option value="in">Money in</option>
              <option value="out">Money out</option>
            </select>
          </div>
        </div>
        {filtersOn && (
          <div>
            <Button
              variant="ghost"
              size={28}
              onClick={() => {
                setQ('');
                setCat('all');
                setFlow('any');
                setAccount('all');
              }}
            >
              <X aria-hidden="true" /> Clear filters
            </Button>
          </div>
        )}

        <div className="table-wrap" id="tx-table">
          <table className="table table--cards">
            <caption className="sr-only">Transactions, {rows.length} results, sorted by date {sortDesc ? 'newest first' : 'oldest first'}</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col" aria-sort={sortDesc ? 'descending' : 'ascending'}>
                  <Button variant="ghost" size={24} style={{ marginLeft: -8 }} onClick={() => setSortDesc((v) => !v)}>
                    Date <ArrowDownUp aria-hidden="true" />
                  </Button>
                </th>
                <th scope="col">Category</th>
                <th scope="col">Account</th>
                <th scope="col">Status</th>
                <th scope="col" className="num">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((t, i) => (
                <tr key={t.id} className="row-in" style={{ ['--i' as string]: i }}>
                  <td className="td-primary">
                    <span className="cell-main">
                      <TxIcon category={t.category} size={32} />
                      <span style={{ fontWeight: 500 }}>{t.name}</span>
                      {t.recurring && (
                        <span title="Recurring" className="muted" style={{ display: 'inline-flex' }}>
                          <Repeat aria-hidden="true" style={{ width: 14, height: 14 }} />
                          <span className="sr-only">(recurring)</span>
                        </span>
                      )}
                    </span>
                  </td>
                  <td data-label="Date" className="tabular">
                    {shortDate(t.date)}
                  </td>
                  <td data-label="Category">{t.category}</td>
                  <td data-label="Account" className="muted">
                    {t.account}
                  </td>
                  <td data-label="Status">
                    <Badge tone={statusTone(t.status)}>{t.status}</Badge>
                  </td>
                  <td data-label="Amount" className={`num ${t.amount > 0 ? 'pos' : ''}`} style={{ fontWeight: 600 }}>
                    {signedMoney(t.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <p className="empty">No transactions match these filters.</p>}
        </div>

        <nav className="row row--between row--wrap" aria-label="Pagination">
          <p className="label">
            Showing {rows.length ? page * PAGE + 1 : 0}–{Math.min(rows.length, page * PAGE + PAGE)} of {rows.length} · net {money(inSum + outSum)}
          </p>
          <div className="row">
            <Button size={32} disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button size={32} disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </nav>
      </Card>
    </>
  );
}
