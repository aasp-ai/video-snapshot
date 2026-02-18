// src/video-config.ts
export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 464;
export const VIDEO_HEIGHT = 800;

// matches your uploaded reference probe (~10.73s @ 30fps ≈ 322 frames)
export const TOTAL_FRAMES = 322;

export const COMPOSITION_ID = "MyComposition" as const;

export const VIDEO_CONFIG = {
    id: COMPOSITION_ID,
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    durationInFrames: TOTAL_FRAMES,
} as const;
