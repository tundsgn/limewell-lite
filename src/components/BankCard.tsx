import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Wifi } from 'lucide-react';
import type { BankCard as Card } from '../data';
import { money } from '../format';

export function BankCardView({ card, showBalance = false }: { card: Card; showBalance?: boolean }) {
  const tone = card.tone === 'dark' ? ' bank-card--dark' : card.tone === 'light' ? ' bank-card--light' : '';
  return (
    <div className={`bank-card${tone}`} role="group" aria-label={`${card.kind} card ending ${card.last4}, expires ${card.expires}`}>
      <div className="bank-card__row">
        <span style={{ fontWeight: 600 }}>{card.kind} card</span>
        <span className="bank-card__brand" aria-hidden="true">
          {card.network === 'VISA' ? 'VISA' : (
            <svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true">
              <circle cx="12" cy="11" r="10" fill="currentColor" opacity="0.85" />
              <circle cx="22" cy="11" r="10" fill="currentColor" opacity="0.45" />
            </svg>
          )}
        </span>
      </div>
      <div className="row" style={{ gap: 12 }}>
        <span className="bank-card__chip" aria-hidden="true" />
        <Wifi aria-hidden="true" style={{ width: 18, height: 18, transform: 'rotate(90deg)', opacity: 0.7 }} />
        {showBalance && (
          <span style={{ marginLeft: 'auto', fontWeight: 700, fontSize: 'var(--fs-16)' }} className="tabular">
            {money(card.balance)}
          </span>
        )}
      </div>
      <div>
        <p className="bank-card__num" aria-hidden="true">
          •••• •••• •••• {card.last4}
        </p>
        <div className="bank-card__row" style={{ marginTop: 4 }}>
          <span>{card.holder}</span>
          <span className="tabular">{card.expires}</span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   CardStack — the active card sits in front, the others fan out behind it.
   Click the stack, use the arrows / dots, or swipe to cycle.
   ========================================================================== */

export function CardStack({ cards }: { cards: Card[] }) {
  const [active, setActive] = useState(0);
  const startX = useRef<number | null>(null);
  const n = cards.length;
  const go = (d: number) => setActive((a) => (a + d + n) % n);

  return (
    <div className="card-stack-wrap">
      <div
        className="card-stack"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 30) go(dx < 0 ? 1 : -1);
        }}
        aria-roledescription="carousel"
        aria-label="Your cards"
        role="region"
      >
        {cards.map((c, i) => {
          const depth = (i - active + n) % n; // 0 = front
          return (
            <div
              key={c.id}
              className="card-stack__item"
              style={{ ['--d' as string]: depth, zIndex: n - depth }}
              aria-hidden={depth !== 0}
            >
              <BankCardView card={c} />
            </div>
          );
        })}
      </div>
      <div className="row row--between">
        <p className="label" aria-live="polite">
          {cards[active]!.kind} ••{cards[active]!.last4} · {active + 1} of {n}
        </p>
        <div className="row" style={{ gap: 4 }}>
          <button type="button" className="btn btn--ghost btn--32 icon-btn" aria-label="Previous card" onClick={() => go(-1)}>
            <ChevronLeft />
          </button>
          {cards.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className="stack-dot"
              aria-label={`Show ${c.kind.toLowerCase()} card ending ${c.last4}`}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            />
          ))}
          <button type="button" className="btn btn--ghost btn--32 icon-btn" aria-label="Next card" onClick={() => go(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
