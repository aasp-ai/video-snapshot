# Premium Font Drop-in

This sandbox loads licensed premium fonts through `public/fonts/manifest.json`.

`manifest.json` format:

```json
[
  {
    "family": "Helvetica Now",
    "path": "/fonts/helvetica-now/regular.woff2",
    "weight": "400",
    "style": "normal"
  }
]
```

Drop your licensed files anywhere under `public/fonts` and map them in the manifest.
Use `manifest.example.json` as a template.

If a premium file is not listed in the manifest, fallback stacks are used automatically.

Recommended sources for licensing:

- Adobe Fonts
- MyFonts
- Creative Market
- Envato Elements
