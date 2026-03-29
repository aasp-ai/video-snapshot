# Composition Template Catalog

This folder stores reusable composition references for sandbox video generation.

## Files
- `composition-catalog.json`: machine-readable index.
- `template-catalog-prompt-snippet.md`: short prompt block for agent usage.
- `compositions/*.template.tsx`: raw reference templates.

## Adding new templates
1. Add a new `*.template.tsx` file in `compositions/`.
2. Add a matching entry to `composition-catalog.json`.
3. Keep `id`, `slug`, `durationInFrames`, and `styleTags` accurate.
