import { ThemeMode } from '../types/hevy';

export interface ThemePalette {
  mode: ThemeMode;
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

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  background: '#000000',
  surface: '#141416',
  surfaceElevated: '#1C1C1E',
  surfaceHighlight: '#2C2C2E',
  border: '#2C2C2E',
  text: '#FFFFFF',
  textSecondary: '#AEAEB2',
  textMuted: '#6E6E73',
  primary: '#1677FF',
  primarySoft: 'rgba(22, 119, 255, 0.16)',
  success: '#30D158',
  successSoft: 'rgba(48, 209, 88, 0.16)',
  warning: '#FF9F0A',
  warningSoft: 'rgba(255, 159, 10, 0.16)',
  danger: '#FF453A',
  dangerSoft: 'rgba(255, 69, 58, 0.16)',
  purple: '#BF5AF2',
  purpleSoft: 'rgba(191, 90, 242, 0.16)',
  tabBar: '#0D0D0F',
};

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceHighlight: '#E5E5EA',
  border: '#E5E5EA',
  text: '#000000',
  textSecondary: '#48484A',
  textMuted: '#8E8E93',
  primary: '#0066FF',
  primarySoft: 'rgba(0, 102, 255, 0.12)',
  success: '#28CD41',
  successSoft: 'rgba(40, 205, 65, 0.14)',
  warning: '#FF9500',
  warningSoft: 'rgba(255, 149, 0, 0.14)',
  danger: '#FF3B30',
  dangerSoft: 'rgba(255, 59, 48, 0.14)',
  purple: '#AF52DE',
  purpleSoft: 'rgba(175, 82, 222, 0.14)',
  tabBar: '#FFFFFF',
};

export function getTheme(mode: ThemeMode): ThemePalette {
  return mode === 'dark' ? DARK_THEME : LIGHT_THEME;
}
