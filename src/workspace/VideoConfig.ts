export const VIDEO_FPS = 60;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const TOTAL_SECONDS = 30;
export const TOTAL_FRAMES = VIDEO_FPS * TOTAL_SECONDS;
export const COMPOSITION_ID = "MyComposition";
export const TRANSITION_OVERLAP = 40;

export const SCENE_TIMING = {
  scene1Hook: { from: 0, duration: 260 },
  scene2Flow: { from: 220, duration: 260 },
  scene3Workspace: { from: 440, duration: 260 },
  scene4Controls: { from: 660, duration: 260 },
  scene5Landing: { from: 880, duration: 260 },
  scene6Dashboard: { from: 1100, duration: 260 },
  scene7Calendar: { from: 1320, duration: 260 },
  scene8Outro: { from: 1540, duration: 260 },
} as const;

export const VIDEO_CONFIG = {
  id: COMPOSITION_ID,
  width: VIDEO_WIDTH,
  height: VIDEO_HEIGHT,
  fps: VIDEO_FPS,
  durationInFrames: TOTAL_FRAMES,
} as const;
