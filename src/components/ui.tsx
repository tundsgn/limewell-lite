import { Children, Fragment, isValidElement, forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useCountUp } from '../hooks';
import { initials, money } from '../format';

/* ---------- Button ---------- */
type Size = 24 | 28 | 32 | 36 | 40;
type Variant = 'primary' | 'secondary' | 'ghost' | 'accent' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 36, block, className = '', type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`btn btn--${variant} btn--${size}${block ? ' btn--block' : ''} ${className}`}
      {...rest}
    />
  );
});

export interface IconButtonProps extends Omit<ButtonProps, 'children'> {
  label: string;
  icon: ReactNode;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, className = '', variant = 'secondary', size = 36, ...rest },
  ref,
) {
  return (
    <Button ref={ref} variant={variant} size={size} className={`icon-btn ${className}`} aria-label={label} title={label} {...rest}>
      {icon}
    </Button>
  );
});

/* ---------- Card ---------- */
export function Card({
  children,
  className = '',
  style,
  as: Tag = 'section',
  labelledBy,
  index,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: 'section' | 'div' | 'article';
  labelledBy?: string;
  index?: number;
}) {
  return (
    <Tag className={`card rise ${className}`} style={{ ...style, ['--i' as string]: index ?? 0 }} aria-labelledby={labelledBy}>
      {children}
    </Tag>
  );
}

export function CardHeader({ id, title, sub, actions, level = 2 }: { id?: string; title: ReactNode; sub?: ReactNode; actions?: ReactNode; level?: 2 | 3 }) {
  const H = level === 2 ? 'h2' : 'h3';
  return (
    <div className="card__head">
      <div>
        <H id={id} className="card__title">
          {title}
        </H>
        {sub && <p className="card__sub">{sub}</p>}
      </div>
      {actions && <div className="card__actions">{actions}</div>}
    </div>
  );
}

/* ---------- Rolling number (odometer) ----------
   Every digit is a 0–9 strip that springs to its place, right to left with a
   small stagger, so a new value "rolls in" instead of jumping. Columns are
   keyed from the right, so $1,820 → $12,400 keeps the digits lined up.
   Screen readers get the plain value; reduced motion shows it instantly. */
export function RollingNumber({ value, format = (n) => money(n), className }: { value: number; format?: (n: number) => string; className?: string }) {
  const text = format(value);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  const chars = text.split('');
  return (
    <span className={`roll ${className ?? ''}`}>
      <span className="roll__digits" aria-hidden="true">
        {chars.map((ch, i) => {
          const fromRight = chars.length - 1 - i;
          if (!/[0-9]/.test(ch)) {
            return (
              <span key={`s${fromRight}`} className="roll__sym">
                {ch}
              </span>
            );
          }
          const d = ready ? Number(ch) : 0;
          return (
            <span key={`d${fromRight}`} className="roll__col" style={{ ['--d' as string]: d, ['--i' as string]: fromRight }}>
              <span className="roll__strip">
                {DIGITS.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/* ---------- Animated number ---------- */
export function CountUp({
  value,
  format = (n) => money(n),
  className,
  duration,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
  duration?: number;
}) {
  const v = useCountUp(value, duration);
  return (
    <span className={className}>
      {/* Screen readers get the final value immediately */}
      <span aria-hidden="true">{format(v)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

export function Delta({ value, suffix = 'vs last month', invert = false }: { value: number; suffix?: string; invert?: boolean }) {
  const good = invert ? value < 0 : value >= 0;
  const Icon = value >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="row" style={{ gap: 8 }}>
      <span className={`delta ${good ? 'delta--pos' : 'delta--neg'}`}>
        <Icon aria-hidden="true" />
        {Math.abs(value).toFixed(1)}%
      </span>
      <span className="label">{suffix}</span>
    </span>
  );
}

/* ---------- Tabs / segmented ---------- */
export function Tabs<T extends string>({
  value,
  onChange,
  options,
  label,
  size = 'md',
  controls,
}: {
  value: T;
  onChange: (v: T) => void;
  options: readonly T[] | { value: T; label: string }[];
  label: string;
  size?: 'sm' | 'md';
  controls?: string;
}) {
  const opts = (options as readonly (T | { value: T; label: string })[]).map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % opts.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + opts.length) % opts.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = opts.length - 1;
    if (next >= 0) {
      e.preventDefault();
      onChange(opts[next]!.value);
      const btns = (e.currentTarget.parentElement as HTMLElement).querySelectorAll<HTMLButtonElement>('[role=tab]');
      btns[next]?.focus();
    }
  };
  // Scrollable tab rows: fade the edge while more tabs are hidden, and keep
  // the selected tab in view (horizontally only — the page never jumps).
  const listRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ scroll: false, end: true });
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const measure = () => setEdge({ scroll: el.scrollWidth > el.clientWidth + 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', measure);
      ro.disconnect();
    };
  }, []);
  useEffect(() => {
    const el = listRef.current;
    const btn = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!el || !btn || el.scrollWidth <= el.clientWidth) return;
    const left = btn.offsetLeft - (el.clientWidth - btn.offsetWidth) / 2;
    el.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [value]);
  return (
    <div ref={listRef} className={`tabs${size === 'sm' ? ' tabs--sm' : ''}${edge.scroll ? ' is-scroll' : ''}${edge.end ? ' is-end' : ''}`} role="tablist" aria-label={label}>
      {opts.map((o, i) => (
        <button
          key={o.value}
          role="tab"
          type="button"
          className="tab"
          aria-selected={o.value === value}
          aria-controls={controls}
          tabIndex={o.value === value ? 0 : -1}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** After a filter/tab change: if the list's top has scrolled away, bring it back
 *  just under the top bar so the first results are in view. Never jumps to page top. */
export function revealListTop(from: Element | null) {
  const card = from?.closest('.card');
  if (!card) return;
  const top = card.getBoundingClientRect().top;
  const bar = (document.querySelector('.topbar') as HTMLElement | null)?.offsetHeight ?? 0;
  if (top < bar) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: window.scrollY + top - bar - 8, behavior: reduce ? 'auto' : 'smooth' });
  }
}

/* ---------- Progress ---------- */
export function Progress({
  value,
  max = 100,
  color,
  size = 'md',
  label,
  index = 0,
}: {
  value: number;
  max?: number;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  label: string;
  index?: number;
}) {
  const p = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className={`progress${size !== 'md' ? ` progress--${size}` : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p)}
    >
      <div className="progress__bar grow-x" style={{ width: `${p}%`, ['--bar' as string]: color, ['--i' as string]: index }} />
    </div>
  );
}

/* ---------- Avatar (initials only — no photos) ---------- */
export function Avatar({ name, color, ink, size = 40, square }: { name: string; color?: string; ink?: string; size?: number; square?: boolean }) {
  return (
    <span
      className={`avatar${square ? ' avatar--square' : ''}`}
      style={{ ['--size' as string]: `${size}px`, ['--av-bg' as string]: color, ['--av-ink' as string]: ink ?? (color?.includes('--accent') ? 'var(--accent-ink)' : undefined) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function IconTile({ icon, bg, color, size = 40 }: { icon: ReactNode; bg?: string; color?: string; size?: number }) {
  return (
    <span
      className="avatar avatar--square"
      style={{ ['--size' as string]: `${size}px`, ['--av-bg' as string]: bg ?? 'var(--surface-2)', ['--av-ink' as string]: color ?? 'var(--text)' }}
      aria-hidden="true"
    >
      {icon}
    </span>
  );
}

export function Badge({ tone = 'default', children }: { tone?: 'default' | 'accent' | 'pos' | 'neg' | 'warn' | 'dark'; children: ReactNode }) {
  return <span className={`badge${tone !== 'default' ? ` badge--${tone}` : ''}`}>{children}</span>;
}

/* ---------- Switch ---------- */
export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  const id = useId();
  return (
    <div className="row row--between" style={{ gap: 16, padding: '8px 0' }}>
      <div>
        <label htmlFor={id} style={{ fontWeight: 500, fontSize: 'var(--fs-14)' }}>
          {label}
        </label>
        {description && (
          <p className="label" id={`${id}-d`}>
            {description}
          </p>
        )}
      </div>
      <span className="switch">
        <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-describedby={description ? `${id}-d` : undefined} />
        <span className="switch__track" />
      </span>
    </div>
  );
}

/* ---------- Field ---------- */
export function Field({ label, hint, error, children, id }: { label: string; hint?: string; error?: string | null; children: (id: string) => ReactNode; id?: string }) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className="field">
      <label className="field__label" htmlFor={fid}>
        {label}
      </label>
      {children(fid)}
      {error ? (
        <span id={`${fid}-err`} className="field__error" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="field__hint">{hint}</span>
      )}
    </div>
  );
}

/** The page's main action = the last button in the header actions. */
function mainAction(actions: ReactNode): ReactNode {
  const list = Children.toArray(actions);
  const last = list[list.length - 1];
  if (isValidElement<{ children?: ReactNode }>(last) && last.type === Fragment) return mainAction(last.props.children);
  // Tabs and other controls don't belong in the floating button.
  return isValidElement(last) && last.type === Button ? last : null;
}

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  // Phones: once the header scrolls away, the page's main action shows as a
  // full-width bar at the bottom, so it is always within reach.
  const actRef = useRef<HTMLDivElement>(null);
  const [dock, setDock] = useState(false);
  const main = mainAction(actions);
  useEffect(() => {
    const el = actRef.current;
    if (!el || !main || typeof IntersectionObserver === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const io = new IntersectionObserver(([e]) => setDock(mq.matches && !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [!!main]);
  return (
    <div className="page-head rise">
      <div>
        <h1 className="page-head__title">
          {title.split(' ').map((w, i, arr) => (
            <span key={i} className="word" style={{ ['--i' as string]: i }}>
              {w}
              {i < arr.length - 1 ? '\u00a0' : ''}
            </span>
          ))}
        </h1>
        {sub && <p className="page-head__sub">{sub}</p>}
      </div>
      {actions && (
        <div ref={actRef} className="row row--wrap page-head__actions">
          {actions}
        </div>
      )}
      {main &&
        createPortal(
          <div className={`page-fab${dock ? ' is-on' : ''}`} aria-hidden={!dock || undefined}>
            {main}
          </div>,
          document.body,
        )}
    </div>
  );
}
