// src/components/pwa/ServiceWorkerRegister.tsx
// Registers /sw.js in production, captures PWA install prompt, syncs <html lang>,
// and offers a clean non-intrusive refresh banner when an app update is waiting.
"use client";

import { useEffect, useState } from "react";
import { initInstallPromptCapture } from "@/lib/install-prompt";
import { useUiLanguage, type UiLanguage } from "@/lib/language-prefs";

const HTML_LANG_MAP: Record<UiLanguage, string> = {
  en: "en",
  pcm: "en-NG",
  ha: "ha",
  yo: "yo",
  ig: "ig",
};

export function ServiceWorkerRegister() {
  const uiLang = useUiLanguage();
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = HTML_LANG_MAP[uiLang] ?? "en";
    }
  }, [uiLang]);

  useEffect(() => {
    initInstallPromptCapture();

    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => null);
      return;
    }

    let refreshing = false;
    const hadController = Boolean(navigator.serviceWorker.controller);
    const onControllerChange = () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    let cancelled = false;
    let idleId: number | null = null;
    let timerId: number | null = null;

    const registerSw = () => {
      if (cancelled) return;
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (cancelled) return;
          if (reg.waiting) {
            setWaitingWorker(reg.waiting);
          }
          reg.addEventListener("updatefound", () => {
            const next = reg.installing;
            if (!next) return;
            next.addEventListener("statechange", () => {
              if (next.state === "installed" && navigator.serviceWorker.controller) {
                setWaitingWorker(next);
              }
            });
          });
        })
        .catch(() => null);
    };

    const scheduleRegistration = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(registerSw, { timeout: 3000 });
      } else {
        timerId = window.setTimeout(registerSw, 2200);
      }
    };

    if (document.readyState === "complete") {
      scheduleRegistration();
    } else {
      window.addEventListener("load", scheduleRegistration, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", scheduleRegistration);
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  if (!waitingWorker) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="sw-update-banner"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 rounded-2xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2.5 flex items-center gap-3"
    >
      <span className="font-mono text-xs font-bold">New SabiMaths update ready</span>
      <button
        type="button"
        onClick={() => waitingWorker.postMessage({ type: "SKIP_WAITING" })}
        className="min-h-[40px] rounded-xl border-2 border-ink bg-ink text-danfo px-3 py-1 font-mono text-xs font-bold uppercase cursor-pointer"
      >
        Refresh
      </button>
    </div>
  );
}
