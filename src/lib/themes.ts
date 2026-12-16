import type { SurfaceMode, ThemePreset } from './types';

export type ThemeTokens = {
  accent: string;
  accentSoft: string;
  accentText: string;
  pageBg: string;
  cardBg: string;
  cardMutedBg: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  isDark: boolean;
};

const PRESET_ACCENTS: Record<ThemePreset, { accent: string; accentText: string }> = {
  espresso: { accent: '#6B4226', accentText: '#FFFFFF' },
  emerald: { accent: '#146C43', accentText: '#FFFFFF' },
  terracotta: { accent: '#C25435', accentText: '#FFFFFF' },
  ink: { accent: '#18181B', accentText: '#FFFFFF' },
  cobalt: { accent: '#1D4ED8', accentText: '#FFFFFF' },
  rose: { accent: '#BE123C', accentText: '#FFFFFF' },
};

const SURFACES: Record<
  SurfaceMode,
  Omit<ThemeTokens, 'accent' | 'accentSoft' | 'accentText'>
> = {
  light: {
    pageBg: '#F6F6F7',
    cardBg: '#FFFFFF',
    cardMutedBg: '#F4F4F5',
    border: '#E4E4E7',
    textPrimary: '#111113',
    textSecondary: '#52525B',
    textMuted: '#71717A',
    isDark: false,
  },
  warm: {
    pageBg: '#F7F3EE',
    cardBg: '#FFFDFA',
    cardMutedBg: '#F2ECE4',
    border: '#E7DFD5',
    textPrimary: '#1F1A17',
    textSecondary: '#5C524B',
    textMuted: '#83766D',
    isDark: false,
  },
  dark: {
    pageBg: '#0E0E11',
    cardBg: '#17171C',
    cardMutedBg: '#202027',
    border: '#2A2A33',
    textPrimary: '#F4F4F5',
    textSecondary: '#B4B4BE',
    textMuted: '#848492',
    isDark: true,
  },
};

export function resolveTheme(preset: ThemePreset, surface: SurfaceMode = 'light', accentOverride?: string): ThemeTokens {
  const base = PRESET_ACCENTS[preset] ?? PRESET_ACCENTS.ink;
  const s = SURFACES[surface] ?? SURFACES.light;
  const accent = accentOverride || (surface === 'dark' && preset === 'ink' ? '#F4F4F5' : base.accent);
  const accentText = surface === 'dark' && preset === 'ink' && !accentOverride ? '#111113' : base.accentText;

  return {
    ...s,
    accent,
    accentSoft: `${accent}18`,
    accentText,
  };
}
