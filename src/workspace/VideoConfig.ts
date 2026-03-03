import { EFFECT_TOTAL_FRAMES } from './effects';
import { SFX_TOTAL_FRAMES } from './sound-effects';

export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const TOTAL_FRAMES = Math.max(EFFECT_TOTAL_FRAMES, SFX_TOTAL_FRAMES);
export const TOTAL_SECONDS = Math.ceil(TOTAL_FRAMES / VIDEO_FPS);
export const COMPOSITION_ID = 'MyComposition';
export const VIDEO_CONFIG = {
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    fps: VIDEO_FPS,
    durationInFrames: TOTAL_FRAMES,
    id: "MyComposition"
};
