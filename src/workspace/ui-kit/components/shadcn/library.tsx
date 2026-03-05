import type { CSSProperties, ComponentType, ReactNode } from 'react';
import type { UiTheme } from '../../themes/themeTokens';
import { MiniBarChart } from '../charts/MiniCharts';

export type ShadcnComponentBaseProps = {
  theme: UiTheme;
  compact?: boolean;
  style?: CSSProperties;
};

const box = (theme: UiTheme, compact = false): CSSProperties => ({
  width: '100%',
  height: '100%',
  border: `1px solid ${theme.border}`,
  borderRadius: compact ? 8 : 12,
  background: theme.surfaceAlt,
  color: theme.textPrimary,
  boxSizing: 'border-box',
  overflow: 'hidden',
});

const smallLabel = (theme: UiTheme): CSSProperties => ({
  fontSize: 9,
  textTransform: 'uppercase',
  letterSpacing: 0.4,
  color: theme.textSecondary,
  fontWeight: 700,
});

const chip = (theme: UiTheme): CSSProperties => ({
  border: `1px solid ${theme.accent}`,
  background: theme.accentSoft,
  color: theme.textPrimary,
  borderRadius: 999,
  padding: '3px 8px',
  fontSize: 9,
  fontWeight: 700,
  textTransform: 'uppercase',
});

const row = (gap = 6): CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  gap,
});

const col = (gap = 6): CSSProperties => ({
  display: 'flex',
  flexDirection: 'column',
  gap,
});

const contentPad = (compact = false): CSSProperties => ({
  padding: compact ? 6 : 8,
});

const bar = (theme: UiTheme, width: string): CSSProperties => ({
  height: 4,
  width,
  borderRadius: 2,
  background: theme.surface,
});

const cardTextBlock = (
  theme: UiTheme,
  title: string,
  subtitle: string,
  compact = false
) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...col(5) }}>
    <div style={smallLabel(theme)}>{title}</div>
    <div style={{ fontSize: compact ? 10 : 11 }}>{subtitle}</div>
    <div style={bar(theme, '88%')} />
    <div style={bar(theme, '62%')} />
  </div>
);

export const Accordion = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...col(4), ...style }}>
    <div style={smallLabel(theme)}>Accordion</div>
    <div style={{ ...row(), justifyContent: 'space-between', fontSize: 10 }}>
      <span>Item 1</span>
      <span>+</span>
    </div>
    <div style={{ ...row(), justifyContent: 'space-between', fontSize: 10, color: theme.textSecondary }}>
      <span>Item 2</span>
      <span>+</span>
    </div>
  </div>
);

export const Alert = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(8), ...style }}>
    <div style={{ ...chip(theme), padding: '3px 6px' }}>Alert</div>
    <div style={{ fontSize: 10 }}>Action required for this scene.</div>
  </div>
);

export const AlertDialog = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Alert Dialog', 'Confirm action', compact ?? false);

export const AspectRatio = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...style }}>
    <div
      style={{
        width: '100%',
        height: 0,
        paddingBottom: '56%',
        borderRadius: 8,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
      }}
    />
  </div>
);

export const Avatar = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...row(8), justifyContent: 'center', ...style }}>
    <div
      style={{
        width: compact ? 22 : 26,
        height: compact ? 22 : 26,
        borderRadius: 999,
        background: theme.accent,
        border: `1px solid ${theme.border}`,
      }}
    />
    <div style={{ fontSize: 10 }}>Profile</div>
  </div>
);

export const Badge = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...row(), justifyContent: 'center', ...style }}>
    <span style={chip(theme)}>Badge</span>
  </div>
);

export const Breadcrumb = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(5), fontSize: 9, ...style }}>
    <span>Home</span>
    <span style={{ color: theme.textSecondary }}>/</span>
    <span>Workspace</span>
    <span style={{ color: theme.textSecondary }}>/</span>
    <span>Video</span>
  </div>
);

export const Button = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <button
    style={{
      ...box(theme, compact),
      ...style,
      borderRadius: 999,
      borderColor: theme.accent,
      background: `linear-gradient(135deg, ${theme.accentSoft}, ${theme.surfaceAlt})`,
      fontSize: 10,
      fontWeight: 700,
      textTransform: 'uppercase',
      cursor: 'pointer',
    }}
    type="button"
  >
    Click
  </button>
);

export const Calendar = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', fontSize: 7, ...style }}>
    {Array.from({ length: 21 }).map((_, index) => (
      <div
        key={`d-${index}`}
        style={{
          borderRight: index % 7 !== 6 ? `1px solid ${theme.border}` : undefined,
          borderBottom: index < 14 ? `1px solid ${theme.border}` : undefined,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: index === 10 ? theme.accentSoft : 'transparent',
        }}
      >
        {index + 1}
      </div>
    ))}
  </div>
);

export const Card = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ width: '100%', height: '100%', ...style }}>
    {cardTextBlock(theme, 'Card', 'Reusable panel', compact ?? false)}
  </div>
);

export const Carousel = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(5), ...style }}>
    {[1, 2, 3].map((s) => (
      <div
        key={`slide-${s}`}
        style={{
          flex: 1,
          height: compact ? 26 : 32,
          borderRadius: 6,
          background: s === 2 ? theme.accentSoft : theme.surface,
          border: `1px solid ${theme.border}`,
        }}
      />
    ))}
  </div>
);

export const Chart = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...style }}>
    <MiniBarChart theme={theme} />
  </div>
);

export const Checkbox = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(7), ...style }}>
    <div
      style={{
        width: 12,
        height: 12,
        borderRadius: 3,
        border: `1px solid ${theme.accent}`,
        background: theme.accentSoft,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 8,
      }}
    >
      v
    </div>
    <span style={{ fontSize: 10 }}>Enable</span>
  </div>
);

export const Collapsible = Accordion;

export const Combobox = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(6), ...style }}>
    <div style={{ flex: 1, border: `1px solid ${theme.border}`, borderRadius: 6, padding: '4px 7px', fontSize: 9, background: theme.surface }}>
      Select option
    </div>
    <span style={{ fontSize: 9 }}>v</span>
  </div>
);

export const Command = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Command', 'Search commands', compact ?? false);

export const ContextMenu = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Context Menu', 'Right click menu', compact ?? false);

export const Dialog = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Dialog', 'Modal panel', compact ?? false);

export const Drawer = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Drawer', 'Side sheet', compact ?? false);

export const DropdownMenu = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Dropdown', 'Menu actions', compact ?? false);

export const Form = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...col(5), ...style }}>
    <div style={smallLabel(theme)}>Form</div>
    <div style={{ border: `1px solid ${theme.border}`, borderRadius: 6, background: theme.surface, padding: '4px 7px', fontSize: 9 }}>
      Email
    </div>
    <div style={{ border: `1px solid ${theme.border}`, borderRadius: 6, background: theme.surface, padding: '4px 7px', fontSize: 9 }}>
      Password
    </div>
  </div>
);

export const HoverCard = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Hover Card', 'Hover details', compact ?? false);

export const Input = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...style }}>
    <div style={{ border: `1px solid ${theme.border}`, borderRadius: 6, background: theme.surface, padding: '4px 8px', fontSize: 9, color: theme.textSecondary }}>
      Type...
    </div>
  </div>
);

export const InputOTP = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...row(4), justifyContent: 'center', ...style }}>
    {[1, 2, 3, 4].map((i) => (
      <div
        key={`otp-${i}`}
        style={{
          width: 12,
          height: 16,
          borderRadius: 4,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
        }}
      />
    ))}
  </div>
);

export const Label = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...row(), justifyContent: 'center', ...style }}>
    <span style={smallLabel(theme)}>Label</span>
  </div>
);

export const Menubar = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(6), fontSize: 9, ...style }}>
    <span>File</span>
    <span>Edit</span>
    <span>View</span>
  </div>
);

export const NavigationMenu = Menubar;

export const Pagination = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...row(5), justifyContent: 'center', ...style }}>
    {[1, 2, 3].map((p) => (
      <span
        key={`page-${p}`}
        style={{
          width: 16,
          height: 16,
          borderRadius: 4,
          border: `1px solid ${theme.border}`,
          background: p === 2 ? theme.accentSoft : theme.surface,
          fontSize: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {p}
      </span>
    ))}
  </div>
);

export const Popover = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Popover', 'Floating content', compact ?? false);

export const Progress = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...col(6), ...style }}>
    <div style={smallLabel(theme)}>Progress</div>
    <div style={{ width: '100%', height: 6, borderRadius: 999, background: theme.surface }}>
      <div style={{ width: '68%', height: '100%', borderRadius: 999, background: theme.accent }} />
    </div>
  </div>
);

export const RadioGroup = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(8), ...style }}>
    {[1, 2].map((r) => (
      <div key={`radio-${r}`} style={{ ...row(4), fontSize: 9 }}>
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: 999,
            border: `1px solid ${theme.border}`,
            background: r === 1 ? theme.accent : theme.surface,
          }}
        />
        <span>Opt {r}</span>
      </div>
    ))}
  </div>
);

export const ScrollArea = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(), ...style }}>
    <div style={{ flex: 1, ...col(4) }}>
      <div style={bar(theme, '95%')} />
      <div style={bar(theme, '82%')} />
      <div style={bar(theme, '90%')} />
    </div>
    <div style={{ width: 4, height: '100%', borderRadius: 999, background: theme.surface }}>
      <div style={{ width: '100%', height: '38%', borderRadius: 999, background: theme.accent }} />
    </div>
  </div>
);

export const Select = Combobox;

export const Separator = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...row(), justifyContent: 'center', ...style }}>
    <div style={{ width: '90%', height: 1, background: theme.border }} />
  </div>
);

export const Sheet = Drawer;

export const Skeleton = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...col(5), ...style }}>
    <div style={{ ...bar(theme, '90%'), background: theme.surface }} />
    <div style={{ ...bar(theme, '70%'), background: theme.surface }} />
    <div style={{ ...bar(theme, '82%'), background: theme.surface }} />
  </div>
);

export const Slider = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...row(), ...style }}>
    <div style={{ width: '100%', height: 4, borderRadius: 999, background: theme.surface, position: 'relative' }}>
      <div style={{ width: '52%', height: '100%', borderRadius: 999, background: theme.accent }} />
      <span
        style={{
          position: 'absolute',
          left: '52%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 10,
          height: 10,
          borderRadius: 999,
          background: theme.accent,
          border: `1px solid ${theme.border}`,
        }}
      />
    </div>
  </div>
);

export const Switch = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...row(), justifyContent: 'center', ...style }}>
    <div
      style={{
        width: 28,
        height: 14,
        borderRadius: 999,
        border: `1px solid ${theme.accent}`,
        background: theme.accentSoft,
        position: 'relative',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 1,
          left: 16,
          width: 10,
          height: 10,
          borderRadius: 999,
          background: theme.accent,
        }}
      />
    </div>
  </div>
);

export const Table = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), display: 'grid', gridTemplateColumns: '1fr 1fr', fontSize: 8, ...style }}>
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
        {index < 2 ? `H${index + 1}` : `${index * 2}`}
      </div>
    ))}
  </div>
);

export const Tabs = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...col(6), ...style }}>
    <div style={row(5)}>
      {[1, 2, 3].map((t) => (
        <span
          key={`tab-${t}`}
          style={{
            border: `1px solid ${theme.border}`,
            borderRadius: 999,
            padding: '2px 6px',
            fontSize: 8,
            background: t === 1 ? theme.accentSoft : theme.surface,
          }}
        >
          Tab {t}
        </span>
      ))}
    </div>
    <div style={{ flex: 1, border: `1px solid ${theme.border}`, borderRadius: 6, background: theme.surface }} />
  </div>
);

export const Textarea = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...style }}>
    <div style={{ border: `1px solid ${theme.border}`, borderRadius: 6, background: theme.surface, padding: '5px 7px', fontSize: 9, minHeight: 28 }}>
      Long text...
    </div>
  </div>
);

export const Toggle = Switch;
export const ToggleGroup = Tabs;

export const Tooltip = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...row(), justifyContent: 'center', ...style }}>
    <span style={{ ...chip(theme), fontSize: 8 }}>Tooltip</span>
  </div>
);

export const ChatThread = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...col(4), ...style }}>
    <div
      style={{
        alignSelf: 'flex-start',
        maxWidth: '82%',
        borderRadius: 999,
        border: `1px solid ${theme.border}`,
        padding: '2px 7px',
        fontSize: 9,
        background: theme.surface,
      }}
    >
      New message
    </div>
    <div
      style={{
        alignSelf: 'flex-end',
        maxWidth: '82%',
        borderRadius: 999,
        border: `1px solid ${theme.accent}`,
        padding: '2px 7px',
        fontSize: 9,
        background: theme.accentSoft,
      }}
    >
      Reply sent
    </div>
  </div>
);

export const JournalCard = ({ theme, compact, style }: ShadcnComponentBaseProps) =>
  cardTextBlock(theme, 'Journal', 'Entry with notes', compact ?? false);

export const PricingCard = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), ...contentPad(compact), ...col(5), ...style }}>
    <div style={smallLabel(theme)}>Pro Plan</div>
    <div style={{ fontSize: 14, fontWeight: 700 }}>$29</div>
    <div style={{ fontSize: 9, color: theme.textSecondary }}>per month</div>
    <span style={{ ...chip(theme), width: 'fit-content' }}>Choose</span>
  </div>
);

export const FeatureGrid = ({ theme, compact, style }: ShadcnComponentBaseProps) => (
  <div style={{ ...box(theme, compact), display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, padding: compact ? 5 : 6, ...style }}>
    {Array.from({ length: 4 }).map((_, index) => (
      <div
        key={`feature-${index}`}
        style={{
          border: `1px solid ${theme.border}`,
          borderRadius: 6,
          background: theme.surface,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 8,
        }}
      >
        F{index + 1}
      </div>
    ))}
  </div>
);

export type ShadcnComponentName =
  | 'Accordion'
  | 'Alert'
  | 'AlertDialog'
  | 'AspectRatio'
  | 'Avatar'
  | 'Badge'
  | 'Breadcrumb'
  | 'Button'
  | 'Calendar'
  | 'Card'
  | 'Carousel'
  | 'Chart'
  | 'Checkbox'
  | 'Collapsible'
  | 'Combobox'
  | 'Command'
  | 'ContextMenu'
  | 'Dialog'
  | 'Drawer'
  | 'DropdownMenu'
  | 'Form'
  | 'HoverCard'
  | 'Input'
  | 'InputOTP'
  | 'Label'
  | 'Menubar'
  | 'NavigationMenu'
  | 'Pagination'
  | 'Popover'
  | 'Progress'
  | 'RadioGroup'
  | 'ScrollArea'
  | 'Select'
  | 'Separator'
  | 'Sheet'
  | 'Skeleton'
  | 'Slider'
  | 'Switch'
  | 'Table'
  | 'Tabs'
  | 'Textarea'
  | 'Toggle'
  | 'ToggleGroup'
  | 'Tooltip'
  | 'ChatThread'
  | 'JournalCard'
  | 'PricingCard'
  | 'FeatureGrid';

export type ShadcnComponent = ComponentType<ShadcnComponentBaseProps>;

export const SHADCN_COMPONENTS: Record<ShadcnComponentName, ShadcnComponent> = {
  Accordion,
  Alert,
  AlertDialog,
  AspectRatio,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Calendar,
  Card,
  Carousel,
  Chart,
  Checkbox,
  Collapsible,
  Combobox,
  Command,
  ContextMenu,
  Dialog,
  Drawer,
  DropdownMenu,
  Form,
  HoverCard,
  Input,
  InputOTP,
  Label,
  Menubar,
  NavigationMenu,
  Pagination,
  Popover,
  Progress,
  RadioGroup,
  ScrollArea,
  Select,
  Separator,
  Sheet,
  Skeleton,
  Slider,
  Switch,
  Table,
  Tabs,
  Textarea,
  Toggle,
  ToggleGroup,
  Tooltip,
  ChatThread,
  JournalCard,
  PricingCard,
  FeatureGrid,
};

export const SHADCN_LABEL_TO_COMPONENT: Record<string, ShadcnComponentName> = {
  Accordion: 'Accordion',
  Alert: 'Alert',
  'Alert Dialog': 'AlertDialog',
  'Aspect Ratio': 'AspectRatio',
  Avatar: 'Avatar',
  Badge: 'Badge',
  Breadcrumb: 'Breadcrumb',
  Button: 'Button',
  Calendar: 'Calendar',
  Card: 'Card',
  Carousel: 'Carousel',
  Chart: 'Chart',
  Checkbox: 'Checkbox',
  Collapsible: 'Collapsible',
  Combobox: 'Combobox',
  Command: 'Command',
  'Context Menu': 'ContextMenu',
  Dialog: 'Dialog',
  Drawer: 'Drawer',
  'Dropdown Menu': 'DropdownMenu',
  Form: 'Form',
  'Hover Card': 'HoverCard',
  Input: 'Input',
  'Input OTP': 'InputOTP',
  Label: 'Label',
  Menubar: 'Menubar',
  'Navigation Menu': 'NavigationMenu',
  Pagination: 'Pagination',
  Popover: 'Popover',
  Progress: 'Progress',
  'Radio Group': 'RadioGroup',
  'Scroll Area': 'ScrollArea',
  Select: 'Select',
  Separator: 'Separator',
  Sheet: 'Sheet',
  Skeleton: 'Skeleton',
  Slider: 'Slider',
  Switch: 'Switch',
  Table: 'Table',
  Tabs: 'Tabs',
  Textarea: 'Textarea',
  Toggle: 'Toggle',
  'Toggle Group': 'ToggleGroup',
  Tooltip: 'Tooltip',
  'Chat Thread': 'ChatThread',
  'Journal Card': 'JournalCard',
  'Pricing Card': 'PricingCard',
  'Feature Grid': 'FeatureGrid',
};

export const getShadcnComponentByLabel = (label: string) => {
  const key = SHADCN_LABEL_TO_COMPONENT[label];
  return key ? SHADCN_COMPONENTS[key] : null;
};

export const renderShadcnByLabel = (
  label: string,
  props: ShadcnComponentBaseProps
): ReactNode => {
  const Component = getShadcnComponentByLabel(label);
  if (!Component) return null;
  return <Component {...props} />;
};
