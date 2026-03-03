export type ThemePalette = {
  id: string;
  name: string;
  background: string;
  text: string;
  captionHighlight: string;
  accent: string;
  panel: string;
  stroke: string;
};

const toId = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const makeTheme = (
  name: string,
  background: string,
  text: string,
  captionHighlight: string,
  accent: string,
  panel: string,
  stroke: string
): ThemePalette => ({
  id: toId(name),
  name,
  background,
  text,
  captionHighlight,
  accent,
  panel,
  stroke,
});

export const PREMIUM_THEME_CATALOG: ThemePalette[] = [
  makeTheme('Obsidian Gold', '#0B0D12', '#F5F1E8', '#F2C14E', '#D4AF37', '#141824', '#2A3142'),
  makeTheme('Carbon Lime', '#0B0F0E', '#EAF2EE', '#A3FF12', '#56F89A', '#121A18', '#1F2B27'),
  makeTheme('Midnight Azure', '#070A12', '#E9F2FF', '#4DA3FF', '#2F6BFF', '#0F1630', '#1E2D5A'),
  makeTheme('Noir Crimson', '#0B070A', '#FFF1F2', '#FF3B5C', '#B80F2A', '#161016', '#2C1B24'),
  makeTheme('Slate Copper', '#0D1117', '#F4F1EA', '#FFB38A', '#B87333', '#171E2B', '#2A3447'),
  makeTheme('Navy Ice', '#071322', '#EAF3FF', '#8BD3FF', '#3A8DFF', '#0D1E33', '#1C3A5B'),
  makeTheme('Charcoal Mint', '#0A0F0C', '#E8FFF2', '#5CFFB0', '#2FE59B', '#121A14', '#203427'),
  makeTheme('Espresso Cream', '#1A1210', '#F7F1E6', '#F4D58D', '#C19A6B', '#231916', '#3A2A25'),
  makeTheme('Graphite Teal', '#0C1115', '#E6FAFF', '#38E8FF', '#00B3C6', '#121A20', '#223241'),
  makeTheme('Imperial Purple', '#0A0612', '#F2EFFF', '#BFA7FF', '#7C4DFF', '#141023', '#2A2141'),
  makeTheme('Emerald Noir', '#06110D', '#E9FFF7', '#31F2B1', '#0BBE87', '#0E1C17', '#17362D'),
  makeTheme('Sandstone Ink', '#12100C', '#FFF7E6', '#FFD166', '#E09F3E', '#1D1A12', '#2F2B1E'),
  makeTheme('Steel Blue', '#0B1017', '#EAF0FF', '#9BB6FF', '#5B7CFF', '#111B28', '#24344D'),
  makeTheme('Ink Rose', '#0F0B10', '#FFF1FA', '#FF7AD9', '#D61A7F', '#1B141C', '#2E2230'),
  makeTheme('Black Cherry', '#12060B', '#FFEFF4', '#FF4D6D', '#A4133C', '#1F0D14', '#341725'),
  makeTheme('Titanium Orange', '#0B0E12', '#F7FAFF', '#FFB000', '#FF6A00', '#141A23', '#243044'),
  makeTheme('Glacier Cyan', '#061018', '#ECFAFF', '#5BE7FF', '#00C2FF', '#0D1C2A', '#1E3A4E'),
  makeTheme('Forest Gold', '#07110A', '#F4FFF7', '#E9D985', '#C6A700', '#0E1C12', '#1B3524'),
  makeTheme('Desert Coral', '#120B08', '#FFF1E8', '#FF8A5B', '#FF5A3D', '#1E1410', '#2E241D'),
  makeTheme('Royal Blue', '#050A18', '#EAF1FF', '#4F8BFF', '#1D4ED8', '#0D1533', '#1C2B63'),
  makeTheme('Onyx Lilac', '#0C0A12', '#F5F0FF', '#CBB7FF', '#9B5CFF', '#141225', '#251F3E'),
  makeTheme('Gunmetal Aqua', '#0A1013', '#E8FDFF', '#4AF3FF', '#00B8D9', '#111E24', '#233A44'),
  makeTheme('Deep Olive', '#0B0E0A', '#F4F7F1', '#CDE77F', '#7CB342', '#121811', '#243025'),
  makeTheme('Mocha Rose', '#1A0F12', '#FFF0F5', '#FFB3C6', '#FF4D6D', '#231418', '#3A2330'),
  makeTheme('Platinum Violet', '#0B0B12', '#F5F3FF', '#B9A7FF', '#6D28D9', '#141529', '#262A4D'),
  makeTheme('Night Sun', '#0C0E10', '#FFF7E6', '#FFD166', '#FF9F1C', '#151A1F', '#28323C'),
  makeTheme('Arctic Mono', '#0B0D10', '#F5F7FA', '#D1D5DB', '#60A5FA', '#141821', '#2A3342'),
  makeTheme('Minimal Sand', '#10100E', '#FAF6EE', '#EAD7B7', '#C8A96A', '#1A1915', '#2F2C24'),
  makeTheme('Studio Red', '#0B0B0C', '#FFF1F2', '#FF4D4D', '#E11D48', '#151518', '#2A2A30'),
  makeTheme('Studio Green', '#0A0C0B', '#EFFFF6', '#00FFA8', '#22C55E', '#121714', '#223028'),
  makeTheme('Studio Blue', '#070B10', '#EDF4FF', '#60A5FA', '#2563EB', '#101824', '#22344D'),
  makeTheme('Studio Purple', '#080714', '#F3F0FF', '#A78BFA', '#7C3AED', '#12102A', '#241F4A'),
  makeTheme('Studio Amber', '#0C0B08', '#FFF7E6', '#FBBF24', '#F59E0B', '#1A1710', '#2E291B'),
];

export const KEYWORD_HIGHLIGHT_COLORS = [
  { id: 'gold', name: 'Gold', value: '#F2C14E' },
  { id: 'amber', name: 'Amber', value: '#FBBF24' },
  { id: 'neon-lime', name: 'Neon Lime', value: '#A3FF12' },
  { id: 'mint', name: 'Mint', value: '#5CFFB0' },
  { id: 'cyan', name: 'Cyan', value: '#38E8FF' },
  { id: 'sky', name: 'Sky', value: '#4DA3FF' },
  { id: 'royal', name: 'Royal', value: '#4F8BFF' },
  { id: 'lilac', name: 'Lilac', value: '#CBB7FF' },
  { id: 'pink', name: 'Pink', value: '#FF7AD9' },
  { id: 'coral', name: 'Coral', value: '#FF8A5B' },
  { id: 'red', name: 'Red', value: '#FF3B5C' },
];

export const NEUTRAL_UI_STAPLES = [
  { id: 'pure-black', name: 'Pure black', value: '#000000' },
  { id: 'near-black', name: 'Near black', value: '#0B0D12' },
  { id: 'graphite', name: 'Graphite', value: '#111827' },
  { id: 'slate', name: 'Slate', value: '#1F2937' },
  { id: 'soft-panel', name: 'Soft panel', value: '#141824' },
  { id: 'soft-border', name: 'Soft border', value: '#243044' },
  { id: 'off-white', name: 'Off white', value: '#F5F7FA' },
  { id: 'warm-white', name: 'Warm white', value: '#F7F1E6' },
  { id: 'cool-white', name: 'Cool white', value: '#EAF3FF' },
];
