import { AccentTheme, ThemeMode } from '../types/hevy';

export interface ThemePalette {
  mode: ThemeMode;
  accent: AccentTheme;
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  purple: string;
  purpleSoft: string;
  tabBar: string;
}

export const ACCENT_THEMES: Record<
  AccentTheme,
  { label: string; darkPrimary: string; lightPrimary: string; soft: string }
> = {
  blue: {
    label: 'Bulky Blue',
    darkPrimary: '#1677FF',
    lightPrimary: '#0066FF',
    soft: 'rgba(22, 119, 255, 0.16)',
  },
  emerald: {
    label: 'Emerald',
    darkPrimary: '#30D158',
    lightPrimary: '#18A944',
    soft: 'rgba(48, 209, 88, 0.16)',
  },
  crimson: {
    label: 'Crimson',
    darkPrimary: '#FF375F',
    lightPrimary: '#E0244D',
    soft: 'rgba(255, 55, 95, 0.16)',
  },
  amber: {
    label: 'Amber',
    darkPrimary: '#FF9F0A',
    lightPrimary: '#E08600',
    soft: 'rgba(255, 159, 10, 0.16)',
  },
  violet: {
    label: 'Violet',
    darkPrimary: '#BF5AF2',
    lightPrimary: '#9B30D9',
    soft: 'rgba(191, 90, 242, 0.16)',
  },
  cyan: {
    label: 'Cyan',
    darkPrimary: '#32ADE6',
    lightPrimary: '#0088CC',
    soft: 'rgba(50, 173, 230, 0.16)',
  },
};

const DARK_BASE = {
  background: '#0A0A0C',
  surface: '#14171D',
  surfaceElevated: '#1C2028',
  surfaceHighlight: '#252A34',
  border: '#252A34',
  text: '#F5F7FA',
  textSecondary: '#9BA3B0',
  textMuted: '#6E6E73',
  success: '#30D158',
  successSoft: 'rgba(48, 209, 88, 0.16)',
  warning: '#FF9F0A',
  warningSoft: 'rgba(255, 159, 10, 0.16)',
  danger: '#FF453A',
  dangerSoft: 'rgba(255, 69, 58, 0.16)',
  purple: '#BF5AF2',
  purpleSoft: 'rgba(191, 90, 242, 0.16)',
  tabBar: '#0B0B0D',
};

const LIGHT_BASE = {
  background: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceElevated: '#F8F9FB',
  surfaceHighlight: '#E5E7EB',
  border: '#E5E7EB',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  success: '#16A34A',
  successSoft: 'rgba(22, 163, 74, 0.14)',
  warning: '#EA580C',
  warningSoft: 'rgba(234, 88, 12, 0.14)',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.14)',
  purple: '#9333EA',
  purpleSoft: 'rgba(147, 51, 234, 0.14)',
  tabBar: '#FFFFFF',
};

export function getTheme(mode: ThemeMode, accent: AccentTheme = 'blue'): ThemePalette {
  const base = mode === 'dark' ? DARK_BASE : LIGHT_BASE;
  const accentCfg = ACCENT_THEMES[accent] ?? ACCENT_THEMES.blue;
  return {
    mode,
    accent,
    ...base,
    primary: mode === 'dark' ? accentCfg.darkPrimary : accentCfg.lightPrimary,
    primarySoft: accentCfg.soft,
  };
}
