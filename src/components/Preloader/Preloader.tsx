import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { LogoTransparent } from "@/assets";
import { announceReveal, holdTransition } from "@/components/PageTransition/transitionState";
import { cn } from "@/lib/utils";

import styles from "./Preloader.module.css";

/* ===== TIMING ===== */

const SPIN_MS = 1600; // keep in sync with index.html
const SLOW_MS = 2000; // rings only pulse if loading takes longer than this (also in index.html)
const MIN_MS = 800;
const GLOW_MS = 1100; // same as PageTransition
const BURST_REACH = 1.7; // x distance to the corner; same as PageWarp.tsx
const LOGO_WAIT = 700;
const SETTLE_MS = 250; // content must stay ready this long (lets late images mount)
const FAILSAFE_MS = 4000; // upper limit on the wait, so one stuck file can't hold the page

const NO_H1_WAIT = 5000; // for any page that has no <h1>

type Phase = "enter" | "reveal" | "done";

/* ===== CHECKS ===== */

function shouldShow() {
    if (typeof window === "undefined") return false;

    if (navigator.webdriver) return false;

    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isOnScreen(el: Element) {
    if (el.getClientRects().length === 0) return false; // display: none

    const rect = el.getBoundingClientRect();

    return (
        rect.top < window.innerHeight &&
        rect.bottom >= 0 &&
        rect.left < window.innerWidth &&
        rect.right >= 0
    );
}

function contentReady(elapsed: number) {
    // no document.readyState === "complete": Safari holds it back for off-screen files
    if (document.fonts && document.fonts.status !== "loaded") return false;
    if (!document.querySelector("h1") && elapsed < NO_H1_WAIT) return false;

    // only images visible right now; videos are never waited for (Safari defers their data)
    return Array.from(document.images).every((img) => img.complete || !isOnScreen(img));
}

// How long the static loader in index.html has been running, so we can carry on from there.
function readBootLoader() {
    const spin = document.querySelector("#boot-loader .boot-spin");
    const elapsed = Number(spin?.getAnimations?.()[0]?.currentTime ?? 0);

    // reuse the logo already inside index.html, so there is no second download
    const src = document.querySelector<HTMLImageElement>("#boot-loader img")?.src;

    return { elapsed, src: src?.startsWith("data:") ? src : LogoTransparent };
}

/* ===== COMPONENT ===== */

export default function Preloader() {
    const [phase, setPhase] = useState<Phase>(() => (shouldShow() ? "enter" : "done"));
    const [boot] = useState(readBootLoader);
    const [reach, setReach] = useState(0);
    const [logoReady, setLogoReady] = useState(boot.elapsed > 0);

    const imgRef = useRef<HTMLImageElement>(null);

    const active = phase !== "done";

    useLayoutEffect(() => {
        document.documentElement.classList.remove("preloading");
    }, []);

    useEffect(() => {
        if (!active) return;

        const release = holdTransition();

        const html = document.documentElement;
        const previous = html.style.overflow;
        html.style.overflow = "hidden";

        return () => {
            release();
            html.style.overflow = previous;
        };
    }, [active]);

    useEffect(() => {
        if (phase !== "enter") return;

        let cancelled = false;
        const go = () => {
            if (!cancelled) setLogoReady(true);
        };

        const img = imgRef.current;

        if (!img) {
            go();
            return () => {
                cancelled = true;
            };
        }

        if (img.complete && img.naturalWidth > 0) {
            go();
        } else {
            img.decode().then(go).catch(go);
        }

        const timer = window.setTimeout(go, LOGO_WAIT);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [phase]);

    useEffect(() => {
        if (phase !== "enter" || !logoReady) return;

        const began = performance.now();
        let readySince: number | null = null;
        let raf = 0;

        const tick = (now: number) => {
            const elapsed = now - began;

            if (contentReady(elapsed)) readySince ??= now;
            else readySince = null;

            const settled = readySince !== null && now - readySince >= SETTLE_MS;

            if (elapsed >= MIN_MS && (settled || elapsed >= FAILSAFE_MS)) {
                setReach(Math.hypot(window.innerWidth / 2, window.innerHeight / 2) * BURST_REACH);
                announceReveal(); 
                setPhase("reveal");
                return;
            }

            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(raf);
    }, [phase, logoReady]);

    useEffect(() => {
        if (phase !== "reveal") return;

        const timer = window.setTimeout(() => setPhase("done"), GLOW_MS + 500);

        return () => window.clearTimeout(timer);
    }, [phase]);

    if (phase === "done") return null;

    const vars = {
        "--reveal-to": `${reach}px`,
        "--spin-ms": `${SPIN_MS}ms`,
        "--spin-delay": `${-(boot.elapsed % SPIN_MS)}ms`,
        "--slide-delay": `${-boot.elapsed}ms`,
        "--ring-delay": `${SLOW_MS - boot.elapsed}ms`,
    } as CSSProperties;

    return (
        <div
            role="status"
            data-preloader=""
            className={cn(styles.cover, phase === "reveal" && styles.reveal)}
            style={vars}
            onAnimationEnd={(event) => {
                if (event.target === event.currentTarget) setPhase("done");
            }}
        >
            <span className="sr-only">Loading</span>

            {/* ===== PULSING RING (only seen when loading is slow) ===== */}

            {phase === "enter" && (
                <div aria-hidden="true" className={styles.rings}>
                    <div className={styles.circle} />
                </div>
            )}

            {/* ===== LOGO ===== */}

            <div
                className={cn(
                    styles.logo,
                    logoReady && styles.logoIn,
                    phase === "reveal" && styles.logoOut
                )}
            >
                <div className={cn(styles.spin, logoReady && styles.spinning)}>
                    <img
                        ref={imgRef}
                        src={boot.src}
                        alt=""
                        aria-hidden="true"
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        draggable={false}
                        className={styles.logoImg}
                    />
                </div>
            </div>
        </div>
    );
}