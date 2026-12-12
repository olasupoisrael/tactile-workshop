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
import { DEFAULT_PRODUCTION_SITE_URL } from "@/config/site";
import { adaptProblemToRegion, type RegionPackId } from "@/lib/region-packs";
import {
  DAILY_STORAGE_KEY,
  DAILY_TRACKS,
  DAILY_TRACK_LABELS,
  EMPTY_DAILY_STATE,
  dailyTrackForBand,
  dailyRecordKey,
  formatCountdownClock,
  formatDailyDate,
  getDailyBandForTrack,
  getDailyEditionNumber,
  getSecondsUntilNextWatMidnight,
  getWatDateKey,
  parseDailyStorage,
  readDailyState,
  recordDailyCompletion,
  saveDailyCompletion,
  subscribeDailyState,
  type DailyCompletionRecord,
  type DailyStorageState,
  type DailyTrack,
} from "./daily-storage";

export {
  DAILY_STORAGE_KEY,
  DAILY_TRACKS,
  DAILY_TRACK_LABELS,
  EMPTY_DAILY_STATE,
  dailyTrackForBand,
  dailyRecordKey,
  formatCountdownClock,
  formatDailyDate,
  getDailyBandForTrack,
  getDailyEditionNumber,
  getSecondsUntilNextWatMidnight,
  getWatDateKey,
  parseDailyStorage,
  readDailyState,
  recordDailyCompletion,
  saveDailyCompletion,
  subscribeDailyState,
  type DailyCompletionRecord,
  type DailyStorageState,
  type DailyTrack,
};

const PLAYABLE_WORLDS: readonly WorldId[] = [
  "motor-park",
  "market",
  "football",
  "workshop",
  "solar-lab",
  "tailor",
  "clinic",
];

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

/** Builds clean WhatsApp/X share text for a completed Daily Sabi Challenge. */
export function buildDailyShareText(params: {
  record: DailyCompletionRecord;
  streakDays: number;
  pupilName: string;
  siteUrl?: string;
}): string {
  const edition = getDailyEditionNumber(params.record.dateKey);
  const base = DAILY_TRACK_LABELS[params.record.track]?.long ?? "SabiMaths";
  const trackLabel =
    params.record.track === "secondary" && params.record.secondaryFocus
      ? `${base} · ${formatSecondaryFocusLabel(params.record.secondaryFocus)}`
      : base;
  const grid = params.record.results.map((ok) => (ok ? "[✓]" : "[×]")).join(" ");
  const worldNames = params.record.worlds
    .map((w) => WORLD_META_MAP[w].title.en)
    .join(" · ");
  const url = params.siteUrl ? `${params.siteUrl.replace(/\/+$/, "")}/daily` : `${DEFAULT_PRODUCTION_SITE_URL}/daily`;

  return [
    `SabiMaths Daily Challenge No. ${edition} (${trackLabel})`,
    `Score: ${params.record.score}/${params.record.total}  ${grid}`,
    `Stops: ${worldNames}`,
    params.streakDays > 0
      ? `Streak: ${params.streakDays}d · ${params.pupilName || "Pupil"}`
      : params.pupilName || "Pupil",
    `Try today's 3-question maths challenge (free, no login): ${url}`,
  ].join("\n");
}
