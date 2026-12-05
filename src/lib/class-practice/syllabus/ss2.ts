// src/lib/class-practice/syllabus/ss2.ts
// SSS 2 Core Mathematics, in the chapter and section order of Learn Africa's
// New Concept Mathematics SS 2 teacher's guide. The guide gives no term split,
// so its 18 chapters are split 6 / 6 / 6 in book order.
import { SS2_APPROXIMATION, SS2_GRADIENT, SS2_QUADRATICS, SS2_SEQUENCES, SS2_SIMULTANEOUS } from "./ss2-algebra";
import { SS2_LOGS_CHAPTER } from "./ss2-logs";
import type { Syllabus } from "./types";

export const SS2_SYLLABUS: Syllabus = {
  level: "ss2",
  track: "core",
  source: "New Concept Mathematics SS 2 (Learn Africa)",
  chapters: [SS2_LOGS_CHAPTER, SS2_APPROXIMATION, SS2_SEQUENCES, SS2_QUADRATICS, SS2_SIMULTANEOUS, SS2_GRADIENT],
};
