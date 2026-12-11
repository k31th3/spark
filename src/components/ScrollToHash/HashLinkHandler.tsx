import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function HashLinkHandler() {
    const navigate = useNavigate();

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (
                e.defaultPrevented ||
                e.button !== 0 ||
                e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
            ) return;

            const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
            if (!link) return;
            if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;

            const raw = link.getAttribute("href") ?? "";
            if (!raw.startsWith("#") && !raw.startsWith("/#")) return;

            const hash = raw.slice(raw.indexOf("#"));
            if (hash.length < 2) return;

            const onThisPage = raw.startsWith("#") && !!document.getElementById(hash.slice(1));

            e.preventDefault();
            navigate({ pathname: onThisPage ? window.location.pathname : "/", hash });
        };

        document.addEventListener("click", onClick);
        return () => document.removeEventListener("click", onClick);
    }, [navigate]);

    return null;
}