# Template Catalog Usage

```tsx
import { Sequence } from "remotion";
import {
  CALENDAR_APP_TEMPLATE_DURATION,
  CalendarAppTemplate,
  STRIPE_DASHBOARD_TEMPLATE_DURATION,
  StripeDashboardTemplate,
  ZOMATO_APP_TEMPLATE_DURATION,
  ZomatoAppTemplate,
} from "./template-catalog";

export const MyComposition = () => {
  return (
    <>
      <Sequence from={0} durationInFrames={CALENDAR_APP_TEMPLATE_DURATION}>
        <CalendarAppTemplate />
      </Sequence>
      <Sequence from={90} durationInFrames={ZOMATO_APP_TEMPLATE_DURATION}>
        <ZomatoAppTemplate title="Swiggy" accentColor="#FC8019" />
      </Sequence>
      <Sequence from={220} durationInFrames={STRIPE_DASHBOARD_TEMPLATE_DURATION}>
        <StripeDashboardTemplate grossVolumeTarget={9200} />
      </Sequence>
    </>
  );
};
```

You can also use `TEMPLATE_CATALOG` for dynamic selection:

```tsx
import { TEMPLATE_CATALOG } from "./template-catalog";

const template = TEMPLATE_CATALOG.stripeDashboard;
const View = template.Component;
```
