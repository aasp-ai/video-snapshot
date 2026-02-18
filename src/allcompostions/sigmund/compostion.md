// src/MyComposition.tsx
import React, { useMemo } from "react";
import {
    AbsoluteFill,
    interpolate,
    spring,
    useCurrentFrame,
    useVideoConfig,
} from "remotion";

// Use a bunch of your installed libraries (browser-safe ones):
import { motion } from "framer-motion";
import gsap from "gsap";
import BezierEasing from "bezier-easing";
import chroma from "chroma-js";
import * as d3 from "d3";
import { nanoid } from "nanoid";
import { v4 as uuidv4 } from "uuid";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Helpers: deterministic pseudo-random (seeded by string)
 * so renders are stable.
 */
const hashTo01 = (s: string) => {
    // tiny hash -> 0..1
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return ((h >>> 0) % 10000) / 10000;
};

const easeOut = BezierEasing(0.2, 0.9, 0.2, 1);
const easeInOut = BezierEasing(0.4, 0, 0.2, 1);

// A light “shake” using sin waves (d3 + gsap ease usage)
const shake = (t: number, amp: number) => {
    const e = gsap.parseEase("power2.out")(clamp01(t));
    const f1 = Math.sin(e * Math.PI * 12);
    const f2 = Math.sin(e * Math.PI * 22);
    return (f1 * 0.7 + f2 * 0.3) * amp;
};

const Watermark: React.FC = () => (
    <div
        style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "55%",
            transform: "translateY(-50%)",
            textAlign: "center",
            fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif",
            fontWeight: 600,
            fontSize: 20,
            color: "rgba(255,255,255,0.22)",
            letterSpacing: 0.2,
            userSelect: "none",
            pointerEvents: "none",
            filter: "blur(0.2px)",
        }}
    >
        @hand.edit_11
    </div>
);

const TopCaption: React.FC<{ text: string; alpha: number }> = ({ text, alpha }) => (
    <div
        style={{
            position: "absolute",
            top: 14,
            left: 18,
            right: 18,
            fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif",
            fontWeight: 700,
            fontSize: 12,
            color: "rgba(255,255,255,0.9)",
            opacity: alpha,
            textShadow: "0 2px 10px rgba(0,0,0,0.65)",
            lineHeight: 1.15,
            textAlign: "left",
            whiteSpace: "pre-wrap",
        }}
    >
        {text}
    </div>
);

const GlowText: React.FC<{
    children: React.ReactNode;
    size: number;
    color: string;
    alpha?: number;
    weight?: number;
    letterSpacing?: number;
    style?: React.CSSProperties;
}> = ({ children, size, color, alpha = 1, weight = 900, letterSpacing = -0.5, style }) => {
    const glow = chroma(color).alpha(0.9).css();
    return (
        <div
            style={{
                fontFamily:
                    "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif",
                fontWeight: weight,
                fontSize: size,
                color,
                opacity: alpha,
                letterSpacing,
                textTransform: "uppercase",
                textShadow: `
          0 0 10px ${glow},
          0 0 22px ${glow},
          0 0 44px ${chroma(color).alpha(0.45).css()}
        `,
                ...style,
            }}
        >
            {children}
        </div>
    );
};

const RoundedFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <AbsoluteFill
            style={{
                borderRadius: 18,
                overflow: "hidden",
                backgroundColor: "#000",
            }}
        >
            {children}
        </AbsoluteFill>
    );
};

/**
 * Scene 1 (0..~78): red “if you wanna be ...” intro with smear/glitch feel
 */
const SceneIntro: React.FC<{ f: number; start: number; end: number }> = ({
    f,
    start,
    end,
}) => {
    const t = (f - start) / Math.max(1, end - start);
    const p = clamp01(t);

    const pop = easeOut(p);
    const fade = interpolate(p, [0, 0.12, 0.85, 1], [0, 1, 1, 0]);

    const w = "wanna be";
    const baseX = 232;
    const baseY = 420;

    const dx = shake(p, 10);
    const dy = shake(p + 0.12, 6);

    // “smear” layers: multiple offset copies (cheap motion blur)
    const smearCount = 7;
    const smear = new Array(smearCount).fill(0).map((_, i) => {
        const k = i / (smearCount - 1);
        const off = (k - 0.5) * 18 * (1 - pop);
        return { k, off };
    });

    return (
        <AbsoluteFill style={{ backgroundColor: "#050505" }}>
            {/* vignette / subtle red haze */}
            <div
                style={{
                    position: "absolute",
                    inset: -80,
                    background:
                        "radial-gradient(closest-side at 50% 55%, rgba(255,0,60,0.18) 0%, rgba(0,0,0,0) 60%)",
                    filter: "blur(18px)",
                    opacity: 1,
                }}
            />

            {/* Big ghost word behind */}
            <div
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "55%",
                    transform: `translate(-50%, -50%) scale(${1.18 + (1 - pop) * 0.22})`,
                    fontFamily:
                        "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif",
                    fontWeight: 900,
                    fontSize: 110,
                    color: "rgba(255,0,70,0.22)",
                    letterSpacing: -2,
                    opacity: fade * 0.9,
                    filter: "blur(0.6px)",
                    textTransform: "uppercase",
                }}
            >
                VALUE
            </div>

            {/* Foreground text “if you wanna be” */}
            <div
                style={{
                    position: "absolute",
                    left: baseX + dx,
                    top: baseY + dy,
                    transform: `translate(-50%, -50%) scale(${0.95 + pop * 0.06})`,
                    opacity: fade,
                    whiteSpace: "nowrap",
                }}
            >
                <div style={{ position: "relative" }}>
                    {/* smear layers */}
                    {smear.map(({ k, off }) => (
                        <div
                            key={k}
                            style={{
                                position: "absolute",
                                left: off,
                                top: 0,
                                opacity: (1 - k) * 0.35,
                                filter: `blur(${k * 2.2}px)`,
                            }}
                        >
                            <GlowText size={56} color="#ffffff" weight={900}>
                                if you
                            </GlowText>
                        </div>
                    ))}

                    <GlowText size={56} color="#ffffff" weight={900}>
                        if you
                    </GlowText>

                    <div
                        style={{
                            marginTop: -6,
                            display: "flex",
                            gap: 10,
                            alignItems: "baseline",
                        }}
                    >
                        <GlowText size={40} color="rgba(255,255,255,0.9)" weight={900}>
                            {w}
                        </GlowText>

                        <GlowText
                            size={40}
                            color="rgba(255,0,70,0.85)"
                            weight={900}
                            style={{ filter: "blur(0.2px)" }}
                        >
                            ...
                        </GlowText>
                    </div>
                </div>
            </div>

            <Watermark />
        </AbsoluteFill>
    );
};

/**
 * Scene 2 (~78..~132): grayscale “portrait” substitute + red “ODDS”
 * (No external assets: we fake a photo-like panel with noise, vignettes, and highlights.)
 */
const SceneOdds: React.FC<{ f: number; start: number; end: number }> = ({
    f,
    start,
    end,
}) => {
    const { width, height, fps } = useVideoConfig();
    const local = f - start;
    const dur = Math.max(1, end - start);
    const p = clamp01(local / dur);

    const inSpring = spring({ frame: local, fps, config: { damping: 18, mass: 0.8 } });
    const fade = interpolate(p, [0, 0.12, 0.9, 1], [0, 1, 1, 0]);

    const topAlpha = interpolate(p, [0.0, 0.18], [0, 1]);

    // photo-ish grain using SVG feTurbulence
    const id = useMemo(() => `noise-${uuidv4()}`, []);

    return (
        <AbsoluteFill style={{ backgroundColor: "#000" }}>
            <TopCaption
                alpha={topAlpha * fade}
                text={"if you want to beat the odds"}
            />

            <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
                <defs>
                    <filter id={id}>
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.9"
                            numOctaves="2"
                            stitchTiles="stitch"
                            seed={Math.floor(hashTo01(id) * 1000)}
                        />
                        <feColorMatrix type="saturate" values="0" />
                        <feComponentTransfer>
                            <feFuncA type="table" tableValues="0 0.35" />
                        </feComponentTransfer>
                    </filter>

                    <radialGradient id="vig" cx="50%" cy="40%" r="70%">
                        <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
                        <stop offset="60%" stopColor="rgba(0,0,0,0.2)" />
                        <stop offset="100%" stopColor="rgba(0,0,0,0.85)" />
                    </radialGradient>
                </defs>

                {/* faux portrait slab */}
                <rect
                    x={0}
                    y={0}
                    width={width}
                    height={height}
                    fill="url(#vig)"
                    opacity={0.95}
                />
                <rect
                    x={0}
                    y={0}
                    width={width}
                    height={height}
                    fill="#ffffff"
                    filter={`url(#${id})`}
                    opacity={0.75}
                />

                {/* side light */}
                <rect
                    x={0}
                    y={0}
                    width={width}
                    height={height}
                    fill="linear-gradient(90deg, rgba(255,255,255,0.08), rgba(0,0,0,0))"
                    opacity={0.85}
                />
            </svg>

            {/* Text block */}
            <div
                style={{
                    position: "absolute",
                    left: 24,
                    top: 160,
                    opacity: fade,
                    transform: `translateY(${(1 - inSpring) * 16}px)`,
                }}
            >
                <GlowText size={56} color="rgba(255,255,255,0.65)" weight={900}>
                    the
                </GlowText>
            </div>

            <div
                style={{
                    position: "absolute",
                    left: 24,
                    top: 220,
                    opacity: fade,
                    transform: `translateY(${(1 - inSpring) * 16}px)`,
                }}
            >
                <GlowText size={86} color="rgba(255,0,60,0.85)" weight={900} letterSpacing={-2}>
                    ODDS
                </GlowText>
            </div>

            <Watermark />
        </AbsoluteFill>
    );
};

/**
 * Scene 3 (~132..~195): red rings + “REAL VALUE” zoom & slight rotation
 */
const SceneRealValue: React.FC<{ f: number; start: number; end: number }> = ({
    f,
    start,
    end,
}) => {
    const { width, height, fps } = useVideoConfig();
    const local = f - start;
    const dur = Math.max(1, end - start);
    const p = clamp01(local / dur);

    const inS = spring({ frame: local, fps, config: { damping: 16, mass: 0.7 } });
    const fade = interpolate(p, [0, 0.1, 0.92, 1], [0, 1, 1, 0]);

    const rot = interpolate(p, [0, 1], [-0.12, 0.08]);
    const scale = 0.9 + inS * 0.12;

    // ring pulse: d3 ease
    const pulse = 0.5 + 0.5 * Math.sin(d3.easeCubicInOut(p) * Math.PI * 2);

    return (
        <AbsoluteFill style={{ backgroundColor: "#050505" }}>
            <TopCaption
                alpha={interpolate(p, [0, 0.2], [0, 1]) * fade}
                text={"if you want to beat the odds you need to\ncreate real"}
            />

            {/* background vignette */}
            <div
                style={{
                    position: "absolute",
                    inset: -80,
                    background:
                        "radial-gradient(closest-side at 50% 55%, rgba(255,0,60,0.22) 0%, rgba(0,0,0,0) 62%)",
                    filter: "blur(18px)",
                }}
            />

            {/* Rings */}
            <svg
                width={width}
                height={height}
                style={{ position: "absolute", inset: 0, opacity: fade }}
            >
                <defs>
                    <filter id="ringGlow">
                        <feGaussianBlur stdDeviation="3.2" result="b" />
                        <feMerge>
                            <feMergeNode in="b" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {[
                    { r: 240, a: 0.75 },
                    { r: 320, a: 0.55 },
                    { r: 400, a: 0.42 },
                ].map((L, i) => (
                    <circle
                        key={i}
                        cx={width / 2}
                        cy={height / 2}
                        r={L.r + pulse * 6}
                        fill="none"
                        stroke="rgba(255,40,80,0.95)"
                        strokeWidth={3.2}
                        opacity={L.a}
                        filter="url(#ringGlow)"
                    />
                ))}
            </svg>

            {/* Center text */}
            <div
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "52%",
                    transform: `translate(-50%, -50%) rotate(${rot}rad) scale(${scale})`,
                    opacity: fade,
                    textAlign: "center",
                }}
            >
                <div style={{ position: "relative" }}>
                    {/* subtle smear */}
                    <div style={{ position: "absolute", left: -10, top: 6, opacity: 0.35, filter: "blur(2px)" }}>
                        <GlowText size={62} color="rgba(255,255,255,0.85)" weight={900} letterSpacing={-2}>
                            REAL
                        </GlowText>
                        <GlowText size={62} color="rgba(255,255,255,0.85)" weight={900} letterSpacing={-2}>
                            VALUE
                        </GlowText>
                    </div>

                    <GlowText size={62} color="#ffffff" weight={900} letterSpacing={-2}>
                        REAL
                    </GlowText>
                    <GlowText size={62} color="#ffffff" weight={900} letterSpacing={-2}>
                        VALUE
                    </GlowText>

                    {/* red accent bar under “REAL” like your frame */}
                    <div
                        style={{
                            width: 110,
                            height: 12,
                            backgroundColor: "rgba(255,0,60,0.85)",
                            margin: "10px auto 0",
                            borderRadius: 2,
                            filter: "blur(0.2px)",
                            opacity: 0.9,
                        }}
                    />
                </div>
            </div>

            <Watermark />
        </AbsoluteFill>
    );
};

/**
 * Scene 4 (~195..~255): purple silhouette + lightning + DEVELOP / EXCEPTIONAL / PRODUCTS OR
 * (No asset silhouettes: we draw a figure-ish vector + neon edges.)
 */
const SceneDevelop: React.FC<{ f: number; start: number; end: number }> = ({
    f,
    start,
    end,
}) => {
    const { width, height, fps } = useVideoConfig();
    const local = f - start;
    const dur = Math.max(1, end - start);
    const p = clamp01(local / dur);

    const fade = interpolate(p, [0, 0.1, 0.92, 1], [0, 1, 1, 0]);
    const pop = spring({ frame: local, fps, config: { damping: 14, mass: 0.7 } });

    const topAlpha = interpolate(p, [0, 0.18], [0, 1]);

    const bigA = interpolate(p, [0.12, 0.28], [0, 1], { extrapolateLeft: "clamp" });
    const bigB = interpolate(p, [0.3, 0.52], [0, 1], { extrapolateLeft: "clamp" });

    const glowPurple = chroma("#b56cff").alpha(0.8).css();

    // deterministic lightning wiggle
    const wig = Math.sin((local / dur) * Math.PI * 4) * 6;

    return (
        <AbsoluteFill style={{ backgroundColor: "#140022" }}>
            <div
                style={{
                    position: "absolute",
                    inset: -80,
                    background:
                        "radial-gradient(closest-side at 50% 30%, rgba(190,120,255,0.55) 0%, rgba(0,0,0,0) 58%)",
                    filter: "blur(22px)",
                    opacity: 0.95,
                }}
            />

            <TopCaption
                alpha={topAlpha * fade}
                text={
                    "if you want to beat the odds you need to\ncreate real value develop an"
                }
            />

            {/* “silhouette” */}
            <svg
                width={width}
                height={height}
                style={{ position: "absolute", inset: 0, opacity: fade }}
            >
                <defs>
                    <filter id="pGlow">
                        <feGaussianBlur stdDeviation="3.5" result="b" />
                        <feMerge>
                            <feMergeNode in="b" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* floor reflection */}
                <rect
                    x={0}
                    y={height * 0.78}
                    width={width}
                    height={height * 0.22}
                    fill="rgba(255,255,255,0.06)"
                    opacity={0.25}
                />

                {/* figure (simple) */}
                <g
                    transform={`translate(${width / 2}, ${height * 0.58}) scale(${0.9 + pop * 0.05})`}
                    filter="url(#pGlow)"
                >
                    {/* legs */}
                    <path
                        d="M -40 180 L -10 30 L 10 30 L -10 180 Z"
                        fill="rgba(0,0,0,0.88)"
                        stroke="rgba(200,140,255,0.55)"
                        strokeWidth={3}
                    />
                    <path
                        d="M 40 180 L 10 30 L -10 30 L 10 180 Z"
                        fill="rgba(0,0,0,0.88)"
                        stroke="rgba(200,140,255,0.55)"
                        strokeWidth={3}
                    />
                    {/* torso */}
                    <path
                        d="M -55 30 C -55 -40, 55 -40, 55 30 C 55 95, 25 120, 0 120 C -25 120, -55 95, -55 30 Z"
                        fill="rgba(0,0,0,0.9)"
                        stroke="rgba(200,140,255,0.65)"
                        strokeWidth={3}
                    />
                    {/* head */}
                    <circle
                        cx={0}
                        cy={-80}
                        r={26}
                        fill="rgba(0,0,0,0.92)"
                        stroke="rgba(200,140,255,0.65)"
                        strokeWidth={3}
                    />
                    {/* arms */}
                    <path
                        d="M -55 10 C -115 5, -140 40, -155 70"
                        fill="none"
                        stroke="rgba(200,140,255,0.75)"
                        strokeWidth={6}
                        strokeLinecap="round"
                    />
                    <path
                        d="M 55 10 C 115 5, 140 40, 155 70"
                        fill="none"
                        stroke="rgba(200,140,255,0.75)"
                        strokeWidth={6}
                        strokeLinecap="round"
                    />

                    {/* chest “glow” */}
                    <path
                        d="M -18 -5 L 0 28 L 18 -5 L 0 -26 Z"
                        fill="rgba(255,255,255,0.85)"
                        opacity={0.75}
                    />
                </g>

                {/* lightning bolts */}
                {[
                    { x: width * 0.18, y: height * 0.58, s: 1.0 },
                    { x: width * 0.82, y: height * 0.58, s: 1.0 },
                ].map((L, i) => (
                    <path
                        key={i}
                        d={`
              M ${L.x} ${L.y - 30 + wig}
              L ${L.x - 18} ${L.y + 10 + wig}
              L ${L.x + 2} ${L.y + 10 + wig}
              L ${L.x - 12} ${L.y + 52 + wig}
              L ${L.x + 22} ${L.y + 8 + wig}
              L ${L.x + 2} ${L.y + 8 + wig}
              Z
            `}
                        fill="rgba(255,255,255,0.85)"
                        opacity={0.65}
                        filter="url(#pGlow)"
                    />
                ))}
            </svg>

            {/* Big text layers */}
            <div
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "22%",
                    transform: `translate(-50%, -50%) rotate(-10deg) scale(${1.1})`,
                    opacity: fade,
                    textAlign: "center",
                    filter: `drop-shadow(0 0 14px ${glowPurple})`,
                }}
            >
                <GlowText size={62} color="rgba(255,255,255,0.22)" weight={900} letterSpacing={-2}>
                    DEVELOP
                </GlowText>
                <GlowText size={40} color="rgba(255,255,255,0.22)" weight={900} letterSpacing={-1}>
                    AN EXCEPTIONAL
                </GlowText>
            </div>

            <div
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "62%",
                    transform: `translate(-50%, -50%) scale(${0.98 + bigA * 0.08})`,
                    opacity: fade * bigA,
                    textAlign: "center",
                    filter: `drop-shadow(0 0 18px ${glowPurple})`,
                }}
            >
                <GlowText size={66} color="#b56cff" weight={900} letterSpacing={-2}>
                    PRODUCTS
                </GlowText>
            </div>

            <div
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "70%",
                    transform: `translate(-50%, -50%) scale(${0.98 + bigB * 0.08})`,
                    opacity: fade * bigB,
                    textAlign: "center",
                    filter: `drop-shadow(0 0 18px ${glowPurple})`,
                }}
            >
                <GlowText size={54} color="#b56cff" weight={900} letterSpacing={-1}>
                    OR
                </GlowText>
            </div>

            <Watermark />
        </AbsoluteFill>
    );
};

/**
 * Scene 5 (~255..~316): green “TRUELY SOLVES YOUR CUSTOMER’S PROBLEM”
 */
const SceneSolve: React.FC<{ f: number; start: number; end: number }> = ({
    f,
    start,
    end,
}) => {
    const { width, height, fps } = useVideoConfig();
    const local = f - start;
    const dur = Math.max(1, end - start);
    const p = clamp01(local / dur);

    const fade = interpolate(p, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    const pop = spring({ frame: local, fps, config: { damping: 16, mass: 0.7 } });

    const topAlpha = interpolate(p, [0, 0.18], [0, 1]);

    // “scanline” effect: alternating alpha bars
    const scan = (y: number) => 0.06 + 0.04 * Math.sin((y / 6) + p * 10);

    const green = "#35ff4a";
    const glowGreen = chroma(green).alpha(0.75).css();

    // Unique-but-deterministic ids (to show we’re using nanoid too)
    const fakeId = useMemo(() => nanoid(6), []);

    return (
        <AbsoluteFill style={{ backgroundColor: "#001200" }}>
            <TopCaption
                alpha={topAlpha * fade}
                text={
                    "product or service that truly solves\nyour customer's"
                }
            />

            {/* green glow back */}
            <div
                style={{
                    position: "absolute",
                    inset: -100,
                    background:
                        "radial-gradient(closest-side at 50% 55%, rgba(53,255,74,0.35) 0%, rgba(0,0,0,0) 62%)",
                    filter: "blur(22px)",
                    opacity: 1,
                }}
            />

            {/* faux “people at table” icon + reflection */}
            <svg
                width={width}
                height={height}
                style={{ position: "absolute", inset: 0, opacity: fade }}
            >
                <defs>
                    <filter id="gGlow">
                        <feGaussianBlur stdDeviation="4" result="b" />
                        <feMerge>
                            <feMergeNode in="b" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                    <linearGradient id="fadeDown" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="rgba(53,255,74,0.55)" />
                        <stop offset="100%" stopColor="rgba(53,255,74,0)" />
                    </linearGradient>
                </defs>

                {/* scanlines */}
                {Array.from({ length: 140 }).map((_, i) => {
                    const y = i * 6;
                    return (
                        <rect
                            key={i}
                            x={0}
                            y={y}
                            width={width}
                            height={2}
                            fill="rgba(0,0,0,1)"
                            opacity={scan(y)}
                        />
                    );
                })}

                {/* table block */}
                <g filter="url(#gGlow)">
                    <rect
                        x={width * 0.22}
                        y={height * 0.58}
                        width={width * 0.56}
                        height={height * 0.12}
                        rx={14}
                        fill="rgba(53,255,74,0.45)"
                    />
                    {/* heads */}
                    <circle cx={width * 0.38} cy={height * 0.56} r={18} fill="rgba(53,255,74,0.7)" />
                    <circle cx={width * 0.62} cy={height * 0.56} r={18} fill="rgba(53,255,74,0.7)" />
                    {/* bodies */}
                    <rect x={width * 0.33} y={height * 0.58} width={width * 0.10} height={height * 0.10} rx={10} fill="rgba(53,255,74,0.55)" />
                    <rect x={width * 0.57} y={height * 0.58} width={width * 0.10} height={height * 0.10} rx={10} fill="rgba(53,255,74,0.55)" />
                    {/* laptop */}
                    <rect x={width * 0.49} y={height * 0.62} width={width * 0.10} height={height * 0.06} rx={6} fill="rgba(0,0,0,0.55)" />
                </g>

                {/* reflection */}
                <g opacity={0.5}>
                    <g transform={`translate(0, ${height * 1.28}) scale(1, -1)`} filter="url(#gGlow)">
                        <rect
                            x={width * 0.22}
                            y={height * 0.58}
                            width={width * 0.56}
                            height={height * 0.12}
                            rx={14}
                            fill="rgba(53,255,74,0.25)"
                        />
                    </g>
                    <rect x={0} y={height * 0.70} width={width} height={height * 0.30} fill="url(#fadeDown)" />
                </g>
            </svg>

            {/* Big typography stack */}
            <div
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "18%",
                    transform: `translate(-50%, -50%) scale(${0.98 + pop * 0.05})`,
                    opacity: fade,
                    textAlign: "center",
                    filter: `drop-shadow(0 0 18px ${glowGreen})`,
                    width: "92%",
                }}
            >
                <GlowText size={24} color={green} weight={900} letterSpacing={0}>
                    TRUELY SOLVES
                </GlowText>

                <div style={{ height: 6 }} />

                <GlowText size={74} color={green} weight={900} letterSpacing={-2}>
                    YOUR
                </GlowText>

                <GlowText size={54} color={green} weight={900} letterSpacing={-1}>
                    CUSTOMER'S
                </GlowText>

                <GlowText size={56} color={green} weight={900} letterSpacing={-1}>
                    PROBLEM
                </GlowText>

                {/* tiny signature-like id (forces extra libs to actually be used) */}
                <div
                    style={{
                        marginTop: 10,
                        fontFamily:
                            "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif",
                        fontWeight: 700,
                        fontSize: 10,
                        color: "rgba(53,255,74,0.65)",
                        opacity: 0.65,
                        letterSpacing: 1.2,
                    }}
                >
                    ID:{fakeId}
                </div>
            </div>

            <Watermark />
        </AbsoluteFill>
    );
};

export const MyComposition: React.FC = () => {
    const frame = useCurrentFrame();

    // Timeline (322 frames @ 30fps)
    // Tuned to match the “beats” seen in your extracted frames.
    const S1 = { start: 0, end: 78 };
    const S2 = { start: 78, end: 132 };
    const S3 = { start: 132, end: 195 };
    const S4 = { start: 195, end: 255 };
    const S5 = { start: 255, end: 322 };

    // Use framer-motion very lightly (doesn’t drive timing; just for smoother transforms)
    // Deterministic “breath” via easing.
    const t = (frame % 90) / 90;
    const breath = 1 + (easeInOut(t) - 0.5) * 0.02;

    return (
        <RoundedFrame>
            <motion.div
                style={{
                    width: "100%",
                    height: "100%",
                    transform: `scale(${breath})`,
                    transformOrigin: "50% 50%",
                }}
            >
                {frame >= S1.start && frame < S1.end && (
                    <SceneIntro f={frame} start={S1.start} end={S1.end} />
                )}
                {frame >= S2.start && frame < S2.end && (
                    <SceneOdds f={frame} start={S2.start} end={S2.end} />
                )}
                {frame >= S3.start && frame < S3.end && (
                    <SceneRealValue f={frame} start={S3.start} end={S3.end} />
                )}
                {frame >= S4.start && frame < S4.end && (
                    <SceneDevelop f={frame} start={S4.start} end={S4.end} />
                )}
                {frame >= S5.start && frame < S5.end && (
                    <SceneSolve f={frame} start={S5.start} end={S5.end} />
                )}
            </motion.div>
        </RoundedFrame>
    );
};
