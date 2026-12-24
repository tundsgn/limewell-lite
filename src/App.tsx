import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AppContext, type Accent, type AppCtx, type DialogKind, type Route, type Theme, type ThemePref } from './app-context';
import { AppDialogs } from './components/Dialogs';
import { ToastProvider } from './components/overlays';
import { Shell } from './components/Shell';
import { Dashboard } from './pages/Dashboard';
import { Settings } from './pages/Settings';
import { Transactions } from './pages/Transactions';

const ROUTES: Route[] = ['dashboard', 'transactions', 'settings'];
const TITLES: Record<Route, string> = {
  dashboard: 'Dashboard',
  accounts: 'Accounts',
  transactions: 'Transactions',
  cashflow: 'Cash flow',
  budget: 'Budget',
  investments: 'Investments',
  assistant: 'Assistant',
  settings: 'Settings',
  signin: 'Sign in',
};

function parseHash(): { route: Route; sub: string | null } {
  const [path, query] = window.location.hash.replace(/^#\/?/, '').split('?');
  const route = (ROUTES.includes(path as Route) ? path : 'dashboard') as Route;
  const sub = new URLSearchParams(query ?? '').get('tab');
  return { route, sub };
}

export default function App() {
  const [loc, setLoc] = useState(parseHash);
  // Incremented on every menu click so the same page re-plays its entrance animation.
  const [visit, setVisit] = useState(0);
  const [theme, setThemeState] = useState<Theme>(() => (document.documentElement.dataset.theme as Theme) || 'light');
  const [themePref, setThemePrefState] = useState<ThemePref>(() => {
    const saved = localStorage.getItem('lw-theme');
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  });
  const [accent, setAccentState] = useState<Accent>(() => (document.documentElement.dataset.accent as Accent) || 'blue');
  const [dialog, setDialog] = useState<{ kind: DialogKind; payload?: string }>({ kind: null });
  const mainRef = useRef<HTMLElement>(null);
  // Same-page changes (e.g. a tab) swap content in place: no transition, no scroll jump.
  const soft = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    const on = () => {
      setLoc(parseHash());
      if (soft.current) return;
      setVisit((v) => v + 1);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  useEffect(() => {
    document.title = `${TITLES[loc.route]} · Limewell`;
    if (first.current) {
      first.current = false;
      return;
    }
    if (soft.current) {
      soft.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  }, [loc, visit]);

  const [leaving, setLeaving] = useState(false);
  const leaveTimer = useRef<number>();

  const navigate = useCallback((route: Route, sub: string | null = null) => {
    const hash = `#/${route}${sub && sub !== 'all' ? `?tab=${sub}` : ''}`;
    if (parseHash().route === route && window.location.hash !== hash) {
      soft.current = true;
      window.location.hash = hash;
      return;
    }
    const go = () => {
      setLeaving(false);
      if (window.location.hash === hash) setVisit((v) => v + 1); // same page: replay animations
      else window.location.hash = hash;
    };
    // Page transition: the current page fades/lifts out, then the next page plays its entrance.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    window.clearTimeout(leaveTimer.current);
    setLeaving(true);
    leaveTimer.current = window.setTimeout(go, 200);
  }, []);

  const setTheme = useCallback((t: Theme) => {
    const root = document.documentElement;
    const apply = () => {
      root.classList.add('theme-switching');
      root.dataset.theme = t;
      flushSync(() => setThemeState(t));
    };
    // Theme switch: the new theme wipes across the screen (View Transitions API, where supported).
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    const done = () => requestAnimationFrame(() => root.classList.remove('theme-switching'));
    if (doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const vt = doc.startViewTransition(apply) as { finished?: Promise<void> };
      vt.finished?.then(done, done);
    } else {
      apply();
      done();
    }
  }, []);

  const setThemePref = useCallback(
    (p: ThemePref) => {
      localStorage.setItem('lw-theme', p);
      setThemePrefState(p);
      const resolved: Theme = p === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : p;
      if (resolved !== document.documentElement.dataset.theme) setTheme(resolved);
    },
    [setTheme],
  );

  // "System" keeps following the OS when it switches between light and dark.
  useEffect(() => {
    if (themePref !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => setTheme(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [themePref, setTheme]);

  // The topbar toggle picks a fixed theme.
  const toggleTheme = useCallback((t: Theme) => setThemePref(t), [setThemePref]);

  const setAccent = useCallback((a: Accent) => {
    document.documentElement.dataset.accent = a;
    localStorage.setItem('lw-accent', a);
    setAccentState(a);
  }, []);

  const openDialog = useCallback((kind: DialogKind, payload?: string) => setDialog({ kind, payload }), []);

  // The AI assistant ships with the full Limewell template.
  const openAssistant = useCallback(() => window.open('https://7tdesign.gumroad.com/l/limewell', '_blank', 'noreferrer'), []);

  const ctx: AppCtx = useMemo(
    () => ({ route: loc.route, sub: loc.sub, navigate, theme, setTheme: toggleTheme, themePref, setThemePref, accent, setAccent, openDialog, openAssistant }),
    [loc, navigate, theme, toggleTheme, themePref, setThemePref, accent, setAccent, openDialog, openAssistant],
  );

  const pageKey = `${loc.route}-${visit}`;
  const page = loc.route === 'transactions' ? <Transactions /> : loc.route === 'settings' ? <Settings /> : <Dashboard />;

  return (
    <AppContext.Provider value={ctx}>
      <ToastProvider>
        <Shell>
          <main id="main" ref={mainRef} tabIndex={-1} className={`page${leaving ? ' page--leaving' : ''}`} key={pageKey} style={{ outline: 'none' }}>
            {page}
          </main>
        </Shell>
        <AppDialogs kind={dialog.kind} payload={dialog.payload} onClose={() => setDialog({ kind: null })} />
      </ToastProvider>
    </AppContext.Provider>
  );
}
