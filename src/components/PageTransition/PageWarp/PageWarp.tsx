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

/* ===== TIMING ===== */

const START_DELAY = 100;
const HASH_RIPPLE = true;
const HASH_FAILSAFE = 3500;

/* ===== RING SHAPE ===== */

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

/* ===== SAFARI WARP ===== */

const FORCE_WAVE = false;
const WAVE_STRENGTH = 1;
const CHAR_BUDGET = 900;
const BOX_TAGS = "img, picture, video, canvas, svg, button, input, textarea, select, hr";
const SKIP_TAGS = "script, style, noscript, [data-no-ripple], [contenteditable], [aria-live]";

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

const easeGlow = cubicBezier(0, 0, 0.58, 1);

const easeReveal = cubicBezier(0.25, 0.46, 0.45, 0.94);

/* ===== ENVIRONMENT CHECKS ===== */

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

function ringProfile(u: number) {
    return (u * Math.exp(-u * u)) / 0.4289;
}

function createRing(mode: "glow" | "burst") {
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

    const at = (t: number) => {
        const p = Math.min(Math.max(t, 0) / duration, 1);
        const e = ease(p);

        const cy = burst ? vh / 2 : vh / 2 + size * (1 - e);
        const front = burst
            ? radii.from + (radii.to - radii.from) * e - REVEAL_BAND
            : GLOW_EDGE * size * (1 + (endScale - 1) * e);
        const envelope = burst
            ? Math.min(1, p * 8) * (1 - p)
            : Math.min(1, p * 10) * (1 - e);

        return {
            cx: vw / 2,
            cy,
            radius: Math.max(front, 8) / RING_AT,
            scale: amount * envelope,
        };
    };

    return { duration, at };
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

            const f = r <= 1 ? ringProfile((r - RING_AT) / RING_WIDTH) * OUTWARD : 0;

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

    const ring = createRing(mode);

    const first = target.getBoundingClientRect();
    filter.setAttribute("x", String(-first.left - 40));
    filter.setAttribute("y", String(-first.top - 40));
    filter.setAttribute("width", String(window.innerWidth + 80));
    filter.setAttribute("height", String(window.innerHeight + 80));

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

        if (t >= ring.duration || document.hidden) {
            stop();
            onDone();
            return;
        }

        const { cx, cy, radius, scale } = ring.at(t);
        const rect = target.getBoundingClientRect();

        image.setAttribute("x", (cx - rect.left - radius).toFixed(1));
        image.setAttribute("y", (cy - rect.top - radius).toFixed(1));
        image.setAttribute("width", (radius * 2).toFixed(1));
        image.setAttribute("height", (radius * 2).toFixed(1));
        map.setAttribute("scale", scale.toFixed(2));

        raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return stop;
}

type Piece = {
    el: HTMLElement | SVGElement;
    x: number;
    y: number;
    moved: boolean;
    move: (dx: number, dy: number) => void;
    reset: () => void;
};

function inViewport(rect: DOMRect) {
    return (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight &&
        rect.right > 0 &&
        rect.left < window.innerWidth
    );
}

function movesAsBox(el: Element, style: CSSStyleDeclaration) {
    if (el.matches(BOX_TAGS)) return true;

    const clip =
        style.getPropertyValue("-webkit-background-clip") || style.getPropertyValue("background-clip");
    if (clip === "text") return true;

    const decorated =
        style.backgroundColor !== "rgba(0, 0, 0, 0)" ||
        style.backgroundImage !== "none" ||
        parseFloat(style.borderTopWidth) > 0;
    if (!decorated) return false;

    const rect = el.getBoundingClientRect();
    return rect.width < window.innerWidth * 0.4 && rect.height < window.innerHeight * 0.25;
}

function collect(root: Element, boxes: Element[], texts: Text[]) {
    const range = document.createRange();

    for (const node of Array.from(root.childNodes)) {
        if (node instanceof Text) {
            if (!node.data.trim()) continue;

            range.selectNodeContents(node);
            if (inViewport(range.getBoundingClientRect())) texts.push(node);
        } else if (node instanceof HTMLElement || node instanceof SVGElement) {
            if (node.matches(SKIP_TAGS)) continue;

            const style = getComputedStyle(node);
            if (style.display === "none" || style.visibility === "hidden") continue;

            if (movesAsBox(node, style)) {
                if (inViewport(node.getBoundingClientRect())) boxes.push(node);
            } else {
                collect(node, boxes, texts);
            }
        }
    }
}

function splitText(node: Text, budget: { left: number }, letters: HTMLElement[]) {
    const wrapper = document.createElement("warp-text");

    for (const token of node.data.split(/(\s+)/)) {
        if (!token) continue;

        if (!token.trim()) {
            wrapper.append(token);
            continue;
        }

        const parts = budget.left > 0 ? Array.from(token) : [token];
        budget.left -= parts.length;

        for (const part of parts) {
            const letter = document.createElement("warp-char");
            letter.textContent = part;
            wrapper.append(letter);
            letters.push(letter);
        }
    }

    node.replaceWith(wrapper);

    return () => {
        if (wrapper.isConnected) wrapper.replaceWith(node);
    };
}

function splitTranslate(value: string) {
    if (value === "none") return ["0px", "0px"];

    const parts: string[] = [""];
    let depth = 0;

    for (const char of value) {
        if (char === "(") depth += 1;
        if (char === ")") depth -= 1;

        if (char === " " && depth === 0) parts.push("");
        else parts[parts.length - 1] += char;
    }

    return [parts[0], parts[1] ?? "0px"];
}

function createPiece(el: HTMLElement | SVGElement): Piece {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);

    const inline = style.display === "inline" && !el.matches(BOX_TAGS);
    const props = inline ? ["position", "left", "top"] : ["translate", "transition"];
    const saved = props.map((prop) => [prop, el.style.getPropertyValue(prop)]);

    const [baseX, baseY] = splitTranslate(style.getPropertyValue("translate") || "none");

    if (inline) el.style.position = "relative";
    else el.style.transition = "none";

    return {
        el,
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        moved: false,
        move: (dx, dy) => {
            if (inline) {
                el.style.left = `${dx.toFixed(2)}px`;
                el.style.top = `${dy.toFixed(2)}px`;
            } else {
                el.style.setProperty(
                    "translate",
                    `calc(${baseX} + ${dx.toFixed(2)}px) calc(${baseY} + ${dy.toFixed(2)}px)`,
                );
            }
        },
        reset: () => {
            for (const [prop, value] of saved) {
                if (value) el.style.setProperty(prop, value);
                else el.style.removeProperty(prop);
            }
        },
    };
}

function playWave({ target, mode, onDone }: RippleOptions) {
    const ring = createRing(mode);

    const boxes: Element[] = [];
    const texts: Text[] = [];
    collect(target, boxes, texts);

    const budget = { left: CHAR_BUDGET };
    const letters: HTMLElement[] = [];
    const restores = texts.map((node) => splitText(node, budget, letters));

    const first = target.getBoundingClientRect();
    const pieces = [...(boxes as (HTMLElement | SVGElement)[]), ...letters].map(createPiece);

    let raf = 0;
    let stopped = false;

    const stop = () => {
        if (stopped) return;
        stopped = true;

        cancelAnimationFrame(raf);

        for (const piece of pieces) {
            piece.reset();
            if (piece.el.style.length === 0) piece.el.removeAttribute("style");
        }
        restores.forEach((restore) => restore());
    };

    const start = performance.now();

    const tick = (now: number) => {
        const t = now - start;

        if (t >= ring.duration || document.hidden) {
            stop();
            onDone();
            return;
        }

        const { cx, cy, radius, scale } = ring.at(t);

        const rect = target.getBoundingClientRect();
        const shiftX = rect.left - first.left;
        const shiftY = rect.top - first.top;

        for (const piece of pieces) {
            const vx = piece.x + shiftX - cx;
            const vy = piece.y + shiftY - cy;
            const dist = Math.hypot(vx, vy) || 1;
            const r = dist / radius;

            const push =
                r <= 1
                    ? -OUTWARD * 0.5 * scale * WAVE_STRENGTH * ringProfile((r - RING_AT) / RING_WIDTH)
                    : 0;

            if (Math.abs(push) > 0.15) {
                piece.move((vx / dist) * push, (vy / dist) * push);
                piece.moved = true;
            } else if (piece.moved) {
                piece.move(0, 0);
                piece.moved = false;
            }
        }

        raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return stop;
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

    /* ===== REVEAL BURST ===== */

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

    /* ===== ROUTE ARRIVAL GLOW ===== */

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

    /* ===== RENDER ===== */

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