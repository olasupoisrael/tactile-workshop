// src/lib/class-practice/syllabus/ss1.ts
// SSS 1 Core Mathematics, in the chapter and section order of Learn Africa's
// New Concept Mathematics SS 1 teacher's guide. The guide gives no term split,
// so its 20 chapters are split 7 / 7 / 6 in book order.
import {
  SS1_CONSTRUCTIONS,
  SS1_LOGIC_1,
  SS1_LOGIC_2,
  SS1_PARALLELOGRAMS,
  SS1_QUADS_LOCI,
  SS1_TRIANGLES_POLYGONS,
} from "./ss1-logic-geometry";
import {
  SS1_INDICES,
  SS1_LOGARITHMS,
  SS1_MODULAR,
  SS1_NUMBER_BASES,
  SS1_QUADRATICS,
  SS1_SETS_1,
  SS1_SETS_2,
  SS1_VARIATION,
} from "./ss1-number";
import {
  SS1_PLANE_MENSURATION,
  SS1_SOLIDS,
  SS1_STATISTICS_1,
  SS1_STATISTICS_2,
  SS1_TRIG_GRAPHS,
  SS1_TRIG_RATIOS,
} from "./ss1-trig-mensuration";
import { withExtras } from "./extras";
import { SS1_EXTRA_GEOMETRY } from "./ss1-extra-geometry";
import { SS1_EXTRA_NUMBER } from "./ss1-extra-number";
import { SS1_EXTRA_REASONING } from "./ss1-extra-reasoning";
import { SS1_EXTRA_TRIG } from "./ss1-extra-trig";
import type { Syllabus } from "./types";

export const SS1_SYLLABUS: Syllabus = {
  level: "ss1",
  track: "core",
  source: "New Concept Mathematics SS 1 (Learn Africa)",
  chapters: withExtras([
    SS1_NUMBER_BASES,
    SS1_MODULAR,
    SS1_INDICES,
    SS1_LOGARITHMS,
    SS1_SETS_1,
    SS1_SETS_2,
    SS1_VARIATION,
    SS1_QUADRATICS,
    SS1_LOGIC_1,
    SS1_LOGIC_2,
    SS1_CONSTRUCTIONS,
    SS1_QUADS_LOCI,
    SS1_TRIANGLES_POLYGONS,
    SS1_PARALLELOGRAMS,
    SS1_TRIG_RATIOS,
    SS1_TRIG_GRAPHS,
    SS1_PLANE_MENSURATION,
    SS1_SOLIDS,
    SS1_STATISTICS_1,
    SS1_STATISTICS_2,
  ], {
    ...SS1_EXTRA_NUMBER,
    ...SS1_EXTRA_REASONING,
    ...SS1_EXTRA_GEOMETRY,
    ...SS1_EXTRA_TRIG,
  }),
};
