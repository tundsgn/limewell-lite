import { createContext, useContext } from 'react';

export type Route = 'dashboard' | 'accounts' | 'transactions' | 'cashflow' | 'budget' | 'investments' | 'assistant' | 'settings' | 'signin';
export type Theme = 'light' | 'dark';
/** What the user picked: a fixed theme, or follow the operating system. */
export type ThemePref = Theme | 'system';
export type Accent = 'blue' | 'teal' | 'lime' | 'violet' | 'rose';
export type DialogKind = 'send' | 'request' | 'topup' | 'newTx' | 'addCard' | 'addGoal' | 'addBudget' | 'upgrade' | 'notifications' | 'help' | null;

export const ACCENTS: { id: Accent; name: string; color: string }[] = [
  { id: 'blue', name: 'Blue', color: '#2f6bf0' },
  { id: 'teal', name: 'Teal', color: '#3cc6b0' },
  { id: 'lime', name: 'Lime', color: '#a6d83b' },
  { id: 'violet', name: 'Violet', color: '#b9a2ff' },
  { id: 'rose', name: 'Rose', color: '#f49ac1' },
];

export interface AppCtx {
  route: Route;
  sub: string | null;
  navigate: (route: Route, sub?: string | null) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  themePref: ThemePref;
  setThemePref: (p: ThemePref) => void;
  accent: Accent;
  setAccent: (a: Accent) => void;
  openDialog: (d: DialogKind, payload?: string) => void;
  /** Opens the assistant: a page on wide screens, a bottom sheet on phones. */
  openAssistant: () => void;
}

export const AppContext = createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => useContext(AppContext);
