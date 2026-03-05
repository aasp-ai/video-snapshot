# Workspace Video Toolkit Guide

This workspace is built as a catalog-driven Remotion kit.
You define reusable items in catalogs, auto-generate runtime definitions, and consume them in a composition.

## Inventory Snapshot

- Effects: `331` (`src/workspace/effects/catalog.ts`)
- Sound effects: `149` (`src/workspace/sound-effects/catalog.ts`)
- UI components: `202` (`src/workspace/ui-kit/catalogs/uiComponentsCatalog.ts`)
- Shadcn / premium blocks: `48` (`src/workspace/ui-kit/catalogs/shadcnComponentsCatalog.ts`)
- Icons: `65` (`src/workspace/ui-kit/catalogs/iconCatalog.ts`)
- Emojis: `80` (`src/workspace/ui-kit/catalogs/emojiCatalog.ts`)
- Themes: `33` (`src/workspace/ui-kit/themes/themeCatalog.ts`)
- Fonts: `60` (`src/workspace/fonts/fontCatalog.ts`)

## Folder Map

- `src/workspace/effects`
- `src/workspace/sound-effects`
- `src/workspace/ui-kit`
- `src/workspace/ui-kit/catalogs/shadcnComponentsCatalog.ts`
- `src/workspace/fonts`
- `src/workspace/Composition.tsx` (exports the active composition)
- `src/workspace/fonts/Composition.tsx` (current full showcase composition)
- `src/workspace/VideoConfig.ts` (duration, fps, dimensions)
- `public/sfx/generated` (resolved `.mp3` files used by timeline)
- `public/fonts` (licensed font files + manifest)

## Runtime Pattern

Each domain follows the same pattern:

1. Catalog file stores names and categories.
2. Function file converts catalog items into reusable runtime behavior.
3. `index.ts` exports timeline helpers (`get*AtFrame`, `*_DEFINITIONS`, totals).
4. Composition consumes helpers by frame.

This keeps custom compositions fast to build and easy to extend.

## Using Everything In A Custom Composition

Use this as the baseline pattern:

```tsx
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {getEffectAtFrame, runEffect} from './effects';
import {getSfxAtFrame, SFX_DEFINITIONS, SFX_SEGMENT_FRAMES} from './sound-effects';
import {CatalogShowcase, UI_THEMES, Card, ChatThread, getShadcnComponentByLabel} from './ui-kit';

export const MyCustomComposition = () => {
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();

  const activeEffect = getEffectAtFrame(frame);
  const effectResult = runEffect(frame, {frame, fps, width, height});
  const activeSfx = getSfxAtFrame(frame);

  const themeFrames = Math.max(45, Math.floor(durationInFrames / UI_THEMES.length));
  const theme = UI_THEMES[Math.floor(frame / themeFrames) % UI_THEMES.length];
  const Dynamic = getShadcnComponentByLabel('Pricing Card');

  return (
    <AbsoluteFill style={{background: theme.background, color: theme.textPrimary}}>
      <div style={effectResult.sceneStyle}>{activeEffect.effect.name}</div>
      <div style={{position: 'absolute', top: 40, left: 40, width: 240, height: 80}}>
        <Card theme={theme} compact />
      </div>
      <div style={{position: 'absolute', top: 130, left: 40, width: 240, height: 80}}>
        <ChatThread theme={theme} compact />
      </div>
      <div style={{position: 'absolute', top: 220, left: 40, width: 240, height: 80}}>
        {Dynamic ? <Dynamic theme={theme} compact /> : null}
      </div>

      {effectResult.overlays.map((overlay) => (
        <div key={overlay.id} style={overlay.style}>{overlay.text}</div>
      ))}

      <CatalogShowcase frame={frame} theme={theme} />

      {SFX_DEFINITIONS.map((sound, index) => (
        <Sequence key={sound.id} from={index * SFX_SEGMENT_FRAMES} durationInFrames={sound.playback.trimFrames}>
          <Audio
            src={staticFile(sound.file)}
            volume={sound.playback.volume}
            playbackRate={sound.playback.playbackRate}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
```

Reference implementation: `src/workspace/fonts/Composition.tsx`.

## How To Add More (Same Pattern)

### 1) Effects

Files:

- `src/workspace/effects/catalog.ts`
- `src/workspace/effects/functions.ts`
- `src/workspace/effects/index.ts`

Steps:

1. Add effect names to `RAW_EFFECTS` in `catalog.ts`.
2. If adding a new section name, also add it to `CATEGORY_HEADERS`.
3. If the new effect needs special behavior, extend rules in `functions.ts`.

Notes:

- IDs are auto-generated from name + index.
- Reordering existing items changes IDs.

### 2) Sound Effects

Files:

- `src/workspace/sound-effects/catalog.ts`
- `src/workspace/sound-effects/functions.ts`
- `src/workspace/sound-effects/index.ts`
- `public/sfx/generated`

Steps:

1. Add names to `RAW_SOUND_EFFECTS` in `catalog.ts`.
2. Keep category headers aligned with `CATEGORY_HEADERS`.
3. Place matching audio file at `public/sfx/generated/<sound-id>.mp3`.
4. Tune envelope/playback heuristics in `functions.ts` only when needed.

Notes:

- Runtime file path is `sfx/generated/${sound.id}.mp3`.
- Keep additions append-only when possible to avoid renaming many existing IDs/files.

### 3) UI Components, Icons, Emojis

Files:

- `src/workspace/ui-kit/catalogs/uiComponentsCatalog.ts`
- `src/workspace/ui-kit/catalogs/iconCatalog.ts`
- `src/workspace/ui-kit/catalogs/emojiCatalog.ts`
- `src/workspace/ui-kit/renderers/previewFactory.tsx`
- `src/workspace/ui-kit/components/CatalogShowcase.tsx`

Steps:

1. Add entries in the correct catalog file.
2. If visual preview should look different, extend `getUiItemKind`, `getPreviewStyle`, or `renderUiPreview`.
3. Showcase auto-paginates through all entries; no extra wiring required.

### 4) Themes

Files:

- `src/workspace/ui-kit/themes/themeCatalog.ts`
- `src/workspace/ui-kit/themes/themeTokens.ts`

Steps:

1. Add one `makeTheme(...)` row in `themeCatalog.ts`.
2. `UI_THEMES` updates automatically through `themeTokens.ts`.

Optional:

- Add reusable highlight chips to `KEYWORD_HIGHLIGHT_COLORS`.
- Add shared neutrals to `NEUTRAL_UI_STAPLES`.

### 5) Fonts

Files:

- `src/workspace/fonts/fontCatalog.ts`
- `src/workspace/fonts/preinstalledFonts.ts`
- `src/workspace/fonts/premiumFontLoader.ts`
- `public/fonts/manifest.json`

Steps:

1. Add a catalog entry in `fontCatalog.ts` (`preinstalled(...)` or `licensed(...)`).
2. For package fonts, import weights in `preinstalledFonts.ts`.
3. For licensed fonts, drop `.woff2` files under `public/fonts/...` and map in `public/fonts/manifest.json`.
4. Keep fallback stacks so composition works even when a premium font is unavailable.

## Composition Handoff Workflow (For New Prompts)

When building a new custom composition request:

1. Choose a theme from `UI_THEMES`.
2. Choose primary + secondary typefaces from `FONT_CATALOG`.
3. Define scene timeline in frames.
4. Bind effect per segment using `getEffectAtFrame` / `runEffect` or specific `EFFECT_RUNNERS`.
5. Schedule SFX with `Sequence + Audio` from `SFX_DEFINITIONS`.
6. Add needed UI blocks from UI catalogs and preview/render helpers.
7. Validate duration using `src/workspace/VideoConfig.ts`.

## Run And Review

- Open studio: `npm run remotion`
- Render mp4: `npm run render`
- Render prores: `npm run render:prores`

## Existing Module Docs

- `src/workspace/ui-kit/README.md`
- `src/workspace/ui-kit/themes/README.md`
- `public/sfx/README.md`
- `public/fonts/README.md`
