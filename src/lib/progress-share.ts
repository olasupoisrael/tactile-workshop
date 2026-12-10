// src/lib/progress-share.ts
// Zero-account progress portability for SabiMaths: parent/teacher summary,
// tamper-evident verification tag, WhatsApp share text, and integrity-checked
// SABI2 backup codes (backward-compatible with SABI1) bounded to <= 64 KB.

import { resolveTopicLink } from "@/lib/class-practice/resolve-topic";
import { CURRICULUM_WORLDS } from "@/lib/curriculum/world-meta";
import {
  CLASS_BAND_META,
  CLASS_BANDS,
  getDueReviewTopics,
  getExamReadiness,
  getWorldMasteryPct,
  masteryKey,
  sanitizeProgressState,
  type ClassBand,
  type ProgressState,
  type WorldId,
  getChapterMasteryCount,
  getLiveStreakDays,
  getTodayIsoDate,
} from "@/lib/progress-storage";
import { sanitizePupilDraft, type PupilDraft } from "@/lib/pupil-storage";

export const BACKUP_CODE_PREFIX = "SABI1.";
export const BACKUP_CODE_V2_PREFIX = "SABI2.";
export const MAX_BACKUP_BYTES = 65_536;

export type WorldReportRow = {
  worldId: WorldId;
  title: string;
  masteryPct: number;
  practicedTopics: number;
  totalTopics: number;
  stampEarned: boolean;
};

export type WeakTopicRow = {
  worldId: WorldId;
  topicId: string;
  worldTitle: string;
  topicLabel: string;
  href: string;
  missedCount: number;
};

export type ProgressSummary = {
  pupilName: string;
  band: ClassBand;
  bandLabel: string;
  streakDays: number;
  chaptersMastered: number;
  chaptersPractised: number;
  totalSolved: number;
  totalSessions: number;
  stampsInBand: number;
  overallMasteryPct: number;
  readinessGrade: string;
  dueReviewCount: number;
  verificationTag: string;
  worlds: WorldReportRow[];
  weakTopics: WeakTopicRow[];
  practicedBands: ClassBand[];
};

/** Fast deterministic 32-bit FNV-1a integrity checksum (8 hex chars). */
export function computeIntegrityTag(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).toUpperCase().padStart(8, "0");
}

export function buildProgressSummary(
  progress: ProgressState,
  pupilName: string,
  band: ClassBand = progress.classBand,
  today?: string,
): ProgressSummary {
  const worlds: WorldReportRow[] = CURRICULUM_WORLDS.map((w) => {
    const topics = w.bandTopics[band] ?? [];
    const topicIds = topics.map((t) => t.id);
    const practiced =
      w.id === "exam-hall"
        ? Object.values(progress.topicMastery).filter((m) => m.band === band && m.attempts > 0).length
        : topicIds.filter((tid) => (progress.topicMastery[masteryKey(band, tid)]?.attempts ?? 0) > 0)
            .length;
    return {
      worldId: w.id,
      title: w.title.en,
      masteryPct: getWorldMasteryPct(progress, w.id, band, topicIds),
      practicedTopics: practiced,
      totalTopics:
        w.id === "exam-hall"
          ? CURRICULUM_WORLDS.filter((cw) => cw.id !== "exam-hall").reduce(
              (acc, cw) => acc + cw.bandTopics[band].length,
              0,
            )
          : topicIds.length,
      stampEarned: progress.unlockedStamps.includes(`stamp:${w.id}:${band}`),
    };
  });

  const weakTopics: WeakTopicRow[] = progress.weakTopics
    .filter((wt) => wt.band === band)
    .sort((a, b) => b.missedCount - a.missedCount)
    .slice(0, 6)
    .map((wt) => {
      const resolved = resolveTopicLink(wt.topicId, wt.worldId, band, "en");
      return {
        worldId: wt.worldId,
        topicId: wt.topicId,
        worldTitle: resolved.worldTitle,
        topicLabel: resolved.label,
        href: resolved.href,
        missedCount: wt.missedCount,
      };
    });

  const practiceWorlds = worlds.filter((w) => w.worldId !== "exam-hall");
  const totalTopicsInBand = practiceWorlds.reduce((acc, w) => acc + w.totalTopics, 0);
  const readiness = getExamReadiness(progress, band, totalTopicsInBand, today);
  const dueReviewCount = getDueReviewTopics(progress, band, today).length;

  const overallMasteryPct = practiceWorlds.length
    ? Math.round(
        practiceWorlds.reduce((acc, w) => acc + w.masteryPct, 0) / practiceWorlds.length,
      )
    : 0;

  const practicedBands = CLASS_BANDS.filter((b) =>
    Object.values(progress.topicMastery).some((m) => m.band === b && m.attempts > 0),
  );

  const cleanName = pupilName.trim() || "Pupil";
  const stampsInBand = worlds.filter((w) => w.stampEarned).length;
  const sigInput = `${cleanName}|${band}|${progress.totalSolved}|${progress.totalSessions}|${stampsInBand}|${overallMasteryPct}`;
  const verificationTag = `SM-${computeIntegrityTag(sigInput).slice(0, 6)}`;

  return {
    pupilName: cleanName,
    band,
    bandLabel: CLASS_BAND_META[band].label.en,
    streakDays: getLiveStreakDays(progress, getTodayIsoDate()),
    chaptersMastered: getChapterMasteryCount(progress, band).mastered,
    chaptersPractised: getChapterMasteryCount(progress, band).practised,
    totalSolved: progress.totalSolved,
    totalSessions: progress.totalSessions,
    stampsInBand,
    overallMasteryPct,
    readinessGrade: readiness.gradeLabel,
    dueReviewCount,
    verificationTag,
    worlds,
    weakTopics,
    practicedBands,
  };
}

/** Short, friendly WhatsApp/SMS text (no emojis, CAST voice). */
export function buildShareText(summary: ProgressSummary, url?: string): string {
  const best = [...summary.worlds]
    .filter((w) => w.worldId !== "exam-hall")
    .sort((a, b) => b.masteryPct - a.masteryPct)[0];
  const lines = [
    `${summary.pupilName} is practising maths on SabiMaths (${summary.bandLabel} · ${summary.readinessGrade}).`,
    `${summary.totalSolved} solved · ${summary.streakDays}-day streak · ${summary.stampsInBand}/${summary.worlds.length} stamps · Ref ${summary.verificationTag}.`,
  ];
  if (best && best.masteryPct > 0) {
    lines.push(`Strongest stop: ${best.title} (${best.masteryPct}%).`);
  }
  lines.push(url ? `Play free, even offline: ${url}` : "Play free, even offline.");
  return lines.join("\n");
}

/**
 * Weekly parent digest for WhatsApp: what was done, one thing to work on, and a
 * direct link that opens a focused round on that topic.
 */
export function buildParentWeeklyText(summary: ProgressSummary, origin?: string): string {
  const base = origin ? origin.replace(/\/+$/, "") : "";
  const weak = summary.weakTopics[0];
  const lines = [
    `SabiMaths weekly update for ${summary.pupilName} (${summary.bandLabel})`,
    `Questions solved: ${summary.totalSolved} · Rounds: ${summary.totalSessions} · Streak: ${summary.streakDays} days`,
    `Exam readiness: ${summary.readinessGrade} (${summary.overallMasteryPct}% overall)`,
  ];
  if (summary.chaptersPractised > 0) {
    lines.push(`Class chapters: ${summary.chaptersMastered} mastered, ${summary.chaptersPractised} practised.`);
  }
  if (summary.dueReviewCount > 0) {
    lines.push(`Reviews due: ${summary.dueReviewCount} topic${summary.dueReviewCount === 1 ? "" : "s"} to refresh.`);
  }
  if (weak) {
    lines.push(`Work on this next: ${weak.topicLabel} (${weak.worldTitle}).`);
    lines.push(`Practise it: ${base}${weak.href}`);
  } else {
    lines.push("No weak topics right now. Well done!");
    if (base) lines.push(`Open SabiMaths: ${base}/`);
  }
  lines.push(`Ref ${summary.verificationTag}`);
  return lines.join("\n");
}

export function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const withPad = padded + "=".repeat((4 - (padded.length % 4)) % 4);
  const binary = atob(withPad);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function buildBackupCode(progress: ProgressState, pupil: PupilDraft): string {
  const payload = JSON.stringify({
    v: 2,
    savedAt: new Date().toISOString(),
    progress: sanitizeProgressState(progress),
    pupil: sanitizePupilDraft(pupil),
  });
  const encoded = toBase64Url(payload);
  const checksum = computeIntegrityTag(encoded);
  return `${BACKUP_CODE_V2_PREFIX}${encoded}.${checksum}`;
}

export function extractBackupCode(raw: string): string | null {
  if (raw.length > MAX_BACKUP_BYTES) return null;
  const v2 = raw.match(/SABI2\.[A-Za-z0-9_-]+\.[A-F0-9]{8}/i);
  if (v2) return v2[0];
  const v1 = raw.match(/SABI1\.[A-Za-z0-9_-]+/);
  return v1 ? v1[0] : null;
}

export function parseBackupCode(
  code: string,
): { progress: ProgressState; pupil: PupilDraft; savedAt: string | null } | null {
  if (typeof code !== "string" || code.length > MAX_BACKUP_BYTES) return null;
  const trimmed = code.replace(/\s+/g, "");

  let encodedPayload: string | null = null;
  if (trimmed.startsWith(BACKUP_CODE_V2_PREFIX)) {
    const rest = trimmed.slice(BACKUP_CODE_V2_PREFIX.length);
    const dotIdx = rest.lastIndexOf(".");
    if (dotIdx <= 0) return null;
    const body = rest.slice(0, dotIdx);
    const givenTag = rest.slice(dotIdx + 1).toUpperCase();
    if (computeIntegrityTag(body) !== givenTag) return null;
    encodedPayload = body;
  } else if (trimmed.startsWith(BACKUP_CODE_PREFIX)) {
    encodedPayload = trimmed.slice(BACKUP_CODE_PREFIX.length);
  } else {
    return null;
  }

  try {
    const decoded = fromBase64Url(encodedPayload);
    if (decoded.length > MAX_BACKUP_BYTES) return null;
    const json = JSON.parse(decoded);
    if (
      !json ||
      typeof json !== "object" ||
      (json.v !== 1 && json.v !== 2) ||
      !json.progress
    ) {
      return null;
    }
    return {
      progress: sanitizeProgressState(json.progress),
      pupil: sanitizePupilDraft(json.pupil),
      savedAt: typeof json.savedAt === "string" ? json.savedAt : null,
    };
  } catch {
    return null;
  }
}
