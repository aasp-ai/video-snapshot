export type ShadcnCatalogItem = {
  id: string;
  label: string;
  category: string;
  order: number;
};

const SHADCN_COMPONENTS = [
  'Accordion',
  'Alert',
  'Alert Dialog',
  'Aspect Ratio',
  'Avatar',
  'Badge',
  'Breadcrumb',
  'Button',
  'Calendar',
  'Card',
  'Carousel',
  'Chart',
  'Checkbox',
  'Collapsible',
  'Combobox',
  'Command',
  'Context Menu',
  'Dialog',
  'Drawer',
  'Dropdown Menu',
  'Form',
  'Hover Card',
  'Input',
  'Input OTP',
  'Label',
  'Menubar',
  'Navigation Menu',
  'Pagination',
  'Popover',
  'Progress',
  'Radio Group',
  'Scroll Area',
  'Select',
  'Separator',
  'Sheet',
  'Skeleton',
  'Slider',
  'Switch',
  'Table',
  'Tabs',
  'Textarea',
  'Toggle',
  'Toggle Group',
  'Tooltip',
  'Chat Thread',
  'Journal Card',
  'Pricing Card',
  'Feature Grid',
];

const toId = (value: string, index: number) =>
  `${value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}-${index + 1}`;

export const SHADCN_COMPONENT_CATALOG: ShadcnCatalogItem[] = SHADCN_COMPONENTS.map(
  (label, order) => ({
    id: toId(label, order),
    label,
    category: 'Shadcn / Premium Blocks',
    order,
  })
);
