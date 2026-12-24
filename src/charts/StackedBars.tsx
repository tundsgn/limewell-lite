import { useId, useMemo, useState } from 'react';
import { useElementWidth } from '../hooks';
import { money } from '../format';
import type { BalancePoint } from '../data';

function niceStep(range: number, count: number) {
  const raw = range / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
}

const fmtTick = (v: number) => (Math.abs(v) >= 1000 ? `${v / 1000}k` : `${v}`);

/**
 * Stacked column chart: income + savings above zero, expenses below.
 * Rendered at the container's real pixel width so text never stretches.
 */
export function StackedBars({ data, height = 260, label }: { data: BalancePoint[]; height?: number; label: string }) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const uid = useId().replace(/:/g, '');
  const defaultActive = useMemo(() => data.reduce((best, d, i) => (d.income + d.savings > data[best]!.income + data[best]!.savings ? i : best), 0), [data]);
  const [hover, setHover] = useState<number | null>(null);
  const active = hover ?? defaultActive;

  const padL = 36;
  const padB = 28;
  const padT = 8;
  const plotW = Math.max(100, width - padL);
  const plotH = height - padB - padT;

  const maxUp = Math.max(...data.map((d) => d.income + d.savings));
  const maxDown = Math.max(...data.map((d) => d.expenses));
  const step = niceStep(maxUp + maxDown, 4);
  const top = Math.ceil(maxUp / step) * step;
  const bottom = Math.ceil(maxDown / step) * step;
  const span = top + bottom;
  const y = (v: number) => padT + ((top - v) / span) * plotH;
  const ticks: number[] = [];
  for (let v = -bottom; v <= top + 0.001; v += step) ticks.push(Math.round(v));

  const colW = plotW / data.length;
  const barW = Math.max(12, Math.min(56, colW * 0.62));
  const r = Math.min(8, barW / 4);
  const gap = 2;

  const a = data[active]!;
  const ax = padL + colW * active + colW / 2;
  // Tooltip sits beside the active column (right side, flips left near the edge)
  const tipW = 176;
  const right = ax + barW / 2 + 12;
  const tipX = right + tipW <= width ? right : Math.max(0, ax - barW / 2 - 12 - tipW);
  const tipY = Math.max(0, Math.min(y(a.income + a.savings), height - padB - 110));

  return (
    <div className="chart" ref={ref} style={{ height }}>
      <svg width={width} height={height} role="group" aria-label={label}>
        <defs>
          <pattern id={`st-${uid}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="2" height="7" fill="var(--stripe)" />
          </pattern>
        </defs>
        {ticks.map((t) => (
          <g key={t} aria-hidden="true">
            <line className={t === 0 ? 'zero-line' : 'grid-line'} x1={padL} x2={width} y1={y(t)} y2={y(t)} strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text x={0} y={y(t) + 4}>
              {fmtTick(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = padL + colW * i + colW / 2;
          const x = cx - barW / 2;
          const isActive = i === active;
          const incTop = y(d.income);
          const savTop = y(d.income + d.savings);
          const zero = y(0);
          const expBottom = y(-d.expenses);
          const on = isActive ? 1 : 0;
          const upH = Math.max(0, zero - savTop);
          const incH = Math.max(0, zero - incTop - gap / 2);
          const savH = Math.max(0, incTop - savTop - gap / 2);
          const expH = Math.max(0, expBottom - zero - gap);
          return (
            <g
              key={d.label}
              className={`chart-col${isActive ? ' is-active' : ''}`}
              tabIndex={0}
              role="button"
              aria-pressed={isActive}
              aria-label={`${d.label} (${d.full}): savings ${money(d.savings, false)}, income ${money(d.income, false)}, expenses ${money(d.expenses, false)}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => setHover(i)}
            >
              <rect className="chart-col__hit" x={padL + colW * i + 2} y={padT} width={colW - 4} height={plotH} rx={10} />
              {/* 1 — grey columns grow first */}
              <g className="grow-y" style={{ ['--i' as string]: i }}>
                <rect x={x} y={savTop} width={barW} height={upH} rx={r} fill="var(--track)" />
              </g>
              <g className="grow-y grow-y--down" style={{ ['--i' as string]: i }}>
                <rect x={x} y={zero + gap} width={barW} height={expH} rx={r} fill="var(--track)" />
              </g>
              {/* 2 — the highlighted column's colours land last */}
              <g className="hl-late" style={{ ['--i' as string]: 0 }}>
                <g className="bar" style={{ opacity: on }}>
                  <rect x={x} y={incTop + gap / 2} width={barW} height={incH} rx={r} fill="var(--accent)" />
                  <rect x={x} y={savTop} width={barW} height={savH} rx={r} fill="var(--sand)" />
                  <rect x={x} y={zero + gap} width={barW} height={expH} rx={r} fill="var(--coral)" />
                </g>
              </g>
              <rect x={x} y={savTop} width={barW} height={upH} rx={r} fill={`url(#st-${uid})`} className="grow-y" style={{ ['--i' as string]: i }} />
              <rect x={x} y={zero + gap} width={barW} height={expH} rx={r} fill={`url(#st-${uid})`} className="grow-y grow-y--down" style={{ ['--i' as string]: i }} />
              <text x={cx} y={height - 6} textAnchor="middle" aria-hidden="true" style={isActive ? { fill: 'var(--text)', fontWeight: 600 } : undefined}>
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="chart-tooltip" style={{ left: tipX, top: tipY, width: tipW }} aria-hidden="true" key={active}>
        <p className="chart-tooltip__title">{a.full}</p>
        <div className="chart-tooltip__row">
          <span className="legend__item">
            <span className="legend__dot" style={{ background: 'var(--sand)' }} />
            Savings
          </span>
          <strong>{money(a.savings, false)}</strong>
        </div>
        <div className="chart-tooltip__row">
          <span className="legend__item">
            <span className="legend__dot" style={{ background: 'var(--accent)' }} />
            Income
          </span>
          <strong>{money(a.income, false)}</strong>
        </div>
        <div className="chart-tooltip__row">
          <span className="legend__item">
            <span className="legend__dot" style={{ background: 'var(--coral)' }} />
            Expenses
          </span>
          <strong>{money(a.expenses, false)}</strong>
        </div>
      </div>
    </div>
  );
}
