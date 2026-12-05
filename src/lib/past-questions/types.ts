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

/** Fields shared by exam-bank and class-practice items. */
export type BankItem = {
  id: string;
  topic: string;
  /** World whose practice rounds cover this topic. */
  worldId: WorldId;
  prompt: string;
  options: readonly [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  steps: readonly string[];
  /** Optional short method or trick (SabiMaths wording) shown after the worked steps. */
  tip?: string;
};

export type PastQuestion = BankItem & {
  exam: ExamBoard;
  source: "official" | "practice";
  /** WAEC Core (General) Mathematics or Further Mathematics. Defaults to core. */
  track?: "core" | "further";
  /** Required when source is "official". */
  year?: number;
  paper?: string;
  number?: number;
  /**
   * The mistake WAEC Chief Examiners keep reporting that this original
   * question is built to catch, in our own words. Shown after answering.
   */
  examinerNote?: string;
};
