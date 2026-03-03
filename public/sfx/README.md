# Sound Effects Library

Generated SFX files live in:

- `public/sfx/generated/*.mp3`
- `public/sfx/manifest.json`
- External source references: `public/sfx/sources/*`

Regenerate all files from the reusable sound-effect definitions:

```bash
npm run generate:sfx
```

To replace any placeholder with real sourced/licensed audio, overwrite the matching file in
`public/sfx/generated` while keeping the same filename (ID).

Generate AI SFX from Replicate (model-based):

```bash
npx tsx scripts/generate-sfx-replicate.ts --concurrency 2
```

Source code for reusable sound functions:

- `src/workspace/sound-effects/catalog.ts`
- `src/workspace/sound-effects/functions.ts`
- `src/workspace/sound-effects/index.ts`
