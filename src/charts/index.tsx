import { useId, useState, type ReactNode } from 'react';
import { useElementWidth } from '../hooks';
import { CountUp } from '../components/ui';

export { StackedBars } from './StackedBars';

/* ==========================================================================
   Gauge — half circle with striped value arc and sweep-in animation
   ========================================================================== */
export function Gauge({ value, label, size = 240, children }: { value: number; label: string; size?: number; children?: ReactNode }) {
  const uid = useId().replace(/:/g, '');
  const stroke = Math.round(size * 0.13);
  const r = size / 2 - stroke / 2;
  const cx = size / 2;
  const cy = size / 2;
  const h = size / 2 + 8;
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const len = Math.PI * r;
  const p = Math.max(0, Math.min(100, value)) / 100;
  const ticks = [0.25, 0.5, 0.75];

  return (
    <div className="gauge" style={{ position: 'relative', width: size, maxWidth: '100%', margin: '0 auto' }}>
      <svg width="100%" viewBox={`0 0 ${size} ${h}`} role="img" aria-label={`${label}: ${value}%`} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={`g-${uid}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="color-mix(in srgb, var(--accent) 40%, var(--surface))" />
            <stop offset="0.6" stopColor="var(--accent)" />
            <stop offset="1" stopColor="var(--accent-2)" />
          </linearGradient>
          <pattern id={`gs-${uid}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="2" height="7" fill="var(--stripe)" />
          </pattern>
        </defs>
        <path d={arc} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <path
          d={arc}
          fill="none"
          stroke={`url(#g-${uid})`}
          strokeWidth={stroke}
          strokeDasharray={len}
          strokeDashoffset={len * (1 - p)}
          className="sweep"
          style={{ ['--len' as string]: len }}
        />
        <path
          d={arc}
          fill="none"
          stroke={`url(#gs-${uid})`}
          strokeWidth={stroke}
          strokeDasharray={len}
          strokeDashoffset={len * (1 - p)}
          className="sweep"
          style={{ ['--len' as string]: len }}
        />
        {ticks.map((t) => {
          const a = Math.PI * (1 - t);
          const x1 = cx + Math.cos(a) * (r - stroke / 2 - 1);
          const y1 = cy - Math.sin(a) * (r - stroke / 2 - 1);
          const x2 = cx + Math.cos(a) * (r + stroke / 2 + 1);
          const y2 = cy - Math.sin(a) * (r + stroke / 2 + 1);
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--surface)" strokeWidth={4} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, textAlign: 'center' }}>
        <CountUp value={value} format={(n) => `${Math.round(n)}%`} className="amount amount--md" />
        {children}
      </div>
    </div>
  );
}

/* ==========================================================================
   Line / area chart — pixel-true SVG, keyboard + pointer crosshair
   ========================================================================== */
export interface LineSeries {
  name: string;
  values: number[];
  color: string;
  area?: boolean;
}

export function LineChart({
  labels,
  series,
  height = 240,
  label,
  format = (n) => `${n}`,
  yTicks = 4,
}: {
  labels: string[];
  series: LineSeries[];
  height?: number;
  label: string;
  format?: (n: number) => string;
  yTicks?: number;
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const uid = useId().replace(/:/g, '');
  const [idx, setIdx] = useState<number | null>(null);
  const padL = 48;
  const padR = 8;
  const padT = 12;
  const padB = 28;
  const all = series.flatMap((s) => s.values);
  const minV = Math.min(...all);
  const maxV = Math.max(...all);
  const pad = (maxV - minV) * 0.15 || 1;
  const lo = Math.max(0, minV - pad);
  const hi = maxV + pad;
  const w = Math.max(100, width - padL - padR);
  const h = height - padT - padB;
  const n = labels.length;
  const x = (i: number) => padL + (n === 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => padT + (1 - (v - lo) / (hi - lo)) * h;

  const path = (vals: number[]) =>
    vals
      .map((v, i) => {
        if (i === 0) return `M ${x(i)} ${y(v)}`;
        const px = x(i - 1);
        const py = y(vals[i - 1]!);
        const cx = (px + x(i)) / 2;
        return `C ${cx} ${py} ${cx} ${y(v)} ${x(i)} ${y(v)}`;
      })
      .join(' ');

  const ticks = Array.from({ length: yTicks + 1 }, (_, i) => lo + ((hi - lo) * i) / yTicks);
  const labelEvery = Math.ceil(n / Math.max(2, Math.floor(w / 56)));

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
    const px = e.clientX - rect.left;
    const i = Math.round(((px - padL) / w) * (n - 1));
    setIdx(Math.max(0, Math.min(n - 1, i)));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') setIdx((v) => Math.min(n - 1, (v ?? -1) + 1));
    else if (e.key === 'ArrowLeft') setIdx((v) => Math.max(0, (v ?? n) - 1));
    else return;
    e.preventDefault();
  };

  const tipW = 168;
  const tipX = idx === null ? 0 : x(idx) + 12 + tipW <= width ? x(idx) + 12 : x(idx) - 12 - tipW;
  const tipY = idx === null ? 0 : Math.max(0, Math.min(...series.map((s) => y(s.values[idx]!))) - 40);

  return (
    <div className="chart" ref={ref} style={{ height }}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`${label}. Use left and right arrow keys to read values.`}
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setIdx(null)}
      >
        <defs>
          {series.map((s, si) => (
            <linearGradient key={si} id={`la-${uid}-${si}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={s.color} stopOpacity="0.35" />
              <stop offset="1" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {ticks.map((t, i) => (
          <g key={i}>
            <line className="grid-line" x1={padL} x2={width - padR} y1={y(t)} y2={y(t)} strokeDasharray="3 4" />
            <text x={0} y={y(t) + 4}>
              {format(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          i % labelEvery === 0 || i === n - 1 ? (
            <text key={l + i} x={x(i)} y={height - 6} textAnchor="middle">
              {l}
            </text>
          ) : null,
        )}
        {series.map((s, si) =>
          s.area ? (
            <path
              key={`a${si}`}
              d={`${path(s.values)} L ${x(n - 1)} ${padT + h} L ${x(0)} ${padT + h} Z`}
              fill={`url(#la-${uid}-${si})`}
              className="hl-late"
            />
          ) : null,
        )}
        {series.map((s, si) => (
          <path
            key={`l${si}`}
            d={path(s.values)}
            fill="none"
            stroke={s.color}
            strokeWidth={2.5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="1"
            className="draw"
          />
        ))}
        {n <= 13 &&
          series.map((s, si) => (
            <g key={`d${si}`} aria-hidden="true">
              {s.values.map((v, i) => (
                <circle
                  key={i}
                  cx={x(i)}
                  cy={y(v)}
                  r={3.5}
                  fill="var(--surface)"
                  stroke={s.color}
                  strokeWidth={2}
                  className="dot-pop"
                  style={{ animationDelay: `${180 + (i / Math.max(1, n - 1)) * 1000}ms` }}
                />
              ))}
            </g>
          ))}
        {idx !== null && (
          <g>
            <line x1={x(idx)} x2={x(idx)} y1={padT} y2={padT + h} stroke="var(--border-strong)" />
            {series.map((s, si) => (
              <circle key={si} cx={x(idx)} cy={y(s.values[idx]!)} r={5} fill="var(--surface)" stroke={s.color} strokeWidth={2.5} />
            ))}
          </g>
        )}
        <rect x={padL} y={padT} width={w} height={h} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setIdx(null)} />
      </svg>
      {idx !== null && (
        <div className="chart-tooltip" style={{ left: tipX, top: tipY, width: tipW }} aria-live="polite">
          <p className="chart-tooltip__title">{labels[idx]}</p>
          {series.map((s) => (
            <div className="chart-tooltip__row" key={s.name}>
              <span className="legend__item">
                <span className="legend__dot" style={{ background: s.color }} />
                {s.name}
              </span>
              <strong>{format(s.values[idx]!)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   Donut
   ========================================================================== */
export function Donut({
  slices,
  size = 180,
  thickness = 22,
  label,
  center,
}: {
  slices: { name: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
  label: string;
  center?: ReactNode;
}) {
  const total = slices.reduce((a, s) => a + s.value, 0);
  const r = (size - thickness) / 2;
  const gapPct = slices.length > 1 ? 0.8 : 0;
  let acc = 0;
  return (
    <div style={{ position: 'relative', width: size, height: size, margin: '0 auto', flexShrink: 0 }}>
      <svg width={size} height={size} role="img" aria-label={`${label}: ${slices.map((s) => `${s.name} ${Math.round((s.value / total) * 100)}%`).join(', ')}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={thickness} />
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {slices.map((s, i) => {
            const pctV = (s.value / total) * 100;
            const dash = Math.max(0, pctV - gapPct);
            const off = -acc;
            acc += pctV;
            return (
              <circle
                key={s.name}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={thickness}
                pathLength={100}
                strokeDasharray={`${dash} ${100 - dash}`}
                strokeDashoffset={off}
                className="donut-slice"
                style={{ ['--i' as string]: i }}
              />
            );
          })}
        </g>
      </svg>
      {center && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>{center}</div>}
    </div>
  );
}

/* ==========================================================================
   Sparkline
   ========================================================================== */
export function Sparkline({ values, color = 'var(--accent-2)', width = 96, height = 32 }: { values: number[]; color?: string; width?: number; height?: number }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * width},${height - 2 - ((v - min) / (max - min || 1)) * (height - 4)}`);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" className="draw" />
    </svg>
  );
}

/* ==========================================================================
   Segment bar — horizontal stacked blocks (cost analysis)
   ========================================================================== */
export function SegmentBar({ slices, label }: { slices: { name: string; pct: number; color: string }[]; label: string }) {
  return (
    <div className="segbar" role="img" aria-label={`${label}: ${slices.map((s) => `${s.name} ${s.pct}%`).join(', ')}`}>
      {slices.map((s, i) => (
        <span key={s.name} className="segbar__seg stripes grow-x" style={{ flexGrow: s.pct, background: s.color, ['--i' as string]: i }} />
      ))}
    </div>
  );
}

/* ==========================================================================
   Column mini chart (block "steps", used in the tips card)
   ========================================================================== */
export function BlockStairs() {
  const cols = [1, 2, 2, 3, 4, 5];
  return (
    <svg width="132" height="88" aria-hidden="true" style={{ flexShrink: 0 }}>
      {cols.map((n, c) =>
        Array.from({ length: n }).map((_, r) => (
          <rect
            key={`${c}-${r}`}
            x={c * 22}
            y={88 - (r + 1) * 17}
            width={20}
            height={15}
            rx={3}
            fill={r === n - 1 && c > 2 ? 'var(--coral)' : r > 1 ? 'var(--accent)' : 'var(--accent-soft)'}
            className="pop"
            style={{ ['--i' as string]: c * 2 + r, transformBox: 'fill-box', transformOrigin: 'center' }}
          />
        )),
      )}
    </svg>
  );
}
