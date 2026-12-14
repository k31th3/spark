import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import {
    REVEAL_BAND,
    REVEAL_MS,
    announceSettled,
    holdTransition,
    isSettled,
    revealRadii,
    subscribeReveal,
    subscribeSettled,
} from "../transitionState";
import styles from "./PageWarp.module.css";

const START_DELAY = 100;       
const HASH_RIPPLE = true;     
const HASH_FAILSAFE = 3500;  

const GLOW_MS = 1100;
const GLOW_SIZE_MOBILE = 1.2;
const GLOW_SIZE_DESKTOP = 0.5;
const END_SCALE_MOBILE = 3.33;
const END_SCALE_DESKTOP = 2.8;
const MOBILE_MAX = 768;

const AMOUNT = 16;      
const BURST_AMOUNT = 30;
const GLOW_EDGE = 0.46;
const RING_AT = 0.55;
const RING_WIDTH = 0.12;
const OUTWARD = -1;
const MAP_SIZE = 128;

const FORCE_WAVE = false;

const WAVE_TARGETS = "h1, h2, h3, h4, p, img, video, button, a, li, svg";
const WAVE_PUSH = 9;
const WAVE_BURST = 1.4; 
const WAVE_SWELL = 0.02;  
const WAVE_MS = 750;    
const WAVE_CYCLES = 1.25;  
const WAVE_DECAY = 3.2;    
const WAVE_STEPS = 16;    
const WAVE_MAX = 120;       
const WAVE_FLOOR = 0.25;   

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

const easeGlow = cubicBezier(0, 0, 0.58, 1);

const easeReveal = cubicBezier(0.25, 0.46, 0.45, 0.94);

function isWebKit() {
    const ua = navigator.userAgent;

    const ios =
        /iP(hone|ad|od)/.test(ua) ||
        (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);

    const safari = /^((?!chrome|chromium|crios|fxios|edg|opr|android).)*safari/i.test(ua);

    return ios || safari;
}

function shouldSkip(root: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;

    if (window.innerWidth < MOBILE_MAX) return true;

    if (window.matchMedia("(pointer: coarse)").matches) return true;

    const nav = navigator as Navigator & { deviceMemory?: number };
    if ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4) return true;

    const vh = window.innerHeight;
    for (const canvas of Array.from(root.querySelectorAll("canvas"))) {
        const rect = canvas.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < vh) return true;
    }

    return false;
}

let ringMap = "";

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

type RippleOptions = {
    target: HTMLElement;
    filter: SVGFilterElement;
    image: SVGFEImageElement;
    map: SVGFEDisplacementMapElement;
    filterId: string;
    mode: "glow" | "burst";
    onDone: () => void;
};

function playRipple({ target, filter, image, map, filterId, mode, onDone }: RippleOptions) {
    const url = getRingMap();

    if (!url) {
        onDone();
        return () => {};
    }

    image.setAttribute("href", url);

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const mobile = vw < MOBILE_MAX;
    const size = vw * (mobile ? GLOW_SIZE_MOBILE : GLOW_SIZE_DESKTOP);
    const endScale = mobile ? END_SCALE_MOBILE : END_SCALE_DESKTOP;

    const radii = revealRadii();

    const burst = mode === "burst";
    const duration = burst ? REVEAL_MS : GLOW_MS;
    const ease = burst ? easeReveal : easeGlow;
    const amount = burst ? BURST_AMOUNT : AMOUNT;

    const first = target.getBoundingClientRect();
    filter.setAttribute("x", String(-first.left - 40));
    filter.setAttribute("y", String(-first.top - 40));
    filter.setAttribute("width", String(vw + 80));
    filter.setAttribute("height", String(vh + 80));

    map.setAttribute("scale", "0");
    target.style.filter = `url(#${filterId})`;

    let raf = 0;
    let stopped = false;

    const stop = () => {
        if (stopped) return;
        stopped = true;

        cancelAnimationFrame(raf);
        target.style.filter = "";
    };

    const start = performance.now();

    const tick = (now: number) => {
        const t = now - start;

        if (t >= duration || document.hidden) {
            stop();
            onDone();
            return;
        }

        const p = Math.max(t, 0) / duration;
        const e = ease(p);

        const rect = target.getBoundingClientRect();
        const cx = vw / 2 - rect.left;

        let cy: number;
        let front: number;

        if (burst) {
            cy = vh / 2 - rect.top;
            front = radii.from + (radii.to - radii.from) * e - REVEAL_BAND;
        } else {
            cy = vh / 2 + size * (1 - e) - rect.top;
            front = GLOW_EDGE * size * (1 + (endScale - 1) * e);
        }

        const radius = Math.max(front, 8) / RING_AT;

        image.setAttribute("x", (cx - radius).toFixed(1));
        image.setAttribute("y", (cy - radius).toFixed(1));
        image.setAttribute("width", (radius * 2).toFixed(1));
        image.setAttribute("height", (radius * 2).toFixed(1));

        const envelope = burst
            ? Math.min(1, p * 8) * (1 - p)
            : Math.min(1, p * 10) * (1 - e);

        map.setAttribute("scale", (amount * envelope).toFixed(2));

        raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return stop;
}

let waveWeights: number[] | null = null;

function getWaveWeights() {
    if (!waveWeights) {
        waveWeights = Array.from({ length: WAVE_STEPS + 1 }, (_, i) => {
            const t = i / WAVE_STEPS;
            return Math.sin(t * Math.PI * 2 * WAVE_CYCLES) * Math.exp(-WAVE_DECAY * t);
        });
    }

    return waveWeights;
}

function playWave({ target, mode, onDone }: RippleOptions) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const mobile = vw < MOBILE_MAX;
    const size = vw * (mobile ? GLOW_SIZE_MOBILE : GLOW_SIZE_DESKTOP);
    const endScale = mobile ? END_SCALE_MOBILE : END_SCALE_DESKTOP;

    const radii = revealRadii();

    const burst = mode === "burst";
    const duration = burst ? REVEAL_MS : GLOW_MS;
    const ease = burst ? easeReveal : easeGlow;
    const push = WAVE_PUSH * (burst ? WAVE_BURST : 1);

    const ringAt = (p: number) => {
        const e = ease(p);

        if (burst) {
            return {
                cx: vw / 2,
                cy: vh / 2,
                front: radii.from + (radii.to - radii.from) * e - REVEAL_BAND,
                fade: Math.min(1, p * 8) * (1 - p),
            };
        }

        return {
            cx: vw / 2,
            cy: vh / 2 + size * (1 - e),
            front: GLOW_EDGE * size * (1 + (endScale - 1) * e),
            fade: Math.min(1, p * 10) * (1 - e),
        };
    };

    const SAMPLES = 90;
    const path = Array.from({ length: SAMPLES + 1 }, (_, i) => ringAt(i / SAMPLES));

    const candidates = Array.from(target.querySelectorAll<HTMLElement>(WAVE_TARGETS))
        .filter((el) => !el.querySelector(WAVE_TARGETS))
        .map((el) => {
            const rect = el.getBoundingClientRect();
            return { el, rect, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        })
        .filter(({ rect }) => rect.width > 0 && rect.bottom > 0 && rect.top < vh && rect.right > 0 && rect.left < vw)
        .sort((a, b) => Math.hypot(a.x - vw / 2, a.y - vh / 2) - Math.hypot(b.x - vw / 2, b.y - vh / 2))
        .slice(0, WAVE_MAX);

    const weights = getWaveWeights();
    const animations: Animation[] = [];
    let lastEnd = 0;

    for (const { el, x, y } of candidates) {

        let hit = -1;
        for (let i = 0; i <= SAMPLES; i += 1) {
            const ring = path[i];
            if (ring.front >= Math.hypot(x - ring.cx, y - ring.cy)) {
                hit = i;
                break;
            }
        }

        if (hit < 0) continue;

        const ring = path[hit];
        const dist = Math.hypot(x - ring.cx, y - ring.cy) || 1;
        const amp = push * Math.max(ring.fade, WAVE_FLOOR);

        const dx = ((x - ring.cx) / dist) * amp;
        const dy = ((y - ring.cy) / dist) * amp;

        const media = el instanceof HTMLImageElement || el instanceof HTMLVideoElement;

        const frames: Keyframe[] = weights.map((w, i) => ({
            offset: i / WAVE_STEPS,
            ...(media ? {} : { translate: `${(dx * w).toFixed(2)}px ${(dy * w).toFixed(2)}px` }),
            scale: (1 + WAVE_SWELL * (media ? Math.max(w, 0) : w)).toFixed(4),
        }));

        const delay = (hit / SAMPLES) * duration;

        animations.push(el.animate(frames, { duration: WAVE_MS, delay, easing: "linear" }));
        lastEnd = Math.max(lastEnd, delay + WAVE_MS);
    }

    let stopped = false;

    const timer = window.setTimeout(() => {
        if (stopped) return;
        stopped = true;
        onDone();
    }, lastEnd + 60);

    return () => {
        if (stopped) return;
        stopped = true;

        window.clearTimeout(timer);
        animations.forEach((animation) => animation.cancel());
    };
}

function pickPlayer() {
    return FORCE_WAVE || isWebKit() ? playWave : playRipple;
}

/* ===== COMPONENT ===== */

export default function PageWarp({ children }: { children: ReactNode }) {
    const { pathname, hash } = useLocation();

    const [prevPath, setPrevPath] = useState(pathname);
    const [runId, setRunId] = useState(0);

    const innerRef = useRef<HTMLDivElement>(null);
    const filterRef = useRef<SVGFilterElement>(null);
    const imageRef = useRef<SVGFEImageElement>(null);
    const mapRef = useRef<SVGFEDisplacementMapElement>(null);

    const filterId = `bend-${useId().replace(/:/g, "")}`;

    if (prevPath !== pathname) {
        setPrevPath(pathname);
        setRunId((n) => n + 1);
    }

    useEffect(() => {
        let stopCurrent = () => {};

        const unsubscribe = subscribeReveal(() => {
            const el = innerRef.current;
            const filter = filterRef.current;
            const image = imageRef.current;
            const map = mapRef.current;

            if (!el || !filter || !image || !map) return;
            if (shouldSkip(el)) return;

            stopCurrent();

            const target = el.querySelector<HTMLElement>("[data-ripple]") ?? el;
            const release = holdTransition();

            let ended = false;
            let stop = () => {};

            const end = () => {
                if (ended) return;
                ended = true;

                stop();
                release();
            };

            stop = pickPlayer()({ target, filter, image, map, filterId, mode: "burst", onDone: end });
            stopCurrent = end;
        });

        return () => {
            unsubscribe();
            stopCurrent();
        };
    }, [filterId]);

    useEffect(() => {
        if (runId === 0) return;

        const hashArrival = Boolean(window.location.hash);
        if (hashArrival && !HASH_RIPPLE) return;

        const el = innerRef.current;
        const filter = filterRef.current;
        const image = imageRef.current;
        const map = mapRef.current;

        if (!el || !filter || !image || !map) {
            if (!hashArrival) announceSettled();
            return;
        }

        if (!hashArrival && shouldSkip(el)) {
            announceSettled();
            return;
        }

        const target = hashArrival
            ? el
            : el.querySelector<HTMLElement>("[data-ripple]") ?? el;

        const release = holdTransition();

        let finished = false;
        let stop = () => {};

        const finish = () => {
            if (finished) return;
            finished = true;

            stop();
            release();
        };

        const begin = () => {
            if (finished) return;

            if (shouldSkip(el)) {
                finish();
                return;
            }

            stop = pickPlayer()({ target, filter, image, map, filterId, mode: "glow", onDone: finish });
        };

        let timer = 0;
        let failsafe = 0;
        let unsubscribe = () => {};

        if (hashArrival) {
            failsafe = window.setTimeout(finish, HASH_FAILSAFE);

            if (isSettled()) {
                begin();
            } else {
                unsubscribe = subscribeSettled(() => {
                    unsubscribe();
                    begin();
                });
            }
        } else {
            timer = window.setTimeout(() => {
                announceSettled();
                begin();
            }, START_DELAY);
        }

        return () => {
            window.clearTimeout(timer);
            window.clearTimeout(failsafe);
            unsubscribe();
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

            <div
                key={runId}
                data-page-root=""
                className={runId === 0 || hash ? undefined : styles.warp}
            >
                <div ref={innerRef}>{children}</div>
            </div>
        </>
    );
}