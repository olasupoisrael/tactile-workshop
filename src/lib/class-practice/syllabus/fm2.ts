// src/lib/class-practice/syllabus/fm2.ts
// SSS 2 Further Mathematics, in the chapter and section order of New Further
// Mathematics Project 2. Terms follow FMP_SCHEME: chapters 1–6, 7–12, 13–17.
// Every question is a SabiMaths original; the book sets the order only.
import { FM2_PART1 } from "./fm2-part1";
import { FM2_PART2 } from "./fm2-part2";
import type { Syllabus } from "./types";

export const FM2_SYLLABUS: Syllabus = {
  level: "ss2",
  track: "further",
  source: "New Further Mathematics Project 2 (chapter and section order)",
  chapters: [...FM2_PART1, ...FM2_PART2],
};
