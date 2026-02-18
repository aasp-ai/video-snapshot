export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 464;
export const VIDEO_HEIGHT = 820;
export const TOTAL_FRAMES = 944;

export const COMPOSITION_ID = "MyComposition" as const;

export const VIDEO_CONFIG = {
    id: COMPOSITION_ID,
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    durationInFrames: TOTAL_FRAMES,
} as const;
