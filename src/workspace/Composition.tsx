/**
 * MyComposition.tsx
 * MP Bypoll Results 2025 — Cinematic Motion Graphic
 * Built with: Remotion + Recharts
 *
 * Chart library choice: RECHARTS
 *   ✓ Pure React + SVG — every prop is drivable per-frame by Remotion
 *   ✓ Zero canvas — deterministic, frame-accurate rendering
 *   ✓ Rich chart types: Bar, Line, Pie, Radar, Area, Scatter, Composed
 *   ✓ Full control over axes, labels, tooltips, custom shapes
 *   ✓ No animation conflicts — we disable internal animations and drive
 *     all values ourselves through frame-interpolated data slices
 *
 * Install (if not already):
 *   npm install recharts
 *
 * SECTIONS  (30 fps, 300 frames = 10 s)
 *   0–30   Cold Open        — Glitch title reveal
 *  30–78   §1 BarChart      — Grouped bars: winner vs runner-up votes
 *  78–126  §2 PieChart      — Seat share pie + rose highlight
 * 126–174  §3 AreaChart     — Hourly male/female turnout
 * 174–222  §4 RadarChart    — 5-axis ward performance
 * 222–264  §5 ComposedChart — Stacked bars + margin line overlay
 * 264–300  §6 ScatterChart  — Votes vs margin + end card
 */

import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid, Cell,
    ComposedChart,
    LabelList,
    Line,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    ReferenceLine,
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Sector,
    XAxis, YAxis,
    ZAxis
} from 'recharts';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

// ─── Design System ────────────────────────────────────────────────────────────
const BJP = '#F97316';
const INC = '#3B82F6';
const TEAL = '#2bd4c6';
const GOLD = '#ffd166';
const PINK = '#f472b6';
const BLUE = '#60a5fa';
const BG = '#07090f';
const PANEL = 'rgba(12,18,30,0.90)';
const EDGE = 'rgba(255,255,255,0.08)';
const TEXT = '#e9f1ff';
const MUTED = '#5a6b85';
const GRID_C = '#ffffff08';

const FONT_DISPLAY = '"Bebas Neue", Impact, "Arial Narrow", sans-serif';
const FONT_UI = '"Inter", "DM Sans", Arial, sans-serif';

// ─── Easing ──────────────────────────────────────────────────────────────────
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const easeOut3 = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOut4 = (t: number) => 1 - Math.pow(1 - t, 4);
const easeIO3 = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeElastic = (t: number) => {
    if (t === 0 || t === 1) return t;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
};
const easeBack = (t: number) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const ip = (
    f: number,
    [f0, f1]: [number, number],
    [v0, v1]: [number, number],
    ease: (t: number) => number = t => t,
): number => {
    const t = clamp01((f - f0) / Math.max(f1 - f0, 1));
    return v0 + (v1 - v0) * ease(t);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ─── Election Data ────────────────────────────────────────────────────────────
const WARD_DATA = [
    { district: 'Panna', ward: 'Kakarhati', party: 'BJP', winner: 412, rival: 412, margin: 0 },
    { district: 'Indore', ward: 'Gautampura', party: 'BJP', winner: 680, rival: 501, margin: 179 },
    { district: 'Mandla', ward: 'Bichhiya', party: 'INC', winner: 574, rival: 356, margin: 218 },
    { district: 'Shahdol', ward: 'Khand', party: 'INC', winner: 398, rival: 311, margin: 87 },
    { district: 'Bhopal', ward: 'Berasia', party: 'BJP', winner: 892, rival: 578, margin: 314 },
    { district: 'Indore', ward: 'Sanwer', party: 'INC', winner: 530, rival: 413, margin: 117 },
    { district: 'Katni', ward: 'Katni W21', party: 'BJP', winner: 748, rival: 458, margin: 290 },
    { district: 'Rewa', ward: 'Rewa W5', party: 'BJP', winner: 610, rival: 405, margin: 205 },
    { district: 'Sagar', ward: 'Sagar W3', party: 'BJP', winner: 550, rival: 407, margin: 143 },
];

const HOURLY_TURNOUT = [
    { time: '8 AM', male: 12, female: 9 },
    { time: '11 AM', male: 34, female: 27 },
    { time: '1 PM', male: 51, female: 43 },
    { time: '3 PM', male: 63, female: 55 },
    { time: '5 PM', male: 73, female: 66 },
];

const RADAR_DATA = [
    { axis: 'Turnout', Bhopal: 78, Indore: 65, Katni: 70, Mandla: 60 },
    { axis: 'Margin', Bhopal: 92, Indore: 55, Katni: 86, Mandla: 65 },
    { axis: 'Votes', Bhopal: 95, Indore: 72, Katni: 80, Mandla: 61 },
    { axis: 'Competit.', Bhopal: 68, Indore: 80, Katni: 62, Mandla: 72 },
    { axis: 'Coverage', Bhopal: 85, Indore: 70, Katni: 75, Mandla: 68 },
];

const STACKED_DATA = [
    { district: 'Bhopal', bjp: 892, inc: 578 },
    { district: 'Indore', bjp: 680, inc: 943 },
    { district: 'Katni', bjp: 748, inc: 458 },
    { district: 'Panna', bjp: 412, inc: 0 },
    { district: 'Rewa', bjp: 610, inc: 405 },
    { district: 'Sagar', bjp: 550, inc: 407 },
    { district: 'Mandla', bjp: 0, inc: 574 },
    { district: 'Shahdol', bjp: 0, inc: 398 },
];

const PIE_DATA = [
    { name: 'BJP', value: 6, color: BJP },
    { name: 'INC', value: 3, color: INC },
];

const SCATTER_DATA = WARD_DATA
    .filter(w => w.margin > 0)
    .map(w => ({ x: w.winner, y: w.margin, district: w.district, party: w.party, z: w.winner / 10 }));

// ─── Shared UI Components ─────────────────────────────────────────────────────
const Vignette = () => (
    <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 90,
        background: 'radial-gradient(ellipse 85% 85% at 50% 50%, transparent 30%, rgba(0,0,0,0.72) 100%)',
    }} />
);

const FilmGrain = ({ opacity }: { opacity: number }) => (
    <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 91,
        opacity: opacity * 0.038,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundSize: '200px 200px', mixBlendMode: 'overlay',
    }} />
);

const BackGrid = () => (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }}>
        {Array.from({ length: 18 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={`${(i + 1) * 5.26}%`} x2="100%" y2={`${(i + 1) * 5.26}%`} stroke={GRID_C} strokeWidth="1" />
        ))}
        {Array.from({ length: 28 }).map((_, i) => (
            <line key={`v${i}`} x1={`${(i + 1) * 3.57}%`} y1="0" x2={`${(i + 1) * 3.57}%`} y2="100%" stroke={GRID_C} strokeWidth="1" />
        ))}
    </svg>
);

const LightStreak = ({ progress }: { progress: number }) => {
    if (progress <= 0 || progress >= 1) return null;
    return (
        <div style={{
            position: 'absolute', top: 0, bottom: 0,
            left: `${lerp(-8, 108, easeIO3(progress))}%`,
            width: 110, pointerEvents: 'none', zIndex: 200,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.20), transparent)',
            transform: 'skewX(-16deg)',
        }} />
    );
};

const GlassCard = ({ children, style }: {
    children: React.ReactNode; style?: React.CSSProperties;
}) => (
    <div style={{
        background: PANEL,
        border: `1.5px solid ${EDGE}`,
        borderRadius: 24,
        backdropFilter: 'blur(22px)',
        boxShadow: '0 24px 80px rgba(0,0,0,0.55)',
        position: 'relative',
        overflow: 'hidden',
        ...style,
    }}>
        {/* Subtle inner top glow */}
        <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
            pointerEvents: 'none',
        }} />
        {children}
    </div>
);

const ChartHeading = ({ section, title, sub }: { section: string; title: string; sub?: string }) => (
    <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 10, letterSpacing: 5, color: MUTED, textTransform: 'uppercase', marginBottom: 5 }}>
            {section}
        </div>
        <div style={{ fontSize: 28, fontFamily: FONT_DISPLAY, color: TEXT, letterSpacing: 2, lineHeight: 1 }}>
            {title}
        </div>
        {sub && <div style={{ fontSize: 12, color: MUTED, marginTop: 5 }}>{sub}</div>}
    </div>
);

const StatBadge = ({ label, value, color, opacity, translateY }: {
    label: string; value: string; color: string; opacity: number; translateY: number;
}) => (
    <div style={{ textAlign: 'center', opacity, transform: `translateY(${translateY}px)` }}>
        <div style={{ fontSize: 54, fontFamily: FONT_DISPLAY, color, lineHeight: 1, textShadow: `0 0 30px ${color}44` }}>
            {value}
        </div>
        <div style={{ fontSize: 10, color: MUTED, letterSpacing: 3, marginTop: 6 }}>{label}</div>
    </div>
);

const SectionPill = ({ text, f, startF }: { text: string; f: number; startF: number }) => (
    <div style={{
        position: 'absolute', left: 56, top: 34, zIndex: 20,
        fontSize: 10, letterSpacing: 5, color: MUTED, textTransform: 'uppercase',
        opacity: ip(f, [startF, startF + 16], [0, 1], easeOut3),
        display: 'flex', alignItems: 'center', gap: 8,
    }}>
        <div style={{ width: 20, height: 1, background: MUTED }} />
        {text}
    </div>
);

const Disclaimer = () => (
    <div style={{
        position: 'absolute', bottom: 16, left: 0, right: 0,
        textAlign: 'center', fontSize: 10, color: 'rgba(90,107,133,0.45)',
        letterSpacing: 1, zIndex: 5,
    }}>
        MP Urban Local Body Ward By-elections (9 wards) &nbsp;•&nbsp; Count: 10 Jul 2025
    </div>
);

// Custom recharts tick renderers
const CustomXTick = ({ x, y, payload }: any) => (
    <text x={x} y={y + 10} fill={MUTED} fontSize={10} textAnchor="middle" fontFamily={FONT_UI}>
        {payload.value}
    </text>
);

const CustomYTick = ({ x, y, payload }: any) => (
    <text x={x - 6} y={y + 4} fill={MUTED} fontSize={9} textAnchor="end" fontFamily={FONT_UI}>
        {payload.value}
    </text>
);

// Custom bar shape with rounded top + glow
const GlowBar = (props: any) => {
    const { x, y, width, height, fill } = props;
    if (!height || height <= 0) return null;
    return (
        <g>
            {/* Glow halo */}
            <rect x={x - 2} y={y} width={width + 4} height={height}
                fill={fill} opacity={0.12} rx={4} />
            {/* Main bar */}
            <rect x={x} y={y} width={width} height={height}
                fill={fill} rx="4 4 0 0" />
            {/* Shine overlay */}
            <rect x={x} y={y} width={width} height={Math.min(height * 0.4, 30)}
                fill="rgba(255,255,255,0.14)" rx={4} />
        </g>
    );
};

// Custom scatter dot
const GlowDot = (props: any) => {
    const { cx, cy, fill } = props;
    return (
        <g>
            <circle cx={cx} cy={cy} r={14} fill={fill} opacity={0.12} />
            <circle cx={cx} cy={cy} r={6} fill={fill} stroke={BG} strokeWidth={2} />
        </g>
    );
};

// ─── §1 BAR CHART — Ward votes ────────────────────────────────────────────────
const Section1Bar = ({ f }: { f: number }) => {
    const enterO = ip(f, [30, 46], [0, 1], easeOut3);
    const exitO = ip(f, [72, 80], [1, 0], easeIO3);
    const opacity = f < 72 ? enterO : exitO;

    // Drive bar height by interpolating data values per-frame
    const prog = ip(f, [32, 64], [0, 1], easeElastic);
    const animData = WARD_DATA.map(w => ({
        name: w.district,
        Winner: Math.round(w.winner * prog),
        'Runner-up': w.margin > 0 ? Math.round(w.rival * prog) : 0,
        party: w.party,
    }));

    const calloutT = ip(f, [62, 74], [0, 1], easeOut3);

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1120, padding: '40px 48px' }}>
                <ChartHeading section="§1 — BAR CHART" title="WARD VOTE COUNTS" sub="Winner votes vs runner-up votes per ward" />

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 32 }}>
                    <div style={{ flex: 1 }}>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={animData} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}
                                barCategoryGap="22%" barGap={4}>
                                <CartesianGrid vertical={false} stroke={GRID_C} />
                                <XAxis dataKey="name" tick={<CustomXTick />} axisLine={false} tickLine={false} />
                                <YAxis tick={<CustomYTick />} axisLine={false} tickLine={false} domain={[0, 1000]} />
                                <Bar dataKey="Winner" shape={<GlowBar />} isAnimationActive={false} radius={[4, 4, 0, 0]}>
                                    {animData.map((d, i) => (
                                        <Cell key={i} fill={d.party === 'BJP' ? BJP : INC} />
                                    ))}
                                    <LabelList dataKey="Winner" position="top" style={{ fill: TEXT, fontSize: 10, fontFamily: FONT_UI }} />
                                </Bar>
                                <Bar dataKey="Runner-up" fill="rgba(255,255,255,0.12)" isAnimationActive={false} radius={[3, 3, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Callout card */}
                    <div style={{
                        width: 180, paddingTop: 20,
                        opacity: calloutT, transform: `translateX(${(1 - calloutT) * 14}px)`,
                    }}>
                        <div style={{ fontSize: 10, color: MUTED, letterSpacing: 3, marginBottom: 6 }}>HIGHEST VOTES</div>
                        <div style={{ fontSize: 56, fontFamily: FONT_DISPLAY, color: BJP, lineHeight: 1 }}>892</div>
                        <div style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>Bhopal · Berasia W7</div>
                        <div style={{ height: 1, background: EDGE, margin: '14px 0' }} />
                        <div style={{ fontSize: 10, color: MUTED, letterSpacing: 3, marginBottom: 6 }}>UNOPPOSED</div>
                        <div style={{ fontSize: 22, fontFamily: FONT_DISPLAY, color: TEXT }}>PANNA</div>
                        <div style={{ fontSize: 11, color: MUTED }}>Hiralal Adivasi</div>
                    </div>
                </div>

                {/* Legend */}
                <div style={{ display: 'flex', gap: 24, marginTop: 10 }}>
                    {[{ color: BJP, label: 'BJP Winner' }, { color: INC, label: 'INC Winner' }, { color: 'rgba(255,255,255,0.22)', label: 'Runner-up' }].map(({ color, label }) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
                            <span style={{ fontSize: 11, color: MUTED }}>{label}</span>
                        </div>
                    ))}
                </div>
            </GlassCard>
        </div>
    );
};

// ─── §2 PIE CHART — Seat share ────────────────────────────────────────────────

// Custom active pie sector with glow ring
const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
    return (
        <g>
            <Sector cx={cx} cy={cy} innerRadius={innerRadius - 6} outerRadius={outerRadius + 10}
                startAngle={startAngle} endAngle={endAngle} fill={fill} opacity={0.18} />
            <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius}
                startAngle={startAngle} endAngle={endAngle} fill={fill} />
            <text x={cx} y={cy - 18} textAnchor="middle" fill={TEXT} fontSize={46}
                fontFamily={FONT_DISPLAY} dominantBaseline="middle">
                {value}
            </text>
            <text x={cx} y={cy + 22} textAnchor="middle" fill={MUTED} fontSize={13} fontFamily={FONT_UI}>
                {payload.name} &nbsp; {(percent * 100).toFixed(0)}%
            </text>
        </g>
    );
};

const Section2Pie = ({ f }: { f: number }) => {
    const enterO = ip(f, [78, 94], [0, 1], easeOut3);
    const exitO = ip(f, [120, 128], [1, 0], easeIO3);
    const opacity = f < 120 ? enterO : exitO;

    // Drive pie via startAngle sweep
    const sweep = ip(f, [82, 112], [0, 360], easeOut4);
    const activeIdx = f >= 100 ? 0 : -1; // highlight BJP after ~3.3s

    // Animated counts
    const bjpCount = Math.round(ip(f, [82, 110], [0, 6]));
    const incCount = Math.round(ip(f, [86, 112], [0, 3]));

    // Rotate slowly
    const rotDeg = ip(f, [78, 600], [0, 15], t => t);

    const barFillT = ip(f, [90, 112], [0, 1], easeOut3);

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1060, padding: '40px 50px', display: 'flex', gap: 52, alignItems: 'center' }}>

                {/* Pie */}
                <div style={{ flexShrink: 0, transform: `rotate(${rotDeg}deg)`, transformOrigin: '190px 190px' }}>
                    <PieChart width={380} height={380}>
                        <Pie
                            data={PIE_DATA}
                            cx={190} cy={190}
                            innerRadius={90} outerRadius={155}
                            startAngle={90} endAngle={90 - sweep}
                            dataKey="value"
                            activeIndex={activeIdx}
                            activeShape={renderActiveShape}
                            isAnimationActive={false}
                            strokeWidth={0}
                        >
                            {PIE_DATA.map((d, i) => (
                                <Cell key={i} fill={d.color} opacity={0.92} />
                            ))}
                        </Pie>
                    </PieChart>
                </div>

                {/* Right breakdown */}
                <div style={{ flex: 1 }}>
                    <ChartHeading section="§2 — PIE / DONUT CHART" title="PARTY SEAT SHARE" sub="9 urban wards · MP ULB by-election 2025" />

                    {[
                        { party: 'BJP', count: bjpCount, total: 6, color: BJP },
                        { party: 'INC', count: incCount, total: 3, color: INC },
                    ].map(({ party, count, total, color }) => (
                        <div key={party} style={{ marginBottom: 24 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 12, height: 12, borderRadius: 3, background: color, boxShadow: `0 0 10px ${color}` }} />
                                    <span style={{ fontSize: 18, fontWeight: 700, color: TEXT, letterSpacing: 1 }}>{party}</span>
                                </div>
                                <span style={{ fontSize: 58, fontFamily: FONT_DISPLAY, color, lineHeight: 1, textShadow: `0 0 36px ${color}66` }}>
                                    {count}
                                </span>
                            </div>
                            {/* Animated fill bar */}
                            <div style={{ height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.05)', overflow: 'hidden', position: 'relative' }}>
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, bottom: 0,
                                    width: `${(total / 9) * 100 * barFillT}%`,
                                    background: `linear-gradient(90deg, ${color}bb, ${color})`,
                                    borderRadius: 5, boxShadow: `0 0 14px ${color}55`,
                                }} />
                            </div>
                            <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>{((total / 9) * 100).toFixed(1)}% of total seats</div>
                        </div>
                    ))}

                    {f >= 112 && (
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: 8,
                            padding: '9px 20px',
                            background: `${BJP}18`, border: `1px solid ${BJP}44`, borderRadius: 10,
                            opacity: ip(f, [112, 122], [0, 1], easeBack),
                            transform: `translateY(${ip(f, [112, 122], [8, 0])}px)`,
                        }}>
                            <div style={{ width: 6, height: 6, borderRadius: '50%', background: BJP }} />
                            <span style={{ fontSize: 13, color: BJP, fontWeight: 700, letterSpacing: 1 }}>BJP SWEEPS 6 OF 9 WARDS</span>
                        </div>
                    )}
                </div>
            </GlassCard>
        </div>
    );
};

// ─── §3 AREA + LINE CHART — Hourly turnout ───────────────────────────────────
const Section3Area = ({ f }: { f: number }) => {
    const enterO = ip(f, [126, 142], [0, 1], easeOut3);
    const exitO = ip(f, [168, 176], [1, 0], easeIO3);
    const opacity = f < 168 ? enterO : exitO;

    // Reveal data points progressively
    const revealPts = ip(f, [132, 164], [0, 5], easeOut3);
    const visible = Math.ceil(revealPts);
    const animData = HOURLY_TURNOUT.slice(0, visible).map((d, i) => {
        const frac = revealPts - i;
        const t = clamp01(frac);
        return { ...d, male: Math.round(d.male * t), female: Math.round(d.female * t) };
    });

    // Donut for turnout
    const donutT = ip(f, [130, 156], [0, 1], easeOut3);
    const turnoutNum = (69.68 * donutT).toFixed(1);
    const maleNum = (73.01 * donutT).toFixed(1);
    const femaleNum = (66.36 * donutT).toFixed(1);

    const PIE_TURNOUT = [
        { name: 'Voted', value: Math.round(69.68 * donutT), color: TEAL },
        { name: 'Did not vote', value: Math.round((100 - 69.68) * donutT + (1 - donutT) * 100), color: 'rgba(255,255,255,0.06)' },
    ];

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1120, padding: '40px 48px', display: 'flex', gap: 48, alignItems: 'center' }}>

                {/* Left: Donut + stats */}
                <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <ChartHeading section="§3a — DONUT CHART" title="VOTER TURNOUT" />
                    <div style={{ position: 'relative', width: 220, height: 220 }}>
                        <PieChart width={220} height={220}>
                            <Pie data={PIE_TURNOUT} cx={110} cy={110}
                                innerRadius={70} outerRadius={100}
                                startAngle={90} endAngle={-270}
                                dataKey="value" isAnimationActive={false} strokeWidth={0}>
                                {PIE_TURNOUT.map((d, i) => (
                                    <Cell key={i} fill={d.color} />
                                ))}
                            </Pie>
                        </PieChart>
                        {/* Center label */}
                        <div style={{
                            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center',
                        }}>
                            <div style={{ fontSize: 38, fontFamily: FONT_DISPLAY, color: TEAL, lineHeight: 1 }}>
                                {turnoutNum}%
                            </div>
                            <div style={{ fontSize: 9, color: MUTED, letterSpacing: 2, marginTop: 3 }}>TURNOUT</div>
                        </div>
                    </div>

                    {/* Gender split */}
                    <div style={{ display: 'flex', gap: 24, marginTop: 14 }}>
                        {[{ label: 'Male', val: maleNum, color: BLUE }, { label: 'Female', val: femaleNum, color: PINK }].map(({ label, val, color }) => (
                            <div key={label} style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: 28, fontFamily: FONT_DISPLAY, color, lineHeight: 1 }}>{val}%</div>
                                <div style={{ fontSize: 9, color: MUTED, letterSpacing: 2, marginTop: 3 }}>{label.toUpperCase()}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Divider */}
                <div style={{ width: 1, background: EDGE, alignSelf: 'stretch' }} />

                {/* Right: Area chart */}
                <div style={{ flex: 1 }}>
                    <ChartHeading section="§3b — AREA / LINE CHART" title="HOURLY TURNOUT TREND"
                        sub="Cumulative turnout % — polling day 7 Jul 2025" />

                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={animData} margin={{ top: 16, right: 16, left: 0, bottom: 4 }}>
                            <defs>
                                <linearGradient id="gradMale" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={BLUE} stopOpacity={0.35} />
                                    <stop offset="95%" stopColor={BLUE} stopOpacity={0.02} />
                                </linearGradient>
                                <linearGradient id="gradFemale" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={PINK} stopOpacity={0.30} />
                                    <stop offset="95%" stopColor={PINK} stopOpacity={0.02} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke={GRID_C} vertical={false} />
                            <XAxis dataKey="time" tick={<CustomXTick />} axisLine={false} tickLine={false} />
                            <YAxis tick={<CustomYTick />} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                            <Area type="monotone" dataKey="male" name="Male"
                                stroke={BLUE} strokeWidth={2.5} fill="url(#gradMale)"
                                dot={{ r: 4, fill: BLUE, stroke: BG, strokeWidth: 2 }}
                                activeDot={false} isAnimationActive={false} />
                            <Area type="monotone" dataKey="female" name="Female"
                                stroke={PINK} strokeWidth={2.5} fill="url(#gradFemale)"
                                dot={{ r: 4, fill: PINK, stroke: BG, strokeWidth: 2 }}
                                activeDot={false} isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>

                    <div style={{ display: 'flex', gap: 24, marginTop: 10 }}>
                        {[{ color: BLUE, label: 'Male Turnout' }, { color: PINK, label: 'Female Turnout' }].map(({ color, label }) => (
                            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                <div style={{ width: 24, height: 2, borderRadius: 1, background: color }} />
                                <span style={{ fontSize: 11, color: MUTED }}>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </GlassCard>
        </div>
    );
};

// ─── §4 RADAR CHART — Ward performance ───────────────────────────────────────
const Section4Radar = ({ f }: { f: number }) => {
    const enterO = ip(f, [174, 190], [0, 1], easeOut3);
    const exitO = ip(f, [216, 224], [1, 0], easeIO3);
    const opacity = f < 216 ? enterO : exitO;

    const drawT = ip(f, [180, 210], [0, 1], easeElastic);

    // Scale all radar values by drawT
    const animRadar = RADAR_DATA.map(r => ({
        axis: r.axis,
        Bhopal: Math.round(r.Bhopal * drawT),
        Indore: Math.round(r.Indore * drawT),
        Katni: Math.round(r.Katni * drawT),
        Mandla: Math.round(r.Mandla * drawT),
    }));

    const scores = [
        { key: 'Bhopal', color: BJP, avg: 84, party: 'BJP' },
        { key: 'Katni', color: BJP, avg: 75, party: 'BJP' },
        { key: 'Indore', color: INC, avg: 68, party: 'INC' },
        { key: 'Mandla', color: INC, avg: 65, party: 'INC' },
    ];

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1100, padding: '40px 48px', display: 'flex', gap: 52, alignItems: 'center' }}>

                {/* Radar chart */}
                <div style={{ flexShrink: 0 }}>
                    <ChartHeading section="§4 — RADAR CHART" title="WARD PERFORMANCE INDEX" sub="5-axis composite across all districts" />
                    <RadarChart cx={220} cy={210} outerRadius={170} width={440} height={420} data={animRadar}>
                        <PolarGrid stroke="rgba(255,255,255,0.07)" />
                        <PolarAngleAxis dataKey="axis"
                            tick={{ fill: MUTED, fontSize: 11, fontFamily: FONT_UI }} />
                        <PolarRadiusAxis angle={18} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name="Bhopal" dataKey="Bhopal" stroke={BJP} fill={BJP} fillOpacity={0.15} strokeWidth={2} isAnimationActive={false} dot={{ r: 3, fill: BJP }} />
                        <Radar name="Indore" dataKey="Indore" stroke={INC} fill={INC} fillOpacity={0.12} strokeWidth={2} isAnimationActive={false} dot={{ r: 3, fill: INC }} />
                        <Radar name="Katni" dataKey="Katni" stroke={TEAL} fill={TEAL} fillOpacity={0.10} strokeWidth={2} isAnimationActive={false} dot={{ r: 3, fill: TEAL }} />
                        <Radar name="Mandla" dataKey="Mandla" stroke={GOLD} fill={GOLD} fillOpacity={0.10} strokeWidth={2} isAnimationActive={false} dot={{ r: 3, fill: GOLD }} />
                    </RadarChart>
                </div>

                {/* Score cards */}
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: MUTED, marginBottom: 24, lineHeight: 1.7 }}>
                        Composite performance across voter turnout, win margin, total votes, competitiveness, and media coverage for each ward.
                    </div>
                    {[
                        { key: 'Bhopal', color: BJP, avg: 84, party: 'BJP' },
                        { key: 'Katni', color: TEAL, avg: 75, party: 'BJP' },
                        { key: 'Indore', color: INC, avg: 68, party: 'INC' },
                        { key: 'Mandla', color: GOLD, avg: 65, party: 'INC' },
                    ].map(({ key, color, avg, party }, i) => {
                        const entryT = ip(f, [182 + i * 8, 202 + i * 8], [0, 1], easeBack);
                        return (
                            <div key={key} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '12px 18px', borderRadius: 12, marginBottom: 10,
                                background: `${color}0e`, border: `1.5px solid ${color}28`,
                                opacity: entryT, transform: `translateX(${(1 - entryT) * 24}px)`,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: 2, background: color, boxShadow: `0 0 8px ${color}` }} />
                                    <span style={{ fontSize: 18, fontWeight: 700, color: TEXT }}>{key}</span>
                                    <span style={{
                                        fontSize: 10, color, letterSpacing: 1,
                                        background: `${color}18`, padding: '2px 8px', borderRadius: 4,
                                    }}>{party}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                                    <span style={{ fontSize: 36, fontFamily: FONT_DISPLAY, color }}>{Math.round(avg * drawT)}</span>
                                    <span style={{ fontSize: 12, color: MUTED }}>/100</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </GlassCard>
        </div>
    );
};

// ─── §5 COMPOSED CHART — Stacked bars + line ─────────────────────────────────
const Section5Composed = ({ f }: { f: number }) => {
    const enterO = ip(f, [222, 238], [0, 1], easeOut3);
    const exitO = ip(f, [258, 266], [1, 0], easeIO3);
    const opacity = f < 258 ? enterO : exitO;

    const fillT = ip(f, [226, 256], [0, 1], easeElastic);

    const animData = STACKED_DATA.map(d => ({
        district: d.district,
        BJP: Math.round(d.bjp * fillT),
        INC: Math.round(d.inc * fillT),
        Total: Math.round((d.bjp + d.inc) * fillT),
    }));

    const bjpTotal = STACKED_DATA.reduce((a, d) => a + d.bjp, 0);
    const incTotal = STACKED_DATA.reduce((a, d) => a + d.inc, 0);
    const totalsT = ip(f, [248, 262], [0, 1], easeOut3);

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1120, padding: '40px 48px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <ChartHeading section="§5 — COMPOSED CHART (Stacked Bar + Line)" title="DISTRICT VOTE DISTRIBUTION"
                        sub="Stacked BJP + INC votes per district, with total vote line overlay" />

                    {/* Running totals */}
                    <div style={{ display: 'flex', gap: 28, opacity: totalsT, transform: `translateY(${(1 - totalsT) * -8}px)` }}>
                        {[{ party: 'BJP', total: bjpTotal, color: BJP }, { party: 'INC', total: incTotal, color: INC }].map(({ party, total, color }) => (
                            <div key={party} style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: 9, color: MUTED, letterSpacing: 3 }}>{party} TOTAL</div>
                                <div style={{ fontSize: 34, fontFamily: FONT_DISPLAY, color }}>{Math.round(total * fillT).toLocaleString()}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={animData} margin={{ top: 16, right: 20, left: 10, bottom: 4 }}>
                        <defs>
                            <linearGradient id="bjpGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={BJP} stopOpacity={1} />
                                <stop offset="100%" stopColor={BJP} stopOpacity={0.75} />
                            </linearGradient>
                            <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={INC} stopOpacity={1} />
                                <stop offset="100%" stopColor={INC} stopOpacity={0.75} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid stroke={GRID_C} vertical={false} />
                        <XAxis dataKey="district" tick={<CustomXTick />} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="left" tick={<CustomYTick />} axisLine={false} tickLine={false} domain={[0, 1800]} />
                        <YAxis yAxisId="right" orientation="right" tick={<CustomYTick />} axisLine={false} tickLine={false} domain={[0, 1800]} />
                        <Bar yAxisId="left" dataKey="BJP" stackId="a" fill="url(#bjpGrad)" isAnimationActive={false} radius={[0, 0, 0, 0]}>
                            <LabelList dataKey="BJP" position="inside" style={{ fill: 'rgba(255,255,255,0.6)', fontSize: 9, fontFamily: FONT_UI }} formatter={(v: number) => v > 100 ? v : ''} />
                        </Bar>
                        <Bar yAxisId="left" dataKey="INC" stackId="a" fill="url(#incGrad)" isAnimationActive={false} radius={[4, 4, 0, 0]}>
                            <LabelList dataKey="INC" position="inside" style={{ fill: 'rgba(255,255,255,0.6)', fontSize: 9, fontFamily: FONT_UI }} formatter={(v: number) => v > 100 ? v : ''} />
                        </Bar>
                        <Line yAxisId="right" type="monotone" dataKey="Total" stroke={TEAL} strokeWidth={2.5}
                            dot={{ r: 5, fill: TEAL, stroke: BG, strokeWidth: 2 }} isAnimationActive={false}
                            strokeDasharray="0" />
                    </ComposedChart>
                </ResponsiveContainer>

                <div style={{ display: 'flex', gap: 24, marginTop: 10 }}>
                    {[{ color: BJP, label: 'BJP Votes' }, { color: INC, label: 'INC Votes' }, { color: TEAL, label: 'Total (line)' }].map(({ color, label }) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <div style={{ width: 20, height: 3, borderRadius: 2, background: color }} />
                            <span style={{ fontSize: 11, color: MUTED }}>{label}</span>
                        </div>
                    ))}
                </div>
            </GlassCard>
        </div>
    );
};

// ─── §6 SCATTER CHART + END CARD ─────────────────────────────────────────────
const Section6End = ({ f }: { f: number }) => {
    const enterO = ip(f, [264, 280], [0, 1], easeOut3);
    const scaleV = ip(f, [264, 278], [0.96, 1.0], easeBack);
    const fadeOut = ip(f, [292, 300], [0, 1], easeIO3);

    const dotT = ip(f, [270, 292], [0, 1], easeElastic);
    const visibleDots = Math.round(dotT * SCATTER_DATA.length);
    const animScatter = SCATTER_DATA.slice(0, visibleDots);

    const statsT = [264, 270, 276, 282].map(start =>
        ip(f, [start, start + 14], [0, 1], easeBack)
    );

    return (
        <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: enterO, transform: `scale(${scaleV})`,
        }}>
            <GlassCard style={{ width: 1110, padding: '46px 56px' }}>

                {/* Top stat row */}
                <div style={{ display: 'flex', gap: 28, justifyContent: 'center', marginBottom: 34 }}>
                    {[
                        { label: 'BJP WINS', value: '6', color: BJP },
                        { label: 'INC WINS', value: '3', color: INC },
                        { label: 'TURNOUT', value: '69.7%', color: TEAL },
                        { label: 'TOTAL WARDS', value: '9', color: GOLD },
                    ].map(({ label, value, color }, i) => (
                        <StatBadge key={label} label={label} value={value} color={color}
                            opacity={statsT[i]} translateY={(1 - statsT[i]) * 14} />
                    ))}
                </div>

                <div style={{ height: 1, background: EDGE, marginBottom: 30 }} />

                {/* Bottom: scatter + title */}
                <div style={{ display: 'flex', gap: 44, alignItems: 'center' }}>

                    {/* Scatter chart */}
                    <div style={{ flex: 1 }}>
                        <ChartHeading section="§6 — SCATTER CHART" title="VOTES vs WIN MARGIN"
                            sub="Each dot = one ward. Size ∝ votes cast." />
                        <ResponsiveContainer width="100%" height={250}>
                            <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                                <CartesianGrid stroke={GRID_C} />
                                <XAxis type="number" dataKey="x" name="Winner Votes"
                                    tick={<CustomXTick />} axisLine={false} tickLine={false}
                                    label={{ value: 'Winner Votes →', position: 'insideBottom', offset: -4, fill: MUTED, fontSize: 10 }} />
                                <YAxis type="number" dataKey="y" name="Margin"
                                    tick={<CustomYTick />} axisLine={false} tickLine={false}
                                    label={{ value: '← Margin', angle: -90, position: 'insideLeft', fill: MUTED, fontSize: 10 }} />
                                <ZAxis type="number" dataKey="z" range={[60, 300]} />
                                {/* BJP dots */}
                                <Scatter
                                    name="BJP"
                                    data={animScatter.filter(d => d.party === 'BJP')}
                                    fill={BJP} isAnimationActive={false} shape={<GlowDot />}
                                />
                                {/* INC dots */}
                                <Scatter
                                    name="INC"
                                    data={animScatter.filter(d => d.party === 'INC')}
                                    fill={INC} isAnimationActive={false} shape={<GlowDot />}
                                />
                                {/* Trend reference line (diagonal) */}
                                <ReferenceLine
                                    segment={[{ x: 380, y: 80 }, { x: 900, y: 320 }]}
                                    stroke="rgba(255,255,255,0.07)" strokeWidth={1.5} strokeDasharray="6 4"
                                />
                            </ScatterChart>
                        </ResponsiveContainer>
                        <div style={{ display: 'flex', gap: 20, marginTop: 8 }}>
                            {[{ color: BJP, label: 'BJP Ward' }, { color: INC, label: 'INC Ward' }].map(({ color, label }) => (
                                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
                                    <span style={{ fontSize: 11, color: MUTED }}>{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Final title */}
                    <div style={{ width: 280, textAlign: 'center', flexShrink: 0 }}>
                        <div style={{ fontSize: 11, letterSpacing: 6, color: MUTED, marginBottom: 16 }}>FINAL SUMMARY</div>
                        <div style={{
                            fontSize: 84, fontFamily: FONT_DISPLAY, color: TEXT, lineHeight: 0.88,
                            letterSpacing: 3, textShadow: '0 0 60px rgba(100,160,255,0.18)',
                        }}>
                            MP<br />BYPOLL<br />2025
                        </div>
                        <div style={{
                            height: 2, margin: '20px auto', width: 180,
                            background: `linear-gradient(90deg, transparent, ${BJP}, ${INC}, transparent)`,
                        }} />
                        <div style={{ fontSize: 13, color: MUTED, letterSpacing: 2, lineHeight: 1.8 }}>
                            VOTE: 7 JUL 2025<br />COUNT: 10 JUL 2025
                        </div>
                    </div>
                </div>
            </GlassCard>

            {/* Fade to black */}
            <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: fadeOut, pointerEvents: 'none', zIndex: 400 }} />
        </div>
    );
};

// ─── ROOT COMPOSITION ─────────────────────────────────────────────────────────
export const MyComposition = () => {
    const f = useCurrentFrame();

    // Ambient layers
    const grainO = ip(f, [0, 8], [0, 1]);
    const streak1 = ip(f, [0, 18], [0, 1], easeIO3);
    const streak2 = ip(f, [288, 300], [0, 1], easeIO3);

    // Cold open text
    const titleO = ip(f, [8, 26], [0, 1], easeOut3);
    const titleSc = 0.97 + 0.03 * ip(f, [10, 30], [0, 1], easeElastic);
    const chipO = ip(f, [18, 30], [0, 1], easeOut3);
    const chipX = ip(f, [18, 30], [28, 0], easeOut3);
    const glitchO = ip(f, [5, 20], [0, 1], easeOut3) * (1 - ip(f, [20, 30], [0, 1]));

    // Section flashes
    const flashBlack = (() => {
        if (f < 5) return ip(f, [0, 5], [1, 0]);
        for (const t of [30, 78, 126, 174, 222, 264]) {
            if (f >= t - 2 && f < t + 4) {
                const x = (f - (t - 2)) / 6;
                return x < 0.5 ? x * 2 : (1 - x) * 2;
            }
        }
        return 0;
    })();

    // Section boolean gates
    const s1 = f >= 26 && f < 82;
    const s2 = f >= 74 && f < 130;
    const s3 = f >= 122 && f < 178;
    const s4 = f >= 170 && f < 228;
    const s5 = f >= 218 && f < 268;
    const s6 = f >= 260;

    return (
        <AbsoluteFill style={{ background: BG, overflow: 'hidden', fontFamily: FONT_UI }}>

            {/* ── Ambient ── */}
            <BackGrid />
            <FilmGrain opacity={grainO} />
            <Vignette />
            <LightStreak progress={streak1} />
            {f >= 288 && <LightStreak progress={streak2} />}

            {/* ── Glitch scan lines (cold open) ── */}
            {f >= 5 && f < 30 && [0.22, 0.47, 0.68, 0.83].map((frac, i) => (
                <div key={i} style={{
                    position: 'absolute', left: 0, right: 0, height: 1,
                    top: `${frac * 100}%`,
                    background: `rgba(255,255,255,${0.10 * glitchO})`,
                    transform: `translateX(${Math.sin(f * 0.9 + i) * 11}px)`,
                    pointerEvents: 'none', zIndex: 155,
                }} />
            ))}

            {/* ── §0 Cold Open ── */}
            {f < 38 && (
                <div style={{
                    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', zIndex: 10,
                    opacity: ip(f, [28, 40], [1, 0], easeIO3),
                }}>
                    <div style={{ opacity: titleO, transform: `scale(${titleSc})`, textAlign: 'center' }}>
                        <div style={{ fontSize: 18, letterSpacing: 20, color: MUTED, textTransform: 'uppercase', marginBottom: 10 }}>
                            MADHYA PRADESH
                        </div>
                        <div style={{
                            fontSize: 104, fontFamily: FONT_DISPLAY, color: TEXT,
                            letterSpacing: 5, lineHeight: 0.88,
                            textShadow: '0 0 90px rgba(100,180,255,0.20)',
                        }}>
                            BYPOLL<br />RESULTS
                        </div>
                        <div style={{ fontSize: 62, fontFamily: FONT_DISPLAY, color: BJP, letterSpacing: 12, marginTop: 12 }}>
                            2025
                        </div>
                    </div>
                    {/* Timestamp chip */}
                    <div style={{
                        marginTop: 36, opacity: chipO, transform: `translateX(${chipX}px)`,
                        background: 'rgba(255,255,255,0.05)', border: `1px solid ${EDGE}`,
                        borderRadius: 999, padding: '8px 26px', fontSize: 13, color: MUTED, letterSpacing: 3,
                    }}>
                        COUNTED: 10 JUL 2025
                    </div>
                </div>
            )}

            {/* ── Chart sections ── */}
            {s1 && <Section1Bar f={f} />}
            {s2 && <Section2Pie f={f} />}
            {s3 && <Section3Area f={f} />}
            {s4 && <Section4Radar f={f} />}
            {s5 && <Section5Composed f={f} />}
            {s6 && <Section6End f={f} />}

            {/* ── Section pills ── */}
            {f >= 30 && f < 78 && <SectionPill text="01 / BAR CHART" f={f} startF={30} />}
            {f >= 78 && f < 126 && <SectionPill text="02 / PIE CHART" f={f} startF={78} />}
            {f >= 126 && f < 174 && <SectionPill text="03 / AREA + LINE CHART" f={f} startF={126} />}
            {f >= 174 && f < 222 && <SectionPill text="04 / RADAR CHART" f={f} startF={174} />}
            {f >= 222 && f < 264 && <SectionPill text="05 / COMPOSED CHART" f={f} startF={222} />}
            {f >= 264 && <SectionPill text="06 / SCATTER CHART" f={f} startF={264} />}

            {/* ── Footer disclaimer ── */}
            {f >= 30 && f < 264 && <Disclaimer />}

            {/* ── Section flash ── */}
            <div style={{
                position: 'absolute', inset: 0, background: '#000',
                opacity: flashBlack, pointerEvents: 'none', zIndex: 350,
            }} />
        </AbsoluteFill>
    );
};