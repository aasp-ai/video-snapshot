import type { CSSProperties } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getEffectAtFrame, runEffect, EFFECT_DEFINITIONS } from '../effects';
import { getSfxAtFrame, SFX_DEFINITIONS, SFX_SEGMENT_FRAMES } from '../sound-effects';
import {
  CatalogShowcase,
  getShadcnComponentByLabel,
  KEYWORD_HIGHLIGHT_COLORS,
  NEUTRAL_UI_STAPLES,
  SHADCN_COMPONENT_CATALOG,
  UI_KIT_PAGE_COUNT,
  UI_KIT_PAGE_FRAMES,
  UI_KIT_TOTAL_ITEMS,
  UI_THEMES,
} from '../ui-kit';

const baseCardStyle: CSSProperties = {
  width: 1260,
  height: 700,
  border: '2px solid rgba(255,255,255,0.55)',
  borderRadius: 24,
  boxSizing: 'border-box',
  padding: '44px 52px',
  background:
    'linear-gradient(140deg, rgba(255,255,255,0.12), rgba(255,255,255,0.02))',
  backdropFilter: 'blur(2px)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  color: '#fff',
};

export const MyComposition = () => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const active = getEffectAtFrame(frame);
  const activeSfx = getSfxAtFrame(frame);
  const themeFrames = Math.max(45, Math.floor(durationInFrames / UI_THEMES.length));
  const themeIndex = Math.floor(frame / themeFrames) % UI_THEMES.length;
  const theme = UI_THEMES[themeIndex];
  const uiPage = Math.floor(frame / UI_KIT_PAGE_FRAMES) % UI_KIT_PAGE_COUNT;
  const shadcnLabel =
    SHADCN_COMPONENT_CATALOG[
      Math.floor(frame / 24) % SHADCN_COMPONENT_CATALOG.length
    ]?.label ?? 'Card';
  const ShadcnComponent = getShadcnComponentByLabel(shadcnLabel);
  const highlightOffset = (themeIndex * 3) % KEYWORD_HIGHLIGHT_COLORS.length;
  const visibleHighlights = Array.from({ length: 5 }).map(
    (_, i) =>
      KEYWORD_HIGHLIGHT_COLORS[
        (highlightOffset + i) % KEYWORD_HIGHLIGHT_COLORS.length
      ]
  );

  const result = runEffect(frame, {
    frame,
    fps,
    width,
    height,
  });

  const percent = Math.round(active.progress * 100);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 18% 20%, ${theme.accentSoft}, ${theme.background} 42%), ${theme.background}`,
        color: theme.textPrimary,
        fontFamily: 'Inter, "IBM Plex Sans", Arial, sans-serif',
      }}
    >
      <AbsoluteFill
        style={{
          opacity: 0.22,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.13) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            ...baseCardStyle,
            ...result.sceneStyle,
            color: theme.textPrimary,
            background: `linear-gradient(140deg, ${theme.surfaceAlt}, ${theme.surface})`,
            border: `2px solid ${theme.border}`,
            boxShadow: `0 0 0 1px ${result.accent}55, 0 36px 120px rgba(0,0,0,0.58)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24 }}>
            <div>
              <div style={{ fontSize: 24, opacity: 0.72, color: theme.textSecondary }}>
                Category: {active.effect.category}
              </div>
              <div
                style={{
                  fontSize: 66,
                  fontWeight: 800,
                  lineHeight: 1.03,
                  letterSpacing: 1,
                  marginTop: 12,
                  textTransform: 'uppercase',
                }}
              >
                {active.effect.name}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 26, opacity: 0.8, color: theme.textPrimary }}>
                {active.index + 1} / {EFFECT_DEFINITIONS.length}
              </div>
              <div style={{ marginTop: 8, fontSize: 18, opacity: 0.64, color: theme.textSecondary }}>
                Segment progress: {percent}%
              </div>
              <div style={{ marginTop: 8, fontSize: 16, opacity: 0.58, color: theme.textSecondary }}>
                Sound: {activeSfx.index + 1} / {SFX_DEFINITIONS.length}
              </div>
              <div style={{ marginTop: 8, fontSize: 16, opacity: 0.58, color: theme.textSecondary }}>
                UI Page: {uiPage + 1} / {UI_KIT_PAGE_COUNT}
              </div>
              <div style={{ marginTop: 8, fontSize: 16, opacity: 0.58, color: theme.textSecondary }}>
                Theme: {themeIndex + 1} / {UI_THEMES.length}
              </div>
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 26,
                lineHeight: 1.4,
                opacity: 0.93,
                color: theme.textPrimary,
              }}
            >
              Reusable effect function running in a single composition timeline.
              UI kit is catalog-driven, themeable, and fully reusable across future video styles.
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: 20,
                opacity: 0.7,
                color: theme.textSecondary,
              }}
            >
              ID: {active.effect.id}
            </div>
            <div
              style={{
                marginTop: 10,
                fontSize: 20,
                opacity: 0.74,
                color: theme.textPrimary,
              }}
            >
              SFX: {activeSfx.sound.name} ({activeSfx.sound.category})
            </div>
            <div
              style={{
                marginTop: 10,
                fontSize: 18,
                opacity: 0.74,
                color: theme.textSecondary,
              }}
            >
              UI Kit Items: {UI_KIT_TOTAL_ITEMS} | Shadcn Blocks: {SHADCN_COMPONENT_CATALOG.length} | Theme: {theme.name}
            </div>
            <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
              {[
                { label: 'BG', value: theme.background },
                { label: 'TEXT', value: theme.text },
                { label: 'HIGHLIGHT', value: theme.captionHighlight },
                { label: 'ACCENT', value: theme.accent },
                { label: 'PANEL', value: theme.panel },
                { label: 'STROKE', value: theme.stroke },
              ].map((chip) => (
                <div
                  key={chip.label}
                  style={{
                    border: `1px solid ${theme.border}`,
                    borderRadius: 8,
                    padding: '7px 10px',
                    minWidth: 110,
                    background: theme.surfaceAlt,
                  }}
                >
                  <div style={{ fontSize: 10, color: theme.textSecondary }}>
                    {chip.label}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 4,
                        background: chip.value,
                        border: `1px solid ${theme.border}`,
                      }}
                    />
                    <div style={{ fontSize: 11, color: theme.textPrimary }}>
                      {chip.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              {visibleHighlights.map((color) => (
                <div
                  key={color.id}
                  style={{
                    border: `1px solid ${theme.border}`,
                    borderRadius: 999,
                    padding: '6px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    background: theme.surfaceAlt,
                    fontSize: 11,
                    color: theme.textPrimary,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background: color.value,
                      display: 'inline-block',
                    }}
                  />
                  {color.name}
                </div>
              ))}
              {NEUTRAL_UI_STAPLES.slice(0, 2).map((neutral) => (
                <div
                  key={neutral.id}
                  style={{
                    border: `1px solid ${theme.border}`,
                    borderRadius: 999,
                    padding: '6px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    background: theme.surfaceAlt,
                    fontSize: 11,
                    color: theme.textPrimary,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background: neutral.value,
                      display: 'inline-block',
                    }}
                  />
                  {neutral.name}
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: 12,
                border: `1px solid ${theme.border}`,
                borderRadius: 12,
                padding: 8,
                background: theme.surfaceAlt,
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: theme.textSecondary,
                  marginBottom: 6,
                }}
              >
                Live Shadcn Component: {shadcnLabel}
              </div>
              <div style={{ height: 64 }}>
                {ShadcnComponent ? (
                  <ShadcnComponent theme={theme} compact />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <CatalogShowcase frame={frame} theme={theme} />

      {SFX_DEFINITIONS.map((sound, index) => (
        <Sequence
          key={sound.id}
          from={index * SFX_SEGMENT_FRAMES}
          durationInFrames={sound.playback.trimFrames}
        >
          <Audio
            src={staticFile(sound.file)}
            volume={sound.playback.volume}
            playbackRate={sound.playback.playbackRate}
          />
        </Sequence>
      ))}

      {result.overlays.map((overlay) => (
        <div key={overlay.id} style={overlay.style}>
          {overlay.text}
        </div>
      ))}
    </AbsoluteFill>
  );
};
