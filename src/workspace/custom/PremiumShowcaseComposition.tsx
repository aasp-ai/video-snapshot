import type { CSSProperties } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EFFECT_TOTAL_FRAMES, getEffectAtFrame, runEffect } from '../effects';
import { UI_THEMES, getShadcnComponentByLabel } from '../ui-kit';

type CameraPoint = {
  frame: number;
  x: number;
  y: number;
  zoom: number;
  reveal?: string;
};

type CameraState = {
  x: number;
  y: number;
  zoom: number;
  segmentProgress: number;
  reveal?: string;
};

type ShowcaseScene = {
  id: string;
  start: number;
  end: number;
  label: string;
  editingType: string;
  title: string;
  description: string;
  bullets: string[];
  componentLabel: string;
  x: number;
  y: number;
  width: number;
  height: number;
  gradient: string;
};

const CANVAS_WIDTH = 6200;
const CANVAS_HEIGHT = 3500;
const SCENE_LENGTH = 150;

const SCENES: ShowcaseScene[] = [
  {
    id: 's1',
    start: 0,
    end: 149,
    label: 'Intro',
    editingType: 'Kinetic Typography',
    title: 'We craft fast + smooth premium videos',
    description:
      'Every second carries movement. The camera glides continuously while type and UI layers animate with cinematic timing.',
    bullets: ['Brand-first typography', 'AA-level motion timing', 'Visual hierarchy clarity'],
    componentLabel: 'Card',
    x: 140,
    y: 120,
    width: 1220,
    height: 780,
    gradient: 'linear-gradient(155deg, rgba(42,121,255,0.78), rgba(44,84,202,0.82))',
  },
  {
    id: 's2',
    start: 150,
    end: 299,
    label: 'Type',
    editingType: 'Typography Transition System',
    title: 'Smart text reveals with speed ramping',
    description:
      'Words do not just appear; they transition through directional wipes, split reveals, and responsive spacing changes.',
    bullets: ['Directional reveal', 'Elastic easing curves', 'Contrast-safe color accents'],
    componentLabel: 'Tabs',
    x: 1620,
    y: 110,
    width: 1260,
    height: 800,
    gradient: 'linear-gradient(155deg, rgba(255,107,74,0.78), rgba(219,64,113,0.84))',
  },
  {
    id: 's3',
    start: 300,
    end: 449,
    label: 'Motion',
    editingType: 'Parallax + Spatial Reveal',
    title: 'Infinite-canvas editing with camera choreography',
    description:
      'Instead of hard cuts, we run layered parallax and move viewport focus to preserve context and boost retention.',
    bullets: ['No reset cuts', 'Spatial memory continuity', 'Smooth cinematic navigation'],
    componentLabel: 'Feature Grid',
    x: 3080,
    y: 820,
    width: 1320,
    height: 940,
    gradient: 'linear-gradient(150deg, rgba(37,205,173,0.76), rgba(20,128,140,0.86))',
  },
  {
    id: 's4',
    start: 450,
    end: 599,
    label: 'Effects',
    editingType: 'After-Effects style polish',
    title: 'Whips, glow trails, blur, and impact accents',
    description:
      'We combine effect layers, velocity-based motion blur, and timing-sensitive transitions for premium finish quality.',
    bullets: ['Velocity blur stacks', 'Accent overlays', 'Transition-safe compositing'],
    componentLabel: 'Chart',
    x: 4200,
    y: 1620,
    width: 1500,
    height: 960,
    gradient: 'linear-gradient(150deg, rgba(255,188,66,0.78), rgba(237,124,42,0.86))',
  },
  {
    id: 's5',
    start: 600,
    end: 749,
    label: 'UX',
    editingType: 'Premium UI/UX Theme Language',
    title: 'Bright, modern, high-conversion visual style',
    description:
      'Color systems, component previews, and interaction rhythm are tuned to feel product-grade, not template-grade.',
    bullets: ['Premium color strategy', 'UI kit modular blocks', 'Consistent design grammar'],
    componentLabel: 'Pricing Card',
    x: 980,
    y: 1920,
    width: 1580,
    height: 1050,
    gradient: 'linear-gradient(150deg, rgba(115,87,255,0.8), rgba(77,46,197,0.88))',
  },
  {
    id: 's6',
    start: 750,
    end: 899,
    label: 'Finale',
    editingType: 'Showcase-ready output',
    title: 'Built to post as a real capability reel',
    description:
      'Full-stack video pipeline: typography, transitions, effects, camera language, UI previews, and synchronized audio.',
    bullets: ['30s social-ready reel', 'Sound design + music bed', 'High-end production motion'],
    componentLabel: 'Button',
    x: 3300,
    y: 260,
    width: 2140,
    height: 900,
    gradient: 'linear-gradient(148deg, rgba(42,201,255,0.78), rgba(31,129,217,0.88))',
  },
];

const CAMERA_PATH: CameraPoint[] = [
  { frame: 0, x: 420, y: 360, zoom: 1.02, reveal: 'Start with kinetic type framing' },
  { frame: 30, x: 700, y: 350, zoom: 1.03 },
  { frame: 60, x: 1000, y: 360, zoom: 1.04 },
  { frame: 90, x: 1300, y: 370, zoom: 1.05 },
  { frame: 120, x: 1650, y: 370, zoom: 1.058 },
  { frame: 150, x: 2000, y: 390, zoom: 1.065, reveal: 'Reveal typography transition system' },
  { frame: 180, x: 2360, y: 500, zoom: 1.062 },
  { frame: 210, x: 2700, y: 650, zoom: 1.056 },
  { frame: 240, x: 3020, y: 840, zoom: 1.052 },
  { frame: 270, x: 3340, y: 1060, zoom: 1.048 },
  { frame: 300, x: 3670, y: 1280, zoom: 1.044, reveal: 'Flow into spatial reveal sequence' },
  { frame: 330, x: 4000, y: 1510, zoom: 1.05 },
  { frame: 360, x: 4320, y: 1740, zoom: 1.058 },
  { frame: 390, x: 4600, y: 1970, zoom: 1.068 },
  { frame: 420, x: 4780, y: 2160, zoom: 1.076 },
  { frame: 450, x: 4640, y: 2310, zoom: 1.085, reveal: 'Layer in effects and transition polish' },
  { frame: 480, x: 4200, y: 2400, zoom: 1.092 },
  { frame: 510, x: 3620, y: 2440, zoom: 1.098 },
  { frame: 540, x: 2980, y: 2400, zoom: 1.104 },
  { frame: 570, x: 2300, y: 2330, zoom: 1.11 },
  { frame: 600, x: 1700, y: 2220, zoom: 1.115, reveal: 'Shift to premium UX scene' },
  { frame: 630, x: 1500, y: 2080, zoom: 1.11 },
  { frame: 660, x: 1820, y: 1880, zoom: 1.105 },
  { frame: 690, x: 2280, y: 1620, zoom: 1.108 },
  { frame: 720, x: 2760, y: 1360, zoom: 1.114 },
  { frame: 750, x: 3210, y: 1120, zoom: 1.12, reveal: 'Land the final showcase statement' },
  { frame: 780, x: 3620, y: 900, zoom: 1.124 },
  { frame: 810, x: 3990, y: 760, zoom: 1.128 },
  { frame: 840, x: 4310, y: 670, zoom: 1.13 },
  { frame: 870, x: 4600, y: 640, zoom: 1.132 },
  { frame: 900, x: 4860, y: 630, zoom: 1.134 },
];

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

const sampleCameraAt = (frame: number): CameraState => {
  const first = CAMERA_PATH[0];
  const last = CAMERA_PATH[CAMERA_PATH.length - 1];

  if (frame <= first.frame) {
    return { x: first.x, y: first.y, zoom: first.zoom, segmentProgress: 0, reveal: first.reveal };
  }

  if (frame >= last.frame) {
    return { x: last.x, y: last.y, zoom: last.zoom, segmentProgress: 1, reveal: last.reveal };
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
        segmentProgress: t,
        reveal: end.reveal,
      };
    }
  }

  return { x: last.x, y: last.y, zoom: last.zoom, segmentProgress: 1, reveal: last.reveal };
};

const getSceneProgress = (frame: number, scene: ShowcaseScene): number => {
  return clamp((frame - scene.start) / Math.max(1, scene.end - scene.start), 0, 1);
};

const getSceneFocus = (cameraX: number, cameraY: number, scene: ShowcaseScene): number => {
  const centerX = scene.x + scene.width / 2;
  const centerY = scene.y + scene.height / 2;
  const distance = Math.hypot(cameraX - centerX, cameraY - centerY);

  return interpolate(distance, [0, 1200, 2800], [1, 0.82, 0.55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

const lineStyle = (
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
  const pulse = 0.22 + ((Math.sin(frame / 18 + index * 1.2) + 1) / 2) * 0.35;

  return {
    position: 'absolute',
    left: fromX,
    top: fromY,
    width: length,
    height: 2,
    borderRadius: 999,
    transformOrigin: '0 50%',
    transform: `rotate(${angle.toFixed(2)}deg)`,
    background: `linear-gradient(90deg, rgba(255,255,255,${pulse.toFixed(3)}), rgba(255,255,255,0.03))`,
  };
};

export const MyComposition = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  const camera = sampleCameraAt(frame);
  const prevCamera = sampleCameraAt(Math.max(0, frame - 1));
  const nextCamera = sampleCameraAt(Math.min(durationInFrames - 1, frame + 1));

  const velocityX = (nextCamera.x - prevCamera.x) / 2;
  const velocityY = (nextCamera.y - prevCamera.y) / 2;
  const cameraSpeed = Math.hypot(velocityX, velocityY);

  const motionIntensity = interpolate(cameraSpeed, [0, 10, 30], [0, 0.55, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const driftX = Math.sin(frame / (fps * 1.8)) * 3;
  const driftY = Math.cos(frame / (fps * 2.1)) * 2.4;
  const breathe = 1 + Math.sin(frame / (fps * 2.8)) * 0.0022;

  const viewportZoom = camera.zoom * breathe;
  const translateX = width / 2 - camera.x * viewportZoom;
  const translateY = height / 2 - camera.y * viewportZoom;
  const tilt = clamp(velocityX * 0.0015, -0.95, 0.95);

  const blurOffsetX = velocityX * 0.44;
  const blurOffsetY = velocityY * 0.44;

  const activeSceneIndex = clamp(Math.floor(frame / SCENE_LENGTH), 0, SCENES.length - 1);
  const activeScene = SCENES[activeSceneIndex];

  const effectFrame = (frame * 4) % EFFECT_TOTAL_FRAMES;
  const effectState = getEffectAtFrame(effectFrame);
  const effectResult = runEffect(effectFrame, {
    frame: effectFrame,
    fps,
    width,
    height,
  });

  const sceneFocus = SCENES.map((scene) => getSceneFocus(camera.x, camera.y, scene));
  const activeFocusIndex = sceneFocus.reduce(
    (best, value, idx) => (value > best.value ? { idx, value } : best),
    { idx: 0, value: sceneFocus[0] ?? 0 }
  ).idx;

  const cueOpacity = camera.reveal
    ? interpolate(camera.segmentProgress, [0.05, 0.2, 0.8, 0.96], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const mapWidth = 270;
  const mapHeight = 154;
  const mapScaleX = mapWidth / CANVAS_WIDTH;
  const mapScaleY = mapHeight / CANVAS_HEIGHT;
  const viewWidth = width / viewportZoom;
  const viewHeight = height / viewportZoom;

  const miniViewLeft = clamp((camera.x - viewWidth / 2) * mapScaleX, 0, mapWidth - viewWidth * mapScaleX);
  const miniViewTop = clamp((camera.y - viewHeight / 2) * mapScaleY, 0, mapHeight - viewHeight * mapScaleY);

  const sceneSurface = (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 46,
          border: '2px solid rgba(255,255,255,0.13)',
          background:
            'radial-gradient(circle at 12% 8%, rgba(98,173,255,0.24), transparent 46%), radial-gradient(circle at 82% 78%, rgba(255,181,102,0.18), transparent 46%), radial-gradient(circle at 38% 48%, rgba(150,110,255,0.12), transparent 56%)',
        }}
      />

      {Array.from({ length: 9 }).map((_, idx) => {
        const left = -420 + idx * 780 + Math.sin(frame / 36 + idx) * 40;
        const top = 240 + (idx % 4) * 760 + Math.cos(frame / 52 + idx * 0.4) * 34;
        const angle = (idx % 2 === 0 ? 12 : -16) + Math.sin(frame / 84 + idx) * 3;
        return (
          <div
            key={`sweep-${idx}`}
            style={{
              position: 'absolute',
              left,
              top,
              width: 740,
              height: 2,
              borderRadius: 999,
              transformOrigin: '0 50%',
              transform: `rotate(${angle.toFixed(2)}deg)`,
              background:
                'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.36), rgba(255,255,255,0))',
            }}
          />
        );
      })}

      {SCENES.slice(0, -1).map((scene, idx) => {
        const next = SCENES[idx + 1];
        return (
          <div
            key={`flow-${scene.id}-${next.id}`}
            style={lineStyle(
              scene.x + scene.width / 2,
              scene.y + scene.height / 2,
              next.x + next.width / 2,
              next.y + next.height / 2,
              frame,
              idx
            )}
          />
        );
      })}

      {SCENES.map((scene, idx) => {
        const focus = sceneFocus[idx] ?? 0.5;
        const sceneProgress = getSceneProgress(frame, scene);
        const localEnter = spring({
          frame: Math.max(0, frame - scene.start),
          fps,
          config: { damping: 16, stiffness: 170, mass: 0.6 },
        });

        const isActive = frame >= scene.start && frame <= scene.end;
        const floatX = Math.sin((frame + idx * 20) / 42) * 5;
        const floatY = Math.cos((frame + idx * 17) / 34) * 4;
        const rise = (1 - sceneProgress) * 26;

        const theme = UI_THEMES[(idx * 3 + Math.floor(frame / 70)) % UI_THEMES.length];
        const Dynamic = getShadcnComponentByLabel(scene.componentLabel);

        return (
          <div
            key={scene.id}
            style={{
              position: 'absolute',
              left: scene.x,
              top: scene.y,
              width: scene.width,
              height: scene.height,
              borderRadius: 30,
              border: `1px solid ${isActive ? `${effectResult.accent}c8` : 'rgba(255,255,255,0.24)'}`,
              boxShadow: '0 24px 90px rgba(0,0,0,0.38)',
              backdropFilter: 'blur(8px)',
              padding: 36,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              background: scene.gradient,
              opacity: 0.42 + focus * 0.52,
              transform: `translate(${floatX.toFixed(2)}px, ${(floatY + (1 - focus) * 16 + rise).toFixed(
                2
              )}px) scale(${(0.92 + focus * 0.08 + localEnter * 0.03).toFixed(4)})`,
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 16, letterSpacing: 1.6, textTransform: 'uppercase', opacity: 0.82 }}>
                  {scene.label}
                </div>
                <div style={{ fontSize: 13, opacity: 0.72 }}>
                  {scene.start}f - {scene.end}f
                </div>
              </div>

              <div
                style={{
                  marginTop: 10,
                  height: 4,
                  width: `${Math.round(sceneProgress * 100)}%`,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.75)',
                  minWidth: 8,
                }}
              />

              <div
                style={{
                  marginTop: 16,
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: 0.3,
                  opacity: 0.92,
                }}
              >
                {scene.editingType}
              </div>

              <div
                style={{
                  marginTop: 10,
                  fontSize: scene.id === 's6' ? 72 : 52,
                  lineHeight: 0.96,
                  fontWeight: 830,
                  fontFamily: '"Space Grotesk", "DM Sans", sans-serif',
                }}
              >
                {scene.title}
              </div>

              <div style={{ marginTop: 14, fontSize: 21, lineHeight: 1.34, opacity: 0.9 }}>
                {scene.description}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {scene.bullets.map((item) => (
                  <div
                    key={`${scene.id}-${item}`}
                    style={{
                      border: '1px solid rgba(255,255,255,0.34)',
                      borderRadius: 999,
                      padding: '6px 11px',
                      fontSize: 14,
                      opacity: 0.88,
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 14,
                  borderRadius: 14,
                  border: '1px solid rgba(255,255,255,0.28)',
                  background: 'rgba(8,16,30,0.42)',
                  padding: 10,
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    opacity: 0.74,
                    marginBottom: 7,
                  }}
                >
                  Live UI Module: {scene.componentLabel}
                </div>
                <div style={{ minHeight: 56 }}>{Dynamic ? <Dynamic theme={theme} compact /> : null}</div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );

  const typographyRibbonWords = [
    'KINETIC TYPE',
    'SPATIAL EDITING',
    'MOTION BLUR',
    'PREMIUM UX',
    'SOUND DESIGN',
    'SHOWCASE REEL',
  ];

  const tickFrames = Array.from({ length: Math.floor(durationInFrames / (fps * 2)) }, (_, i) => i * fps * 2 + Math.floor(fps * 0.55));

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 20% 16%, #77b8ff 0%, #2e67c6 36%, #1a2e65 64%, #0d1535 100%)',
        color: '#f8fbff',
        fontFamily: '"DM Sans", "Inter", sans-serif',
      }}
    >
      <AbsoluteFill
        style={{
          opacity: 0.15,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px)',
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
          transform: `translate(${translateX - blurOffsetX * 1.16}px, ${translateY - blurOffsetY * 1.16}px) scale(${viewportZoom}) rotate(${tilt}deg)`,
          filter: `blur(${1 + motionIntensity * 1.1}px)`,
          opacity: motionIntensity * 0.14,
        }}
      >
        {sceneSurface}
      </div>

      <div
        style={{
          position: 'absolute',
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
          transformOrigin: '0 0',
          transform: `translate(${translateX - blurOffsetX * 0.58}px, ${translateY - blurOffsetY * 0.58}px) scale(${viewportZoom}) rotate(${tilt}deg)`,
          filter: `blur(${0.35 + motionIntensity * 0.55}px)`,
          opacity: motionIntensity * 0.22,
        }}
      >
        {sceneSurface}
      </div>

      <div
        style={{
          position: 'absolute',
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
          transformOrigin: '0 0',
          transform: `translate(${translateX}px, ${translateY}px) scale(${viewportZoom}) rotate(${tilt}deg)`,
          filter: `blur(${motionIntensity * 0.04}px)`,
        }}
      >
        {sceneSurface}
      </div>

      {effectResult.overlays.slice(0, 3).map((overlay) => {
        const baseOpacity = typeof overlay.style.opacity === 'number' ? overlay.style.opacity : 1;
        return (
          <div
            key={`fx-${overlay.id}`}
            style={{
              ...overlay.style,
              opacity: baseOpacity * (0.1 + motionIntensity * 0.14),
            }}
          >
            {overlay.text}
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 84,
          overflow: 'hidden',
          borderBottom: '1px solid rgba(255,255,255,0.24)',
          background: 'linear-gradient(90deg, rgba(30,65,132,0.58), rgba(22,48,104,0.58))',
        }}
      >
        <div
          style={{
            position: 'absolute',
            whiteSpace: 'nowrap',
            top: 22,
            left: `${-((frame * 4) % 560)}px`,
            fontSize: 32,
            letterSpacing: 1.8,
            fontWeight: 780,
            opacity: 0.96,
            fontFamily: '"Space Grotesk", "DM Sans", sans-serif',
          }}
        >
          {typographyRibbonWords.join('  •  ')}  •  {typographyRibbonWords.join('  •  ')}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 24,
          borderRadius: 16,
          border: '1px solid rgba(255,255,255,0.26)',
          background: 'rgba(16, 33, 72, 0.66)',
          padding: 12,
          width: mapWidth + 24,
        }}
      >
        <div style={{ fontSize: 12, letterSpacing: 1.1, textTransform: 'uppercase', opacity: 0.8 }}>
          Camera Map
        </div>
        <div
          style={{
            marginTop: 8,
            position: 'relative',
            width: mapWidth,
            height: mapHeight,
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.24)',
            background: 'linear-gradient(130deg, rgba(80,130,210,0.42), rgba(20,40,86,0.62))',
            overflow: 'hidden',
          }}
        >
          {SCENES.slice(0, -1).map((scene, idx) => {
            const next = SCENES[idx + 1];
            const fromX = (scene.x + scene.width / 2) * mapScaleX;
            const fromY = (scene.y + scene.height / 2) * mapScaleY;
            const toX = (next.x + next.width / 2) * mapScaleX;
            const toY = (next.y + next.height / 2) * mapScaleY;
            const dx = toX - fromX;
            const dy = toY - fromY;
            const len = Math.hypot(dx, dy);
            const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

            return (
              <div
                key={`map-link-${scene.id}-${next.id}`}
                style={{
                  position: 'absolute',
                  left: fromX,
                  top: fromY,
                  width: len,
                  height: 1,
                  borderRadius: 999,
                  background: 'rgba(182, 230, 255, 0.58)',
                  transformOrigin: '0 50%',
                  transform: `rotate(${angle}deg)`,
                }}
              />
            );
          })}

          {SCENES.map((scene, idx) => (
            <div
              key={`map-dot-${scene.id}`}
              style={{
                position: 'absolute',
                left: (scene.x + scene.width / 2) * mapScaleX - 3,
                top: (scene.y + scene.height / 2) * mapScaleY - 3,
                width: 6,
                height: 6,
                borderRadius: 999,
                background: idx === activeFocusIndex ? effectResult.accent : 'rgba(220,245,255,0.95)',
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
              border: '1px solid rgba(255,255,255,0.82)',
              boxShadow: '0 0 0 1px rgba(0,0,0,0.32) inset',
            }}
          />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 96,
          right: 24,
          borderRadius: 999,
          border: `1px solid ${effectResult.accent}88`,
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 15,
          background: 'rgba(12,24,52,0.66)',
        }}
      >
        <span>Scene: {activeScene.label}</span>
        <span style={{ opacity: 0.55 }}>|</span>
        <span>Style: {activeScene.editingType}</span>
        <span style={{ opacity: 0.55 }}>|</span>
        <span>FX: {effectState.effect.name}</span>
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
          const p = getSceneProgress(frame, scene);
          const active = idx === activeSceneIndex;

          return (
            <div
              key={`scene-chip-${scene.id}`}
              style={{
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.22)',
                padding: '8px 10px',
                background: active ? 'rgba(47, 110, 210, 0.62)' : 'rgba(16,32,66,0.42)',
              }}
            >
              <div style={{ fontSize: 11, letterSpacing: 0.7, textTransform: 'uppercase', opacity: 0.8 }}>
                {scene.label}
              </div>
              <div
                style={{
                  marginTop: 6,
                  height: 3,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.22)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.round(p * 100)}%`,
                    height: '100%',
                    background: active ? effectResult.accent : 'rgba(255,255,255,0.68)',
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
          bottom: 94,
          transform: `translateX(-50%) translateY(${interpolate(camera.segmentProgress, [0, 1], [10, -8], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })}px)`,
          borderRadius: 999,
          border: '1px solid rgba(255,255,255,0.34)',
          background: 'rgba(20,36,76,0.68)',
          padding: '12px 22px',
          fontSize: 21,
          opacity: cueOpacity,
        }}
      >
        {camera.reveal}
      </div>

      <Sequence from={0} durationInFrames={durationInFrames}>
        <Audio src={staticFile('sfx/generated/static-loop-68.mp3')} volume={0.14} loop />
      </Sequence>

      <Sequence from={0} durationInFrames={durationInFrames}>
        <Audio src={staticFile('sfx/generated/room-tone-light-ambience-143.mp3')} volume={0.11} loop />
      </Sequence>

      {SCENES.slice(1).map((scene) => (
        <Sequence key={`scene-whoosh-${scene.id}`} from={Math.max(0, scene.start - 8)} durationInFrames={46}>
          <Audio src={staticFile('sfx/generated/transition-whoosh-13.mp3')} volume={0.34} />
        </Sequence>
      ))}

      {SCENES.map((scene) => (
        <Sequence key={`scene-hit-${scene.id}`} from={scene.start + 10} durationInFrames={26}>
          <Audio src={staticFile('sfx/generated/whoosh-hit-combo-24.mp3')} volume={0.22} />
        </Sequence>
      ))}

      {tickFrames.map((tick) => (
        <Sequence key={`tick-${tick}`} from={tick} durationInFrames={12}>
          <Audio src={staticFile('sfx/generated/scroll-tick-47.mp3')} volume={0.055} />
        </Sequence>
      ))}

      <Sequence from={730} durationInFrames={56}>
        <Audio src={staticFile('sfx/generated/riser-whoosh-6.mp3')} volume={0.24} />
      </Sequence>

      <Sequence from={834} durationInFrames={60}>
        <Audio src={staticFile('sfx/generated/reveal-sting-90.mp3')} volume={0.34} />
      </Sequence>

      <Sequence from={862} durationInFrames={66}>
        <Audio src={staticFile('sfx/generated/success-sting-91.mp3')} volume={0.28} />
      </Sequence>

      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          boxShadow: 'inset 0 0 220px rgba(0,0,0,0.44)',
        }}
      />
    </AbsoluteFill>
  );
};

