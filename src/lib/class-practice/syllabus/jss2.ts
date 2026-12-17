// src/lib/class-practice/syllabus/jss2.ts
// JSS 2 Mathematics, in the chapter and section order of Learn Africa's New
// Concept Mathematics JSS 2 teacher's guide (22 chapters, split 7 / 8 / 7).
import { J2C1, J2C2, J2C3, J2C4, J2C5, J2C6, J2C7, J2C8, J2C9, J2C10, J2C11 } from "./jss2-part1";
import { J2C12, J2C13, J2C14, J2C15, J2C16, J2C17, J2C18, J2C19, J2C20, J2C21, J2C22 } from "./jss2-part2";
import { withExtras } from "./extras";
import { JSS2_EXTRA_NUMBER } from "./jss2-extra-number";
import { JSS2_EXTRA_SHAPES } from "./jss2-extra-shapes";
import type { Syllabus } from "./types";

export const JSS2_SYLLABUS: Syllabus = {
  level: "jss2",
  track: "core",
  source: "New Concept Mathematics JSS 2 (Learn Africa)",
  chapters: withExtras(
    [J2C1, J2C2, J2C3, J2C4, J2C5, J2C6, J2C7, J2C8, J2C9, J2C10, J2C11, J2C12, J2C13, J2C14, J2C15, J2C16, J2C17, J2C18, J2C19, J2C20, J2C21, J2C22],
    { ...JSS2_EXTRA_NUMBER, ...JSS2_EXTRA_SHAPES },
  ),
};
