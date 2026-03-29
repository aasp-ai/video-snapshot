const { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } = window.Remotion;

export const durationInFrames_stripeDashboard = 150;
export const durationInFrames = durationInFrames_stripeDashboard;

const ease = Easing.bezier(0.4, 0, 0.2, 1);

function useStagger(startFrame, duration = 18) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const y = interpolate(frame, [startFrame, startFrame + duration], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return { opacity, transform: `translateY(${y}px)` };
}

function useCountUp(from, to, startFrame, endFrame) {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return from + (to - from) * p;
}

function IconHome({ size = 14, color = "#635BFF" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M1 6.5L8 1l7 5.5V15H10v-4H6v4H1V6.5z" stroke={color} strokeWidth="1.4" strokeLinejoin="round" fill={color} fillOpacity="0.15" />
    </svg>
  );
}

function IconBalances({ size = 14, color = "#9ca3af" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <rect x="1" y="4" width="14" height="10" rx="2" stroke={color} strokeWidth="1.4" />
      <path d="M1 7h14" stroke={color} strokeWidth="1.4" />
      <circle cx="4.5" cy="10" r="1" fill={color} />
    </svg>
  );
}

function IconTransactions({ size = 14, color = "#9ca3af" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M2 5h12M10 2l3 3-3 3" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 11H2M6 8l-3 3 3 3" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCustomers({ size = 14, color = "#9ca3af" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <circle cx="6" cy="5" r="2.5" stroke={color} strokeWidth="1.4" />
      <path d="M1 14c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="12" cy="5" r="2" stroke={color} strokeWidth="1.2" />
      <path d="M14 14c0-2-1.3-3.6-3-4.2" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function IconCatalogue({ size = 14, color = "#9ca3af" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <rect x="1" y="1" width="6" height="6" rx="1" stroke={color} strokeWidth="1.4" />
      <rect x="9" y="1" width="6" height="6" rx="1" stroke={color} strokeWidth="1.4" />
      <rect x="1" y="9" width="6" height="6" rx="1" stroke={color} strokeWidth="1.4" />
      <rect x="9" y="9" width="6" height="6" rx="1" stroke={color} strokeWidth="1.4" />
    </svg>
  );
}

function GrossVolumeChart({ width, height, progress }) {
  const pts = [2100, 1950, 1600, 1100, 650, 280, 120, 90, 180, 420, 900, 1600, 2400, 3800, 5200, 7100, 9400, 12200, 15800, 20500];
  const dottedPts = pts.map(() => 2100);
  const w = width;
  const h = height;
  const minY = 0;
  const maxY = 22000;
  const range = maxY - minY;
  const toX = (i) => (i / (pts.length - 1)) * w;
  const toY = (v) => h - ((v - minY) / range) * (h * 0.85) - h * 0.05;

  const smoothXY = (values, visCount) => {
    const vPts = values.slice(0, Math.max(visCount + 1, 1)).map((v, i) => ({ x: toX(i), y: toY(v) }));
    if (vPts.length < 2) return vPts.length === 1 ? `M ${vPts[0].x} ${vPts[0].y}` : "";
    let d = `M ${vPts[0].x} ${vPts[0].y}`;
    const tension = 0.35;
    for (let i = 1; i < vPts.length; i++) {
      const prev = vPts[i - 1];
      const curr = vPts[i];
      const next = vPts[i + 1];
      const prevPrev = vPts[i - 2] ?? prev;
      const cp1x = prev.x + (curr.x - prevPrev.x) * tension;
      const cp1y = prev.y + (curr.y - prevPrev.y) * tension;
      const cp2x = curr.x - ((next ?? curr).x - prev.x) * tension;
      const cp2y = curr.y - ((next ?? curr).y - prev.y) * tension;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const visibleCount = Math.floor(pts.length * progress);
  const mainD = smoothXY(pts, visibleCount);
  const lastX = toX(Math.min(visibleCount, pts.length - 1));
  const areaD = mainD + ` L ${lastX} ${h} L 0 ${h} Z`;
  const dottedD = dottedPts.map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(v)}`).join(" ");
  const yLabels = [0, 5000, 10000, 15000, 20000];

  return (
    <svg width={w + 44} height={h + 20} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="gvGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#635BFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#635BFF" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {yLabels.map((label) => {
        const y = toY(label);
        return (
          <g key={label}>
            <line x1={0} y1={y} x2={w} y2={y} stroke="#e5e7eb" strokeWidth="1" />
            <text x={w + 5} y={y + 4} fontSize="9" fill="#9ca3af">{label >= 1000 ? `${(label / 1000).toFixed(0)}k` : label}</text>
          </g>
        );
      })}
      <path d={dottedD} fill="none" stroke="#9ca3af" strokeWidth="1.5" strokeDasharray="3,3" />
      {visibleCount > 0 && <path d={areaD} fill="url(#gvGrad)" />}
      {visibleCount > 0 && <path d={mainD} fill="none" stroke="#635BFF" strokeWidth="2" />}
      <text x={0} y={h + 18} fontSize="9" fill="#9ca3af">15 Feb</text>
      <text x={w - 20} y={h + 18} fontSize="9" fill="#9ca3af">8 Mar</text>
    </svg>
  );
}

function MRRChart({ width, height, progress }) {
  const pts = [8200, 8350, 8400, 8380, 8500, 8600, 8750, 8900, 9200, 9600, 10200, 11100, 12400, 14200, 16800, 20100, 24500, 30200, 37800, 47600];
  const dottedPts = pts.map(() => 8200);
  const w = width;
  const h = height;
  const minY = 6000;
  const maxY = 52000;
  const range = maxY - minY;
  const toX = (i) => (i / (pts.length - 1)) * w;
  const toY = (v) => h - ((v - minY) / range) * (h * 0.85) - h * 0.05;

  const smoothXY = (values, visCount) => {
    const vPts = values.slice(0, Math.max(visCount + 1, 1)).map((v, i) => ({ x: toX(i), y: toY(v) }));
    if (vPts.length < 2) return vPts.length === 1 ? `M ${vPts[0].x} ${vPts[0].y}` : "";
    let d = `M ${vPts[0].x} ${vPts[0].y}`;
    const tension = 0.35;
    for (let i = 1; i < vPts.length; i++) {
      const prev = vPts[i - 1];
      const curr = vPts[i];
      const next = vPts[i + 1];
      const prevPrev = vPts[i - 2] ?? prev;
      const cp1x = prev.x + (curr.x - prevPrev.x) * tension;
      const cp1y = prev.y + (curr.y - prevPrev.y) * tension;
      const cp2x = curr.x - ((next ?? curr).x - prev.x) * tension;
      const cp2y = curr.y - ((next ?? curr).y - prev.y) * tension;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const visibleCount = Math.floor(pts.length * progress);
  const mainD = smoothXY(pts, visibleCount);
  const lastX = toX(Math.min(visibleCount, pts.length - 1));
  const areaD = mainD + ` L ${lastX} ${h} L 0 ${h} Z`;
  const dottedD = dottedPts.map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(v)}`).join(" ");
  const yLabels = [10000, 20000, 30000, 40000, 50000];

  return (
    <svg width={w + 44} height={h + 20} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22c55e" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#22c55e" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {yLabels.map((label) => {
        const y = toY(label);
        return (
          <g key={label}>
            <line x1={0} y1={y} x2={w} y2={y} stroke="#e5e7eb" strokeWidth="1" />
            <text x={w + 5} y={y + 4} fontSize="9" fill="#9ca3af">{`${(label / 1000).toFixed(0)}k`}</text>
          </g>
        );
      })}
      <path d={dottedD} fill="none" stroke="#9ca3af" strokeWidth="1.5" strokeDasharray="3,3" />
      {visibleCount > 0 && <path d={areaD} fill="url(#mrrGrad)" />}
      {visibleCount > 0 && <path d={mainD} fill="none" stroke="#22c55e" strokeWidth="2" />}
      <text x={0} y={h + 18} fontSize="9" fill="#9ca3af">15 Feb</text>
      <text x={w - 20} y={h + 18} fontSize="9" fill="#9ca3af">8 Mar</text>
    </svg>
  );
}

function StripeDashboard({ chartProgress }) {
  const sidebarStyle = useStagger(0, 20);
  const topbarStyle = useStagger(5, 18);
  const todayHeaderStyle = useStagger(10, 18);
  const todayMetricsStyle = useStagger(15, 18);
  const overviewHeaderStyle = useStagger(28, 16);
  const card1Style = useStagger(35, 18);
  const card2Style = useStagger(42, 18);
  const card3Style = useStagger(49, 18);

  const grossVol = useCountUp(0, 4218.5, 15, 90);
  const yesterday = useCountUp(0, 3102.4, 15, 90);
  const eurBalance = useCountUp(0, 18742.6, 18, 95);
  const payouts = useCountUp(0, 6480, 18, 95);
  const gvCard = useCountUp(0, 20500, 35, 110);
  const mrrCard = useCountUp(0, 47600, 42, 115);

  const fmt = (n) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtInt = (n) => Math.round(n).toLocaleString("de-DE");

  const navItems = [
    { label: "Home", active: true, Icon: IconHome },
    { label: "Balances", active: false, Icon: IconBalances },
    { label: "Transactions", active: false, Icon: IconTransactions },
    { label: "Customers", active: false, Icon: IconCustomers },
    { label: "Product catalogue", active: false, Icon: IconCatalogue },
  ];

  return (
    <div style={{ width: "100%", height: "100%", background: "#fff", display: "flex", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", overflow: "hidden" }}>
      <div style={{ width: 220, minWidth: 220, height: "100%", background: "#fff", borderRight: "1px solid #e5e7eb", display: "flex", flexDirection: "column", padding: "16px 0", overflowY: "auto", ...sidebarStyle }}>
        <div style={{ display: "flex", alignItems: "center", padding: "8px 16px", marginBottom: 16 }}>
          <div style={{ width: 24, height: 24, background: "#635BFF", borderRadius: 4, marginRight: 8 }} />
          <span style={{ fontWeight: 600, fontSize: 14, color: "#111827" }}>Bazaar</span>
          <span style={{ marginLeft: "auto", color: "#6b7280", fontSize: 12 }}>▾</span>
        </div>
        {navItems.map(({ label, active, Icon }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", padding: "7px 16px", borderLeft: active ? "3px solid #635BFF" : "3px solid transparent", background: active ? "#f5f3ff" : "transparent", marginBottom: 2 }}>
            <span style={{ marginRight: 10, display: "flex", alignItems: "center" }}><Icon size={14} color={active ? "#635BFF" : "#9ca3af"} /></span>
            <span style={{ fontSize: 13, color: active ? "#635BFF" : "#374151", fontWeight: active ? 600 : 400 }}>{label}</span>
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto", background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", padding: "10px 24px", borderBottom: "1px solid #e5e7eb", gap: 12, ...topbarStyle }}>
          <div style={{ display: "flex", alignItems: "center", background: "#f3f4f6", borderRadius: 20, padding: "6px 14px", width: 240, gap: 8 }}>
            <span style={{ color: "#9ca3af", fontSize: 13 }}>🔍</span>
            <span style={{ color: "#9ca3af", fontSize: 13 }}>Search</span>
          </div>
        </div>

        <div style={{ padding: "24px 32px" }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 16, ...todayHeaderStyle }}>
            <h1 style={{ fontSize: 26, fontWeight: 700, color: "#111827", margin: 0 }}>Today</h1>
          </div>

          <div style={{ ...todayMetricsStyle }}>
            <div style={{ display: "flex", gap: 48, marginBottom: 10 }}>
              <div>
                <div style={{ color: "#6b7280", fontSize: 12, marginBottom: 4 }}>Gross volume</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>€{fmt(grossVol)}</div>
              </div>
              <div>
                <div style={{ color: "#6b7280", fontSize: 12, marginBottom: 4 }}>Yesterday</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>€{fmt(yesterday)}</div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 32, marginBottom: 16, ...todayMetricsStyle }}>
            <div>
              <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 2 }}>EUR balance</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>€{fmt(eurBalance)}</div>
            </div>
            <div style={{ borderLeft: "1px solid #e5e7eb", paddingLeft: 32 }}>
              <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 2 }}>Payouts</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>€{fmt(payouts)}</div>
            </div>
          </div>

          <div style={{ borderTop: "1px solid #e5e7eb", margin: "16px 0" }} />

          <div style={{ marginBottom: 16, ...overviewHeaderStyle }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "#111827", margin: "0 0 14px 0" }}>Your overview</h2>
          </div>

          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: 16, background: "#fff", ...card1Style }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 8 }}>Payments</div>
              <div style={{ display: "flex", height: 10, borderRadius: 5, overflow: "hidden", marginBottom: 12 }}>
                <div style={{ flex: 7, background: "#635BFF" }} />
                <div style={{ flex: 1, background: "#14b8a6" }} />
                <div style={{ flex: 0.3, background: "#ef4444" }} />
              </div>
              <div style={{ fontSize: 12, color: "#374151" }}>Succeeded: €48,320.15</div>
              <div style={{ fontSize: 12, color: "#374151" }}>Refunded: €890.44</div>
              <div style={{ fontSize: 12, color: "#374151" }}>Failed: €156.22</div>
            </div>

            <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: 16, background: "#fff", ...card2Style }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 6 }}>Gross volume</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 2 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>€{fmtInt(gvCard)}</span>
                <span style={{ fontSize: 13, color: "#22c55e", fontWeight: 600 }}>+875%</span>
              </div>
              <div style={{ paddingRight: 40 }}>
                <GrossVolumeChart width={240} height={120} progress={chartProgress} />
              </div>
            </div>

            <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 8, padding: 16, background: "#fff", ...card3Style }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 6 }}>MRR</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 2 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>€{fmtInt(mrrCard)}</span>
                <span style={{ fontSize: 13, color: "#22c55e", fontWeight: 600 }}>+480%</span>
              </div>
              <div style={{ paddingRight: 40 }}>
                <MRRChart width={240} height={120} progress={chartProgress} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChromeFrame({ scale, opacity, chartProgress }) {
  return (
    <div style={{ width: 1600, height: 900, borderRadius: "12px 12px 0 0", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", transform: `scale(${scale})`, opacity, transformOrigin: "center center" }}>
      <div style={{ height: 40, background: "#dee1e6", display: "flex", alignItems: "center", padding: "0 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 16 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((color) => (
            <div key={color} style={{ width: 12, height: 12, borderRadius: "50%", background: color }} />
          ))}
        </div>
        <div style={{ background: "#fff", borderRadius: "6px 6px 0 0", padding: "6px 16px", fontSize: 12, color: "#374151", marginRight: 8, height: 30, display: "flex", alignItems: "center" }}>
          Stripe Dashboard
        </div>
      </div>
      <div style={{ height: "calc(100% - 40px)", overflow: "hidden" }}>
        <StripeDashboard chartProgress={chartProgress} />
      </div>
    </div>
  );
}

export default function StripeDashboardScene() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const frameScale = spring({
    frame,
    fps,
    config: { stiffness: 140, damping: 22 },
    from: 0.97,
    to: 1.0,
  });

  const frameOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

  const chartProgress = interpolate(frame, [20, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <ChromeFrame scale={frameScale} opacity={frameOpacity} chartProgress={chartProgress} />
    </AbsoluteFill>
  );
}
