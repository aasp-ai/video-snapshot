import React, { useEffect, useMemo, useRef, useState } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Application, Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import gsap from "gsap";
import { DropShadowFilter } from "pixi-filters";

type ToolIconSpec = {
    label: string;
    color: number;
    x: number;
    y: number;
    r: number;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const hexToCss = (hex: number) => `#${hex.toString(16).padStart(6, "0")}`;

const makeSoftBlobTexture = (w: number, h: number, blobs: Array<{ x: number; y: number; r: number; c1: string; c2: string; a?: number }>) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return Texture.WHITE;

    // base background (very light bluish)
    ctx.fillStyle = "#EEF3FF";
    ctx.fillRect(0, 0, w, h);

    for (const b of blobs) {
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, `${b.c1}${Math.round((b.a ?? 1) * 255).toString(16).padStart(2, "0")}`);
        g.addColorStop(0.55, `${b.c2}${Math.round((b.a ?? 0.85) * 255).toString(16).padStart(2, "0")}`);
        g.addColorStop(1, `#ffffff00`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
    }

    // tiny noise (subtle texture)
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
        const n = (Math.random() - 0.5) * 8; // subtle
        d[i] = d[i] + n;
        d[i + 1] = d[i + 1] + n;
        d[i + 2] = d[i + 2] + n;
    }
    ctx.putImageData(img, 0, 0);

    return Texture.from(c);
};

const roundedRect = (g: Graphics, x: number, y: number, w: number, h: number, r: number) => {
    g.roundRect(x, y, w, h, r);
    return g;
};

const makePill = (w: number, h: number, fill: number) => {
    const g = new Graphics();
    g.roundRect(0, 0, w, h, h / 2).fill(fill);
    return g;
};

const makeToolIcon = (spec: ToolIconSpec) => {
    const c = new Container();
    const shadow = new DropShadowFilter({
        alpha: 0.25,
        blur: 10,
        offset: { x: 0, y: 12 },
    });

    const bg = new Graphics()
        .circle(0, 0, spec.r)
        .fill(0xffffff);
    bg.filters = [shadow];

    const inner = new Graphics()
        .roundRect(-spec.r * 0.45, -spec.r * 0.45, spec.r * 0.9, spec.r * 0.9, spec.r * 0.22)
        .fill(spec.color);

    const t = new Text({
        text: spec.label,
        style: {
            fill: "#ffffff",
            fontSize: Math.max(18, Math.floor(spec.r * 0.6)),
            fontWeight: "800",
            fontFamily: "Inter, Arial, sans-serif",
        },
    });
    t.anchor.set(0.5);

    c.addChild(bg);
    c.addChild(inner);
    c.addChild(t);

    c.x = spec.x;
    c.y = spec.y;
    inner.alpha = 0.95;

    return c;
};

const makeScribble = (w: number) => {
    const g = new Graphics();
    g.moveTo(0, 0);
    const amp = 10;
    const steps = 18;
    for (let i = 1; i <= steps; i++) {
        const x = (i / steps) * w;
        const y = Math.sin(i * 0.9) * amp + (Math.random() - 0.5) * 3;
        g.lineTo(x, y);
    }
    g.stroke({ width: 4, color: 0x8c7cff, alpha: 0.35, cap: "round", join: "round" });
    return g;
};

const makeCursor = () => {
    const c = new Container();
    const g = new Graphics();

    // simple cursor arrow + shadow
    g.moveTo(0, 0);
    g.lineTo(0, 46);
    g.lineTo(14, 36);
    g.lineTo(24, 60);
    g.lineTo(34, 56);
    g.lineTo(24, 32);
    g.lineTo(44, 32);
    g.closePath();
    g.fill(0xffffff);
    g.stroke({ width: 2, color: 0x1b1f2a, alpha: 0.35 });

    g.filters = [
        new DropShadowFilter({
            alpha: 0.25,
            blur: 8,
            offset: { x: 0, y: 12 },
        }),
    ];

    c.addChild(g);
    c.pivot.set(6, 6);
    return c;
};

const makeAppWindow = (width: number, height: number) => {
    const win = new Container();
    const shadow = new DropShadowFilter({ alpha: 0.22, blur: 18, offset: { x: 0, y: 12 }, });

    const W = Math.min(1500, Math.floor(width * 0.78));
    const H = Math.min(860, Math.floor(height * 0.78));
    const R = 22;

    // window card
    const card = new Graphics();
    roundedRect(card, 0, 0, W, H, R).fill(0xffffff);
    card.filters = [shadow];

    // top bar
    const topBarH = 78;
    const topBar = new Graphics();
    roundedRect(topBar, 0, 0, W, topBarH, R).fill(0x3b6bff);
    // flatten bottom corners by drawing a rect over lower area
    topBar.rect(0, topBarH - R, W, R).fill(0x3b6bff);

    // mac dots
    const dots = new Graphics();
    const dotY = topBarH / 2;
    const dotX = 28;
    const dotR = 7;
    dots.circle(dotX, dotY, dotR).fill(0xff5f57);
    dots.circle(dotX + 22, dotY, dotR).fill(0xfebc2e);
    dots.circle(dotX + 44, dotY, dotR).fill(0x28c840);

    // title
    const title = new Text({
        text: "Calendar View",
        style: {
            fill: "#EAF0FF",
            fontSize: 28,
            fontWeight: "800",
            fontFamily: "Inter, Arial, sans-serif",
        },
    });
    title.anchor.set(0, 0.5);
    title.x = 92;
    title.y = dotY;

    // sidebar
    const sideW = 360;
    const sidebar = new Graphics();
    sidebar.rect(0, topBarH, sideW, H - topBarH).fill(0xf6f8ff);

    const sideHeader = new Text({
        text: "Content Calendar",
        style: {
            fill: "#2B2F3A",
            fontSize: 22,
            fontWeight: "800",
            fontFamily: "Inter, Arial, sans-serif",
        },
    });
    sideHeader.anchor.set(0, 0);
    sideHeader.x = 26;
    sideHeader.y = topBarH + 18;

    const sideItems = ["Blog Ideas", "Archive", "Content Calendar", "Content Marketing"];
    const sideTextNodes: Text[] = [];
    sideItems.forEach((s, i) => {
        const t = new Text({
            text: s,
            style: {
                fill: i === 2 ? "#3b6bff" : "#535B6A",
                fontSize: 18,
                fontWeight: i === 2 ? "800" : "600",
                fontFamily: "Inter, Arial, sans-serif",
            },
        });
        t.anchor.set(0, 0);
        t.x = 32;
        t.y = topBarH + 74 + i * 44;
        sideTextNodes.push(t);
    });

    // content area container
    const content = new Container();
    content.x = sideW;
    content.y = topBarH;

    const contentW = W - sideW;
    const contentH = H - topBarH;

    // --- three views (Calendar / Columns / Gantt) ---
    const calendarView = new Container();
    const columnsView = new Container();
    const ganttView = new Container();
    columnsView.alpha = 0;
    ganttView.alpha = 0;

    // top content controls (shared)
    const controls = new Container();
    const chip = (txt: string, x: number) => {
        const c = new Container();
        const g = makePill(140, 36, 0xf2f5ff);
        const t = new Text({
            text: txt,
            style: { fill: "#3B4354", fontSize: 16, fontWeight: "700", fontFamily: "Inter, Arial, sans-serif" },
        });
        t.anchor.set(0.5);
        t.x = 70;
        t.y = 18;
        c.addChild(g, t);
        c.x = x;
        c.y = 18;
        return c;
    };
    controls.addChild(chip("Filter", 28), chip("Sort", 184), chip("Customize", 340));

    // CALENDAR VIEW
    {
        const grid = new Graphics();
        grid.rect(0, 70, contentW, contentH - 70).fill(0xffffff);

        // vertical lines (7-ish columns)
        const cols = 7;
        const rows = 5;
        const gx = 24;
        const gy = 92;
        const gw = contentW - 48;
        const gh = contentH - 130;

        const line = new Graphics();
        for (let i = 0; i <= cols; i++) {
            const x = gx + (i / cols) * gw;
            line.moveTo(x, gy);
            line.lineTo(x, gy + gh);
        }
        for (let j = 0; j <= rows; j++) {
            const y = gy + (j / rows) * gh;
            line.moveTo(gx, y);
            line.lineTo(gx + gw, y);
        }
        line.stroke({ width: 2, color: 0xe7ecff, alpha: 1 });

        const event = (text: string, col: number, row: number, span: number, color: number) => {
            const c = new Container();
            const cellW = gw / cols;
            const cellH = gh / rows;
            const x = gx + col * cellW + 10;
            const y = gy + row * cellH + 10;
            const w = cellW * span - 20;
            const h = 52;

            const g = new Graphics();
            g.roundRect(0, 0, w, h, 14).fill(color);
            g.filters = [new DropShadowFilter({ alpha: 0.18, blur: 10, offset: { x: 0, y: 12 }, })];

            const t = new Text({
                text,
                style: { fill: "#17304D", fontSize: 16, fontWeight: "800", fontFamily: "Inter, Arial, sans-serif" },
            });
            t.anchor.set(0, 0.5);
            t.x = 14;
            t.y = h / 2;

            const avatar = new Graphics().circle(w - 22, h / 2, 14).fill(0x3b6bff);
            const avText = new Text({
                text: "•",
                style: { fill: "#ffffff", fontSize: 26, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif" },
            });
            avText.anchor.set(0.5);
            avText.x = w - 22;
            avText.y = h / 2 + 1;

            c.addChild(g, t, avatar, avText);
            c.x = x;
            c.y = y;
            c.alpha = 0;
            c.scale.set(0.98);
            return c;
        };

        const e1 = event("75 Actionable SEO…", 0, 0, 2, 0xd7e7ff);
        const e2 = event("10 Best Link Buildin…", 2, 1, 2, 0xd7e7ff);
        const e3 = event("How To Use Blogge…", 4, 2, 2, 0xd7e7ff);
        const e4 = event("Top Google Searches", 5, 0, 2, 0xd7e7ff);

        calendarView.addChild(grid, line, e1, e2, e3, e4);
        (calendarView as any).__events = [e1, e2, e3, e4];
    }

    // COLUMNS VIEW
    {
        const header = new Graphics();
        header.rect(0, 70, contentW, 58).fill(0xffd65a);

        const headerText = new Text({
            text: "Columns View",
            style: { fill: "#1f2430", fontSize: 22, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif" },
        });
        headerText.anchor.set(0, 0.5);
        headerText.x = 24;
        headerText.y = 70 + 29;

        const lanes = new Container();
        lanes.y = 142;

        const lane = (name: string, x: number, tagColor: number) => {
            const c = new Container();
            const t = new Text({
                text: name,
                style: { fill: "#2B2F3A", fontSize: 18, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif" },
            });
            t.anchor.set(0, 0);
            t.x = 0;
            t.y = 0;

            const pill = new Graphics().roundRect(0, 0, 72, 26, 13).fill(tagColor);
            pill.x = 0;
            pill.y = 30;

            const pt = new Text({
                text: name,
                style: { fill: "#1f2430", fontSize: 13, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif" },
            });
            pt.anchor.set(0.5);
            pt.x = 36;
            pt.y = 43;

            const col = new Container();
            col.addChild(t, pill, pt);
            col.x = x;
            col.y = 0;

            return col;
        };

        const colW = Math.floor((contentW - 72) / 3);
        const c1 = lane("High", 24, 0xffc1c1);
        const c2 = lane("Medium", 24 + colW + 24, 0xfff0b6);
        const c3 = lane("Low", 24 + 2 * (colW + 24), 0xc9f7d2);

        const card = (txt: string, x: number, y: number) => {
            const c = new Container();
            const g = new Graphics().roundRect(0, 0, colW - 18, 110, 18).fill(0xffffff);
            g.filters = [new DropShadowFilter({ alpha: 0.16, blur: 10, offset: { x: 0, y: 12 }, })];

            const checkbox = new Graphics().roundRect(0, 0, 24, 24, 7).fill(0xeef3ff);
            checkbox.x = 16;
            checkbox.y = 16;

            const t = new Text({
                text: txt,
                style: { fill: "#1f2430", fontSize: 16, fontWeight: "800", fontFamily: "Inter, Arial, sans-serif", wordWrap: true, wordWrapWidth: colW - 70 },
            });
            t.anchor.set(0, 0);
            t.x = 52;
            t.y = 14;

            const stars = new Text({
                text: "★★★★★",
                style: { fill: "#f1c14f", fontSize: 16, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif" },
            });
            stars.anchor.set(0, 0);
            stars.x = 16;
            stars.y = 70;

            const av = new Graphics().circle(colW - 54, 86, 12).fill(0x3b6bff);
            const av2 = new Graphics().circle(colW - 26, 86, 12).fill(0x8c7cff);

            c.addChild(g, checkbox, t, stars, av, av2);
            c.x = x;
            c.y = y;
            c.alpha = 0;
            c.scale.set(0.98);
            return c;
        };

        const cards = [
            card("Increase customers by 15%", 24, 74),
            card("Optimize lead generation strategy", 24, 204),
            card("Increase customers by 20%", 24 + colW + 24, 74),
            card("SEO optimization for new website", 24 + colW + 24, 204),
            card("Create & launch enterprise features", 24 + 2 * (colW + 24), 74),
            card("Organize PM workshop", 24 + 2 * (colW + 24), 204),
        ];

        lanes.addChild(c1, c2, c3, ...cards);
        columnsView.addChild(header, headerText, lanes);
        (columnsView as any).__cards = cards;
    }

    // GANTT VIEW
    {
        const header = new Graphics();
        header.rect(0, 70, contentW, 58).fill(0x8c7cff);

        const headerText = new Text({
            text: "Gantt View",
            style: { fill: "#ffffff", fontSize: 22, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif" },
        });
        headerText.anchor.set(0, 0.5);
        headerText.x = 24;
        headerText.y = 70 + 29;

        const grid = new Graphics();
        const gx = 24;
        const gy = 150;
        const gw = contentW - 48;
        const gh = contentH - 190;

        grid.roundRect(gx, gy, gw, gh, 18).fill(0xffffff);
        grid.filters = [new DropShadowFilter({ alpha: 0.12, blur: 8, offset: { x: 0, y: 12 }, })];

        const lines = new Graphics();
        const cols = 6;
        for (let i = 1; i < cols; i++) {
            const x = gx + (i / cols) * gw;
            lines.moveTo(x, gy + 18);
            lines.lineTo(x, gy + gh - 18);
        }
        lines.stroke({ width: 2, color: 0xe7ecff, alpha: 1 });

        const bar = (txt: string, x: number, y: number, w: number, color: number) => {
            const c = new Container();
            const g = new Graphics().roundRect(0, 0, w, 44, 14).fill(color);
            g.filters = [new DropShadowFilter({ alpha: 0.16, blur: 10, offset: { x: 0, y: 12 }, })];

            const t = new Text({
                text: txt,
                style: { fill: "#1f2430", fontSize: 16, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif" },
            });
            t.anchor.set(0, 0.5);
            t.x = 14;
            t.y = 22;

            const av = new Graphics().circle(w - 20, 22, 12).fill(0x3b6bff);
            c.addChild(g, t, av);
            c.x = x;
            c.y = y;
            c.alpha = 0;
            c.scale.set(0.98);
            return c;
        };

        const b1 = bar("Progress bar", gx + 60, gy + 60, 360, 0xffe39a);
        const b2 = bar("Keyboard shortcuts", gx + 140, gy + 120, 420, 0xffe39a);
        const b3 = bar("Client adapted to desktop", gx + 240, gy + 190, 520, 0xcfe4ff);

        ganttView.addChild(header, headerText, grid, lines, b1, b2, b3);
        (ganttView as any).__bars = [b1, b2, b3];
    }

    content.addChild(controls, calendarView, columnsView, ganttView);

    // bottom view buttons + labels
    const bottom = new Container();
    bottom.y = H - 120;
    bottom.x = sideW + Math.floor((contentW - 420) / 2);

    const btn = (label: string, color: number) => {
        const c = new Container();
        const g = new Graphics().circle(0, 0, 44).fill(0xffffff);
        g.filters = [new DropShadowFilter({ alpha: 0.18, blur: 10, offset: { x: 0, y: 12 }, })];

        const inner = new Graphics().circle(0, 0, 36).fill(color);
        inner.alpha = 0.92;

        const t = new Text({
            text: label,
            style: { fill: "#ffffff", fontSize: 22, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif" },
        });
        t.anchor.set(0.5);

        c.addChild(g, inner, t);
        return c;
    };

    const bCal = btn("C", 0x3b6bff);
    const bCol = btn("K", 0xffc72c);
    const bGan = btn("G", 0x8c7cff);
    bCal.x = 0;
    bCol.x = 150;
    bGan.x = 300;
    bottom.addChild(bCal, bCol, bGan);

    win.addChild(card, topBar, sidebar, dots, title, sideHeader, ...sideTextNodes, content, bottom);

    win.pivot.set(W / 2, H / 2);
    win.x = width / 2;
    win.y = height / 2 + 10;

    // expose refs for timeline control
    return {
        win,
        W,
        H,
        title,
        topBar,
        calendarView,
        columnsView,
        ganttView,
        bottomButtons: { bCal, bCol, bGan },
    };
};

export const MyComposition: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const appRef = useRef<Application | null>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);
    const [isReady, setIsReady] = useState(false);

    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    const tools = useMemo<ToolIconSpec[]>(
        () => [
            { label: "D", color: 0x3b6bff, x: width * 0.16, y: height * 0.56, r: 54 },
            { label: "G", color: 0x28c840, x: width * 0.62, y: height * 0.22, r: 68 },
            { label: "Doc", color: 0x3b6bff, x: width * 0.86, y: height * 0.30, r: 54 },
            { label: "X", color: 0x1e9d56, x: width * 0.86, y: height * 0.70, r: 62 },
            { label: "31", color: 0xffc72c, x: width * 0.26, y: height * 0.74, r: 60 },
            { label: "OK", color: 0x00c389, x: width * 0.52, y: height * 0.78, r: 40 },
        ],
        [width, height]
    );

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

            if (!containerRef.current) {
                app.destroy(true, { children: true });
                return;
            }

            containerRef.current.appendChild(app.canvas);

            app.canvas.style.position = "absolute";
            app.canvas.style.left = "0";
            app.canvas.style.top = "0";
            app.canvas.style.width = "100%";
            app.canvas.style.height = "100%";
            app.canvas.style.display = "block";

            appRef.current = app;

            // ---------- STAGE ----------
            const stage = app.stage;

            // BG blobs
            const bgTex = makeSoftBlobTexture(width, height, [
                { x: width * 0.85, y: height * 0.18, r: 320, c1: "#7C5CFF", c2: "#37C3FF", a: 0.95 },
                { x: width * 0.18, y: height * 0.88, r: 260, c1: "#7C5CFF", c2: "#37C3FF", a: 0.75 },
                { x: width * 0.56, y: height * 0.10, r: 220, c1: "#37C3FF", c2: "#7C5CFF", a: 0.35 },
            ]);
            const bg = new Sprite(bgTex);
            bg.x = 0;
            bg.y = 0;

            // floating particles
            const particles = new Container();
            for (let i = 0; i < 26; i++) {
                const p = new Graphics().circle(0, 0, 6 + Math.random() * 9).fill(Math.random() > 0.5 ? 0x3b6bff : 0x7c5cff);
                p.alpha = 0.8;
                p.x = Math.random() * width;
                p.y = Math.random() * height;
                (p as any).__baseX = p.x;
                (p as any).__baseY = p.y;
                (p as any).__spd = 0.3 + Math.random() * 0.8;
                (p as any).__amp = 10 + Math.random() * 26;
                particles.addChild(p);
            }

            // intro layer: icons + headline
            const intro = new Container();

            const headline = new Text({
                text: "Forget switching between\nmultiple tools!",
                style: {
                    fill: "#1E2230",
                    fontSize: 72,
                    fontWeight: "900",
                    fontFamily: "Inter, Arial, sans-serif",
                    align: "center",
                    lineHeight: 84,
                },
            });
            headline.anchor.set(0.5);
            headline.x = width / 2;
            headline.y = height / 2 + 20;
            headline.alpha = 0;

            const scribble = makeScribble(360);
            scribble.x = width / 2 - 180;
            scribble.y = height / 2 + 170;
            scribble.alpha = 0;

            const iconNodes = tools.map(makeToolIcon);
            iconNodes.forEach((n) => {
                n.alpha = 0;
                n.scale.set(0.8);
                intro.addChild(n);
            });

            intro.addChild(headline, scribble);

            // app layer
            const appLayer = new Container();
            const appWin = makeAppWindow(width, height);
            appWin.win.alpha = 0;
            appWin.win.scale.set(0.92);
            appLayer.addChild(appWin.win);

            // cursor
            const cursor = makeCursor();
            cursor.alpha = 0;
            cursor.x = width * 0.65;
            cursor.y = height * 0.82;

            // outro
            const outro = new Container();
            const logo = new Graphics().roundRect(0, 0, 220, 220, 56).fill(0x1e2230);
            logo.filters = [new DropShadowFilter({ alpha: 0.22, blur: 14, offset: { x: 0, y: 12 }, })];
            logo.x = width / 2 - 110;
            logo.y = height / 2 - 190;

            const logoT = new Text({
                text: "Your\nSaaS",
                style: { fill: "#ffffff", fontSize: 56, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif", align: "center" },
            });
            logoT.anchor.set(0.5);
            logoT.x = width / 2;
            logoT.y = height / 2 - 80;

            const cta = new Text({
                text: "All your work. One place.\nGet started today →",
                style: { fill: "#1E2230", fontSize: 52, fontWeight: "900", fontFamily: "Inter, Arial, sans-serif", align: "center", lineHeight: 64 },
            });
            cta.anchor.set(0.5);
            cta.x = width / 2;
            cta.y = height / 2 + 120;

            outro.addChild(logo, logoT, cta);
            outro.alpha = 0;

            stage.addChild(bg, particles, intro, appLayer, cursor, outro);

            // ---------- GSAP TIMELINE ----------
            const tl = gsap.timeline({ paused: true });

            // subtle particle drift driven by timeline time (we’ll update on render)
            const updateParticles = (t: number) => {
                particles.children.forEach((child) => {
                    const p = child as Graphics & any;
                    const spd = p.__spd as number;
                    const amp = p.__amp as number;
                    const bx = p.__baseX as number;
                    const by = p.__baseY as number;
                    p.x = bx + Math.sin(t * spd + bx * 0.01) * amp;
                    p.y = by + Math.cos(t * spd + by * 0.01) * (amp * 0.7);
                    p.alpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.8 + bx * 0.02));
                });
            };

            // INTRO (0s → ~3.2s)
            tl.addLabel("intro", 0);

            tl.to(headline, { alpha: 1, duration: 0.6, ease: "power2.out" }, "intro+=0.4");
            tl.to(scribble, { alpha: 1, duration: 0.6, ease: "power2.out" }, "intro+=0.7");

            iconNodes.forEach((n, i) => {
                tl.to(
                    n,
                    { alpha: 1, duration: 0.45, ease: "power2.out" },
                    `intro+=${0.25 + i * 0.12}`
                );
                tl.to(
                    n.scale,
                    { x: 1, y: 1, duration: 0.55, ease: "back.out(1.6)" },
                    `intro+=${0.25 + i * 0.12}`
                );
            });

            // float icons slightly
            iconNodes.forEach((n, i) => {
                tl.to(
                    n,
                    { y: n.y - (12 + i * 2), duration: 1.2, yoyo: true, repeat: 1, ease: "sine.inOut" },
                    "intro+=1.4"
                );
            });

            // TRANSITION INTO APP (3.2s → 4.2s)
            tl.addLabel("toApp", 3.2);
            tl.to(intro, { alpha: 0, duration: 0.55, ease: "power2.out" }, "toApp");
            tl.to(appWin.win, { alpha: 1, duration: 0.6, ease: "power2.out" }, "toApp+=0.2");
            tl.to(appWin.win.scale, { x: 1, y: 1, duration: 0.9, ease: "power3.out" }, "toApp+=0.15");

            // CALENDAR VIEW POP-IN (4.2s → 6.2s)
            tl.addLabel("calendar", 4.2);
            const calEvents: Container[] = (appWin.calendarView as any).__events ?? [];
            calEvents.forEach((e, i) => {
                tl.to(e, { alpha: 1, duration: 0.35, ease: "power2.out" }, `calendar+=${0.2 + i * 0.14}`);
                tl.to(e.scale, { x: 1, y: 1, duration: 0.35, ease: "power2.out" }, `calendar+=${0.2 + i * 0.14}`);
            });

            // cursor appears
            tl.to(cursor, { alpha: 1, duration: 0.25, ease: "power2.out" }, "calendar+=1.1");
            tl.to(cursor, { x: width * 0.56, y: height * 0.82, duration: 0.8, ease: "power2.inOut" }, "calendar+=1.2");

            // SWITCH TO COLUMNS (6.2s → 10.1s)
            tl.addLabel("columns", 6.2);

            // move cursor to K button
            tl.to(cursor, { x: width / 2 + 90, y: height / 2 + appWin.H / 2 - 66, duration: 0.7, ease: "power2.inOut" }, "columns+=0.1");
            // click (scale squash)
            tl.to(cursor.scale, { x: 0.92, y: 0.92, duration: 0.08, ease: "power2.out" }, "columns+=0.85");
            tl.to(cursor.scale, { x: 1, y: 1, duration: 0.12, ease: "power2.out" }, "columns+=0.93");

            // change top bar color + title
            tl.to(appWin.topBar, { pixi: { tint: 0xffc72c }, duration: 0.25 }, "columns+=0.95");
            tl.to(appWin.title, { text: "Columns View", duration: 0.01 }, "columns+=0.95");

            // view crossfade
            tl.to(appWin.calendarView, { alpha: 0, duration: 0.35, ease: "power2.out" }, "columns+=0.95");
            tl.to(appWin.columnsView, { alpha: 1, duration: 0.35, ease: "power2.out" }, "columns+=1.05");

            const colCards: Container[] = (appWin.columnsView as any).__cards ?? [];
            colCards.forEach((c, i) => {
                tl.to(c, { alpha: 1, duration: 0.28, ease: "power2.out" }, `columns+=${1.15 + i * 0.08}`);
                tl.to(c.scale, { x: 1, y: 1, duration: 0.28, ease: "power2.out" }, `columns+=${1.15 + i * 0.08}`);
            });

            // SWITCH TO GANTT (10.1s → 13.1s)
            tl.addLabel("gantt", 10.1);

            tl.to(cursor, { x: width / 2 + 240, y: height / 2 + appWin.H / 2 - 66, duration: 0.65, ease: "power2.inOut" }, "gantt+=0.05");
            tl.to(cursor.scale, { x: 0.92, y: 0.92, duration: 0.08, ease: "power2.out" }, "gantt+=0.75");
            tl.to(cursor.scale, { x: 1, y: 1, duration: 0.12, ease: "power2.out" }, "gantt+=0.83");

            tl.to(appWin.topBar, { pixi: { tint: 0x8c7cff }, duration: 0.25 }, "gantt+=0.85");
            tl.to(appWin.title, { text: "Gantt View", duration: 0.01 }, "gantt+=0.85");

            tl.to(appWin.columnsView, { alpha: 0, duration: 0.35, ease: "power2.out" }, "gantt+=0.85");
            tl.to(appWin.ganttView, { alpha: 1, duration: 0.35, ease: "power2.out" }, "gantt+=0.95");

            const ganttBars: Container[] = (appWin.ganttView as any).__bars ?? [];
            ganttBars.forEach((b, i) => {
                tl.to(b, { alpha: 1, duration: 0.3, ease: "power2.out" }, `gantt+=${1.05 + i * 0.18}`);
                tl.to(b.scale, { x: 1, y: 1, duration: 0.3, ease: "power2.out" }, `gantt+=${1.05 + i * 0.18}`);
            });

            // OUTRO (13.1s → 15s)
            tl.addLabel("outro", 13.1);
            tl.to(cursor, { alpha: 0, duration: 0.2 }, "outro");
            tl.to(appWin.win, { alpha: 0, duration: 0.5, ease: "power2.out" }, "outro+=0.1");
            tl.to(appWin.win.scale, { x: 0.96, y: 0.96, duration: 0.5, ease: "power2.out" }, "outro+=0.1");
            tl.to(outro, { alpha: 1, duration: 0.55, ease: "power2.out" }, "outro+=0.35");

            // keep particles alive throughout (manual call based on timeline time)
            (tl as any).__updateParticles = updateParticles;

            tlRef.current = tl;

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
    }, [width, height, tools]);

    // Sync GSAP with Remotion frame
    useEffect(() => {
        if (!isReady || !tlRef.current) return;

        const t = frame / fps;
        tlRef.current.seek(t);

        // update particles using timeline time
        const upd = (tlRef.current as any).__updateParticles as undefined | ((time: number) => void);
        upd?.(t);

        // frame-perfect render
        appRef.current?.render();
    }, [frame, fps, isReady]);

    return (
        <div
            ref={containerRef}
            style={{
                width: "100%",
                height: "100%",
                position: "relative",
                overflow: "hidden",
                background: "#EEF3FF",
            }}
        />
    );

};
