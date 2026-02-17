import { heatLayer } from '@linkurious/leaflet-heat';
import gsap from 'gsap';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

type ColorStop = { t: number; color: string };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// stable [0..1)
const hash01 = (s: string) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 100000) / 100000;
};

const hexToRgb = (hex: string) => {
    const h = hex.replace('#', '').trim();
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};
const rgbToHex = (r: number, g: number, b: number) =>
    `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;

const colorAt = (ramp: ColorStop[], tRaw: number) => {
    const t = clamp01(tRaw);
    const sorted = [...ramp].sort((a, b) => a.t - b.t);
    if (t <= sorted[0].t) return sorted[0].color;
    if (t >= sorted[sorted.length - 1].t) return sorted[sorted.length - 1].color;

    for (let i = 0; i < sorted.length - 1; i++) {
        const A = sorted[i];
        const B = sorted[i + 1];
        if (t >= A.t && t <= B.t) {
            const u = (t - A.t) / Math.max(1e-6, B.t - A.t);
            const ca = hexToRgb(A.color);
            const cb = hexToRgb(B.color);
            return rgbToHex(
                Math.round(lerp(ca.r, cb.r, u)),
                Math.round(lerp(ca.g, cb.g, u)),
                Math.round(lerp(ca.b, cb.b, u))
            );
        }
    }
    return sorted[sorted.length - 1].color;
};

// normalize ST_NM -> key for intensity mapping
const norm = (s: string) =>
    s
        .toUpperCase()
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/&/g, 'AND')
        .replace(/–|—/g, '-');

type StateRec = {
    key: string;          // normalized
    display: string;      // ST_NM
    center: L.LatLng;     // centroid (bounds center)
    base: number;         // 0..1
    phase: number;        // stable offset
    layer: L.Path;        // polygon path
};

export const MyComposition = () => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    const mountRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const statesRef = useRef<StateRec[]>([]);
    const heatRef = useRef<ReturnType<typeof heatLayer> | null>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);

    const [ready, setReady] = useState(false);
    const [handle] = useState(() => delayRender('Leaflet India heatmap loading…'));

    // Controls
    const STATES_GEOJSON = staticFile('maps/india-states.geojson');
    const OUTLINE_GEOJSON = staticFile('maps/india-composite.geojson');

    // IMPORTANT: keys should be normalized (norm(ST_NM))
    const INTENSITY_BY_STATE: Record<string, number> = {
        'NCT OF DELHI': 0.92,
        'MAHARASHTRA': 0.85,
        'KARNATAKA': 0.72,
        'TAMIL NADU': 0.68,
        'TELANGANA': 0.66,
        'GUJARAT': 0.64,
        'UTTAR PRADESH': 0.62,
        'WEST BENGAL': 0.58,
        'KERALA': 0.55,
        'RAJASTHAN': 0.40,
    };

    const COLOR_RAMP: ColorStop[] = useMemo(
        () => [
            { t: 0.0, color: '#071026' },
            { t: 0.25, color: '#164a8a' },
            { t: 0.55, color: '#2bd4c6' },
            { t: 0.78, color: '#ffd166' },
            { t: 1.0, color: '#ff3b6b' },
        ],
        []
    );

    // Pulse controls
    const PULSE_SPEED_HZ = 0.60;
    const HEAT_RADIUS_PX = 34; // overall blob size
    const HEAT_BLUR_PX = 26;

    useEffect(() => {
        let cancelled = false;

        const setup = async () => {
            if (!mountRef.current) return;

            // Create map (no UI / no interaction / no animations)
            const map = L.map(mountRef.current, {
                zoomControl: false,
                attributionControl: false,
                dragging: false,
                scrollWheelZoom: false,
                doubleClickZoom: false,
                boxZoom: false,
                keyboard: false,
                tap: false,
                touchZoom: false,
                inertia: false,
                fadeAnimation: false,
                zoomAnimation: false,
                markerZoomAnimation: false,
                preferCanvas: false, // keep SVG for crisp borders
            });

            mapRef.current = map;

            // dark background (no tiles for deterministic export)
            map.getContainer().style.background = '#050913';

            // Load geojson
            const [statesRes, outlineRes] = await Promise.all([
                fetch(STATES_GEOJSON),
                fetch(OUTLINE_GEOJSON).catch(() => null as any),
            ]);

            const statesGeo = await statesRes.json();
            const outlineGeo = outlineRes?.ok ? await outlineRes.json() : null;

            if (cancelled) return;

            // Optional outline border
            if (outlineGeo) {
                L.geoJSON(outlineGeo, {
                    style: {
                        color: '#e9f1ff',
                        weight: 2,
                        opacity: 0.25,
                        fillOpacity: 0,
                    },
                }).addTo(map);
            }

            // SVG renderer for crisp edges
            const svgRenderer = L.svg({ padding: 0.2 });

            const recs: StateRec[] = [];

            const statesLayer = L.geoJSON(statesGeo, {
                renderer: svgRenderer,
                style: () => ({
                    color: '#2b3d58',
                    weight: 1.6,
                    opacity: 0.75,
                    fillColor: '#101827',
                    fillOpacity: 0.0, // animated
                }),
                onEachFeature: (feature: any, layer: any) => {
                    const st = String(feature?.properties?.ST_NM ?? 'UNKNOWN');
                    const key = norm(st);

                    const base =
                        typeof INTENSITY_BY_STATE[key] === 'number'
                            ? clamp01(INTENSITY_BY_STATE[key])
                            : clamp01(0.15 + 0.75 * hash01(key)); // deterministic fallback

                    const b = layer.getBounds?.();
                    const c = b ? b.getCenter() : L.latLng(22.97, 78.65);

                    recs.push({
                        key,
                        display: st,
                        center: c,
                        base,
                        phase: hash01(key) * Math.PI * 2,
                        layer: layer as L.Path,
                    });
                },
            }).addTo(map);

            map.fitBounds(statesLayer.getBounds().pad(0.06), { animate: false });
            map.invalidateSize({ pan: false });

            // Build heat layer points (lat, lng, intensity)
            const points: Array<[number, number, number]> = recs.map((r) => [r.center.lat, r.center.lng, r.base]);
            const heat = heatLayer(points, {
                radius: HEAT_RADIUS_PX,
                blur: HEAT_BLUR_PX,
                maxZoom: 8,
                // gradient based on ramp
                gradient: Object.fromEntries(COLOR_RAMP.map((s) => [s.t, s.color])),
            }).addTo(map);

            heatRef.current = heat;
            statesRef.current = recs;

            // Pick hottest for callout
            const hottest = [...recs].sort((a, b) => a.base - b.base).at(-1);

            // GSAP timeline (seeked by Remotion frame)
            const anim = {
                titleA: 0,
                legendA: 0,
                heatA: 0,       // global heat visibility
                breathAmp: 0,   // envelope
                markerA: 0,
                markerT: 0,
                calloutA: 0,
                zoom: 1.02,
                dx: 0,
                dy: 0,
                hottestName: hottest?.display ?? 'HOTSPOT',
                hottestVal: hottest ? Math.round(hottest.base * 100) : 90,
            };

            (map as any).__anim = anim;

            const tl = gsap.timeline({ paused: true });

            // 0–1s: title + tiny camera scale
            tl.to(anim, { titleA: 1, duration: 0.55, ease: 'power2.out' }, 0.25);
            tl.to(anim, { zoom: 1.06, duration: 10.0, ease: 'power1.out' }, 0);

            // 1–2s: legend + heat fade
            tl.to(anim, { legendA: 1, duration: 0.6, ease: 'power2.out' }, 1.05);
            tl.to(anim, { heatA: 0.92, duration: 0.7, ease: 'power2.out' }, 1.15);

            // 2–3s: start breathing
            tl.to(anim, { breathAmp: 0.22, duration: 0.9, ease: 'power2.out' }, 2.0);

            // 4–5s: callout beat
            tl.to(anim, { calloutA: 1, duration: 0.35, ease: 'power2.out' }, 4.15);
            tl.to(anim, { calloutA: 0, duration: 0.35, ease: 'power2.inOut' }, 5.15);

            // 6–7s: legend marker sweep
            tl.set(anim, { markerA: 1, markerT: 0 }, 6.0);
            tl.to(anim, { markerT: 1, duration: 1.0, ease: 'power1.inOut' }, 6.0);
            tl.to(anim, { markerA: 0, duration: 0.25, ease: 'power2.out' }, 7.0);

            // 7–8s: peak
            tl.to(anim, { breathAmp: 0.34, duration: 0.7, ease: 'power2.out' }, 7.0);

            // 8–9s: settle
            tl.to(anim, { breathAmp: 0.18, duration: 0.9, ease: 'power2.inOut' }, 8.0);

            tlRef.current = tl;

            setReady(true);
            continueRender(handle);
        };

        setup().catch((e) => {
            console.error(e);
            continueRender(handle);
        });

        return () => {
            cancelled = true;
            tlRef.current?.kill();
            tlRef.current = null;
            heatRef.current = null;
            statesRef.current = [];
            mapRef.current?.remove();
            mapRef.current = null;
            setReady(false);
        };
    }, [STATES_GEOJSON, OUTLINE_GEOJSON, handle]);

    // drive per frame
    useEffect(() => {
        if (!ready || !mapRef.current || !tlRef.current || !heatRef.current) return;

        const t = frame / fps;
        tlRef.current.seek(t);

        const map = mapRef.current as any;
        const anim = map.__anim as any;

        // UI overlay transform (camera feel, without reprojecting Leaflet every frame)
        const wrap = mountRef.current?.parentElement as HTMLDivElement | null;
        if (wrap) {
            const dx = Math.sin(t * 0.55) * 4;
            const dy = Math.cos(t * 0.50) * 3;
            wrap.style.transform = `translate(${dx}px, ${dy}px) scale(${anim.zoom})`;
            wrap.style.transformOrigin = '50% 50%';
        }

        // Pulse values + update heat + state fill
        const w = 2 * Math.PI * PULSE_SPEED_HZ;

        const recs = statesRef.current;
        const heatPoints: Array<[number, number, number]> = [];

        for (const r of recs) {
            const cyc = 0.5 + 0.5 * Math.sin(w * t + r.phase); // 0..1
            const amp = anim.breathAmp * (0.55 + 0.65 * r.base);

            const eff = clamp01(r.base + (cyc - 0.5) * amp);
            const rampT = clamp01(eff + (cyc - 0.5) * amp * 0.10);
            const col = colorAt(COLOR_RAMP, rampT);

            // choropleth fill
            (r.layer as any).setStyle({
                fillColor: col,
                fillOpacity: anim.heatA * (0.22 + 0.50 * r.base),
            });

            // heat intensity (centroid glow)
            const val = clamp01(r.base * (0.72 + 0.28 * Math.sin(w * t + r.phase))) * anim.heatA;
            heatPoints.push([r.center.lat, r.center.lng, val]);
        }

        heatRef.current.setLatLngs(heatPoints);
        heatRef.current.redraw();
    }, [frame, fps, ready, COLOR_RAMP]);

    // Legend gradient
    const legendGradient = useMemo(() => {
        const sorted = [...COLOR_RAMP].sort((a, b) => a.t - b.t);
        return `linear-gradient(90deg, ${sorted.map((s) => `${s.color} ${Math.round(s.t * 100)}%`).join(', ')})`;
    }, [COLOR_RAMP]);

    // UI values (read anim safely)
    const animNow = (mapRef.current as any)?.__anim ?? {
        titleA: 0,
        legendA: 0,
        markerA: 0,
        markerT: 0,
        calloutA: 0,
        hottestName: 'HOTSPOT',
        hottestVal: 90,
    };

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative', background: '#050913', overflow: 'hidden' }}>
            {/* wrapper for camera transform */}
            <div style={{ width: '100%', height: '100%' }} ref={mountRef} />

            {/* Title */}
            <div
                style={{
                    position: 'absolute',
                    left: 60,
                    top: 48,
                    opacity: animNow.titleA,
                    color: '#e9f1ff',
                    fontFamily: 'Bebas Neue, Inter, Arial',
                    fontSize: 64,
                    letterSpacing: 2,
                    fontWeight: 700,
                    textShadow: '0 0 18px rgba(0,0,0,0.55)',
                    pointerEvents: 'none',
                }}
            >
                INDIA STATE HEATMAP
            </div>

            {/* Legend */}
            <div
                style={{
                    position: 'absolute',
                    right: 60,
                    top: 56,
                    width: 380,
                    height: 104,
                    opacity: animNow.legendA,
                    borderRadius: 20,
                    background: 'rgba(11,15,23,0.72)',
                    border: '2px solid rgba(35,52,79,0.55)',
                    padding: 18,
                    boxSizing: 'border-box',
                    color: '#e9f1ff',
                    fontFamily: 'Inter, Arial',
                    pointerEvents: 'none',
                }}
            >
                <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>Intensity</div>
                <div style={{ position: 'relative' }}>
                    <div
                        style={{
                            width: 300,
                            height: 16,
                            borderRadius: 8,
                            background: legendGradient,
                            border: '2px solid rgba(35,52,79,0.55)',
                        }}
                    />
                    <div
                        style={{
                            position: 'absolute',
                            left: 0,
                            top: -6,
                            width: 14,
                            height: 14,
                            borderRadius: 999,
                            background: '#e9f1ff',
                            boxShadow: '0 0 18px rgba(233,241,255,0.55)',
                            opacity: animNow.markerA,
                            transform: `translateX(${clamp01(animNow.markerT) * 300}px)`,
                        }}
                    />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, color: '#91a4c7', fontWeight: 600 }}>
                    <span>Low</span>
                    <span>High</span>
                </div>
            </div>

            {/* Callout */}
            <div
                style={{
                    position: 'absolute',
                    left: 60,
                    bottom: 60,
                    width: 280,
                    height: 72,
                    opacity: animNow.calloutA,
                    borderRadius: 16,
                    background: 'rgba(11,15,23,0.78)',
                    border: '2px solid rgba(35,52,79,0.55)',
                    padding: '10px 14px',
                    boxSizing: 'border-box',
                    color: '#e9f1ff',
                    fontFamily: 'Inter, Arial',
                    pointerEvents: 'none',
                }}
            >
                <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>{animNow.hottestName}</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#91a4c7' }}>Activity {animNow.hottestVal}%</div>
            </div>

            {/* Hide Leaflet UI */}
            <style>{`
        .leaflet-control-container { display: none; }
      `}</style>
        </div>
    );
};
