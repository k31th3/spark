import { useEffect } from "react";

/* leaf-level content only; nav and footer are outside <main>, so they're untouched */
const TAGS = ["h1", "h2", "h3", "p", "img", "button", "a", "li", "svg"];

const SELECTOR = TAGS.map((tag) => `main ${tag}`).join(", "); // everything inside <main>
const INNER = TAGS.join(", ");                                // used to detect wrappers

const START = 150;      // ms before the wave begins (lets Reveal fade things in first)
const SPEED = 450;      // ms for the wave to reach the farthest corner
const DURATION = 800;   // ms each element takes to swing and settle
const PUSH = 22;        // px, maximum outward displacement
const SWELL = 0.05;     // maximum extra scale

export function useRippleWave(runId: number) {
    useEffect(() => {
        if (runId === 0) return; // not on first load

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        // wait one frame so the new page has laid out
        const frame = requestAnimationFrame(() => {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const ox = vw / 2;
            const oy = vh / 2;
            const maxDist = Math.hypot(ox, oy);

            const targets = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));

            for (const el of targets) {
                // skip wrappers that contain other targets, so nothing moves twice
                if (el.querySelector(INNER)) continue;

                const rect = el.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > vh || rect.width === 0) continue;

                const dx = rect.left + rect.width / 2 - ox;
                const dy = rect.top + rect.height / 2 - oy;
                const dist = Math.hypot(dx, dy) || 1;
                const falloff = 1 - Math.min(dist / maxDist, 1) * 0.4;

                const x = (dx / dist) * PUSH * falloff;
                const y = (dy / dist) * PUSH * falloff;

                el.animate(
                    [
                        { translate: "0 0", scale: "1" },
                        { translate: `${x}px ${y}px`, scale: String(1 + SWELL * falloff), offset: 0.3 },
                        { translate: `${-x * 0.35}px ${-y * 0.35}px`, scale: "1", offset: 0.6 },
                        { translate: "0 0", scale: "1" },
                    ],
                    {
                        duration: DURATION,
                        delay: START + (dist / maxDist) * SPEED,
                        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                    }
                );
            }
        });

        return () => cancelAnimationFrame(frame);
    }, [runId]);
}