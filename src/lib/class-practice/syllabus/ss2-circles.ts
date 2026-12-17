// src/lib/class-practice/syllabus/ss2-circles.ts
// SSS 2 Chapter 11 (New Concept Mathematics SS 2): circle theorems, one section
// per theorem, each with several kinds of question (find the angle, find x,
// two-step problems that mix theorems, lengths). WAEC Chief Examiners' reports
// name circle geometry as one of the most avoided and worst-answered topics,
// so this chapter gets more makers than most. Every diagram is drawn to the
// question's own numbers.
import type { Rng } from "@/lib/curriculum/types";
import { circleFigure, line, mark, square, tangentEnds } from "@/lib/geometry/circle-figures";
import type { P2 } from "@/lib/geometry/plane";
import { tangentChordFigure, tangentLengthFigure, twoTangentsFigure } from "@/lib/geometry/plane-figures";
import { num, options } from "./helpers";
import type { MadeQuestion, SyllabusChapter } from "./types";

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [6, 8, 10],
  [9, 12, 15],
  [12, 16, 20],
  [7, 24, 25],
] as const;

const DEG = 180 / Math.PI;
const deg = (n: number) => `${n}°`;
const degOpts = (answer: number, wrong: number[]) =>
  options(
    deg(answer),
    wrong.filter((w) => w > 0 && w < 360).map(deg),
    (k) => deg(answer + k * 2),
  );

/** "3x + 10", "2x − 5", "x + 4", "5x". */
export function lin(a: number, b: number): string {
  const ax = a === 1 ? "x" : `${a}x`;
  if (b === 0) return ax;
  return `${ax} ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
}

/** Two angle expressions (px + q)° and (rx + s)° with values va and vb at a whole x. */
function exprPair(rng: Rng, pairs: readonly (readonly [number, number])[], make: (x: number) => [number, number]) {
  const fits = (p: number, r: number, x: number) => {
    const [va, vb] = make(x);
    const q = va - p * x;
    const s = vb - r * x;
    return Math.abs(q) <= 60 && Math.abs(s) <= 60 && q !== 0 && s !== 0 && va > 0 && vb > 0 ? { p, q, r, s, x, va, vb } : undefined;
  };
  for (let t = 0; t < 60; t++) {
    const [p, r] = rng.pick(pairs);
    const hit = fits(p, r, rng.int(5, 30));
    if (hit) return hit;
  }
  // Rare: search every pair and x in order.
  for (const [p, r] of pairs) {
    for (let x = 5; x <= 40; x++) {
      const hit = fits(p, r, x);
      if (hit) return hit;
    }
  }
  throw new Error("exprPair: no whole-number pair fits");
}

/** Where chords AC and BD cross. */
function crossing(a: P2, c: P2, b: P2, d: P2): P2 {
  const r: P2 = [c[0] - a[0], c[1] - a[1]];
  const s: P2 = [d[0] - b[0], d[1] - b[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  const t = ((b[0] - a[0]) * s[1] - (b[1] - a[1]) * s[0]) / den;
  return [a[0] + t * r[0], a[1] + t * r[1]];
}

const onC = (d: number): P2 => [Math.cos(d / DEG), Math.sin(d / DEG)];

// ---------- Angles at the centre ----------

/** Arc AB at the bottom making 2x at O; C on the major arc. */
const centreSpec = (x: number, c: number) => ({ A: -90 - x, B: -90 + x, C: c });

const centreMakers = [
  (rng: Rng): MadeQuestion => {
    const x = rng.int(15, 80);
    const on = centreSpec(x, 90 + rng.int(-35, 35));
    const segs = [line("O", "A"), line("O", "B"), line("C", "A"), line("C", "B")];
    if (rng.next() < 0.5) {
      return {
        figure: circleFigure({ on, centre: true, segments: segs, angles: [mark("O", "A", "B", "?"), mark("C", "A", "B", deg(x))], nameDir: { O: 90 }, alt: "Circle with centre O; arc AB subtends angle AOB at the centre and angle ACB at C." }),
        prompt: `O is the centre of the circle. Arc AB subtends ${deg(x)} at the point C on the circumference. Find ∠AOB.`,
        options: degOpts(2 * x, [x, x / 2, 180 - x]),
        steps: ["The angle at the centre is twice the angle at the circumference on the same arc.", `∠AOB = 2 × ${x}° = ${2 * x}°.`],
        tip: "Centre angle = 2 × circumference angle, when both stand on the same arc.",
      };
    }
    return {
      figure: circleFigure({ on, centre: true, segments: segs, angles: [mark("O", "A", "B", deg(2 * x)), mark("C", "A", "B", "?")], nameDir: { O: 90 }, alt: "Circle with centre O; angle AOB at the centre and angle ACB at C on the major arc." }),
      prompt: `O is the centre of the circle and ∠AOB = ${2 * x}°. C is on the major arc. Find ∠ACB.`,
      options: degOpts(x, [2 * x, 180 - x, 4 * x]),
      steps: ["The angle at the circumference is half the angle at the centre on the same arc.", `∠ACB = ${2 * x}° ÷ 2 = ${x}°.`],
    };
  },
  // C on the minor arc: the angle stands on the major arc (reflex centre angle).
  (rng: Rng): MadeQuestion => {
    const x = rng.int(50, 80);
    const c = -90 + rng.int(-Math.floor(x / 3), Math.floor(x / 3));
    return {
      figure: circleFigure({
        on: { A: -90 - x, B: -90 + x, C: c },
        centre: true,
        segments: [line("O", "A"), line("O", "B"), line("C", "A"), line("C", "B")],
        angles: [mark("O", "A", "B", deg(2 * x)), mark("C", "A", "B", "?")],
        nameDir: { O: 90 },
        alt: "Circle with centre O; C lies on the minor arc AB.",
      }),
      prompt: `O is the centre of the circle and ∠AOB = ${2 * x}°. C is a point on the minor arc AB. Find ∠ACB.`,
      options: degOpts(180 - x, [x, 2 * x, 360 - 2 * x]),
      steps: [
        "C is on the minor arc, so ∠ACB stands on the major arc. Use the reflex angle at O.",
        `Reflex ∠AOB = 360° − ${2 * x}° = ${360 - 2 * x}°.`,
        `∠ACB = ${360 - 2 * x}° ÷ 2 = ${180 - x}°.`,
      ],
      tip: "Check which arc the angle faces. On the minor arc, halve the reflex angle.",
    };
  },
  // Isosceles triangle OAB: base angle → angle at the circumference, or back.
  (rng: Rng): MadeQuestion => {
    const y = rng.int(20, 70);
    const x = 90 - y;
    const on = centreSpec(x, 90 + rng.int(-30, 30));
    const segs = [line("O", "A"), line("O", "B"), line("A", "B"), line("C", "A"), line("C", "B")];
    if (rng.next() < 0.5) {
      return {
        figure: circleFigure({ on, centre: true, segments: segs, angles: [mark("A", "O", "B", deg(y)), mark("C", "A", "B", "?")], nameDir: { O: 90 }, alt: "Circle with centre O, triangle OAB and C on the major arc." }),
        prompt: `O is the centre of the circle and ∠OAB = ${y}°. C is on the major arc. Find ∠ACB.`,
        options: degOpts(x, [y, 180 - 2 * y, 2 * y]),
        steps: [
          `OA = OB (radii), so triangle OAB is isosceles and ∠OBA = ${y}°.`,
          `∠AOB = 180° − 2 × ${y}° = ${180 - 2 * y}°.`,
          `∠ACB = ${180 - 2 * y}° ÷ 2 = ${x}°.`,
        ],
        tip: "Two radii make an isosceles triangle. Look for it whenever O is joined to two points.",
      };
    }
    return {
      figure: circleFigure({ on, centre: true, segments: segs, angles: [mark("A", "O", "B", "?"), mark("C", "A", "B", deg(x))], nameDir: { O: 90 }, alt: "Circle with centre O, triangle OAB and C on the major arc." }),
      prompt: `O is the centre of the circle and ∠ACB = ${x}°, where C is on the major arc. Find ∠OAB.`,
      options: degOpts(y, [x, 2 * x, 180 - 2 * x]),
      steps: [`∠AOB = 2 × ${x}° = ${2 * x}° (angle at the centre).`, "OA = OB, so the base angles of triangle OAB are equal.", `∠OAB = (180° − ${2 * x}°) ÷ 2 = ${y}°.`],
    };
  },
  // Algebra: (ax + b)° at the centre, (cx + d)° at the circumference.
  (rng: Rng): MadeQuestion => {
    const e = exprPair(rng, [[3, 1], [5, 2], [4, 1], [5, 1]] as const, (x) => {
      const v = 15 + ((x * 7) % 60);
      return [2 * v, v];
    });
    const { p, q, r, s, x, vb } = e;
    const A = `(${lin(p, q)})°`;
    const C = `(${lin(r, s)})°`;
    return {
      figure: circleFigure({ on: centreSpec(vb, 90 + rng.int(-25, 25)), centre: true, segments: [line("O", "A"), line("O", "B"), line("C", "A"), line("C", "B")], angles: [mark("O", "A", "B", A), mark("C", "A", "B", C)], nameDir: { O: 90 }, alt: "Circle with centre O; angle AOB at the centre and angle ACB at C." }),
      prompt: `O is the centre of the circle. ∠AOB = ${A} and ∠ACB = ${C}, where C is on the major arc. Find x.`,
      options: options(String(x), [String(x + 5), String(Math.abs(q - s)), String(2 * x)], (k) => String(x + k)),
      steps: [
        "Angle at the centre = 2 × angle at the circumference.",
        `${lin(p, q)} = 2(${lin(r, s)}) = ${lin(2 * r, 2 * s)}.`,
        `${p - 2 * r === 1 ? "x" : `${p - 2 * r}x`} = ${2 * s - q}, so x = ${x}.`,
      ],
    };
  },
];

// ---------- Angle in a semicircle ----------

/** AB a horizontal diameter, C on the upper arc with ∠CAB = a. */
const semiOn = (a: number) => ({ A: 180, B: 0, C: 2 * a });
const semiSegs = [line("A", "B"), line("A", "C"), line("B", "C")];

const semicircleMakers = [
  (rng: Rng): MadeQuestion => {
    const a = rng.int(18, 72);
    const askB = rng.next() < 0.5;
    return askB
      ? {
          figure: circleFigure({ on: semiOn(a), centre: true, segments: semiSegs, angles: [mark("A", "B", "C", deg(a)), mark("B", "C", "A", "?")], nameDir: { O: 270 }, alt: "Circle with diameter AB and a point C on the circle." }),
          prompt: `AB is a diameter of a circle with centre O, and C is a point on the circle. ∠CAB = ${a}°. Find ∠CBA.`,
          options: degOpts(90 - a, [180 - a, a, 90 + a]),
          steps: ["The angle in a semicircle is 90°, so ∠ACB = 90°.", `Angles in a triangle add to 180°: ∠CBA = 180° − 90° − ${a}° = ${90 - a}°.`],
          tip: "Spot a diameter: the angle it subtends at the circle is always 90°.",
        }
      : {
          figure: circleFigure({ on: semiOn(a), centre: true, segments: semiSegs, angles: [mark("A", "B", "C", "?"), mark("B", "C", "A", deg(90 - a))], nameDir: { O: 270 }, alt: "Circle with diameter AB and a point C on the circle." }),
          prompt: `AB is a diameter of a circle with centre O, and C is on the circle. ∠ABC = ${90 - a}°. Find ∠BAC.`,
          options: degOpts(a, [90 + a, 180 - (90 - a), 2 * (90 - a)]),
          steps: ["∠ACB = 90° (angle in a semicircle).", `∠BAC = 180° − 90° − ${90 - a}° = ${a}°.`],
        };
  },
  // Name the angle itself.
  (rng: Rng): MadeQuestion => {
    const a = rng.int(20, 70);
    return {
      figure: circleFigure({ on: semiOn(a), centre: true, segments: semiSegs, angles: [mark("A", "B", "C", deg(a)), mark("C", "A", "B", "?")], nameDir: { O: 270 }, alt: "Circle with diameter AB and a point C on the circle." }),
      prompt: `O is the centre of the circle and AOB is a straight line. C is on the circle and ∠CAB = ${a}°. Find ∠ACB.`,
      options: degOpts(90, [180 - a, 90 - a, 2 * a]),
      steps: ["AOB passes through the centre, so AB is a diameter.", "The angle in a semicircle is a right angle: ∠ACB = 90°, whatever ∠CAB is."],
      tip: "The given angle is a distraction here: any angle standing on a diameter is 90°.",
    };
  },
  // Algebra: the two other angles add to 90°.
  (rng: Rng): MadeQuestion => {
    const e = exprPair(rng, [[2, 1], [3, 2], [2, 3], [4, 1], [3, 1]] as const, (x) => {
      const va = 20 + ((x * 11) % 50);
      return [va, 90 - va];
    });
    const { p, q, r, s, x, va } = e;
    const ea = `(${lin(p, q)})°`;
    const eb = `(${lin(r, s)})°`;
    return {
      figure: circleFigure({ on: semiOn(va), centre: true, segments: semiSegs, angles: [mark("A", "B", "C", ea), mark("B", "C", "A", eb)], nameDir: { O: 270 }, alt: "Circle with diameter AB and C on the circle." }),
      prompt: `AB is a diameter of a circle and C is on the circle. ∠CAB = ${ea} and ∠CBA = ${eb}. Find x.`,
      options: options(String(x), [String(Math.round((180 - q - s) / (p + r))), String(x + 5), String(2 * x)], (k) => String(x + k)),
      steps: [
        "∠ACB = 90° (angle in a semicircle), so the other two angles add to 90°.",
        `(${lin(p, q)}) + (${lin(r, s)}) = 90.`,
        `${lin(p + r, q + s)} = 90, so ${p + r}x = ${90 - q - s} and x = ${x}.`,
      ],
      tip: "Not 180°! The right angle at C already uses 90° of the triangle.",
    };
  },
  // Lengths: right angle at C, then Pythagoras.
  (rng: Rng): MadeQuestion => {
    const [a, b, c] = rng.pick(TRIPLES);
    const theta = Math.round(Math.atan(b / a) * DEG);
    const on = semiOn(theta);
    const kind = rng.int(0, 2);
    if (kind === 0) {
      return {
        figure: circleFigure({ on, segments: [line("A", "B", "?"), line("A", "C", `${a} cm`), line("B", "C", `${b} cm`)], angles: [], alt: "Circle with diameter AB and C on the circle." }),
        prompt: `AB is a diameter of a circle and C is a point on the circle. AC = ${a} cm and BC = ${b} cm. Find AB.`,
        options: options(`${c} cm`, [`${a + b} cm`, `${num(Math.sqrt(b * b - a * a), 2)} cm`, `${c / 2} cm`], (k) => `${c + k} cm`),
        steps: ["∠ACB = 90° (angle in a semicircle), so AB is the hypotenuse.", `AB² = ${a}² + ${b}² = ${a * a + b * b}.`, `AB = ${c} cm.`],
      };
    }
    if (kind === 1) {
      return {
        figure: circleFigure({ on, centre: true, segments: [line("A", "B"), line("O", "B", "r = ?", { side: -1 }), line("A", "C", `${a} cm`), line("B", "C", `${b} cm`)], angles: [], nameDir: { O: 270 }, alt: "Circle with centre O, diameter AB and C on the circle." }),
        prompt: `AB is a diameter of a circle with centre O, and C is on the circle. AC = ${a} cm and BC = ${b} cm. Find the radius of the circle.`,
        options: options(`${num(c / 2)} cm`, [`${c} cm`, `${num((a + b) / 2)} cm`, `${num(c / 4)} cm`], (k) => `${num(c / 2 + k)} cm`),
        steps: ["∠ACB = 90° (angle in a semicircle).", `AB = √(${a}² + ${b}²) = √${a * a + b * b} = ${c} cm.`, `Radius = ${c} ÷ 2 = ${num(c / 2)} cm.`],
        tip: "Pythagoras gives the diameter. Halve it for the radius.",
      };
    }
    return {
      figure: circleFigure({ on, segments: [line("A", "B", `${c} cm`), line("A", "C", "?"), line("B", "C", `${b} cm`)], angles: [], alt: "Circle with diameter AB and C on the circle." }),
      prompt: `AB is a diameter of a circle, ${c} cm long. C is on the circle and BC = ${b} cm. Find AC.`,
      options: options(`${a} cm`, [`${c - b} cm`, `${num(Math.sqrt(c * c + b * b), 2)} cm`, `${c + b} cm`], (k) => `${a + k} cm`),
      steps: ["∠ACB = 90° (angle in a semicircle), so AB is the hypotenuse.", `AC² = ${c}² − ${b}² = ${c * c - b * b}.`, `AC = ${a} cm.`],
    };
  },
  // Centre joined to C: isosceles triangle plus the right angle.
  (rng: Rng): MadeQuestion => {
    const y = 2 * rng.int(20, 70);
    return {
      figure: circleFigure({
        on: { A: 180, B: 0, C: y },
        centre: true,
        segments: [line("A", "B"), line("A", "C"), line("B", "C"), line("O", "C")],
        angles: [mark("O", "B", "C", deg(y)), mark("C", "A", "O", "?")],
        nameDir: { O: 270 },
        alt: "Circle with centre O and diameter AB; C on the circle is joined to A, B and O.",
      }),
      prompt: `AB is a diameter of a circle with centre O, and C is on the circle. ∠BOC = ${y}°. Find ∠ACO.`,
      options: degOpts(y / 2, [y, 90 - y / 2, 180 - y]),
      steps: [
        `OC = OB (radii), so ∠OCB = (180° − ${y}°) ÷ 2 = ${90 - y / 2}°.`,
        "∠ACB = 90° (angle in a semicircle).",
        `∠ACO = 90° − ${90 - y / 2}° = ${y / 2}°.`,
      ],
      tip: "Another way: ∠CAO = ½∠BOC (angle at the centre) and OA = OC, so ∠ACO = ∠CAO.",
    };
  },
  // Converse: a right angle on the circle means the hypotenuse is a diameter.
  (rng: Rng): MadeQuestion => {
    const [a, b, c] = rng.pick(TRIPLES);
    if (rng.next() < 0.5) {
      const phi = Math.atan2(b, a) * DEG;
      return {
        figure: circleFigure({
          on: { P: 180 + phi, Q: 360 - phi, R: phi, S: 180 - phi },
          segments: [line("P", "Q", `${a} cm`), line("Q", "R", `${b} cm`), line("R", "S"), line("S", "P"), line("P", "R", undefined, { dashed: true })],
          angles: [],
          alt: "Rectangle PQRS with all four corners on a circle, and the diagonal PR.",
        }),
        prompt: `A rectangle PQRS measures ${a} cm by ${b} cm, and all four corners lie on a circle. Find the radius of the circle.`,
        options: options(`${num(c / 2)} cm`, [`${c} cm`, `${num((a + b) / 2)} cm`, `${num(a * b / 4)} cm`], (k) => `${num(c / 2 + k)} cm`),
        steps: ["∠PQR = 90° stands on PR, so PR is a diameter (converse of the angle in a semicircle).", `PR = √(${a}² + ${b}²) = ${c} cm.`, `Radius = ${c} ÷ 2 = ${num(c / 2)} cm.`],
      };
    }
    const theta = Math.round(Math.atan(b / a) * DEG);
    return {
      figure: circleFigure({ on: { P: 180, Q: 0, R: 2 * theta }, segments: [line("P", "Q"), line("P", "R", `${a} cm`), line("Q", "R", `${b} cm`)], angles: [square("R", "P", "Q")], alt: "Right-angled triangle PQR with its corners on a circle." }),
      prompt: `Triangle PQR is right-angled at R, with PR = ${a} cm and QR = ${b} cm. Find the radius of the circle that passes through P, Q and R.`,
      options: options(`${num(c / 2)} cm`, [`${c} cm`, `${num((a + b - c) / 2)} cm`, `${num((a + b) / 2)} cm`], (k) => `${num(c / 2 + k)} cm`),
      steps: ["A right angle on a circle stands on a diameter, so PQ is a diameter.", `PQ = √(${a}² + ${b}²) = ${c} cm.`, `Radius = ${num(c / 2)} cm.`],
    };
  },
  // Which triangle?
  (rng: Rng): MadeQuestion => {
    const a = rng.int(25, 65);
    return {
      figure: circleFigure({ on: { P: 180, Q: 0, R: 2 * a }, centre: true, segments: [line("P", "Q"), line("P", "R"), line("Q", "R")], angles: [], nameDir: { O: 270 }, alt: "Circle with centre O, diameter PQ and R on the circle." }),
      prompt: "PQ is a diameter of a circle with centre O, and R is any point on the circle. Triangle PQR must be:",
      options: ["Right-angled at R", "Right-angled at P", "Isosceles with PR = QR", "Equilateral"],
      steps: ["The angle in a semicircle is 90°.", "∠PRQ stands on the diameter PQ, so the right angle is at R, the point on the circle."],
    };
  },
];

// ---------- Angles in the same segment ----------

const sameSegmentMakers = [
  (rng: Rng): MadeQuestion => {
    const x = rng.int(20, 75);
    return {
      figure: circleFigure({
        on: { A: -90 - x, B: -90 + x, C: 90 + rng.int(20, 50), D: 90 - rng.int(20, 50) },
        segments: [line("A", "B"), line("C", "A"), line("C", "B"), line("D", "A"), line("D", "B")],
        angles: [mark("C", "A", "B", deg(x)), mark("D", "A", "B", "?")],
        alt: "A, B, C and D on a circle, with C and D on the same side of chord AB.",
      }),
      prompt: `A, B, C and D lie on a circle, with C and D on the same side of AB. ∠ACB = ${x}°. Find ∠ADB.`,
      options: degOpts(x, [2 * x, 180 - x, 90 - x]),
      steps: ["∠ACB and ∠ADB stand on the same chord AB, in the same segment.", `Angles in the same segment are equal: ∠ADB = ${x}°.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const e = exprPair(rng, [[3, 2], [4, 3], [5, 3], [3, 1], [4, 2]] as const, (x) => {
      const v = 25 + ((x * 13) % 50);
      return [v, v];
    });
    const { p, q, r, s, x, va } = e;
    const ea = `(${lin(p, q)})°`;
    const eb = `(${lin(r, s)})°`;
    return {
      figure: circleFigure({
        on: { A: -90 - va, B: -90 + va, C: 145, D: 35 },
        segments: [line("A", "B"), line("C", "A"), line("C", "B"), line("D", "A"), line("D", "B")],
        angles: [mark("C", "A", "B", ea), mark("D", "A", "B", eb)],
        alt: "A, B, C and D on a circle, with C and D on the same side of chord AB.",
      }),
      prompt: `A, B, C and D lie on a circle, with C and D on the same side of AB. ∠ACB = ${ea} and ∠ADB = ${eb}. Find x.`,
      options: options(String(x), [String(Math.round((180 - q - s) / (p + r))), String(x + 4), String(x * 2)], (k) => String(x + k)),
      steps: ["Angles in the same segment are equal.", `${lin(p, q)} = ${lin(r, s)}.`, `${p - r === 1 ? "x" : `${p - r}x`} = ${s - q}, so x = ${x}.`],
    };
  },
  // Bow-tie: chords AC and BD cross at X.
  (rng: Rng): MadeQuestion => {
    const p = rng.int(25, 65);
    const q = rng.int(25, Math.min(65, 140 - p));
    const s = 180 - p - q;
    const A = 205;
    const on = { A, B: A + s, C: A + s + 2 * p, D: A + 2 * s + 2 * p };
    const X = crossing(onC(on.A), onC(on.C), onC(on.B), onC(on.D));
    return {
      figure: circleFigure({
        on,
        off: { X },
        segments: [line("A", "B"), line("C", "D"), line("A", "C"), line("B", "D")],
        angles: [mark("A", "B", "C", deg(p)), mark("C", "A", "D", deg(q)), mark("X", "D", "C", "?")],
        alt: "Chords AC and BD of a circle cross at X; AB and CD are joined.",
      }),
      prompt: `A, B, C and D lie on a circle. Chords AC and BD meet at X. ∠BAC = ${p}° and ∠ACD = ${q}°. Find ∠DXC.`,
      options: degOpts(180 - p - q, [p + q, 180 - p, 180 - q]),
      steps: [
        `∠BDC = ∠BAC = ${p}° (angles in the same segment, both on chord BC).`,
        `In triangle XDC: ∠DXC = 180° − ${p}° − ${q}° = ${180 - p - q}°.`,
      ],
      tip: "In a bow-tie, the two angles at the ends of the same chord are equal.",
    };
  },
  // Triangle ABC with D in the same segment as C.
  (rng: Rng): MadeQuestion => {
    const x = rng.int(30, 70);
    const y = rng.int(30, Math.min(70, 150 - x));
    const C = -90 + x + 2 * y;
    const D = (C + 270 - x) / 2;
    return {
      figure: circleFigure({
        on: { A: -90 - x, B: -90 + x, C, D },
        segments: [line("A", "B"), line("A", "C"), line("B", "C"), line("D", "A"), line("D", "B")],
        angles: [mark("D", "A", "B", deg(x)), mark("A", "C", "B", deg(y)), mark("B", "A", "C", "?")],
        alt: "Triangle ABC inscribed in a circle, with D on the circle on the same side of AB as C.",
      }),
      prompt: `A, B, C and D lie on a circle, with C and D on the same side of AB. ∠ADB = ${x}° and ∠CAB = ${y}°. Find ∠ABC.`,
      options: degOpts(180 - x - y, [x + y, 180 - y, 90 - y]),
      steps: [`∠ACB = ∠ADB = ${x}° (angles in the same segment).`, `In triangle ABC: ∠ABC = 180° − ${x}° − ${y}° = ${180 - x - y}°.`],
    };
  },
];

// ---------- Cyclic quadrilaterals ----------

/** Corners A, B, C, D anticlockwise from `start`, with the arcs AB, BC, CD, DA. */
function quadOn(start: number, arcs: readonly [number, number, number, number]) {
  const [w1, u, v] = arcs;
  return { A: start, B: start + w1, C: start + w1 + u, D: start + w1 + u + v };
}

/** Arcs giving ∠A = a (arcs BC + CD = 2a), each arc at least 30°. */
function arcsFor(rng: Rng, a: number): [number, number, number, number] {
  const u = rng.int(30, 2 * a - 30);
  const w1 = rng.int(30, 360 - 2 * a - 30);
  return [w1, u, 2 * a - u, 360 - 2 * a - w1];
}

const quadSegs = [line("A", "B"), line("B", "C"), line("C", "D"), line("D", "A")];

const cyclicMakers = [
  (rng: Rng): MadeQuestion => {
    const a = rng.int(55, 125);
    return {
      figure: circleFigure({ on: quadOn(200, arcsFor(rng, a)), shade: ["A", "B", "C", "D"], segments: quadSegs, angles: [mark("A", "D", "B", deg(a)), mark("C", "B", "D", "?")], alt: "Cyclic quadrilateral ABCD with all four corners on a circle." }),
      prompt: `ABCD is a cyclic quadrilateral with ∠DAB = ${a}°. Find ∠BCD.`,
      options: degOpts(180 - a, [a, 360 - a, 90 - (a % 90)]),
      steps: ["Opposite angles of a cyclic quadrilateral add up to 180°.", `∠BCD = 180° − ${a}° = ${180 - a}°.`],
      tip: "Opposite angles, not neighbouring ones, are supplementary.",
    };
  },
  (rng: Rng): MadeQuestion => {
    const a = rng.int(55, 125);
    const on = quadOn(200, arcsFor(rng, a));
    const Cp = onC(on.C);
    const Dp = onC(on.D);
    const dc = Math.hypot(Cp[0] - Dp[0], Cp[1] - Dp[1]);
    const E: P2 = [Cp[0] + ((Cp[0] - Dp[0]) / dc) * 0.6, Cp[1] + ((Cp[1] - Dp[1]) / dc) * 0.6];
    return {
      figure: circleFigure({ on, off: { E }, plain: ["E"], shade: ["A", "B", "C", "D"], segments: [...quadSegs, line("C", "E", undefined, { dashed: true })], angles: [mark("A", "D", "B", deg(a)), mark("C", "B", "E", "?")], alt: "Cyclic quadrilateral ABCD with side DC produced to E." }),
      prompt: `ABCD is a cyclic quadrilateral with ∠DAB = ${a}°. Side DC is produced to E. Find the exterior angle ∠BCE.`,
      options: degOpts(a, [180 - a, 90, 2 * a > 180 ? 360 - 2 * a : 2 * a]),
      steps: ["The exterior angle of a cyclic quadrilateral equals the interior opposite angle.", `∠BCE = ∠DAB = ${a}°.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const e = exprPair(rng, [[3, 2], [2, 1], [4, 1], [3, 1], [5, 2]] as const, (x) => {
      const va = 60 + ((x * 17) % 60);
      return [va, 180 - va];
    });
    const { p, q, r, s, x, va } = e;
    const ea = `(${lin(p, q)})°`;
    const ec = `(${lin(r, s)})°`;
    return {
      figure: circleFigure({ on: quadOn(200, arcsFor(rng, va)), shade: ["A", "B", "C", "D"], segments: quadSegs, angles: [mark("A", "D", "B", ea), mark("C", "B", "D", ec)], alt: "Cyclic quadrilateral ABCD." }),
      prompt: `ABCD is a cyclic quadrilateral. ∠A = ${ea} and the opposite angle ∠C = ${ec}. Find x.`,
      options: options(String(x), [String(Math.round((360 - q - s) / (p + r))), String(x + 5), String(x * 2)], (k) => String(x + k)),
      steps: ["Opposite angles of a cyclic quadrilateral add up to 180°.", `(${lin(p, q)}) + (${lin(r, s)}) = 180.`, `${lin(p + r, q + s)} = 180, so ${p + r}x = ${180 - q - s} and x = ${x}.`],
    };
  },
  // Centre angle, then the cyclic quadrilateral.
  (rng: Rng): MadeQuestion => {
    const a = rng.int(35, 80);
    return {
      figure: circleFigure({
        on: { A: 90 + rng.int(-25, 25), B: -90 + a, C: -90, D: -90 - a },
        centre: true,
        shade: ["A", "B", "C", "D"],
        segments: [...quadSegs, line("O", "B"), line("O", "D")],
        angles: [mark("O", "B", "D", deg(2 * a)), mark("C", "B", "D", "?", { radius: 14 })],
        nameDir: { O: 90 },
        alt: "Cyclic quadrilateral ABCD in a circle with centre O; O is joined to B and D.",
      }),
      prompt: `ABCD is a cyclic quadrilateral in a circle with centre O. ∠BOD = ${2 * a}°, with A on the major arc. Find ∠BCD.`,
      options: degOpts(180 - a, [a, 2 * a, 360 - 2 * a]),
      steps: [`∠BAD = ${2 * a}° ÷ 2 = ${a}° (angle at the centre is twice the angle at the circumference).`, `∠BCD = 180° − ${a}° = ${180 - a}° (opposite angles of a cyclic quadrilateral).`],
    };
  },
  // Two angles given, find another.
  (rng: Rng): MadeQuestion => {
    const a = 2 * rng.int(30, 60);
    const b = 2 * rng.int(30, 60);
    const v = rng.int(Math.max(30, 2 * a + 2 * b - 330), Math.min(2 * a, 2 * b) - 30);
    const on = quadOn(200, [360 - 2 * a - 2 * b + v, 2 * a - v, v, 2 * b - v]);
    const askD = rng.next() < 0.5;
    return {
      figure: circleFigure({ on, shade: ["A", "B", "C", "D"], segments: quadSegs, angles: [mark("A", "D", "B", deg(a)), mark("B", "A", "C", deg(b)), askD ? mark("D", "C", "A", "?") : mark("C", "B", "D", "?")], alt: "Cyclic quadrilateral ABCD." }),
      prompt: `ABCD is a cyclic quadrilateral. ∠A = ${a}° and ∠B = ${b}°. Find ∠${askD ? "D" : "C"}.`,
      options: askD ? degOpts(180 - b, [180 - a, 360 - a - b, b]) : degOpts(180 - a, [180 - b, 360 - a - b, a]),
      steps: askD
        ? ["∠B and ∠D are opposite angles, so they add up to 180°.", `∠D = 180° − ${b}° = ${180 - b}°.`]
        : ["∠A and ∠C are opposite angles, so they add up to 180°.", `∠C = 180° − ${a}° = ${180 - a}°.`],
      tip: "Pair each angle with the one across the shape, not the one next to it.",
    };
  },
  // Diameter side: angle in a semicircle, then the cyclic quadrilateral.
  (rng: Rng): MadeQuestion => {
    const a = rng.int(20, 60);
    return {
      figure: circleFigure({
        on: { A: 180, B: 0, C: 2 * a, D: 90 + a },
        centre: true,
        shade: ["A", "B", "C", "D"],
        segments: [...quadSegs, line("A", "C")],
        angles: [mark("A", "B", "C", deg(a)), mark("D", "A", "C", "?")],
        nameDir: { O: 270 },
        alt: "Cyclic quadrilateral ABCD where AB is a diameter of the circle with centre O; diagonal AC is drawn.",
      }),
      prompt: `ABCD is a cyclic quadrilateral and AB is a diameter of the circle. ∠BAC = ${a}°. Find ∠ADC.`,
      options: degOpts(90 + a, [90 - a, 180 - a, 2 * a]),
      steps: ["∠ACB = 90° (angle in a semicircle).", `∠ABC = 180° − 90° − ${a}° = ${90 - a}°.`, `∠ADC = 180° − ${90 - a}° = ${90 + a}° (opposite angles of a cyclic quadrilateral).`],
      tip: "Two theorems in one: the diameter gives a right angle, then the cyclic quadrilateral finishes it.",
    };
  },
];

// ---------- Tangents and the alternate segment ----------

const tangentMakers = [
  (rng: Rng): MadeQuestion => {
    const x = rng.int(25, 80);
    return {
      figure: tangentChordFigure(`${x}°`, "?", x),
      prompt: `TA is a tangent to a circle at A, and AB is a chord. ∠TAB = ${x}°. Find the angle AB subtends at a point C in the alternate segment.`,
      options: degOpts(x, [90 - x, 180 - x, 2 * x]),
      steps: ["Alternate segment theorem: the angle between a tangent and a chord equals the angle in the alternate segment.", `∠ACB = ${x}°.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const [a, b, c] = rng.pick(TRIPLES);
    return {
      figure: tangentLengthFigure(a, c, { r: `${a} cm`, op: `${c} cm`, pt: "?" }),
      prompt: `A tangent is drawn from a point P to a circle of radius ${a} cm. P is ${c} cm from the centre. Find the length of the tangent.`,
      options: options(`${b} cm`, [`${c - a} cm`, `${num(Math.sqrt(a * a + c * c), 1)} cm`, `${c + a} cm`], (k) => `${b + k} cm`),
      steps: ["The tangent is perpendicular to the radius at the point of contact.", `Tangent length = √(${c}² − ${a}²) = √${c * c - a * a} = ${b} cm.`],
      tip: "Radius ⟂ tangent: look for the right angle and use Pythagoras.",
    };
  },
  (rng: Rng): MadeQuestion => {
    const t = rng.int(4, 15);
    return {
      figure: twoTangentsFigure(`${t} cm`, "?"),
      prompt: `PA and PB are tangents from the same point P to a circle. PA = ${t} cm. Find PB.`,
      options: options(`${t} cm`, [`${2 * t} cm`, `${t / 2} cm`, "It cannot be found"], (k) => `${t + k} cm`),
      steps: ["Tangents from the same outside point to a circle are equal in length.", `PB = PA = ${t} cm.`],
    };
  },
  // Radius ⟂ tangent with a chord.
  (rng: Rng): MadeQuestion => {
    const x = rng.int(25, 75);
    const [T, S] = tangentEnds(-90);
    const atO = rng.next() < 0.5;
    return {
      figure: circleFigure({
        on: { A: -90, B: -90 + 2 * x },
        off: { S: [S[0], S[1]], T: [T[0], T[1]] },
        plain: ["S", "T"],
        centre: true,
        segments: [line("S", "T"), line("A", "B"), line("O", "A"), line("O", "B")],
        angles: [mark("A", "T", "B", deg(x), { radius: 34 }), atO ? mark("O", "A", "B", "?") : mark("A", "O", "B", "?", { radius: 20 })],
        nameDir: { A: 270 },
        alt: "Circle with centre O, tangent ST touching at A, and chord AB.",
      }),
      prompt: `ST is a tangent to the circle with centre O at A, and AB is a chord. ∠TAB = ${x}°. Find ${atO ? "∠AOB" : "∠OAB"}.`,
      options: atO ? degOpts(2 * x, [x, 180 - 2 * x, 90 - x]) : degOpts(90 - x, [x, 2 * x, 180 - x]),
      steps: atO
        ? ["OA ⟂ ST (radius meets tangent at 90°), so ∠OAB = 90° − " + `${x}° = ${90 - x}°.`, `OA = OB, so ∠OBA = ${90 - x}° too.`, `∠AOB = 180° − 2 × ${90 - x}° = ${2 * x}°.`]
        : ["The radius OA is perpendicular to the tangent: ∠OAT = 90°.", `∠OAB = 90° − ${x}° = ${90 - x}°.`],
      tip: "Whenever a tangent meets a radius, mark the 90° first.",
    };
  },
  // Two tangents from P.
  (rng: Rng): MadeQuestion => {
    const p = 2 * rng.int(20, 55);
    const h = p / 2;
    const P: P2 = [1 / Math.sin(h / DEG), 0];
    const kind = rng.int(0, 2);
    const ask = kind === 0 ? "∠AOB" : kind === 1 ? "∠PAB" : "∠OPA";
    const answer = kind === 0 ? 180 - p : kind === 1 ? 90 - h : h;
    const q = kind === 0 ? mark("O", "A", "B", "?") : kind === 1 ? mark("A", "P", "B", "?") : mark("P", "O", "A", "?", { radius: 46 });
    return {
      figure: circleFigure({
        on: { A: 90 - h, B: -(90 - h) },
        off: { P },
        centre: true,
        segments: [line("P", "A"), line("P", "B"), line("O", "A"), line("O", "B"), ...(kind === 1 ? [line("A", "B")] : []), ...(kind === 2 ? [line("O", "P", undefined, { dashed: true })] : [])],
        angles: [mark("P", "A", "B", deg(p)), q],
        nameDir: { O: 180, P: 0 },
        alt: "Two tangents PA and PB from P to a circle with centre O.",
      }),
      prompt: `PA and PB are tangents from P to a circle with centre O, and ∠APB = ${p}°. Find ${ask}.`,
      options: degOpts(answer, [p, 180 - p, 90 - h, h, 2 * p].filter((w) => w !== answer)),
      steps:
        kind === 0
          ? ["∠OAP = ∠OBP = 90° (radius ⟂ tangent).", `Angles in quadrilateral OAPB add to 360°: ∠AOB = 360° − 90° − 90° − ${p}° = ${180 - p}°.`]
          : kind === 1
            ? ["PA = PB (tangents from the same point), so triangle PAB is isosceles.", `∠PAB = (180° − ${p}°) ÷ 2 = ${90 - h}°.`]
            : ["OP bisects ∠APB (triangles OAP and OBP are congruent).", `∠OPA = ${p}° ÷ 2 = ${h}°.`],
    };
  },
  // Tangent at the end of a diameter.
  (rng: Rng): MadeQuestion => {
    const a = rng.int(20, 65);
    const [T, S] = tangentEnds(-90, 1.4);
    return {
      figure: circleFigure({
        on: { A: -90, B: 90, C: 90 - 2 * a },
        off: { S, T },
        plain: ["S", "T"],
        centre: true,
        segments: [line("S", "T"), line("A", "B"), line("A", "C"), line("B", "C")],
        angles: [mark("A", "B", "C", deg(a), { radius: 30 }), mark("A", "C", "T", "?", { radius: 20 })],
        nameDir: { A: 270, O: 180 },
        alt: "Circle with diameter AB; ST is the tangent at A and C is on the circle.",
      }),
      prompt: `AB is a diameter of a circle with centre O, and ST is the tangent at A. C is on the circle, on the same side of AB as T, and ∠BAC = ${a}°. Find ∠CAT.`,
      options: degOpts(90 - a, [a, 90 + a, 180 - a]),
      steps: ["AB passes through the centre, so it lies along the radius OA, which is perpendicular to the tangent: ∠BAT = 90°.", `∠CAT = 90° − ${a}° = ${90 - a}°.`],
      tip: `Check with the alternate segment: ∠CAT = ∠ABC, and ∠ABC = 90° − ${a}° because ∠ACB = 90° (angle in a semicircle).`,
    };
  },
  // Alternate segment, algebra.
  (rng: Rng): MadeQuestion => {
    const e = exprPair(rng, [[3, 2], [4, 3], [3, 1], [5, 3]] as const, (x) => {
      const v = 30 + ((x * 7) % 45);
      return [v, v];
    });
    const { p, q, r, s, x, va } = e;
    const et = `(${lin(p, q)})°`;
    const ec = `(${lin(r, s)})°`;
    return {
      figure: tangentChordFigure(et, ec, va),
      prompt: `TA is a tangent to a circle at A and AB is a chord. ∠TAB = ${et}, and C is a point in the alternate segment with ∠ACB = ${ec}. Find x.`,
      options: options(String(x), [String(Math.round((180 - q - s) / (p + r))), String(x + 3), String(2 * x)], (k) => String(x + k)),
      steps: ["Alternate segment theorem: ∠TAB = ∠ACB.", `${lin(p, q)} = ${lin(r, s)}.`, `${p - r === 1 ? "x" : `${p - r}x`} = ${s - q}, so x = ${x}.`],
    };
  },
  // Tangent with two chords: alternate segment on each side.
  (rng: Rng): MadeQuestion => {
    const x = rng.int(30, 70);
    const y = rng.int(30, Math.min(70, 150 - x));
    const [T, S] = tangentEnds(-90, 1.4);
    const askB = rng.next() < 0.5;
    return {
      figure: circleFigure({
        on: { A: -90, B: -90 + 2 * x, C: 270 - 2 * y },
        off: { S, T },
        plain: ["S", "T"],
        segments: [line("S", "T"), line("A", "B"), line("A", "C"), line("B", "C")],
        angles: [mark("A", "T", "B", deg(x)), mark("A", "S", "C", deg(y)), askB ? mark("B", "A", "C", "?") : mark("C", "A", "B", "?")],
        nameDir: { A: 270 },
        alt: "Tangent ST touching the circle at A, with chords AB and AC and the triangle ABC.",
      }),
      prompt: `TAS is a tangent to the circle at A, with B on the T side and C on the S side. ∠TAB = ${x}° and ∠SAC = ${y}°. Find ${askB ? "∠ABC" : "∠ACB"}.`,
      options: askB ? degOpts(y, [x, 180 - x - y, 90 - y]) : degOpts(x, [y, 180 - x - y, 90 - x]),
      steps: askB
        ? [`Alternate segment theorem with chord AC: ∠ABC = ∠SAC = ${y}°.`, `Check: ∠BAC = 180° − ${x}° − ${y}° = ${180 - x - y}°, and the triangle adds to 180°.`]
        : [`Alternate segment theorem with chord AB: ∠ACB = ∠TAB = ${x}°.`, `Check: ∠BAC = 180° − ${x}° − ${y}° = ${180 - x - y}°, and the triangle adds to 180°.`],
      tip: "Each chord's angle in the alternate segment sits opposite it, across the triangle.",
    };
  },
];

export const SS2_CIRCLE_THEOREMS: SyllabusChapter = {
  n: 11,
  title: "Circle theorems",
  term: 2,
  world: "tailor",
  sections: [
    { title: "Angles at the centre of a circle", makers: centreMakers },
    { title: "Angle in a semicircle", makers: semicircleMakers },
    { title: "Angles in the same segment of a circle", makers: sameSegmentMakers },
    { title: "Cyclic quadrilaterals", makers: cyclicMakers },
    { title: "Tangents and angles in the alternate segment", makers: tangentMakers },
  ],
};

// ---------- Secant and tangent from one outside point (Chapter 10) ----------

const SECANTS = [
  [4, 9],
  [3, 12],
  [4, 16],
  [5, 20],
  [9, 16],
  [8, 18],
  [6, 24],
  [4, 25],
] as const;

/** From P outside the circle: secant PAB and tangent PT, so PA × PB = PT². */
export function secantTangentMaker(rng: Rng): MadeQuestion {
  const [a, b] = rng.pick(SECANTS);
  const t = Math.sqrt(a * b);
  const half = (b - a) / 2;
  const R = half * 1.3;
  const h = Math.sqrt(R * R - half * half);
  const P: P2 = [(a + b) / 2, -h];
  const op = Math.hypot(P[0], P[1]);
  const phi = Math.atan2(P[1], P[0]);
  const alpha = Math.acos(R / op);
  const T: P2 = [R * Math.cos(phi + alpha), R * Math.sin(phi + alpha)];
  const askT = rng.next() < 0.6;
  const figure = {
    kind: "plane" as const,
    points: { O: [0, 0] as P2, A: [half, -h] as P2, B: [-half, -h] as P2, P, T },
    named: ["A", "B", "P", "T"],
    dots: ["A", "B", "P", "T"],
    circles: [{ c: "O", r: R }],
    segments: askT
      ? [line("P", "A", `${a} cm`), line("A", "B", `${b - a} cm`, { side: -1 as const }), line("P", "T", "?")]
      : [line("P", "A", "?"), line("A", "B", `${b - a} cm`, { side: -1 as const }), line("P", "T", `${num(t)} cm`)],
    alt: "From a point P outside a circle, the line PAB cuts the circle at A and B, and PT touches it at T.",
  };
  if (askT) {
    return {
      figure,
      prompt: `From a point P outside a circle, a line cuts the circle at A and B (A nearer to P), and PT is a tangent. PA = ${a} cm and AB = ${b - a} cm. Find PT.`,
      options: options(`${num(t)} cm`, [`${num(Math.sqrt(a * (b - a)), 2)} cm`, `${b} cm`, `${num((a + b) / 2)} cm`], (k) => `${num(t + k)} cm`),
      steps: [`PB = PA + AB = ${a} + ${b - a} = ${b} cm.`, "Tangent–secant theorem: PT² = PA × PB.", `PT² = ${a} × ${b} = ${a * b}, so PT = ${num(t)} cm.`],
      tip: "Use the WHOLE line PB, not just the chord AB.",
    };
  }
  return {
    figure,
    prompt: `From a point P outside a circle, a line cuts the circle at A and B (A nearer to P), and PT is a tangent of length ${num(t)} cm. AB = ${b - a} cm. Find PA.`,
    options: options(`${a} cm`, [`${b} cm`, `${num(t - (b - a) > 0 ? t - (b - a) : t / 2)} cm`, `${num(a + 1)} cm`], (k) => `${a + k + 1} cm`),
    steps: [
      "Tangent–secant theorem: PA × PB = PT².",
      `Let PA = x. Then x(x + ${b - a}) = ${a * b}, so x² + ${b - a}x − ${a * b} = 0.`,
      `(x − ${a})(x + ${b}) = 0, and a length is positive: PA = ${a} cm.`,
    ],
  };
}
