import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollReset() {
    const { pathname, hash } = useLocation();
    const prevPath = useRef(pathname);

    useLayoutEffect(() => {
        if (prevPath.current === pathname) return;
        prevPath.current = pathname;

        if (hash) return;

        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }, [pathname, hash]);

    return null;
}