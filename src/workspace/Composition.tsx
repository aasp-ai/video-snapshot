import {
    AbsoluteFill,
    useCurrentFrame,
    useVideoConfig
} from 'remotion';

// ─── Helpers ────────────────────────────────────────────────────────────────

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Map frame → value with optional easing */
const ip = (
    frame: number,
    range: [number, number],
    output: [number, number],
    ease: (t: number) => number = (t) => t,
    extrapolate: 'clamp' | 'extend' = 'clamp'
) => {
    const t = clamp((frame - range[0]) / (range[1] - range[0]));
    const eased = ease(t);
    const val = output[0] + (output[1] - output[0]) * eased;
    if (extrapolate === 'clamp') return clamp(val, Math.min(output[0], output[1]), Math.max(output[0], output[1]));
    return val;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ─── Data ────────────────────────────────────────────────────────────────────

const WARDS = [
    { district: 'Panna', name: 'Kakarhati Ward 13', party: 'BJP', winner: 'Hiralal Adivasi', margin: null, note: 'Unopposed' },
    { district: 'Indore', name: 'Gautampura Ward 15', party: 'BJP', winner: 'Shankarlal', margin: 179 },
    { district: 'Mandla', name: 'Bichhiya Ward 13', party: 'INC', winner: 'Rajkumari Dhurve', margin: 218 },
    { district: 'Shahdol', name: 'Khand Ward 8', party: 'INC', winner: 'Shashidhar Tripathi', margin: 87 },
    { district: 'Bhopal', name: 'Berasia Ward 7', party: 'BJP', winner: 'Shayesta Sultan', margin: 314 },
    { district: 'Indore', name: 'Sanwer Ward 7', party: 'INC', winner: 'Hasina', margin: 117 },
    { district: 'Katni', name: 'Katni Ward 21', party: 'BJP', winner: 'Sunita Patel', margin: 290 },
    { district: 'Rewa', name: 'Rewa Ward 5', party: 'BJP', winner: 'Anjali Singh', margin: 205 },
    { district: 'Sagar', name: 'Sagar Ward 3', party: 'BJP', winner: 'Mahesh Gupta', margin: 143 },
];

const MARGINS = [314, 290, 218, 205, 179, 143, 117, 87];

const BJP_COLOR = '#F97316';
const INC_COLOR = '#3B82F6';
const BG = '#0a0c10';
const PANEL_BG = 'rgba(15,20,30,0.82)';
const BORDER = 'rgba(255,255,255,0.08)';
const TEXT = '#e9f1ff';
const MUTED = '#6b7c9a';
const ACCENT = 'rgba(255,255,255,0.06)';

// ─── Sub-components ──────────────────────────────────────────────────────────

/** Grain overlay */
const Grain = ({ opacity }: { opacity: number }) => (
    <div
        style={{
            position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 100,
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: '180px 180px',
            opacity: opacity * 0.045,
            mixBlendMode: 'overlay',
        }}
    />
);

/** Light streak wipe */
const LightStreak = ({ progress }: { progress: number }) => {
    const x = lerp(-120, 1960, easeInOutCubic(progress));
    return (
        <div style={{
            position: 'absolute', top: 0, bottom: 0, left: x, width: 120, pointerEvents: 'none', zIndex: 200,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)',
            transform: 'skewX(-15deg)',
        }} />
    );
};

/** Glitch horizontal scan line */
const GlitchReveal = ({ progress }: { progress: number }) => {
    if (progress <= 0 || progress >= 1) return null;
    const lines = [0.2, 0.45, 0.7, 0.85];
    return (
        <>
            {lines.map((frac, i) => (
                <div key={i} style={{
                    position: 'absolute', left: 0, right: 0, height: 1,
                    top: `${frac * 100}%`,
                    background: `rgba(255,255,255,${0.15 * (1 - progress)})`,
                    transform: `translateX(${Math.sin(progress * 20 + i) * 8}px)`,
                    pointerEvents: 'none', zIndex: 150,
                }} />
            ))}
        </>
    );
};

/** Vignette */
const Vignette = () => (
    <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 99,
        background: 'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,0.55) 100%)',
    }} />
);

/** Glass panel */
const GlassPanel = ({
    style, children,
}: {
    style?: React.CSSProperties;
    children?: React.ReactNode;
}) => (
    <div style={{
        background: PANEL_BG,
        border: `1.5px solid ${BORDER}`,
        borderRadius: 20,
        backdropFilter: 'blur(18px)',
        ...style,
    }}>
        {children}
    </div>
);

/** Stylized MP map (SVG path approximation) */
const MPMapSVG = ({ opacity, scale }: { opacity: number; scale: number }) => (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity, transform: `scale(${scale})`, transition: 'none', pointerEvents: 'none' }}>
        <svg width="700" height="520" viewBox="0 0 700 520" fill="none">
            {/* Simplified MP silhouette */}
            <path
                d="M 82 180 L 110 110 L 165 90 L 230 78 L 290 65 L 360 70 L 420 58 L 480 75 L 540 100 L 590 140 L 620 185 L 630 230 L 618 275 L 600 320 L 570 360 L 530 395 L 490 420 L 445 440 L 400 455 L 355 450 L 310 445 L 270 440 L 230 425 L 185 400 L 148 370 L 118 335 L 95 295 L 78 250 Z"
                fill="rgba(30,45,70,0.55)"
                stroke="rgba(100,150,220,0.35)"
                strokeWidth="2"
            />
            {/* internal faint district lines */}
            <path d="M 200 180 L 380 170 L 500 200 L 450 310 L 280 320 Z" stroke="rgba(100,150,220,0.12)" strokeWidth="1" fill="none" />
            <path d="M 300 100 L 310 220 L 390 220 L 420 110" stroke="rgba(100,150,220,0.12)" strokeWidth="1" fill="none" />
            <path d="M 150 260 L 280 250 L 280 380" stroke="rgba(100,150,220,0.12)" strokeWidth="1" fill="none" />
            <path d="M 450 180 L 450 340 L 560 290" stroke="rgba(100,150,220,0.12)" strokeWidth="1" fill="none" />
            {/* Label */}
            <text x="340" y="280" textAnchor="middle" fill="rgba(100,150,220,0.40)" fontSize="28" fontFamily="Inter, Arial" fontWeight="600" letterSpacing="4">MADHYA PRADESH</text>
        </svg>
    </div>
);

/** Ward pin */
const WardPin = ({
    x, y, party, activated, pulseProgress,
}: {
    x: number; y: number; party: 'BJP' | 'INC' | 'NEUTRAL'; activated: boolean; pulseProgress: number;
}) => {
    const col = activated ? (party === 'BJP' ? BJP_COLOR : INC_COLOR) : '#4a5568';
    return (
        <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', pointerEvents: 'none' }}>
            {/* Pulse ring */}
            {pulseProgress > 0 && pulseProgress < 1 && (
                <div style={{
                    position: 'absolute',
                    width: 40, height: 40,
                    borderRadius: '50%',
                    border: `2px solid ${col}`,
                    left: '50%', top: '50%',
                    transform: `translate(-50%,-50%) scale(${1 + pulseProgress * 2.5})`,
                    opacity: 1 - pulseProgress,
                }} />
            )}
            <div style={{
                width: 14, height: 14, borderRadius: '50%',
                background: col,
                boxShadow: activated ? `0 0 14px ${col}88` : 'none',
                border: '2px solid rgba(255,255,255,0.3)',
            }} />
        </div>
    );
};

// Pin positions on the MP map (relative to a 700x520 map centered in container)
const PIN_POSITIONS = [
    { x: 505, y: 148 }, // Panna
    { x: 180, y: 320 }, // Indore (Gautampura)
    { x: 480, y: 310 }, // Mandla
    { x: 530, y: 195 }, // Shahdol
    { x: 255, y: 230 }, // Bhopal
    { x: 165, y: 345 }, // Indore (Sanwer)
    { x: 465, y: 235 }, // Katni
    { x: 520, y: 260 }, // Rewa
    { x: 370, y: 205 }, // Sagar
];

// ─── Main Composition ────────────────────────────────────────────────────────

export const MyComposition = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const f = frame; // alias

    // ── Section timing (frames) ──
    // 0–30:   Cold open
    // 30–66:  Map + pins
    // 66–114: Party split bar
    // 114–159: Donut
    // 159–216: Ticker
    // 216–258: Sparklines
    // 258–300: End card

    // ── SECTION 0: Cold Open (0–30) ──
    const streakProgress = ip(f, [0, 18], [0, 1], easeInOutCubic);
    const glitchProgress = ip(f, [12, 26], [0, 1], easeOutCubic);
    const titleScale = ip(f, [10, 30], [0.98, 1.0], (t) => {
        // soft bounce
        return 1 - Math.abs(Math.sin(t * Math.PI)) * 0.02 * (1 - t);
    });
    const titleOpacity = ip(f, [8, 28], [0, 1], easeOutCubic);
    const grainOpacity = ip(f, [0, 8], [0, 1], (t) => t);
    const chipOpacity = ip(f, [18, 30], [0, 1], easeOutCubic);
    const chipX = ip(f, [18, 30], [20, 0], easeOutCubic);

    // ── SECTION 1: Map (30–66) ──
    const mapOpacity = ip(f, [30, 50], [0, 1], easeOutCubic);
    const mapScale = ip(f, [30, 300], [1.0, 1.02], (t) => t); // slow zoom

    // Pins activate one by one, 4 frames apart starting at frame 42
    const pinActivations = WARDS.map((_, i) => ({
        activated: f >= 42 + i * 4,
        pulseProgress: clamp((f - (42 + i * 4)) / 12),
    }));

    const microTextOpacity = ip(f, [52, 66], [0, 1], easeOutCubic);

    // ── SECTION 2: Party Split (66–114) ──
    const tallySlamProgress = ip(f, [66, 80], [0, 1], (t) => {
        // overshoot spring-like
        return t < 0.7
            ? easeOutCubic(t / 0.7)
            : 1 + Math.sin((t - 0.7) / 0.3 * Math.PI) * 0.04 * (1 - t);
    });
    const tallySlamOpacity = ip(f, [66, 76], [0, 1], easeOutCubic);
    const bjpBarFill = ip(f, [78, 96], [0, 1], easeOutCubic);
    const incBarFill = ip(f, [82, 100], [0, 1], easeOutCubic);
    const bjpCount = Math.round(ip(f, [78, 96], [0, 6]));
    const incCount = Math.round(ip(f, [82, 100], [0, 3]));
    const shineSweep = ip(f, [100, 114], [0, 1], easeInOutCubic);
    const miniMapSlide = ip(f, [66, 80], [0, 1], easeOutCubic);

    // ── SECTION 3: Donut (114–159) ──
    const donutOpacity = ip(f, [114, 128], [0, 1], easeOutCubic);
    const donutDraw = ip(f, [118, 138], [0, 1], easeOutCubic);
    const turnoutNum = ip(f, [118, 142], [0, 69.68], easeOutCubic);
    const maleNum = ip(f, [124, 148], [0, 73.01], easeOutCubic);
    const femaleNum = ip(f, [128, 152], [0, 66.36], easeOutCubic);
    const donutHighlightAngle = (f / fps) * 60; // slow rotate

    // ── SECTION 4: Ticker (159–216) ──
    const tickerOpacity = ip(f, [159, 170], [0, 1], easeOutCubic);
    const TICKER_WARDS = WARDS.slice(0, 6);
    const FRAMES_PER_WARD = 9;
    const tickerIndex = clamp(Math.floor((f - 162) / FRAMES_PER_WARD), 0, TICKER_WARDS.length - 1);
    const tickerSlideT = clamp((f - 162) / FRAMES_PER_WARD) % 1;
    const tickerY = ip(f, [162, 216], [0, -(TICKER_WARDS.length - 1) * 70], easeInOutCubic);

    // Pin pulse for ticker sync
    const tickerPinPulse = WARDS.map((_, i) => {
        const pf = 162 + i * FRAMES_PER_WARD;
        return clamp((f - pf) / 12);
    });

    // ── SECTION 5: Sparklines (216–258) ──
    const sparkOpacity = ip(f, [216, 228], [0, 1], easeOutCubic);
    const sparkDraw = ip(f, [220, 248], [0, 1], easeOutCubic);
    const closestScale = ip(f, [238, 250], [1.0, 1.03], (t) => Math.sin(t * Math.PI) * 0.03 + 1.0);
    // closest win is Shahdol Khand Ward 8 with +87

    // ── SECTION 6: End Card (258–300) ──
    const endZoom = ip(f, [258, 290], [1, 0.96], easeInOutCubic);
    const endOpacity = ip(f, [258, 272], [0, 1], easeOutCubic);
    const fadeOut = ip(f, [288, 300], [0, 1], easeInOutCubic);
    const endStreakProgress = ip(f, [285, 299], [0, 1], easeInOutCubic);

    // ── Phase detection ──
    const inColdOpen = f < 30;
    const inMap = f >= 30 && f < 66;
    const inTally = f >= 66 && f < 114;
    const inDonut = f >= 114 && f < 159;
    const inTicker = f >= 159 && f < 216;
    const inSpark = f >= 216 && f < 258;
    const inEnd = f >= 258;

    // Show map from section 1 onwards (mini from section 2+)
    const showMap = f >= 30 && f < 258;
    const mapIsSmall = f >= 66 && f < 258;
    const mapX = mapIsSmall ? ip(f, [66, 80], [0, -340], easeInOutCubic) : 0;
    const mapContainerW = mapIsSmall ? 350 : 700;

    // ─── Render ──────────────────────────────────────────────────────────────

    return (
        <AbsoluteFill style={{ background: BG, overflow: 'hidden', fontFamily: 'Inter, DM Sans, Arial, sans-serif' }}>
            {/* Grain */}
            <Grain opacity={grainOpacity} />

            {/* Vignette */}
            <Vignette />

            {/* Light streak (cold open) */}
            {f < 30 && <LightStreak progress={streakProgress} />}

            {/* Light streak (end) */}
            {f >= 285 && <LightStreak progress={endStreakProgress} />}

            {/* Glitch lines */}
            {f >= 12 && f < 30 && <GlitchReveal progress={glitchProgress} />}

            {/* ─── COLD OPEN (0–30) ─── */}
            {f < 66 && (
                <div style={{
                    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    opacity: f >= 50 ? ip(f, [50, 66], [1, 0], easeInOutCubic) : 1,
                }}>
                    {/* State sub-label */}
                    <div style={{
                        opacity: titleOpacity,
                        transform: `scale(${titleScale})`,
                        textAlign: 'center',
                    }}>
                        <div style={{
                            fontSize: 22, letterSpacing: 18, color: MUTED, fontWeight: 400,
                            textTransform: 'uppercase', marginBottom: 8,
                        }}>
                            MADHYA PRADESH
                        </div>
                        <div style={{
                            fontSize: 96, fontFamily: 'Bebas Neue, Impact, Arial', fontWeight: 900,
                            letterSpacing: 6, color: TEXT,
                            textShadow: '0 0 60px rgba(100,160,255,0.25)',
                            lineHeight: 1,
                        }}>
                            BYPOLL<br />RESULTS 2025
                        </div>
                    </div>

                    {/* Timestamp chip */}
                    <div style={{
                        marginTop: 32,
                        opacity: chipOpacity,
                        transform: `translateX(${chipX}px)`,
                        background: 'rgba(255,255,255,0.06)',
                        border: `1px solid ${BORDER}`,
                        borderRadius: 999,
                        padding: '8px 22px',
                        fontSize: 15,
                        color: MUTED,
                        letterSpacing: 2,
                    }}>
                        COUNTED: 10 JUL 2025
                    </div>
                </div>
            )}

            {/* ─── MAP LAYER (visible sections 1–4) ─── */}
            {showMap && (
                <div style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: 700, height: 520,
                    transform: `translate(calc(-50% + ${mapX}px), -50%) scale(${mapScale})`,
                    opacity: mapOpacity,
                }}>
                    <MPMapSVG opacity={1} scale={1} />

                    {/* Ward pins */}
                    {PIN_POSITIONS.map((pos, i) => {
                        const ward = WARDS[i];
                        const { activated, pulseProgress } = pinActivations[i];
                        // Also pulse on ticker
                        const tickerPulse = inTicker ? tickerPinPulse[i] : 0;
                        const effectivePulse = tickerPulse > 0 && tickerPulse < 1 ? tickerPulse : pulseProgress;
                        return (
                            <WardPin
                                key={i}
                                x={pos.x}
                                y={pos.y}
                                party={activated ? ward.party as 'BJP' | 'INC' : 'NEUTRAL'}
                                activated={activated}
                                pulseProgress={effectivePulse}
                            />
                        );
                    })}

                    {/* Microtext */}
                    {f >= 52 && f < 66 && (
                        <div style={{
                            position: 'absolute', bottom: -30, left: 0, right: 0,
                            textAlign: 'center', fontSize: 14, color: MUTED,
                            opacity: microTextOpacity, letterSpacing: 2,
                        }}>
                            9 WARDS • URBAN LOCAL BODY BY-ELECTIONS
                        </div>
                    )}
                </div>
            )}

            {/* ─── SECTION 2: TALLY CARD (66–114) ─── */}
            {f >= 66 && f < 159 && (
                <div style={{
                    position: 'absolute',
                    right: 80,
                    top: '50%',
                    transform: `translateY(calc(-50% + ${(1 - tallySlamProgress) * 80}px))`,
                    opacity: tallySlamOpacity,
                    width: 460,
                }}>
                    <GlassPanel style={{ padding: '36px 40px' }}>
                        {/* Header */}
                        <div style={{ fontSize: 13, letterSpacing: 3, color: MUTED, marginBottom: 24, textTransform: 'uppercase' }}>
                            WARD RESULTS — 9 SEATS
                        </div>

                        {/* BJP bar */}
                        <div style={{ marginBottom: 24 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: BJP_COLOR }} />
                                    <span style={{ fontSize: 20, fontWeight: 700, color: TEXT, letterSpacing: 1 }}>BJP</span>
                                </div>
                                <span style={{
                                    fontSize: 52, fontFamily: 'Bebas Neue, Impact, Arial', color: BJP_COLOR,
                                    lineHeight: 1, textShadow: `0 0 30px ${BJP_COLOR}66`,
                                }}>
                                    {bjpCount}
                                </span>
                            </div>
                            <div style={{ position: 'relative', height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                                <div style={{
                                    position: 'absolute', inset: 0, right: `${(1 - bjpBarFill * 6 / 9) * 100}%`,
                                    background: `linear-gradient(90deg, ${BJP_COLOR}cc, ${BJP_COLOR})`,
                                    borderRadius: 11,
                                    boxShadow: `0 0 18px ${BJP_COLOR}55`,
                                }} />
                                {/* Shine sweep */}
                                {shineSweep > 0 && shineSweep < 1 && (
                                    <div style={{
                                        position: 'absolute', top: 0, bottom: 0,
                                        left: `${shineSweep * 100}%`, width: 40,
                                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)',
                                        transform: 'translateX(-50%)',
                                    }} />
                                )}
                            </div>
                        </div>

                        {/* INC bar */}
                        <div style={{ marginBottom: 28 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: INC_COLOR }} />
                                    <span style={{ fontSize: 20, fontWeight: 700, color: TEXT, letterSpacing: 1 }}>INC</span>
                                </div>
                                <span style={{
                                    fontSize: 52, fontFamily: 'Bebas Neue, Impact, Arial', color: INC_COLOR,
                                    lineHeight: 1, textShadow: `0 0 30px ${INC_COLOR}66`,
                                }}>
                                    {incCount}
                                </span>
                            </div>
                            <div style={{ position: 'relative', height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                                <div style={{
                                    position: 'absolute', inset: 0, right: `${(1 - incBarFill * 3 / 9) * 100}%`,
                                    background: `linear-gradient(90deg, ${INC_COLOR}cc, ${INC_COLOR})`,
                                    borderRadius: 11,
                                    boxShadow: `0 0 18px ${INC_COLOR}55`,
                                }} />
                            </div>
                        </div>

                        <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 16, display: 'flex', justifyContent: 'space-between', color: MUTED, fontSize: 14 }}>
                            <span>BJP won 6 of 9 wards</span>
                            <span>Congress won 3</span>
                        </div>
                    </GlassPanel>
                </div>
            )}

            {/* ─── SECTION 3: DONUT (114–159) ─── */}
            {f >= 114 && f < 216 && (
                <div style={{
                    position: 'absolute',
                    right: 80,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    opacity: donutOpacity,
                    width: 460,
                }}>
                    <GlassPanel style={{ padding: '32px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: 13, letterSpacing: 3, color: MUTED, marginBottom: 24, textTransform: 'uppercase', alignSelf: 'flex-start' }}>
                            VOTER TURNOUT
                        </div>

                        {/* Donut */}
                        <div style={{ position: 'relative', width: 200, height: 200, marginBottom: 24 }}>
                            <svg width="200" height="200" viewBox="0 0 200 200" style={{ transform: 'rotate(-90deg)' }}>
                                {/* Track */}
                                <circle cx="100" cy="100" r="76" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="22" />
                                {/* Fill (BJP orange gradient) */}
                                <circle
                                    cx="100" cy="100" r="76" fill="none"
                                    stroke={`url(#donutGrad)`}
                                    strokeWidth="22"
                                    strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 76}`}
                                    strokeDashoffset={`${2 * Math.PI * 76 * (1 - donutDraw * 0.6968)}`}
                                />
                                {/* Specular highlight arc */}
                                <circle
                                    cx="100" cy="100" r="76" fill="none"
                                    stroke="rgba(255,255,255,0.18)"
                                    strokeWidth="6"
                                    strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 76 * 0.12} ${2 * Math.PI * 76 * 0.88}`}
                                    strokeDashoffset={`${-donutHighlightAngle * Math.PI * 76 / 180}`}
                                />
                                <defs>
                                    <linearGradient id="donutGrad" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#2bd4c6" />
                                        <stop offset="100%" stopColor="#ffd166" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            {/* Center text */}
                            <div style={{
                                position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                                alignItems: 'center', justifyContent: 'center',
                            }}>
                                <div style={{
                                    fontSize: 42, fontFamily: 'Bebas Neue, Impact, Arial', color: TEXT, lineHeight: 1,
                                }}>
                                    {turnoutNum.toFixed(1)}%
                                </div>
                                <div style={{ fontSize: 13, color: MUTED, letterSpacing: 1, marginTop: 4 }}>TURNOUT</div>
                            </div>
                        </div>

                        {/* Gender split */}
                        <div style={{ display: 'flex', gap: 32 }}>
                            {[
                                { label: 'Male', val: maleNum, color: '#60a5fa' },
                                { label: 'Female', val: femaleNum, color: '#f472b6' },
                            ].map(({ label, val, color }) => (
                                <div key={label} style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: 28, fontFamily: 'Bebas Neue, Impact, Arial', color, lineHeight: 1 }}>
                                        {val.toFixed(1)}%
                                    </div>
                                    <div style={{ fontSize: 12, color: MUTED, letterSpacing: 1, marginTop: 4 }}>{label.toUpperCase()}</div>
                                </div>
                            ))}
                        </div>
                    </GlassPanel>
                </div>
            )}

            {/* ─── SECTION 4: TICKER (159–216) ─── */}
            {f >= 159 && f < 216 && (
                <div style={{
                    position: 'absolute',
                    bottom: 60,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 900,
                    opacity: tickerOpacity,
                }}>
                    <GlassPanel style={{ overflow: 'hidden', height: 70 }}>
                        {/* Gradient masks */}
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(15,20,30,0.7) 0%, transparent 8%, transparent 92%, rgba(15,20,30,0.7) 100%)', zIndex: 2, pointerEvents: 'none', borderRadius: 20 }} />

                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            transform: `translateY(${tickerY}px)`,
                        }}>
                            {TICKER_WARDS.map((w, i) => (
                                <div key={i} style={{
                                    height: 70,
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '0 28px',
                                    gap: 20,
                                }}>
                                    {/* Party badge */}
                                    <div style={{
                                        background: w.party === 'BJP' ? `${BJP_COLOR}22` : `${INC_COLOR}22`,
                                        border: `1px solid ${w.party === 'BJP' ? BJP_COLOR : INC_COLOR}66`,
                                        color: w.party === 'BJP' ? BJP_COLOR : INC_COLOR,
                                        borderRadius: 8, padding: '3px 10px', fontSize: 13, fontWeight: 700, letterSpacing: 1,
                                        flexShrink: 0,
                                    }}>
                                        {w.party}
                                    </div>
                                    {/* District */}
                                    <div style={{ fontSize: 14, color: MUTED, flexShrink: 0 }}>{w.district}</div>
                                    {/* Ward name */}
                                    <div style={{ fontSize: 16, fontWeight: 600, color: TEXT, flex: 1 }}>{w.name}</div>
                                    {/* Winner */}
                                    <div style={{ fontSize: 15, color: TEXT, flexShrink: 0 }}>{w.winner}</div>
                                    {/* Margin */}
                                    <div style={{
                                        fontSize: 14, fontWeight: 700, flexShrink: 0,
                                        color: w.note ? MUTED : (w.party === 'BJP' ? BJP_COLOR : INC_COLOR),
                                    }}>
                                        {w.note ? w.note : `+${w.margin}`}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </GlassPanel>

                    {/* Ticker label */}
                    <div style={{ marginTop: 10, textAlign: 'center', fontSize: 12, color: MUTED, letterSpacing: 2 }}>
                        WARD-BY-WARD RESULTS
                    </div>
                </div>
            )}

            {/* ─── SECTION 5: SPARKLINES (216–258) ─── */}
            {f >= 216 && f < 258 && (
                <div style={{
                    position: 'absolute',
                    right: 80,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    opacity: sparkOpacity,
                    width: 380,
                }}>
                    <GlassPanel style={{ padding: '28px 32px' }}>
                        <div style={{ fontSize: 13, letterSpacing: 3, color: MUTED, marginBottom: 20, textTransform: 'uppercase' }}>
                            WINNING MARGINS
                        </div>

                        {MARGINS.map((margin, i) => {
                            const ward = WARDS.find((w) => w.margin === margin);
                            const isClosest = margin === 87;
                            const fillPct = (margin / 320) * sparkDraw;
                            const scl = isClosest ? closestScale : 1;
                            return (
                                <div key={i} style={{
                                    marginBottom: 14,
                                    transform: `scale(${scl})`,
                                    transformOrigin: 'left center',
                                    position: 'relative',
                                }}>
                                    {isClosest && (
                                        <div style={{
                                            position: 'absolute', inset: -6, borderRadius: 10,
                                            background: 'rgba(255,213,102,0.06)',
                                            border: '1px solid rgba(255,213,102,0.2)',
                                        }} />
                                    )}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, position: 'relative' }}>
                                        <span style={{ fontSize: 12, color: isClosest ? '#ffd166' : MUTED }}>
                                            {ward ? `${ward.district} — ${ward.name.split(' Ward')[0]} Ward` : '—'}
                                            {isClosest && ' ★'}
                                        </span>
                                        <span style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>+{margin}</span>
                                    </div>
                                    <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden' }}>
                                        <div style={{
                                            position: 'absolute', left: 0, top: 0, bottom: 0,
                                            width: `${fillPct * 100}%`,
                                            background: isClosest
                                                ? 'linear-gradient(90deg, #ffd166, #ff9f43)'
                                                : `linear-gradient(90deg, #2bd4c6, #60a5fa)`,
                                            borderRadius: 3,
                                            boxShadow: isClosest ? '0 0 10px rgba(255,213,102,0.5)' : '0 0 8px rgba(43,212,198,0.4)',
                                        }} />
                                    </div>
                                </div>
                            );
                        })}

                        <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(255,213,102,0.06)', border: '1px solid rgba(255,213,102,0.2)', borderRadius: 10 }}>
                            <div style={{ fontSize: 12, color: '#ffd166', letterSpacing: 1, marginBottom: 2 }}>CLOSEST WIN</div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: TEXT }}>Khand Ward 8 — +87 votes</div>
                        </div>
                    </GlassPanel>
                </div>
            )}

            {/* ─── SECTION 6: END CARD (258–300) ─── */}
            {f >= 258 && (
                <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    opacity: endOpacity,
                    transform: `scale(${endZoom})`,
                }}>
                    <GlassPanel style={{ padding: '52px 80px', textAlign: 'center', minWidth: 620 }}>
                        <div style={{ fontSize: 14, letterSpacing: 5, color: MUTED, marginBottom: 20 }}>
                            FINAL RESULTS
                        </div>
                        <div style={{
                            fontSize: 72, fontFamily: 'Bebas Neue, Impact, Arial', fontWeight: 900,
                            color: TEXT, lineHeight: 1, letterSpacing: 3,
                            textShadow: '0 0 40px rgba(100,160,255,0.20)',
                        }}>
                            MP BYPOLLS<br />2025
                        </div>
                        <div style={{ fontSize: 18, color: MUTED, marginTop: 6, letterSpacing: 2 }}>
                            9 URBAN WARDS
                        </div>

                        <div style={{ display: 'flex', gap: 48, justifyContent: 'center', marginTop: 40 }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: 72, fontFamily: 'Bebas Neue, Impact, Arial', color: BJP_COLOR, lineHeight: 1, textShadow: `0 0 40px ${BJP_COLOR}55` }}>6</div>
                                <div style={{ fontSize: 14, color: MUTED, letterSpacing: 2, marginTop: 6 }}>BJP</div>
                            </div>
                            <div style={{ width: 1, background: BORDER, alignSelf: 'stretch' }} />
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: 72, fontFamily: 'Bebas Neue, Impact, Arial', color: INC_COLOR, lineHeight: 1, textShadow: `0 0 40px ${INC_COLOR}55` }}>3</div>
                                <div style={{ fontSize: 14, color: MUTED, letterSpacing: 2, marginTop: 6 }}>INC</div>
                            </div>
                        </div>

                        <div style={{
                            marginTop: 36, padding: '14px 28px',
                            background: 'rgba(43,212,198,0.08)', border: '1px solid rgba(43,212,198,0.25)', borderRadius: 12,
                            display: 'inline-block',
                        }}>
                            <div style={{ fontSize: 26, fontFamily: 'Bebas Neue, Impact, Arial', color: '#2bd4c6', letterSpacing: 2 }}>
                                TURNOUT 69.68%
                            </div>
                        </div>

                        <div style={{ marginTop: 28, fontSize: 13, color: MUTED, letterSpacing: 1 }}>
                            VOTE: 7 JUL 2025 &nbsp;•&nbsp; COUNT: 10 JUL 2025
                        </div>
                    </GlassPanel>
                </div>
            )}

            {/* ─── Global footer disclaimer ─── */}
            {f >= 30 && f < 258 && (
                <div style={{
                    position: 'absolute', bottom: 18, left: 0, right: 0,
                    textAlign: 'center', fontSize: 11, color: 'rgba(107,124,154,0.5)',
                    letterSpacing: 1, opacity: ip(f, [30, 42], [0, 1], easeOutCubic),
                }}>
                    MP Urban Local Body Ward By-elections (9 wards) • Count: 10 Jul 2025
                </div>
            )}

            {/* ─── Fade to black overlay ─── */}
            <div style={{
                position: 'absolute', inset: 0, background: '#000',
                opacity: f < 5 ? ip(f, [0, 5], [1, 0]) : fadeOut,
                pointerEvents: 'none', zIndex: 300,
            }} />
        </AbsoluteFill>
    );
};