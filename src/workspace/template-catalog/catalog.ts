import { CALENDAR_APP_TEMPLATE_DURATION, CalendarAppTemplate } from "./templates/CalendarAppTemplate";
import type { ComponentProps } from "react";
import { STRIPE_DASHBOARD_TEMPLATE_DURATION, StripeDashboardTemplate } from "./templates/StripeDashboardTemplate";
import { ZOMATO_APP_TEMPLATE_DURATION, ZomatoAppTemplate } from "./templates/ZomatoAppTemplate";
import type { TemplateDefinition } from "./types";

export const TEMPLATE_CATALOG = {
  calendarApp: {
    id: "calendar-app-v1",
    name: "Calendar App",
    slug: "calendar-app",
    durationInFrames: CALENDAR_APP_TEMPLATE_DURATION,
    recommendedFps: 30,
    recommendedResolution: "1920x1080",
    categories: ["dashboard-ui", "product-showcase", "other"],
    styleTags: ["calendar-grid", "sidebar-events", "saas-ui", "triangular-bg-accent"],
    description: "Calendar/productivity app scene with mini calendar, event rail, and full month board.",
    Component: CalendarAppTemplate,
  } satisfies TemplateDefinition<ComponentProps<typeof CalendarAppTemplate>>,
  zomatoAppShowcase: {
    id: "zomato-app-showcase-v1",
    name: "Zomato App Showcase",
    slug: "zomato-app-showcase",
    durationInFrames: ZOMATO_APP_TEMPLATE_DURATION,
    recommendedFps: 30,
    recommendedResolution: "1080x1920",
    categories: ["mobile-app-ui", "product-showcase", "food-tech"],
    styleTags: ["phone-mockup", "staggered-entrances", "count-up-numbers", "icon-driven-ui"],
    description: "Mobile food-delivery style app showcase with animated mockup and staggered UI reveals.",
    Component: ZomatoAppTemplate,
  } satisfies TemplateDefinition<ComponentProps<typeof ZomatoAppTemplate>>,
  stripeDashboard: {
    id: "stripe-dashboard-v1",
    name: "Stripe Dashboard Scene",
    slug: "stripe-dashboard-scene",
    durationInFrames: STRIPE_DASHBOARD_TEMPLATE_DURATION,
    recommendedFps: 30,
    recommendedResolution: "1920x1080",
    categories: ["dashboard-ui", "saas", "analytics"],
    styleTags: ["browser-frame", "svg-icons", "animated-charts", "count-up-kpis"],
    description: "Analytics dashboard scene with browser shell, KPI counters, and animated charts.",
    Component: StripeDashboardTemplate,
  } satisfies TemplateDefinition<ComponentProps<typeof StripeDashboardTemplate>>,
} as const;

export type TemplateCatalogKey = keyof typeof TEMPLATE_CATALOG;

export const templateCatalogToList = (): TemplateDefinition[] => Object.values(TEMPLATE_CATALOG);

export const getTemplateById = (id: string): TemplateDefinition | undefined =>
  templateCatalogToList().find((item) => item.id === id);

export const getTemplateBySlug = (slug: string): TemplateDefinition | undefined =>
  templateCatalogToList().find((item) => item.slug === slug);
