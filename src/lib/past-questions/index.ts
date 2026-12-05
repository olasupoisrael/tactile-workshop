// src/lib/past-questions/index.ts
// Query helpers for the exam question bank, plus a converter so bank items can
// run inside the Exam Hall CBT like any generated problem.
import type { GeneratedProblem } from "@/lib/curriculum/types";
import type { ClassBand, SecondaryFocus } from "@/lib/progress-storage";
import type { ExamPaperId } from "@/lib/exam-formats";
import {
  CLASS_LEVEL_META,
  describeClassItem,
  getClassQuestions,
  type ClassQuestion,
} from "@/lib/class-practice";
import { PAST_QUESTION_BANK } from "./bank";
import { hashString } from "./shuffle";
import { EXAM_BOARD_LABELS, type BankItem, type ExamBoard, type PastQuestion } from "./types";

export { PAST_QUESTION_BANK, EXAM_BOARD_LABELS };
export type { ExamBoard, PastQuestion };

export const EXAM_BOARD_BAND: Record<ExamBoard, ClassBand> = {
  "common-entrance": "p4_6",
  bece: "jss",
  waec: "sss",
  neco: "sss",
  jamb: "sss",
};

export type BankTrack = "core" | "further";

export function trackOf(q: PastQuestion): BankTrack {
  return q.track ?? "core";
}

export function getBankQuestions(filter?: { exam?: ExamBoard; topic?: string; track?: BankTrack }): PastQuestion[] {
  return PAST_QUESTION_BANK.filter(
    (q) =>
      (!filter?.exam || q.exam === filter.exam) &&
      (!filter?.topic || q.topic === filter.topic) &&
      (!filter?.track || trackOf(q) === filter.track),
  );
}

export function getBankTopics(exam: ExamBoard, track?: BankTrack): string[] {
  return Array.from(new Set(getBankQuestions({ exam, track }).map((q) => q.topic))).sort();
}

/** True when a board has Further Maths items, so the bank can show a Core / Further switch. */
export function hasFurtherTrack(exam: ExamBoard): boolean {
  return PAST_QUESTION_BANK.some((q) => q.exam === exam && q.track === "further");
}

export function getBankBoards(): ExamBoard[] {
  return (Object.keys(EXAM_BOARD_LABELS) as ExamBoard[]).filter(
    (b) => PAST_QUESTION_BANK.some((q) => q.exam === b),
  );
}

export function describeSource(q: PastQuestion): string {
  if (q.source === "official") {
    return `${EXAM_BOARD_LABELS[q.exam]} ${q.year ?? ""}${q.paper ? ` ${q.paper}` : ""}${q.number ? `, Q${q.number}` : ""}`.trim();
  }
  return `${EXAM_BOARD_LABELS[q.exam]}${q.track === "further" ? " Further Maths" : ""}-style practice`;
}

const OPTION_IDS = ["a", "b", "c", "d"] as const;

function itemToProblem(
  q: BankItem,
  meta: { band: ClassBand; track?: BankTrack; topicId: string; tag: string },
): GeneratedProblem {
  const both = (text: string) => ({ en: text, pcm: text });
  return {
    instanceId: `bank-${q.id}`,
    worldId: "exam-hall",
    hostId: "mr-bello",
    band: meta.band,
    track: meta.band === "sss" ? (meta.track ?? "core") : undefined,
    topicId: meta.topicId,
    nerdcTag: meta.tag,
    topicLabel: both(q.topic),
    prompt: both(q.prompt),
    hint: both(q.steps[0] ?? ""),
    workingSteps: {
      en: q.tip ? [...q.steps, `Quick trick: ${q.tip}`] : q.steps,
      pcm: q.tip ? [...q.steps, `Quick trick: ${q.tip}`] : q.steps,
    },
    rightReaction: both("Correct!"),
    wrongReaction: both("Not quite. Check the worked steps."),
    ...(q.board ? { board: q.board } : {}),
    interaction: {
      kind: "choice",
      options: q.options.map((text, i) => ({ id: OPTION_IDS[i], text: both(text) })),
      correctId: OPTION_IDS[q.answerIndex],
    },
    displayAnswer: q.options[q.answerIndex],
  };
}

/** Wraps a bank item as a multiple-choice GeneratedProblem for the CBT runner. */
export function bankQuestionToProblem(q: PastQuestion): GeneratedProblem {
  return itemToProblem(q, {
    band: EXAM_BOARD_BAND[q.exam],
    track: trackOf(q),
    topicId: `bank-${q.exam}${q.track === "further" ? "-further" : ""}`,
    tag: describeSource(q),
  });
}

/** Wraps a class-practice item for the CBT runner. */
export function classQuestionToProblem(q: ClassQuestion): GeneratedProblem {
  return itemToProblem(q, {
    band: CLASS_LEVEL_META[q.level].band,
    track: q.track,
    topicId: `class-${q.level}${q.track === "further" ? "-further" : ""}`,
    tag: describeClassItem(q),
  });
}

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
