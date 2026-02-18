export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 446;
export const VIDEO_HEIGHT = 788;

// Your uploaded mp4 is ~12.159979s @ 30fps => ~364.8 frames => 365 frames
export const TOTAL_FRAMES = 365;

export const COMPOSITION_ID = "MyComposition";

export const VIDEO_CONFIG = {
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    fps: VIDEO_FPS,
    durationInFrames: TOTAL_FRAMES,
    id: COMPOSITION_ID,
} as const;
