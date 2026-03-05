import type { ReactNode } from 'react';
import type { UiTheme } from '../../themes/themeTokens';
import {
  getShadcnComponentByLabel,
  SHADCN_COMPONENTS,
} from './library';

type ShadcnRenderer = (theme: UiTheme) => ReactNode;

export const SHADCN_COMPONENT_RENDERERS: Record<string, ShadcnRenderer> = {
  ...Object.fromEntries(
    Object.entries(SHADCN_COMPONENTS).map(([key, Component]) => [
      key,
      (theme: UiTheme) => <Component theme={theme} compact />,
    ])
  ),
  ...Object.fromEntries(
    Object.keys(SHADCN_COMPONENTS).map((key) => [
      key.replace(/([a-z])([A-Z])/g, '$1 $2'),
      (theme: UiTheme) => {
        const Component = getShadcnComponentByLabel(
          key.replace(/([a-z])([A-Z])/g, '$1 $2')
        );
        return Component ? <Component theme={theme} compact /> : null;
      },
    ])
  ),
};

export const hasShadcnComponent = (label: string) =>
  getShadcnComponentByLabel(label) !== null;

export const renderShadcnComponent = (label: string, theme: UiTheme): ReactNode => {
  const Component = getShadcnComponentByLabel(label);
  if (!Component) return null;
  return <Component theme={theme} compact />;
};
