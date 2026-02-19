/**
 * MyComposition.tsx
 * MP Bypoll Results 2025 — Cinematic Data Viz Motion Graphic
 * 10 seconds · 30 fps · 300 frames
 *
 * SECTION BREAKDOWN
 * 0–30   Cold Open          Title card glitch reveal
 * 30–75  §1 Bar Chart       Grouped vertical bars — votes per ward
 * 75–120 §2 Pie Chart       Party seat share (BJP 6 / INC 3)
 * 120–165 §3 Donut + Line   Turnout donut + gender line trend
 * 165–210 §4 Radar Chart    Multi-axis ward performance
 * 210–255 §5 Stacked Bar    Cumulative vote share per district
 * 255–300 §6 End Card       Summary + scatter margin plot
 */

import { AbsoluteFill, useCurrentFrame } from 'remotion';

// ─── Design tokens ───────────────────────────────────────────────────────────
const BJP = '#F97316';
const INC = '#3B82F6';
const TEAL = '#2bd4c6';
const GOLD = '#ffd166';
const BG = '#07090f';
const PANEL = 'rgba(12,18,30,0.85)';
const EDGE = 'rgba(255,255,255,0.07)';
const TEXT = '#e9f1ff';
const MUTED = '#5a6b85';
const GRID = 'rgba(255,255,255,0.04)';

const FONT_DISPLAY = '"Bebas Neue", "Impact", "Arial Narrow", Arial, sans-serif';
const FONT_UI = '"Inter", "DM Sans", Arial, sans-serif';

// ─── Easing helpers ──────────────────────────────────────────────────────────
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const easeOut3 = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIO3 = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeElastic = (t: number) => {
    const c4 = (2 * Math.PI) / 3;
    if (t === 0) return 0;
    if (t === 1) return 1;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
};
const easeOvershoot = (t: number) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const ip = (
    f: number,
    range: [number, number],
    output: [number, number],
    ease: (t: number) => number = (t) => t,
): number => {
    const t = clamp01((f - range[0]) / Math.max(range[1] - range[0], 1));
    return output[0] + (output[1] - output[0]) * ease(t);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ─── Data ────────────────────────────────────────────────────────────────────
interface Ward {
    district: string;
    ward: string;
    party: 'BJP' | 'INC';
    winner: string;
    votes: number;
    rival: number;
    margin: number | null;
}

const WARDS: Ward[] = [
    { district: 'Panna', ward: 'Kakarhati W13', party: 'BJP', winner: 'Hiralal Adivasi', votes: 412, rival: 412, margin: null },
    { district: 'Indore', ward: 'Gautampura W15', party: 'BJP', winner: 'Shankarlal', votes: 680, rival: 501, margin: 179 },
    { district: 'Mandla', ward: 'Bichhiya W13', party: 'INC', winner: 'Rajkumari Dhurve', votes: 574, rival: 356, margin: 218 },
    { district: 'Shahdol', ward: 'Khand W8', party: 'INC', winner: 'Shashidhar Tripathi', votes: 398, rival: 311, margin: 87 },
    { district: 'Bhopal', ward: 'Berasia W7', party: 'BJP', winner: 'Shayesta Sultan', votes: 892, rival: 578, margin: 314 },
    { district: 'Indore', ward: 'Sanwer W7', party: 'INC', winner: 'Hasina', votes: 530, rival: 413, margin: 117 },
    { district: 'Katni', ward: 'Katni W21', party: 'BJP', winner: 'Sunita Patel', votes: 748, rival: 458, margin: 290 },
    { district: 'Rewa', ward: 'Rewa W5', party: 'BJP', winner: 'Anjali Singh', votes: 610, rival: 405, margin: 205 },
    { district: 'Sagar', ward: 'Sagar W3', party: 'BJP', winner: 'Mahesh Gupta', votes: 550, rival: 407, margin: 143 },
];

const TURNOUT_BY_HOUR = [
    { label: '8AM', male: 12, female: 9 },
    { label: '11AM', male: 34, female: 27 },
    { label: '1PM', male: 51, female: 43 },
    { label: '3PM', male: 63, female: 55 },
    { label: '5PM', male: 73, female: 66 },
];

const RADAR_AXES = ['Turnout', 'Margin', 'Votes', 'Compet.', 'Coverage'];
const RADAR_DATA = [
    { label: 'Bhopal', color: BJP, scores: [78, 92, 95, 68, 85] },
    { label: 'Indore', color: INC, scores: [65, 55, 72, 80, 70] },
    { label: 'Katni', color: BJP, scores: [70, 86, 80, 62, 75] },
    { label: 'Mandla', color: INC, scores: [60, 65, 61, 72, 68] },
];

const DIST_STACKED = [
    { district: 'Bhopal', bjp: 892, inc: 578 },
    { district: 'Indore', bjp: 680, inc: 943 },
    { district: 'Katni', bjp: 748, inc: 458 },
    { district: 'Panna', bjp: 412, inc: 0 },
    { district: 'Rewa', bjp: 610, inc: 405 },
    { district: 'Sagar', bjp: 550, inc: 407 },
    { district: 'Mandla', bjp: 0, inc: 574 },
    { district: 'Shahdol', bjp: 0, inc: 398 },
];

// ─── Shared UI ───────────────────────────────────────────────────────────────
const Vignette = () => (
    <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 90,
        background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 35%, rgba(0,0,0,0.70) 100%)',
    }} />
);

const Grain = ({ opacity }: { opacity: number }) => (
    <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 91,
        opacity: opacity * 0.038,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundSize: '200px 200px', mixBlendMode: 'overlay',
    }} />
);

const GridLines = ({ opacity }: { opacity: number }) => (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, opacity }}>
        {Array.from({ length: 20 }).map((_, i) => (
            <div key={`h${i}`} style={{ position: 'absolute', left: 0, right: 0, height: 1, top: `${(i + 1) * 5}%`, background: GRID }} />
        ))}
        {Array.from({ length: 32 }).map((_, i) => (
            <div key={`v${i}`} style={{ position: 'absolute', top: 0, bottom: 0, width: 1, left: `${(i + 1) * 3.125}%`, background: GRID }} />
        ))}
    </div>
);

const Streak = ({ t }: { t: number }) => {
    if (t <= 0 || t >= 1) return null;
    return (
        <div style={{
            position: 'absolute', top: 0, bottom: 0,
            left: `${lerp(-8, 108, easeIO3(t))}%`,
            width: 100, pointerEvents: 'none', zIndex: 200,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
            transform: 'skewX(-18deg)',
        }} />
    );
};

const GlassCard = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
    <div style={{ background: PANEL, border: `1.5px solid ${EDGE}`, borderRadius: 22, backdropFilter: 'blur(20px)', ...style }}>
        {children}
    </div>
);

const ChartTitle = ({ label, sub }: { label: string; sub?: string }) => (
    <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 10, letterSpacing: 5, color: MUTED, textTransform: 'uppercase', marginBottom: 6 }}>{sub ?? 'MP BYPOLLS 2025'}</div>
        <div style={{ fontSize: 26, fontFamily: FONT_DISPLAY, color: TEXT, letterSpacing: 2 }}>{label}</div>
    </div>
);

const LegendRow = ({ items }: { items: { color: string; label: string }[] }) => (
    <div style={{ display: 'flex', gap: 20, marginTop: 14 }}>
        {items.map(({ color, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
                <span style={{ fontSize: 11, color: MUTED, letterSpacing: 1 }}>{label}</span>
            </div>
        ))}
    </div>
);

const Footer = () => (
    <div style={{
        position: 'absolute', bottom: 18, left: 0, right: 0,
        textAlign: 'center', fontSize: 10, color: 'rgba(90,107,133,0.50)', letterSpacing: 1, zIndex: 5,
    }}>
        MP Urban Local Body Ward By-elections (9 wards) &nbsp;•&nbsp; Count: 10 Jul 2025
    </div>
);

const SectionTag = ({ text, f, startF }: { text: string; f: number; startF: number }) => (
    <div style={{
        position: 'absolute', left: 60, top: 36, zIndex: 20,
        fontSize: 10, letterSpacing: 5, color: MUTED, textTransform: 'uppercase',
        opacity: ip(f, [startF, startF + 16], [0, 1], easeOut3),
    }}>
        {text}
    </div>
);

// ─── §1 VERTICAL BAR CHART ───────────────────────────────────────────────────
const BarChart = ({ f }: { f: number }) => {
    const CHART_H = 280;
    const MAX_V = 950;
    const enterO = ip(f, [30, 48], [0, 1], easeOut3);
    const exitO = ip(f, [70, 78], [1, 0], easeIO3);
    const opacity = f < 70 ? enterO : exitO;

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1100, padding: '40px 50px' }}>
                <ChartTitle label="WARD VOTE COUNTS" sub="§1 — GROUPED BAR CHART" />

                <div style={{ position: 'relative', height: CHART_H, display: 'flex', alignItems: 'flex-end', gap: 10 }}>
                    {/* Y-axis grid */}
                    {[0, 25, 50, 75, 100].map((pct) => (
                        <div key={pct} style={{
                            position: 'absolute', left: 0, right: 0,
                            bottom: (pct / 100) * CHART_H,
                            borderTop: `1px dashed rgba(255,255,255,0.05)`,
                        }}>
                            <span style={{ position: 'absolute', left: 0, top: -14, fontSize: 9, color: MUTED }}>
                                {Math.round((pct / 100) * MAX_V)}
                            </span>
                        </div>
                    ))}

                    {WARDS.map((w, i) => {
                        const delay = 32 + i * 3;
                        const fillT = ip(f, [delay, delay + 22], [0, 1], easeElastic);
                        const winH = (w.votes / MAX_V) * CHART_H * fillT;
                        const rivH = (w.rival / MAX_V) * CHART_H * fillT;
                        const col = w.party === 'BJP' ? BJP : INC;
                        const labT = ip(f, [delay + 18, delay + 30], [0, 1], easeOut3);
                        return (
                            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                                <div style={{ fontSize: 10, fontWeight: 700, color: col, opacity: labT, transform: `translateY(${(1 - labT) * 5}px)` }}>
                                    {w.votes}
                                </div>
                                <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: CHART_H }}>
                                    {/* Winner bar */}
                                    <div style={{
                                        width: 28, height: winH, borderRadius: '4px 4px 0 0',
                                        background: `linear-gradient(180deg, ${col}, ${col}99)`,
                                        boxShadow: `0 0 20px ${col}44`,
                                        position: 'relative', overflow: 'hidden',
                                    }}>
                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, transparent 55%)' }} />
                                    </div>
                                    {/* Rival bar */}
                                    {w.rival !== w.votes && (
                                        <div style={{ width: 20, height: rivH, borderRadius: '4px 4px 0 0', background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.11)' }} />
                                    )}
                                </div>
                                <div style={{ fontSize: 9, color: MUTED, textAlign: 'center', lineHeight: 1.3, marginTop: 4 }}>
                                    {w.district}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <LegendRow items={[{ color: BJP, label: 'BJP — Winner' }, { color: INC, label: 'INC — Winner' }, { color: 'rgba(255,255,255,0.18)', label: 'Runner-up' }]} />

                {/* Callout: highest bar */}
                {f >= 60 && f < 75 && (
                    <div style={{
                        position: 'absolute', right: 50, top: 42,
                        opacity: ip(f, [60, 72], [0, 1], easeOut3),
                        transform: `translateY(${ip(f, [60, 72], [10, 0])}px)`,
                    }}>
                        <div style={{ fontSize: 10, color: MUTED, letterSpacing: 3 }}>HIGHEST VOTES</div>
                        <div style={{ fontSize: 38, fontFamily: FONT_DISPLAY, color: BJP }}>892</div>
                        <div style={{ fontSize: 11, color: MUTED }}>Bhopal · Berasia W7</div>
                    </div>
                )}
            </GlassCard>
        </div>
    );
};

// ─── §2 PIE CHART ────────────────────────────────────────────────────────────
const PieChart = ({ f }: { f: number }) => {
    const enterO = ip(f, [75, 90], [0, 1], easeOut3);
    const exitO = ip(f, [115, 123], [1, 0], easeIO3);
    const opacity = f < 115 ? enterO : exitO;

    const drawT = ip(f, [82, 108], [0, 1], easeOut3);
    const rot = ip(f, [75, 300], [0, 10], (t) => t);

    const CX = 160, CY = 160, R = 130, IR = 80;

    const describeArc = (startDeg: number, endDeg: number) => {
        if (Math.abs(endDeg - startDeg) < 0.01) return '';
        const toRad = (d: number) => (d - 90) * Math.PI / 180;
        const x1 = CX + R * Math.cos(toRad(startDeg)), y1 = CY + R * Math.sin(toRad(startDeg));
        const x2 = CX + R * Math.cos(toRad(endDeg)), y2 = CY + R * Math.sin(toRad(endDeg));
        const xi1 = CX + IR * Math.cos(toRad(endDeg)), yi1 = CY + IR * Math.sin(toRad(endDeg));
        const xi2 = CX + IR * Math.cos(toRad(startDeg)), yi2 = CY + IR * Math.sin(toRad(startDeg));
        const large = (endDeg - startDeg) > 180 ? 1 : 0;
        return `M${x1},${y1} A${R},${R} 0 ${large},1 ${x2},${y2} L${xi1},${yi1} A${IR},${IR} 0 ${large},0 ${xi2},${yi2} Z`;
    };

    const bjpAngle = (6 / 9) * 360;
    const incAngle = (3 / 9) * 360;
    const bjpPath = describeArc(0, bjpAngle * drawT);
    const incPath = describeArc(bjpAngle, bjpAngle + incAngle * drawT);
    const bjpCount = Math.round(ip(f, [82, 108], [0, 6]));
    const incCount = Math.round(ip(f, [82, 108], [0, 3]));

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1000, padding: '40px 50px', display: 'flex', gap: 60, alignItems: 'center' }}>

                {/* Donut SVG */}
                <div style={{ flexShrink: 0, position: 'relative' }}>
                    <svg width={320} height={320} viewBox="0 0 320 320" style={{ transform: `rotate(${rot}deg)`, transformOrigin: '160px 160px' }}>
                        <circle cx={CX} cy={CY} r={(R + IR) / 2} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={R - IR} />
                        {bjpPath && <path d={bjpPath} fill={BJP} opacity={0.92} />}
                        {bjpPath && <path d={describeArc(0, Math.min(bjpAngle * drawT, 55))} fill="rgba(255,255,255,0.09)" />}
                        {incPath && <path d={incPath} fill={INC} opacity={0.92} />}
                        <circle cx={CX} cy={CY} r={IR} fill={PANEL} />
                    </svg>
                    <div style={{
                        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center',
                        transform: `rotate(${-rot}deg)`,
                    }}>
                        <div style={{ fontSize: 13, color: MUTED, letterSpacing: 2, marginBottom: 4 }}>SEATS WON</div>
                        <div style={{ fontSize: 52, fontFamily: FONT_DISPLAY, color: TEXT, lineHeight: 1 }}>9</div>
                        <div style={{ fontSize: 11, color: MUTED }}>TOTAL WARDS</div>
                    </div>
                </div>

                {/* Right panel */}
                <div style={{ flex: 1 }}>
                    <ChartTitle label="PARTY SEAT SHARE" sub="§2 — PIE / DONUT CHART" />
                    {[
                        { party: 'BJP', count: bjpCount, total: 6, color: BJP, pct: '66.7%' },
                        { party: 'INC', count: incCount, total: 3, color: INC, pct: '33.3%' },
                    ].map(({ party, count, total, color, pct }) => (
                        <div key={party} style={{ marginBottom: 26 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 12, height: 12, borderRadius: 3, background: color }} />
                                    <span style={{ fontSize: 20, fontWeight: 700, color: TEXT }}>{party}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                                    <span style={{ fontSize: 56, fontFamily: FONT_DISPLAY, color, lineHeight: 1, textShadow: `0 0 35px ${color}55` }}>{count}</span>
                                    <span style={{ fontSize: 13, color: MUTED }}>of 9</span>
                                </div>
                            </div>
                            <div style={{ height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.05)', overflow: 'hidden', position: 'relative' }}>
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, bottom: 0,
                                    width: `${(count / 9) * 100}%`,
                                    background: `linear-gradient(90deg, ${color}cc, ${color})`,
                                    borderRadius: 5, boxShadow: `0 0 14px ${color}55`,
                                }} />
                            </div>
                            <div style={{ fontSize: 12, color: MUTED, marginTop: 5 }}>{pct} of total seats</div>
                        </div>
                    ))}
                    {f >= 108 && (
                        <div style={{
                            display: 'inline-block', padding: '8px 20px',
                            background: `${BJP}18`, border: `1px solid ${BJP}44`, borderRadius: 10,
                            opacity: ip(f, [108, 118], [0, 1], easeOut3),
                            transform: `translateY(${ip(f, [108, 118], [8, 0])}px)`,
                        }}>
                            <span style={{ fontSize: 13, color: BJP, fontWeight: 700, letterSpacing: 1 }}>BJP WINS 6 OF 9 WARDS ✓</span>
                        </div>
                    )}
                </div>
            </GlassCard>
        </div>
    );
};

// ─── §3 DONUT + LINE CHART ───────────────────────────────────────────────────
const DonutLine = ({ f }: { f: number }) => {
    const enterO = ip(f, [120, 135], [0, 1], easeOut3);
    const exitO = ip(f, [160, 168], [1, 0], easeIO3);
    const opacity = f < 160 ? enterO : exitO;

    const donutT = ip(f, [126, 152], [0, 1], easeOut3);
    const lineT = ip(f, [136, 162], [0, 1], easeOut3);

    const turnoutPct = 69.68 * donutT;
    const malePct = 73.01 * donutT;
    const femalePct = 66.36 * donutT;

    // Line chart geometry
    const LW = 460, LH = 190;
    const pad = { l: 44, r: 20, t: 20, b: 38 };
    const iW = LW - pad.l - pad.r;
    const iH = LH - pad.t - pad.b;
    const N = TURNOUT_BY_HOUR.length;

    const ptX = (i: number) => pad.l + (i / (N - 1)) * iW;
    const ptY = (pct: number) => pad.t + (1 - pct / 100) * iH;

    const buildPath = (vals: number[], reveal: number) => {
        const visible = Math.max(1, Math.round(reveal * (N - 1)));
        const pts = vals.slice(0, visible + 1).map((v, i) => ({ x: ptX(i), y: ptY(v) }));
        if (pts.length === 0) return '';
        let d = `M${pts[0].x},${pts[0].y}`;
        for (let i = 1; i < pts.length; i++) {
            const cpx = (pts[i - 1].x + pts[i].x) / 2;
            d += ` C${cpx},${pts[i - 1].y} ${cpx},${pts[i].y} ${pts[i].x},${pts[i].y}`;
        }
        return d;
    };

    const mPath = buildPath(TURNOUT_BY_HOUR.map(d => d.male), lineT);
    const fPath = buildPath(TURNOUT_BY_HOUR.map(d => d.female), lineT);
    const visibleDots = Math.round(lineT * (N - 1));

    // Donut geometry
    const R = 96, IR = 60, CC = 106;
    const arcPath = (pct: number) => {
        const angle = clamp01(pct / 100) * 360;
        if (angle < 0.5) return '';
        const toRad = (d: number) => (d - 90) * Math.PI / 180;
        const ex = CC + R * Math.cos(toRad(angle)), ey = CC + R * Math.sin(toRad(angle));
        const ix = CC + IR * Math.cos(toRad(angle)), iy = CC + IR * Math.sin(toRad(angle));
        const large = angle > 180 ? 1 : 0;
        return `M${CC},${CC - R} A${R},${R} 0 ${large},1 ${ex},${ey} L${ix},${iy} A${IR},${IR} 0 ${large},0 ${CC},${CC - IR} Z`;
    };

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1100, padding: '40px 50px', display: 'flex', gap: 48, alignItems: 'center' }}>

                {/* Donut */}
                <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <ChartTitle label="VOTER TURNOUT" sub="§3 — DONUT CHART" />
                    <div style={{ position: 'relative', width: 212, height: 212 }}>
                        <svg width={212} height={212} viewBox="0 0 212 212">
                            <circle cx={CC} cy={CC} r={(R + IR) / 2} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={R - IR} />
                            {arcPath(turnoutPct) && <path d={arcPath(turnoutPct)} fill={TEAL} opacity={0.92} />}
                            {turnoutPct > 5 && <path d={arcPath(Math.min(turnoutPct, 14))} fill="rgba(255,255,255,0.12)" />}
                            <circle cx={CC} cy={CC} r={IR} fill={PANEL} />
                        </svg>
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ fontSize: 38, fontFamily: FONT_DISPLAY, color: TEAL, lineHeight: 1 }}>{turnoutPct.toFixed(1)}%</div>
                            <div style={{ fontSize: 10, color: MUTED, letterSpacing: 2 }}>TURNOUT</div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 22, marginTop: 16 }}>
                        {[{ label: 'Male', val: malePct, color: '#60a5fa' }, { label: 'Female', val: femalePct, color: '#f472b6' }].map(({ label, val, color }) => (
                            <div key={label} style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: 26, fontFamily: FONT_DISPLAY, color, lineHeight: 1 }}>{val.toFixed(1)}%</div>
                                <div style={{ fontSize: 9, color: MUTED, letterSpacing: 2 }}>{label.toUpperCase()}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ width: 1, background: EDGE, alignSelf: 'stretch' }} />

                {/* Line chart */}
                <div style={{ flex: 1 }}>
                    <ChartTitle label="HOURLY TURNOUT TREND" sub="§3 — LINE CHART" />
                    <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ overflow: 'visible' }}>
                        {[0, 25, 50, 75, 100].map((v) => (
                            <g key={v}>
                                <line x1={pad.l} x2={LW - pad.r} y1={ptY(v)} y2={ptY(v)} stroke={GRID} strokeWidth={1} />
                                <text x={pad.l - 6} y={ptY(v) + 4} fontSize={9} fill={MUTED} textAnchor="end">{v}%</text>
                            </g>
                        ))}
                        {TURNOUT_BY_HOUR.map((d, i) => (
                            <text key={i} x={ptX(i)} y={LH - 4} fontSize={9} fill={MUTED} textAnchor="middle">{d.label}</text>
                        ))}
                        {/* Area fills */}
                        {mPath && (
                            <path
                                d={`${mPath} L${ptX(Math.min(visibleDots, N - 1))},${ptY(0)} L${pad.l},${ptY(0)} Z`}
                                fill="#60a5fa" fillOpacity={0.07}
                            />
                        )}
                        {fPath && (
                            <path
                                d={`${fPath} L${ptX(Math.min(visibleDots, N - 1))},${ptY(0)} L${pad.l},${ptY(0)} Z`}
                                fill="#f472b6" fillOpacity={0.07}
                            />
                        )}
                        {mPath && <path d={mPath} fill="none" stroke="#60a5fa" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />}
                        {fPath && <path d={fPath} fill="none" stroke="#f472b6" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />}
                        {TURNOUT_BY_HOUR.map((d, i) => i <= visibleDots ? (
                            <g key={i}>
                                <circle cx={ptX(i)} cy={ptY(d.male)} r={4} fill="#60a5fa" stroke={PANEL} strokeWidth={2} />
                                <circle cx={ptX(i)} cy={ptY(d.female)} r={4} fill="#f472b6" stroke={PANEL} strokeWidth={2} />
                            </g>
                        ) : null)}
                    </svg>
                    <LegendRow items={[{ color: '#60a5fa', label: 'Male Turnout' }, { color: '#f472b6', label: 'Female Turnout' }]} />
                </div>
            </GlassCard>
        </div>
    );
};

// ─── §4 RADAR CHART ──────────────────────────────────────────────────────────
const RadarChart = ({ f }: { f: number }) => {
    const enterO = ip(f, [165, 180], [0, 1], easeOut3);
    const exitO = ip(f, [205, 213], [1, 0], easeIO3);
    const opacity = f < 205 ? enterO : exitO;
    const drawT = ip(f, [172, 200], [0, 1], easeOut3);
    const rotAnim = ip(f, [165, 600], [0, 20], (t) => t); // very slow rotation

    const CX = 195, CY = 195, R = 155;
    const N = RADAR_AXES.length;
    const levels = 4;

    const angleOf = (i: number) => (i / N) * 2 * Math.PI - Math.PI / 2;

    const radarPt = (score: number, axisIdx: number, reveal: number) => {
        const r = (score / 100) * R * reveal;
        const a = angleOf(axisIdx);
        return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
    };

    const buildPoly = (scores: number[], reveal: number) =>
        scores.map((s, i) => { const p = radarPt(s, i, reveal); return `${p.x},${p.y}`; }).join(' ');

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1100, padding: '40px 50px', display: 'flex', gap: 60, alignItems: 'center' }}>

                {/* Radar SVG */}
                <div style={{ flexShrink: 0 }}>
                    <ChartTitle label="WARD PERFORMANCE RADAR" sub="§4 — RADAR CHART" />
                    <svg width={390} height={390} viewBox="0 0 390 390" style={{ transform: `rotate(${rotAnim}deg)`, transformOrigin: '195px 195px' }}>
                        {/* Grid rings */}
                        {Array.from({ length: levels }).map((_, li) => {
                            const frac = (li + 1) / levels;
                            const pts = Array.from({ length: N }).map((_, i) => {
                                const a = angleOf(i);
                                return `${CX + R * frac * Math.cos(a)},${CY + R * frac * Math.sin(a)}`;
                            }).join(' ');
                            return <polygon key={li} points={pts} fill="none" stroke={li === levels - 1 ? 'rgba(255,255,255,0.09)' : EDGE} strokeWidth={1} />;
                        })}
                        {/* Spokes */}
                        {Array.from({ length: N }).map((_, i) => {
                            const a = angleOf(i);
                            return <line key={i} x1={CX} y1={CY} x2={CX + R * Math.cos(a)} y2={CY + R * Math.sin(a)} stroke={EDGE} strokeWidth={1} />;
                        })}
                        {/* Polygons */}
                        {RADAR_DATA.map(({ label, color, scores }) => (
                            <g key={label}>
                                <polygon points={buildPoly(scores, drawT)} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={2} strokeLinejoin="round" />
                                {scores.map((s, i) => {
                                    const pt = radarPt(s, i, drawT);
                                    return <circle key={i} cx={pt.x} cy={pt.y} r={3.5} fill={color} />;
                                })}
                            </g>
                        ))}
                        {/* Axis labels (counter-rotate) */}
                        {RADAR_AXES.map((axis, i) => {
                            const a = angleOf(i);
                            const lx = CX + (R + 22) * Math.cos(a);
                            const ly = CY + (R + 22) * Math.sin(a);
                            return (
                                <text key={i} x={lx} y={ly} fontSize={10} fill={MUTED} textAnchor="middle" dominantBaseline="middle"
                                    transform={`rotate(${-rotAnim}, ${lx}, ${ly})`}>
                                    {axis}
                                </text>
                            );
                        })}
                    </svg>
                </div>

                {/* Score cards */}
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: MUTED, marginBottom: 22, lineHeight: 1.6 }}>
                        Composite score across turnout, win margin, total votes cast, competitiveness, and coverage per ward.
                    </div>
                    {RADAR_DATA.map(({ label, color, scores }, idx) => {
                        const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
                        const entryT = ip(f, [172 + idx * 7, 194 + idx * 7], [0, 1], easeOvershoot);
                        const partyTag = scores[0] > 70 ? 'BJP' : 'INC';
                        return (
                            <div key={label} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '12px 16px', borderRadius: 12, marginBottom: 10,
                                background: `${color}0d`, border: `1px solid ${color}22`,
                                opacity: entryT, transform: `translateX(${(1 - entryT) * 22}px)`,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
                                    <span style={{ fontSize: 16, fontWeight: 600, color: TEXT }}>{label}</span>
                                    <span style={{ fontSize: 10, color: MUTED, background: `${color}22`, padding: '2px 8px', borderRadius: 4 }}>{partyTag}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                                    <span style={{ fontSize: 32, fontFamily: FONT_DISPLAY, color }}>{avg}</span>
                                    <span style={{ fontSize: 11, color: MUTED }}>/100</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </GlassCard>
        </div>
    );
};

// ─── §5 STACKED BAR CHART ────────────────────────────────────────────────────
const StackedBar = ({ f }: { f: number }) => {
    const enterO = ip(f, [210, 224], [0, 1], easeOut3);
    const exitO = ip(f, [250, 258], [1, 0], easeIO3);
    const opacity = f < 250 ? enterO : exitO;
    const CHART_H = 270, MAX_T = 1600;

    const bjpTotal = DIST_STACKED.reduce((a, d) => a + d.bjp, 0);
    const incTotal = DIST_STACKED.reduce((a, d) => a + d.inc, 0);

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity }}>
            <GlassCard style={{ width: 1100, padding: '40px 50px', position: 'relative' }}>
                <ChartTitle label="DISTRICT VOTE DISTRIBUTION" sub="§5 — STACKED BAR CHART" />

                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: CHART_H, position: 'relative' }}>
                    {/* Y grid */}
                    {[0, 400, 800, 1200, 1600].map((v) => (
                        <div key={v} style={{
                            position: 'absolute', left: 0, right: 0,
                            bottom: (v / MAX_T) * CHART_H,
                            borderTop: `1px dashed rgba(255,255,255,0.05)`,
                        }}>
                            <span style={{ position: 'absolute', left: 0, top: -13, fontSize: 9, color: MUTED }}>{v}</span>
                        </div>
                    ))}

                    {DIST_STACKED.map((d, i) => {
                        const total = d.bjp + d.inc;
                        const delay = 214 + i * 4;
                        const fillT = ip(f, [delay, delay + 22], [0, 1], easeElastic);
                        const bjpH = (d.bjp / MAX_T) * CHART_H * fillT;
                        const incH = (d.inc / MAX_T) * CHART_H * fillT;
                        const totalH = bjpH + incH;
                        const labT = ip(f, [delay + 18, delay + 28], [0, 1], easeOut3);

                        return (
                            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ fontSize: 10, fontWeight: 700, color: TEXT, marginBottom: 4, opacity: labT, transform: `translateY(${(1 - labT) * 5}px)` }}>
                                    {total}
                                </div>
                                <div style={{ width: '100%', height: totalH, display: 'flex', flexDirection: 'column-reverse', borderRadius: '5px 5px 0 0', overflow: 'hidden' }}>
                                    {d.bjp > 0 && (
                                        <div style={{ height: bjpH, background: `linear-gradient(180deg, ${BJP}, ${BJP}bb)`, flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 50%)' }} />
                                        </div>
                                    )}
                                    {d.inc > 0 && (
                                        <div style={{ height: incH, background: `linear-gradient(180deg, ${INC}, ${INC}bb)`, flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 50%)' }} />
                                        </div>
                                    )}
                                </div>
                                <div style={{ fontSize: 9, color: MUTED, marginTop: 5, textAlign: 'center' }}>{d.district}</div>
                            </div>
                        );
                    })}
                </div>

                <LegendRow items={[{ color: BJP, label: 'BJP Votes' }, { color: INC, label: 'INC Votes' }]} />

                {/* Totals callout */}
                {f >= 240 && (
                    <div style={{
                        position: 'absolute', right: 48, top: 42,
                        opacity: ip(f, [240, 252], [0, 1], easeOut3),
                        display: 'flex', flexDirection: 'column', gap: 8,
                    }}>
                        {[{ party: 'BJP', total: bjpTotal, color: BJP }, { party: 'INC', total: incTotal, color: INC }].map(({ party, total, color }) => (
                            <div key={party} style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: 9, color: MUTED, letterSpacing: 3 }}>{party} TOTAL</div>
                                <div style={{ fontSize: 30, fontFamily: FONT_DISPLAY, color }}>{total.toLocaleString()}</div>
                            </div>
                        ))}
                    </div>
                )}
            </GlassCard>
        </div>
    );
};

// ─── §6 SCATTER PLOT + END CARD ──────────────────────────────────────────────
const EndCard = ({ f }: { f: number }) => {
    const enterO = ip(f, [255, 270], [0, 1], easeOut3);
    const scaleV = ip(f, [255, 274], [0.96, 1.0], easeOvershoot);
    const fadeOut = ip(f, [291, 300], [0, 1], easeIO3);

    const SW = 420, SH = 300;
    const pad = { l: 50, r: 22, t: 22, b: 42 };
    const iW = SW - pad.l - pad.r, iH = SH - pad.t - pad.b;
    const maxV = 950, maxM = 360;
    const sx = (v: number) => pad.l + (v / maxV) * iW;
    const sy = (m: number) => pad.t + (1 - m / maxM) * iH;

    const scatterT = ip(f, [262, 290], [0, 1], easeOut3);
    const wardDots = WARDS.filter(w => w.margin !== null);

    return (
        <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: enterO, transform: `scale(${scaleV})`,
        }}>
            <GlassCard style={{ width: 1100, padding: '46px 60px' }}>

                {/* Top stats row */}
                <div style={{ display: 'flex', gap: 32, justifyContent: 'center', marginBottom: 36 }}>
                    {[
                        { label: 'BJP WINS', val: '6', color: BJP },
                        { label: 'INC WINS', val: '3', color: INC },
                        { label: 'TURNOUT', val: '69.7%', color: TEAL },
                        { label: 'TOTAL WARDS', val: '9', color: GOLD },
                    ].map(({ label, val, color }, i) => {
                        const t = ip(f, [258 + i * 6, 274 + i * 6], [0, 1], easeOvershoot);
                        return (
                            <div key={label} style={{ textAlign: 'center', flex: 1, opacity: t, transform: `translateY(${(1 - t) * 12}px)` }}>
                                <div style={{ fontSize: 52, fontFamily: FONT_DISPLAY, color, lineHeight: 1, textShadow: `0 0 28px ${color}44` }}>{val}</div>
                                <div style={{ fontSize: 10, color: MUTED, letterSpacing: 3, marginTop: 6 }}>{label}</div>
                            </div>
                        );
                    })}
                </div>

                <div style={{ height: 1, background: EDGE, marginBottom: 32 }} />

                {/* Bottom: scatter + title */}
                <div style={{ display: 'flex', gap: 48, alignItems: 'center' }}>

                    {/* Scatter plot */}
                    <div style={{ flexShrink: 0 }}>
                        <div style={{ fontSize: 10, letterSpacing: 4, color: MUTED, marginBottom: 10 }}>§6 — SCATTER PLOT · VOTES VS WIN MARGIN</div>
                        <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ overflow: 'visible' }}>
                            {/* Grid */}
                            {[0, 200, 400, 600, 800].map((v) => (
                                <g key={v}>
                                    <line x1={sx(v)} x2={sx(v)} y1={pad.t} y2={pad.t + iH} stroke={GRID} />
                                    <text x={sx(v)} y={pad.t + iH + 14} fontSize={9} fill={MUTED} textAnchor="middle">{v}</text>
                                </g>
                            ))}
                            {[0, 100, 200, 300].map((m) => (
                                <g key={m}>
                                    <line x1={pad.l} x2={pad.l + iW} y1={sy(m)} y2={sy(m)} stroke={GRID} />
                                    <text x={pad.l - 8} y={sy(m) + 4} fontSize={9} fill={MUTED} textAnchor="end">+{m}</text>
                                </g>
                            ))}
                            {/* Regression trend line */}
                            <line
                                x1={sx(380)} y1={sy(120)} x2={sx(900)} y2={sy(320)}
                                stroke="rgba(255,255,255,0.07)" strokeWidth={1.5} strokeDasharray="6 4"
                                opacity={scatterT}
                            />
                            {/* Dots */}
                            {wardDots.map((w, i) => {
                                const dotT = ip(f, [263 + i * 3, 277 + i * 3], [0, 1], easeElastic);
                                const col = w.party === 'BJP' ? BJP : INC;
                                return (
                                    <g key={i} opacity={dotT}>
                                        <circle cx={sx(w.votes)} cy={sy(w.margin!)} r={14} fill={col} opacity={0.10} />
                                        <circle cx={sx(w.votes)} cy={sy(w.margin!)} r={6} fill={col} stroke={PANEL} strokeWidth={2} />
                                        <text x={sx(w.votes) + 10} y={sy(w.margin!) - 6} fontSize={9} fill={MUTED}>{w.district}</text>
                                    </g>
                                );
                            })}
                            {/* Axis labels */}
                            <text x={pad.l + iW / 2} y={SH} fontSize={10} fill={MUTED} textAnchor="middle">Winner Votes →</text>
                            <text x={12} y={pad.t + iH / 2} fontSize={10} fill={MUTED} textAnchor="middle" transform={`rotate(-90, 12, ${pad.t + iH / 2})`}>Margin →</text>
                        </svg>
                    </div>

                    {/* Final headline */}
                    <div style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ fontSize: 12, letterSpacing: 6, color: MUTED, marginBottom: 14 }}>FINAL SUMMARY</div>
                        <div style={{
                            fontSize: 82, fontFamily: FONT_DISPLAY, color: TEXT, lineHeight: 0.88,
                            letterSpacing: 3, textShadow: '0 0 60px rgba(100,160,255,0.18)',
                        }}>
                            MP<br />BYPOLLS<br />2025
                        </div>
                        <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${BJP}, ${INC}, transparent)`, margin: '22px auto', width: 200 }} />
                        <div style={{ fontSize: 15, color: MUTED, letterSpacing: 2 }}>
                            VOTE: 7 JUL 2025 &nbsp;•&nbsp; COUNT: 10 JUL 2025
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

    const grainO = ip(f, [0, 8], [0, 1]);
    const gridO = ip(f, [20, 42], [0, 1], easeOut3);
    const streak1 = ip(f, [0, 18], [0, 1], easeIO3);
    const streak2 = ip(f, [287, 300], [0, 1], easeIO3);

    // Cold open text
    const titleO = ip(f, [8, 26], [0, 1], easeOut3);
    const titleSc = 0.98 + 0.02 * ip(f, [10, 30], [0, 1], easeElastic);
    const chipO = ip(f, [18, 30], [0, 1], easeOut3);
    const chipX = ip(f, [18, 30], [24, 0], easeOut3);
    const glitchO = ip(f, [6, 22], [0, 1], easeOut3) * (1 - ip(f, [22, 30], [0, 1]));

    // Section cross-fade flash
    const fadeBlack = (() => {
        if (f < 5) return ip(f, [0, 5], [1, 0]);
        for (const t of [30, 75, 120, 165, 210, 255]) {
            if (f >= t - 2 && f < t + 4) {
                const x = (f - (t - 2)) / 6;
                return x < 0.5 ? x * 2 : (1 - x) * 2;
            }
        }
        return 0;
    })();

    const inBar = f >= 30 && f < 75;
    const inPie = f >= 75 && f < 120;
    const inDonut = f >= 120 && f < 165;
    const inRadar = f >= 165 && f < 210;
    const inStacked = f >= 210 && f < 255;
    const inEnd = f >= 255;

    return (
        <AbsoluteFill style={{ background: BG, overflow: 'hidden', fontFamily: FONT_UI }}>

            <GridLines opacity={gridO * 0.55} />
            <Grain opacity={grainO} />
            <Vignette />
            <Streak t={streak1} />
            {f >= 287 && <Streak t={streak2} />}

            {/* Glitch scan lines */}
            {f >= 6 && f < 30 && [0.22, 0.47, 0.68, 0.84].map((frac, i) => (
                <div key={i} style={{
                    position: 'absolute', left: 0, right: 0, height: 1,
                    top: `${frac * 100}%`,
                    background: `rgba(255,255,255,${0.11 * glitchO})`,
                    transform: `translateX(${Math.sin(f * 0.8 + i) * 10}px)`,
                    pointerEvents: 'none', zIndex: 150,
                }} />
            ))}

            {/* ── §0 Cold Open ── */}
            {f < 36 && (
                <div style={{
                    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', zIndex: 10,
                    opacity: ip(f, [28, 38], [1, 0], easeIO3),
                }}>
                    <div style={{ opacity: titleO, transform: `scale(${titleSc})`, textAlign: 'center' }}>
                        <div style={{ fontSize: 20, letterSpacing: 18, color: MUTED, textTransform: 'uppercase', marginBottom: 10 }}>
                            MADHYA PRADESH
                        </div>
                        <div style={{
                            fontSize: 100, fontFamily: FONT_DISPLAY, color: TEXT,
                            letterSpacing: 6, lineHeight: 0.9,
                            textShadow: '0 0 80px rgba(100,180,255,0.22)',
                        }}>
                            BYPOLL<br />RESULTS
                        </div>
                        <div style={{ fontSize: 60, fontFamily: FONT_DISPLAY, color: BJP, letterSpacing: 10, marginTop: 10 }}>
                            2025
                        </div>
                    </div>
                    <div style={{
                        marginTop: 34, opacity: chipO,
                        transform: `translateX(${chipX}px)`,
                        background: 'rgba(255,255,255,0.05)',
                        border: `1px solid ${EDGE}`,
                        borderRadius: 999, padding: '8px 24px',
                        fontSize: 13, color: MUTED, letterSpacing: 3,
                    }}>
                        COUNTED: 10 JUL 2025
                    </div>
                </div>
            )}

            {/* ── Chart Sections ── */}
            {(f >= 26 && f < 80) && <BarChart f={f} />}
            {(f >= 71 && f < 124) && <PieChart f={f} />}
            {(f >= 116 && f < 169) && <DonutLine f={f} />}
            {(f >= 161 && f < 214) && <RadarChart f={f} />}
            {(f >= 206 && f < 259) && <StackedBar f={f} />}
            {(f >= 251) && <EndCard f={f} />}

            {/* ── Footer ── */}
            {f >= 30 && f < 255 && <Footer />}

            {/* ── Section tags ── */}
            {inBar && <SectionTag text="01 / BAR CHART" f={f} startF={30} />}
            {inPie && <SectionTag text="02 / PIE CHART" f={f} startF={75} />}
            {inDonut && <SectionTag text="03 / LINE + DONUT" f={f} startF={120} />}
            {inRadar && <SectionTag text="04 / RADAR CHART" f={f} startF={165} />}
            {inStacked && <SectionTag text="05 / STACKED BARS" f={f} startF={210} />}
            {inEnd && <SectionTag text="06 / SCATTER PLOT" f={f} startF={255} />}

            {/* ── Flash overlay ── */}
            <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: fadeBlack, pointerEvents: 'none', zIndex: 350 }} />
        </AbsoluteFill>
    );
};