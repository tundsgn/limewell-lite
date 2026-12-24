import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeftRight,
  Bell,
  ChevronDown,
  CircleHelp,
  LayoutGrid,
  LineChart,
  Menu,
  Moon,
  PiggyBank,
  Plus,
  Search,
  Sparkles,
  ArrowUp,
  Settings,
  Sun,
  Wallet,
  Waves,
  X,
  Zap,
} from "lucide-react";
import { useApp, type Route } from "../app-context";
import { useStore } from "../store";
import { notifications } from "../data";
import { Avatar, Button, IconButton } from "./ui";

/** Pages that ship with the full Limewell template. Lite links them to the shop. */
export const PRO_URL = "https://7tdesign.gumroad.com/l/limewell";

const NAV: { id: Route; label: string; icon: ReactNode; tag?: string; pro?: true }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutGrid /> },
  { id: "accounts", label: "Accounts", icon: <Wallet />, pro: true },
  { id: "transactions", label: "Transactions", icon: <ArrowLeftRight /> },
  { id: "cashflow", label: "Cash flow", icon: <Waves />, pro: true },
  { id: "budget", label: "Budget", icon: <PiggyBank />, pro: true },
  { id: "investments", label: "Investments", icon: <LineChart />, pro: true },
  { id: "assistant", label: "AI assistant", icon: <Sparkles />, pro: true },
];

const TX_SUB = [
  { id: "all", label: "History" },
  { id: "recurring", label: "Recurring" },
  { id: "pending", label: "Pending" },
] as const;

/** 7T Design mark — the maker's logo, used on every 7T product. */
export function Logo() {
  return (
    <span className="brand__mark" aria-hidden="true">
      <svg width="20" height="20" viewBox="-35.5 0 448 448" fill="currentColor">
        <rect x="0" y="0" width="117" height="117" rx="22" />
        <rect x="130" y="0" width="117" height="117" rx="22" />
        <rect x="260" y="0" width="117" height="117" rx="22" />
        <rect x="0" y="130" width="117" height="55" rx="14" />
        <rect x="260" y="130" width="117" height="117" rx="22" />
        <rect x="151" y="230" width="117" height="117" rx="22" />
        <rect x="44" y="331" width="116" height="117" rx="22" />
      </svg>
    </span>
  );
}

function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const { route, sub, navigate, openDialog, openAssistant } = useApp();
  const [txOpen, setTxOpen] = useState(true);
  const [promo, setPromo] = useState(true);
  const { transactions } = useStore();
  const counts: Record<string, number> = {
    all: transactions.length,
    recurring: transactions.filter((t) => t.recurring).length,
    pending: transactions.filter((t) => t.status === "Pending").length,
  };

  const go = (r: Route, s?: string | null) => {
    navigate(r, s);
    onNavigate();
  };

  return (
    <nav className="sidebar" id="sidebar" aria-label="Main">
      <a
        href="#/dashboard"
        className="brand"
        onClick={(e) => {
          e.preventDefault();
          go("dashboard");
        }}
      >
        <Logo />
        Limewell
      </a>

      <div className="nav">
        {NAV.map((item) =>
          item.id === "transactions" ? (
            <div key={item.id}>
              <div className="row" style={{ gap: 0 }}>
                <button
                  type="button"
                  className="nav__item"
                  aria-current={route === "transactions" ? "page" : undefined}
                  onClick={() => go("transactions", "all")}
                >
                  {item.icon}
                  {item.label}
                </button>
                <IconButton
                  label={
                    txOpen
                      ? "Collapse transactions menu"
                      : "Expand transactions menu"
                  }
                  icon={
                    <ChevronDown
                      style={{
                        transform: txOpen ? "rotate(180deg)" : undefined,
                        transition: "transform 160ms",
                      }}
                    />
                  }
                  variant="ghost"
                  size={32}
                  aria-expanded={txOpen}
                  aria-controls="tx-sub"
                  onClick={() => setTxOpen((v) => !v)}
                />
              </div>
              {txOpen && (
                <ul className="nav__sub" id="tx-sub">
                  {TX_SUB.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        className="nav__subitem"
                        aria-current={
                          route === "transactions" && (sub ?? "all") === s.id
                            ? "true"
                            : undefined
                        }
                        onClick={() => go("transactions", s.id)}
                      >
                        {s.label}
                        <span
                          className={`nav__count${s.id === "pending" && counts[s.id] ? " nav__count--warn" : ""}`}
                        >
                          {counts[s.id]}
                          <span className="sr-only"> items</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : item.pro ? (
            <a
              key={item.id}
              className="nav__item"
              href={PRO_URL}
              target="_blank"
              rel="noreferrer"
            >
              {item.icon}
              {item.label}
              <span className="nav__tag">Pro</span>
              <span className="sr-only"> (full version, opens the shop in a new tab)</span>
            </a>
          ) : (
            <button
              key={item.id}
              type="button"
              className="nav__item"
              aria-current={route === item.id ? "page" : undefined}
              onClick={() => {
                if (item.id === "assistant") {
                  openAssistant();
                  onNavigate();
                } else go(item.id);
              }}
            >
              {item.icon}
              {item.label}
              {item.tag && <span className="nav__tag">{item.tag}</span>}
            </button>
          ),
        )}
      </div>

      <hr className="divider" />

      <div className="nav">
        <button
          type="button"
          className="nav__item"
          aria-current={route === "settings" ? "page" : undefined}
          onClick={() => go("settings")}
        >
          <Settings />
          Settings
        </button>
        <button
          type="button"
          className="nav__item"
          onClick={() => openDialog("help")}
        >
          <CircleHelp />
          Help center
        </button>
      </div>

      <div className="sidebar__foot">
        {promo && (
          <div className="promo">
            <span className="promo__icon" aria-hidden="true">
              <Zap />
            </span>
            <p className="promo__title">Get the full Limewell</p>
            <p className="label">
              9 pages, AI assistant and drag & drop widgets.
            </p>
            <Button
              variant="accent"
              size={36}
              block
              onClick={() => window.open(PRO_URL, "_blank", "noreferrer")}
            >
              See Limewell · $39
            </Button>
            <IconButton
              className="promo__close"
              label="Hide upgrade offer"
              icon={<X />}
              variant="ghost"
              size={32}
              onClick={() => setPromo(false)}
            />
          </div>
        )}
        <p className="label" style={{ padding: "0 8px" }}>
          Limewell Lite · by 7T Design
        </p>
      </div>
    </nav>
  );
}

function Topbar({ onMenu, navOpen }: { onMenu: () => void; navOpen: boolean }) {
  const { theme, setTheme, navigate, openDialog } = useApp();
  const { profile } = useStore();
  return (
    <header className="topbar">
      <IconButton
        className="menu-btn"
        label="Open menu"
        icon={<Menu />}
        size={40}
        onClick={onMenu}
        aria-expanded={navOpen}
        aria-controls="sidebar"
      />
      <form
        className="topbar__search input-icon"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem(
            "q",
          ) as HTMLInputElement;
          // Hand the query to the Transactions page, which reads it on mount.
          sessionStorage.setItem("lw-search", input.value.trim());
          input.value = "";
          navigate("transactions", "all");
        }}
      >
        <Search aria-hidden="true" />
        <label htmlFor="global-search" className="sr-only">
          Search transactions
        </label>
        <input
          id="global-search"
          name="q"
          className="input"
          type="search"
          placeholder="Search transactions, accounts…"
        />
      </form>
      <div className="topbar__actions">
        <NotificationsMenu />
        <IconButton
          label={
            theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
          }
          icon={theme === "dark" ? <Sun /> : <Moon />}
          size={40}
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        />
        <IconButton
          className="hide-sm"
          label="Settings"
          icon={<Settings />}
          size={40}
          onClick={() => navigate("settings")}
        />
        <button
          type="button"
          className="user-chip"
          onClick={() => navigate("settings")}
        >
          <Avatar
            name={`${profile.firstName} ${profile.lastName}`}
            color="var(--sand)"
            size={32}
          />
          <span className="user-chip__text">
            <span className="user-chip__name" style={{ display: "block" }}>
              {profile.firstName} {profile.lastName}
            </span>
            <span className="label">{profile.plan} plan</span>
          </span>
        </button>
        <Button
          variant="primary"
          size={40}
          className="hide-sm"
          onClick={() => openDialog("newTx")}
        >
          <Plus aria-hidden="true" />
          <span>New entry</span>
        </Button>
      </div>
    </header>
  );
}

/** Soft gradient blobs behind the UI — they follow the current accent colour. */
export function Blobs() {
  return (
    <div className="bg-blobs" aria-hidden="true">
      <span className="blob blob--1" />
      <span className="blob blob--2" />
      <span className="blob blob--3" />
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [navOpen, setNavOpen] = useState(false);
  const { route } = useApp();

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNavOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  useEffect(() => setNavOpen(false), [route]);

  return (
    <div className={`app${navOpen ? " is-nav-open" : ""}`}>
      <Blobs />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Sidebar onNavigate={() => setNavOpen(false)} />
      {navOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setNavOpen(false)}
        />
      )}
      <div className="main">
        <Topbar onMenu={() => setNavOpen(true)} navOpen={navOpen} />
        {children}
      </div>
      <BackToTop />
    </div>
  );
}

/* ---------- Notifications dropdown ---------- */
function NotificationsMenu() {
  const { unread, markAllRead } = useStore();
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState(0); // how many were new when opened
  const wrap = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      setFresh(unread);
      markAllRead();
    }
    setOpen((v) => !v);
  };

  return (
    <span ref={wrap} className="notif">
      {/* Inner wrapper anchors the dot to the bell, even when .notif is static (phones). */}
      <span className="notif__btn">
        <IconButton
          ref={btn}
          label={unread ? `Notifications, ${unread} new` : "Notifications"}
          icon={<Bell />}
          size={40}
          aria-expanded={open}
          aria-controls="notif-panel"
          aria-haspopup="true"
          onClick={toggle}
        />
        {unread > 0 && <span className="dot-indicator" aria-hidden="true" />}
      </span>
      {open && (
        <div
          id="notif-panel"
          className="notif__panel"
          role="region"
          aria-label="Notifications"
        >
          <div className="notif__head">
            <p className="notif__title">Notifications</p>
            <span className="label">
              {fresh ? `${fresh} new` : "All caught up"}
            </span>
          </div>
          <ul className="notif__list">
            {notifications.map((n, i) => (
              <li
                key={n.id}
                className={`notif__item${i < fresh ? " is-new" : ""}`}
              >
                <span className="notif__dot" aria-hidden="true" />
                <span className="notif__text">
                  <span className="notif__item-title">
                    {n.title}
                    {i < fresh && <span className="sr-only"> (new)</span>}
                  </span>
                  <span className="label">{n.body}</span>
                  <span className="notif__time">{n.time}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </span>
  );
}

/* ---------- Back to top: appears after you scroll down a long page ---------- */
function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() =>
        setShow(window.scrollY > window.innerHeight * 1.2),
      );
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  const toTop = () => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };
  return (
    <button
      type="button"
      className={`to-top${show ? " is-on" : ""}`}
      aria-label="Back to top"
      title="Back to top"
      onClick={toTop}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
    >
      <ArrowUp aria-hidden="true" />
    </button>
  );
}
