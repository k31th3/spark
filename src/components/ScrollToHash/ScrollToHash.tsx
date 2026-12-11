import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

import { announceSettled } from "@/components/PageTransition/transitionState";
import { getLenis } from "@/lib/lenisRef";

const OFFSET = 0;
const MAX_WAIT = 3000;
const SETTLE = 1200;
const REVEAL_AFTER = 120;

function scrollTo(el: HTMLElement, immediate: boolean) {
    const lenis = getLenis();

    if (lenis) {
        lenis.scrollTo(el, { offset: -OFFSET, immediate, force: true });
        return;
    }

    const top = el.getBoundingClientRect().top + window.scrollY - OFFSET;
    window.scrollTo({ top, left: 0, behavior: (immediate ? "instant" : "smooth") as ScrollBehavior });
}

const INTERRUPTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

export default function ScrollToHash() {
    const { pathname, hash, key } = useLocation();
    const prevPath = useRef(pathname);

    useLayoutEffect(() => {
        const pathChanged = prevPath.current !== pathname;
        prevPath.current = pathname;

        if (!hash) {
            if (pathChanged) {
                window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
            }
            return;
        }

        const id = decodeURIComponent(hash.slice(1));

        const arriving = pathChanged || key === "default";
        const immediate = arriving;

        const root = document.documentElement;
        let released = false;

        if (arriving) root.setAttribute("data-anchoring", "");

        const release = () => {
            if (released) return;
            released = true;

            root.removeAttribute("data-anchoring");
            if (arriving) announceSettled();
        };

        const began = performance.now();
        let raf = 0;
        let settleFrom = 0;
        let interrupted = false;

        const interrupt = () => {
            interrupted = true;
            release();
        };
        INTERRUPTS.forEach((type) => window.addEventListener(type, interrupt, { passive: true }));

        const tick = (now: number) => {
            if (interrupted) return;

            const el = document.getElementById(id);

            if (!el) {
                if (now - began < MAX_WAIT) {
                    raf = requestAnimationFrame(tick);
                } else {
                    release();
                }
                return;
            }

            if (!settleFrom) {
                settleFrom = now;
                scrollTo(el, immediate);

                if (!immediate) return;
            } else if (Math.abs(el.getBoundingClientRect().top - OFFSET) > 3) {
                scrollTo(el, true);
            }

            if (arriving && now - settleFrom >= REVEAL_AFTER) release();

            if (now - settleFrom < SETTLE) {
                raf = requestAnimationFrame(tick);
            } else {
                release();
            }
        };

        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            INTERRUPTS.forEach((type) => window.removeEventListener(type, interrupt));
            release();
        };
    }, [pathname, hash, key]);

    return null;
}