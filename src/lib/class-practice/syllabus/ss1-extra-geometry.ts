// src/lib/class-practice/syllabus/ss1-extra-geometry.ts
// More kinds of question for SSS 1 Chapters 11–14 (constructions, loci,
// triangle and polygon theorems, parallelograms), so every section there has
// at least three. Any question with numbers carries a diagram drawn to scale.
import { bisectorPointFigure, perpendicularFigure, quadAnglesFigure, transversalFigure, twoPointsFigure } from "@/lib/geometry/construction-figures";
import { crossingLinesFigure, isoscelesFigure, midpointFigure, parallelogramFigure, polygonCornerFigure, rightTriangleFigure, triangleAnglesFigure } from "@/lib/geometry/theorem-figures";
import { circleRadiusFigure } from "@/lib/geometry/mensuration-figures";
import { triangleFigure } from "@/lib/geometry/plane-figures";
import type { ExtraMakers } from "./extras";
import { num, options } from "./helpers";
import type { MadeQuestion } from "./types";

const four = (answer: string, others: readonly string[]): [string, string, string, string] =>
  [answer, ...others.filter((o) => o !== answer).slice(0, 3)] as [string, string, string, string];

/** A concept question picked from a bank, with the other answers in the bank as distractors. */
function bank(items: readonly { q: string; a: string; why: string; bad?: readonly string[] }[], pool: readonly string[]) {
  return (rng: { pick: <T>(xs: readonly T[]) => T; shuffle: <T>(xs: readonly T[]) => T[] }): MadeQuestion => {
    const it = rng.pick(items);
    const others = it.bad ?? rng.shuffle(pool.filter((p) => p !== it.a));
    return { prompt: it.q, options: four(it.a, others), steps: [it.why] };
  };
}

/** Corners of a triangle with BC = a, CA = b and AB = c (AB along the bottom), drawn to scale. */
function sidesToPoints(a: number, b: number, c: number): { A: [number, number]; B: [number, number]; C: [number, number] } {
  const x = (b * b + c * c - a * a) / (2 * c);
  return { A: [0, 0], B: [c, 0], C: [x, Math.sqrt(Math.max(0, b * b - x * x))] };
}

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [8, 15, 17],
  [9, 12, 15],
] as const;

// ---------- Chapter 11: Constructions ----------

const INSTRUMENT_POOL = ["A pair of compasses", "A protractor", "A ruler (straight edge)", "A set square", "A pair of dividers", "A sharp pencil"];

const ch11: ExtraMakers = {
  "11|Revision: construction instruments": [
    bank(
      [
        { q: "Which instrument is used to step off equal lengths along a line, or to transfer a length?", a: "A pair of dividers", why: "Dividers have two points and are used to measure and transfer lengths." },
        { q: "In a ruler-and-compasses construction, which instrument must NOT be used to measure the angles?", a: "A protractor", why: "A true construction uses only a ruler (straight edge) and a pair of compasses; a protractor is for checking afterwards." },
        { q: "Which instrument slides along a ruler to draw a line parallel to a given line?", a: "A set square", why: "Hold the ruler still and slide the set square along it: each edge stays parallel to where it started." },
        { q: "Why should the pencil in the compasses be sharp and the screw tight?", a: "So the radius does not change and the arcs are thin and exact", bad: ["So the arcs are darker", "So the protractor fits", "So the drawing is faster"], why: "A loose or blunt compass changes the radius and gives thick arcs, so points are not exact." },
      ],
      INSTRUMENT_POOL,
    ),
    bank(
      [
        { q: "Which angle is made by constructing an equilateral triangle with ruler and compasses?", a: "60°", why: "All three sides of an equilateral triangle are equal, so each angle is 180° ÷ 3 = 60°." },
        { q: "Bisecting a right angle gives which angle?", a: "45°", why: "Half of 90° is 45°." },
        { q: "Bisecting the angle of an equilateral triangle gives which angle?", a: "30°", why: "Half of 60° is 30°." },
        { q: "A right angle plus half a right angle gives which angle?", a: "135°", why: "90° + 45° = 135°." },
        { q: "A right angle plus the angle of an equilateral triangle gives which angle?", a: "150°", why: "90° + 60° = 150°." },
        { q: "Half of the sum of a right angle and the angle of an equilateral triangle gives which angle?", a: "75°", why: "(90° + 60°) ÷ 2 = 75°." },
      ],
      ["60°", "45°", "30°", "135°", "150°", "75°", "40°", "50°"],
    ),
  ],
  "11|Construction of parallel lines": [
    bank(
      [
        { q: "To draw a line through P parallel to AB with ruler and compasses, you draw any line through P cutting AB. What do you copy next?", a: "The angle at the crossing, as a corresponding angle at P", bad: ["The length of AB at P", "A right angle at P", "Half the angle at P"], why: "If the corresponding angles are equal, the two lines are parallel." },
        { q: "Two lines are cut by a transversal. Which of these proves the lines are parallel?", a: "A pair of alternate angles are equal", bad: ["A pair of vertically opposite angles are equal", "Two angles on a straight line add up to 180°", "The transversal is longer than the lines"], why: "Equal alternate (or corresponding) angles, or co-interior angles adding up to 180°, prove the lines are parallel. Vertically opposite angles are always equal, so they prove nothing." },
      ],
      [],
    ),
    (rng) => {
      const a = rng.int(5, 16) * 5;
      const co = 180 - a;
      return {
        prompt: `A transversal cuts two lines. One angle is ${a}° and its co-interior angle on the other line is x. For the lines to be parallel, what must x be?`,
        figure: transversalFigure(a, "co-interior", `${a}°`),
        options: options(`${co}°`, [`${a}°`, `${90 - (a % 90)}°`, `${360 - a}°`], (k) => `${co + 5 * k}°`),
        steps: ["Co-interior angles between parallel lines add up to 180°.", `x = 180° − ${a}° = ${co}°.`],
      };
    },
  ],
  "11|Construction of perpendicular lines": [
    bank(
      [
        { q: "To draw the perpendicular from a point P to a line AB, you first draw an arc centre P. What must the arc do?", a: "Cut the line AB at two points", bad: ["Touch AB at one point only", "Pass through P", "Miss the line AB"], why: "The arc cuts AB at two points; arcs of equal radius from those two points then meet below the line, and the line through P and that meeting point is the perpendicular." },
        { q: "What is the shortest distance from a point to a line?", a: "The length of the perpendicular from the point to the line", bad: ["The length of any slanting line to it", "The distance along the line", "Half the length of the line"], why: "The perpendicular is shorter than any slanting line, because the slanting line is the hypotenuse of a right-angled triangle." },
        { q: "To construct a perpendicular at a point P ON a line, which angle are you really constructing at P?", a: "A right angle", bad: ["An angle of 60°", "An angle of 45°", "A straight angle"], why: "A perpendicular makes a right angle (90°) with the line." },
      ],
      [],
    ),
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      return {
        prompt: `P is ${c} cm from A, and the perpendicular from P meets the line AB at N, ${b} cm from P. How far is N from A?`,
        figure: perpendicularFigure(a, b, { pa: `${c} cm`, an: "?", pn: `${b} cm` }),
        options: options(`${a} cm`, [`${c + b} cm`, `${c - b} cm`, `${num(Math.sqrt(c * c + b * b), 1)} cm`], (k) => `${a + k} cm`),
        steps: ["PNA is a right-angled triangle with the right angle at N and hypotenuse PA.", `AN² = ${c}² − ${b}² = ${c * c - b * b}.`, `AN = ${a} cm.`],
      };
    },
  ],
  "11|Bisecting a line segment (the perpendicular bisector)": [
    bank(
      [
        { q: "When bisecting a line segment AB with compasses, how wide should you open the compasses?", a: "More than half of AB", bad: ["Exactly half of AB", "Less than half of AB", "Any width, it does not matter"], why: "Arcs from A and B must cross above and below AB, so each radius must be more than half of AB." },
        { q: "Every point on the perpendicular bisector of AB is …", a: "the same distance from A as from B", bad: ["closer to A than to B", "on the line AB", "the same distance from AB as from A"], why: "That is why the bisector is the locus of points equidistant from A and B." },
      ],
      [],
    ),
    (rng) => {
      const h = rng.pick([3, 4, 5, 6, 8, 12]);
      const pairs: Record<number, readonly number[]> = { 3: [8], 4: [6], 5: [24], 6: [16], 8: [12, 30], 12: [10, 18] };
      const ab = rng.pick(pairs[h]);
      const pa = Math.sqrt((ab / 2) ** 2 + h * h);
      return {
        prompt: `P is on the perpendicular bisector of AB and PA = ${pa} cm. P is ${h} cm from AB. Find the length of AB.`,
        figure: bisectorPointFigure(ab, h, { ab: "?", h: `${h} cm`, pa: `${pa} cm` }),
        options: options(`${ab} cm`, [`${ab / 2} cm`, `${pa + h} cm`, `${2 * pa} cm`], (k) => `${ab + 2 * k} cm`),
        steps: ["The bisector meets AB at its mid-point M at a right angle.", `AM² = ${pa}² − ${h}² = ${(ab / 2) ** 2}, so AM = ${ab / 2} cm.`, `AB = 2 × AM = ${ab} cm.`],
      };
    },
  ],
  "11|Construction of triangles": [
    bank(
      [
        { q: "Which of these sets of data does NOT fix one single triangle?", a: "Three angles", bad: ["Three sides", "Two sides and the angle between them", "Two angles and a side"], why: "Triangles with the same three angles can be any size, so three angles alone do not fix one triangle." },
        { q: "To construct a triangle from its three sides, after drawing the base, what do you do?", a: "Draw arcs from each end of the base with the other two lengths as radii", bad: ["Measure the base angles with a protractor", "Bisect the base", "Draw a perpendicular from the middle of the base"], why: "The third corner is where the two arcs cross." },
        { q: "Why can no triangle be constructed when one side is longer than the other two put together?", a: "The arcs from the ends of the longest side never meet", bad: ["The angles would be too small", "The triangle would be too big to draw", "Only right-angled triangles can be drawn"], why: "Any two sides of a triangle must add up to more than the third side, or the two arcs cannot reach each other." },
      ],
      [],
    ),
  ],
};

// ---------- Chapter 12: Quadrilaterals and loci ----------

const ch12: ExtraMakers = {
  "12|Construction of quadrilaterals": [
    (rng) => {
      const a = rng.int(14, 22) * 5;
      const b = rng.int(14, 22) * 5;
      const d = rng.int(14, 22) * 5;
      const c = 360 - a - b - d;
      return {
        prompt: `In a quadrilateral ABCD, angle A = ${a}°, angle B = ${b}° and angle C = ${c}°. Find angle D.`,
        figure: quadAnglesFigure(a, b, c, [`${a}°`, `${b}°`, `${c}°`, "?"]),
        options: options(`${d}°`, [`${180 - d}°`, `${540 - a - b - c}°`, `${d + 10}°`], (k) => `${d + 5 * k}°`),
        steps: ["The angles of a quadrilateral add up to 360°.", `D = 360° − ${a}° − ${b}° − ${c}° = ${d}°.`],
      };
    },
  ],
  "12|Loci: meaning and types of locus": [
    bank(
      [
        { q: "What is the locus of a point that is always the same distance from two crossing lines?", a: "The pair of lines bisecting the angles between them", bad: ["A circle through the crossing point", "A line parallel to one of them", "A single point"], why: "Each point on an angle bisector is the same distance from both arms of the angle." },
        { q: "What is the locus of the tip of a door handle as the door opens?", a: "An arc of a circle centred on the hinge", bad: ["A straight line", "A parallel line", "A perpendicular bisector"], why: "The handle stays a fixed distance from the hinge, so it moves along an arc." },
        { q: "What is the locus of the centre of a wheel rolling along flat ground?", a: "A straight line parallel to the ground", bad: ["A circle", "A curve that goes up and down", "A single point"], why: "The centre is always one radius above the ground." },
      ],
      [],
    ),
  ],
  "12|Intersection of loci": [
    (rng) => {
      const ab = rng.int(6, 12);
      const r = rng.pick([Math.floor(ab / 2) - 1, ab / 2, Math.ceil(ab / 2) + 1, ab].filter((v) => v > 0));
      const n = 2 * r > ab ? 2 : 2 * r === ab ? 1 : 0;
      return {
        prompt: `A and B are ${ab} cm apart. How many points are ${r} cm from A and also equidistant from A and B?`,
        figure: twoPointsFigure(ab, r, { ab: `${ab} cm`, r: `${r} cm` }),
        options: four(String(n), ["0", "1", "2", "Infinitely many"]),
        steps: ["Equidistant from A and B: the perpendicular bisector of AB, which is half of AB from A at its nearest.", `It is ${ab / 2} cm from A at the mid-point. A circle of radius ${r} cm round A meets it at ${n} point${n === 1 ? "" : "s"}.`],
      };
    },
    (rng) => {
      const r = rng.int(2, 6);
      return {
        prompt: `A goat is tied by a rope ${r} m long to a peg O. It must also stay on a straight path that runs through O. On how many points of that line can it stand with the rope tight?`,
        figure: circleRadiusFigure(`${r} m`),
        options: four("2", ["1", "0", "4"]),
        steps: [`With the rope tight, the goat is on the circle of radius ${r} m round O.`, "A line through the centre cuts the circle at two points."],
      };
    },
  ],
};

// ---------- Chapter 13: Triangles and polygons ----------

const ch13: ExtraMakers = {
  "13|Angles on a straight line, at a point and vertically opposite angles": [
    (rng) => {
      const a = rng.int(7, 16) * 5;
      const y = 180 - a;
      return {
        prompt: `Two straight lines cross. One angle is ${a}°. Find the angle next to it, marked y.`,
        figure: crossingLinesFigure(a, { aoc: `${a}°`, cob: "y" }),
        options: options(`${y}°`, [`${a}°`, `${360 - a}°`, `${90 - (a % 90)}°`], (k) => `${y + 5 * k}°`),
        steps: ["Next-door angles on a straight line add up to 180°.", `y = 180° − ${a}° = ${y}°.`],
      };
    },
  ],
  "13|Angle sum of a triangle and the exterior angle theorem": [
    (rng) => {
      const A = rng.int(6, 14) * 5;
      const B = rng.int(6, Math.min(14, 32 - A / 5)) * 5;
      const ext = A + B;
      return {
        prompt: `In triangle ABC, the exterior angle at C is ${ext}° and angle A = ${A}°. Find angle B.`,
        figure: triangleAnglesFigure(A, B, { A: `${A}°`, B: "?", ext: `${ext}°` }),
        options: options(`${B}°`, [`${180 - ext}°`, `${ext + A}°`, `${180 - A}°`], (k) => `${B + 5 * k}°`),
        steps: ["An exterior angle equals the sum of the two interior opposite angles.", `${ext}° = ${A}° + B, so B = ${B}°.`],
      };
    },
  ],
  "13|Pythagoras' theorem": [
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      const m = c > 13 ? 1 : rng.int(1, 2);
      return {
        prompt: `A ladder ${c * m} m long leans against a wall. Its foot is ${a * m} m from the wall. How high up the wall does it reach?`,
        figure: rightTriangleFigure(b * m, a * m, { ab: "?", bc: `${a * m} m`, ac: `${c * m} m` }),
        options: options(`${b * m} m`, [`${(c - a) * m} m`, `${(c + a) * m} m`, `${num(Math.sqrt((c * c + a * a) * m * m), 1)} m`], (k) => `${b * m + k} m`),
        steps: ["The ladder is the hypotenuse.", `Height² = ${c * m}² − ${a * m}² = ${(b * m) ** 2}.`, `Height = ${b * m} m.`],
      };
    },
    (rng) => {
      const sets = [
        { s: [6, 8, 10], right: true },
        { s: [5, 12, 13], right: true },
        { s: [4, 5, 6], right: false },
        { s: [7, 8, 11], right: false },
        { s: [9, 40, 41], right: true },
        { s: [5, 6, 8], right: false },
      ];
      const t = rng.pick(sets);
      const [a, b, c] = t.s;
      return {
        prompt: `A triangle has sides ${a} cm, ${b} cm and ${c} cm. Is it right-angled?`,
        figure: triangleFigure(sidesToPoints(a, b, c), { a: `${a} cm`, b: `${b} cm`, c: `${c} cm` }),
        options: t.right
          ? [`Yes: ${a}² + ${b}² = ${c}²`, `No: ${a}² + ${b}² ≠ ${c}²`, `Yes: ${a} + ${b} > ${c}`, "No: the sides are all different"]
          : [`No: ${a}² + ${b}² ≠ ${c}²`, `Yes: ${a}² + ${b}² = ${c}²`, `Yes: ${a} + ${b} > ${c}`, "No: the sides are all different"],
        steps: [`Square the two shorter sides and add: ${a * a} + ${b * b} = ${a * a + b * b}.`, `${c}² = ${c * c}. ${t.right ? "They are equal, so the triangle is right-angled (converse of Pythagoras)." : "They are not equal, so it is not right-angled."}`],
        tip: "The figure is a sketch: decide from the numbers, not the picture.",
      };
    },
  ],
  "13|Isosceles and equilateral triangles": [
    (rng) => {
      const base = rng.int(8, 16) * 5;
      const apex = 180 - 2 * base;
      return {
        prompt: `In an isosceles triangle PQR, PQ = PR and the base angle at Q is ${base}°. Find the angle at P.`,
        figure: isoscelesFigure(apex, ["P", "Q", "R"], { apex: "?", base: `${base}°` }),
        options: options(`${apex}°`, [`${base}°`, `${180 - base}°`, `${90 - base / 2}°`], (k) => `${apex + 10 * k}°`),
        steps: ["The base angles of an isosceles triangle are equal, so R is also " + `${base}°.`, `P = 180° − 2 × ${base}° = ${apex}°.`],
      };
    },
  ],
  "13|Interior and exterior angles of polygons": [
    (rng) => {
      const n = rng.pick([5, 6, 8, 9, 10, 12]);
      const ext = 360 / n;
      return {
        prompt: `Each exterior angle of a regular polygon is ${ext}°. How many sides does it have?`,
        figure: polygonCornerFigure(n, `${ext}°`, "exterior"),
        options: options(String(n), [String(n + 1), String(180 / ext), String(n - 1)].map((s) => (Number.isInteger(Number(s)) ? s : String(n + 2))), (k) => String(n + k + 1)),
        steps: ["The exterior angles of any polygon add up to 360°.", `Number of sides = 360° ÷ ${ext}° = ${n}.`],
      };
    },
  ],
  "13|Congruent triangles": [
    bank(
      [
        { q: "Two triangles have two angles and a side of one equal to two angles and the matching side of the other. Which test shows they are congruent?", a: "ASA (or AAS)", why: "Two angles and a corresponding side fix the triangle: the ASA/AAS test." },
        { q: "Two right-angled triangles have equal hypotenuses and one other pair of equal sides. Which test shows they are congruent?", a: "RHS", why: "Right angle, Hypotenuse, Side: the RHS test." },
        { q: "Two triangles have all three sides equal, one to one. Which test shows they are congruent?", a: "SSS", why: "Three pairs of equal sides: the SSS test." },
        { q: "Which of these is NOT a test for congruent triangles?", a: "AAA", why: "Three equal angles only make the triangles similar (same shape), not necessarily the same size." },
      ],
      ["SAS", "SSS", "ASA (or AAS)", "RHS", "AAA"],
    ),
  ],
};

// ---------- Chapter 14: Parallelograms ----------

const ch14: ExtraMakers = {
  "14|Properties of a parallelogram": [
    (rng) => {
      const ao = rng.int(3, 9);
      const two = 2 * ao;
      return {
        prompt: `The diagonals of parallelogram ABCD meet at O. AO = ${ao} cm. Find AC.`,
        figure: parallelogramFigure(["A", "B", "C", "D"], { diagonals: { ao: `${ao} cm`, oc: "?" } }),
        options: options(`${two} cm`, [`${ao} cm`, `${ao / 2} cm`, `${ao + 2} cm`], (k) => `${two + k} cm`),
        steps: ["The diagonals of a parallelogram bisect each other, so OC = AO.", `AC = ${ao} + ${ao} = ${two} cm.`],
      };
    },
  ],
  "14|Opposite sides and angles of a parallelogram": [
    (rng) => {
      const k = rng.int(2, 4);
      const x = rng.int(Math.ceil(55 / k), Math.floor(70 / k)); // drawn angle A is about 62°
      const A = k * x;
      const B = 180 - A;
      return {
        prompt: `In parallelogram ABCD, angle A = ${k}x° and angle B = ${B}°. Find x.`,
        figure: parallelogramFigure(["A", "B", "C", "D"], { angles: [`${k}x°`, `${B}°`, undefined, undefined] }),
        options: options(String(x), [String(B / k), String((360 - B) / k), String(x + 5)].map((s) => (Number.isInteger(Number(s)) ? s : String(x + 10))), (j) => String(x + j)),
        steps: ["Next-door angles of a parallelogram add up to 180° (co-interior angles).", `${k}x + ${B} = 180, so ${k}x = ${A} and x = ${x}.`],
      };
    },
  ],
  "14|The mid-point theorem": [
    (rng) => {
      const mn = rng.int(3, 12);
      return {
        prompt: `M and N are the mid-points of AB and AC in triangle ABC. MN = ${mn} cm. Find BC.`,
        figure: midpointFigure({ mn: `${mn} cm`, bc: "?" }),
        options: options(`${2 * mn} cm`, [`${mn} cm`, `${mn / 2} cm`, `${3 * mn} cm`], (k) => `${2 * mn + k} cm`),
        steps: ["The line joining the mid-points of two sides is parallel to the third side and half as long.", `BC = 2 × ${mn} = ${2 * mn} cm.`],
      };
    },
  ],
};

export const SS1_EXTRA_GEOMETRY: ExtraMakers = { ...ch11, ...ch12, ...ch13, ...ch14 };

export { bank, four, TRIPLES };
