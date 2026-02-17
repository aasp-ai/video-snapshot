import gsap from 'gsap';
import { Application, Container, Graphics, Sprite, Text, Texture, TilingSprite } from 'pixi.js';
import { useEffect, useRef, useState } from 'react';
import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import { feature } from 'topojson-client';
import countries110m from 'world-atlas/countries-110m.json';

type OverpassWay = {
    type: 'way';
    id: number;
    tags?: Record<string, string>;
    geometry?: Array<{ lat: number; lon: number }>;
};

type OverpassResponse = {
    elements: Array<OverpassWay | any>;
};

type Pt = { x: number; y: number };
type Polyline = { pts: Pt[]; len: number; cum: number[]; hw: string };

const DEG2RAD = Math.PI / 180;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const clamp01 = (v: number) => clamp(v, 0, 1);

const dist = (a: Pt, b: Pt) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
};

// WebMercator normalized [0..1] (clamped latitude)
const mercator01 = (lon: number, lat: number) => {
    const maxLat = 85.05112878;
    const clat = clamp(lat, -maxLat, maxLat);
    const x = (lon + 180) / 360;

    const s = Math.sin(clat * DEG2RAD);
    const y = 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
    return { x, y };
};

const buildPolyline = (pts: Pt[], hw: string): Polyline | null => {
    if (pts.length < 2) return null;
    const cum: number[] = [0];
    let L = 0;
    for (let i = 1; i < pts.length; i++) {
        L += dist(pts[i - 1], pts[i]);
        cum.push(L);
    }
    if (L < 40) return null; // drop tiny fragments
    return { pts, len: L, cum, hw };
};

const drawPartial = (g: Graphics, pl: Polyline, t: number) => {
    const target = pl.len * clamp01(t);

    let idx = 0;
    while (idx < pl.cum.length && pl.cum[idx] < target) idx++;
    idx = Math.min(idx, pl.cum.length - 1);

    const pts = pl.pts;
    g.moveTo(pts[0].x, pts[0].y);

    for (let i = 1; i < idx; i++) {
        g.lineTo(pts[i].x, pts[i].y);
    }

    if (idx < pts.length) {
        const prev = pts[Math.max(0, idx - 1)];
        const next = pts[idx];
        const prevCum = pl.cum[Math.max(0, idx - 1)];
        const segLen = Math.max(1e-6, pl.cum[idx] - prevCum);
        const u = clamp01((target - prevCum) / segLen);
        g.lineTo(prev.x + (next.x - prev.x) * u, prev.y + (next.y - prev.y) * u);
    }
};

const createRadialGradientTexture = (size = 1024) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    const cx = size * 0.5;
    const cy = size * 0.45;

    const grad = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.62);
    grad.addColorStop(0, 'rgba(40,110,220,0.35)');
    grad.addColorStop(0.45, 'rgba(10,18,40,0.95)');
    grad.addColorStop(1, 'rgba(5,9,19,1)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return Texture.from(c);
};

const createNoiseTexture = (size = 256, alpha = 0.12, seed = 1337) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(size, size);

    // deterministic PRNG
    let s = seed >>> 0;
    const rnd = () => {
        s = (1664525 * s + 1013904223) >>> 0;
        return s / 4294967296;
    };

    for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(rnd() * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = Math.floor(alpha * 255);
    }
    ctx.putImageData(img, 0, 0);
    return Texture.from(c);
};

const computeScaleToFit = (
    toMap: (lon: number, lat: number) => Pt,
    width: number,
    height: number,
    bounds: { minLon: number; minLat: number; maxLon: number; maxLat: number },
    padding: { left: number; top: number; right: number; bottom: number }
) => {
    const a = toMap(bounds.minLon, bounds.maxLat);
    const b = toMap(bounds.maxLon, bounds.minLat);
    const boxW = Math.abs(b.x - a.x);
    const boxH = Math.abs(b.y - a.y);

    const availW = width - padding.left - padding.right;
    const availH = height - padding.top - padding.bottom;

    return Math.min(availW / boxW, availH / boxH);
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
            // ===== Controls =====
            const CONTROLS = {
                durationSec: 10,

                // Target near Connaught Place (Inner Circle)
                target: { lat: 28.6315, lon: 77.2167 },

                // “Zoom curve”
                zoomEase: 'power3.inOut' as gsap.TweenVars['ease'],

                // Streets draw speeds
                majorDrawDuration: 1.05,
                minorDrawDuration: 1.25,

                // Style mode
                style: 'flat' as 'flat' | 'satellite', // satellite placeholder (flat is premium + deterministic)

                // POIs
                pois: [
                    { name: 'Rajiv Chowk', lat: 28.6328, lon: 77.2197 },
                    { name: 'Janpath', lat: 28.6289, lon: 77.2195 },
                    { name: 'Central Park', lat: 28.6304, lon: 77.2180 },
                    { name: 'Barakhamba', lat: 28.6297, lon: 77.2247 },
                ],
            };

            const ROADS_SRC = staticFile('maps/cp-roads.overpass.json');

            // ===== Pixi init =====
            await app.init({
                width,
                height,
                backgroundColor: 0x050913,
                backgroundAlpha: 1,
                antialias: true,
                // keep deterministic exports
                resolution: 1,
                autoDensity: true,
            });

            if (!containerRef.current) {
                app.destroy(true, { children: true });
                return;
            }
            containerRef.current.appendChild(app.canvas);
            appRef.current = app;

            // ===== Map coordinate space =====
            // big map for world mercator
            const MAP_W = 4096;
            const MAP_H = 4096;

            const toMap = (lon: number, lat: number): Pt => {
                const { x, y } = mercator01(lon, lat);
                return { x: x * MAP_W, y: y * MAP_H };
            };

            const worldCenter: Pt = { x: MAP_W * 0.5, y: MAP_H * 0.5 };
            const targetMap = toMap(CONTROLS.target.lon, CONTROLS.target.lat);

            // View bounds
            const WORLD = { minLon: -180, minLat: -60, maxLon: 180, maxLat: 84 };
            const INDIA = { minLon: 67, minLat: 6, maxLon: 98, maxLat: 37 };
            const DELHI = { minLon: 76.7, minLat: 28.35, maxLon: 77.45, maxLat: 28.95 };
            const CPBOX = { minLon: 77.190, minLat: 28.605, maxLon: 77.245, maxLat: 28.660 };

            // UI padding so map never hides behind title chip
            const padWorld = { left: 140, top: 170, right: 140, bottom: 120 };
            const padIndia = { left: 180, top: 190, right: 180, bottom: 140 };
            const padDelhi = { left: 220, top: 220, right: 220, bottom: 160 };
            const padCP = { left: 240, top: 240, right: 240, bottom: 180 };

            const scaleWorld = computeScaleToFit(toMap, width, height, WORLD, padWorld);
            const scaleIndia = computeScaleToFit(toMap, width, height, INDIA, padIndia);
            const scaleDelhi = computeScaleToFit(toMap, width, height, DELHI, padDelhi);
            const scaleCP = computeScaleToFit(toMap, width, height, CPBOX, padCP);

            // ===== Stage =====
            const stage = app.stage;

            // Background gradient + noise for premium
            const bg = new Sprite(createRadialGradientTexture(1024));
            bg.width = width;
            bg.height = height;
            stage.addChild(bg);

            const noiseTex = createNoiseTexture(256, 0.12, 98765);
            const noise = new TilingSprite({ texture: noiseTex, width, height });
            noise.alpha = 0.35;
            noise.blendMode = 'overlay' as any;
            stage.addChild(noise);

            // Vignette overlay
            const vignette = new Graphics()
                .rect(0, 0, width, height)
                .fill({ color: 0x000000, alpha: 0.22 });
            vignette.blendMode = 'multiply' as any;
            stage.addChild(vignette);

            // Camera container (centered) — world + roads sit inside
            const camera = new Container();
            camera.position.set(width / 2, height / 2);
            camera.pivot.set(worldCenter.x, worldCenter.y);
            camera.scale.set(scaleWorld);
            stage.addChild(camera);

            // Globe mask (circle) that expands to “flatten” into full map
            const globeRadius = Math.min(width, height) * 0.30;
            const globeMask = new Graphics().circle(0, 0, globeRadius).fill(0xffffff);
            globeMask.position.set(width / 2, height / 2);
            stage.addChild(globeMask);
            camera.mask = globeMask;

            // Soft globe shading (fake lighting)
            const globeShade = new Graphics()
                .circle(0, 0, globeRadius)
                .fill({ color: 0x000000, alpha: 0.22 });
            globeShade.position.set(width / 2 + globeRadius * 0.15, height / 2 + globeRadius * 0.10);
            stage.addChild(globeShade);

            // World layers
            const landFill = new Graphics();
            const outlineGlow = new Graphics();
            const outlineMain = new Graphics();
            const grid = new Graphics();
            camera.addChild(landFill);
            camera.addChild(outlineGlow);
            camera.addChild(outlineMain);
            camera.addChild(grid);

            // Roads layers (3 passes for premium)
            const roadsWrap = new Container();
            const roadsMinor = new Graphics();
            const roadsMajorGlow = new Graphics();
            const roadsMajorMain = new Graphics();
            roadsWrap.addChild(roadsMinor);
            roadsWrap.addChild(roadsMajorGlow);
            roadsWrap.addChild(roadsMajorMain);
            roadsWrap.alpha = 0;
            camera.addChild(roadsWrap);

            // Target pulse and reticle
            const pulse = new Graphics();
            pulse.position.set(targetMap.x, targetMap.y);
            pulse.alpha = 0;
            camera.addChild(pulse);

            const reticle = new Graphics();
            reticle.position.set(targetMap.x, targetMap.y);
            reticle.alpha = 0;
            camera.addChild(reticle);

            // POIs (pins + labels)
            const poiLayer = new Container();
            poiLayer.alpha = 0;
            camera.addChild(poiLayer);

            const makePin = (color: number) => {
                const c = new Container();
                const ring = new Graphics().circle(0, 0, 18).stroke({ width: 2, color, alpha: 0.5 });
                const dot = new Graphics().circle(0, 0, 8).fill({ color, alpha: 1 });
                c.addChild(ring);
                c.addChild(dot);
                c.scale.set(0);
                c.alpha = 0;
                return c;
            };

            const poiNodes = CONTROLS.pois.map((p) => {
                const pos = toMap(p.lon, p.lat);
                const pin = makePin(0xffd166);
                pin.position.set(pos.x, pos.y);

                const label = new Text({
                    text: p.name,
                    style: {
                        fill: '#E9F1FF',
                        fontFamily: 'Inter, Arial',
                        fontSize: 22,
                        fontWeight: '700',
                        dropShadow: true,
                        dropShadowColor: '#000000',
                        dropShadowAlpha: 0.65,
                        dropShadowBlur: 10,
                        dropShadowDistance: 2,
                    },
                });
                label.anchor.set(0, 0.5);
                label.position.set(pos.x + 18, pos.y - 2);
                label.alpha = 0;

                poiLayer.addChild(pin);
                poiLayer.addChild(label);
                return { pin, label };
            });

            // Screen-space UI (premium chips)
            const title = new Text({
                text: 'NEIGHBORHOOD ZOOM REVEAL',
                style: {
                    fill: '#E9F1FF',
                    fontFamily: 'Bebas Neue, Inter, Arial',
                    fontSize: 66,
                    fontWeight: '800',
                    letterSpacing: 2,
                    dropShadow: true,
                    dropShadowColor: '#000000',
                    dropShadowAlpha: 0.6,
                    dropShadowBlur: 14,
                    dropShadowDistance: 2,
                },
            });
            title.position.set(60, 48);
            title.alpha = 0;
            stage.addChild(title);

            const sub = new Text({
                text: 'Connaught Place • New Delhi',
                style: {
                    fill: '#91A4C7',
                    fontFamily: 'Inter, Arial',
                    fontSize: 26,
                    fontWeight: '700',
                    dropShadow: true,
                    dropShadowColor: '#000000',
                    dropShadowAlpha: 0.55,
                    dropShadowBlur: 12,
                    dropShadowDistance: 2,
                },
            });
            sub.position.set(60, 122);
            sub.alpha = 0;
            stage.addChild(sub);

            const cornerChip = new Graphics()
                .roundRect(0, 0, 360, 54, 18)
                .fill({ color: 0x0b0f17, alpha: 0.75 })
                .stroke({ width: 2, color: 0x23344f, alpha: 0.55 });
            cornerChip.position.set(width - 60 - 360, 56);
            cornerChip.alpha = 0;
            stage.addChild(cornerChip);

            const chipText = new Text({
                text: 'LIVE STREET DETAIL',
                style: {
                    fill: '#E9F1FF',
                    fontFamily: 'Inter, Arial',
                    fontSize: 20,
                    fontWeight: '800',
                },
            });
            chipText.position.set(cornerChip.x + 18, cornerChip.y + 15);
            chipText.alpha = 0;
            stage.addChild(chipText);

            // ===== Draw world (land + borders) =====
            const topo: any = countries110m as any;
            const geo: any = feature(topo, topo.objects.countries);

            const drawRing = (ring: number[][]) => {
                if (!ring || ring.length < 2) return;
                const p0 = toMap(ring[0][0], ring[0][1]);
                landFill.moveTo(p0.x, p0.y);
                outlineGlow.moveTo(p0.x, p0.y);
                outlineMain.moveTo(p0.x, p0.y);

                for (let i = 1; i < ring.length; i++) {
                    const p = toMap(ring[i][0], ring[i][1]);
                    landFill.lineTo(p.x, p.y);
                    outlineGlow.lineTo(p.x, p.y);
                    outlineMain.lineTo(p.x, p.y);
                }
                landFill.closePath();
            };

            landFill.clear();
            outlineGlow.clear();
            outlineMain.clear();

            landFill.beginFill(0x0f1828, 0.96);

            // glow under-stroke
            outlineGlow.stroke({ width: 6, color: 0x4fa3ff, alpha: 0.22 });
            // main stroke (brighter)
            outlineMain.stroke({ width: 2, color: 0x8fb4ff, alpha: 0.85 });

            for (const f of geo.features) {
                const g = f.geometry;
                if (!g) continue;

                if (g.type === 'Polygon') {
                    for (const ring of g.coordinates) drawRing(ring);
                } else if (g.type === 'MultiPolygon') {
                    for (const poly of g.coordinates) for (const ring of poly) drawRing(ring);
                }
            }

            landFill.endFill();

            // grid (premium “globe” feel) fades later
            const drawGrid = () => {
                grid.clear();
                grid.alpha = 0.35;
                grid.stroke({ width: 1, color: 0x2b3d58, alpha: 0.35 });

                for (let lon = -150; lon <= 150; lon += 30) {
                    let first = true;
                    for (let lat = -60; lat <= 80; lat += 2) {
                        const p = toMap(lon, lat);
                        if (first) {
                            grid.moveTo(p.x, p.y);
                            first = false;
                        } else {
                            grid.lineTo(p.x, p.y);
                        }
                    }
                }

                for (let lat = -60; lat <= 80; lat += 20) {
                    let first = true;
                    for (let lon = -180; lon <= 180; lon += 2) {
                        const p = toMap(lon, lat);
                        if (first) {
                            grid.moveTo(p.x, p.y);
                            first = false;
                        } else {
                            grid.lineTo(p.x, p.y);
                        }
                    }
                }
            };
            drawGrid();

            // reticle
            reticle.clear();
            reticle
                .circle(0, 0, 22)
                .stroke({ width: 2, color: 0xe9f1ff, alpha: 0.55 });
            reticle.circle(0, 0, 6).fill({ color: 0xe9f1ff, alpha: 0.9 });
            reticle.moveTo(-34, 0);
            reticle.lineTo(-18, 0);
            reticle.moveTo(34, 0);
            reticle.lineTo(18, 0);
            reticle.moveTo(0, -34);
            reticle.lineTo(0, -18);
            reticle.moveTo(0, 34);
            reticle.lineTo(0, 18);
            reticle.stroke({ width: 2, color: 0xe9f1ff, alpha: 0.55 });

            // ===== Load + parse roads =====
            const roadsRes = await fetch(ROADS_SRC);
            const roadsJson = (await roadsRes.json()) as OverpassResponse;

            const majorTypes = new Set(['motorway', 'trunk', 'primary', 'secondary']);
            const minorTypes = new Set(['tertiary', 'residential', 'unclassified', 'service', 'living_street']);

            const majors: Polyline[] = [];
            const minors: Polyline[] = [];

            for (const el of roadsJson.elements) {
                if (el?.type !== 'way') continue;
                const w = el as OverpassWay;
                if (!w.geometry || w.geometry.length < 2) continue;

                const hw = w.tags?.highway ?? 'road';
                if (!majorTypes.has(hw) && !minorTypes.has(hw)) continue;

                const pts = w.geometry.map((p) => toMap(p.lon, p.lat));
                const pl = buildPolyline(pts, hw);
                if (!pl) continue;

                if (majorTypes.has(hw)) majors.push(pl);
                else minors.push(pl);
            }

            majors.sort((a, b) => b.len - a.len);
            minors.sort((a, b) => b.len - a.len);

            // Keep top N for performance + clean look
            const majorKeep = majors.slice(0, 120);
            const minorKeep = minors.slice(0, 280);

            let lastMajorT = -1;
            let lastMinorT = -1;

            const drawRoads = (majorT: number, minorT: number) => {
                const mT = clamp01(majorT);
                const sT = clamp01(minorT);

                const redrawMajor = Math.abs(mT - lastMajorT) > 0.002;
                const redrawMinor = Math.abs(sT - lastMinorT) > 0.002;

                if (redrawMinor) {
                    roadsMinor.clear();
                    // subtle base
                    roadsMinor.stroke({ width: 2, color: 0x5aa6ff, alpha: 0.22 });
                    for (const pl of minorKeep) drawPartial(roadsMinor, pl, sT);
                }

                if (redrawMajor) {
                    roadsMajorGlow.clear();
                    roadsMajorMain.clear();

                    // glow under-stroke
                    roadsMajorGlow.stroke({ width: 8, color: 0x4fa3ff, alpha: 0.18 });
                    for (const pl of majorKeep) drawPartial(roadsMajorGlow, pl, mT);

                    // main stroke
                    roadsMajorMain.stroke({ width: 3.8, color: 0xe9f1ff, alpha: 0.68 });
                    for (const pl of majorKeep) drawPartial(roadsMajorMain, pl, mT);
                }

                lastMajorT = mT;
                lastMinorT = sT;
            };

            // ===== Premium pulse drawing (target) =====
            const drawPulse = (t: number, a: number) => {
                const cyc = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
                const r1 = 10 + cyc * 6;
                const r2 = 24 + cyc * 12;

                pulse.clear();
                pulse.circle(0, 0, r1).fill({ color: 0x5aa6ff, alpha: 0.9 * a });
                pulse.circle(0, 0, r2).stroke({ width: 2, color: 0x5aa6ff, alpha: 0.35 * a });
            };

            // ===== Timeline state =====
            const anim = {
                titleA: 0,
                subA: 0,
                chipA: 0,

                // globe → flat
                maskScale: 1,

                // camera
                pivotX: worldCenter.x,
                pivotY: worldCenter.y,
                scale: scaleWorld,

                // layers
                gridA: 0.35,
                pulseA: 0,
                reticleA: 0,

                roadsA: 0,
                majorDraw: 0,
                minorDraw: 0,

                poisA: 0,
                poi0: 0,
                poi1: 0,
                poi2: 0,
                poi3: 0,

                // subtle “hold” shimmer
                holdGlow: 0,
            };

            const tl = gsap.timeline({ paused: true });

            // 0.0–1.0: globe establish
            tl.to(anim, { titleA: 1, duration: 0.6, ease: 'power2.out' }, 0.15);
            tl.to(anim, { pulseA: 1, duration: 0.35, ease: 'power2.out' }, 0.65);
            tl.to(anim, { pulseA: 0, duration: 0.45, ease: 'power2.inOut' }, 1.10);

            // 1.0–2.2: flatten + begin zoom to India
            tl.to(anim, { maskScale: 4.2, duration: 1.1, ease: 'power2.inOut' }, 1.0);
            tl.to(anim, { gridA: 0.10, duration: 0.9, ease: 'power2.out' }, 1.1);
            tl.to(
                anim,
                {
                    pivotX: toMap(78.0, 22.0).x,
                    pivotY: toMap(78.0, 22.0).y,
                    scale: scaleIndia,
                    duration: 1.3,
                    ease: anim.zoomEase,
                },
                1.2
            );

            // 2.2–4.0: zoom into Delhi
            tl.to(
                anim,
                {
                    pivotX: targetMap.x,
                    pivotY: targetMap.y,
                    scale: scaleDelhi,
                    duration: 1.8,
                    ease: anim.zoomEase,
                },
                2.2
            );

            // 4.0–5.0: punch into CP + UI
            tl.to(anim, { scale: scaleCP * 1.08, duration: 0.55, ease: 'power3.out' }, 4.0);
            tl.to(anim, { scale: scaleCP, duration: 0.45, ease: 'power2.inOut' }, 4.55);
            tl.to(anim, { reticleA: 1, duration: 0.35, ease: 'power2.out' }, 4.25);
            tl.to(anim, { subA: 1, duration: 0.45, ease: 'power2.out' }, 4.35);
            tl.to(anim, { chipA: 1, duration: 0.45, ease: 'power2.out' }, 4.55);

            // 5.0–7.2: streets draw
            tl.to(anim, { roadsA: 1, duration: 0.35, ease: 'power2.out' }, 4.95);
            tl.to(anim, { majorDraw: 1, duration: CONTROLS.majorDrawDuration, ease: 'power2.inOut' }, 5.0);
            tl.to(anim, { minorDraw: 1, duration: CONTROLS.minorDrawDuration, ease: 'power2.inOut' }, 5.55);

            // 7.2–8.3: POIs pop
            tl.to(anim, { poisA: 1, duration: 0.2, ease: 'power2.out' }, 7.2);
            tl.to(anim, { poi0: 1, duration: 0.35, ease: 'back.out(2.3)' }, 7.25);
            tl.to(anim, { poi1: 1, duration: 0.35, ease: 'back.out(2.3)' }, 7.40);
            tl.to(anim, { poi2: 1, duration: 0.35, ease: 'back.out(2.3)' }, 7.55);
            tl.to(anim, { poi3: 1, duration: 0.35, ease: 'back.out(2.3)' }, 7.70);

            // 8.3–10: hold polish
            tl.to(anim, { holdGlow: 1, duration: 0.9, ease: 'power2.inOut' }, 8.3);

            tlRef.current = tl;

            // Per-frame apply
            const apply = (timeSec: number) => {
                // UI
                title.alpha = anim.titleA;
                sub.alpha = anim.subA;

                cornerChip.alpha = anim.chipA;
                chipText.alpha = anim.chipA;

                // globe → flat
                globeMask.scale.set(anim.maskScale);
                globeShade.scale.set(anim.maskScale);

                // camera
                camera.pivot.set(anim.pivotX, anim.pivotY);
                camera.scale.set(anim.scale);

                // layers
                grid.alpha = anim.gridA;
                reticle.alpha = anim.reticleA;
                roadsWrap.alpha = anim.roadsA;

                // target pulse (when active)
                pulse.alpha = anim.pulseA;
                drawPulse(timeSec * 0.55, anim.pulseA);

                // roads draw
                drawRoads(anim.majorDraw, anim.minorDraw);

                // POIs
                poiLayer.alpha = anim.poisA;

                const poiTs = [anim.poi0, anim.poi1, anim.poi2, anim.poi3];
                for (let i = 0; i < poiNodes.length; i++) {
                    const t = clamp01(poiTs[i] ?? 0);
                    const { pin, label } = poiNodes[i];
                    pin.alpha = t;
                    pin.scale.set(t);
                    label.alpha = t;
                }

                // subtle “hold” emphasis: brighten outlines slightly
                const glow = 0.22 + 0.10 * anim.holdGlow * (0.5 + 0.5 * Math.sin(timeSec * 2.2));
                outlineGlow.alpha = glow;
            };

            (app as any).__apply = apply;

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

    // Sync GSAP with Remotion frame (frame perfect)
    useEffect(() => {
        if (!isReady || !tlRef.current || !appRef.current) return;

        const t = frame / fps;
        tlRef.current.seek(t);

        (appRef.current as any).__apply?.(t);
        appRef.current.render();
    }, [frame, fps, isReady]);

    return (
        <div
            ref={containerRef}
            style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#050913',
            }}
        />
    );
};

// Matching exports
export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const TOTAL_SECONDS = 10;
export const TOTAL_FRAMES = VIDEO_FPS * TOTAL_SECONDS;
export const COMPOSITION_ID = 'MyComposition';
export const VIDEO_CONFIG = {
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    fps: VIDEO_FPS,
    durationInFrames: TOTAL_FRAMES,
    id: COMPOSITION_ID,
};
