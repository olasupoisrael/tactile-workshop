// src/lib/class-practice/index.ts
// Query helpers for class-by-class practice (Primary 1 – SSS 3).
import { shuffleOptions } from "@/lib/past-questions/shuffle";
import type { ClassBand } from "@/lib/progress-storage";
import { FURTHER_QUESTIONS } from "./further";
import { PRIMARY_QUESTIONS } from "./primary";
import { SECONDARY_QUESTIONS } from "./secondary";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel, type ClassQuestion, type ClassTrack, type Term } from "./types";

export { CLASS_LEVELS, CLASS_LEVEL_META };
export type { ClassLevel, ClassQuestion, ClassTrack, Term };

export const CLASS_QUESTIONS: readonly ClassQuestion[] = [...PRIMARY_QUESTIONS, ...SECONDARY_QUESTIONS, ...FURTHER_QUESTIONS].map(shuffleOptions);

/** Defaults to Core Maths; pass track "further" for SSS Further Maths. */
export function getClassQuestions(
  filter: { level?: ClassLevel; term?: Term; topic?: string; band?: ClassBand; track?: ClassTrack } = {},
): ClassQuestion[] {
  const track = filter.track ?? "core";
  return CLASS_QUESTIONS.filter(
    (q) =>
      q.track === track &&
      (!filter.level || q.level === filter.level) &&
      (!filter.term || q.term === filter.term) &&
      (!filter.topic || q.topic === filter.topic) &&
      (!filter.band || CLASS_LEVEL_META[q.level].band === filter.band),
  );
}

/** Topics for a class (optionally one term), in the order they are taught. */
export function getClassTopics(level: ClassLevel, term?: Term, track?: ClassTrack): string[] {
  return Array.from(new Set(getClassQuestions({ level, term, track }).map((q) => q.topic)));
}

/** Classes that have Further Maths practice (SSS 1–3). */
export function hasClassFurther(level: ClassLevel): boolean {
  return CLASS_QUESTIONS.some((q) => q.level === level && q.track === "further");
}

export function describeClassItem(q: ClassQuestion): string {
  const termName = ["First", "Second", "Third"][q.term - 1];
  return `${CLASS_LEVEL_META[q.level].label}${q.track === "further" ? " Further Maths" : ""}, ${termName} Term`;
}
