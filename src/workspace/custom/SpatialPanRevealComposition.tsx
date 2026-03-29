import type { CSSProperties } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EFFECT_TOTAL_FRAMES, getEffectAtFrame, runEffect } from '../effects';
import {
  SHADCN_COMPONENT_CATALOG,
  UI_THEMES,
  getShadcnComponentByLabel,
} from '../ui-kit';

type CameraKeyframe = {
  frame: number;
  x: number;
  y: number;
  zoom: number;
  reveal?: string;
};

type CameraSample = {
  x: number;
  y: number;
  zoom: number;
  segmentIndex: number;
  segmentProgress: number;
  reveal?: string;
};

type SceneModule = {
  id: string;
  label: string;
  start: number;
  end: number;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  subtitle: string;
  description: string;
  gradient: string;
  tags: string[];
  componentLabel: string;
  metrics?: Array<{ label: string; value: string }>;
};

const CANVAS_WIDTH = 6400;
const CANVAS_HEIGHT = 3600;
const SCENE_DURATION = 150;

const SCENES: SceneModule[] = [
  {
    id: 'scene-01',
    label: 'Orientation',
    start: 0,
    end: 149,
    x: 120,
    y: 120,
    width: 1220,
    height: 760,
    title: 'Fast In. Smooth Through.',
    subtitle: 'No hard-cut reset cost',
    description:
      'Viewer orientation stays intact while the camera drives story progression through one shared canvas.',
    gradient: 'linear-gradient(160deg, rgba(36,101,182,0.66), rgba(13,31,58,0.84))',
    tags: ['Infinite Canvas', 'Continuity', 'Camera-Driven Narrative'],
    componentLabel: 'Card',
  },
  {
    id: 'scene-02',
    label: 'Problem',
    start: 150,
    end: 299,
    x: 1550,
    y: 100,
    width: 1220,
    height: 780,
    title: 'Context Switches Kill Retention',
    subtitle: 'Movement should reveal, not reset',
    description:
      'Premium editing uses momentum. We replace cut-pose-cut behavior with ongoing directional flow and controlled ease.',
    gradient: 'linear-gradient(160deg, rgba(157,67,63,0.62), rgba(43,17,26,0.86))',
    tags: ['Low Cognitive Load', 'Flow Preservation', 'Swipe Language'],
    componentLabel: 'Tabs',
  },
  {
    id: 'scene-03',
    label: 'Workflow',
    start: 300,
    end: 449,
    x: 3060,
    y: 860,
    width: 1320,
    height: 960,
    title: 'Scene Modules + Motion Graph',
    subtitle: 'Built scene-by-scene with reusable systems',
    description:
      'Each module has independent content, local animation, UI preview, and audio cues while sharing one global camera timeline.',
    gradient: 'linear-gradient(155deg, rgba(39,142,120,0.64), rgba(18,42,35,0.88))',
    tags: ['Reusable Scenes', 'Layered Composition', 'Tooling + Libraries'],
    componentLabel: 'Feature Grid',
  },
  {
    id: 'scene-04',
    label: 'Capabilities',
    start: 450,
    end: 599,
    x: 3940,
    y: 1840,
    width: 1540,
    height: 980,
    title: 'Sandbox Stack At Full Capacity',
    subtitle: 'Remotion + Effects + UI Kit + SFX pipeline',
    description:
      'Motion system, visual effects, component previews, and multi-track sound design run together inside one high-end template.',
    gradient: 'linear-gradient(155deg, rgba(51,94,184,0.58), rgba(20,32,70,0.9))',
    tags: ['Remotion', 'Effects Engine', 'Shadcn UI', 'Audio Layering'],
    componentLabel: 'Pricing Card',
  },
  {
    id: 'scene-05',
    label: 'Metrics',
    start: 600,
    end: 749,
    x: 860,
    y: 1940,
    width: 1540,
    height: 1040,
    title: 'Performance View',
    subtitle: 'Fast motion with smooth ease profile',
    description:
      'Camera velocity remains active every second, while local cards breathe subtly so the video feels alive, not mechanical.',
    gradient: 'linear-gradient(155deg, rgba(65,72,170,0.62), rgba(22,24,60,0.9))',
    tags: ['Velocity Control', 'Motion Blur', 'Continuous Flow'],
    componentLabel: 'Chart',
    metrics: [
      { label: 'Watch-through', value: '+27%' },
      { label: 'Retention at 15s', value: '68%' },
      { label: 'Swipe Intent', value: '2.3x' },
    ],
  },
  {
    id: 'scene-06',
    label: 'Finale',
    start: 750,
    end: 899,
    x: 3300,
    y: 260,
    width: 2260,
    height: 900,
    title: 'Showcase-Grade Spatial Editing',
    subtitle: 'Fast, smooth, cinematic, modular',
    description:
      'One camera, multiple layers, scene orchestration, and curated audio design. This is a production-ready storytelling template.',
    gradient: 'linear-gradient(145deg, rgba(182,136,41,0.66), rgba(59,39,10,0.92))',
    tags: ['Premium Motion', 'Scene System', 'Cinematic Output'],
    componentLabel: 'Button',
  },
];

const CAMERA_PATH: CameraKeyframe[] = [
  { frame: 0, x: 430, y: 360, zoom: 1.02, reveal: 'Establish one coherent canvas' },
  { frame: 30, x: 690, y: 340, zoom: 1.028 },
  { frame: 60, x: 990, y: 330, zoom: 1.036 },
  { frame: 90, x: 1320, y: 350, zoom: 1.045 },
  { frame: 120, x: 1680, y: 360, zoom: 1.053 },
  { frame: 150, x: 2050, y: 380, zoom: 1.061, reveal: 'Push right into friction layer' },
  { frame: 180, x: 2380, y: 480, zoom: 1.064 },
  { frame: 210, x: 2720, y: 620, zoom: 1.06 },
  { frame: 240, x: 3050, y: 840, zoom: 1.054 },
  { frame: 270, x: 3360, y: 1060, zoom: 1.05 },
  { frame: 300, x: 3680, y: 1300, zoom: 1.046, reveal: 'Dive to modular workflow systems' },
  { frame: 330, x: 3960, y: 1540, zoom: 1.048 },
  { frame: 360, x: 4220, y: 1780, zoom: 1.052 },
  { frame: 390, x: 4460, y: 2020, zoom: 1.058 },
  { frame: 420, x: 4700, y: 2210, zoom: 1.065 },
  { frame: 450, x: 4580, y: 2390, zoom: 1.073, reveal: 'Arc across capability showcase' },
  { frame: 480, x: 4150, y: 2480, zoom: 1.078 },
  { frame: 510, x: 3640, y: 2500, zoom: 1.084 },
  { frame: 540, x: 3050, y: 2430, zoom: 1.09 },
  { frame: 570, x: 2420, y: 2330, zoom: 1.095 },
  { frame: 600, x: 1780, y: 2230, zoom: 1.1, reveal: 'Sweep left to performance metrics' },
  { frame: 630, x: 1480, y: 2110, zoom: 1.103 },
  { frame: 660, x: 1700, y: 1900, zoom: 1.098 },
  { frame: 690, x: 2120, y: 1660, zoom: 1.095 },
  { frame: 720, x: 2600, y: 1410, zoom: 1.1 },
  { frame: 750, x: 3110, y: 1140, zoom: 1.108, reveal: 'Lift to final CTA with momentum' },
  { frame: 780, x: 3560, y: 930, zoom: 1.114 },
  { frame: 810, x: 3930, y: 760, zoom: 1.12 },
  { frame: 840, x: 4250, y: 660, zoom: 1.124 },
  { frame: 870, x: 4540, y: 620, zoom: 1.127 },
  { frame: 900, x: 4820, y: 620, zoom: 1.13 },
];

const BASE_CARD_STYLE: CSSProperties = {
  position: 'absolute',
  borderRadius: 28,
  border: '1px solid rgba(255, 255, 255, 0.24)',
  boxShadow: '0 22px 86px rgba(0, 0, 0, 0.46)',
  backdropFilter: 'blur(8px)',
  color: '#f4f6fb',
  padding: 38,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
};

const clamp = (value: number, min: number, max: number): number => {
  return Math.min(max, Math.max(min, value));
};

const catmullRom = (p0: number, p1: number, p2: number, p3: number, t: number): number => {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    2 * p1 +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
};

const getSceneProgress = (frame: number, scene: SceneModule): number => {
  return clamp((frame - scene.start) / Math.max(1, scene.end - scene.start), 0, 1);
};

const revealForSegment = (segmentIndex: number): string | undefined => {
  for (let i = segmentIndex + 1; i < CAMERA_PATH.length; i += 1) {
    if (CAMERA_PATH[i].reveal) {
      return CAMERA_PATH[i].reveal;
    }
  }
  return undefined;
};

const sampleCameraAt = (frame: number): CameraSample => {
  const first = CAMERA_PATH[0];
  const last = CAMERA_PATH[CAMERA_PATH.length - 1];

  if (frame <= first.frame) {
    return {
      x: first.x,
      y: first.y,
      zoom: first.zoom,
      segmentIndex: 0,
      segmentProgress: 0,
      reveal: first.reveal,
    };
  }

  if (frame >= last.frame) {
    return {
      x: last.x,
      y: last.y,
      zoom: last.zoom,
      segmentIndex: CAMERA_PATH.length - 2,
      segmentProgress: 1,
      reveal: last.reveal,
    };
  }

  for (let i = 0; i < CAMERA_PATH.length - 1; i += 1) {
    const start = CAMERA_PATH[i];
    const end = CAMERA_PATH[i + 1];

    if (frame >= start.frame && frame <= end.frame) {
      const p0 = CAMERA_PATH[Math.max(0, i - 1)];
      const p1 = start;
      const p2 = end;
      const p3 = CAMERA_PATH[Math.min(CAMERA_PATH.length - 1, i + 2)];

      const t = (frame - start.frame) / Math.max(1, end.frame - start.frame);

      return {
        x: clamp(catmullRom(p0.x, p1.x, p2.x, p3.x, t), 0, CANVAS_WIDTH),
        y: clamp(catmullRom(p0.y, p1.y, p2.y, p3.y, t), 0, CANVAS_HEIGHT),
        zoom: clamp(catmullRom(p0.zoom, p1.zoom, p2.zoom, p3.zoom, t), 0.9, 1.25),
        segmentIndex: i,
        segmentProgress: t,
        reveal: revealForSegment(i),
      };
    }
  }

  return {
    x: last.x,
    y: last.y,
    zoom: last.zoom,
    segmentIndex: CAMERA_PATH.length - 2,
    segmentProgress: 1,
    reveal: last.reveal,
  };
};

const getSceneFocus = (cameraX: number, cameraY: number, scene: SceneModule): number => {
  const centerX = scene.x + scene.width / 2;
  const centerY = scene.y + scene.height / 2;
  const distance = Math.hypot(cameraX - centerX, cameraY - centerY);

  return interpolate(distance, [0, 1300, 2800], [1, 0.82, 0.54], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

const buildSceneCardStyle = (
  scene: SceneModule,
  focus: number,
  sceneProgress: number,
  frame: number,
  accent: string,
  isActive: boolean,
  phase: number
): CSSProperties => {
  const floatX = Math.sin((frame + phase) / 46) * 6;
  const floatY = Math.cos((frame + phase) / 34) * 5;
  const enterLift = (1 - sceneProgress) * 36;
  const focusScale = 0.93 + focus * 0.07;

  return {
    ...BASE_CARD_STYLE,
    left: scene.x,
    top: scene.y,
    width: scene.width,
    height: scene.height,
    background: scene.gradient,
    borderColor: isActive ? `${accent}cc` : 'rgba(255,255,255,0.24)',
    opacity: 0.42 + focus * 0.52 + (isActive ? 0.08 : 0),
    transform: `translate(${floatX.toFixed(2)}px, ${(floatY + (1 - focus) * 18 + enterLift).toFixed(
      2
    )}px) scale(${focusScale.toFixed(4)})`,
  };
};

const buildConnectorStyle = (
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  frame: number,
  index: number
): CSSProperties => {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const length = Math.hypot(dx, dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const pulse = 0.24 + ((Math.sin(frame / 18 + index * 1.7) + 1) / 2) * 0.38;

  return {
    position: 'absolute',
    left: fromX,
    top: fromY,
    width: length,
    height: 2,
    borderRadius: 999,
    transformOrigin: '0 50%',
    transform: `rotate(${angle.toFixed(2)}deg)`,
    background: `linear-gradient(90deg, rgba(120,206,255,${pulse.toFixed(3)}), rgba(120,206,255,0.04))`,
  };
};

const buildMiniLineStyle = (
  fromX: number,
  fromY: number,
  toX: number,
  toY: number
): CSSProperties => {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const length = Math.hypot(dx, dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

  return {
    position: 'absolute',
    left: fromX,
    top: fromY,
    width: length,
    height: 1,
    borderRadius: 999,
    background: 'rgba(138, 210, 255, 0.55)',
    transformOrigin: '0 50%',
    transform: `rotate(${angle}deg)`,
  };
};

export const MyComposition = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames, fps } = useVideoConfig();

  const currentSceneIndex = clamp(Math.floor(frame / SCENE_DURATION), 0, SCENES.length - 1);
  const activeScene = SCENES[currentSceneIndex];

  const camera = sampleCameraAt(frame);
  const cameraPrev = sampleCameraAt(Math.max(0, frame - 1));
  const cameraNext = sampleCameraAt(Math.min(durationInFrames - 1, frame + 1));

  const velocityX = (cameraNext.x - cameraPrev.x) / 2;
  const velocityY = (cameraNext.y - cameraPrev.y) / 2;
  const cameraSpeed = Math.hypot(velocityX, velocityY);

  const motionIntensity = interpolate(cameraSpeed, [0, 12, 34], [0, 0.5, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const effectFrame = (frame * 3) % EFFECT_TOTAL_FRAMES;
  const activeEffect = getEffectAtFrame(effectFrame);
  const effectResult = runEffect(effectFrame, {
    frame: effectFrame,
    fps,
    width,
    height,
  });

  const driftX = Math.sin(frame / (fps * 1.65)) * 3.2;
  const driftY = Math.cos(frame / (fps * 2.25)) * 2.6;
  const breathe = 1 + Math.sin(frame / (fps * 2.8)) * 0.002;
  const viewportZoom = camera.zoom * breathe;

  const cameraTilt = clamp(velocityX * 0.0015, -0.95, 0.95);
  const translateX = width / 2 - camera.x * viewportZoom;
  const translateY = height / 2 - camera.y * viewportZoom;

  const blurOffsetX = velocityX * 0.46;
  const blurOffsetY = velocityY * 0.46;

  const sceneFocuses = SCENES.map((scene) => getSceneFocus(camera.x, camera.y, scene));

  const activeFocus = sceneFocuses.reduce(
    (best, value, idx) => (value > best.value ? { idx, value } : best),
    { idx: 0, value: sceneFocuses[0] ?? 0 }
  );

  const cueOpacity = camera.reveal
    ? interpolate(camera.segmentProgress, [0.04, 0.2, 0.78, 0.96], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const cueLift = interpolate(camera.segmentProgress, [0, 1], [8, -8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const progressPercent = Math.round((frame / Math.max(1, durationInFrames - 1)) * 100);

  const mapWidth = 280;
  const mapHeight = 158;
  const mapScaleX = mapWidth / CANVAS_WIDTH;
  const mapScaleY = mapHeight / CANVAS_HEIGHT;

  const viewWidth = width / viewportZoom;
  const viewHeight = height / viewportZoom;

  const miniViewLeft = clamp((camera.x - viewWidth / 2) * mapScaleX, 0, mapWidth - viewWidth * mapScaleX);
  const miniViewTop = clamp((camera.y - viewHeight / 2) * mapScaleY, 0, mapHeight - viewHeight * mapScaleY);

  const sceneContent = (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          border: '2px solid rgba(255,255,255,0.12)',
          borderRadius: 42,
          background:
            'radial-gradient(circle at 12% 10%, rgba(67,130,201,0.24), transparent 54%), radial-gradient(circle at 83% 78%, rgba(23,180,138,0.18), transparent 52%), radial-gradient(circle at 40% 54%, rgba(196,128,242,0.08), transparent 55%)',
        }}
      />

      {Array.from({ length: 8 }).map((_, idx) => {
        const stripeLeft = -360 + idx * 860 + Math.sin(frame / 30 + idx) * 50;
        const stripeTop = 300 + (idx % 4) * 760 + Math.cos(frame / 44 + idx * 0.3) * 26;
        const stripeAngle = (idx % 2 === 0 ? 14 : -18) + Math.sin(frame / 80 + idx) * 4;
        return (
          <div
            key={`stripe-${idx}`}
            style={{
              position: 'absolute',
              left: stripeLeft,
              top: stripeTop,
              width: 680,
              height: 2,
              borderRadius: 999,
              transformOrigin: '0 50%',
              transform: `rotate(${stripeAngle.toFixed(2)}deg)`,
              background:
                'linear-gradient(90deg, rgba(140,210,255,0), rgba(140,210,255,0.32), rgba(140,210,255,0))',
            }}
          />
        );
      })}

      {SCENES.slice(0, -1).map((scene, idx) => {
        const next = SCENES[idx + 1];
        const fromX = scene.x + scene.width / 2;
        const fromY = scene.y + scene.height / 2;
        const toX = next.x + next.width / 2;
        const toY = next.y + next.height / 2;

        return (
          <div
            key={`connector-${scene.id}-${next.id}`}
            style={buildConnectorStyle(fromX, fromY, toX, toY, frame, idx)}
          />
        );
      })}

      {SCENES.map((scene, idx) => {
        const focus = sceneFocuses[idx] ?? 0.5;
        const progress = getSceneProgress(frame, scene);
        const isActive = frame >= scene.start && frame <= scene.end;
        const sceneTheme = UI_THEMES[(idx * 3 + Math.floor(frame / 72)) % UI_THEMES.length];

        const componentLabel =
          scene.componentLabel ||
          SHADCN_COMPONENT_CATALOG[(frame + idx * 13) % SHADCN_COMPONENT_CATALOG.length]?.label ||
            'Card';

        const DynamicComponent = getShadcnComponentByLabel(componentLabel);

        return (
          <div
            key={scene.id}
            style={buildSceneCardStyle(
              scene,
              focus,
              progress,
              frame,
              effectResult.accent,
              isActive,
              idx * 21
            )}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 17, letterSpacing: 1.7, textTransform: 'uppercase', opacity: 0.82 }}>
                  {scene.label}
                </div>
                <div style={{ fontSize: 13, opacity: 0.72 }}>
                  {String(scene.start).padStart(3, '0')}f - {String(scene.end).padStart(3, '0')}f
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  width: `${Math.round(progress * 100)}%`,
                  height: 4,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.72)',
                  boxShadow: '0 0 14px rgba(255,255,255,0.35)',
                  maxWidth: '100%',
                  minWidth: 8,
                }}
              />

              <div
                style={{
                  marginTop: 20,
                  fontSize: scene.id === 'scene-06' ? 70 : 54,
                  lineHeight: 0.98,
                  fontWeight: 820,
                  fontFamily: '"Space Grotesk", "DM Sans", sans-serif',
                }}
              >
                {scene.title}
              </div>

              <div style={{ marginTop: 16, fontSize: 24, opacity: 0.9 }}>{scene.subtitle}</div>

              <div style={{ marginTop: 16, fontSize: 21, lineHeight: 1.36, opacity: 0.88 }}>
                {scene.description}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {scene.tags.map((tag) => (
                  <div
                    key={`${scene.id}-${tag}`}
                    style={{
                      border: '1px solid rgba(255,255,255,0.34)',
                      borderRadius: 999,
                      padding: '6px 12px',
                      fontSize: 14,
                      opacity: 0.86,
                    }}
                  >
                    {tag}
                  </div>
                ))}
              </div>

              {scene.metrics ? (
                <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
                  {scene.metrics.map((metric) => (
                    <div
                      key={`${scene.id}-${metric.label}`}
                      style={{
                        flex: 1,
                        borderRadius: 14,
                        border: '1px solid rgba(255,255,255,0.28)',
                        background: 'rgba(8, 15, 38, 0.36)',
                        padding: 12,
                      }}
                    >
                      <div style={{ fontSize: 13, opacity: 0.84 }}>{metric.label}</div>
                      <div style={{ marginTop: 4, fontSize: 34, fontWeight: 800 }}>{metric.value}</div>
                    </div>
                  ))}
                </div>
              ) : null}

              <div
                style={{
                  marginTop: 16,
                  borderRadius: 14,
                  border: '1px solid rgba(255,255,255,0.26)',
                  padding: 10,
                  background: 'rgba(7,13,24,0.42)',
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    letterSpacing: 1.1,
                    textTransform: 'uppercase',
                    opacity: 0.72,
                    marginBottom: 8,
                  }}
                >
                  UI Kit Preview: {componentLabel}
                </div>
                <div style={{ minHeight: 56 }}>
                  {DynamicComponent ? <DynamicComponent theme={sceneTheme} compact /> : null}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );

  const sceneTickFrames = Array.from({ length: Math.floor(durationInFrames / fps) }, (_, i) => i * fps + Math.floor(fps * 0.4));

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 16% 18%, #2f5f8f 0%, #13253a 44%, #090f17 100%)',
        color: '#f4f6fb',
        fontFamily: '"DM Sans", "Inter", sans-serif',
      }}
    >
      <AbsoluteFill
        style={{
          opacity: 0.16,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.23) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.23) 1px, transparent 1px)',
          backgroundSize: '68px 68px',
          transform: `translate(${driftX}px, ${driftY}px)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
          transformOrigin: '0 0',
          transform: `translate(${translateX - blurOffsetX * 1.25}px, ${translateY - blurOffsetY * 1.25}px) scale(${viewportZoom}) rotate(${cameraTilt}deg)`,
          filter: `blur(${1.1 + motionIntensity * 1.28}px)`,
          opacity: motionIntensity * 0.14,
        }}
      >
        {sceneContent}
      </div>

      <div
        style={{
          position: 'absolute',
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
          transformOrigin: '0 0',
          transform: `translate(${translateX - blurOffsetX * 0.62}px, ${translateY - blurOffsetY * 0.62}px) scale(${viewportZoom}) rotate(${cameraTilt}deg)`,
          filter: `blur(${0.45 + motionIntensity * 0.56}px)`,
          opacity: motionIntensity * 0.24,
        }}
      >
        {sceneContent}
      </div>

      <div
        style={{
          position: 'absolute',
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
          transformOrigin: '0 0',
          transform: `translate(${translateX}px, ${translateY}px) scale(${viewportZoom}) rotate(${cameraTilt}deg)`,
          filter: `blur(${motionIntensity * 0.05}px)`,
          ...effectResult.sceneStyle,
        }}
      >
        {sceneContent}
      </div>

      {effectResult.overlays.slice(0, 4).map((overlay) => {
        const baseOpacity = typeof overlay.style.opacity === 'number' ? overlay.style.opacity : 1;
        return (
          <div
            key={`effect-overlay-${overlay.id}`}
            style={{
              ...overlay.style,
              opacity: baseOpacity * (0.12 + motionIntensity * 0.16),
            }}
          >
            {overlay.text}
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          top: 24,
          left: 24,
          borderRadius: 16,
          border: '1px solid rgba(255,255,255,0.26)',
          background: 'rgba(8, 14, 23, 0.62)',
          padding: 12,
          width: mapWidth + 24,
        }}
      >
        <div style={{ fontSize: 12, letterSpacing: 1.1, textTransform: 'uppercase', opacity: 0.8 }}>
          Camera Navigator
        </div>
        <div
          style={{
            marginTop: 8,
            position: 'relative',
            width: mapWidth,
            height: mapHeight,
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.24)',
            background:
              'linear-gradient(135deg, rgba(55, 86, 120, 0.35), rgba(18, 30, 44, 0.55))',
            overflow: 'hidden',
          }}
        >
          {SCENES.slice(0, -1).map((scene, idx) => {
            const next = SCENES[idx + 1];
            return (
              <div
                key={`mini-${scene.id}-${next.id}`}
                style={buildMiniLineStyle(
                  (scene.x + scene.width / 2) * mapScaleX,
                  (scene.y + scene.height / 2) * mapScaleY,
                  (next.x + next.width / 2) * mapScaleX,
                  (next.y + next.height / 2) * mapScaleY
                )}
              />
            );
          })}

          {SCENES.map((scene, idx) => (
            <div
              key={`dot-${scene.id}`}
              style={{
                position: 'absolute',
                left: (scene.x + scene.width / 2) * mapScaleX - 3,
                top: (scene.y + scene.height / 2) * mapScaleY - 3,
                width: 6,
                height: 6,
                borderRadius: 999,
                background:
                  idx === activeFocus.idx ? effectResult.accent : 'rgba(197, 234, 255, 0.95)',
              }}
            />
          ))}

          <div
            style={{
              position: 'absolute',
              left: miniViewLeft,
              top: miniViewTop,
              width: viewWidth * mapScaleX,
              height: viewHeight * mapScaleY,
              borderRadius: 6,
              border: '1px solid rgba(255, 255, 255, 0.82)',
              boxShadow: '0 0 0 1px rgba(0,0,0,0.35) inset',
            }}
          />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 24,
          right: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          borderRadius: 999,
          border: `1px solid ${effectResult.accent}66`,
          padding: '10px 16px',
          fontSize: 15,
          background: 'rgba(6,10,18,0.56)',
        }}
      >
        <span style={{ opacity: 0.86 }}>Scene: {activeScene.label}</span>
        <span style={{ opacity: 0.56 }}>|</span>
        <span style={{ opacity: 0.86 }}>Effect: {activeEffect.effect.name}</span>
        <span style={{ opacity: 0.56 }}>|</span>
        <span style={{ opacity: 0.92 }}>Timeline {progressPercent}%</span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          bottom: 20,
          display: 'grid',
          gridTemplateColumns: `repeat(${SCENES.length}, 1fr)`,
          gap: 8,
        }}
      >
        {SCENES.map((scene, idx) => {
          const progress = getSceneProgress(frame, scene);
          const isCurrent = idx === currentSceneIndex;
          return (
            <div
              key={`timeline-${scene.id}`}
              style={{
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.2)',
                padding: '8px 10px',
                background: isCurrent ? 'rgba(44, 92, 150, 0.52)' : 'rgba(10,20,34,0.42)',
              }}
            >
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.7, opacity: 0.76 }}>
                {scene.label}
              </div>
              <div
                style={{
                  marginTop: 6,
                  height: 3,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.2)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${Math.round(progress * 100)}%`,
                    background: isCurrent ? effectResult.accent : 'rgba(255,255,255,0.6)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 92,
          transform: `translateX(-50%) translateY(${cueLift}px)`,
          borderRadius: 999,
          border: '1px solid rgba(255,255,255,0.3)',
          background: 'rgba(10, 20, 34, 0.68)',
          padding: '12px 22px',
          fontSize: 21,
          opacity: cueOpacity,
        }}
      >
        {camera.reveal}
      </div>

      <Sequence from={0} durationInFrames={durationInFrames}>
        <Audio src={staticFile('sfx/generated/room-tone-light-ambience-143.mp3')} volume={0.16} />
      </Sequence>

      <Sequence from={0} durationInFrames={260}>
        <Audio src={staticFile('sfx/generated/tension-drone-short-57.mp3')} volume={0.12} />
      </Sequence>

      <Sequence from={420} durationInFrames={260}>
        <Audio src={staticFile('sfx/generated/white-noise-subtle-146.mp3')} volume={0.08} />
      </Sequence>

      {SCENES.slice(1).map((scene) => (
        <Sequence key={`whoosh-${scene.id}`} from={Math.max(0, scene.start - 10)} durationInFrames={44}>
          <Audio src={staticFile('sfx/generated/transition-whoosh-13.mp3')} volume={0.34} />
        </Sequence>
      ))}

      {SCENES.slice(1).map((scene) => (
        <Sequence key={`swipe-${scene.id}`} from={scene.start + 8} durationInFrames={24}>
          <Audio src={staticFile('sfx/generated/swipe-tick-48.mp3')} volume={0.24} />
        </Sequence>
      ))}

      {sceneTickFrames.map((startFrame) => (
        <Sequence key={`tick-${startFrame}`} from={startFrame} durationInFrames={12}>
          <Audio src={staticFile('sfx/generated/delay-tick-149.mp3')} volume={0.06} />
        </Sequence>
      ))}

      <Sequence from={738} durationInFrames={34}>
        <Audio src={staticFile('sfx/generated/riser-whoosh-6.mp3')} volume={0.25} />
      </Sequence>

      <Sequence from={836} durationInFrames={58}>
        <Audio src={staticFile('sfx/generated/reveal-sting-90.mp3')} volume={0.34} />
      </Sequence>

      <Sequence from={866} durationInFrames={62}>
        <Audio src={staticFile('sfx/generated/success-sting-91.mp3')} volume={0.26} />
      </Sequence>

      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          boxShadow: 'inset 0 0 220px rgba(0,0,0,0.52)',
        }}
      />
    </AbsoluteFill>
  );
};
