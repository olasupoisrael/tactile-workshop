// src/lib/class-practice/syllabus/fm1.ts
// SSS 1 Further Mathematics, in the chapter and section order of New Further
// Mathematics Project 1. Terms follow FMP_SCHEME: chapters 1–7, 8–14, 15–20.
// Every question is a SabiMaths original; the book sets the order only.
import { withExtras } from "./extras";
import { FM1_EXTRA_A } from "./fm1-extra-a";
import { FM1_EXTRA_B } from "./fm1-extra-b";
import { FM1_EXTRA_C } from "./fm1-extra-c";
import { FM1_PART1 } from "./fm1-part1";
import { FM1_PART2 } from "./fm1-part2";
import type { Syllabus } from "./types";

export const FM1_SYLLABUS: Syllabus = {
  level: "ss1",
  track: "further",
  source: "New Further Mathematics Project 1 (chapter and section order)",
  chapters: withExtras([...FM1_PART1, ...FM1_PART2], { ...FM1_EXTRA_A, ...FM1_EXTRA_B, ...FM1_EXTRA_C }),
};
