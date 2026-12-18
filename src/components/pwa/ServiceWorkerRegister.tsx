// src/components/pwa/ServiceWorkerRegister.tsx
// Registers /sw.js in production, captures PWA install prompt, syncs <html lang>,
// and offers a clean non-intrusive refresh banner when an app update is waiting.
"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { readLightDownloadsActive, useLightDownloadsActive } from "@/lib/data-saver";
import { flushFeedbackQueue } from "@/lib/feedback";
import { initInstallPromptCapture } from "@/lib/install-prompt";
import { touchReminderToday } from "@/lib/reminders";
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
  const refreshAsked = useRef(false);
  const pathname = usePathname();
  const lightDownloads = useLightDownloadsActive();

  useEffect(() => {
    // Tell the service worker which page is open so it saves it, with the code
    // files it needs, for offline use. Pages opened by tapping links inside the
    // app never reach the service worker as a page load, so this is how they
    // get saved. With Data Saver on or a slow network, code the page loads
    // later (diagrams, other classes' questions) is only saved once it is
    // actually used, so background saving never competes with the learner.
    if (process.env.NODE_ENV !== "production") return;
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !pathname) return;
    let cancelled = false;
    navigator.serviceWorker.ready
      .then((reg) => {
        if (!cancelled) reg.active?.postMessage({ type: "PAGE_VISITED", path: pathname, withLazy: !lightDownloads });
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [pathname, lightDownloads]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = HTML_LANG_MAP[uiLang] ?? "en";
    }
  }, [uiLang]);

  useEffect(() => {
    // Send any feedback written while offline, now and whenever data returns.
    const flush = () => {
      void flushFeedbackQueue();
    };
    flush();
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, []);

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
      // A new service worker took over: tell it about this page so it saves it.
      navigator.serviceWorker.controller?.postMessage({
        type: "PAGE_VISITED",
        path: window.location.pathname,
        withLazy: !readLightDownloadsActive(),
      });
      // Only reload when the learner tapped Refresh. A silent background update
      // must never reload the page mid-question or mid-exam.
      if (!hadController || refreshing || !refreshAsked.current) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    let cancelled = false;

    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        if (cancelled) return;
        void touchReminderToday();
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

    return () => {
      cancelled = true;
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
        onClick={() => {
          refreshAsked.current = true;
          waitingWorker.postMessage({ type: "SKIP_WAITING" });
        }}
        className="min-h-[40px] rounded-xl border-2 border-ink bg-ink text-danfo px-3 py-1 font-mono text-xs font-bold uppercase cursor-pointer"
      >
        Refresh
      </button>
    </div>
  );
}
