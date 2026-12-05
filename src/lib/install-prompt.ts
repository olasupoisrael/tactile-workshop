// src/lib/install-prompt.ts
// Captures the browser's `beforeinstallprompt` event (including any early event
// queued before React hydration) so SabiMaths can offer a reliable "Install app"
// control on Android Chrome, Edge, Samsung Internet, and desktop Chromium.
"use client";

import { useSyncExternalStore } from "react";

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    __sabiDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
    __sabiAppInstalled?: boolean;
  }
}

export type InstallState = "unavailable" | "available" | "installed";

const CHANGE_EVENT = "cast:install-change";
let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
let initialized = false;

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function initInstallPromptCapture(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  if (
    window.__sabiAppInstalled ||
    window.matchMedia?.("(display-mode: standalone)").matches
  ) {
    installed = true;
  }

  if (window.__sabiDeferredInstallPrompt && !installed) {
    deferred = window.__sabiDeferredInstallPrompt;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    const promptEvt = event as BeforeInstallPromptEvent;
    deferred = promptEvt;
    window.__sabiDeferredInstallPrompt = promptEvt;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    window.__sabiAppInstalled = true;
    window.__sabiDeferredInstallPrompt = null;
    emit();
  });
}

function getSnapshot(): InstallState {
  if (installed) return "installed";
  return deferred ? "available" : "unavailable";
}

function getServerSnapshot(): InstallState {
  return "unavailable";
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHANGE_EVENT, cb);
  return () => window.removeEventListener(CHANGE_EVENT, cb);
}

export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export async function promptInstall(): Promise<boolean> {
  const evt =
    deferred ??
    (typeof window !== "undefined" ? (window.__sabiDeferredInstallPrompt ?? null) : null);
  if (!evt) return false;
  deferred = null;
  if (typeof window !== "undefined") {
    window.__sabiDeferredInstallPrompt = null;
  }
  emit();
  await evt.prompt();
  const choice = await evt.userChoice;
  return choice.outcome === "accepted";
}

/** Plain manual install guidance when browser prompt isn't available yet (in-app WebView, iOS Safari, etc.). */
export function getManualInstallHint(ua: string): string {
  if (/FBAN|FBAV|Instagram|WhatsApp|Line|MicroMessenger|\bwv\b/i.test(ua)) {
    return "You are inside an app browser. Tap ⋮ (or Share) and choose Open in Chrome, then tap ⋮ → Add to Home screen → Install.";
  }
  if (/iPhone|iPad|iPod/i.test(ua)) {
    return "In Safari, tap the Share button at the bottom and choose Add to Home Screen.";
  }
  return "In Chrome or Samsung Internet, tap the ⋮ menu and choose Add to Home screen → Install app.";
}
