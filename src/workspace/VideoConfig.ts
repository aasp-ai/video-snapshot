export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;

export const TOTAL_SECONDS = 15;
export const TOTAL_FRAMES = VIDEO_FPS * TOTAL_SECONDS;

export const COMPOSITION_ID = "MyComposition";

export const VIDEO_CONFIG = {
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    fps: VIDEO_FPS,
    durationInFrames: TOTAL_FRAMES,
    id: COMPOSITION_ID,
} as const;
