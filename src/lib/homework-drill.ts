// src/lib/homework-drill.ts
// Zero-login WhatsApp Teacher Homework Drills: deterministic URL-encoded assignments
// so every student opening a teacher's link gets the exact same offline question set
// and returns a tamper-evident score receipt (SM-HW-XXXXXX).

import {
  WORLD_META_MAP,
  generateWorldSession,
  type GeneratedProblem,
} from "@/lib/curriculum";
import { computeIntegrityTag } from "@/lib/progress-share";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  WORLD_IDS,
  type ClassBand,
  type SecondaryFocus,
  type WorldId,
} from "@/lib/progress-storage";
import { adaptProblemToRegion, type RegionPackId } from "@/lib/region-packs";

export const HOMEWORK_COUNTS = [5, 8, 10, 15] as const;
export type HomeworkCount = (typeof HOMEWORK_COUNTS)[number];

export const HOMEWORK_TIMERS = [0, 10, 15] as const;
export type HomeworkTimerMinutes = (typeof HOMEWORK_TIMERS)[number];

export type HomeworkConfig = {
  worldId: WorldId;
  band: ClassBand;
  topicId?: string;
  count: HomeworkCount;
  seed: number;
  timerMinutes: HomeworkTimerMinutes;
  title: string;
  secondaryFocus: SecondaryFocus;
  classCode?: string;
};

const SAFE_TOPIC_RE = /^[a-z0-9-]{2,40}$/i;
const SAFE_CLASS_RE = /^CLS-[A-Z0-9]{6}$/;

export function sanitizeHomeworkTitle(raw: string): string {
  return raw.replace(/[\r\n\t<>]+/g, " ").trim().slice(0, 48);
}

export function buildHomeworkQuery(cfg: HomeworkConfig): string {
  const params = new URLSearchParams();
  params.set("w", cfg.worldId);
  params.set("b", cfg.band);
  if (cfg.topicId && SAFE_TOPIC_RE.test(cfg.topicId)) {
    params.set("t", cfg.topicId);
  }
  params.set("n", String(cfg.count));
  params.set("s", String(Math.abs(Math.trunc(cfg.seed)) % 999_999 || 104729));
  if (cfg.timerMinutes > 0) {
    params.set("m", String(cfg.timerMinutes));
  }
  if (cfg.band === "sss" && cfg.secondaryFocus !== "all") {
    params.set("f", cfg.secondaryFocus);
  }
  const cleanClass = cfg.classCode?.trim().toUpperCase();
  if (cleanClass && SAFE_CLASS_RE.test(cleanClass)) {
    params.set("c", cleanClass);
  }
  const cleanTitle = sanitizeHomeworkTitle(cfg.title);
  if (cleanTitle) {
    params.set("title", cleanTitle);
  }
  return params.toString();
}

export function parseHomeworkQuery(search: string): HomeworkConfig | null {
  const params = new URLSearchParams(search);
  const w = params.get("w");
  const b = params.get("b");
  if (!w || !b) return null;
  if (!(WORLD_IDS as readonly string[]).includes(w)) return null;
  if (!(CLASS_BANDS as readonly string[]).includes(b)) return null;

  const worldId = w as WorldId;
  const band = b as ClassBand;
  const rawTopic = params.get("t")?.trim();
  const topicId = rawTopic && SAFE_TOPIC_RE.test(rawTopic) ? rawTopic : undefined;

  const rawN = Number(params.get("n"));
  const count: HomeworkCount = (HOMEWORK_COUNTS as readonly number[]).includes(rawN)
    ? (rawN as HomeworkCount)
    : 5;

  const rawSeed = Number(params.get("s"));
  const seed =
    Number.isFinite(rawSeed) && rawSeed > 0 ? Math.trunc(rawSeed) % 999_999 : 4821;

  const rawTimer = Number(params.get("m"));
  const timerMinutes: HomeworkTimerMinutes = (HOMEWORK_TIMERS as readonly number[]).includes(
    rawTimer,
  )
    ? (rawTimer as HomeworkTimerMinutes)
    : 0;

  const rawFocus = params.get("f");
  const secondaryFocus: SecondaryFocus =
    rawFocus === "core" || rawFocus === "further" ? rawFocus : "all";

  const rawClass = params.get("c")?.trim().toUpperCase();
  const classCode = rawClass && SAFE_CLASS_RE.test(rawClass) ? rawClass : undefined;

  const title =
    sanitizeHomeworkTitle(params.get("title") ?? "") ||
    `${WORLD_META_MAP[worldId].title.en} (${CLASS_BAND_META[band].short}) Homework`;

  return {
    worldId,
    band,
    topicId,
    count,
    seed,
    timerMinutes,
    title,
    secondaryFocus,
    ...(classCode ? { classCode } : {}),
  };
}

export function generateHomeworkQuestions(
  cfg: HomeworkConfig,
  regionId: RegionPackId = "ng",
): GeneratedProblem[] {
  const raw = generateWorldSession(cfg.worldId, cfg.band, {
    seed: cfg.seed,
    count: cfg.count,
    topicId: cfg.topicId,
    secondaryFocus: cfg.secondaryFocus,
  });
  return raw.map((p) => adaptProblemToRegion(p, regionId));
}

export function buildHomeworkReceipt(params: {
  cfg: HomeworkConfig;
  pupilName: string;
  correctCount: number;
  totalCount: number;
  timeUsedSeconds: number;
  missedTopicLabels: readonly string[];
}): { receiptCode: string; shareText: string } {
  const cleanName = params.pupilName.trim() || "Pupil";
  const pct = Math.round((params.correctCount / Math.max(1, params.totalCount)) * 100);
  const mins = Math.floor(params.timeUsedSeconds / 60);
  const secs = String(params.timeUsedSeconds % 60).padStart(2, "0");

  const sigPayload = [
    params.cfg.worldId,
    params.cfg.band,
    params.cfg.topicId ?? "mix",
    params.cfg.seed,
    cleanName,
    params.correctCount,
    params.totalCount,
  ].join("|");
  const receiptCode = `SM-HW-${computeIntegrityTag(sigPayload).slice(0, 6)}`;

  const lines = [
    `SabiMaths Homework Receipt (${receiptCode})`,
    `Student: ${cleanName} · ${CLASS_BAND_META[params.cfg.band].label.en}`,
    `Task: ${params.cfg.title} (Set #${params.cfg.seed})`,
    `Score: ${params.correctCount}/${params.totalCount} (${pct}%) · Time: ${mins}m ${secs}s`,
  ];
  if (params.missedTopicLabels.length > 0) {
    lines.push(`Needs review: ${Array.from(new Set(params.missedTopicLabels)).slice(0, 3).join(", ")}`);
  } else {
    lines.push("Result: All questions mastered!");
  }
  return { receiptCode, shareText: lines.join("\n") };
}

export type LockedHomeworkAttempt = {
  receiptCode: string;
  shareText: string;
  correctCount: number;
  totalCount: number;
  elapsedSeconds: number;
  submittedAt: string;
};

const HW_LOCK_STORAGE_KEY = "sabimaths:hw-submissions:v1";

export function buildHomeworkLockId(cfg: HomeworkConfig, pupilName: string): string {
  const cleanName = pupilName.trim().toLowerCase() || "pupil";
  return [
    cleanName,
    cfg.worldId,
    cfg.band,
    cfg.topicId ?? "mix",
    cfg.seed,
    cfg.count,
  ].join(":");
}

export function loadLockedHomeworkAttempt(
  cfg: HomeworkConfig,
  pupilName: string,
): LockedHomeworkAttempt | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(HW_LOCK_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, LockedHomeworkAttempt>;
    const entry = map[buildHomeworkLockId(cfg, pupilName)];
    if (!entry || typeof entry.receiptCode !== "string") return null;
    return entry;
  } catch {
    return null;
  }
}

export function saveLockedHomeworkAttempt(
  cfg: HomeworkConfig,
  pupilName: string,
  attempt: LockedHomeworkAttempt,
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(HW_LOCK_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, LockedHomeworkAttempt>) : {};
    map[buildHomeworkLockId(cfg, pupilName)] = attempt;
    const keys = Object.keys(map);
    if (keys.length > 60) {
      delete map[keys[0]!];
    }
    window.localStorage.setItem(HW_LOCK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}
