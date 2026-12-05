// src/lib/past-questions/index.ts
// Query helpers for the exam question bank, plus a converter so bank items can
// run inside the Exam Hall CBT like any generated problem.
import type { GeneratedProblem } from "@/lib/curriculum/types";
import type { ClassBand } from "@/lib/progress-storage";
import type { ExamPaperId } from "@/lib/exam-formats";
import { PAST_QUESTION_BANK } from "./bank";
import { EXAM_BOARD_LABELS, type ExamBoard, type PastQuestion } from "./types";

export { PAST_QUESTION_BANK, EXAM_BOARD_LABELS };
export type { ExamBoard, PastQuestion };

export const EXAM_BOARD_BAND: Record<ExamBoard, ClassBand> = {
  "common-entrance": "p4_6",
  bece: "jss",
  waec: "sss",
  neco: "sss",
  jamb: "sss",
};

const PAPER_BOARDS: Partial<Record<ExamPaperId, readonly ExamBoard[]>> = {
  "common-entrance": ["common-entrance"],
  bece: ["bece"],
  waec: ["waec", "neco"],
  jamb: ["jamb"],
};

export function getBankQuestions(filter?: { exam?: ExamBoard; topic?: string }): PastQuestion[] {
  return PAST_QUESTION_BANK.filter(
    (q) => (!filter?.exam || q.exam === filter.exam) && (!filter?.topic || q.topic === filter.topic),
  );
}

export function getBankTopics(exam: ExamBoard): string[] {
  return Array.from(new Set(getBankQuestions({ exam }).map((q) => q.topic))).sort();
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
  return `${EXAM_BOARD_LABELS[q.exam]}-style practice`;
}

const OPTION_IDS = ["a", "b", "c", "d"] as const;

/** Wraps a bank item as a multiple-choice GeneratedProblem for the CBT runner. */
export function bankQuestionToProblem(q: PastQuestion): GeneratedProblem {
  const band = EXAM_BOARD_BAND[q.exam];
  const both = (text: string) => ({ en: text, pcm: text });
  return {
    instanceId: `bank-${q.id}`,
    worldId: "exam-hall",
    hostId: "mr-bello",
    band,
    track: band === "sss" ? "core" : undefined,
    topicId: `bank-${q.exam}`,
    nerdcTag: describeSource(q),
    topicLabel: both(q.topic),
    prompt: both(q.prompt),
    hint: both(q.steps[0] ?? ""),
    workingSteps: { en: q.steps, pcm: q.steps },
    rightReaction: both("Correct!"),
    wrongReaction: both("Not quite. Check the worked steps."),
    interaction: {
      kind: "choice",
      options: q.options.map((text, i) => ({ id: OPTION_IDS[i], text: both(text) })),
      correctId: OPTION_IDS[q.answerIndex],
    },
    displayAnswer: q.options[q.answerIndex],
  };
}

/** Bank items that belong in a given full paper (empty for quick mocks). */
export function getBankProblemsForPaper(paper: ExamPaperId, seed: number, limit: number): GeneratedProblem[] {
  const boards = PAPER_BOARDS[paper];
  if (!boards) return [];
  const pool = PAST_QUESTION_BANK.filter((q) => boards.includes(q.exam));
  // Deterministic shuffle so a retake shows a different order.
  const shuffled = [...pool].sort(
    (a, b) => hashString(`${a.id}:${seed}`) - hashString(`${b.id}:${seed}`),
  );
  return shuffled.slice(0, limit).map(bankQuestionToProblem);
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
