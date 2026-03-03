import { PREMIUM_THEME_CATALOG, type ThemePalette } from './themeCatalog';

export type UiTheme = ThemePalette & {
  surface: string;
  surfaceAlt: string;
  textPrimary: string;
  textSecondary: string;
  accentSoft: string;
  border: string;
};

const hexToRgb = (hex: string) => {
  const clean = hex.replace('#', '');
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
  };
};

const toRgba = (hex: string, alpha: number) => {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const enrichTheme = (theme: ThemePalette): UiTheme => ({
  ...theme,
  surface: theme.panel,
  surfaceAlt: toRgba(theme.panel, 0.78),
  textPrimary: theme.text,
  textSecondary: toRgba(theme.text, 0.72),
  accentSoft: toRgba(theme.accent, 0.22),
  border: theme.stroke,
});

export const UI_THEMES: UiTheme[] = PREMIUM_THEME_CATALOG.map(enrichTheme);
