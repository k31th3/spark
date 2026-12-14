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

const SPIN_MS = 1600;
const MIN_MS = 800; 
const LOGO_WAIT = 700;
const MAX_WAIT = 3000;


const LANDING_PATHS = ["/", "/home", "/lets-start-here"];

type Phase = "enter" | "reveal" | "done";

function shouldShow() {
    if (typeof window === "undefined") return false;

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
        let raf = 0;

        const ready = () =>
            document.readyState === "complete" &&
            (!document.fonts || document.fonts.status === "loaded") &&
            !!document.querySelector("h1");

        const tick = (now: number) => {
            const elapsed = now - began;

            if (elapsed >= MIN_MS && (ready() || elapsed >= MAX_WAIT)) {
                setRadii(revealRadii());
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