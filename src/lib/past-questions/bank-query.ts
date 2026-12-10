// src/lib/past-questions/bank-query.ts
// Exam-bank lookups (boards, topics, questions). Kept apart from index.ts,
// which also pulls in class practice for the CBT, so the question bank page
// can load the exam bank without every class syllabus.
import type { ClassBand } from "@/lib/progress-storage";
import { PAST_QUESTION_BANK } from "./bank";
import { EXAM_BOARD_LABELS, type ExamBoard, type PastQuestion } from "./types";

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
