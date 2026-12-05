// src/lib/daily-challenge.ts
// Deterministic Daily Sabi Challenge engine keyed by West Africa Time (WAT, UTC+1)
// so every pupil across Nigeria gets the exact same 3-question daily puzzle,
// with device-local streak tracking and 1-tap WhatsApp/X share card text.

import {
  WORLD_META_MAP,
  generateWorldSession,
  type GeneratedProblem,
} from "@/lib/curriculum";
import {
  formatSecondaryFocusLabel,
  type ClassBand,
  type SecondaryFocus,
  type WorldId,
} from "@/lib/progress-storage";
import { adaptProblemToRegion, type RegionPackId } from "@/lib/region-packs";

export type DailyTrack = "primary" | "secondary";

export const DAILY_STORAGE_KEY = "cast.daily.v1";
const DAILY_CHANGE_EVENT = "cast:daily-change";

const PLAYABLE_WORLDS: readonly WorldId[] = [
  "motor-park",
  "market",
  "football",
  "workshop",
  "solar-lab",
  "tailor",
  "clinic",
];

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

/** Simple deterministic 32-bit hash for a WAT date + track. */
export function hashDailySeed(
  dateKey: string,
  track: DailyTrack,
  secondaryFocus?: SecondaryFocus,
): number {
  const focusSuffix =
    track === "secondary" && secondaryFocus && secondaryFocus !== "all"
      ? `:${secondaryFocus}`
      : "";
  const input = `sabimaths-daily:${dateKey}:${track}${focusSuffix}`;
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 900_000 + 10_000;
}

/** Human-friendly edition number starting from 2026-01-01 WAT. */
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

export type DailyChallengeQuestion = {
  worldId: WorldId;
  band: ClassBand;
  problem: GeneratedProblem;
};

/** Generates 3 deterministic questions from 3 distinct Nigerian worlds for today's WAT date. */
export function generateDailyChallenge(
  dateKey: string,
  track: DailyTrack,
  regionId: RegionPackId = "ng",
  secondaryFocus: SecondaryFocus = "core",
): DailyChallengeQuestion[] {
  const seed = hashDailySeed(dateKey, track, secondaryFocus);
  const band = getDailyBandForTrack(track);
  const pickedWorlds: WorldId[] = [];
  const startIdx = seed % PLAYABLE_WORLDS.length;
  const step = (seed % 3) + 1;

  for (let i = 0; pickedWorlds.length < 3 && i < PLAYABLE_WORLDS.length * 2; i++) {
    const candidate = PLAYABLE_WORLDS[(startIdx + i * step) % PLAYABLE_WORLDS.length]!;
    if (!pickedWorlds.includes(candidate)) {
      pickedWorlds.push(candidate);
    }
  }

  return pickedWorlds.map((worldId, idx) => {
    const [raw] = generateWorldSession(worldId, band, {
      seed: seed + idx * 997,
      count: 1,
      secondaryFocus: track === "secondary" ? secondaryFocus : undefined,
    });
    return {
      worldId,
      band,
      problem: adaptProblemToRegion(raw!, regionId),
    };
  });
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

/** Builds clean WhatsApp/X share text for a completed Daily Sabi Challenge. */
export function buildDailyShareText(params: {
  record: DailyCompletionRecord;
  streakDays: number;
  pupilName: string;
  siteUrl?: string;
}): string {
  const edition = getDailyEditionNumber(params.record.dateKey);
  const trackLabel =
    params.record.track === "primary"
      ? "Primary (P1–6)"
      : params.record.secondaryFocus
        ? `Secondary · ${formatSecondaryFocusLabel(params.record.secondaryFocus)}`
        : "Secondary (JSS–SSS)";
  const grid = params.record.results.map((ok) => (ok ? "[✓]" : "[×]")).join(" ");
  const worldNames = params.record.worlds
    .map((w) => WORLD_META_MAP[w].title.en)
    .join(" · ");
  const url = params.siteUrl ? `${params.siteUrl.replace(/\/+$/, "")}/daily` : "https://sabimaths.vercel.app/daily";

  return [
    `SabiMaths Daily Challenge No. ${edition} (${trackLabel})`,
    `Score: ${params.record.score}/${params.record.total}  ${grid}`,
    `Stops: ${worldNames}`,
    `Streak: ${params.streakDays}d · ${params.pupilName || "Pupil"}`,
    `Try today's 3-question maths challenge (free, no login): ${url}`,
  ].join("\n");
}
