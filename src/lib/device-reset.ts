// src/lib/device-reset.ts
// Sign-in as the front door: who sees the sign-in screen, the small
// "try without an account" (guest) choice, and wiping a learner's data off a
// shared phone when they sign out or reset it. Phone settings such as language,
// sound and Data Saver stay; progress, names, PIN and the account session go.
"use client";

import { useSyncExternalStore } from "react";
import type { ProfilesStore } from "@/lib/profiles-storage";

export const GUEST_MODE_KEY = "cast.guest.v1";
const GUEST_CHANGE_EVENT = "cast:guest-change";

/** Phone settings kept after sign-out. Everything else under "cast." is cleared. */
export const KEPT_PHONE_SETTING_PREFIXES = [
  "cast.language.",
  "cast.ui-lang.",
  "cast.audio.",
  "cast.autoread.",
  "cast.voice-accent.",
  "cast.motion.",
  "cast.datasaver.",
  "cast.region.",
  "cast.feedback.queue.",
] as const;

/** Pages anyone can open without signing in (Google needs /privacy reachable). */
const OPEN_PATH_PREFIXES = ["/privacy", "/offline", "/dev"] as const;

export function isOpenPath(pathname: string): boolean {
  return OPEN_PATH_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function shouldShowSignInGate(input: {
  authAvailable: boolean;
  signedIn: boolean;
  guest: boolean;
  pathname: string;
  hash: string;
}): boolean {
  if (!input.authAvailable || input.signedIn || input.guest) return false;
  if (isOpenPath(input.pathname)) return false;
  // Coming back from Google: the session is in the URL and about to be saved.
  if (input.hash.includes("access_token=")) return false;
  return true;
}

/** Which saved keys a sign-out or reset removes from this phone. */
export function learnerKeysToClear(keys: readonly string[]): string[] {
  return keys.filter(
    (k) => k.startsWith("cast.") && !KEPT_PHONE_SETTING_PREFIXES.some((p) => k.startsWith(p)),
  );
}

export type LocalProgressSummary = {
  names: string[];
  totalSolved: number;
  bestStreak: number;
  hasProgress: boolean;
};

export function summariseLocalProgress(store: ProfilesStore): LocalProgressSummary {
  const names = store.profiles.map((p) => p.pupil.nickname.trim()).filter(Boolean);
  const totalSolved = store.profiles.reduce((s, p) => s + p.progress.totalSolved, 0);
  const bestStreak = store.profiles.reduce((m, p) => Math.max(m, p.progress.streakDays), 0);
  const hasProgress =
    totalSolved > 0 ||
    store.profiles.some((p) => p.progress.totalSessions > 0 || p.progress.unlockedStamps.length > 0);
  return { names, totalSolved, bestStreak, hasProgress };
}

/** "Tobi", "Tobi and Ada", "Tobi, Ada and Kemi". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function isGuestMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(GUEST_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setGuestMode(on: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (on) window.localStorage.setItem(GUEST_MODE_KEY, "1");
    else window.localStorage.removeItem(GUEST_MODE_KEY);
  } catch {
    // Ignore storage errors in private mode.
  }
  window.dispatchEvent(new Event(GUEST_CHANGE_EVENT));
}

function subscribeGuest(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === GUEST_MODE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(GUEST_CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(GUEST_CHANGE_EVENT, cb);
  };
}

export function useGuestMode(): boolean {
  return useSyncExternalStore(subscribeGuest, isGuestMode, () => false);
}

/**
 * Removes every learner's progress, names, PIN, guest choice and account session
 * from this phone, keeping phone settings. The caller reloads the app afterwards
 * so nothing stale stays in memory.
 */
export function clearLearnerDataOnThisPhone(): void {
  if (typeof window === "undefined") return;
  try {
    const ls = window.localStorage;
    const keys: string[] = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k) keys.push(k);
    }
    for (const k of learnerKeysToClear(keys)) ls.removeItem(k);
  } catch {
    // Ignore storage errors.
  }
}
