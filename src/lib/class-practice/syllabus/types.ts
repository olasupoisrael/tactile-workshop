// src/lib/class-practice/syllabus/types.ts
// A class syllabus written out chapter by chapter and section by section, in
// the order of the class textbook's teacher's guide. Every section has one or
// more question makers: small functions that build a fresh question (new
// numbers each time) with its answer, wrong options from common mistakes,
// worked steps and, where it helps, board-style working.
import type { Rng } from "@/lib/curriculum/types";
import type { QuestionFigure } from "@/lib/geometry/figures";
import type { BoardWorking } from "@/lib/past-questions/types";
import type { WorldId } from "@/lib/progress-storage";
import type { ClassLevel, ClassTrack, Term } from "../types";

export type MadeQuestion = {
  prompt: string;
  /** Correct answer first; the options are shuffled later. */
  options: readonly [string, string, string, string];
  steps: readonly string[];
  tip?: string;
  board?: BoardWorking;
  /** Labelled diagram shown with the question. */
  figure?: QuestionFigure;
};

export type Maker = (rng: Rng) => MadeQuestion;

export type SyllabusSection = { title: string; makers: readonly Maker[] };

export type SyllabusChapter = {
  n: number;
  title: string;
  term: Term;
  world: WorldId;
  sections: readonly SyllabusSection[];
};

export type Syllabus = {
  level: ClassLevel;
  track: ClassTrack;
  /** The book or guide the chapter order comes from. */
  source: string;
  chapters: readonly SyllabusChapter[];
};
