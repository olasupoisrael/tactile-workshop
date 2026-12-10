// src/lib/class-practice/query.ts
// Class practice queries that work on one syllabus at a time. Nothing here
// imports the syllabi, so a page can load a single class (see syllabus/load)
// and still get the same questions, topics and order as getClassQuestions.
import { shuffleOptions } from "@/lib/past-questions/shuffle";
import { FURTHER_QUESTIONS } from "./further";
import { LOG_TABLE_QUESTIONS } from "./log-tables";
import { PRIMARY_QUESTIONS } from "./primary";
import { SECONDARY_QUESTIONS } from "./secondary";
import { generateSyllabus } from "./syllabus/generate";
import type { Syllabus } from "./syllabus/types";
import { CLASS_LEVEL_META, type ClassLevel, type ClassQuestion, type ClassTrack, type Term } from "./types";

/** Hand-written class questions (fixed numbers), across every class. */
export const CLASS_QUESTIONS: readonly ClassQuestion[] = [
  ...PRIMARY_QUESTIONS,
  ...SECONDARY_QUESTIONS,
  ...LOG_TABLE_QUESTIONS,
  ...FURTHER_QUESTIONS,
].map(shuffleOptions);

const generatedCache = new Map<string, readonly ClassQuestion[]>();

/**
 * Fresh questions for one syllabus. Each seed gives a new set of numbers; the
 * same seed always gives the same questions.
 */
export function generatedFor(s: Syllabus, seed = 1): readonly ClassQuestion[] {
  const key = `${s.level}:${s.track}:${seed}`;
  let out = generatedCache.get(key);
  if (!out) {
    out = generateSyllabus(s, seed).map(shuffleOptions);
    if (generatedCache.size > 60) generatedCache.clear();
    generatedCache.set(key, out);
  }
  return out;
}

/** Questions for one class and track (optionally one term): fresh ones first, then the hand-written ones. */
export function classQuestionsFrom(
  syllabus: Syllabus | undefined,
  filter: { level: ClassLevel; track?: ClassTrack; term?: Term; topic?: string; seed?: number },
): ClassQuestion[] {
  const track = filter.track ?? "core";
  const made = syllabus && syllabus.level === filter.level && syllabus.track === track ? generatedFor(syllabus, filter.seed ?? 1) : [];
  return [...made, ...CLASS_QUESTIONS].filter(
    (q) =>
      q.track === track &&
      q.level === filter.level &&
      (!filter.term || q.term === filter.term) &&
      (!filter.topic || q.topic === filter.topic),
  );
}

/** Topics for a class (optionally one term), in the order they are taught. */
export function classTopicsFrom(syllabus: Syllabus | undefined, level: ClassLevel, term?: Term, track?: ClassTrack): string[] {
  return Array.from(new Set(classQuestionsFrom(syllabus, { level, term, track }).map((q) => q.topic)));
}

/** Classes that have Further Maths practice (SSS 1–3). */
export function hasClassFurther(level: ClassLevel): boolean {
  return CLASS_QUESTIONS.some((q) => q.level === level && q.track === "further");
}

export function describeClassItem(q: ClassQuestion): string {
  const termName = ["First", "Second", "Third"][q.term - 1];
  return `${CLASS_LEVEL_META[q.level].label}${q.track === "further" ? " Further Maths" : ""}, ${termName} Term`;
}
