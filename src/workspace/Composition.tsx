import gsap from "gsap";
import { Application, Container, Graphics, Text } from "pixi.js";
import { useEffect, useRef, useState } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

// Real map data + projection
import { geoInterpolate, geoNaturalEarth1 } from "d3";
import { feature } from "topojson-client";
import countries110m from "world-atlas/countries-110m.json";

/* eslint-disable @typescript-eslint/no-explicit-any */

export const VIDEO_FPS = 30;
export const TOTAL_SECONDS = 10;
export const TOTAL_FRAMES = VIDEO_FPS * TOTAL_SECONDS;

type LatLon = { lat: number; lon: number };
type City = { id: string; name: string; labels?: Record<string, string>; ll: LatLon };
type Leg = { fromId: string; toId: string };

type ArcStyle = {
    width: number;
    glowWidth: number;
    dashed: boolean;
    dashOn: number;
    dashOff: number;
    planeDot: boolean;
};

type PinIcon = "dot" | "ring" | "pin";

type Palette = {
    oceanBg: number;
    oceanGlow: number;

    landFill: number;
    landAlpha: number;
    border: number;
    borderAlpha: number;

    arc: number;
    arcGlow: number;
    pin: number;

    cityLabel: number;
    countryLabel: number;
    title: number;

    panelBg: number;
    panelStroke: number;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const backOut = (t: number) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const drawPartialPath = (
    g: Graphics,
    pts: Array<{ x: number; y: number }>,
    progress: number,
    style: { color: number; width: number; alpha: number },
    dashed: { enabled: boolean; on: number; off: number }
) => {
    const n = pts.length;
    if (n < 2) return;
    const maxIndex = Math.max(1, Math.floor(clamp01(progress) * (n - 1)));

    if (!dashed.enabled) {
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i <= maxIndex; i++) g.lineTo(pts[i].x, pts[i].y);
        g.stroke({ color: style.color, width: style.width, alpha: style.alpha });
        return;
    }

    const on = Math.max(1, dashed.on);
    const off = Math.max(0, dashed.off);
    const period = on + off;

    let acc = 0;
    for (let i = 1; i <= maxIndex; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        const chunks = Math.max(1, Math.floor(segLen / 6));

        for (let k = 0; k < chunks; k++) {
            const u0 = k / chunks;
            const u1 = (k + 1) / chunks;

            const q0 = { x: p0.x + (p1.x - p0.x) * u0, y: p0.y + (p1.y - p0.y) * u0 };
            const q1 = { x: p0.x + (p1.x - p0.x) * u1, y: p0.y + (p1.y - p0.y) * u1 };

            const d = Math.hypot(q1.x - q0.x, q1.y - q0.y);
            const phase = acc % period;
            const drawOn = phase < on;

            if (drawOn) {
                g.moveTo(q0.x, q0.y);
                g.lineTo(q1.x, q1.y);
            }
            acc += d;
        }
    }

    g.stroke({ color: style.color, width: style.width, alpha: style.alpha });
};

export const MyComposition = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const appRef = useRef<Application | null>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);
    const [isReady, setIsReady] = useState(false);

    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    useEffect(() => {
        if (!containerRef.current) return;

        const app = new Application();

        const setup = async () => {
            await app.init({
                width,
                height,
                backgroundColor: 0x000000,
                backgroundAlpha: 0,
                antialias: true,
                resolution: window.devicePixelRatio || 1,
            });

            // deterministic renders
            app.ticker.stop();

            if (!containerRef.current) {
                app.destroy(true, { children: true });
                return;
            }

            containerRef.current.innerHTML = "";
            containerRef.current.appendChild(app.canvas);
            appRef.current = app;

            // --- AI_START: GRAPHICS_LOGIC ---

            // =========================
            // CONTROLS
            // =========================
            const labelLanguage = "en";

            const palette: Palette = {
                oceanBg: 0x050913,
                oceanGlow: 0x0a1a33,

                landFill: 0x111a2a,
                landAlpha: 0.95,
                border: 0x31455f,
                borderAlpha: 0.55,

                arc: 0x6dd6ff,
                arcGlow: 0x2a7fff,
                pin: 0xffd166,

                cityLabel: 0xe9f1ff,
                countryLabel: 0x91a4c7,
                title: 0xe9f1ff,

                panelBg: 0x0b0f17,
                panelStroke: 0x23344f,
            };

            const arcStyle: ArcStyle = {
                width: 5,
                glowWidth: 16,
                dashed: true,
                dashOn: 18,
                dashOff: 10,
                planeDot: true,
            };

            const pinIcon: PinIcon = "pin";

            const camera = {
                startZoom: 1.02,
                peakZoom: 1.18,
                endZoom: 1.10,
                panStrength: 0.9,
            };

            // REAL coordinates (edit list freely)
            const cities: City[] = [
                { id: "nyc", name: "New York", ll: { lat: 40.7128, lon: -74.006 } },
                { id: "lon", name: "London", ll: { lat: 51.5072, lon: -0.1276 } },
                { id: "dub", name: "Dubai", ll: { lat: 25.2048, lon: 55.2708 } },
                { id: "mum", name: "Mumbai", ll: { lat: 19.076, lon: 72.8777 } },
                { id: "sin", name: "Singapore", ll: { lat: 1.3521, lon: 103.8198 } },
                { id: "syd", name: "Sydney", ll: { lat: -33.8688, lon: 151.2093 } },
            ];

            const legs: Leg[] = [
                { fromId: "nyc", toId: "lon" },
                { fromId: "lon", toId: "dub" },
                { fromId: "dub", toId: "mum" },
                { fromId: "mum", toId: "sin" },
                { fromId: "sin", toId: "syd" },
            ];

            // Continent labels anchored by lon/lat (realistic placement)
            const countryLabels: Array<{ text: string; ll: LatLon }> = [
                { text: "NORTH AMERICA", ll: { lat: 45, lon: -110 } },
                { text: "SOUTH AMERICA", ll: { lat: -18, lon: -60 } },
                { text: "EUROPE", ll: { lat: 52, lon: 15 } },
                { text: "AFRICA", ll: { lat: 5, lon: 20 } },
                { text: "ASIA", ll: { lat: 40, lon: 90 } },
                { text: "OCEANIA", ll: { lat: -22, lon: 140 } },
            ];

            // =========================
            // WORLD MAP (TopoJSON → GeoJSON)
            // =========================
            const worldFC = feature(
                countries110m as any,
                (countries110m as any).objects.countries
            ) as any;

            // Projection (this is the “map library” part: correct lon/lat → pixels)
            const projection = (geoNaturalEarth1() as any).fitSize([width, height], worldFC);

            const project = (ll: LatLon) => {
                const p = projection([ll.lon, ll.lat]);
                if (!p) return null;
                return { x: p[0] as number, y: p[1] as number };
            };

            // Great-circle path points (realistic flight arcs)
            const buildGreatCirclePts = (a: LatLon, b: LatLon, steps = 220) => {
                const interp = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
                const pts: Array<{ x: number; y: number }> = [];
                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const ll = interp(t); // [lon, lat]
                    const p = projection(ll);
                    if (p) pts.push({ x: p[0], y: p[1] });
                }
                return pts;
            };

            // =========================
            // SCENE GRAPH
            // =========================
            const root = new Container();
            app.stage.addChild(root);

            const mapLayer = new Container();
            const routeLayer = new Container();
            const countryLayer = new Container();
            const pinsLayer = new Container();
            const labelsLayer = new Container();

            root.addChild(mapLayer);
            root.addChild(routeLayer);
            root.addChild(countryLayer);
            root.addChild(pinsLayer);
            root.addChild(labelsLayer);

            const uiLayer = new Container();
            app.stage.addChild(uiLayer);

            // Background ocean
            const ocean = new Graphics();
            ocean.rect(0, 0, width, height).fill(palette.oceanBg);
            ocean
                .circle(width * 0.5, height * 0.5, Math.max(width, height) * 0.72)
                .fill({ color: palette.oceanGlow, alpha: 0.55 });
            mapLayer.addChild(ocean);

            // Draw countries (real boundaries)
            const landG = new Graphics();
            mapLayer.addChild(landG);

            const drawWorld = () => {
                landG.clear();

                const feats: any[] = worldFC.features ?? [];
                for (const f of feats) {
                    const geom = f.geometry;
                    if (!geom) continue;

                    // Polygon or MultiPolygon
                    const polys =
                        geom.type === "Polygon"
                            ? [geom.coordinates]
                            : geom.type === "MultiPolygon"
                                ? geom.coordinates
                                : null;

                    if (!polys) continue;

                    for (const poly of polys) {
                        // poly: array of rings; ring: array of [lon,lat]
                        for (const ring of poly) {
                            if (!ring || ring.length < 3) continue;

                            const flat: number[] = [];
                            for (const coord of ring) {
                                const p = projection(coord);
                                if (!p) continue;
                                flat.push(p[0], p[1]);
                            }
                            if (flat.length < 6) continue;

                            // Each ring drawn separately (coastlines look crisp)
                            landG.poly(flat).fill({ color: palette.landFill, alpha: palette.landAlpha });
                            landG.poly(flat).stroke({
                                color: palette.border,
                                width: 1.5,
                                alpha: palette.borderAlpha,
                            });
                        }
                    }
                }
            };

            drawWorld();

            // Vignette
            const vignette = new Graphics();
            vignette
                .circle(width / 2, height / 2, Math.max(width, height) * 0.70)
                .fill({ color: 0x000000, alpha: 0.28 });
            mapLayer.addChild(vignette);

            // Route graphics
            const arcsG = new Graphics();
            routeLayer.addChild(arcsG);

            // Shock ring on final pin
            const shockG = new Graphics();
            shockG.alpha = 0;
            pinsLayer.addChild(shockG);

            // =========================
            // PINS + LABELS (projected)
            // =========================
            const cityById = new Map<string, City>();
            for (const c of cities) cityById.set(c.id, c);

            const makePinGraphic = () => {
                const g = new Graphics();
                if (pinIcon === "dot") {
                    g.circle(0, 0, 7).fill(palette.pin);
                    g.circle(0, 0, 14).stroke({ color: palette.pin, width: 2, alpha: 0.35 });
                } else if (pinIcon === "ring") {
                    g.circle(0, 0, 11).stroke({ color: palette.pin, width: 3, alpha: 0.9 });
                    g.circle(0, 0, 18).stroke({ color: palette.pin, width: 2, alpha: 0.35 });
                } else {
                    g.circle(0, -10, 9).fill(palette.pin);
                    g.moveTo(0, 10).lineTo(-7, -3).lineTo(7, -3).closePath().fill(palette.pin);
                    g.circle(0, -10, 3).fill(0x0b0f17);
                }
                return g;
            };

            const pinNodeById = new Map<string, Container>();
            const labelNodeById = new Map<string, Text>();

            for (const city of cities) {
                const p = project(city.ll);
                if (!p) continue;

                const pinC = new Container();
                pinC.x = p.x;
                pinC.y = p.y;
                pinC.scale.set(0);
                pinC.alpha = 0;
                pinC.addChild(makePinGraphic());
                pinsLayer.addChild(pinC);
                pinNodeById.set(city.id, pinC);

                const labelText = city.labels?.[labelLanguage] ?? city.name;
                const lab = new Text({
                    text: labelText,
                    style: {
                        fill: palette.cityLabel,
                        fontFamily: "Inter, Arial",
                        fontSize: 28,
                        fontWeight: "600",
                        dropShadow: true,
                        dropShadowColor: 0x000000,
                        dropShadowAlpha: 0.45,
                        dropShadowBlur: 8,
                        dropShadowDistance: 0,
                    },
                });
                lab.x = p.x + 16;
                lab.y = p.y - 42;
                lab.alpha = 0;
                labelsLayer.addChild(lab);
                labelNodeById.set(city.id, lab);
            }

            // Country/continent labels
            const countryTextNodes: Text[] = [];
            for (const c of countryLabels) {
                const p = project(c.ll);
                if (!p) continue;

                const t = new Text({
                    text: c.text,
                    style: {
                        fill: palette.countryLabel,
                        fontFamily: "Geist, Inter, Arial",
                        fontSize: 22,
                        fontWeight: "700",
                        letterSpacing: 4,
                    },
                });
                t.anchor.set(0.5);
                t.x = p.x;
                t.y = p.y;
                t.alpha = 0;
                countryLayer.addChild(t);
                countryTextNodes.push(t);
            }

            // =========================
            // ARCS DATA (great-circle points)
            // =========================
            const arcData = legs.map((leg) => {
                const from = cityById.get(leg.fromId)!;
                const to = cityById.get(leg.toId)!;

                const aPx = project(from.ll)!;
                const bPx = project(to.ll)!;

                const pts = buildGreatCirclePts(from.ll, to.ll, 240);

                // camera focus = midpoint between endpoints
                const midFocus = { x: (aPx.x + bPx.x) / 2, y: (aPx.y + bPx.y) / 2 };

                return { fromId: leg.fromId, toId: leg.toId, pts, midFocus };
            });

            // =========================
            // UI (fixed)
            // =========================
            const title = new Text({
                text: "WORLD TOUR ROUTE",
                style: {
                    fill: palette.title,
                    fontFamily: "Bebas Neue, Inter, Arial",
                    fontSize: 64,
                    fontWeight: "700",
                    letterSpacing: 2,
                    dropShadow: true,
                    dropShadowColor: 0x000000,
                    dropShadowAlpha: 0.55,
                    dropShadowBlur: 12,
                    dropShadowDistance: 0,
                },
            });
            title.x = 60;
            title.y = 48;
            title.alpha = 0;
            uiLayer.addChild(title);

            const endPanel = new Graphics();
            endPanel.roundRect(0, 0, 520, 120, 22).fill({ color: palette.panelBg, alpha: 0.70 });
            endPanel.roundRect(0, 0, 520, 120, 22).stroke({
                color: palette.panelStroke,
                width: 2,
                alpha: 0.55,
            });
            endPanel.x = width - 520 - 60;
            endPanel.y = height - 120 - 60;
            endPanel.alpha = 0;
            uiLayer.addChild(endPanel);

            const endText = new Text({
                text: "TOUR COMPLETE",
                style: {
                    fill: palette.title,
                    fontFamily: "Bebas Neue, Inter, Arial",
                    fontSize: 56,
                    fontWeight: "700",
                    letterSpacing: 2,
                },
            });
            endText.x = endPanel.x + 40;
            endText.y = endPanel.y + 34;
            endText.alpha = 0;
            uiLayer.addChild(endText);

            // =========================
            // ANIM STATE
            // =========================
            const anim = {
                titleA: 0,
                endA: 0,
                countryA: 0,

                camX: width / 2,
                camY: height / 2,
                zoom: camera.startZoom,

                routePulse: 0,
                shockA: 0,
                shockS: 0,
            };

            const arcState = arcData.map(() => ({ p: 0, emph: 0 })); // progress + emphasis

            const pinState: Record<string, { s: number; a: number }> = {};
            const labelState: Record<string, { a: number }> = {};
            for (const c of cities) {
                pinState[c.id] = { s: 0, a: 0 };
                labelState[c.id] = { a: 0 };
            }

            const originId = arcData[0]?.fromId ?? cities[0]?.id;
            const finalId = arcData[arcData.length - 1]?.toId ?? cities[cities.length - 1]?.id;

            // =========================
            // TIMELINE (10s plan)
            // =========================
            const tl = gsap.timeline({ paused: true });

            // 0–1: map wakes + labels start
            tl.to(anim, { titleA: 1, duration: 0.55, ease: "power2.out" }, 0.25);
            tl.to(anim, { countryA: 0.55, duration: 1.0, ease: "power2.out" }, 0.20);

            // 1–2: origin pin + label
            if (originId) {
                tl.to(pinState[originId], { s: 1, a: 1, duration: 0.45, ease: "back.out(1.9)" }, 1.05);
                tl.to(labelState[originId], { a: 1, duration: 0.55, ease: "power2.out" }, 1.35);
            }

            // camera zoom up through 8s
            tl.to(anim, { zoom: camera.peakZoom, duration: 8.0, ease: "power2.out" }, 0.0);

            // legs from 2s to 8s evenly
            const legsStart = 2.0;
            const legsEnd = 8.0;
            const slot = (legsEnd - legsStart) / Math.max(1, arcData.length);

            for (let i = 0; i < arcData.length; i++) {
                const leg = arcData[i];
                const slotStart = legsStart + i * slot;

                const arcDur = slot * 0.62;
                const pinDur = slot * 0.25;
                const labelDur = slot * 0.30;

                // emphasize + draw
                tl.to(arcState[i], { emph: 1, duration: 0.12, ease: "power2.out" }, slotStart);
                tl.to(arcState[i], { p: 1, duration: arcDur, ease: "power2.out" }, slotStart);

                // camera pan to focus
                const targetX = lerp(width / 2, leg.midFocus.x, camera.panStrength);
                const targetY = lerp(height / 2, leg.midFocus.y, camera.panStrength);
                tl.to(anim, { camX: targetX, camY: targetY, duration: arcDur, ease: "power2.out" }, slotStart);

                // arrival
                const dest = leg.toId;
                tl.to(
                    pinState[dest],
                    { s: 1, a: 1, duration: pinDur, ease: "back.out(2.0)" },
                    slotStart + arcDur - slot * 0.06
                );
                tl.to(labelState[dest], { a: 1, duration: labelDur, ease: "power2.out" }, slotStart + arcDur + slot * 0.05);

                // settle older arcs
                tl.to(arcState[i], { emph: 0.6, duration: 0.45, ease: "power2.out" }, slotStart + arcDur + slot * 0.10);
            }

            // bring country labels up a bit more
            tl.to(anim, { countryA: 0.80, duration: 2.8, ease: "power2.out" }, 3.2);

            // 8–9 hero pulse + final shock ring
            tl.to(anim, { routePulse: 1, duration: 0.25, ease: "power2.out" }, 8.45);
            tl.to(anim, { routePulse: 0, duration: 0.35, ease: "power2.inOut" }, 8.75);

            tl.set(anim, { shockS: 0.2, shockA: 0 }, 8.45);
            tl.to(anim, { shockA: 1, duration: 0.12, ease: "power2.out" }, 8.45);
            tl.to(anim, { shockS: 1.35, duration: 0.55, ease: "power2.out" }, 8.45);
            tl.to(anim, { shockA: 0, duration: 0.45, ease: "power2.inOut" }, 8.60);

            // 9–10 end card + slight zoom-out & recenter
            tl.to(anim, { zoom: camera.endZoom, duration: 1.0, ease: "power2.inOut" }, 9.0);
            tl.to(anim, { camX: width / 2, camY: height / 2, duration: 1.0, ease: "power2.inOut" }, 9.0);
            tl.to(anim, { endA: 1, duration: 0.55, ease: "power2.out" }, 9.20);
            tl.to(anim, { titleA: 0.55, duration: 0.6, ease: "power2.inOut" }, 9.0);

            tlRef.current = tl;

            // =========================
            // RENDER PER FRAME
            // =========================
            const renderFrame = (timeS: number) => {
                // camera
                root.scale.set(anim.zoom);
                root.x = width / 2 - anim.camX * anim.zoom;
                root.y = height / 2 - anim.camY * anim.zoom;

                // subtle “real map” parallax: nudge vignette/ocean glow slightly
                const driftX = Math.sin(timeS * 0.5) * 6;
                const driftY = Math.cos(timeS * 0.45) * 5;
                vignette.x = driftX;
                vignette.y = driftY;

                // country labels fade
                for (const t of countryTextNodes) t.alpha = anim.countryA * 0.62;

                // pins + labels
                for (const c of cities) {
                    const pin = pinNodeById.get(c.id);
                    const lab = labelNodeById.get(c.id);
                    if (!pin || !lab) continue;

                    const ps = clamp01(pinState[c.id].s);
                    const pa = clamp01(pinState[c.id].a);
                    const s = ps <= 0 ? 0 : backOut(ps);

                    pin.scale.set(Math.max(0, s));
                    pin.alpha = pa;

                    const la = clamp01(labelState[c.id].a);
                    lab.alpha = la;
                    lab.y = (project(c.ll)?.y ?? lab.y) - 42 - (1 - la) * 10;
                }

                // arcs
                arcsG.clear();
                for (let i = 0; i < arcData.length; i++) {
                    const p = clamp01(arcState[i].p);
                    if (p <= 0) continue;

                    const emph = clamp01(arcState[i].emph);
                    const pulse = anim.routePulse;

                    const coreA = clamp01(0.55 + (emph - 0.6) * 0.55 + pulse * 0.35);
                    const glowA = clamp01(0.10 + (emph - 0.6) * 0.12 + pulse * 0.18);

                    if (arcStyle.glowWidth > 0) {
                        drawPartialPath(
                            arcsG,
                            arcData[i].pts,
                            p,
                            { color: palette.arcGlow, width: arcStyle.width + arcStyle.glowWidth, alpha: glowA },
                            { enabled: arcStyle.dashed, on: arcStyle.dashOn, off: arcStyle.dashOff }
                        );
                    }

                    drawPartialPath(
                        arcsG,
                        arcData[i].pts,
                        p,
                        { color: palette.arc, width: arcStyle.width, alpha: coreA },
                        { enabled: arcStyle.dashed, on: arcStyle.dashOn, off: arcStyle.dashOff }
                    );

                    // plane dot
                    if (arcStyle.planeDot && (emph > 0.75 || pulse > 0.2)) {
                        const idx = Math.min(arcData[i].pts.length - 1, Math.floor(p * (arcData[i].pts.length - 1)));
                        const pt = arcData[i].pts[idx];
                        arcsG.circle(pt.x, pt.y, 5).fill({ color: palette.arc, alpha: 0.95 });
                        arcsG.circle(pt.x, pt.y, 12).stroke({ color: palette.arcGlow, width: 2, alpha: 0.35 });
                    }
                }

                // title/endcard
                title.alpha = anim.titleA;
                endPanel.alpha = anim.endA;
                endText.alpha = anim.endA;

                // final shock ring
                shockG.clear();
                shockG.alpha = anim.shockA;
                const finalCity = cityById.get(finalId);
                if (finalCity && anim.shockA > 0.001) {
                    const p = project(finalCity.ll);
                    if (p) {
                        const r = 44 * anim.shockS;
                        shockG.circle(p.x, p.y, r).stroke({ color: palette.pin, width: 5, alpha: clamp01(anim.shockA) });
                        shockG.circle(p.x, p.y, r * 1.22).stroke({ color: palette.pin, width: 2, alpha: clamp01(anim.shockA) * 0.35 });
                    }
                }

                app.render();
            };

            (app as any).__renderFrame = renderFrame;

            // --- AI_END: GRAPHICS_LOGIC ---

            setIsReady(true);
        };

        setup();

        return () => {
            if (appRef.current) {
                appRef.current.destroy(true, { children: true });
                appRef.current = null;
            }
            if (tlRef.current) {
                tlRef.current.kill();
                tlRef.current = null;
            }
            setIsReady(false);
        };
    }, [width, height]);

    // Sync GSAP with Remotion frame
    useEffect(() => {
        if (!isReady || !tlRef.current) return;

        const tSec = frame / fps;
        tlRef.current.seek(tSec);

        const app = appRef.current as any;
        if (app?.__renderFrame) app.__renderFrame(tSec);
        else appRef.current?.render();
    }, [frame, fps, isReady]);

    return (
        <div
            ref={containerRef}
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#000",
            }}
        />
    );
};
