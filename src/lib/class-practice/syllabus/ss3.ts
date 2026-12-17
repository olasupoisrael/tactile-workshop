// src/lib/class-practice/syllabus/ss3.ts
// SSS 3 Core Mathematics, in the chapter and section order of Learn Africa's
// New Concept Mathematics SS 3 teacher's guide. The guide gives no term split,
// so its 21 chapters are split 7 / 7 / 7 in book order. Chapter 22 (vectors
// and transformations) is a WAEC syllabus topic the guide leaves out; it goes
// in the third term.
import {
  SS3_EQUATIONS,
  SS3_FINANCE,
  SS3_LOGARITHMS,
  SS3_MATRICES,
  SS3_SOLIDS,
  SS3_SURDS,
  SS3_TRIG_GRAPHS,
} from "./ss3-part1";
import {
  SS3_BINARY_OPS,
  SS3_COORDINATES,
  SS3_DIFFERENTIATION,
  SS3_INEQUALITIES,
  SS3_INTEGRATION,
  SS3_LATITUDE,
  SS3_STRAIGHT_LINE,
} from "./ss3-part2";
import {
  SS3_CONSTRUCTIONS,
  SS3_FUNCTIONS,
  SS3_GRAPHS,
  SS3_MENSURATION,
  SS3_NUMBERS,
  SS3_SHAPES,
  SS3_STATISTICS,
} from "./ss3-part3";
import { withExtras } from "./extras";
import { SS3_EXTRA_ALGEBRA } from "./ss3-extra-algebra";
import { SS3_EXTRA_CALCULUS } from "./ss3-extra-calculus";
import { SS3_EXTRA_GEOMETRY } from "./ss3-extra-geometry";
import { SS3_EXTRA_GRAPHS } from "./ss3-extra-graphs";
import { SS3_VECTORS } from "./ss3-vectors";
import type { Syllabus } from "./types";

export const SS3_SYLLABUS: Syllabus = {
  level: "ss3",
  track: "core",
  source: "New Concept Mathematics SS 3 (Learn Africa)",
  chapters: withExtras(
    [
    SS3_SURDS,
    SS3_MATRICES,
    SS3_LOGARITHMS,
    SS3_FINANCE,
    SS3_EQUATIONS,
    SS3_TRIG_GRAPHS,
    SS3_SOLIDS,
    SS3_LATITUDE,
    SS3_COORDINATES,
    SS3_STRAIGHT_LINE,
    SS3_INEQUALITIES,
    SS3_DIFFERENTIATION,
    SS3_INTEGRATION,
    SS3_BINARY_OPS,
    SS3_FUNCTIONS,
    SS3_NUMBERS,
    SS3_GRAPHS,
    SS3_SHAPES,
    SS3_CONSTRUCTIONS,
    SS3_MENSURATION,
    SS3_STATISTICS,
    SS3_VECTORS,
    ],
    { ...SS3_EXTRA_ALGEBRA, ...SS3_EXTRA_GEOMETRY, ...SS3_EXTRA_CALCULUS, ...SS3_EXTRA_GRAPHS },
  ),
};
