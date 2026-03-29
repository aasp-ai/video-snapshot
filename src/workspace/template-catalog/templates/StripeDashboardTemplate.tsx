import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useAnimationProgress, useCountUp } from "../hooks/useAnimationProgress";
import { useStagger } from "../hooks/useStagger";
import { smoothPath } from "../utils/chart-path";

export const STRIPE_DASHBOARD_TEMPLATE_DURATION = 150;

export type StripeDashboardTemplateProps = {
  title?: string;
  grossVolumeTarget?: number;
  yesterdayTarget?: number;
  grossVolumeCardTarget?: number;
  mrrTarget?: number;
  accentColor?: string;
};

const IconHome = ({ size = 14, color = "#635BFF" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M1 6.5L8 1l7 5.5V15H10v-4H6v4H1V6.5z" stroke={color} strokeWidth="1.4" strokeLinejoin="round" fill={color} fillOpacity="0.15" />
  </svg>
);

const IconChart = ({ size = 14, color = "#9ca3af" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M2 13L5 9l3 2 3-5 3 3" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconUsers = ({ size = 14, color = "#9ca3af" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <circle cx="6" cy="5" r="2.5" stroke={color} strokeWidth="1.4" />
    <path d="M1 14c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const TinyLineChart: React.FC<{
  width: number;
  height: number;
  values: number[];
  progress: number;
  color: string;
  gradientId: string;
}> = ({ width, height, values, progress, color, gradientId }) => {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const points = values.map((v, i) => ({
    x: (i / Math.max(1, values.length - 1)) * width,
    y: height - ((v - min) / range) * (height * 0.85) - height * 0.05,
  }));
  const visibleCount = Math.max(2, Math.floor(values.length * progress));
  const visible = points.slice(0, visibleCount);
  const lineD = smoothPath(visible);
  const last = visible[visible.length - 1];
  const areaD = `${lineD} L ${last.x} ${height} L 0 ${height} Z`;

  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${gradientId})`} />
      <path d={lineD} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
};

const ChromeFrame: React.FC<{ scale: number; opacity: number; children: React.ReactNode }> = ({ scale, opacity, children }) => (
  <div
    style={{
      width: 1600,
      height: 900,
      borderRadius: "12px 12px 0 0",
      overflow: "hidden",
      boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      transform: `scale(${scale})`,
      opacity,
      transformOrigin: "center center",
      background: "#fff",
    }}
  >
    <div style={{ height: 40, background: "#dee1e6", display: "flex", alignItems: "center", padding: "0 12px", gap: 8 }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <div key={c} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />
      ))}
      <div style={{ marginLeft: 8, fontSize: 12, color: "#374151", background: "#fff", borderRadius: 8, padding: "4px 12px" }}>Stripe Dashboard</div>
    </div>
    <div style={{ height: "calc(100% - 40px)" }}>{children}</div>
  </div>
);

export const StripeDashboardTemplate: React.FC<StripeDashboardTemplateProps> = ({
  title = "Today",
  grossVolumeTarget = 4218.5,
  yesterdayTarget = 3102.4,
  grossVolumeCardTarget = 20500,
  mrrTarget = 47600,
  accentColor = "#635BFF",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const frameScale = spring({ frame, fps, config: { stiffness: 140, damping: 22 }, from: 0.97, to: 1.0 });
  const frameOpacity = useAnimationProgress({ startFrame: 0, endFrame: 12, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const chartProgress = useAnimationProgress({ startFrame: 20, endFrame: 140, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });

  const sidebar = useStagger(0, { startFrame: 0, durationFrames: 20, fromY: 12 });
  const topbar = useStagger(0, { startFrame: 5, durationFrames: 18, fromY: 10 });
  const header = useStagger(0, { startFrame: 10, durationFrames: 18, fromY: 10 });
  const kpis = useStagger(0, { startFrame: 15, durationFrames: 18, fromY: 10 });
  const card1 = useStagger(0, { startFrame: 35, durationFrames: 18, fromY: 10 });
  const card2 = useStagger(0, { startFrame: 42, durationFrames: 18, fromY: 10 });
  const card3 = useStagger(0, { startFrame: 49, durationFrames: 18, fromY: 10 });

  const grossVol = useCountUp({ from: 0, to: grossVolumeTarget, startFrame: 15, endFrame: 90 });
  const yesterday = useCountUp({ from: 0, to: yesterdayTarget, startFrame: 15, endFrame: 90 });
  const grossCard = useCountUp({ from: 0, to: grossVolumeCardTarget, startFrame: 35, endFrame: 110, round: true });
  const mrrCard = useCountUp({ from: 0, to: mrrTarget, startFrame: 42, endFrame: 115, round: true });

  const fmt = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtInt = (n: number) => Math.round(n).toLocaleString("de-DE");

  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <ChromeFrame scale={frameScale} opacity={frameOpacity}>
        <div style={{ width: "100%", height: "100%", background: "#fff", display: "flex", overflow: "hidden" }}>
          <div style={{ width: 220, borderRight: "1px solid #e5e7eb", paddingTop: 16, ...sidebar }}>
            <div style={{ display: "flex", alignItems: "center", padding: "8px 16px", marginBottom: 14 }}>
              <div style={{ width: 24, height: 24, background: accentColor, borderRadius: 4, marginRight: 8 }} />
              <span style={{ fontSize: 14, fontWeight: 600 }}>Bazaar</span>
            </div>
            {[
              { label: "Home", Icon: IconHome, active: true },
              { label: "Analytics", Icon: IconChart, active: false },
              { label: "Customers", Icon: IconUsers, active: false },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", borderLeft: item.active ? `3px solid ${accentColor}` : "3px solid transparent", background: item.active ? "#f5f3ff" : "transparent" }}>
                <item.Icon color={item.active ? accentColor : "#9ca3af"} />
                <span style={{ fontSize: 13, color: item.active ? accentColor : "#374151" }}>{item.label}</span>
              </div>
            ))}
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ borderBottom: "1px solid #e5e7eb", padding: "10px 24px", ...topbar }}>
              <div style={{ width: 240, background: "#f3f4f6", borderRadius: 20, padding: "6px 14px", color: "#9ca3af", fontSize: 13 }}>Search</div>
            </div>

            <div style={{ padding: "24px 32px", flex: 1 }}>
              <div style={{ ...header }}>
                <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>{title}</h1>
              </div>

              <div style={{ display: "flex", gap: 48, marginTop: 12, marginBottom: 16, ...kpis }}>
                <div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>Gross volume</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>€{fmt(grossVol)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>Yesterday</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>€{fmt(yesterday)}</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: 16, ...card1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Payments</div>
                  <div style={{ display: "flex", height: 10, borderRadius: 5, overflow: "hidden", marginBottom: 12 }}>
                    <div style={{ flex: 7, background: accentColor }} />
                    <div style={{ flex: 1, background: "#14b8a6" }} />
                    <div style={{ flex: 0.3, background: "#ef4444" }} />
                  </div>
                  <div style={{ fontSize: 12, color: "#374151" }}>Succeeded: €48,320.15</div>
                  <div style={{ fontSize: 12, color: "#374151" }}>Refunded: €890.44</div>
                  <div style={{ fontSize: 12, color: "#374151" }}>Failed: €156.22</div>
                </div>

                <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: 16, ...card2 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>Gross volume</div>
                  <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>€{fmtInt(grossCard)}</div>
                  <TinyLineChart
                    width={240}
                    height={120}
                    values={[2100, 1950, 1600, 1100, 650, 280, 120, 90, 180, 420, 900, 1600, 2400, 3800, 5200, 7100, 9400, 12200, 15800, 20500]}
                    progress={chartProgress}
                    color={accentColor}
                    gradientId="grossVolumeGrad"
                  />
                </div>

                <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: 16, ...card3 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>MRR</div>
                  <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>€{fmtInt(mrrCard)}</div>
                  <TinyLineChart
                    width={240}
                    height={120}
                    values={[8200, 8350, 8400, 8380, 8500, 8600, 8750, 8900, 9200, 9600, 10200, 11100, 12400, 14200, 16800, 20100, 24500, 30200, 37800, 47600]}
                    progress={chartProgress}
                    color="#22c55e"
                    gradientId="mrrGrad"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </ChromeFrame>
    </AbsoluteFill>
  );
};
