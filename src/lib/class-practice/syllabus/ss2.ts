// src/lib/class-practice/syllabus/ss2.ts
// SSS 2 Core Mathematics, in the chapter and section order of Learn Africa's
// New Concept Mathematics SS 2 teacher's guide. The guide gives no term split,
// so its 18 chapters are split 6 / 6 / 6 in book order.
import { SS2_APPROXIMATION, SS2_GRADIENT, SS2_QUADRATICS, SS2_SEQUENCES, SS2_SIMULTANEOUS } from "./ss2-algebra";
import { SS2_BEARINGS, SS2_CHORDS, SS2_CIRCLE_THEOREMS, SS2_SINE_COSINE } from "./ss2-geometry";
import { SS2_LOGS_CHAPTER } from "./ss2-logs";
import {
  SS2_CUMULATIVE,
  SS2_DISCRETE_STATS,
  SS2_GROUPED_STATS,
  SS2_HISTOGRAMS,
  SS2_PROBABILITY,
} from "./ss2-statistics";
import { SS2_ALGEBRAIC_FRACTIONS, SS2_INEQUALITIES, SS2_LOGIC } from "./ss2-reasoning";
import { withExtras } from "./extras";
import { SS2_EXTRA_ALGEBRA } from "./ss2-extra-algebra";
import { SS2_EXTRA_GEO_STATS } from "./ss2-extra-geo-stats";
import { SS2_EXTRA_REASONING } from "./ss2-extra-reasoning";
import type { Syllabus } from "./types";

export const SS2_SYLLABUS: Syllabus = {
  level: "ss2",
  track: "core",
  source: "New Concept Mathematics SS 2 (Learn Africa)",
  chapters: withExtras([
    SS2_LOGS_CHAPTER,
    SS2_APPROXIMATION,
    SS2_SEQUENCES,
    SS2_QUADRATICS,
    SS2_SIMULTANEOUS,
    SS2_GRADIENT,
    SS2_LOGIC,
    SS2_INEQUALITIES,
    SS2_ALGEBRAIC_FRACTIONS,
    SS2_CHORDS,
    SS2_CIRCLE_THEOREMS,
    SS2_SINE_COSINE,
    SS2_BEARINGS,
    SS2_HISTOGRAMS,
    SS2_DISCRETE_STATS,
    SS2_GROUPED_STATS,
    SS2_CUMULATIVE,
    SS2_PROBABILITY,
  ], {
    ...SS2_EXTRA_ALGEBRA,
    ...SS2_EXTRA_REASONING,
    ...SS2_EXTRA_GEO_STATS,
  }),
};
