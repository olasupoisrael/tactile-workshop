// src/lib/past-questions/types.ts
// Shape of every item in the exam question bank. Items marked
// source "official" must carry the exam year, paper and question number so
// learners can cite them; "practice" items are SabiMaths originals written in
// the style of the paper.
import type { WorldId } from "@/lib/progress-storage";

export type ExamBoard = "waec" | "neco" | "jamb" | "bece" | "common-entrance";

export const EXAM_BOARD_LABELS: Record<ExamBoard, string> = {
  waec: "WAEC",
  neco: "NECO",
  jamb: "JAMB UTME",
  bece: "BECE",
  "common-entrance": "Common Entrance",
};

export type PastQuestion = {
  id: string;
  exam: ExamBoard;
  source: "official" | "practice";
  /** Required when source is "official". */
  year?: number;
  paper?: string;
  number?: number;
  topic: string;
  /** World whose practice rounds cover this topic. */
  worldId: WorldId;
  prompt: string;
  options: readonly [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  steps: readonly string[];
};
