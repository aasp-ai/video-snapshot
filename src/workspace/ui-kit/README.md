# UI Kit Catalog

Folder structure:

- `catalogs/`: source-of-truth lists for UI components, emojis, and icons.
- `themes/`: premium theme catalog + derived runtime tokens.
- `renderers/`: reusable preview/style factories.
- `components/`: composable React views for showcasing and reuse.

Primary exports are in `index.ts`.

Theme authoring:

- Add/edit base palettes in `themes/themeCatalog.ts`.
- Runtime-compatible theme tokens are derived in `themes/themeTokens.ts`.
