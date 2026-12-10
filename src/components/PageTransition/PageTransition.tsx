import { useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import {
    isSettled,
    resetSettled,
    setTransitionRunning,
    subscribeSettled,
} from "./transitionState";
import styles from "./PageTransition.module.css";

const FAILSAFE_MS = 4000;

function Overlay() {
    const [done, setDone] = useState(false);
    const [go, setGo] = useState(false);

    const finish = () => {
        setDone(true);
        setTransitionRunning(false);
    };

    useEffect(() => {
        const timer = window.setTimeout(finish, FAILSAFE_MS);

        const unsubscribe = subscribeSettled(() => {
            if (isSettled()) setGo(true);
        });
        if (isSettled()) setGo(true);

        return () => {
            window.clearTimeout(timer);
            unsubscribe();
        };
    }, []);

    if (done || !go) return null;

    return (
        <div className={styles.overlay} aria-hidden="true">
            <div className={styles.circle} onAnimationEnd={finish} />
        </div>
    );
}

export default function PageTransition() {
    const { pathname } = useLocation();

    const [prevPath, setPrevPath] = useState(pathname);
    const [runId, setRunId] = useState(0);

    if (prevPath !== pathname) {
        setPrevPath(pathname);
        setRunId((n) => n + 1);
    }

    useLayoutEffect(() => {
        if (runId > 0) {
            resetSettled();
            setTransitionRunning(true);
        }
    }, [runId]);

    useEffect(() => () => setTransitionRunning(false), []);

    if (runId === 0) return null;

    return <Overlay key={runId} />;
}