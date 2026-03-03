import type { SoundEffectItem } from './catalog';

export type SfxPlayback = {
  volume: number;
  playbackRate: number;
  trimFrames: number;
};

export type SfxSynthesisProfile = {
  kind: 'noise' | 'sine' | 'square' | 'saw' | 'pulse';
  durationSec: number;
  freqStart: number;
  freqEnd: number;
  attackSec: number;
  releaseSec: number;
  gain: number;
  stereoSpread: number;
  modulationHz: number;
  modulationDepth: number;
};

export type SfxDefinition = SoundEffectItem & {
  file: string;
  playback: SfxPlayback;
  profile: SfxSynthesisProfile;
};

const hasAny = (value: string, words: string[]) =>
  words.some((word) => value.includes(word));

const hash = (text: string) => {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h << 5) - h + text.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const profileDefaults = (seed: number): SfxSynthesisProfile => ({
  kind: 'sine',
  durationSec: 0.42 + (seed % 8) * 0.03,
  freqStart: 180 + (seed % 8) * 25,
  freqEnd: 200 + (seed % 10) * 18,
  attackSec: 0.01,
  releaseSec: 0.22,
  gain: 0.55,
  stereoSpread: 0.2 + (seed % 5) * 0.06,
  modulationHz: 0.4 + (seed % 6) * 0.25,
  modulationDepth: 0.03 + (seed % 4) * 0.03,
});

export const createSfxProfile = (
  sound: SoundEffectItem,
  index: number
): SfxSynthesisProfile => {
  const seed = hash(`${sound.category}:${sound.name}:${index}`);
  const lower = sound.name.toLowerCase();
  const category = sound.category.toLowerCase();
  const profile = profileDefaults(seed);

  if (hasAny(lower, ['whoosh', 'swish', 'swoosh', 'sweep', 'riser', 'pass-by'])) {
    profile.kind = 'noise';
    profile.durationSec = 0.36 + (seed % 6) * 0.09;
    profile.freqStart = 240 + (seed % 5) * 50;
    profile.freqEnd = 1700 + (seed % 9) * 110;
    profile.attackSec = 0.005;
    profile.releaseSec = 0.16;
    profile.gain = 0.52;
  }

  if (hasAny(lower, ['impact', 'hit', 'slam', 'thud', 'stomp', 'drop', 'bonk'])) {
    profile.kind = hasAny(lower, ['metal', 'glass']) ? 'saw' : 'pulse';
    profile.durationSec = 0.21 + (seed % 4) * 0.06;
    profile.freqStart = 55 + (seed % 5) * 18;
    profile.freqEnd = 220 + (seed % 7) * 28;
    profile.attackSec = 0.001;
    profile.releaseSec = 0.14;
    profile.gain = 0.76;
  }

  if (hasAny(lower, ['bass', 'sub', 'boom'])) {
    profile.kind = 'sine';
    profile.durationSec = 0.46 + (seed % 4) * 0.08;
    profile.freqStart = 38 + (seed % 4) * 8;
    profile.freqEnd = 72 + (seed % 5) * 8;
    profile.attackSec = 0.002;
    profile.releaseSec = 0.22;
    profile.gain = 0.86;
  }

  if (
    hasAny(lower, [
      'click',
      'tap',
      'toggle',
      'ping',
      'beep',
      'keypress',
      'tick',
      'notification',
      'confirm',
      'deny',
      'hud',
      'ui',
    ])
  ) {
    profile.kind = hasAny(lower, ['buzz', 'deny', 'error']) ? 'square' : 'sine';
    profile.durationSec = 0.08 + (seed % 5) * 0.03;
    profile.freqStart = 600 + (seed % 7) * 130;
    profile.freqEnd = hasAny(lower, ['deny', 'error', 'buzz'])
      ? profile.freqStart * 0.72
      : profile.freqStart * 1.15;
    profile.attackSec = 0.001;
    profile.releaseSec = 0.05;
    profile.gain = 0.5;
  }

  if (hasAny(lower, ['drone', 'hum', 'room tone', 'hiss', 'noise', 'crackle', 'ambience'])) {
    profile.kind = 'noise';
    profile.durationSec = 0.75 + (seed % 8) * 0.08;
    profile.freqStart = 120;
    profile.freqEnd = 900;
    profile.attackSec = 0.03;
    profile.releaseSec = 0.3;
    profile.gain = 0.34;
  }

  if (hasAny(lower, ['zap', 'twinkle', 'sparkle', 'whistle', 'boing', 'spring'])) {
    profile.kind = hasAny(lower, ['boing', 'spring']) ? 'saw' : 'sine';
    profile.durationSec = 0.22 + (seed % 6) * 0.06;
    profile.freqStart = 360 + (seed % 8) * 70;
    profile.freqEnd = 1100 + (seed % 8) * 90;
    profile.attackSec = 0.003;
    profile.releaseSec = 0.12;
    profile.gain = 0.58;
  }

  if (hasAny(category, ['social', 'reaction', 'movement', 'foley'])) {
    profile.kind = hasAny(lower, ['cheer', 'laugh', 'crowd']) ? 'noise' : profile.kind;
    profile.durationSec = Math.max(profile.durationSec, 0.26);
    profile.gain = Math.min(0.72, profile.gain + 0.06);
  }

  return {
    ...profile,
    durationSec: clamp(profile.durationSec, 0.06, 1.4),
    attackSec: clamp(profile.attackSec, 0.001, 0.2),
    releaseSec: clamp(profile.releaseSec, 0.02, 0.8),
    gain: clamp(profile.gain, 0.18, 0.95),
    modulationDepth: clamp(profile.modulationDepth, 0, 0.3),
  };
};

export const createSfxPlayback = (
  profile: SfxSynthesisProfile,
  fps: number
): SfxPlayback => {
  const frames = Math.max(3, Math.round(profile.durationSec * fps));
  const playbackRate = clamp(
    1 + (profile.freqEnd - profile.freqStart) / 4000,
    0.55,
    1.7
  );

  return {
    volume: clamp(profile.gain, 0.15, 1),
    playbackRate,
    trimFrames: frames,
  };
};
