import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { announceSettled, holdTransition } from "../transitionState";
import styles from "./PageWarp.module.css";

/* ===== WHEN THE GLOW + RIPPLE START ===== */

const START_DELAY = 100;   // ms after the new page renders; ring and ripple start together

/* ===== MUST MATCH THE GLOW (PageTransition.module.css) ===== */

const GLOW_MS = 1100;           // animation duration of .circle
const GLOW_SIZE_MOBILE = 1.2;   // --size: 120vw
const GLOW_SIZE_DESKTOP = 0.5;  // --size: 50vw
const END_SCALE_MOBILE = 3.33;  // --end-scale on mobile
const END_SCALE_DESKTOP = 2.8;  // --end-scale on desktop
const MOBILE_MAX = 768;         // md breakpoint

/* ===== RING ===== */

const AMOUNT = 16;       // displacement strength
const GLOW_EDGE = 0.46;  // ring front as a fraction of the glow's size; raise to ride further out
const RING_AT = 0.55;    // where the ring sits inside the map image (0 to 1)
const RING_WIDTH = 0.12; // ring thickness inside the map image
const OUTWARD = -1;      // flip to 1 if the push looks inverted
const MAP_SIZE = 128;    // px, ring map resolution

/* ===== EASING ===== */

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;

    return (x: number) => {
        if (x <= 0) return 0;
        if (x >= 1) return 1;

        let lo = 0, hi = 1, t = x;
        for (let i = 0; i < 20; i += 1) {
            t = (lo + hi) / 2;
            const current = ((ax * t + bx) * t + cx) * t;
            if (current < x) lo = t; else hi = t;
        }
        return ((ay * t + by) * t + cy) * t;
    };
}

// the CSS keyword "ease-out" that drives the glow
const easeGlow = cubicBezier(0, 0, 0.58, 1);

/* ===== WHEN TO SKIP (keeps heavy pages and weak devices untouched) ===== */

function shouldSkip(root: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;

    // mobile view: ring (glow) only, no ripple. Also covers a narrow desktop window.
    if (window.innerWidth < MOBILE_MAX) return true;

    // phones and tablets: SVG filters on HTML are slow and flaky in Safari
    if (window.matchMedia("(pointer: coarse)").matches) return true;

    // low-end hardware
    const nav = navigator as Navigator & { deviceMemory?: number };
    if ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4) return true;

    // a WebGL canvas on the first screen: filtering it re-rasterizes it every frame
    const vh = window.innerHeight;
    for (const canvas of Array.from(root.querySelectorAll("canvas"))) {
        const rect = canvas.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < vh) return true;
    }

    return false;
}

/* ===== RING MAP (generated once) ===== */

let ringMap = "";

/* R = horizontal push, G = vertical push, 128 = no push */
function getRingMap() {
    if (ringMap) return ringMap;

    const canvas = document.createElement("canvas");
    canvas.width = MAP_SIZE;
    canvas.height = MAP_SIZE;

    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    const image = ctx.createImageData(MAP_SIZE, MAP_SIZE);
    const half = MAP_SIZE / 2;

    for (let y = 0; y < MAP_SIZE; y += 1) {
        for (let x = 0; x < MAP_SIZE; x += 1) {
            const dx = x + 0.5 - half;
            const dy = y + 0.5 - half;
            const dist = Math.hypot(dx, dy) || 1;
            const r = dist / half;

            // derivative of a gaussian: pushes at the front, pulls just behind it
            let f = 0;
            if (r <= 1) {
                const u = (r - RING_AT) / RING_WIDTH;
                f = ((u * Math.exp(-u * u)) / 0.4289) * OUTWARD;
            }

            const i = (y * MAP_SIZE + x) * 4;
            image.data[i] = 128 + 127 * (dx / dist) * f;
            image.data[i + 1] = 128 + 127 * (dy / dist) * f;
            image.data[i + 2] = 128;
            image.data[i + 3] = 255;
        }
    }

    ctx.putImageData(image, 0, 0);
    ringMap = canvas.toDataURL("image/png");
    return ringMap;
}

/* ===== COMPONENT ===== */

export default function PageWarp({ children }: { children: ReactNode }) {
    const { pathname } = useLocation();

    const [prevPath, setPrevPath] = useState(pathname);
    const [runId, setRunId] = useState(0);

    const innerRef = useRef<HTMLDivElement>(null);
    const filterRef = useRef<SVGFilterElement>(null);
    const imageRef = useRef<SVGFEImageElement>(null);
    const mapRef = useRef<SVGFEDisplacementMapElement>(null);

    const filterId = `bend-${useId().replace(/:/g, "")}`;

    // same pattern as PageTransition: bumps in the same render as the route change
    if (prevPath !== pathname) {
        setPrevPath(pathname);
        setRunId((n) => n + 1);
    }

    useEffect(() => {
        if (runId === 0) return; // not on first load

        const el = innerRef.current;
        const filter = filterRef.current;
        const image = imageRef.current;
        const map = mapRef.current;

        // nothing to ripple: let the glow play right away
        if (!el || !filter || !image || !map || shouldSkip(el)) {
            announceSettled();
            return;
        }

        // filter only the opted-in hero when the page has one; otherwise the whole page
        const target = el.querySelector<HTMLElement>("[data-ripple]") ?? el;

        // keeps the "transition running" signal on (video paused) until the ripple is done
        const release = holdTransition();

        let raf = 0;
        let finished = false;

        const finish = () => {
            if (finished) return;
            finished = true;

            cancelAnimationFrame(raf);
            target.style.filter = ""; // nothing left on the element
            release();
        };

        const run = () => {
            const url = getRingMap();
            if (!url) {
                finish();
                return;
            }

            image.setAttribute("href", url);

            const vw = window.innerWidth;
            const vh = window.innerHeight;

            // the glow's geometry
            const mobile = vw < MOBILE_MAX;
            const size = vw * (mobile ? GLOW_SIZE_MOBILE : GLOW_SIZE_DESKTOP);
            const endScale = mobile ? END_SCALE_MOBILE : END_SCALE_DESKTOP;

            // limit the filter to the visible screen (coordinates are local to the target)
            const first = target.getBoundingClientRect();
            filter.setAttribute("x", String(-first.left - 40));
            filter.setAttribute("y", String(-first.top - 40));
            filter.setAttribute("width", String(vw + 80));
            filter.setAttribute("height", String(vh + 80));

            map.setAttribute("scale", "0");
            target.style.filter = `url(#${filterId})`;

            const start = performance.now();

            const tick = (now: number) => {
                const t = now - start;

                // stop early if the tab is hidden, and when the glow is done
                if (t >= GLOW_MS || document.hidden) {
                    finish();
                    return;
                }

                const p = Math.max(t, 0) / GLOW_MS;
                const e = easeGlow(p); // same progress the glow is at right now

                // convert viewport coordinates into the target's local space
                const rect = target.getBoundingClientRect();

                // glow center: starts one "size" below the middle and rises to it
                const cx = vw / 2 - rect.left;
                const cy = vh / 2 + size * (1 - e) - rect.top;

                // glow edge: grows with the glow's scale
                const front = GLOW_EDGE * size * (1 + (endScale - 1) * e);
                const radius = front / RING_AT; // the map's edge, so the ring lands on `front`

                image.setAttribute("x", (cx - radius).toFixed(1));
                image.setAttribute("y", (cy - radius).toFixed(1));
                image.setAttribute("width", (radius * 2).toFixed(1));
                image.setAttribute("height", (radius * 2).toFixed(1));

                // quick fade in, then follow the glow's own opacity (1 - e)
                const envelope = Math.min(1, p * 10) * (1 - e);
                map.setAttribute("scale", (AMOUNT * envelope).toFixed(2));

                raf = requestAnimationFrame(tick);
            };

            raf = requestAnimationFrame(tick);
        };

        const timer = window.setTimeout(() => {
            announceSettled(); // the glow starts now, in the same frame as the ripple

            if (shouldSkip(el)) {
                finish();
                return;
            }

            run();
        }, START_DELAY);

        return () => {
            window.clearTimeout(timer);
            finish();
        };
    }, [runId, filterId]);

    return (
        <>
            <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
                <filter
                    ref={filterRef}
                    id={filterId}
                    filterUnits="userSpaceOnUse"
                    colorInterpolationFilters="sRGB"
                >
                    {/* neutral gray = "no push" everywhere outside the ring */}
                    <feFlood floodColor="rgb(128,128,128)" result="neutral" />
                    <feImage ref={imageRef} preserveAspectRatio="none" result="ring" />
                    <feMerge result="map">
                        <feMergeNode in="neutral" />
                        <feMergeNode in="ring" />
                    </feMerge>
                    <feDisplacementMap
                        ref={mapRef}
                        in="SourceGraphic"
                        in2="map"
                        scale={0}
                        xChannelSelector="R"
                        yChannelSelector="G"
                    />
                </filter>
            </svg>

            {/* key replays the entrance on every route change; nothing on first load */}
            <div key={runId} className={runId === 0 ? undefined : styles.warp}>
                <div ref={innerRef}>{children}</div>
            </div>
        </>
    );
}