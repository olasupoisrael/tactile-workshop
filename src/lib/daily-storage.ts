// src/lib/daily-storage.ts
// Lightweight device-local Daily Sabi Challenge storage & WAT date helpers.
// Kept separate from src/lib/daily-challenge.ts so Home never pulls world generators.

import type { ClassBand, SecondaryFocus, WorldId } from "@/lib/progress-storage";

export type DailyTrack = "primary" | "secondary";

export const DAILY_STORAGE_KEY = "cast.daily.v1";
const DAILY_CHANGE_EVENT = "cast:daily-change";

export type DailyCompletionRecord = {
  dateKey: string;
  track: DailyTrack;
  secondaryFocus?: SecondaryFocus;
  results: boolean[];
  score: number;
  total: number;
  worlds: WorldId[];
  completedAtIso: string;
};

export type DailyStorageState = {
  streakDays: number;
  lastCompletedDate: string | null;
  completedByKey: Record<string, DailyCompletionRecord>;
};

export const EMPTY_DAILY_STATE: DailyStorageState = {
  streakDays: 0,
  lastCompletedDate: null,
  completedByKey: {},
};

/** Returns YYYY-MM-DD in West Africa Time (UTC+1, Lagos/Abuja). */
export function getWatDateKey(now: Date = new Date()): string {
  const watMs = now.getTime() + 60 * 60 * 1000;
  const wat = new Date(watMs);
  const y = wat.getUTCFullYear();
  const m = String(wat.getUTCMonth() + 1).padStart(2, "0");
  const d = String(wat.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Returns seconds remaining until midnight WAT (UTC+1). */
export function getSecondsUntilNextWatMidnight(now: Date = new Date()): number {
  const watMs = now.getTime() + 60 * 60 * 1000;
  const wat = new Date(watMs);
  const nextMidnightMs = Date.UTC(
    wat.getUTCFullYear(),
    wat.getUTCMonth(),
    wat.getUTCDate() + 1,
    0,
    0,
    0,
  );
  return Math.max(0, Math.floor((nextMidnightMs - watMs) / 1000));
}

export function formatCountdownClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = String(Math.floor(s / 3600)).padStart(2, "0");
  const mins = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const secs = String(s % 60).padStart(2, "0");
  return `${hrs}:${mins}:${secs}`;
}

/** Human date for a WAT date key, e.g. "Saturday 5 December". */
export function formatDailyDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/** Human-friendly edition number starting from 2026-01-01 WAT. */
export function getDailyEditionNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) return 1;
  const epoch = Date.UTC(2026, 0, 1);
  const cur = Date.UTC(y, m - 1, d);
  return Math.max(1, Math.floor((cur - epoch) / 86_400_000) + 1);
}

export function getDailyBandForTrack(track: DailyTrack): ClassBand {
  return track === "primary" ? "p4_6" : "sss";
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) return "";
  const prev = new Date(Date.UTC(y, m - 1, d - 1));
  const py = prev.getUTCFullYear();
  const pm = String(prev.getUTCMonth() + 1).padStart(2, "0");
  const pd = String(prev.getUTCDate()).padStart(2, "0");
  return `${py}-${pm}-${pd}`;
}

export function dailyRecordKey(
  dateKey: string,
  track: DailyTrack,
  secondaryFocus?: SecondaryFocus,
): string {
  if (track === "secondary" && secondaryFocus) {
    return `${dateKey}:secondary:${secondaryFocus}`;
  }
  return `${dateKey}:${track}`;
}

export function parseDailyStorage(raw: string | null): DailyStorageState {
  if (!raw) return EMPTY_DAILY_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<DailyStorageState>;
    return {
      streakDays:
        typeof parsed.streakDays === "number" && Number.isFinite(parsed.streakDays)
          ? Math.max(0, Math.trunc(parsed.streakDays))
          : 0,
      lastCompletedDate:
        typeof parsed.lastCompletedDate === "string" ? parsed.lastCompletedDate : null,
      completedByKey:
        parsed.completedByKey && typeof parsed.completedByKey === "object"
          ? parsed.completedByKey
          : {},
    };
  } catch {
    return EMPTY_DAILY_STATE;
  }
}

export function recordDailyCompletion(
  current: DailyStorageState,
  record: DailyCompletionRecord,
): DailyStorageState {
  const key = dailyRecordKey(record.dateKey, record.track, record.secondaryFocus);
  const alreadyCompletedToday = current.lastCompletedDate === record.dateKey;
  const yesterday = getPreviousDateKey(record.dateKey);
  const nextStreak = alreadyCompletedToday
    ? Math.max(1, current.streakDays)
    : current.lastCompletedDate === yesterday
      ? current.streakDays + 1
      : 1;

  const entries = Object.entries({
    ...current.completedByKey,
    [key]: record,
  }).slice(-30);

  return {
    streakDays: nextStreak,
    lastCompletedDate: record.dateKey,
    completedByKey: Object.fromEntries(entries),
  };
}

let cachedRaw: string | null | undefined;
let cachedState: DailyStorageState = EMPTY_DAILY_STATE;

export function readDailyState(): DailyStorageState {
  if (typeof window === "undefined") return EMPTY_DAILY_STATE;
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    cachedState = parseDailyStorage(raw);
    return cachedState;
  } catch {
    return cachedState;
  }
}

export function saveDailyCompletion(record: DailyCompletionRecord): DailyStorageState {
  const next = recordDailyCompletion(readDailyState(), record);
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DAILY_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors in restricted browsing.
    }
    window.dispatchEvent(new Event(DAILY_CHANGE_EVENT));
  }
  return next;
}

export function subscribeDailyState(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === DAILY_STORAGE_KEY) callback();
  };
  const onLocal = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(DAILY_CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(DAILY_CHANGE_EVENT, onLocal);
  };
}
