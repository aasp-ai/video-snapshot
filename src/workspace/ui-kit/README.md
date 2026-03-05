# UI Kit Catalog

Folder structure:

- `catalogs/`: source-of-truth lists for UI components, emojis, and icons.
- `catalogs/shadcnComponentsCatalog.ts`: shadcn-style primitive catalog + product blocks.
- `themes/`: premium theme catalog + derived runtime tokens.
- `renderers/`: reusable preview/style factories.
- `components/`: composable React views for showcasing and reuse (`UiComponentLibrary.tsx` contains real reusable component code).
- `components/shadcn/componentRegistry.tsx`: explicit JSX implementation registry for all shadcn catalog items.
- `components/shadcn/library.tsx`: real exported shadcn-style components you can import directly in compositions.

Direct usage pattern:

```tsx
import {Button, Card, ChatThread, getShadcnComponentByLabel} from '../ui-kit';

const Dynamic = getShadcnComponentByLabel('Pricing Card');
```

Charts:

- Real chart rendering is powered by `recharts` in `components/charts/MiniCharts.tsx`.
- `Chart` and chart-like catalog labels now use real chart components (bar/line/pie/area/sparkline), not placeholder bars.

Primary exports are in `index.ts`.

Theme authoring:

- Add/edit base palettes in `themes/themeCatalog.ts`.
- Runtime-compatible theme tokens are derived in `themes/themeTokens.ts`.
