const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const money = (n: number, decimals = true) => (decimals ? usd : usd0).format(n);
export const signedMoney = (n: number) => `${n >= 0 ? '+' : '−'}${usd.format(Math.abs(n))}`;
export const compactMoney = (n: number) => `$${compact.format(n)}`;
export const pct = (n: number, digits = 1) => `${n.toFixed(digits)}%`;

export const shortDate = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
