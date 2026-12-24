import {
  Banknote,
  Bus,
  Clapperboard,
  HeartPulse,
  House,
  Lightbulb,
  Plane,
  Repeat,
  ShoppingBag,
  TrendingUp,
  UtensilsCrossed,
  ArrowLeftRight,
} from 'lucide-react';
import type { TxCategory } from '../data';
import { IconTile } from './ui';

const MAP: Record<TxCategory, { icon: JSX.Element; bg: string; ink: string }> = {
  Income: { icon: <Banknote />, bg: 'var(--accent)', ink: 'var(--accent-ink)' },
  Housing: { icon: <House />, bg: 'var(--coral)', ink: 'var(--coral-ink)' },
  'Food & dining': { icon: <UtensilsCrossed />, bg: 'var(--sand)', ink: 'var(--sand-ink)' },
  Transport: { icon: <Bus />, bg: 'var(--surface-3)', ink: 'var(--text)' },
  Health: { icon: <HeartPulse />, bg: 'var(--accent-soft)', ink: 'var(--accent-text)' },
  Shopping: { icon: <ShoppingBag />, bg: 'var(--surface-3)', ink: 'var(--text)' },
  Subscriptions: { icon: <Repeat />, bg: 'var(--chip-dark)', ink: 'var(--chip-dark-text)' },
  Utilities: { icon: <Lightbulb />, bg: 'var(--surface-3)', ink: 'var(--text)' },
  Investments: { icon: <TrendingUp />, bg: 'var(--chip-dark)', ink: 'var(--chip-dark-text)' },
  Transfers: { icon: <ArrowLeftRight />, bg: 'var(--accent-soft)', ink: 'var(--accent-text)' },
  Travel: { icon: <Plane />, bg: 'var(--sand)', ink: 'var(--sand-ink)' },
  Entertainment: { icon: <Clapperboard />, bg: 'var(--coral)', ink: 'var(--coral-ink)' },
};

export function TxIcon({ category, size = 40 }: { category: TxCategory; size?: number }) {
  const m = MAP[category];
  return <IconTile icon={m.icon} bg={m.bg} color={m.ink} size={size} />;
}

export function statusTone(s: string) {
  return s === 'Completed' ? 'pos' : s === 'Pending' ? 'warn' : 'neg';
}
