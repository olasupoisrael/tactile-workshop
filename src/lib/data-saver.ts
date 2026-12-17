// src/lib/data-saver.ts
// Data Saver preference + one-tap offline pack. Data Saver skips downloading
// recorded voice clips (falls back to the phone's built-in voice, which uses no
// data) and turns animations down. It defaults ON when the browser reports
// Save-Data (navigator.connection.saveData), common on Android Chrome Lite mode.
"use client";

import { useSyncExternalStore } from "react";
import { CACHED_AT_HEADER, assetUrlsInHtml, lazyChunkUrls } from "./offline-cache";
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

type NetworkInformationLike = EventTarget & { effectiveType?: string; saveData?: boolean };

function browserConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === "undefined") return undefined;
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
}

/**
 * True when the browser says the connection is slow (2G or 3G speeds). Only
 * Chrome on Android reports this; elsewhere it is always false.
 */
export function isSlowConnectionType(effectiveType: string | undefined): boolean {
  return effectiveType === "slow-2g" || effectiveType === "2g" || effectiveType === "3g";
}

function readSlowConnection(): boolean {
  return isSlowConnectionType(browserConnection()?.effectiveType);
}

function subscribeConnection(callback: () => void): () => void {
  const conn = browserConnection();
  if (!conn || typeof conn.addEventListener !== "function") return () => {};
  conn.addEventListener("change", callback);
  return () => conn.removeEventListener("change", callback);
}

/**
 * Data Saver is on, or the network is slow right now. The app then stops
 * downloading things ahead of time (pages the learner might open next, code
 * for diagrams not shown yet), so what they tapped gets the whole connection.
 */
export function readLightDownloadsActive(): boolean {
  return readDataSaverActive() || readSlowConnection();
}

export function useLightDownloadsActive(): boolean {
  const dataSaver = useDataSaverActive();
  const slow = useSyncExternalStore(subscribeConnection, readSlowConnection, () => false);
  return dataSaver || slow;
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
  "/pods",
  "/drill",
  "/help",
  "/algebra-scale",
  "/offline",
] as const;

/** Voice clip URLs the offline pack stores (none when Data Saver is on). */
export function getOfflinePackVoiceUrls(includeVoices = true): string[] {
  return includeVoices ? ALL_VOICE_CLIP_FILENAMES.map((name) => `/audio/voices/${name}`) : [];
}

/** App pages plus recorded voice clips. The code files each page needs are found when it is saved. */
export function getOfflinePackUrls(includeVoices = true): string[] {
  return [...OFFLINE_PACK_ROUTES, ...getOfflinePackVoiceUrls(includeVoices)];
}

export type OfflinePackResult = { ok: boolean; stored: number; failed: number };

/** Saves one page with a "saved at" stamp and returns the code files it needs. */
async function savePackPage(cache: Cache, route: string, stamp: string): Promise<string[]> {
  const res = await fetch(route, { cache: "reload", credentials: "same-origin" });
  if (!res.ok || res.redirected) throw new Error(`Could not save ${route}`);
  const html = await res.text();
  const headers = new Headers(res.headers);
  headers.set(CACHED_AT_HEADER, stamp);
  await cache.put(route, new Response(html, { status: res.status, statusText: res.statusText, headers }));
  return assetUrlsInHtml(html);
}

/**
 * Stores the main pages, the code files they need, and (unless Data Saver is
 * on) the recorded voice clips, so they all open with no data. The pack has
 * its own cache that the service worker never trims.
 */
export async function downloadOfflinePack(includeVoices = true): Promise<OfflinePackResult> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return { ok: false, stored: 0, failed: 0 };
  }
  const cache = await caches.open(OFFLINE_PACK_CACHE);
  const stamp = String(Date.now());

  const pageResults = await Promise.allSettled(
    OFFLINE_PACK_ROUTES.map((route) => savePackPage(cache, route, stamp)),
  );
  const assets = new Set<string>();
  for (const r of pageResults) {
    if (r.status === "fulfilled") r.value.forEach((url) => assets.add(url));
  }

  // Code files the browser already has come from its own cache: no extra data.
  const fileResults: PromiseSettledResult<void>[] = await Promise.allSettled(
    [...assets].map((url) => cache.add(url)),
  );

  // Then the code those files load later (diagrams, each class's questions).
  let frontier = [...assets];
  for (let depth = 0; depth < 3 && frontier.length > 0; depth++) {
    const fresh = new Set<string>();
    for (const url of frontier) {
      if (!/\.js(?:\?|$)/.test(url)) continue;
      const saved = await cache.match(url);
      if (!saved) continue;
      for (const lazy of lazyChunkUrls(await saved.text())) {
        if (!assets.has(lazy)) fresh.add(lazy);
      }
    }
    fresh.forEach((url) => assets.add(url));
    fileResults.push(...(await Promise.allSettled([...fresh].map((url) => cache.add(url)))));
    frontier = [...fresh];
  }

  const voices = getOfflinePackVoiceUrls(includeVoices);
  fileResults.push(...(await Promise.allSettled(voices.map((url) => cache.add(url)))));
  const files = [...assets, ...voices];

  const all = [...pageResults, ...fileResults];
  const stored = all.filter((r) => r.status === "fulfilled").length;
  const failed = all.length - stored;

  if (failed === 0) {
    // Drop files from an older pack that this one no longer needs.
    const keep = new Set([...OFFLINE_PACK_ROUTES, ...files].map((u) => new URL(u, window.location.origin).href));
    for (const req of await cache.keys()) {
      if (!keep.has(req.url)) await cache.delete(req);
    }
    try {
      window.localStorage.setItem(`${DATA_SAVER_STORAGE_KEY}.pack`, new Date().toISOString());
    } catch {
      // Ignore.
    }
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
