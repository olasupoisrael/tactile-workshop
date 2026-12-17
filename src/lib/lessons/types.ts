// src/lib/lessons/types.ts
// Shape of a "See it first" lesson. One lesson teaches one class chapter, with
// one step per textbook section, in book order.
//
// How each step teaches (SabiMaths wording throughout; no book text is copied):
// - Think first: a quick guess before any formula (problems before
//   explanations, as Art of Problem Solving books do).
// - See it: a picture the learner moves (fold, unroll, drag a point round a
//   circle, turn a compass), so the result is seen before it is stated.
// - Why it works: a short argument in a few lines, so the formula is
//   discovered rather than memorised (the spirit of Lockhart's Measurement).
// - The formula or fact, written the way the class textbook writes it.
// - Try one: a fresh question with a labelled diagram, hints one at a time,
//   then the full board working.
// - Watch out: the slip WAEC examiners keep reporting for this kind of question.
import type { ClassLevel, ClassTrack } from "@/lib/class-practice/types";

/** Every interactive picture, by id. The lesson page loads only the ones a lesson uses. */
export const LESSON_VISUALS = [
  // SSS 1 solids
  "box-net",
  "cylinder-unroll",
  "cone-unroll",
  "coin-stack",
  "cylinder-play",
  "pour",
  "cube-split",
  "archimedes",
  "frustum",
  "composite",
  // SSS 1 constructions and loci
  "compass-circle",
  "construct-parallel",
  "construct-perpendicular",
  "bisect-line",
  "construct-angles",
  "construct-triangle",
  "quad-family",
  "construct-quad",
  "locus",
  "loci-meet",
  // SSS 1 theorems
  "crossing-lines",
  "triangle-sum",
  "pythagoras-squares",
  "isosceles",
  "polygon-angles",
  "congruence",
  "parallelogram",
  "midpoint",
  "equal-intercepts",
  // SSS 1 trigonometry
  "trig-ratios",
  "ladder",
  "find-angle",
  "complementary",
  "special-triangles",
  "ratio-to-triangle",
  "ratio-solutions",
  "trig-graph",
  // SSS 1 plane mensuration
  "area-shapes",
  "same-parallels",
  "arc-length",
  "sector-perimeter",
  "sector-area",
  "segment-area",
  // SSS 2 circles
  "chord-bisector",
  "crossing-chords",
  "centre-angle",
  "semicircle",
  "same-segment",
  "cyclic-quad",
  "tangent-lengths",
  "alternate-segment",
  // SSS 2 trigonometry
  "unit-circle",
  "sine-rule",
  "cosine-rule",
  "area-sine",
  // SSS 2 bearings
  "elevation",
  "compass",
  "journey",
  // SSS 3 longitude and latitude
  "globe",
  "lat-long",
  "parallel-radius",
  "meridian-distance",
  "parallel-distance",
  "over-pole",
  // SSS 3 coordinate geometry
  "coord-plane",
  "line-plot",
  "distance-grid",
  "midpoint-grid",
  "gradient-slope",
  "perp-lines",
  "point-gradient",
  // SSS 3 trig graphs
  "tan-graph",
  "graph-solve",
  // JSS 1 shapes, measurement and angles
  "angle-turn",
  "clock-angle",
  "triangle-types",
  "unit-ladder",
  "perimeter-walk",
  "circle-roll",
  "solid-faces",
  "cube-fill",
  "parallel-angles",
  // JSS 2
  "distance-time",
  "conversion-graph",
  "tessellate",
  "scale-drawing",
  // JSS 3
  "enlarge",
  "scale-grow",
  "ring-area",
  // Primary
  "measure-length",
  "shape-sides",
  "symmetry",
  "count-squares",
  "fill-jug",
] as const;

export type LessonVisual = (typeof LESSON_VISUALS)[number];

export type LessonStep = {
  /** Must match the syllabus section title, so "Try one" draws from that section. */
  section: string;
  short: string;
  think: { q: string; options: readonly string[]; answer: number; after: string };
  visuals: readonly LessonVisual[];
  why: readonly string[];
  /** KaTeX, one short line each so they fit a phone. */
  formulas: readonly string[];
  /** What the letters stand for. */
  key?: string;
  watch: string;
};

export type Lesson = {
  /** Also the URL: /learn/<id>. */
  id: string;
  title: string;
  chapterLabel: string;
  intro: string;
  /** One sentence for search results and link previews. */
  blurb: string;
  /** The class chapter this lesson follows, section by section. */
  level: ClassLevel;
  track: ClassTrack;
  chapter: number;
  /** Other chapters that revise the same work and link here too. */
  alsoFor?: readonly { level: ClassLevel; track: ClassTrack; n: number }[];
  steps: readonly LessonStep[];
};
