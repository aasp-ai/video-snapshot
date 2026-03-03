import type { CSSProperties } from 'react';
import type { EffectItem } from './catalog';

export type OverlayLayer = {
  id: string;
  style: CSSProperties;
  text?: string;
};

export type EffectContext = {
  frame: number;
  fps: number;
  width: number;
  height: number;
  index: number;
  segmentFrame: number;
  segmentFrames: number;
  progress: number;
  effect: EffectItem;
};

export type EffectResult = {
  sceneStyle: CSSProperties;
  overlays: OverlayLayer[];
  accent: string;
};

export type EffectFunction = (ctx: EffectContext) => EffectResult;

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

const smoothStep = (value: number) => {
  const v = clamp(value, 0, 1);
  return v * v * (3 - 2 * v);
};

const hash = (text: string) => {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h << 5) - h + text.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
};

const hasAny = (name: string, words: string[]) =>
  words.some((word) => name.includes(word));

const getAccent = (seed: number) => {
  const palette = ['#ffffff', '#f1f1f1', '#d9d9d9', '#b8b8b8', '#8e8e8e'];
  return palette[seed % palette.length];
};

const buildTransitionOverlay = (progress: number, seed: number): OverlayLayer => {
  const angle = 20 + (seed % 50);
  const stop = Math.round(progress * 100);
  return {
    id: `transition-${seed}`,
    style: {
      position: 'absolute',
      inset: 0,
      backgroundImage: `linear-gradient(${angle}deg, transparent ${Math.max(
        0,
        stop - 8
      )}%, rgba(255,255,255,0.85) ${stop}%, transparent ${Math.min(
        100,
        stop + 8
      )}%)`,
      mixBlendMode: 'screen',
      opacity: 0.45,
      pointerEvents: 'none',
    },
  };
};

const buildScanlineOverlay = (opacity: number, id: string): OverlayLayer => ({
  id,
  style: {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 2px, transparent 4px)',
    opacity,
    mixBlendMode: 'screen',
    pointerEvents: 'none',
  },
});

const buildNoiseOverlay = (opacity: number, id: string): OverlayLayer => ({
  id,
  style: {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
    backgroundSize: '3px 3px, 7px 7px',
    backgroundPosition: '0 0, 1px 1px',
    mixBlendMode: 'overlay',
    opacity,
    pointerEvents: 'none',
  },
});

const buildLightOverlay = (progress: number, seed: number): OverlayLayer => {
  const x = 15 + (seed % 70);
  const y = 10 + (seed % 60);
  return {
    id: `light-${seed}`,
    style: {
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,${
        0.35 + progress * 0.3
      }) 0%, rgba(255,255,255,0) 45%)`,
      mixBlendMode: 'screen',
      opacity: 0.6,
      pointerEvents: 'none',
    },
  };
};

const buildFlashOverlay = (progress: number, id: string): OverlayLayer => {
  const pulse = progress < 0.2 ? 1 - progress / 0.2 : progress > 0.8 ? (progress - 0.8) / 0.2 : 0;
  return {
    id,
    style: {
      position: 'absolute',
      inset: 0,
      background: '#fff',
      opacity: clamp(pulse, 0, 1),
      mixBlendMode: 'screen',
      pointerEvents: 'none',
    },
  };
};

const buildVignetteOverlay = (opacity: number, id: string): OverlayLayer => ({
  id,
  style: {
    position: 'absolute',
    inset: 0,
    background:
      'radial-gradient(circle, rgba(255,255,255,0) 42%, rgba(0,0,0,0.85) 100%)',
    opacity,
    pointerEvents: 'none',
  },
});

export const createEffectFunction = (
  effect: EffectItem,
  index: number
): EffectFunction => {
  const seed = hash(`${effect.category}:${effect.name}:${index}`);
  const accent = getAccent(seed);
  const lower = effect.name.toLowerCase();
  const lowerCategory = effect.category.toLowerCase();

  return (ctx: EffectContext) => {
    let p = clamp(ctx.progress, 0, 1);
    if (lower.includes('reverse')) {
      p = 1 - p;
    }
    if (hasAny(lower, ['boomerang', 'ping-pong'])) {
      p = 1 - Math.abs(1 - 2 * p);
    }
    if (hasAny(lower, ['frame stepping', 'posterize time', 'stop motion'])) {
      const steps = 6;
      p = Math.floor(p * steps) / steps;
    }

    const t = smoothStep(p);
    const waveFast = Math.sin((ctx.segmentFrame + seed) * 0.85);
    const waveSlow = Math.sin((ctx.segmentFrame + seed) * 0.17);

    let tx = 0;
    let ty = 0;
    let scale = 1;
    let rotate = 0;
    let rotateX = 0;
    let rotateY = 0;
    let skewX = 0;
    let skewY = 0;
    let opacity = 1;
    let blur = 0;
    let brightness = 1;
    let contrast = 1;
    let saturate = 1;
    let hue = 0;
    let grayscale = 0;
    let sepia = 0;
    let invert = 0;
    let mirrorX = false;
    let clipPath: string | undefined;

    const overlays: OverlayLayer[] = [];

    if (lower.includes('left')) tx -= 180 * t;
    if (lower.includes('right')) tx += 180 * t;
    if (lower.includes('up')) ty -= 120 * t;
    if (lower.includes('down')) ty += 120 * t;

    if (
      hasAny(lower, [
        'zoom in',
        'zoom transition',
        'dolly in',
        'push-in',
        'push transition',
        'punch zoom',
        'snap zoom',
        'zoom punch',
        'push-in',
      ])
    ) {
      scale += 0.35 * t;
    }
    if (hasAny(lower, ['zoom out', 'dolly out', 'pull-out', 'pull transition'])) {
      scale -= 0.25 * t;
    }
    if (hasAny(lower, ['hyperlapse', 'timelapse', 'fast forward'])) {
      scale += 0.12 * waveSlow;
    }

    if (hasAny(lower, ['spin', 'swish', 'whip', 'roll'])) rotate += 360 * t;
    if (hasAny(lower, ['flip', 'book flip', 'page turn'])) rotateY += 180 * t;
    if (hasAny(lower, ['dutch tilt', 'camera roll'])) rotate += 30 * t;
    if (lower.includes('orbit')) rotateY += 45 * t;

    if (hasAny(lower, ['tilt-shift', 'tilt blur'])) rotateX += 14 * waveSlow;
    if (hasAny(lower, ['liquify', 'jelly', 'warp', 'wobble'])) skewX += 8 * waveSlow;
    if (hasAny(lower, ['wave', 'ripple'])) skewY += 6 * waveFast;

    if (
      hasAny(lower, [
        'shake',
        'jitter',
        'stutter',
        'impact',
        'earthquake',
        'hit',
        'tracking error',
      ])
    ) {
      const amp = hasAny(lower, ['earthquake', 'impact', 'bass hit']) ? 24 : 8;
      tx += waveFast * amp;
      ty += Math.cos((ctx.segmentFrame + seed) * 0.95) * amp * 0.6;
    }

    if (hasAny(lower, ['blur', 'bokeh', 'depth of field', 'rack focus'])) {
      blur += 8 * Math.abs(waveSlow) * (lower.includes('super slow') ? 0.5 : 1);
    }
    if (hasAny(lower, ['motion blur', 'zoom blur'])) blur += 10 * t;

    if (hasAny(lower, ['fade', 'dissolve', 'dip'])) {
      const fade = 1 - Math.abs(0.5 - p) * 1.6;
      opacity = clamp(0.2 + fade, 0.1, 1);
    }
    if (lower.includes('dip to black')) {
      overlays.push({
        id: `dip-black-${seed}`,
        style: {
          position: 'absolute',
          inset: 0,
          background: '#000',
          opacity: clamp(1 - Math.abs(0.5 - p) * 3, 0, 0.9),
          pointerEvents: 'none',
        },
      });
    }
    if (lower.includes('dip to white')) {
      overlays.push({
        id: `dip-white-${seed}`,
        style: {
          position: 'absolute',
          inset: 0,
          background: '#fff',
          opacity: clamp(1 - Math.abs(0.5 - p) * 3, 0, 0.9),
          mixBlendMode: 'screen',
          pointerEvents: 'none',
        },
      });
    }

    if (
      hasAny(lower, [
        'glitch',
        'datamosh',
        'rgb split',
        'corrupt',
        'vhs',
        'crt',
        'scanlines',
        'tracking error',
        'pixel',
        'compression artifacts',
        'frame tearing',
      ])
    ) {
      tx += waveFast * 7;
      skewX += waveFast * 2;
      contrast += 0.2;
      saturate += 0.25;
      hue += waveFast * 20;
      overlays.push(buildScanlineOverlay(0.45, `scan-${seed}`));
      overlays.push(
        buildNoiseOverlay(0.3 + 0.2 * Math.abs(waveSlow), `noise-${seed}`)
      );
    }

    if (
      hasAny(lower, [
        'lens flare',
        'light leak',
        'film burn',
        'flare',
        'bloom',
        'glow',
        'prism',
        'spotlight',
        'god rays',
      ])
    ) {
      brightness += 0.15;
      overlays.push(buildLightOverlay(t, seed));
    }

    if (hasAny(lower, ['flash', 'flash bang', 'strobe'])) {
      overlays.push(buildFlashOverlay(p, `flash-${seed}`));
    }

    if (hasAny(lower, ['grain', 'dust', 'scratches', 'halftone', 'noise texture'])) {
      overlays.push(buildNoiseOverlay(0.28, `grain-${seed}`));
    }

    if (hasAny(lower, ['vignette', 'noir'])) {
      overlays.push(buildVignetteOverlay(0.75, `vignette-${seed}`));
    }

    if (hasAny(lower, ['sepia', 'vintage', 'retro'])) {
      sepia = Math.max(sepia, 0.55);
      contrast -= 0.06;
    }
    if (hasAny(lower, ['black & white', 'monotone'])) {
      grayscale = 1;
      saturate = 0;
    }
    if (hasAny(lower, ['duotone'])) {
      grayscale = 1;
      overlays.push({
        id: `duotone-${seed}`,
        style: {
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(130deg, rgba(255,255,255,0.35), rgba(0,0,0,0.7))',
          mixBlendMode: 'screen',
          opacity: 0.6,
          pointerEvents: 'none',
        },
      });
    }
    if (hasAny(lower, ['invert'])) invert = 1;
    if (hasAny(lower, ['neon', 'cyberpunk', 'hologram', 'thermal', 'x-ray', 'night vision'])) {
      hue += 120 * t;
      saturate += 0.45;
      contrast += 0.2;
    }

    if (
      hasAny(lower, [
        'mirror',
        'kaleidoscope',
        'twirl',
        'vortex',
        'bulge',
        'pinch',
      ])
    ) {
      rotate += 20 * waveSlow;
    }
    if (lower.includes('mirror')) {
      mirrorX = true;
    }

    if (hasAny(lower, ['wipe', 'reveal', 'curtain', 'mask', 'matte'])) {
      const wipe = Math.round(t * 100);
      clipPath = `inset(0 ${100 - wipe}% 0 0)`;
    }

    if (hasAny(lowerCategory, ['transitions']) || lower.includes('transition')) {
      overlays.push(buildTransitionOverlay(t, seed));
    }

    if (hasAny(lower, ['particle', 'snow', 'rain', 'fog', 'smoke', 'mist', 'confetti', 'glitter'])) {
      overlays.push({
        id: `particle-${seed}`,
        style: {
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 15% 25%, rgba(255,255,255,0.45) 0 2px, transparent 3px), radial-gradient(circle at 75% 60%, rgba(255,255,255,0.35) 0 2px, transparent 3px), radial-gradient(circle at 45% 80%, rgba(255,255,255,0.25) 0 2px, transparent 3px)',
          opacity: 0.5 + 0.2 * waveSlow,
          pointerEvents: 'none',
        },
      });
    }

    if (hasAny(lower, ['comment', 'like', 'share', 'follow', 'notification', 'chat bubble', 'dm'])) {
      overlays.push({
        id: `ui-${seed}`,
        text: 'UI Overlay Active',
        style: {
          position: 'absolute',
          top: 70,
          right: 70,
          border: '1px solid rgba(255,255,255,0.8)',
          borderRadius: 10,
          padding: '10px 14px',
          color: '#fff',
          fontSize: 20,
          background: 'rgba(0,0,0,0.55)',
          pointerEvents: 'none',
        },
      });
    }

    const transformParts = [
      'perspective(1200px)',
      `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`,
      `scale(${Math.max(0.2, scale).toFixed(4)})`,
      `rotate(${rotate.toFixed(2)}deg)`,
      `rotateX(${rotateX.toFixed(2)}deg)`,
      `rotateY(${rotateY.toFixed(2)}deg)`,
      `skew(${skewX.toFixed(2)}deg, ${skewY.toFixed(2)}deg)`,
      mirrorX ? 'scaleX(-1)' : '',
    ].filter(Boolean);

    const filterParts = [
      `blur(${Math.max(0, blur).toFixed(2)}px)`,
      `brightness(${Math.max(0.25, brightness).toFixed(3)})`,
      `contrast(${Math.max(0.2, contrast).toFixed(3)})`,
      `saturate(${Math.max(0, saturate).toFixed(3)})`,
      `hue-rotate(${hue.toFixed(2)}deg)`,
      `grayscale(${clamp(grayscale, 0, 1).toFixed(3)})`,
      `sepia(${clamp(sepia, 0, 1).toFixed(3)})`,
      `invert(${clamp(invert, 0, 1).toFixed(3)})`,
    ];

    const sceneStyle: CSSProperties = {
      transform: transformParts.join(' '),
      opacity: clamp(opacity, 0, 1),
      filter: filterParts.join(' '),
      clipPath,
      borderColor: accent,
    };

    return {
      sceneStyle,
      overlays,
      accent,
    };
  };
};
