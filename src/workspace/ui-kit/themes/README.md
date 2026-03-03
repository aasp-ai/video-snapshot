# Theme Catalog

Theme sources:

- `themeCatalog.ts`: canonical theme palettes (background, text, caption highlight, accent, panel, stroke).
- `themeTokens.ts`: derived runtime theme tokens used by UI components and compositions.

To add a new theme:

1. Add one `makeTheme(...)` row in `themeCatalog.ts`.
2. No other file changes are required for composition/theme cycling.
