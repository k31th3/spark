import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { LogoTransparent } from "@/assets";
import {
    REVEAL_MS,
    announceReveal,
    holdTransition,
    revealRadii,
} from "@/components/PageTransition/transitionState";
import { cn } from "@/lib/utils";

import styles from "./Preloader.module.css";

/* ===== TIMING ===== */

const SPIN_MS = 1600;           // one full rotation, constant speed (1200 or higher keeps it subtle)
const MIN_MS = 800;             // the logo is on screen at least this long before the ring can open
const LOGO_WAIT = 700;          // ms: start anyway if the logo image is slow
const MAX_WAIT = 3000;          // ms: reveal anyway if the page never reports ready

/* ===== WHERE IT PLAYS =====
   Every full page load (open or refresh) on these paths, and nowhere else.
   Keep this in sync with the inline script in index.html. */

const LANDING_PATHS = ["/", "/home", "/lets-start-here"];

type Phase = "enter" | "reveal" | "done";

function shouldShow() {
    if (typeof window === "undefined") return false;

    // prerender script and other automated browsers: keep the static HTML clean
    if (navigator.webdriver) return false;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

    const path = window.location.pathname.replace(/\/+$/, "") || "/";

    return LANDING_PATHS.includes(path);
}

export default function Preloader() {
    const [phase, setPhase] = useState<Phase>(() => (shouldShow() ? "enter" : "done"));
    const [radii, setRadii] = useState(() => revealRadii());
    const [logoReady, setLogoReady] = useState(false);

    const imgRef = useRef<HTMLImageElement>(null);

    const active = phase !== "done";

    /* hand over from the plain HTML cover: React's cover is in this same commit, so no flash */
    useLayoutEffect(() => {
        document.documentElement.classList.remove("preloading");
    }, []);

    /* keep video/shader paused and the page from scrolling while the cover is up */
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

    /* the slide and spin only start once the logo image is decoded */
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

    /* enter -> reveal, once the logo has been up a moment AND the page is ready.
       The spin keeps going the whole time. */
    useEffect(() => {
        if (phase !== "enter" || !logoReady) return;

        const began = performance.now();
        let raf = 0;

        const ready = () =>
            document.readyState === "complete" &&
            (!document.fonts || document.fonts.status === "loaded") &&
            !!document.querySelector("h1");

        const tick = (now: number) => {
            const elapsed = now - began;

            if (elapsed >= MIN_MS && (ready() || elapsed >= MAX_WAIT)) {
                setRadii(revealRadii());
                announceReveal();   // the page ripple starts in this same frame
                setPhase("reveal");
                return;
            }

            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(raf);
    }, [phase, logoReady]);

    /* failsafe: never leave the cover up if animationend doesn't fire */
    useEffect(() => {
        if (phase !== "reveal") return;

        const timer = window.setTimeout(() => setPhase("done"), REVEAL_MS + 600);

        return () => window.clearTimeout(timer);
    }, [phase]);

    if (phase === "done") return null;

    const vars = {
        "--reveal-ms": `${REVEAL_MS}ms`,
        "--reveal-from": `${radii.from}px`,
        "--reveal-to": `${radii.to}px`,
        "--spin-ms": `${SPIN_MS}ms`,
    } as CSSProperties;

    return (
        <div
            role="status"
            data-preloader=""
            className={cn(styles.cover, phase === "reveal" && styles.reveal)}
            style={vars}
            onAnimationEnd={(event) => {
                if (event.target !== event.currentTarget) return;
                setPhase("done");
            }}
        >
            <span className="sr-only">Loading</span>

            {/* outer layer: slides in, then shrinks away */}
            <div
                className={cn(
                    styles.logo,
                    logoReady && styles.logoIn,
                    phase === "reveal" && styles.logoOut
                )}
            >
                {/* inner layer: spins the whole time */}
                <div className={cn(styles.spin, logoReady && styles.spinning)}>
                    <img
                        ref={imgRef}
                        src={LogoTransparent}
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