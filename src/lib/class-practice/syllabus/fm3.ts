// src/lib/class-practice/syllabus/fm3.ts
// SSS 3 Further Mathematics, in the chapter and section order of New Further
// Mathematics Project 3. Terms follow FMP_SCHEME: chapters 1–6, 7–11, 12–16.
// Every question is a SabiMaths original; the book sets the order only.
import { FM3_PART1 } from "./fm3-part1";
import { FM3_PART2 } from "./fm3-part2";
import { FM3_PART3 } from "./fm3-part3";
import { withExtras } from "./extras";
import { FM3_EXTRA_A } from "./fm3-extra-a";
import { FM3_EXTRA_B } from "./fm3-extra-b";
import { FM3_EXTRA_C } from "./fm3-extra-c";
import type { Syllabus } from "./types";

export const FM3_SYLLABUS: Syllabus = {
  level: "ss3",
  track: "further",
  source: "New Further Mathematics Project 3 (chapter and section order)",
  chapters: withExtras([...FM3_PART1, ...FM3_PART2, ...FM3_PART3], { ...FM3_EXTRA_A, ...FM3_EXTRA_B, ...FM3_EXTRA_C }),
};
