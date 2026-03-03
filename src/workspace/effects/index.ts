import { EFFECT_CATALOG } from './catalog';
import {
  createEffectFunction,
  type EffectContext,
  type EffectFunction,
} from './functions';

export type { EffectContext, EffectFunction, EffectResult } from './functions';
export { EFFECT_CATALOG } from './catalog';

export type EffectDefinition = (typeof EFFECT_DEFINITIONS)[number];

export const EFFECT_SEGMENT_FRAMES = 10;

export const EFFECT_DEFINITIONS = EFFECT_CATALOG.map((effect, index) => ({
  ...effect,
  run: createEffectFunction(effect, index),
}));

export const EFFECT_TOTAL_FRAMES = EFFECT_DEFINITIONS.length * EFFECT_SEGMENT_FRAMES;

export const getEffectAtFrame = (frame: number) => {
  const boundedFrame = Math.max(0, Math.min(frame, EFFECT_TOTAL_FRAMES - 1));
  const index = Math.min(
    Math.floor(boundedFrame / EFFECT_SEGMENT_FRAMES),
    EFFECT_DEFINITIONS.length - 1
  );
  const segmentFrame = boundedFrame - index * EFFECT_SEGMENT_FRAMES;
  const progress =
    EFFECT_SEGMENT_FRAMES <= 1
      ? 1
      : segmentFrame / (EFFECT_SEGMENT_FRAMES - 1);

  return {
    effect: EFFECT_DEFINITIONS[index],
    index,
    segmentFrame,
    progress,
  };
};

export const runEffect = (
  frame: number,
  base: Omit<EffectContext, 'index' | 'segmentFrame' | 'progress' | 'effect' | 'segmentFrames'>
) => {
  const active = getEffectAtFrame(frame);
  return active.effect.run({
    ...base,
    index: active.index,
    segmentFrame: active.segmentFrame,
    segmentFrames: EFFECT_SEGMENT_FRAMES,
    progress: active.progress,
    effect: active.effect,
  });
};

export const EFFECT_RUNNERS: Record<string, EffectFunction> = Object.fromEntries(
  EFFECT_DEFINITIONS.map((effect) => [effect.id, effect.run])
);
