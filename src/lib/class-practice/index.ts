// src/lib/class-practice/index.ts
// Query helpers for class-by-class practice (Primary 1 – SSS 3).
import { shuffleOptions } from "@/lib/past-questions/shuffle";
import type { ClassBand } from "@/lib/progress-storage";
import { FMP_SCHEME, FURTHER_QUESTIONS, getFmpBlock } from "./further";
import { LOG_TABLE_QUESTIONS } from "./log-tables";
import { PRIMARY_QUESTIONS } from "./primary";
import { SECONDARY_QUESTIONS } from "./secondary";
import { SYLLABI, generateSyllabus } from "./syllabus";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel, type ClassQuestion, type ClassTrack, type Term } from "./types";

export { CLASS_LEVELS, CLASS_LEVEL_META };
export type { ClassLevel, ClassQuestion, ClassTrack, Term };

export const CLASS_QUESTIONS: readonly ClassQuestion[] = [
  ...PRIMARY_QUESTIONS,
  ...SECONDARY_QUESTIONS,
  ...LOG_TABLE_QUESTIONS,
  ...FURTHER_QUESTIONS,
].map(shuffleOptions);

const generatedCache = new Map<number, readonly ClassQuestion[]>();

/**
 * Questions made fresh from the section-by-section syllabi. Each seed gives a
 * new set of numbers; the same seed always gives the same questions.
 */
export function getGeneratedQuestions(seed = 1): readonly ClassQuestion[] {
  let out = generatedCache.get(seed);
  if (!out) {
    out = SYLLABI.flatMap((s) => generateSyllabus(s, seed)).map(shuffleOptions);
    if (generatedCache.size > 20) generatedCache.clear();
    generatedCache.set(seed, out);
  }
  return out;
}

/** Defaults to Core Maths and seed 1; pass track "further" for SSS Further Maths, or another seed for fresh numbers. */
export function getClassQuestions(
  filter: { level?: ClassLevel; term?: Term; topic?: string; band?: ClassBand; track?: ClassTrack; seed?: number } = {},
): ClassQuestion[] {
  const track = filter.track ?? "core";
  return [...getGeneratedQuestions(filter.seed ?? 1), ...CLASS_QUESTIONS].filter(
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

export { FMP_SCHEME, getFmpBlock, SYLLABI };

/** Which New Further Mathematics Project chapters a class (and term) covers, or undefined outside SSS. */
export function describeFmpScope(level: ClassLevel, term?: Term): string | undefined {
  const blocks = FMP_SCHEME.filter((b) => b.level === level && (term === undefined || b.term === term));
  if (blocks.length === 0) return undefined;
  const chapters = blocks.flatMap((b) => b.chapters);
  return `Follows New Further Mathematics Project ${blocks[0].book}, chapters ${chapters[0].n}–${chapters[chapters.length - 1].n}, in book order.`;
}
