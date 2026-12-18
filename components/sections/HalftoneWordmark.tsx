"use client";

import { useEffect, useRef } from "react";

interface HalftoneWordmarkProps {
  wordmark?: string;
  inkColor?: string;
  warmColor?: string;
  dotGap?: number;
  radius?: number;
}

type RgbTuple = readonly [number, number, number];

function hexToRgb(hex: string): RgbTuple
 {
    const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
    if (!match)
     {
        return [20, 24, 48];
     }

    const expanded = match[1].length === 3
        ? match[1].split("").map((ch) => ch + ch).join("")
        : match[1];

    return [
        parseInt(expanded.slice(0, 2), 16),
        parseInt(expanded.slice(2, 4), 16),
        parseInt(expanded.slice(4, 6), 16),
    ];
 }

export default function HalftoneWordmark({
  wordmark = "GDGC MSIT",
  inkColor = "#0D1321",
  warmColor = "#1A56DB",
  dotGap = 7,
  radius = 96,
}: HalftoneWordmarkProps)
 {
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() =>
     {
        const root = rootRef.current;
        const canvas = canvasRef.current;
        if (!root || !canvas)
         {
            return;
         }

        const context = canvas.getContext("2d");
        if (!context)
         {
            return;
         }

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        function readColors()
         {
            const isDark = document.documentElement.dataset.theme === "dark";
            const inkHex = isDark ? "#F1F5F9" : inkColor;
            const warmHex = isDark ? "#60A5FA" : warmColor;

            return {
                ink: hexToRgb(inkHex),
                warm: hexToRgb(warmHex),
                inkHex,
            };
         }

        let colors = readColors();
        let width = 0;
        let height = 0;
        let dpr = 1;
        let px = -1e5;
        let py = -1e5;
        let raf = 0;
        let visible = true;
        let awake = true;
        let ring = { x: 0, y: 0, t: -1 };
        let dots = new Float32Array(0);
        let count = 0;

        function layout()
         {
            if (!root || !canvas)
             {
                return;
             }

            const rect = root.getBoundingClientRect();
            width = Math.max(1, Math.round(rect.width));
            height = Math.max(1, Math.round(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);

            const mask = document.createElement("canvas");
            mask.width = width;
            mask.height = height;
            const maskCtx = mask.getContext("2d", { willReadFrequently: true });
            if (!maskCtx)
             {
                return;
             }

            const family = getComputedStyle(root).fontFamily || "Georgia, serif";
            maskCtx.font = `400 100px ${family}`;
            const lines = width < 640 ? wordmark.split(" ") : [wordmark];
            const probe = lines.map((line) => maskCtx.measureText(line));
            const widest = Math.max(...probe.map((metric) => metric.width), 1);
            const unitAsc = Math.max(...probe.map((metric) => metric.actualBoundingBoxAscent || 76));
            const unitDesc = Math.max(...probe.map((metric) => metric.actualBoundingBoxDescent || 18));
            const lineStep100 = (unitAsc + unitDesc) * 1.14;
            const totalH100 = unitAsc + unitDesc + (lines.length - 1) * lineStep100;

            const fitW = ((width * 0.94) / widest) * 100;
            const fitH = ((height * 0.78) / Math.max(totalH100, 1)) * 100;
            const fit = Math.max(18, Math.min(fitW, fitH));
            maskCtx.font = `400 ${fit}px ${family}`;

            const fitted = lines.map((line) => maskCtx.measureText(line));
            const asc = Math.max(...fitted.map((metric) => metric.actualBoundingBoxAscent || fit * 0.74));
            const desc = Math.max(...fitted.map((metric) => metric.actualBoundingBoxDescent || fit * 0.16));
            const lineAdvance = (asc + desc) * 1.14;
            const blockH = asc + desc + (lines.length - 1) * lineAdvance;
            const firstBaseline = (height - blockH) / 2 + asc;

            maskCtx.fillStyle = "#000";
            maskCtx.textBaseline = "alphabetic";
            maskCtx.textAlign = "center";
            lines.forEach((line, i) =>
             {
                maskCtx.fillText(line, width / 2, firstBaseline + i * lineAdvance);
             });

            const imageData = maskCtx.getImageData(0, 0, width, height).data;
            const gap = Math.max(3.5, Math.min(dotGap, width / 115));
            const cols = Math.ceil(width / gap);
            const rows = Math.ceil(height / gap);
            const tmp: number[] = [];

            for (let gy = 0; gy < rows; gy++)
             {
                for (let gx = 0; gx < cols; gx++)
                 {
                    let sum = 0;
                    for (let sy = 0; sy < 3; sy++)
                     {
                        for (let sx = 0; sx < 3; sx++)
                         {
                            const x = Math.min(width - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3));
                            const y = Math.min(height - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3));
                            sum += imageData[(y * width + x) * 4 + 3];
                         }
                     }

                    const coverage = sum / (9 * 255);
                    if (coverage < 0.08)
                     {
                        continue;
                     }

                    const homeX = gx * gap + gap / 2;
                    const homeY = gy * gap + gap / 2;
                    const radiusDot = Math.sqrt(coverage) * gap * 0.54;
                    tmp.push(homeX, homeY, 0, 0, homeX, homeY, radiusDot);
                 }
             }

            dots = new Float32Array(tmp);
            count = tmp.length / 7;
            awake = true;
         }

        function draw(now: number)
         {
            if (!context)
             {
                return;
             }

            context.setTransform(dpr, 0, 0, dpr, 0, 0);
            context.clearRect(0, 0, width, height);

            const pushR = reduced ? 0 : Math.max(0, Math.min(radius, width * 0.14));
            const ringAge = ring.t < 0 ? 1e9 : now - ring.t;
            const ringRadius = ringAge * 0.85;
            let moving = false;

            for (let i = 0; i < count; i++)
             {
                const offset = i * 7;
                let x = dots[offset];
                let y = dots[offset + 1];
                let vx = dots[offset + 2];
                let vy = dots[offset + 3];
                const hx = dots[offset + 4];
                const hy = dots[offset + 5];

                if (!reduced)
                 {
                    if (ringAge < 900)
                     {
                        const dx = hx - ring.x;
                        const dy = hy - ring.y;
                        const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
                        const band = 1 - Math.min(1, Math.abs(d - ringRadius) / 26);
                        if (band > 0)
                         {
                            const force = band * 3.2 * (1 - ringAge / 900);
                            vx += (dx / d) * force;
                            vy += (dy / d) * force;
                         }
                     }

                    const dx = x - px;
                    const dy = y - py;
                    const d2 = dx * dx + dy * dy;
                    if (pushR > 0 && d2 < pushR * pushR)
                     {
                        const d = Math.sqrt(d2) + 0.001;
                        const force = (1 - d / pushR) * 2.5;
                        vx += (dx / d) * force;
                        vy += (dy / d) * force;
                     }

                    vx = (vx + (hx - x) * 0.055) * 0.84;
                    vy = (vy + (hy - y) * 0.055) * 0.84;
                    x += vx;
                    y += vy;

                    if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05)
                     {
                        moving = true;
                     }
                    else
                     {
                        x = hx;
                        y = hy;
                        vx = 0;
                        vy = 0;
                     }

                    dots[offset] = x;
                    dots[offset + 1] = y;
                    dots[offset + 2] = vx;
                    dots[offset + 3] = vy;
                 }

                const dist = Math.hypot(x - hx, y - hy);
                const blend = Math.min(1, dist / 26);
                if (blend > 0.02)
                 {
                    const red = Math.round(colors.ink[0] + (colors.warm[0] - colors.ink[0]) * blend);
                    const green = Math.round(colors.ink[1] + (colors.warm[1] - colors.ink[1]) * blend);
                    const blue = Math.round(colors.ink[2] + (colors.warm[2] - colors.ink[2]) * blend);
                    context.fillStyle = `rgb(${red},${green},${blue})`;
                 }
                else
                 {
                    context.fillStyle = colors.inkHex;
                 }

                context.beginPath();
                context.arc(x, y, dots[offset + 6], 0, Math.PI * 2);
                context.fill();
             }

            awake = moving || ringAge < 900 || px > -1e4;
         }

        function loop(now: number)
         {
            raf = 0;
            if (!visible)
             {
                return;
             }

            draw(now);
            if (awake)
             {
                raf = requestAnimationFrame(loop);
             }
         }

        function wake()
         {
            awake = true;
            if (!raf && visible)
             {
                raf = requestAnimationFrame(loop);
             }
         }

        function toLocal(event: PointerEvent): [number, number]
         {
            const rect = canvas!.getBoundingClientRect();

            return [event.clientX - rect.left, event.clientY - rect.top];
         }

        function onMove(event: PointerEvent)
         {
            [px, py] = toLocal(event);
            wake();
         }

        function onLeave()
         {
            px = -1e5;
            py = -1e5;
            wake();
         }

        function onDown(event: PointerEvent)
         {
            if (reduced)
             {
                return;
             }

            const [rx, ry] = toLocal(event);
            ring = { x: rx, y: ry, t: performance.now() };
            wake();
         }

        function onThemeChange()
         {
            colors = readColors();
            awake = true;
            wake();
         }

        layout();
        wake();

        root.addEventListener("pointermove", onMove);
        root.addEventListener("pointerleave", onLeave);
        root.addEventListener("pointerdown", onDown);
        window.addEventListener("gdgc:theme-change", onThemeChange);

        const resizeObserver = new ResizeObserver(() =>
         {
            layout();
            wake();
         });
        resizeObserver.observe(root);

        const intersectionObserver = new IntersectionObserver(([entry]) =>
         {
            visible = entry ? entry.isIntersecting : true;
            if (visible)
             {
                wake();
             }
         });
        intersectionObserver.observe(root);

        let alive = true;
        document.fonts?.ready.then(() =>
         {
            if (!alive)
             {
                return;
             }

            layout();
            wake();
         });

        return () =>
         {
            alive = false;
            cancelAnimationFrame(raf);
            resizeObserver.disconnect();
            intersectionObserver.disconnect();
            window.removeEventListener("gdgc:theme-change", onThemeChange);
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
            root.removeEventListener("pointerdown", onDown);
         };
     }, [wordmark, inkColor, warmColor, dotGap, radius]);

    return (
        <div ref={rootRef} className="hwf-wrap" data-c="Wave" aria-hidden="true">
            <canvas ref={canvasRef} />
        </div>
    );
 }
