// src/lib/motion-prefs.ts
// Device-local motion setting ("on" | "reduced") so Cast spring animations stay
// visible even when an OS reduced-motion flag defaults on, while keeping a
// single accessible toggle across every page.
"use client";

import { useSyncExternalStore } from "react";
import { useDataSaverActive } from "./data-saver";

export const MOTION_STORAGE_KEY = "cast.motion.v0";
export type MotionPreference = "on" | "reduced";

const MOTION_CHANGE_EVENT = "cast:motion-change";

let cachedRaw: string | null | undefined;
let cachedPref: MotionPreference = "on";

export function parseMotionPreference(raw: string | null): MotionPreference {
  return raw === "reduced" ? "reduced" : "on";
}

function readSnapshot(): MotionPreference {
  if (typeof window === "undefined") return "on";
  try {
    const raw = window.localStorage.getItem(MOTION_STORAGE_KEY);
    if (raw === cachedRaw) return cachedPref;
    cachedRaw = raw;
    cachedPref = parseMotionPreference(raw);
    return cachedPref;
  } catch {
    return cachedPref;
  }
}

function getServerSnapshot(): MotionPreference {
  return "on";
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === MOTION_STORAGE_KEY) callback();
  };
  const onLocal = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(MOTION_CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(MOTION_CHANGE_EVENT, onLocal);
  };
}

export function setMotionPreference(pref: MotionPreference): void {
  cachedRaw = pref;
  cachedPref = pref;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, pref);
    } catch {
      // Ignore storage quota / private-browsing failures.
    }
    window.dispatchEvent(new Event(MOTION_CHANGE_EVENT));
  }
}

export function useMotionPreference(): MotionPreference {
  return useSyncExternalStore(subscribe, readSnapshot, getServerSnapshot);
}

export function useMotionEnabled(): boolean {
  const pref = useMotionPreference();
  // Data Saver also calms animations: fewer repaints on low-end phones.
  const dataSaver = useDataSaverActive();
  return pref === "on" && !dataSaver;
}
