import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import App from "./App.tsx";
import { HelmetProvider } from "react-helmet-async";
import ErrorBoundary from "@/pages/ErrorBoundary";

import { registerSW } from "virtual:pwa-register";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";


let refreshing = false;
const firstLoad = !navigator.serviceWorker?.controller;

const updateSW = registerSW({
    onNeedRefresh() {
        updateSW(true);
    },
    onRegisteredSW() {
        navigator.serviceWorker?.addEventListener("controllerchange", () => {
            if (firstLoad || refreshing) return;
            refreshing = true;
            window.location.reload();
        });
    },
    onOfflineReady() {
        console.log("App is ready for offline use.");
    }
});

if ("scrollRestoration" in history) history.scrollRestoration = "manual";

createRoot(document.getElementById("root")).render(
    <HelmetProvider>
        <StrictMode>
            <ErrorBoundary>
                    <SpeedInsights />
                    <Analytics />
                    <App />
            </ErrorBoundary>
        </StrictMode>
    </HelmetProvider>
);
