import { SOUND_EFFECT_CATALOG } from './catalog';
import { createSfxPlayback, createSfxProfile, type SfxDefinition } from './functions';

export { SOUND_EFFECT_CATALOG } from './catalog';
export type { SoundEffectItem } from './catalog';
export type { SfxDefinition, SfxPlayback, SfxSynthesisProfile } from './functions';

export const SFX_SEGMENT_FRAMES = 22;

export const SFX_DEFINITIONS: SfxDefinition[] = SOUND_EFFECT_CATALOG.map(
  (sound, index) => {
    const profile = createSfxProfile(sound, index);
    const playback = createSfxPlayback(profile, 30);
    return {
      ...sound,
      profile,
      playback,
      file: `sfx/generated/${sound.id}.mp3`,
    };
  }
);

export const SFX_TOTAL_FRAMES = SFX_DEFINITIONS.length * SFX_SEGMENT_FRAMES;

export const getSfxAtFrame = (frame: number) => {
  const boundedFrame = Math.max(0, Math.min(frame, SFX_TOTAL_FRAMES - 1));
  const index = Math.min(
    Math.floor(boundedFrame / SFX_SEGMENT_FRAMES),
    SFX_DEFINITIONS.length - 1
  );
  const segmentFrame = boundedFrame - index * SFX_SEGMENT_FRAMES;
  const progress =
    SFX_SEGMENT_FRAMES <= 1 ? 1 : segmentFrame / (SFX_SEGMENT_FRAMES - 1);

  return {
    sound: SFX_DEFINITIONS[index],
    index,
    segmentFrame,
    progress,
  };
};
