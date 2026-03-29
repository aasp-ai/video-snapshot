# Source Template Catalog

Use this folder for importable, reusable composition templates.

## Why this exists
- `public/template-catalog/*` is good for raw reference and metadata.
- `src/workspace/template-catalog/*` is for real imports in scenes/compositions.

## Exports
- `TEMPLATE_CATALOG` metadata map
- `getTemplateById()`, `getTemplateBySlug()`
- Hooks: `useAnimationProgress`, `useCountUp`, `useOscillation`, `useStagger`
- Templates:
  - `CalendarAppTemplate`
  - `ZomatoAppTemplate`
  - `StripeDashboardTemplate`

## Import example
```tsx
import { ZomatoAppTemplate } from "./template-catalog";
```
