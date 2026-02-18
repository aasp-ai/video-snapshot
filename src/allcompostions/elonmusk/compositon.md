import React, { useMemo } from "react";
import {
    AbsoluteFill,
    interpolate,
    spring,
    useCurrentFrame,
    useVideoConfig,
} from "remotion";

// -----------------------------
// Helpers
// -----------------------------
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const RadialBg: React.FC = () => {
    return (
        <AbsoluteFill
            style={{
                background:
                    "radial-gradient(circle at 50% 45%, #f7f7f7 0%, #ededed 42%, #e6e6e6 70%, #dfdfdf 100%)",
            }}
        />
    );
};

const CaptionBox: React.FC<{ text: string; appear: number; hide?: number }> = ({
    text,
    appear,
    hide,
}) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const a = spring({
        frame: frame - appear,
        fps,
        config: { damping: 18, stiffness: 160 },
    });
    const fadeIn = clamp01(a);

    const fadeOut =
        typeof hide === "number"
            ? clamp01(
                1 -
                spring({
                    frame: frame - hide,
                    fps,
                    config: { damping: 18, stiffness: 160 },
                })
            )
            : 1;

    return (
        <div
            style={{
                position: "absolute",
                top: 44,
                left: 52,
                padding: "6px 10px",
                background: "#1f1f1f",
                color: "white",
                fontSize: 14,
                fontFamily: "Inter, Arial, sans-serif",
                fontWeight: 600,
                letterSpacing: 0.2,
                opacity: fadeIn * fadeOut,
                transform: `translateY(${interpolate(fadeIn, [0, 1], [-6, 0])}px)`,
            }}
        >
            {text}
        </div>
    );
};

const CenterCircle: React.FC<{
    size: number;
    children?: React.ReactNode;
    shadow?: boolean;
}> = ({ size, children, shadow = true }) => {
    return (
        <div
            style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: size,
                height: size,
                borderRadius: 999,
                transform: "translate(-50%, -50%)",
                background: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: shadow ? "0 10px 30px rgba(0,0,0,0.08)" : undefined,
            }}
        >
            {children}
        </div>
    );
};

const RingArc: React.FC<{
    r: number;
    stroke: string;
    strokeWidth: number;
    opacity?: number;
    rotationDeg?: number;
}> = ({ r, stroke, strokeWidth, opacity = 1, rotationDeg = 0 }) => {
    const size = r * 2 + strokeWidth * 2;
    return (
        <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) rotate(${rotationDeg}deg)`,
                opacity,
            }}
        >
            {/* soft semi-ring like the reference */}
            <path
                d={describeArc(size / 2, size / 2, r, 200, 340)}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
            />
        </svg>
    );
};

// SVG arc helpers
function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
    const angleRad = ((angleDeg - 90) * Math.PI) / 180.0;
    return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

function describeArc(
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number
) {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

// -----------------------------
// Logos (vector approximations)
// -----------------------------
const LogoTesla = () => (
    <svg width="68" height="68" viewBox="0 0 100 100">
        <path
            d="M50 12c-9 0-18 1-26 4 9 4 18 5 26 5s17-1 26-5c-8-3-17-4-26-4zm0 14c-7 0-14-1-20-3 3 5 8 11 13 14v47h14V37c5-3 10-9 13-14-6 2-13 3-20 3z"
            fill="#111"
        />
    </svg>
);

const LogoSpaceX = () => (
    <svg width="78" height="78" viewBox="0 0 120 120">
        <path
            d="M18 72c12-18 34-34 67-39l-6-7c-35 7-59 25-71 46h10z"
            fill="#111"
        />
        <path
            d="M38 79l53-45 7 8-53 45-7-8z"
            fill="#111"
            opacity={0.9}
        />
        <path
            d="M36 88c25 2 50-8 72-29l-6-7c-19 17-41 27-64 26l-2 10z"
            fill="#111"
            opacity={0.9}
        />
    </svg>
);

const LogoX = () => (
    <svg width="70" height="70" viewBox="0 0 100 100">
        <path
            d="M20 18h16l20 26 20-26h16L64 52l28 30H76L56 58 36 82H20l28-30-28-34z"
            fill="#111"
        />
    </svg>
);

const LogoNeuralink = () => (
    <svg width="76" height="76" viewBox="0 0 120 120">
        <path
            d="M20 70c16-26 34-39 52-39 18 0 28 13 28 33 0 19-11 33-31 33-12 0-19-6-22-15h10c3 5 7 8 12 8 11 0 18-10 18-25 0-14-6-24-16-24-12 0-26 12-38 33H20z"
            fill="#111"
        />
        <path
            d="M62 58h12v24H62z"
            fill="#111"
            opacity={0.85}
        />
    </svg>
);

const LogoBoring = () => (
    <div
        style={{
            fontFamily: "Inter, Arial, sans-serif",
            fontWeight: 900,
            color: "#111",
            textAlign: "center",
            lineHeight: 0.95,
        }}
    >
        <div style={{ fontSize: 12, letterSpacing: 0.5 }}>THE</div>
        <div style={{ fontSize: 18, letterSpacing: 0.6 }}>BORING</div>
        <div style={{ fontSize: 12, letterSpacing: 0.5 }}>COMPANY</div>
    </div>
);

// -----------------------------
// Scenes
// -----------------------------
const HubIntro: React.FC<{ start: number; end: number }> = ({ start, end }) => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    const local = frame - start;
    const dur = end - start;

    const enter = spring({
        frame: local,
        fps,
        config: { damping: 18, stiffness: 150 },
    });
    const exit = clamp01(
        1 -
        spring({
            frame: local - (dur - 18),
            fps,
            config: { damping: 18, stiffness: 150 },
        })
    );

    const opacity = clamp01(enter) * exit;

    const r = Math.min(width, height) * 0.18;
    const rot = interpolate(local, [0, dur], [0, 35]);

    return (
        <AbsoluteFill style={{ opacity }}>
            {/* Center hub */}
            <CenterCircle size={Math.round(r * 2)}>
                <LogoBoring />
            </CenterCircle>

            {/* Soft arc ring */}
            <RingArc r={r * 1.05} stroke="#cfcfcf" strokeWidth={6} opacity={0.85} rotationDeg={rot} />

            {/* Labels around (match the reference layout) */}
            <Label text="Tesla" x={width * 0.25} y={height * 0.52} />
            <Label text="SpaceX" x={width * 0.28} y={height * 0.45} />
            <Label text="X" x={width * 0.52} y={height * 0.39} />
            <Label text="Neuralink" x={width * 0.74} y={height * 0.45} />
            <Label text="TBC" x={width * 0.76} y={height * 0.52} />
        </AbsoluteFill>
    );
};

const TitleScene: React.FC<{ start: number; end: number }> = ({ start, end }) => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    const local = frame - start;
    const dur = end - start;

    const inProg = spring({
        frame: local,
        fps,
        config: { damping: 18, stiffness: 140 },
    });
    const opacity = clamp01(inProg) * clamp01(1 - (local > dur - 10 ? (local - (dur - 10)) / 10 : 0));

    const bigScale = interpolate(inProg, [0, 1], [0.98, 1]);
    const bigY = interpolate(inProg, [0, 1], [10, 0]);

    return (
        <AbsoluteFill style={{ opacity }}>
            <CaptionBox text="Elon Musk isn't" appear={start} hide={end - 10} />
            <div
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: height * 0.42,
                    textAlign: "center",
                    fontFamily: "Inter, Arial, sans-serif",
                    transform: `translateY(${bigY}px) scale(${bigScale})`,
                }}
            >
                <div
                    style={{
                        fontSize: 64,
                        fontWeight: 900,
                        letterSpacing: 1,
                        color: "#4a4a4a",
                    }}
                >
                    ELON&nbsp;&nbsp;MUSK
                </div>
                <div
                    style={{
                        marginTop: 8,
                        fontSize: 22,
                        fontWeight: 600,
                        color: "#6a6a6a",
                    }}
                >
                    isn't just a
                </div>
            </div>
        </AbsoluteFill>
    );
};

const ElonOrbitScene: React.FC<{ start: number; end: number }> = ({ start, end }) => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();
    const local = frame - start;
    const dur = end - start;

    const enter = spring({
        frame: local,
        fps,
        config: { damping: 20, stiffness: 160 },
    });
    const exit = clamp01(
        1 -
        spring({
            frame: local - (dur - 18),
            fps,
            config: { damping: 20, stiffness: 160 },
        })
    );

    const opacity = clamp01(enter) * exit;

    const slideUp = interpolate(enter, [0, 1], [40, 0]);
    const rot = interpolate(local, [0, dur], [0, 110]);

    const green = "#b9ff9f"; // soft neon green like the reference

    const orbitR = width * 0.33;
    const nodes = useMemo(
        () => [
            { a: 210 },
            { a: 250 },
            { a: 290 },
            { a: 330 },
            { a: 10 },
            { a: 50 },
        ],
        []
    );

    return (
        <AbsoluteFill style={{ opacity }}>
            <CaptionBox text="Elon Musk isn't just a CEO. He's a business empire in one man." appear={start} hide={end - 6} />

            {/* Header text */}
            <div
                style={{
                    position: "absolute",
                    top: 140,
                    left: 0,
                    right: 0,
                    textAlign: "center",
                    fontFamily: "Inter, Arial, sans-serif",
                }}
            >
                <div style={{ fontSize: 54, fontWeight: 900, color: "#4a4a4a", letterSpacing: 1 }}>
                    ELON MUSK
                </div>
                <div style={{ marginTop: 6, fontSize: 18, fontWeight: 650, color: "#6b6b6b" }}>
                    he's a business empire
                </div>
            </div>

            {/* Vector “Elon + skyline” block */}
            <div
                style={{
                    position: "absolute",
                    left: "50%",
                    top: 250,
                    transform: `translate(-50%, 0) translateY(${slideUp}px)`,
                    width: width * 0.84,
                    height: height * 0.62,
                }}
            >
                {/* Skyline */}
                <svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 400 420"
                    style={{ position: "absolute", left: 0, top: 0, opacity: 0.55 }}
                >
                    <defs>
                        <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#bdbdbd" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#9d9d9d" stopOpacity="0.55" />
                        </linearGradient>
                    </defs>
                    <rect x="30" y="120" width="60" height="180" fill="url(#g)" />
                    <rect x="92" y="160" width="54" height="140" fill="url(#g)" />
                    <rect x="150" y="90" width="74" height="210" fill="url(#g)" />
                    <rect x="230" y="130" width="52" height="170" fill="url(#g)" />
                    <rect x="286" y="110" width="84" height="190" fill="url(#g)" />
                </svg>

                {/* “Elon” silhouette */}
                <svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 400 420"
                    style={{ position: "absolute", left: 0, top: 0 }}
                >
                    <g opacity="0.9">
                        {/* head */}
                        <ellipse cx="200" cy="185" rx="34" ry="34" fill="#bdbdbd" />
                        {/* neck */}
                        <rect x="186" y="215" width="28" height="18" rx="6" fill="#b7b7b7" />
                        {/* suit body */}
                        <path
                            d="M120 380c10-70 35-120 68-145 9 22 27 34 52 34 25 0 43-12 52-34 33 25 58 75 68 145H120z"
                            fill="#6e6e6e"
                            opacity="0.88"
                        />
                        {/* inner shirt */}
                        <path
                            d="M185 238c5 8 10 12 15 12s10-4 15-12c8 10 18 26 20 36-10 10-22 16-35 16s-25-6-35-16c2-10 12-26 20-36z"
                            fill="#cfcfcf"
                            opacity="0.85"
                        />
                        {/* tie */}
                        <path d="M200 250l12 26-12 60-12-60 12-26z" fill="#8a8a8a" />
                        {/* arms */}
                        <path d="M120 320c20-35 46-58 78-72l-4 18c-26 14-44 32-56 56H120z" fill="#7a7a7a" />
                        <path d="M280 248c32 14 58 37 78 72h-18c-12-24-30-42-56-56l-4-18z" fill="#7a7a7a" />
                        {/* hands */}
                        <ellipse cx="145" cy="325" rx="18" ry="10" fill="#bdbdbd" opacity="0.65" />
                        <ellipse cx="255" cy="325" rx="18" ry="10" fill="#bdbdbd" opacity="0.65" />
                    </g>
                </svg>

                {/* Orbit ring (green) */}
                <svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 400 420"
                    style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        transform: `rotate(${rot}deg)`,
                        transformOrigin: "50% 58%",
                    }}
                >
                    {/* Ring path */}
                    <ellipse
                        cx="200"
                        cy="290"
                        rx={orbitR}
                        ry={orbitR * 0.36}
                        fill="none"
                        stroke={green}
                        strokeWidth={4}
                        opacity={0.75}
                    />

                    {/* Nodes */}
                    {nodes.map((n, i) => {
                        const a = ((n.a + rot) * Math.PI) / 180;
                        const x = 200 + orbitR * Math.cos(a);
                        const y = 290 + orbitR * 0.36 * Math.sin(a);
                        return (
                            <circle
                                key={i}
                                cx={x}
                                cy={y}
                                r={12}
                                fill={green}
                                opacity={0.9}
                            />
                        );
                    })}
                </svg>
            </div>
        </AbsoluteFill>
    );
};

const LogoSequenceScene: React.FC<{ start: number; end: number }> = ({ start, end }) => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    const local = frame - start;
    const dur = end - start;

    const enter = spring({ frame: local, fps, config: { damping: 18, stiffness: 160 } });
    const opacity = clamp01(enter) * clamp01(1 - (local > dur - 10 ? (local - (dur - 10)) / 10 : 0));

    // segment timing (matches the reference “accumulating labels” beats)
    const seg = [
        { from: 0, to: 30, key: "tesla" as const },
        { from: 30, to: 60, key: "spacex" as const },
        { from: 60, to: 90, key: "x" as const },
        { from: 90, to: 120, key: "neuralink" as const },
        { from: 120, to: 150, key: "boring" as const },
    ];

    const active = seg.find((s) => local >= s.from && local < s.to)?.key ?? "boring";

    const r = Math.min(width, height) * 0.19;
    const rot = interpolate(local, [0, dur], [0, 55]);

    const labels = [
        { text: "Tesla", showAt: 0, x: width * 0.25, y: height * 0.52 },
        { text: "SpaceX", showAt: 30, x: width * 0.30, y: height * 0.45 },
        { text: "X", showAt: 60, x: width * 0.52, y: height * 0.40 },
        { text: "Neuralink", showAt: 90, x: width * 0.74, y: height * 0.45 },
        { text: "TBC", showAt: 120, x: width * 0.76, y: height * 0.52 },
    ];

    return (
        <AbsoluteFill style={{ opacity }}>
            {/* Caption continues from prior scene in the reference; keep it subtle */}
            <CaptionBox
                text="Elon Musk isn't just a CEO. He's a business empire in one man."
                appear={start}
                hide={end - 10}
            />

            <CenterCircle size={Math.round(r * 2)}>
                {active === "tesla" && <LogoTesla />}
                {active === "spacex" && <LogoSpaceX />}
                {active === "x" && <LogoX />}
                {active === "neuralink" && <LogoNeuralink />}
                {active === "boring" && <LogoBoring />}
            </CenterCircle>

            <RingArc r={r * 1.05} stroke="#cfcfcf" strokeWidth={6} opacity={0.85} rotationDeg={rot} />

            {labels.map((l, i) => {
                const t = clamp01((local - l.showAt) / 10);
                return (
                    <Label
                        key={i}
                        text={l.text}
                        x={l.x}
                        y={l.y}
                        opacity={t}
                    />
                );
            })}
        </AbsoluteFill>
    );
};

const Label: React.FC<{ text: string; x: number; y: number; opacity?: number }> = ({
    text,
    x,
    y,
    opacity = 1,
}) => {
    return (
        <div
            style={{
                position: "absolute",
                left: x,
                top: y,
                transform: "translate(-50%, -50%)",
                fontFamily: "Inter, Arial, sans-serif",
                fontSize: 16,
                fontWeight: 700,
                color: "#6a6a6a",
                opacity,
                filter: "blur(0.0px)",
            }}
        >
            {text}
        </div>
    );
};

// -----------------------------
// Main Composition
// -----------------------------
export const MyComposition: React.FC = () => {
    // Timeline tuned to your 12.16s video (30fps, ~365 frames)
    // 0–60   : hub intro
    // 60–120 : title
    // 120–210: elon + orbit
    // 210–365: logo sequence (accumulating labels)
    return (
        <AbsoluteFill>
            <RadialBg />
            <HubIntro start={0} end={60} />
            <TitleScene start={60} end={120} />
            <ElonOrbitScene start={120} end={210} />
            <LogoSequenceScene start={210} end={365} />
        </AbsoluteFill>
    );
};
