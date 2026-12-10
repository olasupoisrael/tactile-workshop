// src/lib/past-questions/index.ts
// Query helpers for the exam question bank, plus a converter so bank items can
// run inside the Exam Hall CBT like any generated problem.
import type { GeneratedProblem } from "@/lib/curriculum/types";
import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import type { ExamPaperId } from "@/lib/exam-formats";
import { getClassQuestions } from "@/lib/class-practice";
import { PAST_QUESTION_BANK } from "./bank";
import { hashString } from "./shuffle";
import { EXAM_BOARD_LABELS, type ExamBoard, type PastQuestion } from "./types";

export { PAST_QUESTION_BANK, EXAM_BOARD_LABELS };
export type { ExamBoard, PastQuestion };

export {
  EXAM_BOARD_BAND,
  describeSource,
  getBankBoards,
  getBankQuestions,
  getBankTopics,
  hasFurtherTrack,
  trackOf,
  type BankTrack,
} from "./bank-query";
import { trackOf, type BankTrack } from "./bank-query";

export { bankQuestionToProblem, classQuestionToProblem } from "./to-problem";
import { bankQuestionToProblem, classQuestionToProblem } from "./to-problem";

function paperPool(paper: ExamPaperId, opts: { band?: ClassBand; focus?: SecondaryFocus }): GeneratedProblem[] {
  const bank = (boards: readonly ExamBoard[], track: BankTrack) =>
    PAST_QUESTION_BANK.filter((q) => boards.includes(q.exam) && trackOf(q) === track).map(bankQuestionToProblem);
  const classItems = (band: ClassBand, track: BankTrack = "core") =>
    getClassQuestions({ band, track }).map(classQuestionToProblem);
  switch (paper) {
    case "common-entrance":
      return [...bank(["common-entrance"], "core"), ...classItems("p4_6")];
    case "bece":
      return [...bank(["bece"], "core"), ...classItems("jss")];
    case "waec":
      return [...bank(["waec", "neco"], "core"), ...classItems("sss")];
    case "jamb":
      return [...bank(["jamb"], "core"), ...classItems("sss")];
    case "waec-further":
      return [...bank(["waec", "neco"], "further"), ...classItems("sss", "further")];
    case "quick":
      if (!opts.band) return [];
      if (opts.band === "sss" && opts.focus === "further") {
        return [...bank(["waec", "neco"], "further"), ...classItems("sss", "further")];
      }
      return classItems(opts.band);
  }
}

/**
 * Bank and class-practice items for a paper, in a seeded order so a retake
 * shows different questions. Quick mocks need the learner's band.
 */
export function getBankProblemsForPaper(
  paper: ExamPaperId,
  seed: number,
  limit: number,
  opts: { band?: ClassBand; focus?: SecondaryFocus } = {},
): GeneratedProblem[] {
  const pool = paperPool(paper, opts);
  const shuffled = [...pool].sort(
    (a, b) => hashString(`${a.instanceId}:${seed}`) - hashString(`${b.instanceId}:${seed}`),
  );
  return shuffled.slice(0, limit);
}
