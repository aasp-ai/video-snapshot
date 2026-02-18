import React, { useMemo } from "react";
import {
    AbsoluteFill,
    interpolate,
    spring,
    useCurrentFrame,
    useVideoConfig,
    Easing,
} from "remotion";

/**
 * RoydMedia-style paper/collage story composition
 * Matches your recording: 464x820, 30fps, ~944 frames
 *
 * Replace placeholder cutouts/images with your assets:
 * - avatarCutoutUrl
 * - broll1Url, broll2Url
 */

export const MyComposition: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    // ===== Timeline (frames) – aligned to your recording vibe =====
    // Feel free to tweak these numbers to match your exact cut points.
    const S1 = { start: 0, end: 120 }; // teal CTA
    const S2 = { start: 120, end: 240 }; // blue master
    const S3 = { start: 240, end: 330 }; // red part3
    const S4 = { start: 330, end: 540 }; // red details
    const S5 = { start: 540, end: 735 }; // teal b-roll
    const S6 = { start: 735, end: 840 }; // yellow animated
    const S7 = { start: 840, end: 944 }; // teal CTA end

    return (
        <AbsoluteFill style={{ backgroundColor: "#000" }}>
            {/* Render scenes */}
            <SceneTealCTA frame={frame} range={S1} />
            <SceneBlueMaster frame={frame} range={S2} />
            <SceneRedPart3 frame={frame} range={S3} />
            <SceneRedDetails frame={frame} range={S4} />
            <SceneTealBroll frame={frame} range={S5} />
            <SceneYellowAnimated frame={frame} range={S6} />
            <SceneTealCTA frame={frame} range={S7} isEnd />
            {/* Global brand/footer */}
            <BrandFooter />
        </AbsoluteFill>
    );
};

// ==============================
// Common helpers
// ==============================

type Range = { start: number; end: number };

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

function inRange(frame: number, r: Range) {
    return frame >= r.start && frame < r.end;
}

function localFrame(frame: number, r: Range) {
    return frame - r.start;
}

/**
 * Paper wipe similar to your recording: white crumpled sheet slides in/out
 * + torn edge effect + shadow.
 */
const PaperWipe: React.FC<{
    frame: number;
    range: Range;
    mode: "in" | "out";
}> = ({ frame, range, mode }) => {
    const { fps, width, height } = useVideoConfig();
    if (!inRange(frame, range)) return null;

    const f = localFrame(frame, range);

    // Use ~16 frames like your paper wipe speed
    const dur = 18;

    const t = clamp01(f / dur);
    const eased = Easing.bezier(0.2, 0.8, 0.2, 1)(t);

    // slide from left
    const x =
        mode === "in"
            ? interpolate(eased, [0, 1], [-width * 1.25, 0])
            : interpolate(eased, [0, 1], [0, width * 1.1]);

    // Slight wobble like paper
    const rot = interpolate(
        Math.sin((f / fps) * 10),
        [-1, 1],
        [-0.8, 0.8]
    );

    return (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
            <div
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: width * 1.2,
                    height,
                    transform: `translateX(${x}px) rotate(${rot}deg)`,
                    transformOrigin: "left center",
                    background: "#f6f3ee",
                    boxShadow: "20px 0 40px rgba(0,0,0,0.25)",
                    overflow: "hidden",
                }}
            >
                {/* Crumple texture (SVG turbulence) */}
                <CrumpleOverlay opacity={0.22} />
                {/* Torn edge - on the leading/revealing edge */}
                <TornEdge side={mode === "in" ? "right" : "left"} />
            </div>
        </AbsoluteFill>
    );
};

const CrumpleOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.18 }) => {
    const { width, height } = useVideoConfig();
    return (
        <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            style={{
                position: "absolute",
                inset: 0,
                opacity,
                mixBlendMode: "multiply",
            }}
        >
            <filter id="crumple">
                <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.012"
                    numOctaves="3"
                    seed="2"
                />
                <feColorMatrix
                    type="matrix"
                    values="
            0.9 0 0 0 0
            0 0.9 0 0 0
            0 0 0.9 0 0
            0 0 0 0.9 0"
                />
            </filter>
            <rect width="100%" height="100%" filter="url(#crumple)" />
        </svg>
    );
};

const TornEdge: React.FC<{ side: "right" | "left" }> = ({ side }) => {
    const { height } = useVideoConfig();
    const w = 44;

    // Pre-baked jagged points for deterministic render (no Math.random in render)
    const pts = useMemo(() => {
        const step = 26;
        const amplitude = 16;
        const arr: Array<[number, number]> = [];
        for (let y = 0; y <= height + step; y += step) {
            // deterministic wiggle
            const jitter =
                Math.sin(y * 0.07) * amplitude + Math.sin(y * 0.19) * (amplitude * 0.35);
            arr.push([jitter, y]);
        }
        return arr;
    }, [height]);

    const path = (() => {
        // Build a torn-edge polygon
        const x0 = side === "right" ? 0 : w;
        const x1 = side === "right" ? w : 0;

        const p0 = `M ${x0} 0`;
        const mid = pts
            .map(([jx, y]) => {
                const x = side === "right" ? x0 + jx : x0 - jx;
                return `L ${x} ${y}`;
            })
            .join(" ");
        const close = `L ${x1} ${height} L ${x1} 0 Z`;
        return `${p0} ${mid} ${close}`;
    })();

    return (
        <svg
            width={w}
            height={height}
            viewBox={`0 0 ${w} ${height}`}
            style={{
                position: "absolute",
                top: 0,
                [side]: 0,
                filter: "drop-shadow(6px 0 6px rgba(0,0,0,0.2))",
                opacity: 1,
            }}
        >
            <path d={path} fill="#f6f3ee" />
            {/* tiny shadow line */}
            <rect
                x={side === "right" ? 0 : w - 4}
                y={0}
                width={4}
                height={height}
                fill="rgba(0,0,0,0.08)"
            />
        </svg>
    );
};

const TextureOverlay: React.FC<{
    opacity?: number;
    vignette?: number;
}> = ({ opacity = 0.18, vignette = 0.35 }) => {
    const { width, height } = useVideoConfig();
    return (
        <>
            {/* Grain */}
            <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                style={{
                    position: "absolute",
                    inset: 0,
                    opacity,
                    mixBlendMode: "overlay",
                    pointerEvents: "none",
                }}
            >
                <filter id="grain">
                    <feTurbulence
                        type="turbulence"
                        baseFrequency="0.9"
                        numOctaves="2"
                        seed="3"
                    />
                    <feColorMatrix type="saturate" values="0" />
                </filter>
                <rect width="100%" height="100%" filter="url(#grain)" />
            </svg>

            {/* Vignette */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background:
                        "radial-gradient(circle at 50% 40%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.25) 55%, rgba(0,0,0,0.55) 100%)",
                    opacity: vignette,
                }}
            />
        </>
    );
};

const TitleBlock: React.FC<{
    top?: number;
    lines: string[];
    color?: string;
    shadow?: string;
    scale?: number;
    appear: number; // 0..1
    align?: "center" | "left";
}> = ({
    top = 150,
    lines,
    color = "#ffffff",
    shadow = "0px 6px 0px rgba(0,0,0,0.18)",
    scale = 1,
    appear,
    align = "center",
}) => {
        const y = interpolate(appear, [0, 1], [18, 0]);
        const a = appear;

        return (
            <div
                style={{
                    position: "absolute",
                    top,
                    left: 0,
                    right: 0,
                    textAlign: align,
                    transform: `translateY(${y}px) scale(${interpolate(
                        appear,
                        [0, 1],
                        [0.98, 1]
                    )})`,
                    opacity: a,
                    fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
                    letterSpacing: 1,
                    lineHeight: 0.95,
                    textTransform: "uppercase",
                }}
            >
                {lines.map((l, i) => (
                    <div
                        key={i}
                        style={{
                            fontSize: 64 * scale,
                            color,
                            textShadow: shadow,
                        }}
                    >
                        {l}
                    </div>
                ))}
            </div>
        );
    };

const SmallTopCaption: React.FC<{ text: string }> = ({ text }) => (
    <div
        style={{
            position: "absolute",
            top: 26,
            left: 20,
            right: 20,
            fontFamily: "DM Sans, Inter, Arial, sans-serif",
            fontSize: 10,
            fontWeight: 700,
            color: "rgba(255,255,255,0.88)",
            background: "rgba(0,0,0,0.35)",
            padding: "6px 10px",
            borderRadius: 999,
            textTransform: "uppercase",
            letterSpacing: 0.6,
        }}
    >
        {text}
    </div>
);

const BrandFooter: React.FC = () => (
    <div
        style={{
            position: "absolute",
            bottom: 14,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
            fontSize: 18,
            letterSpacing: 2,
            opacity: 0.35,
            color: "#ffffff",
            textTransform: "uppercase",
            pointerEvents: "none",
        }}
    >
        ROYDMEDIA
    </div>
);

// ==============================
// Scene 1/7: Teal CTA (TO GET EDITING ASSETS + IG pill + cursor)
// ==============================

const SceneTealCTA: React.FC<{
    frame: number;
    range: Range;
    isEnd?: boolean;
}> = ({ frame, range, isEnd = false }) => {
    const { fps, width } = useVideoConfig();
    if (!inRange(frame, range)) return null;
    const f = localFrame(frame, range);

    // Appear timings similar to recording (text then pill then cursor)
    const appear = spring({
        fps,
        frame: f,
        config: { damping: 16, mass: 0.8, stiffness: 120 },
    });

    const pillIn = spring({
        fps,
        frame: f - 14,
        config: { damping: 18, mass: 0.8, stiffness: 140 },
    });

    const cursorIn = spring({
        fps,
        frame: f - 26,
        config: { damping: 14, mass: 0.7, stiffness: 160 },
    });

    const click = clamp01(interpolate(f, [44, 52], [0, 1]));
    const clickScale = interpolate(
        click,
        [0, 1],
        [1, 0.92],
        { extrapolateRight: "clamp" }
    );

    return (
        <AbsoluteFill
            style={{
                background: "linear-gradient(135deg, #14c5b1 0%, #00a9a1 100%)",
            }}
        >
            <TextureOverlay opacity={0.14} vignette={0.25} />
            <SmallTopCaption
                text={
                    isEnd
                        ? "Download from bio • follow for daily editing assets"
                        : "Want pro editing assets? follow for daily editing assets"
                }
            />

            {/* Big title */}
            <div style={{ position: "absolute", top: 260, left: 0, right: 0 }}>
                <div
                    style={{
                        textAlign: "center",
                        fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
                        color: "#fff",
                        textTransform: "uppercase",
                        letterSpacing: 1,
                        textShadow: "0px 8px 0px rgba(0,0,0,0.12)",
                        opacity: appear,
                        transform: `translateY(${interpolate(appear, [0, 1], [18, 0])}px)`,
                    }}
                >
                    <div style={{ fontSize: 72, lineHeight: 0.95 }}>TO GET</div>
                    <div style={{ fontSize: 72, lineHeight: 0.95 }}>EDITING ASSETS</div>
                </div>
            </div>

            {/* IG pill */}
            <div
                style={{
                    position: "absolute",
                    top: 420,
                    left: 0,
                    right: 0,
                    display: "flex",
                    justifyContent: "center",
                    opacity: pillIn,
                    transform: `translateY(${interpolate(pillIn, [0, 1], [14, 0])}px)`,
                }}
            >
                <div
                    style={{
                        width: Math.min(310, width - 60),
                        height: 56,
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.95)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0 14px",
                        boxShadow: "0 14px 30px rgba(0,0,0,0.20)",
                    }}
                >
                    <div
                        style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            background:
                                "linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)",
                        }}
                    />
                    <div
                        style={{
                            flex: 1,
                            marginLeft: 12,
                            fontFamily: "DM Sans, Inter, Arial, sans-serif",
                            fontWeight: 800,
                            color: "#111",
                            fontSize: 18,
                        }}
                    >
                        roydmedia
                    </div>
                    <div
                        style={{
                            width: 56,
                            height: 34,
                            borderRadius: 999,
                            background: "#0b0b10",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: "DM Sans, Inter, Arial, sans-serif",
                            fontWeight: 900,
                            fontSize: 12,
                            letterSpacing: 0.8,
                            textTransform: "uppercase",
                        }}
                    >
                        follow
                    </div>
                </div>
            </div>

            {/* Cursor click */}
            <div
                style={{
                    position: "absolute",
                    top: 470,
                    left: "62%",
                    width: 70,
                    height: 70,
                    opacity: cursorIn,
                    transform: `translate(-50%, 0) scale(${interpolate(
                        cursorIn,
                        [0, 1],
                        [0.85, 1]
                    )})`,
                }}
            >
                <div
                    style={{
                        width: 0,
                        height: 0,
                        borderLeft: "18px solid transparent",
                        borderRight: "18px solid transparent",
                        borderTop: "34px solid #111",
                        transform: `rotate(-20deg) scale(${clickScale})`,
                        filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.25))",
                    }}
                />
                {/* Click ring */}
                <div
                    style={{
                        position: "absolute",
                        left: 18,
                        top: 22,
                        width: 26,
                        height: 26,
                        borderRadius: 999,
                        border: "3px solid rgba(255,255,255,0.9)",
                        opacity: interpolate(click, [0, 1], [0, 1]),
                        transform: `scale(${interpolate(click, [0, 1], [0.7, 1.35])})`,
                    }}
                />
            </div>

            {/* Entry: reveal */}
            <PaperWipe
                frame={frame}
                range={{ start: range.start, end: range.start + 18 }}
                mode="out"
            />
            {/* Exit: cover */}
            <PaperWipe
                frame={frame}
                range={{ start: range.end - 18, end: range.end }}
                mode="in"
            />
        </AbsoluteFill>
    );
};

// ==============================
// Scene 2: Blue "MASTER ..."
// ==============================

const SceneBlueMaster: React.FC<{ frame: number; range: Range }> = ({
    frame,
    range,
}) => {
    const { fps } = useVideoConfig();
    if (!inRange(frame, range)) return null;
    const f = localFrame(frame, range);

    const appear = spring({
        fps,
        frame: f - 8,
        config: { damping: 14, mass: 0.8, stiffness: 120 },
    });

    return (
        <AbsoluteFill style={{ background: "#156b7a" }}>
            <TextureOverlay opacity={0.18} vignette={0.35} />
            <SmallTopCaption text="Master a skill • editing step by step" />

            {/* MASTER */}
            <TitleBlock
                top={170}
                lines={["MASTER", "ALL BASICS"]}
                color="#f7d154"
                scale={0.95}
                appear={appear}
                shadow="0px 8px 0px rgba(0,0,0,0.22)"
            />

            {/* Sticker cutout placeholder (replace with your cutout PNG) */}
            <div
                style={{
                    position: "absolute",
                    bottom: 70,
                    left: "50%",
                    transform: `translateX(-50%) translateY(${interpolate(
                        appear,
                        [0, 1],
                        [16, 0]
                    )}px)`,
                    opacity: appear,
                    width: 220,
                    height: 280,
                    borderRadius: 28,
                    background: "rgba(255,255,255,0.06)",
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "center",
                    boxShadow: "0 22px 40px rgba(0,0,0,0.25)",
                }}
            >
                <div
                    style={{
                        width: 200,
                        height: 260,
                        borderRadius: 28,
                        background: "#ffffff",
                        clipPath:
                            "polygon(8% 6%, 92% 0%, 98% 18%, 92% 96%, 10% 100%, 0% 86%, 3% 22%)",
                        border: "8px solid #fff",
                        boxShadow: "0 12px 24px rgba(0,0,0,0.25)",
                        position: "relative",
                        overflow: "hidden",
                    }}
                >
                    {/* Face placeholder */}
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            background:
                                "linear-gradient(180deg, rgba(0,0,0,0.05), rgba(0,0,0,0.12))",
                        }}
                    />
                    <div
                        style={{
                            position: "absolute",
                            bottom: 22,
                            left: 18,
                            right: 18,
                            height: 40,
                            borderRadius: 16,
                            background: "#0b0b10",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: "DM Sans, Inter, Arial, sans-serif",
                            fontWeight: 900,
                            letterSpacing: 1,
                            textTransform: "uppercase",
                            fontSize: 12,
                            opacity: 0.9,
                        }}
                    >
                        Your Cutout Here
                    </div>
                </div>
            </div>

            <PaperWipe
                frame={frame}
                range={{ start: range.start, end: range.start + 18 }}
                mode="out"
            />
            <PaperWipe
                frame={frame}
                range={{ start: range.end - 18, end: range.end }}
                mode="in"
            />
        </AbsoluteFill>
    );
};

// ==============================
// Scene 3: Red "PART3"
// ==============================

const SceneRedPart3: React.FC<{ frame: number; range: Range }> = ({
    frame,
    range,
}) => {
    const { fps } = useVideoConfig();
    if (!inRange(frame, range)) return null;
    const f = localFrame(frame, range);

    const appear = spring({
        fps,
        frame: f,
        config: { damping: 12, mass: 0.7, stiffness: 170 },
    });

    return (
        <AbsoluteFill style={{ background: "#b3212e" }}>
            <TextureOverlay opacity={0.16} vignette={0.35} />
            <SmallTopCaption text="Master a skill • editing step by step" />
            <TitleBlock
                top={310}
                lines={["PART3"]}
                color="#ffffff"
                scale={1.05}
                appear={appear}
                shadow="0px 10px 0px rgba(0,0,0,0.22)"
            />
            <PaperWipe
                frame={frame}
                range={{ start: range.start, end: range.start + 18 }}
                mode="out"
            />
            <PaperWipe
                frame={frame}
                range={{ start: range.end - 18, end: range.end }}
                mode="in"
            />
        </AbsoluteFill>
    );
};

// ==============================
// Scene 4: Red Details (motion graphics + sticker cards)
// ==============================

const SceneRedDetails: React.FC<{ frame: number; range: Range }> = ({
    frame,
    range,
}) => {
    const { fps, width } = useVideoConfig();
    if (!inRange(frame, range)) return null;
    const f = localFrame(frame, range);

    const appear = spring({
        fps,
        frame: f - 6,
        config: { damping: 14, mass: 0.9, stiffness: 130 },
    });

    const card1 = spring({
        fps,
        frame: f - 18,
        config: { damping: 16, mass: 0.9, stiffness: 140 },
    });

    const card2 = spring({
        fps,
        frame: f - 28,
        config: { damping: 16, mass: 0.9, stiffness: 140 },
    });

    return (
        <AbsoluteFill style={{ background: "#b3212e" }}>
            <TextureOverlay opacity={0.16} vignette={0.35} />
            <SmallTopCaption text="These are the BEST motion graphics transitions" />

            <div style={{ position: "absolute", top: 150, left: 0, right: 0 }}>
                <div
                    style={{
                        textAlign: "center",
                        opacity: appear,
                        transform: `translateY(${interpolate(appear, [0, 1], [14, 0])}px)`,
                    }}
                >
                    <div
                        style={{
                            fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
                            fontSize: 56,
                            color: "#ffd34d",
                            letterSpacing: 1,
                            textTransform: "uppercase",
                            textShadow: "0px 8px 0px rgba(0,0,0,0.22)",
                        }}
                    >
                        PART3
                    </div>
                    <div
                        style={{
                            fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
                            fontSize: 34,
                            color: "#ffffff",
                            letterSpacing: 1,
                            textTransform: "uppercase",
                            opacity: 0.95,
                        }}
                    >
                        MOTION GRAPHICS
                    </div>
                    <div
                        style={{
                            marginTop: 6,
                            fontFamily: "DM Sans, Inter, Arial, sans-serif",
                            fontSize: 12,
                            fontWeight: 900,
                            letterSpacing: 1.2,
                            textTransform: "uppercase",
                            color: "rgba(255,255,255,0.85)",
                        }}
                    >
                        unfolding paper graphics
                    </div>
                </div>
            </div>

            {/* Sticker cards like your recording */}
            <div
                style={{
                    position: "absolute",
                    top: 310,
                    left: 24,
                    right: 24,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 14,
                }}
            >
                <StickerCard
                    label="01"
                    title="Paper Unfold"
                    progress={card1}
                    accent="#ffd34d"
                />
                <StickerCard
                    label="02"
                    title="Cutout Collage"
                    progress={card2}
                    accent="#ffffff"
                />
            </div>

            {/* Big sticker element at bottom */}
            <div
                style={{
                    position: "absolute",
                    bottom: 70,
                    left: 24,
                    right: 24,
                    opacity: appear,
                    transform: `translateY(${interpolate(appear, [0, 1], [18, 0])}px)`,
                    display: "flex",
                    justifyContent: "center",
                }}
            >
                <div
                    style={{
                        width: Math.min(360, width - 48),
                        height: 190,
                        borderRadius: 28,
                        background: "#0b0b10",
                        color: "#fff",
                        boxShadow: "0 18px 32px rgba(0,0,0,0.3)",
                        position: "relative",
                        overflow: "hidden",
                        border: "8px solid #fff",
                        clipPath:
                            "polygon(2% 6%, 98% 0%, 100% 14%, 96% 98%, 6% 100%, 0% 92%, 0% 18%)",
                    }}
                >
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            background:
                                "linear-gradient(135deg, rgba(255,211,77,0.18), rgba(255,255,255,0.06))",
                        }}
                    />
                    <div
                        style={{
                            position: "absolute",
                            top: 18,
                            left: 18,
                            right: 18,
                            fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
                            fontSize: 34,
                            letterSpacing: 1,
                            textTransform: "uppercase",
                        }}
                    >
                        Stickers + Shapes
                    </div>
                    <div
                        style={{
                            position: "absolute",
                            bottom: 18,
                            left: 18,
                            right: 18,
                            fontFamily: "DM Sans, Inter, Arial, sans-serif",
                            fontSize: 13,
                            fontWeight: 800,
                            color: "rgba(255,255,255,0.85)",
                        }}
                    >
                        Replace these placeholders with your images/icons.
                    </div>
                </div>
            </div>

            <PaperWipe
                frame={frame}
                range={{ start: range.start, end: range.start + 18 }}
                mode="out"
            />
            <PaperWipe
                frame={frame}
                range={{ start: range.end - 18, end: range.end }}
                mode="in"
            />
        </AbsoluteFill>
    );
};

const StickerCard: React.FC<{
    label: string;
    title: string;
    accent: string;
    progress: number;
}> = ({ label, title, accent, progress }) => {
    const y = interpolate(progress, [0, 1], [18, 0]);
    const s = interpolate(progress, [0, 1], [0.98, 1]);

    return (
        <div
            style={{
                height: 160,
                borderRadius: 26,
                background: "rgba(255,255,255,0.92)",
                boxShadow: "0 16px 28px rgba(0,0,0,0.25)",
                border: "7px solid #fff",
                clipPath:
                    "polygon(3% 6%, 98% 1%, 100% 18%, 95% 98%, 6% 100%, 0% 92%, 1% 18%)",
                transform: `translateY(${y}px) scale(${s})`,
                opacity: progress,
                position: "relative",
                overflow: "hidden",
            }}
        >
            <div
                style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    width: 44,
                    height: 28,
                    borderRadius: 10,
                    background: accent,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "DM Sans, Inter, Arial, sans-serif",
                    fontWeight: 900,
                    fontSize: 12,
                    color: accent === "#ffffff" ? "#111" : "#111",
                }}
            >
                {label}
            </div>
            <div
                style={{
                    position: "absolute",
                    left: 14,
                    right: 14,
                    top: 54,
                    fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
                    fontSize: 32,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    color: "#111",
                }}
            >
                {title}
            </div>
            <div
                style={{
                    position: "absolute",
                    left: 14,
                    right: 14,
                    bottom: 14,
                    fontFamily: "DM Sans, Inter, Arial, sans-serif",
                    fontSize: 12,
                    fontWeight: 800,
                    color: "rgba(0,0,0,0.65)",
                }}
            >
                Smooth easing • paper look • sticker edges
            </div>
        </div>
    );
};

// ==============================
// Scene 5: Teal B-roll (FREE B-ROLL + B&W frames)
// ==============================

const SceneTealBroll: React.FC<{ frame: number; range: Range }> = ({
    frame,
    range,
}) => {
    const { fps } = useVideoConfig();
    if (!inRange(frame, range)) return null;
    const f = localFrame(frame, range);

    const appear = spring({
        fps,
        frame: f - 8,
        config: { damping: 14, mass: 0.8, stiffness: 130 },
    });

    const card = spring({
        fps,
        frame: f - 20,
        config: { damping: 16, mass: 0.9, stiffness: 140 },
    });

    return (
        <AbsoluteFill
            style={{
                background: "linear-gradient(135deg, #14c5b1 0%, #00a9a1 100%)",
            }}
        >
            <TextureOverlay opacity={0.14} vignette={0.25} />
            <SmallTopCaption text="Free B-roll • for your edits" />

            <div style={{ position: "absolute", top: 120, left: 0, right: 0 }}>
                <div
                    style={{
                        textAlign: "center",
                        opacity: appear,
                        transform: `translateY(${interpolate(appear, [0, 1], [18, 0])}px)`,
                    }}
                >
                    <div
                        style={{
                            fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
                            fontSize: 60,
                            color: "#ffffff",
                            letterSpacing: 1,
                            textTransform: "uppercase",
                            textShadow: "0px 8px 0px rgba(0,0,0,0.12)",
                        }}
                    >
                        FREE B-ROLL
                    </div>
                    <div
                        style={{
                            fontFamily: "Bebas Neue, Impact, Arial Black, sans-serif",
                            fontSize: 30,
                            color: "#ffd34d",
                            letterSpacing: 1,
                            textTransform: "uppercase",
                        }}
                    >
                        PART 1
                    </div>
                    <div
                        style={{
                            marginTop: 6,
                            fontFamily: "DM Sans, Inter, Arial, sans-serif",
                            fontSize: 12,
                            fontWeight: 900,
                            letterSpacing: 1.1,
                            textTransform: "uppercase",
                            color: "rgba(0,0,0,0.6)",
                        }}
                    >
                        old black&white scenes
                    </div>
                </div>
            </div>

            {/* B&W frames grid */}
            <div
                style={{
                    position: "absolute",
                    top: 260,
                    left: 24,
                    right: 24,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 14,
                    opacity: card,
                    transform: `translateY(${interpolate(card, [0, 1], [18, 0])}px)`,
                }}
            >
                <BWFrame />
                <BWFrame />
                <BWFrame />
                <BWFrame />
            </div>

            <PaperWipe
                frame={frame}
                range={{ start: range.start, end: range.start + 18 }}
                mode="out"
            />
            <PaperWipe
                frame={frame}
                range={{ start: range.end - 18, end: range.end }}
                mode="in"
            />
        </AbsoluteFill>
    );
};

const BWFrame: React.FC = () => (
    <div
        style={{
            height: 150,
            borderRadius: 24,
            background: "rgba(255,255,255,0.92)",
            boxShadow: "0 16px 28px rgba(0,0,0,0.22)",
            border: "7px solid #fff",
            overflow: "hidden",
            position: "relative",
            clipPath:
                "polygon(3% 6%, 98% 1%, 100% 18%, 95% 98%, 6% 100%, 0% 92%, 1% 18%)",
        }}
    >
        {/* Fake B&W still */}
        <div
            style={{
                position: "absolute",
                inset: 0,
                background:
                    "linear-gradient(135deg, rgba(0,0,0,0.12), rgba(0,0,0,0.02))",
            }}
        />
        <svg
            viewBox="0 0 100 100"
            style={{
                position: "absolute",
                inset: 0,
                opacity: 0.55,
            }}
        >
            <filter id="bwgrain">
                <feTurbulence
                    type="turbulence"
                    baseFrequency="0.7"
                    numOctaves="2"
                    seed="4"
                />
                <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100" height="100" filter="url(#bwgrain)" />
        </svg>
    </div>
);

// ==============================
// Scene 6: Yellow "ANIMATED"
// ==============================

const SceneYellowAnimated: React.FC<{ frame: number; range: Range }> = ({
    frame,
    range,
}) => {
    const { fps } = useVideoConfig();
    if (!inRange(frame, range)) return null;
    const f = localFrame(frame, range);

    const appear = spring({
        fps,
        frame: f - 6,
        config: { damping: 12, mass: 0.7, stiffness: 170 },
    });

    return (
        <AbsoluteFill style={{ background: "#d3a11b" }}>
            <TextureOverlay opacity={0.15} vignette={0.32} />
            <SmallTopCaption text="These are the best transitions" />
            <TitleBlock
                top={290}
                lines={["ANIMATED"]}
                color="#ff3d3d"
                scale={0.95}
                appear={appear}
                shadow="0px 10px 0px rgba(0,0,0,0.18)"
            />

            <PaperWipe
                frame={frame}
                range={{ start: range.start, end: range.start + 18 }}
                mode="out"
            />
            <PaperWipe
                frame={frame}
                range={{ start: range.end - 18, end: range.end }}
                mode="in"
            />
        </AbsoluteFill>
    );
};
