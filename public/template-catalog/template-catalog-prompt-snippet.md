Use `template-catalog/composition-catalog.json` before writing new scenes.

Rules:
1. Pick the closest template by `categories` + `styleTags`.
2. Reuse structure/helpers from the template first; adapt text, timing, and theme.
3. Keep all animation frame-driven (`useCurrentFrame`, `interpolate`, `spring`).
4. Prefer importable source templates from `src/workspace/template-catalog/templates/*`.
5. Use `public/template-catalog/compositions/*.template.tsx` as raw reference fallback only.
6. Replace external URL media with local assets (`staticFile(...)`) whenever possible.

Current templates:
- `calendar-app-v1`: productivity calendar UI with sidebar events + month grid.
- `zomato-app-showcase-v1`: mobile app promo with phone mockup + staggered UI reveals.
- `stripe-dashboard-v1`: SaaS analytics dashboard with inline SVG icons + animated charts.
