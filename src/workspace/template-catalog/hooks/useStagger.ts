import { interpolate, useCurrentFrame } from "remotion";
import type { StaggerOptions } from "../types";

export const useStagger = (
  index: number,
  {
    startFrame,
    stepFrames = 4,
    durationFrames = 16,
    fromY = 16,
    toY = 0,
  }: StaggerOptions,
) => {
  const frame = useCurrentFrame();
  const itemStart = startFrame + index * stepFrames;
  const itemEnd = itemStart + durationFrames;

  const opacity = interpolate(frame, [itemStart, itemEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const y = interpolate(frame, [itemStart, itemEnd], [fromY, toY], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return {
    opacity,
    y,
    transform: `translateY(${y}px)`,
  };
};
