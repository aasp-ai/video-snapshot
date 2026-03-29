import type { ReactNode } from "react";

export type TemplateCategory =
  | "mobile-app-ui"
  | "product-showcase"
  | "food-tech"
  | "dashboard-ui"
  | "saas"
  | "analytics"
  | "other";

export type TemplateDefinition<TProps = Record<string, unknown>> = {
  id: string;
  name: string;
  slug: string;
  durationInFrames: number;
  recommendedFps: number;
  recommendedResolution: `${number}x${number}`;
  categories: TemplateCategory[];
  styleTags: string[];
  description: string;
  Component: (props: TProps) => ReactNode;
};

export type StaggerOptions = {
  startFrame: number;
  stepFrames?: number;
  durationFrames?: number;
  fromY?: number;
  toY?: number;
};
