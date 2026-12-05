// src/lib/class-practice/index.ts
// Query helpers for class-by-class practice (Primary 1 – SSS 3).
import { shuffleOptions } from "@/lib/past-questions/shuffle";
import type { ClassBand } from "@/lib/progress-storage";
import { PRIMARY_QUESTIONS } from "./primary";
import { SECONDARY_QUESTIONS } from "./secondary";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel, type ClassQuestion, type Term } from "./types";

export { CLASS_LEVELS, CLASS_LEVEL_META };
export type { ClassLevel, ClassQuestion, Term };

export const CLASS_QUESTIONS: readonly ClassQuestion[] = [...PRIMARY_QUESTIONS, ...SECONDARY_QUESTIONS].map(shuffleOptions);

export function getClassQuestions(filter: { level?: ClassLevel; term?: Term; topic?: string; band?: ClassBand } = {}): ClassQuestion[] {
  return CLASS_QUESTIONS.filter(
    (q) =>
      (!filter.level || q.level === filter.level) &&
      (!filter.term || q.term === filter.term) &&
      (!filter.topic || q.topic === filter.topic) &&
      (!filter.band || CLASS_LEVEL_META[q.level].band === filter.band),
  );
}

/** Topics for a class (optionally one term), in the order they are taught. */
export function getClassTopics(level: ClassLevel, term?: Term): string[] {
  return Array.from(new Set(getClassQuestions({ level, term }).map((q) => q.topic)));
}

export function describeClassItem(q: ClassQuestion): string {
  const termName = ["First", "Second", "Third"][q.term - 1];
  return `${CLASS_LEVEL_META[q.level].label}, ${termName} Term`;
}
