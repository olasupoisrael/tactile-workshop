// src/lib/rest-time.ts
// Healthy limits for practice: a break nudge sized to the child's age, a soft
// "come back tomorrow" after about an hour in a day, a bedtime card late at
// night, and an optional daily limit a parent sets in the Parent Hub.
// Practice time is counted per learner profile on this device, only while the
// page is open and the child has tapped something in the last two minutes.
"use client";

import { useEffect, useSyncExternalStore } from "react";
import { PROFILES_STORAGE_KEY } from "./profiles-storage";
import { getTodayIsoDate, type ClassBand } from "./progress-storage";

/** Minutes of practice before the end card suggests a short break, by age. */
export function breakAfterMinutes(band: ClassBand): number {
  if (band === "p1_3") return 15;
  if (band === "sss") return 25;
  return 20;
}

/** After this many minutes in a day, the end card says "come back tomorrow". */
export const DAY_FINISH_MIN = 60;

/** 9 PM to 5 AM: no pushing, a bedtime card instead. From 5 AM, early-morning study is fine. */
export function isQuietHour(hour: number): boolean {
  return hour >= 21 || hour < 5;
}

// ---- Parent's daily limit (0 = no limit) ----

export const PLAY_LIMITS = [0, 30, 45, 60, 90] as const;
export type PlayLimit = (typeof PLAY_LIMITS)[number];
export const PLAY_LIMIT_KEY = "cast.playlimit.v1";
const LIMIT_EVENT = "cast:playlimit-change";

export function parsePlayLimit(raw: string | null): PlayLimit {
  const n = Number(raw);
  return (PLAY_LIMITS as readonly number[]).includes(n) ? (n as PlayLimit) : 0;
}

function readLimit(): PlayLimit {
  if (typeof window === "undefined") return 0;
  try {
    return parsePlayLimit(window.localStorage.getItem(PLAY_LIMIT_KEY));
  } catch {
    return 0;
  }
}

export function setPlayLimit(limit: PlayLimit): void {
  if (typeof window === "undefined") return;
  try {
    if (limit === 0) window.localStorage.removeItem(PLAY_LIMIT_KEY);
    else window.localStorage.setItem(PLAY_LIMIT_KEY, String(limit));
  } catch {
    // Private browsing: ignore.
  }
  window.dispatchEvent(new Event(LIMIT_EVENT));
}

function subscribe(event: string, key: string) {
  return (cb: () => void) => {
    if (typeof window === "undefined") return () => {};
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === key) cb();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(event, cb);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(event, cb);
    };
  };
}

const subscribeLimit = subscribe(LIMIT_EVENT, PLAY_LIMIT_KEY);

export function usePlayLimit(): PlayLimit {
  return useSyncExternalStore(subscribeLimit, readLimit, () => 0);
}

// ---- Practice time today, per learner profile ----

export const PLAYTIME_KEY = "cast.playtime.v1";
const PLAYTIME_EVENT = "cast:playtime-change";
type PlaytimeStore = Record<string, { date: string; ms: number }>;

function readStore(): PlaytimeStore {
  try {
    const raw = window.localStorage.getItem(PLAYTIME_KEY);
    const obj = raw ? (JSON.parse(raw) as unknown) : null;
    return obj && typeof obj === "object" && !Array.isArray(obj) ? (obj as PlaytimeStore) : {};
  } catch {
    return {};
  }
}

/** The active learner's id, read straight from the profiles store (cheap: no progress parsing). */
function activeProfileId(): string {
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    const id = raw ? (JSON.parse(raw) as { activeProfileId?: unknown }).activeProfileId : undefined;
    return typeof id === "string" && id ? id : "learner-1";
  } catch {
    return "learner-1";
  }
}

/** Whole minutes practised today by the active learner on this device. */
export function getTodayPlayMinutes(today: string = getTodayIsoDate()): number {
  if (typeof window === "undefined") return 0;
  const entry = readStore()[activeProfileId()];
  if (!entry || entry.date !== today || typeof entry.ms !== "number") return 0;
  return Math.floor(Math.max(0, entry.ms) / 60000);
}

export function addPlayTime(ms: number, today: string = getTodayIsoDate()): void {
  if (typeof window === "undefined" || !(ms > 0)) return;
  const store = readStore();
  const id = activeProfileId();
  const prev = store[id];
  const base = prev && prev.date === today && typeof prev.ms === "number" ? prev.ms : 0;
  // Keep only today's entries so the store never grows.
  const next: PlaytimeStore = {};
  for (const [k, v] of Object.entries(store)) if (v && v.date === today) next[k] = v;
  next[id] = { date: today, ms: base + ms };
  try {
    window.localStorage.setItem(PLAYTIME_KEY, JSON.stringify(next));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(PLAYTIME_EVENT));
}

const subscribePlaytime = subscribe(PLAYTIME_EVENT, PLAYTIME_KEY);

export function useTodayPlayMinutes(): number {
  return useSyncExternalStore(subscribePlaytime, () => getTodayPlayMinutes(), () => 0);
}

const TICK_MS = 15_000;
const IDLE_MS = 120_000;

/** Counts practice time while this page is open, visible and in use. */
export function usePlayTimeTracker(): void {
  useEffect(() => {
    let lastInput = Date.now();
    const onInput = () => {
      lastInput = Date.now();
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, onInput, { passive: true }));
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - lastInput < IDLE_MS) addPlayTime(TICK_MS);
    }, TICK_MS);
    return () => {
      events.forEach((e) => window.removeEventListener(e, onInput));
      window.clearInterval(id);
    };
  }, []);
}

// ---- What the end of a round says ----

export type RestNote =
  | { kind: "limit"; text: string; canContinue: false }
  | { kind: "bedtime" | "day-done" | "break"; text: string; canContinue: true }
  | null;

export function restNote(p: {
  sessionMinutes: number;
  todayMinutes: number;
  band: ClassBand;
  hour: number;
  limit: number;
}): RestNote {
  if (p.limit > 0 && p.todayMinutes >= p.limit) {
    return {
      kind: "limit",
      text: `That's today's ${p.limit} minutes of practice, set by your parent. Well done, see you tomorrow!`,
      canContinue: false,
    };
  }
  if (isQuietHour(p.hour)) {
    return {
      kind: "bedtime",
      text:
        p.hour >= 21
          ? "It's getting late. Sleep helps your brain keep what you learned today. Good night!"
          : "It's the middle of the night. Sleep helps your brain keep what you learned. Back to bed, see you in the morning!",
      canContinue: true,
    };
  }
  if (p.todayMinutes >= DAY_FINISH_MIN) {
    return {
      kind: "day-done",
      text: "Brilliant day's work! Your brain learns best in short daily bites, so come back tomorrow.",
      canContinue: true,
    };
  }
  if (p.sessionMinutes >= breakAfterMinutes(p.band)) {
    return {
      kind: "break",
      text: `You've practised for ${p.sessionMinutes} minutes. Time for a 1-minute brain break.`,
      canContinue: true,
    };
  }
  return null;
}
