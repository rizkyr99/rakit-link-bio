import type { SurfaceMode, ThemePreset } from './types';

export type ThemeTokens = {
  accent: string;
  accentReadable: string;
  accentSoft: string;
  accentText: string;
  pageBg: string;
  pageAmbient: string;
  heroGradient: string;
  cardBg: string;
  cardMutedBg: string;
  border: string;
  borderStrong: string;
  shadowCard: string;
  shadowFloat: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  isDark: boolean;
};

const PRESET_ACCENTS: Record<
  ThemePreset,
  { accent: string; accentDarkReadable: string; accentText: string; heroFrom: string; heroTo: string }
> = {
  espresso: {
    accent: '#6B4226',
    accentDarkReadable: '#D4A373',
    accentText: '#FFFDF9',
    heroFrom: '#4A2C18',
    heroTo: '#8C5835',
  },
  emerald: {
    accent: '#156A43',
    accentDarkReadable: '#4BB582',
    accentText: '#F8FDF9',
    heroFrom: '#0E3F29',
    heroTo: '#1F7A4F',
  },
  terracotta: {
    accent: '#B84A2C',
    accentDarkReadable: '#E07A5F',
    accentText: '#FFFDF9',
    heroFrom: '#7C2E19',
    heroTo: '#C85A3A',
  },
  ink: {
    accent: '#1C1B19',
    accentDarkReadable: '#EAE7E0',
    accentText: '#FAF8F5',
    heroFrom: '#1C1B19',
    heroTo: '#3B3834',
  },
  cobalt: {
    accent: '#1E40AF',
    accentDarkReadable: '#60A5FA',
    accentText: '#FFFFFF',
    heroFrom: '#172E7A',
    heroTo: '#2A55D4',
  },
  rose: {
    accent: '#9F1239',
    accentDarkReadable: '#FB7185',
    accentText: '#FFFDFD',
    heroFrom: '#6D0D28',
    heroTo: '#BE185D',
  },
};

const SURFACES: Record<
  SurfaceMode,
  Omit<
    ThemeTokens,
    'accent' | 'accentReadable' | 'accentSoft' | 'accentText' | 'pageAmbient' | 'heroGradient'
  >
> = {
  light: {
    pageBg: '#F4F3EE',
    cardBg: '#FFFFFF',
    cardMutedBg: '#F5F3EE',
    border: '#E6E2D8',
    borderStrong: '#D5CFC2',
    shadowCard: '0 1px 2px rgba(24, 22, 18, 0.04), 0 8px 24px -12px rgba(24, 22, 18, 0.08)',
    shadowFloat: '0 12px 32px -8px rgba(24, 22, 18, 0.16), 0 2px 6px rgba(24, 22, 18, 0.06)',
    textPrimary: '#171614',
    textSecondary: '#4E4B45',
    textMuted: '#7A756C',
    isDark: false,
  },
  warm: {
    pageBg: '#F2ECE1',
    cardBg: '#FDFBF7',
    cardMutedBg: '#EFE7DA',
    border: '#E3D9C8',
    borderStrong: '#D2C4AE',
    shadowCard: '0 1px 2px rgba(48, 34, 20, 0.05), 0 10px 28px -14px rgba(48, 34, 20, 0.12)',
    shadowFloat: '0 14px 36px -8px rgba(42, 28, 16, 0.2), 0 2px 6px rgba(42, 28, 16, 0.08)',
    textPrimary: '#1F1915',
    textSecondary: '#594D43',
    textMuted: '#837365',
    isDark: false,
  },
  dark: {
    pageBg: '#101211',
    cardBg: '#181B19',
    cardMutedBg: '#202422',
    border: '#2A2F2C',
    borderStrong: '#383F3B',
    shadowCard: '0 1px 0 rgba(255, 255, 255, 0.03) inset, 0 12px 28px -14px rgba(0, 0, 0, 0.65)',
    shadowFloat: '0 16px 40px -8px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.05)',
    textPrimary: '#F4F3EE',
    textSecondary: '#B7B9B5',
    textMuted: '#868A85',
    isDark: true,
  },
};

export function resolveTheme(
  preset: ThemePreset,
  surface: SurfaceMode = 'light',
  accentOverride?: string
): ThemeTokens {
  const base = PRESET_ACCENTS[preset] ?? PRESET_ACCENTS.ink;
  const s = SURFACES[surface] ?? SURFACES.light;
  const accent = accentOverride || (surface === 'dark' && preset === 'ink' ? '#EAE7E0' : base.accent);
  const accentReadable =
    accentOverride || (s.isDark ? base.accentDarkReadable : accent);
  const accentText =
    surface === 'dark' && preset === 'ink' && !accentOverride ? '#141311' : base.accentText;

  return {
    ...s,
    accent,
    accentReadable,
    accentSoft: s.isDark ? `${accentReadable}20` : `${accent}14`,
    accentText,
    pageAmbient: s.isDark
      ? `radial-gradient(ellipse 80% 420px at 50% -60px, ${accent}26, transparent 70%)`
      : `radial-gradient(ellipse 90% 420px at 50% -80px, ${accent}16, transparent 70%)`,
    heroGradient: `linear-gradient(135deg, ${base.heroFrom} 0%, ${base.heroTo} 100%)`,
  };
}
