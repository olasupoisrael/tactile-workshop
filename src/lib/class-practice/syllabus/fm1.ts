// src/lib/class-practice/syllabus/fm1.ts
// SSS 1 Further Mathematics, in the chapter and section order of New Further
// Mathematics Project 1. Terms follow FMP_SCHEME: chapters 1–7, 8–14, 15–20.
// Every question is a SabiMaths original; the book sets the order only.
import { FM1_PART1 } from "./fm1-part1";
import { FM1_PART2 } from "./fm1-part2";
import type { Syllabus } from "./types";

export const FM1_SYLLABUS: Syllabus = {
  level: "ss1",
  track: "further",
  source: "New Further Mathematics Project 1 (chapter and section order)",
  chapters: [...FM1_PART1, ...FM1_PART2],
};
