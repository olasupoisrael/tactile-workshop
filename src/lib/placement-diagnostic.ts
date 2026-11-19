// src/lib/placement-diagnostic.ts
// 3-minute adaptive placement engine: adjusts class band dynamically across 6
// questions spanning all 5 practice worlds to recommend the learner's real starting level.

import { generateWorldSession, type GeneratedProblem } from "@/lib/curriculum";
import {
  CLASS_BANDS,
  getSchoolPortalForBand,
  type ClassBand,
  type SchoolPortal,
  type WorldId,
} from "@/lib/progress-storage";

export const DIAGNOSTIC_QUESTION_COUNT = 6;

const PRACTICE_WORLDS: readonly Exclude<WorldId, "exam-hall">[] = [
  "motor-park",
  "market",
  "football",
  "workshop",
  "solar-lab",
  "tailor",
  "clinic",
];

export type DiagnosticRecord = {
  problem: GeneratedProblem;
  band: ClassBand;
  worldId: Exclude<WorldId, "exam-hall">;
  correct: boolean;
};

export type PlacementRecommendation = {
  recommendedBand: ClassBand;
  recommendedPortal: SchoolPortal;
  correctCount: number;
  totalCount: number;
  accuracyPct: number;
  strengths: Exclude<WorldId, "exam-hall">[];
  focusWorlds: Exclude<WorldId, "exam-hall">[];
  missedTopics: Array<{ worldId: Exclude<WorldId, "exam-hall">; band: ClassBand; topicId: string }>;
  summaryLine: string;
};

export function stepDiagnosticBand(current: ClassBand, wasCorrect: boolean): ClassBand {
  const idx = CLASS_BANDS.indexOf(current);
  const nextIdx = wasCorrect
    ? Math.min(CLASS_BANDS.length - 1, idx + 1)
    : Math.max(0, idx - 1);
  return CLASS_BANDS[nextIdx] ?? current;
}

export function generateDiagnosticQuestion(
  stepIndex: number,
  band: ClassBand,
  seedBase: number,
): GeneratedProblem {
  const worldId = PRACTICE_WORLDS[stepIndex % PRACTICE_WORLDS.length]!;
  const items = generateWorldSession(worldId, band, {
    seed: seedBase + stepIndex * 1009 + band.length * 43,
    count: 1,
    secondaryFocus: band === "sss" ? "core" : "all",
  });
  return items[0]!;
}

export function computePlacementRecommendation(
  records: readonly DiagnosticRecord[],
): PlacementRecommendation {
  const totalCount = Math.max(1, records.length);
  const correctCount = records.filter((r) => r.correct).length;
  const accuracyPct = Math.round((correctCount / totalCount) * 100);

  // Estimate highest consistently solved band index (0..3)
  let bandScoreSum = 0;
  let weightSum = 0;
  for (let i = 0; i < records.length; i++) {
    const rec = records[i]!;
    const bandIdx = CLASS_BANDS.indexOf(rec.band);
    const weight = i + 1; // later adaptive questions weigh more heavily
    const effectiveIdx = rec.correct ? bandIdx : Math.max(0, bandIdx - 0.8);
    bandScoreSum += effectiveIdx * weight;
    weightSum += weight;
  }

  const avgIdx = weightSum > 0 ? Math.round(bandScoreSum / weightSum) : 1;
  const clampedIdx = Math.max(0, Math.min(CLASS_BANDS.length - 1, avgIdx));
  const recommendedBand = CLASS_BANDS[clampedIdx] ?? "p4_6";
  const recommendedPortal = getSchoolPortalForBand(recommendedBand);

  const strengths = Array.from(
    new Set(records.filter((r) => r.correct).map((r) => r.worldId)),
  );
  const focusWorlds = Array.from(
    new Set(records.filter((r) => !r.correct).map((r) => r.worldId)),
  );
  const missedTopics = records
    .filter((r) => !r.correct)
    .map((r) => ({ worldId: r.worldId, band: r.band, topicId: r.problem.topicId }));

  const summaryLine =
    correctCount >= 5
      ? "Strong accuracy across domains — ready for challenging exam-grade drills."
      : correctCount >= 3
        ? "Solid footing! We placed you where you can build speed and close the gaps we spotted."
        : "Great starting checkpoint — we tuned your starting band so every step builds real confidence.";

  return {
    recommendedBand,
    recommendedPortal,
    correctCount,
    totalCount,
    accuracyPct,
    strengths,
    focusWorlds,
    missedTopics,
    summaryLine,
  };
}
