// src/lib/progress-storage.ts
// Device-only learning state: class track, daily streak, mastery per NERDC
// topic/band, weak-topic queue for Exam Hall review, and earned stamps/gear.

import { useSyncExternalStore } from "react";
import type { Size } from "@/components/avatar/pivots";
import type { Language } from "@/lib/language-prefs";

export type ClassBand = "p1_3" | "p4_6" | "jss" | "sss";
export const CLASS_BANDS: readonly ClassBand[] = ["p1_3", "p4_6", "jss", "sss"];

export type ExactClassLevel =
  | "p1"
  | "p2"
  | "p3"
  | "p4"
  | "p5"
  | "p6"
  | "jss1"
  | "jss2"
  | "jss3"
  | "ss1"
  | "ss2"
  | "ss3";

export const EXACT_CLASS_LEVELS: readonly ExactClassLevel[] = [
  "p1",
  "p2",
  "p3",
  "p4",
  "p5",
  "p6",
  "jss1",
  "jss2",
  "jss3",
  "ss1",
  "ss2",
  "ss3",
];

export const BAND_TO_EXACT_LEVELS: Record<ClassBand, readonly ExactClassLevel[]> = {
  p1_3: ["p1", "p2", "p3"],
  p4_6: ["p4", "p5", "p6"],
  jss: ["jss1", "jss2", "jss3"],
  sss: ["ss1", "ss2", "ss3"],
};

export const EXACT_CLASS_LABELS: Record<ExactClassLevel, { short: string; label: string; band: ClassBand }> = {
  p1: { short: "P1", label: "Primary 1", band: "p1_3" },
  p2: { short: "P2", label: "Primary 2", band: "p1_3" },
  p3: { short: "P3", label: "Primary 3", band: "p1_3" },
  p4: { short: "P4", label: "Primary 4", band: "p4_6" },
  p5: { short: "P5", label: "Primary 5", band: "p4_6" },
  p6: { short: "P6", label: "Primary 6", band: "p4_6" },
  jss1: { short: "JSS 1", label: "JSS 1", band: "jss" },
  jss2: { short: "JSS 2", label: "JSS 2", band: "jss" },
  jss3: { short: "JSS 3", label: "JSS 3", band: "jss" },
  ss1: { short: "SSS 1", label: "SSS 1", band: "sss" },
  ss2: { short: "SSS 2", label: "SSS 2", band: "sss" },
  ss3: { short: "SSS 3", label: "SSS 3", band: "sss" },
};

export function exactLevelToBand(level: ExactClassLevel): ClassBand {
  return EXACT_CLASS_LABELS[level].band;
}

export function isExactClassLevel(val: unknown): val is ExactClassLevel {
  return (EXACT_CLASS_LEVELS as readonly unknown[]).includes(val);
}

export function formatClassBandOption(band: ClassBand): string {
  switch (band) {
    case "p1_3":
      return "Primary 1–3 (Foundations)";
    case "p4_6":
      return "Primary 4–6 (Common Entrance)";
    case "jss":
      return "JSS 1–3 (BECE)";
    case "sss":
      return "SSS 1–3 (WAEC / JAMB)";
  }
}

export type SchoolPortal = "primary" | "secondary";
export const SCHOOL_PORTALS: readonly SchoolPortal[] = ["primary", "secondary"];

export type SecondaryFocus = "all" | "core" | "further";
export const SECONDARY_FOCUSES: readonly SecondaryFocus[] = ["all", "core", "further"];

export function formatSecondaryFocusLabel(focus: SecondaryFocus): string {
  switch (focus) {
    case "core":
      return "Core Maths";
    case "further":
      return "Further Maths";
    case "all":
      return "Core + Further";
  }
}

export function isPrimaryBand(band: ClassBand): boolean {
  return band === "p1_3" || band === "p4_6";
}

export function isSecondaryBand(band: ClassBand): boolean {
  return band === "jss" || band === "sss";
}

export function getSchoolPortalForBand(band: ClassBand): SchoolPortal {
  return isPrimaryBand(band) ? "primary" : "secondary";
}

export type WorldId =
  | "motor-park"
  | "market"
  | "football"
  | "workshop"
  | "solar-lab"
  | "tailor"
  | "clinic"
  | "exam-hall";

export const WORLD_IDS: readonly WorldId[] = [
  "motor-park",
  "market",
  "football",
  "workshop",
  "solar-lab",
  "tailor",
  "clinic",
  "exam-hall",
];

export type ClassBandMeta = {
  id: ClassBand;
  short: string;
  label: Record<Language, string>;
  track: Record<Language, string>;
  avatarSize: Size;
  maxWords: number;
};

export const CLASS_BAND_META: Record<ClassBand, ClassBandMeta> = {
  p1_3: {
    id: "p1_3",
    short: "P1-3",
    label: { en: "Primary 1-3", pcm: "Primary 1-3" },
    track: { en: "Foundations · Ages 6-8", pcm: "Foundations · Ages 6-8" },
    avatarSize: "child",
    maxWords: 18,
  },
  p4_6: {
    id: "p4_6",
    short: "P4-6",
    label: { en: "Primary 4-6", pcm: "Primary 4-6" },
    track: { en: "Common Entrance · Ages 9-11", pcm: "Common Entrance · Ages 9-11" },
    avatarSize: "child",
    maxWords: 26,
  },
  jss: {
    id: "jss",
    short: "JSS 1-3",
    label: { en: "JSS 1-3", pcm: "JSS 1-3" },
    track: { en: "BECE Track · Ages 12-14", pcm: "BECE Track · Ages 12-14" },
    avatarSize: "adult",
    maxWords: 34,
  },
  sss: {
    id: "sss",
    short: "SSS 1-3",
    label: { en: "SSS 1-3", pcm: "SSS 1-3" },
    track: { en: "WAEC Track · Ages 15-17", pcm: "WAEC Track · Ages 15-17" },
    avatarSize: "adult",
    maxWords: 40,
  },
};

export const LEITNER_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;

export type TopicMastery = {
  topicId: string;
  worldId: WorldId;
  band: ClassBand;
  attempts: number;
  firstTryWins: number;
  mastered: boolean;
  masteryPct: number;
  lastPracticedDate: string;
  /** Leitner spaced-repetition box (0..5); higher boxes space reviews further apart. */
  box?: number;
  /** ISO date (YYYY-MM-DD) when this topic next comes due for spaced review. */
  nextReviewDate?: string;
  /** Counts of diagnosed misconception codes recorded on wrong tries. */
  misconceptions?: Record<string, number>;
};

export type WeakTopicEntry = {
  topicId: string;
  worldId: WorldId;
  band: ClassBand;
  missedCount: number;
  lastMissedAt: string;
};

/** The last topic practised in the Question Bank or a world, for Home's Continue button. */
export type LastTopic = {
  topicId: string;
  worldId: WorldId;
  band: ClassBand;
  /** ISO date-time, so two devices can agree which was later. */
  at: string;
};

export type ProgressState = {
  classBand: ClassBand;
  exactLevel?: ExactClassLevel;
  secondaryFocus: SecondaryFocus;
  schoolPicked: boolean;
  streakDays: number;
  lastActiveDate: string | null;
  totalSolved: number;
  solvedToday?: number;
  solvedTodayDate?: string;
  totalSessions: number;
  lastWorld: WorldId;
  topicMastery: Record<string, TopicMastery>;
  weakTopics: WeakTopicEntry[];
  unlockedStamps: string[];
  /** Streak freezes banked (max 2). One is earned every 7 streak days; each covers one missed day. */
  streakFreezes?: number;
  lastTopic?: LastTopic;
  /** Questions a day the learner chose to aim for (5, 10 or 20). */
  dailyGoal?: DailyGoal;
  /** Longest run of days in a row so far, so streak badges stay earned. */
  bestStreak?: number;
  /** Days practised (YYYY-MM-DD, newest last, about 10 weeks), for the weekly streak. */
  activeDays?: string[];
};

export const DAILY_GOALS = [5, 10, 20] as const;
export type DailyGoal = (typeof DAILY_GOALS)[number];
export const DEFAULT_DAILY_GOAL: DailyGoal = 5;

export function getDailyGoal(progress: Pick<ProgressState, "dailyGoal">): DailyGoal {
  return (DAILY_GOALS as readonly number[]).includes(progress.dailyGoal ?? 0) ? progress.dailyGoal! : DEFAULT_DAILY_GOAL;
}

export const PROGRESS_STORAGE_KEY = "cast.progress.v1";
const PROGRESS_CHANGE_EVENT = "cast:progress-change";

export const DEFAULT_PROGRESS_STATE: ProgressState = {
  classBand: "p4_6",
  secondaryFocus: "core",
  schoolPicked: false,
  streakDays: 0,
  lastActiveDate: null,
  totalSolved: 0,
  totalSessions: 0,
  lastWorld: "motor-park",
  topicMastery: {},
  weakTopics: [],
  unlockedStamps: [],
  streakFreezes: 0,
};

let cachedRaw: string | null | undefined;
let cachedProgress: ProgressState = DEFAULT_PROGRESS_STATE;

function isClassBand(val: unknown): val is ClassBand {
  return (CLASS_BANDS as readonly unknown[]).includes(val);
}

function isSecondaryFocus(val: unknown): val is SecondaryFocus {
  return (SECONDARY_FOCUSES as readonly unknown[]).includes(val);
}

function isWorldId(val: unknown): val is WorldId {
  return (WORLD_IDS as readonly unknown[]).includes(val);
}

export function masteryKey(band: ClassBand, topicId: string): string {
  return `${band}:${topicId}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dayDiff(earlierIso: string, laterIso: string): number | null {
  const a = Date.parse(`${earlierIso}T00:00:00Z`);
  const b = Date.parse(`${laterIso}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.round((b - a) / 86_400_000);
}

export function computeNextStreak(
  prevStreak: number,
  prevDate: string | null,
  todayDate: string,
): number {
  if (!prevDate) return 1;
  if (prevDate === todayDate) return Math.max(1, prevStreak);
  const diff = dayDiff(prevDate, todayDate);
  if (diff === 1) return Math.max(1, prevStreak) + 1;
  if (diff !== null && diff < 0) return Math.max(1, prevStreak);
  return 1;
}

export const MAX_STREAK_FREEZES = 2;
export const STREAK_FREEZE_EVERY_DAYS = 7;

/**
 * Streak update that spends banked freezes on missed days (no data, no power,
 * no phone) instead of resetting, and earns a freeze at every 7-day milestone.
 */
export function computeStreakWithFreezes(
  prevStreak: number,
  prevDate: string | null,
  todayDate: string,
  freezes: number,
): { streakDays: number; streakFreezes: number; usedFreezes: number } {
  let bank = Math.max(0, Math.min(MAX_STREAK_FREEZES, Math.floor(freezes || 0)));
  let usedFreezes = 0;
  let streak = computeNextStreak(prevStreak, prevDate, todayDate);
  if (prevDate && streak === 1 && prevStreak > 0) {
    const diff = dayDiff(prevDate, todayDate);
    const missed = diff === null ? Infinity : diff - 1;
    if (missed >= 1 && missed <= bank) {
      bank -= missed;
      usedFreezes = missed;
      streak = prevStreak + 1;
    }
  }
  const crossedMilestone =
    streak > prevStreak && streak % STREAK_FREEZE_EVERY_DAYS === 0;
  if (crossedMilestone) bank = Math.min(MAX_STREAK_FREEZES, bank + 1);
  return { streakDays: streak, streakFreezes: bank, usedFreezes };
}

/**
 * The streak as it stands today. The saved number only changes when the
 * learner practises, so after a gap it can be out of date: it still counts
 * while the learner was active today or yesterday, or while banked freezes
 * cover every missed day (the next answer spends them), and is 0 after that.
 * This is the only streak in the app; every screen shows this number.
 */
export function getLiveStreakDays(
  progress: Pick<ProgressState, "streakDays" | "lastActiveDate" | "streakFreezes">,
  today: string,
): number {
  if (!progress.lastActiveDate || progress.streakDays <= 0) return 0;
  if (!today) return progress.streakDays;
  const diff = dayDiff(progress.lastActiveDate, today);
  if (diff === null || diff <= 1) return progress.streakDays;
  const missed = diff - 1;
  const freezes = Math.max(0, Math.min(MAX_STREAK_FREEZES, Math.floor(progress.streakFreezes ?? 0)));
  return missed <= freezes ? progress.streakDays : 0;
}

/** True once the learner has answered something today. */
export function practisedToday(progress: Pick<ProgressState, "lastActiveDate">, today: string): boolean {
  return Boolean(today) && progress.lastActiveDate === today;
}

function streakFields(
  current: ProgressState,
  today: string,
): Pick<ProgressState, "streakDays" | "streakFreezes" | "bestStreak"> {
  const next = computeStreakWithFreezes(
    current.streakDays,
    current.lastActiveDate,
    today,
    current.streakFreezes ?? 0,
  );
  return {
    streakDays: next.streakDays,
    streakFreezes: next.streakFreezes,
    bestStreak: Math.max(current.bestStreak ?? 0, current.streakDays, next.streakDays),
  };
}

const FORBIDDEN_OBJECT_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SAFE_ID_RE = /^[a-z0-9:_-]{2,48}$/i;
const MAX_MASTERY_ENTRIES = 200;
const MAX_MISCONCEPTION_ENTRIES = 8;

export function addIsoDays(isoDate: string, days: number): string {
  const base = Date.parse(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(base)) return isoDate;
  const next = new Date(base + days * 86_400_000);
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, "0");
  const d = String(next.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getEffectiveMasteryPct(
  entry: TopicMastery | undefined,
  today?: string,
): number {
  if (!entry) return 0;
  const base = Math.max(0, Math.min(100, entry.masteryPct));
  const activeDate = today ?? (typeof window === "undefined" ? "" : getTodayIsoDate());
  if (
    base === 0 ||
    !activeDate ||
    !ISO_DATE_RE.test(activeDate) ||
    !entry.nextReviewDate ||
    !ISO_DATE_RE.test(entry.nextReviewDate)
  ) {
    return base;
  }
  const overdueDays = dayDiff(entry.nextReviewDate, activeDate);
  if (overdueDays === null || overdueDays <= 0) return base;
  const box = Math.max(0, Math.min(5, entry.box ?? 1));
  const halfLife = Math.max(2, LEITNER_INTERVAL_DAYS[box] ?? 3);
  const decaySteps = Math.floor(overdueDays / halfLife) + 1;
  const decayed = base - decaySteps * 8;
  return Math.max(Math.min(base, 35), decayed);
}

export function isTopicReviewDue(
  entry: TopicMastery | undefined,
  today?: string,
): boolean {
  if (!entry || entry.attempts === 0) return false;
  const activeDate = today ?? (typeof window === "undefined" ? "" : getTodayIsoDate());
  if (!activeDate || !ISO_DATE_RE.test(activeDate)) return false;
  if (!entry.nextReviewDate || !ISO_DATE_RE.test(entry.nextReviewDate)) return false;
  const overdueDays = dayDiff(entry.nextReviewDate, activeDate);
  return overdueDays !== null && overdueDays >= 0;
}

export function getDueReviewTopics(
  progress: ProgressState,
  band: ClassBand,
  today?: string,
): TopicMastery[] {
  const activeDate = today ?? (typeof window === "undefined" ? "" : getTodayIsoDate());
  return Object.values(progress.topicMastery)
    .filter((entry) => entry.band === band && isTopicReviewDue(entry, activeDate))
    .sort((a, b) => (a.nextReviewDate ?? "").localeCompare(b.nextReviewDate ?? ""));
}

export type ExamReadinessSummary = {
  readinessPct: number;
  practicedCount: number;
  masteredCount: number;
  dueCount: number;
  gradeLabel: string;
};

export function getExamReadiness(
  progress: ProgressState,
  band: ClassBand,
  totalTopicsInBand: number,
  today?: string,
): ExamReadinessSummary {
  const activeDate = today ?? (typeof window === "undefined" ? "" : getTodayIsoDate());
  const bandEntries = Object.values(progress.topicMastery).filter(
    (e) => e.band === band && e.attempts > 0,
  );
  const denom = Math.max(1, totalTopicsInBand);
  const totalEffective = bandEntries.reduce(
    (acc, e) => acc + getEffectiveMasteryPct(e, activeDate),
    0,
  );
  const readinessPct = Math.min(100, Math.round(totalEffective / denom));
  const masteredCount = bandEntries.filter(
    (e) => getEffectiveMasteryPct(e, activeDate) >= 75,
  ).length;
  const dueCount = bandEntries.filter((e) => isTopicReviewDue(e, activeDate)).length;

  const gradeLabel =
    band === "sss" || band === "jss"
      ? readinessPct >= 75
        ? "A1 Ready"
        : readinessPct >= 70
          ? "B2 Strong"
          : readinessPct >= 65
            ? "B3 Solid"
            : readinessPct >= 55
              ? "C4–C5 Track"
              : readinessPct >= 45
                ? "C6 Pass Track"
                : "Building Base"
      : readinessPct >= 80
        ? "Distinction"
        : readinessPct >= 60
          ? "Credit"
          : readinessPct >= 40
            ? "Growing"
            : "Starting Out";

  return {
    readinessPct,
    practicedCount: bandEntries.length,
    masteredCount,
    dueCount,
    gradeLabel,
  };
}

function sanitizeMisconceptions(raw: unknown): Record<string, number> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, number> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= MAX_MISCONCEPTION_ENTRIES) break;
    if (FORBIDDEN_OBJECT_KEYS.has(k) || !SAFE_ID_RE.test(k)) continue;
    if (typeof v === "number" && Number.isFinite(v) && v > 0) {
      out[k] = Math.min(999, Math.floor(v));
      count++;
    }
  }
  return count > 0 ? out : undefined;
}

function sanitizeTopicMastery(raw: unknown): Record<string, TopicMastery> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, TopicMastery> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= MAX_MASTERY_ENTRIES) break;
    if (FORBIDDEN_OBJECT_KEYS.has(k) || !SAFE_ID_RE.test(k)) continue;
    if (!v || typeof v !== "object" || Array.isArray(v)) continue;
    const item = v as Record<string, unknown>;
    if (
      typeof item.topicId !== "string" ||
      !SAFE_ID_RE.test(item.topicId) ||
      !isWorldId(item.worldId) ||
      !isClassBand(item.band)
    ) {
      continue;
    }
    const attempts =
      typeof item.attempts === "number" && Number.isFinite(item.attempts) && item.attempts >= 0
        ? Math.min(10_000, Math.floor(item.attempts))
        : 0;
    const firstTryWins =
      typeof item.firstTryWins === "number" &&
        Number.isFinite(item.firstTryWins) &&
        item.firstTryWins >= 0
        ? Math.min(attempts, Math.floor(item.firstTryWins))
        : 0;
    const masteryPct =
      typeof item.masteryPct === "number" && Number.isFinite(item.masteryPct)
        ? Math.max(0, Math.min(100, Math.round(item.masteryPct)))
        : 0;
    const lastPracticedDate =
      typeof item.lastPracticedDate === "string" && ISO_DATE_RE.test(item.lastPracticedDate)
        ? item.lastPracticedDate
        : "";
    const box =
      typeof item.box === "number" && Number.isFinite(item.box)
        ? Math.max(0, Math.min(5, Math.floor(item.box)))
        : undefined;
    const nextReviewDate =
      typeof item.nextReviewDate === "string" && ISO_DATE_RE.test(item.nextReviewDate)
        ? item.nextReviewDate
        : undefined;
    const misconceptions = sanitizeMisconceptions(item.misconceptions);

    result[k] = {
      topicId: item.topicId,
      worldId: item.worldId,
      band: item.band,
      attempts,
      firstTryWins,
      mastered: Boolean(item.mastered),
      masteryPct,
      lastPracticedDate,
      ...(box !== undefined ? { box } : {}),
      ...(nextReviewDate ? { nextReviewDate } : {}),
      ...(misconceptions ? { misconceptions } : {}),
    };
    count++;
  }
  return result;
}

function sanitizeWeakTopics(raw: unknown): WeakTopicEntry[] {
  if (!Array.isArray(raw)) return [];
  const clean: WeakTopicEntry[] = [];
  for (const entry of raw) {
    if (clean.length >= 16) break;
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const item = entry as Record<string, unknown>;
    if (
      typeof item.topicId !== "string" ||
      !SAFE_ID_RE.test(item.topicId) ||
      !isWorldId(item.worldId) ||
      !isClassBand(item.band)
    ) {
      continue;
    }
    clean.push({
      topicId: item.topicId,
      worldId: item.worldId,
      band: item.band,
      missedCount:
        typeof item.missedCount === "number" && Number.isFinite(item.missedCount) && item.missedCount > 0
          ? Math.min(999, Math.floor(item.missedCount))
          : 1,
      lastMissedAt:
        typeof item.lastMissedAt === "string" && ISO_DATE_RE.test(item.lastMissedAt)
          ? item.lastMissedAt
          : "",
    });
  }
  return clean;
}

const ISO_DATE_TIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

function sanitizeLastTopic(raw: unknown): LastTopic | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const topicId = obj.topicId;
  if (typeof topicId !== "string" || !SAFE_ID_RE.test(topicId) || FORBIDDEN_OBJECT_KEYS.has(topicId)) {
    return undefined;
  }
  if (!isWorldId(obj.worldId) || !isClassBand(obj.band)) return undefined;
  if (typeof obj.at !== "string" || !ISO_DATE_TIME_RE.test(obj.at)) return undefined;
  return { topicId, worldId: obj.worldId, band: obj.band, at: obj.at };
}

export function sanitizeProgressState(raw: unknown): ProgressState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_PROGRESS_STATE;
  }
  const obj = raw as Record<string, unknown>;
  const classBand = isClassBand(obj.classBand) ? obj.classBand : DEFAULT_PROGRESS_STATE.classBand;
  const exactLevel =
    isExactClassLevel(obj.exactLevel) && exactLevelToBand(obj.exactLevel) === classBand
      ? obj.exactLevel
      : undefined;
  const secondaryFocus = isSecondaryFocus(obj.secondaryFocus)
    ? obj.secondaryFocus
    : DEFAULT_PROGRESS_STATE.secondaryFocus;
  const schoolPicked = typeof obj.schoolPicked === "boolean" ? obj.schoolPicked : false;
  const streakDays =
    typeof obj.streakDays === "number" && Number.isFinite(obj.streakDays) && obj.streakDays >= 0
      ? Math.min(36_500, Math.floor(obj.streakDays))
      : 0;
  const lastActiveDate =
    typeof obj.lastActiveDate === "string" && ISO_DATE_RE.test(obj.lastActiveDate)
      ? obj.lastActiveDate
      : null;
  const totalSolved =
    typeof obj.totalSolved === "number" && Number.isFinite(obj.totalSolved) && obj.totalSolved >= 0
      ? Math.min(1_000_000, Math.floor(obj.totalSolved))
      : 0;
  const solvedTodayDate =
    typeof obj.solvedTodayDate === "string" && ISO_DATE_RE.test(obj.solvedTodayDate)
      ? obj.solvedTodayDate
      : undefined;
  const solvedToday =
    typeof obj.solvedToday === "number" && Number.isFinite(obj.solvedToday) && obj.solvedToday >= 0
      ? Math.min(10_000, Math.floor(obj.solvedToday))
      : undefined;
  const totalSessions =
    typeof obj.totalSessions === "number" && Number.isFinite(obj.totalSessions) && obj.totalSessions >= 0
      ? Math.min(100_000, Math.floor(obj.totalSessions))
      : 0;
  const lastWorld = isWorldId(obj.lastWorld) ? obj.lastWorld : DEFAULT_PROGRESS_STATE.lastWorld;
  const lastTopic = sanitizeLastTopic(obj.lastTopic);
  const unlockedStamps = Array.from(
    new Set(
      (Array.isArray(obj.unlockedStamps) ? obj.unlockedStamps : []).filter(
        (s): s is string => typeof s === "string" && SAFE_ID_RE.test(s),
      ),
    ),
  ).slice(0, 48);

  return {
    classBand,
    ...(exactLevel ? { exactLevel } : {}),
    secondaryFocus,
    schoolPicked,
    streakDays,
    lastActiveDate,
    totalSolved,
    ...(solvedToday !== undefined ? { solvedToday } : {}),
    ...(solvedTodayDate ? { solvedTodayDate } : {}),
    totalSessions,
    lastWorld,
    topicMastery: sanitizeTopicMastery(obj.topicMastery),
    weakTopics: sanitizeWeakTopics(obj.weakTopics),
    unlockedStamps,
    streakFreezes:
      typeof obj.streakFreezes === "number" && Number.isFinite(obj.streakFreezes)
        ? Math.max(0, Math.min(MAX_STREAK_FREEZES, Math.floor(obj.streakFreezes)))
        : 0,
    ...(lastTopic ? { lastTopic } : {}),
    ...(typeof obj.bestStreak === "number" && Number.isFinite(obj.bestStreak) && obj.bestStreak > 0
      ? { bestStreak: Math.min(36_500, Math.floor(obj.bestStreak)) }
      : {}),
    ...((DAILY_GOALS as readonly unknown[]).includes(obj.dailyGoal) ? { dailyGoal: obj.dailyGoal as DailyGoal } : {}),
    ...(Array.isArray(obj.activeDays) ? { activeDays: sanitizeActiveDays(obj.activeDays) } : {}),
  };
}

// ---- Weekly streak (younger children) ----
// Primary 1–3 see a gentle weekly streak instead of the daily one: practise on
// 3 days in a week (Monday to Sunday) to keep it. Missing a day never breaks it.

const MAX_ACTIVE_DAYS = 70;
export const WEEKLY_STREAK_TARGET = 3;

export function sanitizeActiveDays(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const days = raw.filter((d): d is string => typeof d === "string" && ISO_DATE_RE.test(d));
  return Array.from(new Set(days)).sort().slice(-MAX_ACTIVE_DAYS);
}

export function addActiveDay(days: readonly string[] | undefined, today: string): string[] {
  return sanitizeActiveDays([...(days ?? []), today]);
}

/** True when this band shows the weekly streak (Primary 1–3). */
export function usesWeeklyStreak(band: ClassBand): boolean {
  return band === "p1_3";
}

/** Monday of the week holding this date, as YYYY-MM-DD. */
export function weekStartOf(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const back = (d.getUTCDay() + 6) % 7;
  return addIsoDays(isoDate, -back);
}

/**
 * Weeks in a row with at least `target` practice days, counting this week only
 * once it reaches the target (so this week is never "lost" early).
 */
export function getWeekStreak(
  progress: Pick<ProgressState, "activeDays" | "lastActiveDate">,
  today: string,
  target: number = WEEKLY_STREAK_TARGET,
): { weeks: number; daysThisWeek: number; target: number } {
  const days = new Set(sanitizeActiveDays([...(progress.activeDays ?? []), ...(progress.lastActiveDate ? [progress.lastActiveDate] : [])]));
  const countWeek = (start: string) => {
    let n = 0;
    for (let i = 0; i < 7; i++) if (days.has(addIsoDays(start, i))) n++;
    return n;
  };
  const thisWeek = weekStartOf(today);
  const daysThisWeek = countWeek(thisWeek);
  let weeks = daysThisWeek >= target ? 1 : 0;
  for (let start = addIsoDays(thisWeek, -7); countWeek(start) >= target; start = addIsoDays(start, -7)) weeks++;
  return { weeks, daysThisWeek, target };
}

export function parseProgressJson(json: string | null): ProgressState {
  if (!json) return DEFAULT_PROGRESS_STATE;
  try {
    return sanitizeProgressState(JSON.parse(json));
  } catch {
    return DEFAULT_PROGRESS_STATE;
  }
}

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") {
    return DEFAULT_PROGRESS_STATE;
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedProgress;
    }
    cachedRaw = raw;
    cachedProgress = parseProgressJson(raw);
    return cachedProgress;
  } catch {
    return DEFAULT_PROGRESS_STATE;
  }
}

export function saveProgress(next: ProgressState): ProgressState {
  const clean = sanitizeProgressState(next);
  const serialized = JSON.stringify(clean);
  cachedRaw = serialized;
  cachedProgress = clean;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, serialized);
    } catch {
      // Ignore quota errors on restricted devices.
    }
    window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT));
  }
  return clean;
}

export function clearProgress(): ProgressState {
  cachedRaw = null;
  cachedProgress = DEFAULT_PROGRESS_STATE;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT));
  }
  return DEFAULT_PROGRESS_STATE;
}

export type MasteryBadge = "new" | "started" | "sabi" | "master";

export const MASTERY_BADGE_LABELS: Record<MasteryBadge, string> = {
  new: "Not started",
  started: "Started",
  sabi: "Strong",
  master: "Mastered",
};

/** Khan-style visible mastery level for one topic. */
export function getMasteryBadge(entry: TopicMastery | undefined): MasteryBadge {
  if (!entry || entry.attempts === 0) return "new";
  if (entry.mastered || entry.masteryPct >= 90) return "master";
  if (entry.masteryPct >= 60) return "sabi";
  return "started";
}

/**
 * "Test out": a perfect first-try focused round on one topic marks it
 * mastered straight away and schedules its next review far out.
 */
export function markTopicTestedOut(params: {
  worldId: WorldId;
  band: ClassBand;
  topicId: string;
  date?: string;
}): ProgressState {
  const current = loadProgress();
  const today = params.date ?? getTodayIsoDate();
  const key = masteryKey(params.band, params.topicId);
  const prev = current.topicMastery[key];
  const box = LEITNER_INTERVAL_DAYS.length - 1;
  return saveProgress({
    ...current,
    topicMastery: {
      ...current.topicMastery,
      [key]: {
        topicId: params.topicId,
        worldId: params.worldId,
        band: params.band,
        attempts: Math.max(prev?.attempts ?? 0, 5),
        firstTryWins: Math.max(prev?.firstTryWins ?? 0, 5),
        mastered: true,
        masteryPct: 100,
        lastPracticedDate: today,
        box,
        nextReviewDate: addIsoDays(today, LEITNER_INTERVAL_DAYS[box]),
        misconceptions: prev?.misconceptions,
      },
    },
  });
}

export function setClassBand(band: ClassBand): ProgressState {
  const current = loadProgress();
  const keepExact =
    current.exactLevel && exactLevelToBand(current.exactLevel) === band ? current.exactLevel : undefined;
  return saveProgress({
    ...current,
    classBand: band,
    exactLevel: keepExact,
    schoolPicked: true,
  });
}

export function setExactClassLevel(level: ExactClassLevel): ProgressState {
  const current = loadProgress();
  return saveProgress({
    ...current,
    exactLevel: level,
    classBand: exactLevelToBand(level),
    schoolPicked: true,
  });
}

export function setDailyGoal(goal: DailyGoal): ProgressState {
  const current = loadProgress();
  return saveProgress({ ...current, dailyGoal: goal });
}

/** Class chapters (cls-*) practised in a band, with how many are mastered. */
export function getChapterMasteryCount(
  progress: ProgressState,
  band: ClassBand = progress.classBand,
): { practised: number; mastered: number } {
  let practised = 0;
  let mastered = 0;
  for (const entry of Object.values(progress.topicMastery)) {
    if (entry.band !== band || !/^cls-.+-c\d+$/.test(entry.topicId) || entry.attempts === 0) continue;
    practised++;
    if (getMasteryBadge(entry) === "master") mastered++;
  }
  return { practised, mastered };
}

export type Milestone = { id: string; label: string; detail: string; earned: boolean };

const SOLVED_MILESTONES = [10, 50, 100, 250, 500, 1000] as const;
const CHAPTER_MILESTONES = [1, 5, 10, 20] as const;

/**
 * Milestone badges, worked out from progress (nothing extra is stored, so they
 * sync and can't be lost). Questions solved, chapters mastered, and the best
 * stretch of days in a row seen so far on this streak.
 */
export function getMilestones(progress: ProgressState): Milestone[] {
  const solved = progress.totalSolved;
  const chapters = Object.values(progress.topicMastery).filter(
    (e) => /^cls-.+-c\d+$/.test(e.topicId) && getMasteryBadge(e) === "master",
  ).length;
  const streak = Math.max(progress.streakDays, progress.bestStreak ?? 0);
  return [
    ...SOLVED_MILESTONES.map((n) => ({
      id: `solved-${n}`,
      label: `${n} questions`,
      detail: `Solve ${n} questions`,
      earned: solved >= n,
    })),
    ...CHAPTER_MILESTONES.map((n) => ({
      id: `chapters-${n}`,
      label: n === 1 ? "First chapter mastered" : `${n} chapters mastered`,
      detail: `Master ${n} chapter${n === 1 ? "" : "s"}`,
      earned: chapters >= n,
    })),
    ...([3, 7, 30] as const).map((n) => ({
      id: `streak-${n}`,
      label: `${n} days in a row`,
      detail: `Practise ${n} days in a row`,
      earned: streak >= n,
    })),
  ];
}

/** Milestones earned in `after` that weren't in `before` (for the end-of-set card). */
export function newMilestones(before: ProgressState, after: ProgressState): Milestone[] {
  const had = new Set(getMilestones(before).filter((m) => m.earned).map((m) => m.id));
  return getMilestones(after).filter((m) => m.earned && !had.has(m.id));
}

export function setSecondaryFocus(focus: SecondaryFocus): ProgressState {
  const current = loadProgress();
  return saveProgress({ ...current, secondaryFocus: focus, schoolPicked: true });
}

export function switchSchoolPortal(
  portal: SchoolPortal,
  preferredBand?: ClassBand,
): ProgressState {
  const current = loadProgress();
  const nextBand: ClassBand =
    portal === "primary"
      ? preferredBand && isPrimaryBand(preferredBand)
        ? preferredBand
        : isPrimaryBand(current.classBand)
          ? current.classBand
          : "p4_6"
      : preferredBand && isSecondaryBand(preferredBand)
        ? preferredBand
        : isSecondaryBand(current.classBand)
          ? current.classBand
          : "sss";
  const keepExact =
    current.exactLevel && exactLevelToBand(current.exactLevel) === nextBand
      ? current.exactLevel
      : undefined;

  return saveProgress({
    ...current,
    classBand: nextBand,
    exactLevel: keepExact,
    schoolPicked: true,
  });
}

export function getSolvedTodayCount(progress: ProgressState, today?: string): number {
  const activeDate = today ?? (typeof window === "undefined" ? "" : getTodayIsoDate());
  if (!activeDate || progress.solvedTodayDate !== activeDate) return 0;
  return progress.solvedToday ?? 0;
}

export function recordAttemptOutcome(params: {
  worldId: WorldId;
  band: ClassBand;
  topicId: string;
  solvedFirstTry: boolean;
  solvedEventually: boolean;
  misconceptionCode?: string;
  date?: string;
  /** Question Bank and world practice set this, so Home's Continue goes back there. The Daily, homework, mock exams, Pods and the level check leave it alone. */
  resume?: boolean;
}): ProgressState {
  const current = loadProgress();
  const today = params.date ?? getTodayIsoDate();
  const key = masteryKey(params.band, params.topicId);
  const prev = current.topicMastery[key];

  const attempts = (prev?.attempts ?? 0) + 1;
  const firstTryWins = (prev?.firstTryWins ?? 0) + (params.solvedFirstTry ? 1 : 0);
  const prevPct = prev?.masteryPct ?? 0;
  const delta = params.solvedFirstTry ? 34 : params.solvedEventually ? 18 : -10;
  const masteryPct = Math.max(0, Math.min(100, prevPct + delta));
  const prevBox = prev?.box ?? 0;
  const nextBox = params.solvedFirstTry
    ? Math.min(5, prevBox + 1)
    : params.solvedEventually
      ? Math.max(1, prevBox)
      : Math.max(0, prevBox - 1);
  const nextReviewDate = addIsoDays(today, LEITNER_INTERVAL_DAYS[nextBox] ?? 1);
  const mastered = masteryPct >= 75 || firstTryWins >= 2;

  let nextMisconceptions = prev?.misconceptions ? { ...prev.misconceptions } : undefined;
  if (
    !params.solvedFirstTry &&
    params.misconceptionCode &&
    SAFE_ID_RE.test(params.misconceptionCode) &&
    !FORBIDDEN_OBJECT_KEYS.has(params.misconceptionCode)
  ) {
    nextMisconceptions = nextMisconceptions ?? {};
    nextMisconceptions[params.misconceptionCode] =
      (nextMisconceptions[params.misconceptionCode] ?? 0) + 1;
  }

  const nextMastery: Record<string, TopicMastery> = {
    ...current.topicMastery,
    [key]: {
      topicId: params.topicId,
      worldId: params.worldId,
      band: params.band,
      attempts,
      firstTryWins,
      mastered,
      masteryPct,
      lastPracticedDate: today,
      box: nextBox,
      nextReviewDate,
      ...(nextMisconceptions ? { misconceptions: nextMisconceptions } : {}),
    },
  };

  let nextWeak = [...current.weakTopics];
  const existingIdx = nextWeak.findIndex(
    (w) => w.topicId === params.topicId && w.band === params.band,
  );

  if (!params.solvedFirstTry) {
    const prevCount = existingIdx >= 0 ? nextWeak[existingIdx].missedCount : 0;
    const updated: WeakTopicEntry = {
      topicId: params.topicId,
      worldId: params.worldId,
      band: params.band,
      missedCount: prevCount + 1,
      lastMissedAt: today,
    };
    if (existingIdx >= 0) {
      nextWeak[existingIdx] = updated;
    } else {
      nextWeak.unshift(updated);
    }
  } else if (existingIdx >= 0) {
    const remaining = nextWeak[existingIdx].missedCount - 1;
    if (remaining <= 0) {
      nextWeak.splice(existingIdx, 1);
    } else {
      nextWeak[existingIdx] = { ...nextWeak[existingIdx], missedCount: remaining };
    }
  }

  nextWeak = nextWeak
    .sort((a, b) => b.missedCount - a.missedCount)
    .slice(0, 12);

  const prevSolvedToday = current.solvedTodayDate === today ? (current.solvedToday ?? 0) : 0;
  const solvedToday = prevSolvedToday + (params.solvedEventually ? 1 : 0);

  return saveProgress({
    ...current,
    ...streakFields(current, today),
    activeDays: addActiveDay(current.activeDays, today),
    lastActiveDate: today,
    totalSolved: current.totalSolved + (params.solvedEventually ? 1 : 0),
    solvedToday,
    solvedTodayDate: today,
    lastWorld: params.worldId,
    topicMastery: nextMastery,
    weakTopics: nextWeak,
    ...(params.resume && SAFE_ID_RE.test(params.topicId)
      ? {
          lastTopic: {
            topicId: params.topicId,
            worldId: params.worldId,
            band: params.band,
            at: params.date ? `${params.date}T12:00:00.000Z` : new Date().toISOString(),
          },
        }
      : {}),
  });
}

export function completeSession(params: {
  worldId: WorldId;
  band: ClassBand;
  firstTryCount: number;
  totalQuestions: number;
  date?: string;
}): ProgressState {
  const current = loadProgress();
  const today = params.date ?? getTodayIsoDate();
  const stamps = new Set(current.unlockedStamps);

  if (params.totalQuestions > 0 && params.firstTryCount / params.totalQuestions >= 0.6) {
    stamps.add(`stamp:${params.worldId}:${params.band}`);
  }
  if (params.worldId === "workshop") {
    stamps.add("gear:hard-hat");
  }
  if (params.worldId === "solar-lab") {
    stamps.add("gear:tablet-badge");
  }

  return saveProgress({
    ...current,
    ...streakFields(current, today),
    activeDays: addActiveDay(current.activeDays, today),
    lastActiveDate: today,
    totalSessions: current.totalSessions + 1,
    lastWorld: params.worldId,
    unlockedStamps: Array.from(stamps),
  });
}

export function getWorldMasteryPct(
  progress: ProgressState,
  worldId: WorldId,
  band: ClassBand,
  topicIds: readonly string[],
): number {
  // Exam Hall aggregates band-wide mixed readiness instead of looking up placeholder "eh-review".
  if (worldId === "exam-hall") {
    const entries = Object.values(progress.topicMastery).filter(
      (e) => e.band === band && e.attempts > 0,
    );
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, e) => acc + e.masteryPct, 0);
    return Math.round(sum / entries.length);
  }
  if (topicIds.length === 0) {
    const entries = Object.values(progress.topicMastery).filter(
      (e) => e.worldId === worldId && e.band === band,
    );
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, e) => acc + e.masteryPct, 0);
    return Math.round(sum / entries.length);
  }
  const sum = topicIds.reduce((acc, tid) => {
    return acc + (progress.topicMastery[masteryKey(band, tid)]?.masteryPct ?? 0);
  }, 0);
  return Math.round(sum / topicIds.length);
}

export function getWeakTopicsForBand(
  progress: ProgressState,
  band: ClassBand,
): WeakTopicEntry[] {
  return progress.weakTopics.filter((w) => w.band === band);
}

export function getRecommendedNextWorld(
  progress: ProgressState,
): { worldId: WorldId; reason: "weak-review" | "next-stop" | "continue" } {
  const bandWeak = getWeakTopicsForBand(progress, progress.classBand);
  if (bandWeak.length >= 2) {
    return { worldId: "exam-hall", reason: "weak-review" };
  }
  const ordered: readonly WorldId[] = [
    "motor-park",
    "market",
    "football",
    "workshop",
    "solar-lab",
    "tailor",
    "clinic",
    "exam-hall",
  ];
  for (const w of ordered) {
    if (!progress.unlockedStamps.includes(`stamp:${w}:${progress.classBand}`)) {
      return {
        worldId: w,
        reason: w === progress.lastWorld ? "continue" : "next-stop",
      };
    }
  }
  return { worldId: "exam-hall", reason: "continue" };
}

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => { };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PROGRESS_STORAGE_KEY) {
      cachedRaw = undefined;
      onStoreChange();
    }
  };
  const onLocal = () => onStoreChange();
  window.addEventListener("storage", onStorage);
  window.addEventListener(PROGRESS_CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PROGRESS_CHANGE_EVENT, onLocal);
  };
}

function getServerSnapshot(): ProgressState {
  return DEFAULT_PROGRESS_STATE;
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, loadProgress, getServerSnapshot);
}

let cachedTodayIso: string | null = null;
function getClientTodayIso(): string {
  if (cachedTodayIso === null) {
    cachedTodayIso = getTodayIsoDate();
  }
  return cachedTodayIso;
}
const noopSubscribe = () => () => {};

/** SSR-safe today ISO string ("YYYY-MM-DD" on client, "" during static prerender). */
export function useTodayIsoDate(): string {
  return useSyncExternalStore(noopSubscribe, getClientTodayIso, () => "");
}

/** The streak a learner sees: weeks for Primary 1–3, days for everyone else. */
export function getStreakDisplay(
  progress: Pick<ProgressState, "classBand" | "activeDays" | "lastActiveDate" | "streakDays" | "streakFreezes">,
  today: string,
): { kind: "week" | "day"; count: number; label: string; short: string } {
  if (usesWeeklyStreak(progress.classBand)) {
    const w = getWeekStreak(progress, today).weeks;
    return { kind: "week", count: w, label: `${w}-week streak`, short: `${w}w streak` };
  }
  const d = getLiveStreakDays(progress, today);
  return { kind: "day", count: d, label: `${d}-day streak`, short: `${d}d streak` };
}
