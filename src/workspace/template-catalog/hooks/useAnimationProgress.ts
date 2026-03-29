import { Easing, interpolate, useCurrentFrame } from "remotion";

type UseAnimationProgressInput = {
  startFrame: number;
  endFrame: number;
  easing?: (input: number) => number;
};

export const useAnimationProgress = ({
  startFrame,
  endFrame,
  easing = Easing.bezier(0.4, 0, 0.2, 1),
}: UseAnimationProgressInput): number => {
  const frame = useCurrentFrame();
  return interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};

type CountUpInput = {
  from: number;
  to: number;
  startFrame: number;
  endFrame: number;
  round?: boolean;
};

export const useCountUp = ({
  from,
  to,
  startFrame,
  endFrame,
  round = false,
}: CountUpInput): number => {
  const progress = useAnimationProgress({ startFrame, endFrame });
  const value = from + (to - from) * progress;
  return round ? Math.round(value) : value;
};

type OscillationInput = {
  amplitude: number;
  speed: number;
  offset?: number;
  phase?: "sin" | "cos";
};

export const useOscillation = ({
  amplitude,
  speed,
  offset = 0,
  phase = "sin",
}: OscillationInput): number => {
  const frame = useCurrentFrame();
  const t = frame * speed + offset;
  const trig = phase === "sin" ? Math.sin(t) : Math.cos(t);
  return trig * amplitude;
};
