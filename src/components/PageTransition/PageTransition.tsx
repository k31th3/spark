import { useState } from "react";
import { useLocation } from "react-router-dom";

import styles from "./PageTransition.module.css";

function Overlay() {
    const [done, setDone] = useState(false);
    if (done) return null;

    return (
        <div className={styles.overlay} aria-hidden="true">
            <div className={styles.circle} onAnimationEnd={() => setDone(true)} />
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

    if (runId === 0) return null;

    return <Overlay key={runId} />;
}