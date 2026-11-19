// src/lib/install-prompt.ts
// Captures the browser's `beforeinstallprompt` event so SabiMaths can offer a
// one-tap "Install app" button (Android Chrome / Edge / desktop Chromium).
"use client";

import { useSyncExternalStore } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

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

  if (window.matchMedia?.("(display-mode: standalone)").matches) {
    installed = true;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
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
  if (!deferred) return false;
  const evt = deferred;
  deferred = null;
  emit();
  await evt.prompt();
  const choice = await evt.userChoice;
  return choice.outcome === "accepted";
}
