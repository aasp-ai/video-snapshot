import type { CSSProperties } from 'react';
import {
  EMOJI_CATALOG,
  ICON_CATALOG,
  SHADCN_COMPONENT_CATALOG,
  UI_COMPONENT_CATALOG,
  type EmojiCatalogItem,
  type IconCatalogItem,
  type ShadcnCatalogItem,
  type UiCatalogItem,
} from '../index';
import { getPreviewStyle, renderUiPreview } from '../renderers/previewFactory';
import type { UiTheme } from '../themes/themeTokens';

type UiEntry = {
  id: string;
  label: string;
  category: string;
  type: 'component' | 'emoji' | 'icon' | 'shadcn';
};

const toEntry = (
  value: UiCatalogItem | EmojiCatalogItem | IconCatalogItem | ShadcnCatalogItem
): UiEntry => {
  if ('emoji' in value) {
    return {
      id: value.id,
      label: value.emoji,
      category: value.category,
      type: 'emoji',
    };
  }
  if ('name' in value) {
    return {
      id: value.id,
      label: value.name,
      category: value.category,
      type: 'icon',
    };
  }
  if ('category' in value && value.category === 'Shadcn / Premium Blocks') {
    return {
      id: value.id,
      label: value.label,
      category: value.category,
      type: 'shadcn',
    };
  }
  return {
    id: value.id,
    label: value.label,
    category: value.category,
    type: 'component',
  };
};

const ALL_ENTRIES: UiEntry[] = [
  ...UI_COMPONENT_CATALOG.map(toEntry),
  ...SHADCN_COMPONENT_CATALOG.map(toEntry),
  ...ICON_CATALOG.map(toEntry),
  ...EMOJI_CATALOG.map(toEntry),
];

const PAGE_SIZE = 20;
const PAGE_FRAMES = 16;

const chunk = <T,>(items: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
};

const PAGES = chunk(ALL_ENTRIES, PAGE_SIZE);

type Props = {
  frame: number;
  theme: UiTheme;
};

const wrapperStyle: CSSProperties = {
  position: 'absolute',
  left: 40,
  right: 40,
  bottom: 36,
  height: 430,
  borderRadius: 18,
  boxSizing: 'border-box',
  padding: 18,
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

export const CatalogShowcase = ({ frame, theme }: Props) => {
  const pageIndex = Math.floor(frame / PAGE_FRAMES) % PAGES.length;
  const page = PAGES[pageIndex];
  const start = pageIndex * PAGE_SIZE + 1;
  const end = Math.min((pageIndex + 1) * PAGE_SIZE, ALL_ENTRIES.length);

  return (
    <div
      style={{
        ...wrapperStyle,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ color: theme.textSecondary, fontSize: 14 }}>UI Kit Catalog</div>
          <div style={{ color: theme.textPrimary, fontSize: 24, fontWeight: 700 }}>
            Reusable Components, Icons, Emojis
          </div>
        </div>
        <div style={{ color: theme.textSecondary, fontSize: 16 }}>
          {start}-{end} / {ALL_ENTRIES.length}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          gap: 10,
          flex: 1,
        }}
      >
        {page.map((item) => (
          <div
            key={item.id}
            style={{
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              borderRadius: 12,
              padding: 8,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              minHeight: 94,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: theme.textSecondary,
                textTransform: 'uppercase',
                letterSpacing: 0.4,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {item.category}
            </div>
            <div
              style={{
                ...getPreviewStyle(
                  item.label,
                  theme,
                  item.type === 'shadcn' ? 'component' : item.type
                ),
                fontSize: item.type === 'emoji' ? 24 : 16,
              }}
            >
              {item.type === 'emoji'
                ? item.label
                : renderUiPreview(
                    item.label,
                    theme,
                    item.type === 'shadcn' ? 'component' : item.type
                  )}
            </div>
            <div
              style={{
                color: theme.textPrimary,
                fontSize: 12,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const UI_KIT_TOTAL_ITEMS = ALL_ENTRIES.length;
export const UI_KIT_PAGE_FRAMES = PAGE_FRAMES;
export const UI_KIT_PAGE_COUNT = PAGES.length;
