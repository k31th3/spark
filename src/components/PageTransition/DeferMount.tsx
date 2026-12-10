import { useEffect, useState, type ReactNode } from "react";

import {
    isTransitionRunning,
    subscribeTransition,
} from "@/components/PageTransition/transitionState";

interface Props {
    children: ReactNode;
    fallback?: ReactNode;  
    extraDelay?: number;
}


export default function DeferMount({ children, fallback = null, extraDelay = 0 }: Props) {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let timer = 0;
        let idle = 0;
        let unsubscribe = () => {};

        const mount = () => {
            timer = window.setTimeout(() => {
                if ("requestIdleCallback" in window) {
                    idle = window.requestIdleCallback(() => setReady(true), { timeout: 800 });
                } else {
                    setReady(true);
                }
            }, extraDelay);
        };

        if (isTransitionRunning()) {
            unsubscribe = subscribeTransition(() => {
                if (isTransitionRunning()) return;
                unsubscribe();
                mount();
            });
        } else {
            mount();
        }

        return () => {
            unsubscribe();
            window.clearTimeout(timer);
            if (idle) window.cancelIdleCallback(idle);
        };
    }, [extraDelay]);

    return <>{ready ? children : fallback}</>;
}