// src/lib/class-practice/index.ts
// Query helpers for class-by-class practice (Primary 1 – SSS 3).
import type { ClassBand } from "@/lib/progress-storage";
import { FMP_SCHEME, getFmpBlock } from "./further";
import { CLASS_QUESTIONS, describeClassItem, generatedFor, hasClassFurther } from "./query";
import { SYLLABI } from "./syllabus";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel, type ClassQuestion, type ClassTrack, type Term } from "./types";

export { CLASS_LEVELS, CLASS_LEVEL_META, CLASS_QUESTIONS, describeClassItem, hasClassFurther };
export type { ClassLevel, ClassQuestion, ClassTrack, Term };

/**
 * Questions made fresh from the section-by-section syllabi, every class. Each
 * seed gives a new set of numbers; the same seed always gives the same questions.
 */
export function getGeneratedQuestions(seed = 1): readonly ClassQuestion[] {
  return SYLLABI.flatMap((s) => generatedFor(s, seed));
}

/** Defaults to Core Maths and seed 1; pass track "further" for SSS Further Maths, or another seed for fresh numbers. */
export function getClassQuestions(
  filter: { level?: ClassLevel; term?: Term; topic?: string; band?: ClassBand; track?: ClassTrack; seed?: number } = {},
): ClassQuestion[] {
  const track = filter.track ?? "core";
  // Only build the syllabi asked for: making every class takes a while on a phone.
  const made = SYLLABI.filter(
    (s) =>
      s.track === track &&
      (!filter.level || s.level === filter.level) &&
      (!filter.band || CLASS_LEVEL_META[s.level].band === filter.band),
  ).flatMap((s) => generatedFor(s, filter.seed ?? 1));
  return [...made, ...CLASS_QUESTIONS].filter(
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

export { FMP_SCHEME, getFmpBlock, SYLLABI };

/** Which New Further Mathematics Project chapters a class (and term) covers, or undefined outside SSS. */
export function describeFmpScope(level: ClassLevel, term?: Term): string | undefined {
  const blocks = FMP_SCHEME.filter((b) => b.level === level && (term === undefined || b.term === term));
  if (blocks.length === 0) return undefined;
  const chapters = blocks.flatMap((b) => b.chapters);
  return `Follows New Further Mathematics Project ${blocks[0].book}, chapters ${chapters[0].n}–${chapters[chapters.length - 1].n}, in book order.`;
}
