import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#09090B',
    background: '#FFFFFF',
    backgroundElement: '#F4F4F5',
    backgroundSelected: '#E4E4E7',
    textSecondary: '#71717A',
    card: '#FFFFFF',
    border: '#E4E4E7',
    destructive: '#DC2626',
    brandAccent: '#BBDC12',
    brandAccentForeground: '#004030',
    labelBg: '#09090B',
    labelFg: '#FAFAFA',
    dockBg: '#18181B',
    dockItemBg: '#27272A',
    dockBorder: 'rgba(255, 255, 255, 0.12)',
  },
  dark: {
    text: '#FAFAFA',
    background: '#121213',
    backgroundElement: '#262626',
    backgroundSelected: '#323236',
    textSecondary: '#A1A1AA',
    card: '#171717',
    border: 'rgba(255, 255, 255, 0.1)',
    destructive: '#EF4444',
    brandAccent: '#BBDC12',
    brandAccentForeground: '#004030',
    labelBg: '#FAFAFA',
    labelFg: '#09090B',
    dockBg: '#1A1A1F',
    dockItemBg: '#27272E',
    dockBorder: 'rgba(255, 255, 255, 0.12)',
  },
} as const;

export const NOTE_PRESET_COLORS: readonly string[] = [
  '#ffffff',
  '#f4f4f5',
  '#fee2e2',
  '#ffedd5',
  '#fef9c3',
  '#dcfce7',
  '#e0f2fe',
  '#f3e8ff',
  '#18181b',
  '#64748b',
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#10b981',
  '#0284c7',
  '#9333ea',
];

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
