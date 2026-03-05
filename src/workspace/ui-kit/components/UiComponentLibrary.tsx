import type { CSSProperties, ReactNode } from 'react';
import type { UiTheme } from '../themes/themeTokens';
import {
  hasShadcnComponent,
  renderShadcnComponent,
} from './shadcn/componentRegistry';
import {
  MiniAreaChart,
  MiniBarChart,
  MiniLineChart,
  MiniPieChart,
  MiniSparkline,
} from './charts/MiniCharts';

const hasAny = (value: string, words: string[]) =>
  words.some((word) => value.includes(word));

const panel = (theme: UiTheme): CSSProperties => ({
  width: '100%',
  height: '100%',
  border: `1px solid ${theme.border}`,
  borderRadius: 10,
  background: theme.surfaceAlt,
  color: theme.textPrimary,
  boxSizing: 'border-box',
  overflow: 'hidden',
});

const centered = (fontSize = 13): CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%',
  fontSize,
  fontWeight: 600,
});

const buttonPreview = (label: string, theme: UiTheme) => (
  <div
    style={{
      ...panel(theme),
      borderRadius: 999,
      background: `linear-gradient(135deg, ${theme.accentSoft}, ${theme.surfaceAlt})`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      fontSize: 12,
      letterSpacing: 0.3,
      textTransform: 'uppercase',
      borderColor: theme.accent,
    }}
  >
    {label.replace(/button/gi, '').trim() || 'Action'}
  </div>
);

const badgePreview = (label: string, theme: UiTheme) => (
  <div style={{ ...centered(12), gap: 6 }}>
    <span
      style={{
        border: `1px solid ${theme.accent}`,
        background: theme.accentSoft,
        borderRadius: 999,
        padding: '5px 10px',
        textTransform: 'uppercase',
        fontWeight: 700,
      }}
    >
      {label.slice(0, 14)}
    </span>
  </div>
);

const chartPreview = (label: string, theme: UiTheme) => (
  <div
    style={{
      ...panel(theme),
      padding: 4,
      background: `linear-gradient(180deg, ${theme.surfaceAlt}, ${theme.surface})`,
    }}
  >
    {label.includes('line') ? <MiniLineChart theme={theme} /> : null}
    {label.includes('pie') || label.includes('donut') ? (
      <MiniPieChart theme={theme} />
    ) : null}
    {label.includes('area') ? <MiniAreaChart theme={theme} /> : null}
    {label.includes('sparkline') ? <MiniSparkline theme={theme} /> : null}
    {!['line', 'pie', 'donut', 'area', 'sparkline'].some((key) =>
      label.includes(key)
    ) ? (
      <MiniBarChart theme={theme} />
    ) : null}
  </div>
);

const progressPreview = (label: string, theme: UiTheme) => (
  <div
    style={{
      ...panel(theme),
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '7px 8px',
      gap: 6,
    }}
  >
    <div style={{ fontSize: 9, color: theme.textSecondary, textTransform: 'uppercase' }}>
      {label.includes('timer') ? 'Timer' : 'Progress'}
    </div>
    <div style={{ height: 6, borderRadius: 999, background: theme.surface }}>
      <div
        style={{
          width: '68%',
          height: '100%',
          borderRadius: 999,
          background: theme.accent,
        }}
      />
    </div>
  </div>
);

const framePreview = (label: string, theme: UiTheme) => {
  const lower = label.toLowerCase();
  const isPhone = hasAny(lower, ['phone', 'iphone', 'android']);
  const isBrowser = hasAny(lower, ['browser', 'window', 'app']);
  return (
    <div
      style={{
        ...panel(theme),
        padding: 6,
        borderRadius: isPhone ? 16 : 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: isPhone ? 30 : '100%',
          height: isPhone ? 46 : 40,
          borderRadius: isPhone ? 9 : 6,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {isBrowser ? (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 8,
              background: theme.accentSoft,
              borderBottom: `1px solid ${theme.border}`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

const socialPreview = (theme: UiTheme) => (
  <div
    style={{
      ...panel(theme),
      padding: 6,
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      justifyContent: 'center',
    }}
  >
    <div
      style={{
        width: '88%',
        borderRadius: 999,
        border: `1px solid ${theme.border}`,
        padding: '3px 6px',
        fontSize: 9,
        background: theme.surface,
      }}
    >
      User: Great demo
    </div>
    <div
      style={{
        width: '72%',
        marginLeft: 'auto',
        borderRadius: 999,
        border: `1px solid ${theme.accent}`,
        padding: '3px 6px',
        fontSize: 9,
        background: theme.accentSoft,
      }}
    >
      Reply sent
    </div>
  </div>
);

const journalPreview = (theme: UiTheme) => (
  <div
    style={{
      ...panel(theme),
      padding: 7,
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      justifyContent: 'center',
    }}
  >
    <div style={{ fontSize: 9, color: theme.textSecondary, textTransform: 'uppercase' }}>
      Journal
    </div>
    <div style={{ height: 4, borderRadius: 2, background: theme.accentSoft }} />
    <div style={{ height: 4, borderRadius: 2, background: theme.surface }} />
    <div style={{ height: 4, borderRadius: 2, background: theme.surface }} />
  </div>
);

const tablePreview = (theme: UiTheme) => (
  <div style={{ ...panel(theme), display: 'grid', gridTemplateColumns: '1fr 1fr', fontSize: 8 }}>
    {Array.from({ length: 6 }).map((_, index) => (
      <div
        key={`cell-${index}`}
        style={{
          borderRight: index % 2 === 0 ? `1px solid ${theme.border}` : undefined,
          borderBottom: index < 4 ? `1px solid ${theme.border}` : undefined,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: index < 2 ? theme.accentSoft : 'transparent',
        }}
      >
        {index < 2 ? `H${index + 1}` : `${Math.round((index + 2) * 1.2)}`}
      </div>
    ))}
  </div>
);

const controlsPreview = (theme: UiTheme) => (
  <div
    style={{
      ...panel(theme),
      padding: '8px 8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    }}
  >
    <div
      style={{
        width: 16,
        height: 16,
        borderRadius: 4,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
      }}
    />
    <div style={{ flex: 1, height: 4, borderRadius: 999, background: theme.surface }}>
      <div style={{ width: '42%', height: '100%', borderRadius: 999, background: theme.accent }} />
    </div>
    <div
      style={{
        width: 22,
        height: 12,
        borderRadius: 999,
        background: theme.accentSoft,
        border: `1px solid ${theme.accent}`,
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 1,
          left: 10,
          width: 8,
          height: 8,
          borderRadius: 999,
          background: theme.accent,
        }}
      />
    </div>
  </div>
);

const mapPreview = (theme: UiTheme) => (
  <div
    style={{
      ...panel(theme),
      background:
        `linear-gradient(0deg, transparent 45%, ${theme.border} 46%, transparent 47%), linear-gradient(90deg, transparent 45%, ${theme.border} 46%, transparent 47%), ${theme.surface}`,
      backgroundSize: '14px 14px',
      position: 'relative',
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: 18,
        left: '48%',
        transform: 'translateX(-50%)',
        width: 10,
        height: 10,
        borderRadius: 999,
        background: theme.accent,
      }}
    />
  </div>
);

const backgroundPreview = (theme: UiTheme) => (
  <div
    style={{
      ...panel(theme),
      background: `radial-gradient(circle at 28% 30%, ${theme.accentSoft}, ${theme.surface} 62%)`,
    }}
  />
);

const shadcnPrimitivePreview = (label: string, theme: UiTheme): ReactNode => {
  const lower = label.toLowerCase();
  if (hasAny(lower, ['button'])) return buttonPreview('Button', theme);
  if (hasAny(lower, ['badge'])) return badgePreview('Badge', theme);
  if (hasAny(lower, ['card'])) return framePreview('card', theme);
  if (hasAny(lower, ['accordion', 'collapsible'])) return journalPreview(theme);
  if (hasAny(lower, ['alert'])) return socialPreview(theme);
  if (hasAny(lower, ['avatar'])) return badgePreview('Avatar', theme);
  if (hasAny(lower, ['breadcrumb'])) return badgePreview('Home > Page', theme);
  if (hasAny(lower, ['calendar'])) return tablePreview(theme);
  if (hasAny(lower, ['carousel'])) return progressPreview('Carousel', theme);
  if (hasAny(lower, ['chart'])) return chartPreview(lower, theme);
  if (hasAny(lower, ['checkbox', 'radio', 'switch', 'slider', 'toggle'])) return controlsPreview(theme);
  if (hasAny(lower, ['dialog', 'drawer', 'popover', 'sheet', 'tooltip', 'hover'])) return framePreview('window', theme);
  if (hasAny(lower, ['input', 'textarea', 'select', 'combobox', 'form', 'label'])) return progressPreview('Field', theme);
  if (hasAny(lower, ['table'])) return tablePreview(theme);
  if (hasAny(lower, ['tabs'])) return controlsPreview(theme);
  if (hasAny(lower, ['progress'])) return progressPreview('Progress', theme);
  if (hasAny(lower, ['toast'])) return badgePreview('Toast', theme);
  return badgePreview(label, theme);
};

const iconForLabel = (label: string) => {
  const lower = label.toLowerCase();
  if (hasAny(lower, ['play'])) return '>';
  if (hasAny(lower, ['pause'])) return '||';
  if (hasAny(lower, ['arrow', 'send', 'share', 'repost'])) return '->';
  if (hasAny(lower, ['close', 'x'])) return 'x';
  if (hasAny(lower, ['check', 'verified'])) return 'v';
  if (hasAny(lower, ['warning'])) return '!';
  if (hasAny(lower, ['search'])) return '?';
  if (hasAny(lower, ['settings', 'gear'])) return '*';
  if (hasAny(lower, ['download'])) return 'dn';
  if (hasAny(lower, ['upload'])) return 'up';
  if (hasAny(lower, ['heart', 'like'])) return '<3';
  if (hasAny(lower, ['comment', 'chat', 'bubble'])) return '...';
  if (hasAny(lower, ['bookmark', 'save'])) return '[ ]';
  if (hasAny(lower, ['lock'])) return '[]';
  if (hasAny(lower, ['pin', 'location', 'map'])) return 'pin';
  if (hasAny(lower, ['camera'])) return 'cam';
  if (hasAny(lower, ['record'])) return 'rec';
  if (hasAny(lower, ['chart', 'growth'])) return '+%';
  return '#';
};

export const renderCatalogComponent = (label: string, theme: UiTheme): ReactNode => {
  const lower = label.toLowerCase();

  if (hasShadcnComponent(label)) {
    return renderShadcnComponent(label, theme);
  }

  if (hasAny(lower, ['accordion', 'alert dialog', 'breadcrumb', 'carousel', 'command', 'context menu', 'dropdown menu', 'hover card', 'input otp', 'menubar', 'navigation menu', 'scroll area', 'separator', 'skeleton', 'toast'])) {
    return shadcnPrimitivePreview(label, theme);
  }

  if (hasAny(lower, ['journal'])) return journalPreview(theme);
  if (hasAny(lower, ['button', 'cta', 'follow', 'subscribe', 'download'])) return buttonPreview(label, theme);
  if (hasAny(lower, ['badge', 'tag', 'pill', 'chip', 'sticker', 'label'])) return badgePreview(label, theme);
  if (hasAny(lower, ['chart', 'meter', 'counter', 'gauge', 'heatmap', 'sparkline', 'delta'])) return chartPreview(lower, theme);
  if (hasAny(lower, ['comment', 'reply', 'chat', 'dm', 'poll', 'quiz', 'q&a', 'add yours'])) return socialPreview(theme);
  if (hasAny(lower, ['frame', 'window', 'panel', 'card', 'phone', 'browser', 'app'])) return framePreview(label, theme);
  if (hasAny(lower, ['progress', 'spinner', 'timer', 'recording', 'indicator', 'seek', 'waveform', 'equalizer'])) return progressPreview(label, theme);
  if (hasAny(lower, ['table', 'pros/cons'])) return tablePreview(theme);
  if (hasAny(lower, ['toggle', 'checkbox', 'radio', 'slider', 'switch'])) return controlsPreview(theme);
  if (hasAny(lower, ['map', 'route', 'compass', 'pin', 'near me', 'city', 'country'])) return mapPreview(theme);
  if (hasAny(lower, ['mask', 'matte', 'background', 'gradient', 'noise', 'pattern', 'blob', 'paper'])) return backgroundPreview(theme);

  return (
    <div style={{ ...panel(theme), ...centered(15), textTransform: 'uppercase' }}>
      {iconForLabel(label)}
    </div>
  );
};

export const getCatalogContainerStyle = (label: string, theme: UiTheme): CSSProperties => {
  const lower = label.toLowerCase();
  const base: CSSProperties = {
    width: '100%',
    height: 58,
    borderRadius: 12,
    overflow: 'hidden',
  };

  if (hasAny(lower, ['button', 'badge', 'tag', 'pill'])) {
    return { ...base, height: 48 };
  }
  if (hasAny(lower, ['table', 'chart', 'card', 'frame', 'phone', 'browser', 'window'])) {
    return { ...base, height: 62 };
  }
  if (hasAny(lower, ['chat', 'comment', 'dm', 'poll', 'quiz'])) {
    return {
      ...base,
      height: 62,
      border: `1px solid ${theme.border}`,
      background: theme.surfaceAlt,
    };
  }

  return base;
};
