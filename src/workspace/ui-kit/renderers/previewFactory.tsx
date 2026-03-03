import type { CSSProperties, ReactNode } from 'react';
import type { UiTheme } from '../themes/themeTokens';

const hasAny = (value: string, words: string[]) =>
  words.some((word) => value.includes(word));

const iconForLabel = (label: string) => {
  const lower = label.toLowerCase();
  if (hasAny(lower, ['play'])) return '▶';
  if (hasAny(lower, ['pause'])) return '⏸';
  if (hasAny(lower, ['arrow'])) return '➜';
  if (hasAny(lower, ['chevron'])) return '⌄';
  if (hasAny(lower, ['close', 'x'])) return '✕';
  if (hasAny(lower, ['check', 'verified'])) return '✓';
  if (hasAny(lower, ['warning'])) return '⚠';
  if (hasAny(lower, ['error'])) return '⨯';
  if (hasAny(lower, ['question'])) return '?';
  if (hasAny(lower, ['search'])) return '⌕';
  if (hasAny(lower, ['settings', 'gear'])) return '⚙';
  if (hasAny(lower, ['download'])) return '⤓';
  if (hasAny(lower, ['upload'])) return '⤒';
  if (hasAny(lower, ['heart', 'like'])) return '♥';
  if (hasAny(lower, ['comment', 'chat', 'bubble'])) return '💬';
  if (hasAny(lower, ['share', 'repost'])) return '↗';
  if (hasAny(lower, ['bookmark', 'save'])) return '🔖';
  if (hasAny(lower, ['lock'])) return '🔒';
  if (hasAny(lower, ['shield'])) return '🛡';
  if (hasAny(lower, ['pin', 'location', 'map'])) return '📍';
  if (hasAny(lower, ['compass'])) return '🧭';
  if (hasAny(lower, ['user', 'profile'])) return '👤';
  if (hasAny(lower, ['group'])) return '👥';
  if (hasAny(lower, ['camera'])) return '📷';
  if (hasAny(lower, ['microphone'])) return '🎤';
  if (hasAny(lower, ['record'])) return '●';
  if (hasAny(lower, ['timeline'])) return '▤';
  if (hasAny(lower, ['layers'])) return '▦';
  if (hasAny(lower, ['brush'])) return '🖌';
  if (hasAny(lower, ['pen'])) return '✎';
  if (hasAny(lower, ['wand'])) return '✦';
  if (hasAny(lower, ['chart', 'growth'])) return '📈';
  if (hasAny(lower, ['money', 'dollar', 'wallet', 'card', 'receipt'])) return '💳';
  return '◆';
};

export const getUiItemKind = (label: string) => {
  const lower = label.toLowerCase();
  if (hasAny(lower, ['button', 'cta'])) return 'button';
  if (hasAny(lower, ['badge', 'tag', 'label', 'pill'])) return 'badge';
  if (hasAny(lower, ['chart', 'meter', 'counter', 'heatmap'])) return 'chart';
  if (hasAny(lower, ['frame', 'window', 'panel', 'container', 'card'])) return 'frame';
  if (hasAny(lower, ['bubble', 'comment', 'chat'])) return 'bubble';
  if (hasAny(lower, ['spinner', 'progress', 'timer', 'indicator', 'bar'])) return 'indicator';
  if (hasAny(lower, ['mask', 'matte', 'background'])) return 'background';
  return 'generic';
};

export const getPreviewStyle = (
  label: string,
  theme: UiTheme
): CSSProperties => {
  const kind = getUiItemKind(label);
  const base: CSSProperties = {
    border: `1px solid ${theme.border}`,
    borderRadius: 12,
    background: theme.surfaceAlt,
    color: theme.textPrimary,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    width: '100%',
    boxSizing: 'border-box',
    overflow: 'hidden',
  };

  if (kind === 'button') {
    return {
      ...base,
      background: `linear-gradient(135deg, ${theme.accentSoft}, ${theme.surfaceAlt})`,
      borderRadius: 999,
      fontWeight: 700,
      letterSpacing: 0.3,
      height: 46,
    };
  }

  if (kind === 'badge') {
    return {
      ...base,
      borderRadius: 999,
      height: 40,
      width: 'auto',
      minWidth: 92,
      padding: '0 14px',
      background: theme.accentSoft,
      border: `1px solid ${theme.accent}`,
    };
  }

  if (kind === 'chart') {
    return {
      ...base,
      background:
        `linear-gradient(180deg, ${theme.surfaceAlt} 0%, ${theme.surface} 100%)`,
      position: 'relative',
    };
  }

  if (kind === 'frame') {
    return {
      ...base,
      borderRadius: 18,
      background:
        `linear-gradient(145deg, ${theme.surfaceAlt} 0%, ${theme.surface} 70%)`,
    };
  }

  if (kind === 'bubble') {
    return {
      ...base,
      borderRadius: 18,
      justifyContent: 'flex-start',
      paddingLeft: 14,
      background: `linear-gradient(135deg, ${theme.accentSoft}, ${theme.surfaceAlt})`,
    };
  }

  if (kind === 'indicator') {
    return {
      ...base,
      background: theme.surface,
      border: `1px dashed ${theme.border}`,
    };
  }

  if (kind === 'background') {
    return {
      ...base,
      background:
        `radial-gradient(circle at 25% 30%, ${theme.accentSoft}, ${theme.surface} 62%)`,
    };
  }

  return base;
};

export const renderUiPreview = (
  label: string,
  theme: UiTheme
): ReactNode => {
  const icon = iconForLabel(label);
  const kind = getUiItemKind(label);

  if (kind === 'chart') {
    return (
      <div style={{ width: '90%', display: 'flex', alignItems: 'flex-end', gap: 6 }}>
        <div style={{ width: 10, height: 16, background: theme.textSecondary }} />
        <div style={{ width: 10, height: 28, background: theme.accent }} />
        <div style={{ width: 10, height: 22, background: theme.textPrimary }} />
        <div style={{ width: 10, height: 34, background: theme.accent }} />
        <div style={{ width: 10, height: 19, background: theme.textSecondary }} />
      </div>
    );
  }

  if (kind === 'indicator') {
    return (
      <div style={{ width: '86%' }}>
        <div style={{ height: 8, borderRadius: 999, background: theme.surfaceAlt }}>
          <div
            style={{
              width: '62%',
              height: '100%',
              borderRadius: 999,
              background: theme.accent,
            }}
          />
        </div>
      </div>
    );
  }

  return <span style={{ fontSize: 24 }}>{icon}</span>;
};
