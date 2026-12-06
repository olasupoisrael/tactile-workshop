// src/lib/exam-paper-builder.ts
// Lazy-loaded CBT paper assembler combining curated past-question bank items,
// syllabus class-practice items, and generated world problems.

import { generateWorldSession, type GeneratedProblem } from "@/lib/curriculum";
import type { ExamPaperId } from "@/lib/exam-formats";
import { getBankProblemsForPaper } from "@/lib/past-questions";
import {
  getWeakTopicsForBand,
  type ClassBand,
  type SecondaryFocus,
} from "@/lib/progress-storage";

/**
 * Builds a paper of exactly `count` questions: exam-bank and class-practice
 * items, topped up with fresh generated questions from every world.
 */
export function buildExamPaper(params: {
  band: ClassBand;
  paperId: ExamPaperId;
  count: number;
  seed: number;
  weakTopics: ReturnType<typeof getWeakTopicsForBand>;
  secondaryFocus: SecondaryFocus;
}): GeneratedProblem[] {
  const { band, paperId, count, seed, weakTopics, secondaryFocus } = params;
  // Full papers: up to half from the exam bank and class practice. Quick
  // mocks: up to a third from the learner's class band.
  const bank = getBankProblemsForPaper(paperId, seed, Math.floor(count / (paperId === "quick" ? 3 : 2)), {
    band,
    focus: secondaryFocus,
  });
  const generated: GeneratedProblem[] = [];
  const seen = new Set<string>();
  for (let round = 0; generated.length < count - bank.length && round < 6; round++) {
    const batch = generateWorldSession("exam-hall", band, {
      seed: seed + round * 104729,
      weakTopics,
      count: count - bank.length - generated.length,
      secondaryFocus,
    });
    for (const p of batch) {
      const key = `${p.topicId}:${typeof p.prompt === "object" ? p.prompt.en : ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      generated.push({ ...p, instanceId: `${p.instanceId}-r${round}` });
      if (generated.length >= count - bank.length) break;
    }
  }
  // Interleave so bank items are spread through the paper.
  const paper: GeneratedProblem[] = [];
  const step = bank.length > 0 ? Math.max(1, Math.floor((bank.length + generated.length) / bank.length)) : 0;
  let b = 0;
  let g = 0;
  for (let i = 0; i < bank.length + generated.length; i++) {
    if (step > 0 && i % step === 0 && b < bank.length) paper.push(bank[b++]);
    else if (g < generated.length) paper.push(generated[g++]);
    else paper.push(bank[b++]);
  }
  return paper;
}
