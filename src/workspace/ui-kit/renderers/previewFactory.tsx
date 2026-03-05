import type { CSSProperties, ReactNode } from 'react';
import {
  getCatalogContainerStyle,
  renderCatalogComponent,
} from '../components/UiComponentLibrary';
import type { UiTheme } from '../themes/themeTokens';

const hasAny = (value: string, words: string[]) =>
  words.some((word) => value.includes(word));

const iconGlyph = (label: string) => {
  const lower = label.toLowerCase();
  if (hasAny(lower, ['play'])) return '>';
  if (hasAny(lower, ['pause'])) return '||';
  if (hasAny(lower, ['arrow', 'send', 'share', 'repost'])) return '->';
  if (hasAny(lower, ['check'])) return 'v';
  if (hasAny(lower, ['close', 'error'])) return 'x';
  if (hasAny(lower, ['warning'])) return '!';
  if (hasAny(lower, ['search'])) return '?';
  if (hasAny(lower, ['settings', 'gear'])) return '*';
  if (hasAny(lower, ['camera'])) return 'cam';
  if (hasAny(lower, ['record'])) return 'rec';
  if (hasAny(lower, ['heart', 'like'])) return '<3';
  if (hasAny(lower, ['comment', 'chat'])) return '...';
  if (hasAny(lower, ['bookmark'])) return '[ ]';
  if (hasAny(lower, ['lock', 'shield'])) return 'sec';
  if (hasAny(lower, ['pin', 'map', 'route', 'compass'])) return 'pin';
  if (hasAny(lower, ['chart', 'growth'])) return '+%';
  return '#';
};

const iconPreview = (label: string, theme: UiTheme): ReactNode => (
  <div
    style={{
      width: '100%',
      height: '100%',
      border: `1px solid ${theme.border}`,
      borderRadius: 10,
      background: theme.surfaceAlt,
      color: theme.textPrimary,
      fontWeight: 700,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 14,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    }}
  >
    {iconGlyph(label)}
  </div>
);

export const getPreviewStyle = (
  label: string,
  theme: UiTheme,
  type: 'component' | 'icon' | 'emoji'
): CSSProperties => {
  if (type === 'emoji') {
    return {
      width: '100%',
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 26,
    };
  }
  if (type === 'icon') {
    return {
      width: '100%',
      height: 52,
    };
  }
  return getCatalogContainerStyle(label, theme);
};

export const renderUiPreview = (
  label: string,
  theme: UiTheme,
  type: 'component' | 'icon' | 'emoji'
): ReactNode => {
  if (type === 'icon') {
    return iconPreview(label, theme);
  }
  return renderCatalogComponent(label, theme);
};
