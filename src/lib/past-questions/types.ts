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
  /** Optional chalkboard-style working, laid out the way a teacher writes it on the board. */
  board?: BoardWorking;
};

/** One row of a board table. `line` draws the working line above the row; `answer` marks the result row. */
export type BoardRow = { c: readonly string[]; line?: boolean; answer?: boolean };

export type BoardWorking =
  /** A ruled table, e.g. the No. | Log | working layout for calculations with log tables. */
  | {
      kind: "table";
      headers: readonly string[];
      rows: readonly BoardRow[];
      note?: string;
      /** "place": a column sum (H | T | U), every column alike; default: the last column holds side notes. */
      layout?: "place";
    }
  /** Repeated division by the base, remainders down the side, read from the bottom up. */
  | { kind: "ladder"; n: number; base: number }
  /**
   * Line-by-line working as a teacher writes it: each line lined up on its = sign,
   * with a short side note saying what was done. Replaces the numbered steps on screen.
   */
  | { kind: "lines"; rows: readonly BoardLine[]; note?: string };

/**
 * One line of "lines" working. `l` is the left side (blank on a continuation line),
 * `rel` the sign between the sides (default "=", "" for none), `tag` a label such as
 * "(1)" or "(1) × 3", `note` the short side note. `line` rules a line above (as before
 * subtracting); `answer` marks the result.
 */
export type BoardLine = {
  tag?: string;
  l?: string;
  rel?: string;
  r: string;
  note?: string;
  line?: boolean;
  answer?: boolean;
};

/** Rows of a division ladder: each quotient with the remainder left by dividing the row above. */
export function ladderRows(n: number, base: number): { value: number; remainder: number | null }[] {
  const rows: { value: number; remainder: number | null }[] = [{ value: n, remainder: null }];
  let v = n;
  while (v > 0) {
    rows.push({ value: Math.floor(v / base), remainder: v % base });
    v = Math.floor(v / base);
  }
  return rows;
}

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
