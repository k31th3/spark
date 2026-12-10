import { useSyncExternalStore } from "react";

let glowRunning = false;
let holds = 0;
let settled = false;

const listeners = new Set<() => void>();
const settledListeners = new Set<() => void>();

export const isTransitionRunning = () => glowRunning || holds > 0;

function notify(before: boolean) {
    if (before !== isTransitionRunning()) listeners.forEach((listener) => listener());
}

export function setTransitionRunning(value: boolean) {
    if (glowRunning === value) return;

    const before = isTransitionRunning();
    glowRunning = value;
    notify(before);
}

export function holdTransition() {
    const before = isTransitionRunning();
    holds += 1;
    notify(before);

    let released = false;

    return () => {
        if (released) return;
        released = true;

        const was = isTransitionRunning();
        holds -= 1;
        notify(was);
    };
}

export function subscribeTransition(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function useTransitionRunning() {
    return useSyncExternalStore(subscribeTransition, isTransitionRunning, () => false);
}

export const isSettled = () => settled;

export function resetSettled() {
    settled = false;
}

export function announceSettled() {
    if (settled) return;
    settled = true;
    settledListeners.forEach((listener) => listener());
}

export function subscribeSettled(listener: () => void) {
    settledListeners.add(listener);
    return () => {
        settledListeners.delete(listener);
    };
}