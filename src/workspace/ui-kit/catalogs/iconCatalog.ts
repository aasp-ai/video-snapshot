export type IconCatalogItem = {
  id: string;
  name: string;
  category: string;
  order: number;
};

const ICON_GROUPS: Array<{ category: string; names: string[] }> = [
  {
    category: 'Basic UI',
    names: [
      'Arrow set (all directions)',
      'Chevron set (all directions)',
      'Plus / minus',
      'Close (X)',
      'Check',
      'Info',
      'Warning',
      'Error',
      'Question mark',
      'Hamburger menu',
      'Search',
      'Filter',
      'Sort',
      'Settings gear',
      'Share',
      'Link',
      'Copy',
      'Download / upload',
    ],
  },
  {
    category: 'Media',
    names: [
      'Play / pause',
      'Volume / mute',
      'Captions (CC)',
      'Fullscreen',
      'Speed (1x)',
      'Microphone',
      'Camera',
      'Record dot',
      'Waveform',
    ],
  },
  {
    category: 'Social',
    names: [
      'Heart/like',
      'Comment',
      'Send',
      'Repost',
      'Bookmark/save',
      'Verified badge',
      'Notification bell',
    ],
  },
  {
    category: 'Business / Finance',
    names: [
      'Dollar',
      'Wallet',
      'Credit card',
      'Receipt',
      'Store',
      'Chart up/down',
      'Target',
      'Trophy',
    ],
  },
  {
    category: 'Security / Trust',
    names: [
      'Lock',
      'Shield',
      'Verified check (alt)',
      'Fingerprint',
      'Key',
    ],
  },
  {
    category: 'Location',
    names: ['Pin', 'Map', 'Route', 'Compass'],
  },
  {
    category: 'People',
    names: ['User', 'Group', 'Avatar placeholder', 'Hand pointer', 'Eye (views)'],
  },
  {
    category: 'Editing / Creative',
    names: [
      'Scissors',
      'Timeline',
      'Keyframe',
      'Layers',
      'Mask',
      'Color drop',
      'Brush',
      'Pen tool',
      'Magic wand',
    ],
  },
];

const toId = (name: string, index: number) =>
  `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}-${index + 1}`;

const parseCatalog = () => {
  const list: IconCatalogItem[] = [];
  for (const group of ICON_GROUPS) {
    for (const name of group.names) {
      list.push({
        id: toId(name, list.length),
        name,
        category: group.category,
        order: list.length,
      });
    }
  }
  return list;
};

export const ICON_CATALOG = parseCatalog();
