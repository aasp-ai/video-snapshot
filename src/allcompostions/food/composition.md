import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import gsap from 'gsap';
import { noise2D, noise3D, noise4D } from '@remotion/noise';

type Props = {
    brand?: string;
    scene1Line1?: string;
    scene1Line2?: string;
    scene2Line1?: string;
    scene2Line2?: string;
    offer?: string;
    cta?: string;
};

export const MyComposition: React.FC<Props> = ({
    brand = 'Re.',
    scene1Line1 = 'PERFECT',
    scene1Line2 = 'PASTA',
    scene2Line1 = 'YUMMY',
    scene2Line2 = 'FOOD',
    offer = '20% OFF',
    cta = 'BUY NOW',
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    const appRef = useRef<Application | null>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);

    const grainCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const grainTexRef = useRef<Texture | null>(null);
    const grainSpriteRef = useRef<Sprite | null>(null);

    const [ready, setReady] = useState(false);

    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    // deterministic seed string for noise
    const seed = useMemo(() => `food-ad-${width}x${height}`, [width, height]);

    useEffect(() => {
        if (!containerRef.current) return;

        const app = new Application();
        let destroyed = false;

        const setup = async () => {
            // Pixi v8 init
            await app.init({
                width,
                height,
                backgroundAlpha: 0,
                antialias: true,
                resolution: 1, // keep deterministic for render
                autoDensity: true,
            });

            if (destroyed) return;

            containerRef.current!.innerHTML = '';
            containerRef.current!.appendChild(app.canvas);
            appRef.current = app;

            // =========================
            // STAGE ROOT
            // =========================
            const root = new Container();
            app.stage.addChild(root);

            // =========================
            // BACKGROUND (gradient + vignette)
            // =========================
            // draw gradient background using a canvas texture (fast + stable)
            const bgCanvas = document.createElement('canvas');
            bgCanvas.width = width;
            bgCanvas.height = height;
            const bgCtx = bgCanvas.getContext('2d')!;
            const g = bgCtx.createRadialGradient(
                width * 0.5,
                height * 0.55,
                10,
                width * 0.5,
                height * 0.55,
                height * 0.95
            );
            g.addColorStop(0, '#FFD48C');
            g.addColorStop(0.35, '#FF9628');
            g.addColorStop(0.7, '#FF6E0A');
            g.addColorStop(1, '#FF5A00');
            bgCtx.fillStyle = g;
            bgCtx.fillRect(0, 0, width, height);

            // vignette
            const vg = bgCtx.createRadialGradient(
                width * 0.5,
                height * 0.5,
                height * 0.18,
                width * 0.5,
                height * 0.5,
                height * 0.85
            );
            vg.addColorStop(0, 'rgba(0,0,0,0)');
            vg.addColorStop(1, 'rgba(0,0,0,0.28)');
            bgCtx.fillStyle = vg;
            bgCtx.fillRect(0, 0, width, height);

            const bg = new Sprite(Texture.from(bgCanvas));
            bg.x = 0;
            bg.y = 0;
            root.addChild(bg);

            // =========================
            // PARTICLES (soft circles)
            // =========================
            const particles = new Container();
            root.addChild(particles);

            const particleCount = 18;
            const particleItems: Graphics[] = [];
            for (let i = 0; i < particleCount; i++) {
                const p = new Graphics();
                const r = 6 + (i % 6) * 2;
                p.circle(0, 0, r).fill(0xffffff);
                p.alpha = 0.06 + (i % 5) * 0.015;

                // deterministic placement via noise
                const px = (noise2D(seed + '-px', i * 10.1, 0.1) + 1) / 2;
                const py = (noise2D(seed + '-py', i * 11.7, 0.2) + 1) / 2;

                p.x = px * width;
                p.y = py * height;

                particles.addChild(p);
                particleItems.push(p);
            }

            // =========================
            // HERO DISH (vector plate + inner dish)
            // =========================
            const hero = new Container();
            hero.x = width / 2;
            hero.y = height / 2 + 20;
            root.addChild(hero);

            // plate outer glow
            const plate = new Graphics();
            plate.circle(0, 0, Math.min(width, height) * 0.33).fill(0xffffff);
            plate.alpha = 0.18;
            hero.addChild(plate);

            // inner dish
            const dish = new Graphics();
            dish.circle(0, 0, Math.min(width, height) * 0.24).fill(0xffe1bf);
            dish.alpha = 0.75;
            hero.addChild(dish);

            // garnish strokes
            for (let i = 0; i < 10; i++) {
                const stroke = new Graphics();
                stroke.roundRect(-22, -6, 44, 12, 999).fill(0xffffff);
                stroke.alpha = 0.18;

                const a = (i / 10) * Math.PI * 2;
                const rr = Math.min(width, height) * (0.17 + (i % 3) * 0.01);
                stroke.x = Math.cos(a) * rr;
                stroke.y = Math.sin(a) * rr;
                stroke.rotation = a;

                hero.addChild(stroke);
            }

            // =========================
            // TEXT: Brand (top-left)
            // =========================
            const brandText = new Text({
                text: brand,
                style: {
                    fill: 0xffffff,
                    fontSize: 26,
                    fontFamily: 'Poppins, Arial',
                    fontWeight: '700',
                    letterSpacing: 0.5,
                },
            });
            brandText.x = 22;
            brandText.y = 22;
            brandText.alpha = 0;
            root.addChild(brandText);

            // =========================
            // SCENES CONTAINERS
            // =========================
            const scene1 = new Container();
            const scene2 = new Container();
            const scene3 = new Container();
            const scene4 = new Container();

            root.addChild(scene1, scene2, scene3, scene4);

            const makeHeadline = (l1: string, l2: string) => {
                const c = new Container();

                const t1 = new Text({
                    text: l1,
                    style: {
                        fill: 0xffffff,
                        fontSize: 92,
                        fontFamily: 'Bebas Neue, Arial',
                        fontWeight: '700',
                        letterSpacing: 1.2,
                    },
                });
                t1.anchor.set(0.5);

                const t2 = new Text({
                    text: l2,
                    style: {
                        fill: 0xffffff,
                        fontSize: 92,
                        fontFamily: 'Bebas Neue, Arial',
                        fontWeight: '700',
                        letterSpacing: 1.2,
                    },
                });
                t2.anchor.set(0.5);

                t1.x = 0;
                t1.y = -50;

                t2.x = 0;
                t2.y = 40;

                c.addChild(t1, t2);
                return c;
            };

            const s1Headline = makeHeadline(scene1Line1, scene1Line2);
            s1Headline.x = width / 2;
            s1Headline.y = 160;
            scene1.addChild(s1Headline);

            const s2Headline = makeHeadline(scene2Line1, scene2Line2);
            s2Headline.x = width / 2;
            s2Headline.y = 160;
            scene2.addChild(s2Headline);

            // CTA scene (offer + button)
            const offerText = new Text({
                text: offer,
                style: {
                    fill: 0xffffff,
                    fontSize: 72,
                    fontFamily: 'Bebas Neue, Arial',
                    fontWeight: '700',
                    letterSpacing: 1.6,
                },
            });
            offerText.anchor.set(0.5);
            offerText.x = width / 2;
            offerText.y = height - 220;

            const button = new Graphics();
            button.roundRect(0, 0, 260, 68, 999).fill(0xffffff);
            button.x = width / 2 - 130;
            button.y = height - 160;

            const buttonLabel = new Text({
                text: cta,
                style: {
                    fill: 0xff6a00,
                    fontSize: 28,
                    fontFamily: 'Poppins, Arial',
                    fontWeight: '800',
                    letterSpacing: 0.4,
                },
            });
            buttonLabel.anchor.set(0.5);
            buttonLabel.x = width / 2;
            buttonLabel.y = height - 126;

            scene3.addChild(offerText, button, buttonLabel);

            // End card
            const endLine = new Text({
                text: 'Fresh. Fast. Delicious.',
                style: {
                    fill: 0xffffff,
                    fontSize: 22,
                    fontFamily: 'Poppins, Arial',
                    fontWeight: '600',
                },
            });
            endLine.anchor.set(0.5);
            endLine.x = width / 2;
            endLine.y = height - 200;

            const endBrand = new Text({
                text: brand,
                style: {
                    fill: 0xffffff,
                    fontSize: 84,
                    fontFamily: 'Bebas Neue, Arial',
                    fontWeight: '700',
                    letterSpacing: 2,
                },
            });
            endBrand.anchor.set(0.5);
            endBrand.x = width / 2;
            endBrand.y = height - 130;

            scene4.addChild(endLine, endBrand);

            // initial alphas
            scene1.alpha = 1;
            scene2.alpha = 0;
            scene3.alpha = 0;
            scene4.alpha = 0;

            // =========================
            // GRAIN OVERLAY (using @remotion/noise + Pixi texture)
            // =========================
            const grainScale = 0.5; // render grain at lower res, upscale (fast)
            const gw = Math.max(40, Math.floor(width * grainScale));
            const gh = Math.max(40, Math.floor(height * grainScale));

            const grainCanvas = document.createElement('canvas');
            grainCanvas.width = gw;
            grainCanvas.height = gh;

            grainCanvasRef.current = grainCanvas;

            const grainTex = Texture.from(grainCanvas);
            grainTexRef.current = grainTex;

            const grainSprite = new Sprite(grainTex);
            grainSprite.width = width;
            grainSprite.height = height;
            grainSprite.alpha = 0.12;
            grainSprite.blendMode = 'overlay' as any; // Pixi blend mode
            grainSpriteRef.current = grainSprite;
            root.addChild(grainSprite);

            // =========================
            // GSAP TIMELINE (Frame-perfect)
            // =========================
            // Your TOTAL_FRAMES = 322 at 30fps => ~10.73s
            // We'll map scenes across that.
            const totalSeconds = 322 / fps;

            const s1 = 0.0;
            const s2 = totalSeconds * 0.35;
            const s3 = totalSeconds * 0.72;
            const s4 = totalSeconds * 0.86;

            const tl = gsap.timeline({ paused: true });

            // Brand pop in
            tl.to(brandText, { alpha: 1, duration: 0.5, ease: 'power2.out' }, 0.0);

            // Hero entrance
            hero.scale.set(0.85);
            hero.alpha = 0;
            tl.to(hero, { alpha: 1, duration: 0.5, ease: 'power2.out' }, 0.0);
            tl.to(hero.scale, { x: 1, y: 1, duration: 0.9, ease: 'power3.out' }, 0.0);

            // Scene 1 headline in
            s1Headline.scale.set(0.92);
            s1Headline.alpha = 0;
            tl.to(s1Headline, { alpha: 1, duration: 0.45, ease: 'power2.out' }, s1 + 0.05);
            tl.to(s1Headline.scale, { x: 1, y: 1, duration: 0.6, ease: 'power3.out' }, s1 + 0.05);

            // Transition to scene 2
            tl.to(scene1, { alpha: 0, duration: 0.25, ease: 'power1.out' }, s2 - 0.15);
            tl.to(scene2, { alpha: 1, duration: 0.25, ease: 'power1.out' }, s2 - 0.15);

            // Scene 2 headline in
            s2Headline.scale.set(0.92);
            s2Headline.alpha = 0;
            tl.to(s2Headline, { alpha: 1, duration: 0.45, ease: 'power2.out' }, s2 + 0.08);
            tl.to(s2Headline.scale, { x: 1, y: 1, duration: 0.6, ease: 'power3.out' }, s2 + 0.08);

            // Transition to CTA
            tl.to(scene2, { alpha: 0, duration: 0.22, ease: 'power1.out' }, s3 - 0.12);
            tl.to(scene3, { alpha: 1, duration: 0.25, ease: 'power1.out' }, s3 - 0.12);

            offerText.alpha = 0;
            button.alpha = 0;
            buttonLabel.alpha = 0;

            tl.to([offerText, button, buttonLabel], { alpha: 1, duration: 0.35, ease: 'power2.out' }, s3 + 0.06);

            // Button pulse
            tl.to(button.scale, { x: 1.05, y: 1.05, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, s3 + 0.25);

            // End card
            tl.to(scene3, { alpha: 0, duration: 0.2, ease: 'power1.out' }, s4 - 0.1);
            tl.to(scene4, { alpha: 1, duration: 0.25, ease: 'power1.out' }, s4 - 0.1);

            // Slight hero settle
            tl.to(hero, { y: hero.y - 8, duration: 1.2, ease: 'sine.inOut' }, 0.2);

            tlRef.current = tl;

            setReady(true);
        };

        setup();

        return () => {
            destroyed = true;

            if (tlRef.current) {
                tlRef.current.kill();
                tlRef.current = null;
            }

            if (appRef.current) {
                appRef.current.destroy(true, { children: true });
                appRef.current = null;
            }

            grainCanvasRef.current = null;
            grainTexRef.current = null;
            grainSpriteRef.current = null;

            setReady(false);
        };
    }, [width, height, fps, seed, brand, scene1Line1, scene1Line2, scene2Line1, scene2Line2, offer, cta]);

    // Per-frame sync: timeline + noise-driven wobble + particles + grain
    useEffect(() => {
        if (!ready) return;
        const app = appRef.current;
        const tl = tlRef.current;
        if (!app || !tl) return;

        const t = frame / fps;
        tl.seek(t, false);

        // Camera wobble (organic)
        const wobX = noise3D(seed + '-cam', 0.2, 0.0, t * 0.8) * 2.0;
        const wobY = noise3D(seed + '-cam', 0.0, 0.2, t * 0.8) * 2.5;
        const rot = noise3D(seed + '-rot', 0.1, 0.1, t * 0.6) * 0.012;

        app.stage.position.set(wobX, wobY);
        app.stage.rotation = rot;

        // Animate particles (soft drift)
        const stage = app.stage;
        // root container is stage.children[0]
        const root = stage.children[0] as Container | undefined;
        const particles = root?.children[1] as Container | undefined; // bg, particles
        if (particles) {
            for (let i = 0; i < particles.children.length; i++) {
                const p = particles.children[i] as Graphics;
                const baseX = p.x;
                const baseY = p.y;

                const dx = noise4D(seed + '-p', i * 0.1, 0.0, t * 0.6, 0.5) * 6;
                const dy = noise4D(seed + '-p', 0.0, i * 0.1, t * 0.6, 0.9) * 10;

                p.x = baseX + dx;
                p.y = baseY + dy;
            }
        }

        // Grain update (update every 2 frames for speed)
        if (grainCanvasRef.current && grainTexRef.current && grainSpriteRef.current) {
            if (frame % 2 === 0) {
                const c = grainCanvasRef.current;
                const ctx = c.getContext('2d')!;
                const w = c.width;
                const h = c.height;

                const img = ctx.createImageData(w, h);
                const data = img.data;

                // Fill grain using noise2D (fast)
                for (let y = 0; y < h; y++) {
                    for (let x = 0; x < w; x++) {
                        const n = noise2D(seed + '-grain', x * 0.12 + t * 18, y * 0.12 + t * 18);
                        // map [-1..1] => [0..255]
                        const v = Math.max(0, Math.min(255, Math.floor(((n + 1) / 2) * 255)));

                        const idx = (y * w + x) * 4;
                        data[idx + 0] = 255;
                        data[idx + 1] = 255;
                        data[idx + 2] = 255;
                        data[idx + 3] = v; // alpha
                    }
                }

                ctx.putImageData(img, 0, 0);

                // tell Pixi texture to refresh
                grainTexRef.current.update();
            }

            // slight grain jitter
            grainSpriteRef.current.x = (noise2D(seed + '-gj', t * 12, 0.0) * 2) | 0;
            grainSpriteRef.current.y = (noise2D(seed + '-gj', 0.0, t * 12) * 2) | 0;
        }

        // Frame-perfect render
        app.render();
    }, [frame, fps, ready, seed]);

    return (
        <div
            ref={containerRef}
            style={{
                width: '100%',
                height: '100%',
                background: '#000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            }}
        />
    );
};
