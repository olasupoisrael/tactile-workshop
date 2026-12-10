// src/lib/class-practice/syllabus/index.ts
// Every class syllabus, section by section. Pages that need only one class
// should use loadSyllabus (./load) so the other classes are not downloaded.
import { FM1_SYLLABUS } from "./fm1";
import { FM2_SYLLABUS } from "./fm2";
import { FM3_SYLLABUS } from "./fm3";
import { JSS1_SYLLABUS } from "./jss1";
import { JSS2_SYLLABUS } from "./jss2";
import { JSS3_SYLLABUS } from "./jss3";
import { P1_SYLLABUS } from "./p1";
import { P2_SYLLABUS } from "./p2";
import { P3_SYLLABUS } from "./p3";
import { P4_SYLLABUS } from "./p4";
import { P5_SYLLABUS } from "./p5";
import { P6_SYLLABUS } from "./p6";
import { SS1_SYLLABUS } from "./ss1";
import { SS2_SYLLABUS } from "./ss2";
import { SS3_SYLLABUS } from "./ss3";
import type { Syllabus } from "./types";

export { PER_SECTION, generateSyllabus } from "./generate";
export type { MadeQuestion, Maker, Syllabus, SyllabusChapter, SyllabusSection } from "./types";

export const SYLLABI: readonly Syllabus[] = [
  P1_SYLLABUS,
  P2_SYLLABUS,
  P3_SYLLABUS,
  P4_SYLLABUS,
  P5_SYLLABUS,
  P6_SYLLABUS,
  JSS1_SYLLABUS,
  JSS2_SYLLABUS,
  JSS3_SYLLABUS,
  SS1_SYLLABUS,
  SS2_SYLLABUS,
  SS3_SYLLABUS,
  FM1_SYLLABUS,
  FM2_SYLLABUS,
  FM3_SYLLABUS,
];
