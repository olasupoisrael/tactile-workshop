// src/lib/data-saver.ts
// Data Saver preference + one-tap offline pack. Data Saver skips downloading
// recorded voice clips (falls back to the phone's built-in voice, which uses no
// data) and turns animations down. It defaults ON when the browser reports
// Save-Data (navigator.connection.saveData), common on Android Chrome Lite mode.
"use client";

import { useSyncExternalStore } from "react";
import { ALL_VOICE_CLIP_FILENAMES } from "./voice-clips";

export const DATA_SAVER_STORAGE_KEY = "cast.datasaver.v1";
export type DataSaverPreference = "on" | "off" | "auto";

const DATA_SAVER_CHANGE_EVENT = "cast:datasaver-change";

/** Approximate total size of the recorded voice pack in /public/audio/voices (checked by tests). */
export const VOICE_PACK_BYTES = 3_190_000;
/** Rough size of the app pages and code cached for offline use. */
export const APP_SHELL_BYTES = 1_600_000;

export const OFFLINE_PACK_CACHE = "sabimaths-offline-pack-v1";

export function parseDataSaverPreference(raw: string | null): DataSaverPreference {
  return raw === "on" || raw === "off" ? raw : "auto";
}

function browserSaveData(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

/** Resolves an "auto" preference against the browser's Save-Data hint. */
export function isDataSaverActive(pref: DataSaverPreference, saveDataHint: boolean): boolean {
  if (pref === "on") return true;
  if (pref === "off") return false;
  return saveDataHint;
}

let cachedRaw: string | null | undefined;
let cachedPref: DataSaverPreference = "auto";

function readSnapshot(): DataSaverPreference {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(DATA_SAVER_STORAGE_KEY);
    if (raw === cachedRaw) return cachedPref;
    cachedRaw = raw;
    cachedPref = parseDataSaverPreference(raw);
    return cachedPref;
  } catch {
    return cachedPref;
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === DATA_SAVER_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(DATA_SAVER_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(DATA_SAVER_CHANGE_EVENT, callback);
  };
}

export function setDataSaverPreference(pref: DataSaverPreference): void {
  cachedRaw = pref;
  cachedPref = pref;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DATA_SAVER_STORAGE_KEY, pref);
  } catch {
    // Ignore storage failures in private mode.
  }
  window.dispatchEvent(new Event(DATA_SAVER_CHANGE_EVENT));
}

/** Non-hook read for library code (e.g. voice clip playback). */
export function readDataSaverActive(): boolean {
  return isDataSaverActive(readSnapshot(), browserSaveData());
}

export function useDataSaverActive(): boolean {
  const pref = useSyncExternalStore(subscribe, readSnapshot, () => "auto" as DataSaverPreference);
  return isDataSaverActive(pref, browserSaveData());
}

export function formatMegabytes(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

export const OFFLINE_PACK_ROUTES = [
  "/",
  "/daily",
  "/diagnostic",
  "/report",
  "/pupil",
  "/worksheet",
  "/motor-park",
  "/market",
  "/football",
  "/workshop",
  "/solar-lab",
  "/tailor",
  "/clinic",
  "/exam-hall",
  "/past-questions",
  "/help",
  "/algebra-scale",
  "/offline",
] as const;

/** Every URL the offline pack stores: app pages plus all recorded voice clips. */
export function getOfflinePackUrls(includeVoices = true): string[] {
  const voices = includeVoices
    ? ALL_VOICE_CLIP_FILENAMES.map((name) => `/audio/voices/${name}`)
    : [];
  return [...OFFLINE_PACK_ROUTES, ...voices];
}

export type OfflinePackResult = { ok: boolean; stored: number; failed: number };

/**
 * Asks the service worker to store the offline pack in its own cache (never
 * trimmed by the runtime cache limit). Falls back to the Cache API directly.
 */
export async function downloadOfflinePack(includeVoices = true): Promise<OfflinePackResult> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return { ok: false, stored: 0, failed: 0 };
  }
  const urls = getOfflinePackUrls(includeVoices);
  const cache = await caches.open(OFFLINE_PACK_CACHE);
  const results = await Promise.allSettled(
    urls.map((url) => cache.add(new Request(url, { cache: "reload" }))),
  );
  const stored = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.length - stored;
  try {
    window.localStorage.setItem(`${DATA_SAVER_STORAGE_KEY}.pack`, new Date().toISOString());
  } catch {
    // Ignore.
  }
  return { ok: failed === 0, stored, failed };
}

export function readOfflinePackDate(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(`${DATA_SAVER_STORAGE_KEY}.pack`);
  } catch {
    return null;
  }
}
