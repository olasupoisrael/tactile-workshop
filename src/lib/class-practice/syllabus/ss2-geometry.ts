// src/lib/class-practice/syllabus/ss2-geometry.ts
// SSS 2 Chapters 10–13 (New Concept Mathematics SS 2): chord properties,
// circle theorems, sine and cosine rules, and bearings.
import { triangleFromAngles, triangleFromSides } from "@/lib/geometry/plane";
import {
  backBearingFigure,
  centreAngleFigure,
  chordEqualsRadiusFigure,
  chordFigure,
  compassBearingFigure,
  crossingChordsFigure,
  cyclicQuadFigure,
  depressionFigure,
  eastwardFigure,
  elevationFigure,
  equalChordsFigure,
  journeyFigure,
  sameSegmentFigure,
  semicircleFigure,
  tangentChordFigure,
  tangentLengthFigure,
  triangleFigure,
  twoRoadsFigure,
  twoTangentsFigure,
  unitAngleFigure,
} from "@/lib/geometry/plane-figures";
import { fixed, options } from "./helpers";
import type { SyllabusChapter } from "./types";

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [6, 8, 10],
  [9, 12, 15],
  [20, 21, 29],
  [12, 16, 20],
] as const;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const three = (b: number) => `${String(((Math.round(b) % 360) + 360) % 360).padStart(3, "0")}°`;

export const SS2_CHORDS: SyllabusChapter = {
  n: 10,
  title: "Chord properties of a circle",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Chord properties of a circle",
      makers: [
        (rng) => {
          const [a, b, r] = rng.pick(TRIPLES);
          const [h, d] = rng.next() < 0.5 ? [a, b] : [b, a];
          return {
            figure: chordFigure(r, d, {
              r: `${r} cm`,
              d: `${d} cm`,
              chord: "?",
            }),
            prompt: `A chord is ${d} cm from the centre of a circle of radius ${r} cm. Find the length of the chord.`,
            options: options(
              `${2 * h} cm`,
              [`${h} cm`, `${2 * (r - d)} cm`, `${r + d} cm`],
              (k) => `${2 * h + 2 * k} cm`,
            ),
            steps: [
              "The perpendicular from the centre bisects the chord, making a right-angled triangle with the radius.",
              `Half-chord = √(${r}² − ${d}²) = √${r * r - d * d} = ${h} cm.`,
              `Chord = 2 × ${h} = ${2 * h} cm.`,
            ],
            tip: "Always double the half-chord at the end: Pythagoras only gives you half.",
          };
        },
        (rng) => {
          const [a, b, r] = rng.pick(TRIPLES);
          const [h, d] = rng.next() < 0.5 ? [a, b] : [b, a];
          return {
            figure: chordFigure(r, d, {
              r: "?",
              d: `${d} cm`,
              chord: `${2 * h} cm`,
            }),
            prompt: `A chord of length ${2 * h} cm is ${d} cm from the centre of a circle. Find the radius.`,
            options: options(
              `${r} cm`,
              [`${Math.round(Math.sqrt((2 * h) ** 2 + d * d) * 10) / 10} cm`, `${h + d} cm`, `${2 * h - d} cm`],
              (k) => `${r + k} cm`,
            ),
            steps: [`Half the chord is ${h} cm.`, `r = √(${h}² + ${d}²) = √${h * h + d * d} = ${r} cm.`],
          };
        },
        (rng) => {
          const [a, b, r] = rng.pick(TRIPLES);
          const [h, d] = rng.next() < 0.5 ? [a, b] : [b, a];
          return {
            figure: chordFigure(r, d, {
              r: `${r} cm`,
              d: "?",
              chord: `${2 * h} cm`,
            }),
            prompt: `A chord of length ${2 * h} cm is drawn in a circle of radius ${r} cm. How far is the chord from the centre?`,
            options: options(
              `${d} cm`,
              [`${r - h} cm`, `${Math.round(Math.sqrt(r * r + h * h) * 10) / 10} cm`, `${h} cm`],
              (k) => `${d + k} cm`,
            ),
            steps: [`Half the chord: ${h} cm.`, `Distance = √(${r}² − ${h}²) = √${r * r - h * h} = ${d} cm.`],
          };
        },
      ],
    },
    {
      title: "Chord theorems",
      makers: [
        (rng) => {
          const ax = rng.int(2, 9);
          const xb = rng.int(2, 9);
          const cx = rng.pick([1, 2, 3, 4, 6].filter((v) => (ax * xb) % v === 0 && v !== ax && v !== xb).concat([1]));
          const xd = (ax * xb) / cx;
          return {
            figure: crossingChordsFigure(ax, xb, cx, xd, {
              ax: `${ax} cm`,
              xb: `${xb} cm`,
              cx: `${cx} cm`,
              xd: "?",
            }),
            prompt: `Two chords AB and CD of a circle cut at X. AX = ${ax} cm, XB = ${xb} cm and CX = ${cx} cm. Find XD.`,
            options: options(
              `${xd} cm`,
              [`${ax + xb - cx} cm`, `${fixed((ax * cx) / xb, 1)} cm`, `${ax * xb} cm`],
              (k) => `${xd + k} cm`,
            ),
            steps: [
              "Intersecting chords: AX × XB = CX × XD.",
              `${ax} × ${xb} = ${cx} × XD, so XD = ${ax * xb} ÷ ${cx} = ${xd} cm.`,
            ],
            tip: "For chords crossing inside a circle, the products of the two parts are equal.",
          };
        },
        (rng) => {
          const r = rng.int(3, 12);
          return {
            figure: chordEqualsRadiusFigure(`${r} cm`),
            prompt: `A chord of a circle of radius ${r} cm is also ${r} cm long. What angle does the chord subtend at the centre?`,
            options: ["60°", "90°", "45°", "120°"],
            steps: [
              "The two radii and the chord make a triangle with all sides equal.",
              "An equilateral triangle has every angle 60°.",
            ],
          };
        },
        () => ({
          figure: equalChordsFigure(),
          prompt: "Two chords of a circle are equal in length. What can you say about their distances from the centre?",
          options: [
            "They are equal",
            "The longer one is nearer",
            "They add up to the radius",
            "They are in the ratio 1 : 2",
          ],
          steps: [
            "Equal chords give equal right-angled triangles with the radius.",
            "So equal chords are equidistant from the centre.",
          ],
        }),
      ],
    },
  ],
};

export const SS2_CIRCLE_THEOREMS: SyllabusChapter = {
  n: 11,
  title: "Circle theorems",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Angles at the centre of a circle",
      makers: [
        (rng) => {
          const x = rng.int(15, 85);
          const atCentre = rng.next() < 0.5;
          return atCentre
            ? {
                figure: centreAngleFigure("?", `${x}°`),
                prompt: `Arc AB subtends an angle of ${x}° at a point C on the circumference. Find the angle it subtends at the centre O.`,
                options: options(`${2 * x}°`, [`${x}°`, `${x / 2}°`, `${180 - x}°`], (k) => `${2 * x + k}°`),
                steps: [
                  "The angle at the centre is twice the angle at the circumference (same arc).",
                  `∠AOB = 2 × ${x}° = ${2 * x}°.`,
                ],
                tip: "Centre angle = 2 × circumference angle, when both stand on the same arc.",
              }
            : {
                figure: centreAngleFigure(`${2 * x}°`, "?"),
                prompt: `∠AOB = ${2 * x}° where O is the centre of the circle. Find ∠ACB, where C is on the major arc.`,
                options: options(`${x}°`, [`${2 * x}°`, `${180 - x}°`, `${4 * x}°`], (k) => `${x + k}°`),
                steps: [
                  "The angle at the circumference is half the angle at the centre.",
                  `∠ACB = ${2 * x}° ÷ 2 = ${x}°.`,
                ],
              };
        },
        (rng) => {
          const a = rng.int(20, 70);
          return {
            figure: semicircleFigure(`${a}°`, "?"),
            prompt: `AB is a diameter of a circle and C is a point on the circle. ∠CAB = ${a}°. Find ∠CBA.`,
            options: options(`${90 - a}°`, [`${180 - a}°`, `${a}°`, `${90 + a}°`], (k) => `${90 - a + k}°`),
            steps: [
              "The angle in a semicircle is 90°, so ∠ACB = 90°.",
              `Angles in a triangle add to 180°: ∠CBA = 180° − 90° − ${a}° = ${90 - a}°.`,
            ],
            tip: "Spot a diameter: the angle it subtends on the circle is always 90°.",
          };
        },
      ],
    },
    {
      title: "Angles in the same segment of a circle",
      makers: [
        (rng) => {
          const x = rng.int(20, 75);
          return {
            figure: sameSegmentFigure(`${x}°`, "?"),
            prompt: `A, B, C and D lie on a circle, with C and D on the same side of AB. ∠ACB = ${x}°. Find ∠ADB.`,
            options: options(`${x}°`, [`${2 * x}°`, `${180 - x}°`, `${90 - x}°`], (k) => `${x + k}°`),
            steps: [
              "∠ACB and ∠ADB stand on the same chord AB in the same segment.",
              `Angles in the same segment are equal: ∠ADB = ${x}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Cyclic quadrilaterals",
      makers: [
        (rng) => {
          const a = rng.int(55, 125);
          return {
            figure: cyclicQuadFigure(["P", "Q", "R", "S"], {
              first: `${a}°`,
              third: "?",
            }),
            prompt: `PQRS is a cyclic quadrilateral with ∠P = ${a}°. Find ∠R.`,
            options: options(`${180 - a}°`, [`${a}°`, `${360 - a}°`, `${90 - (a % 90)}°`], (k) => `${180 - a + k}°`),
            steps: ["Opposite angles of a cyclic quadrilateral add up to 180°.", `∠R = 180° − ${a}° = ${180 - a}°.`],
            tip: "Opposite angles, not neighbouring ones, are supplementary.",
          };
        },
        (rng) => {
          const a = rng.int(55, 125);
          return {
            figure: cyclicQuadFigure(["A", "B", "C", "D"], {
              first: `${a}°`,
              exterior: "?",
            }),
            prompt: `ABCD is a cyclic quadrilateral with ∠BAD = ${a}°. Side DC is produced to E. Find the exterior angle ∠BCE.`,
            options: options(
              `${a}°`,
              [`${180 - a}°`, `${2 * a > 180 ? 360 - 2 * a : 2 * a}°`, `${90}°`],
              (k) => `${a + k}°`,
            ),
            steps: [
              "The exterior angle of a cyclic quadrilateral equals the interior opposite angle.",
              `∠BCE = ∠BAD = ${a}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Tangents and angles in the alternate segment",
      makers: [
        (rng) => {
          const x = rng.int(25, 80);
          return {
            figure: tangentChordFigure(`${x}°`, "?", x),
            prompt: `TA is a tangent to a circle at A, and AB is a chord. The angle between the tangent and the chord, ∠TAB, is ${x}°. Find the angle AB subtends at a point C in the alternate segment.`,
            options: options(`${x}°`, [`${90 - x}°`, `${180 - x}°`, `${2 * x}°`], (k) => `${x + k}°`),
            steps: [
              "Alternate segment theorem: the angle between a tangent and a chord equals the angle in the alternate segment.",
              `∠ACB = ${x}°.`,
            ],
          };
        },
        (rng) => {
          const [a, b, c] = rng.pick(TRIPLES);
          return {
            figure: tangentLengthFigure(a, c, {
              r: `${a} cm`,
              op: `${c} cm`,
              pt: "?",
            }),
            prompt: `A tangent is drawn from a point P to a circle of radius ${a} cm. P is ${c} cm from the centre. Find the length of the tangent.`,
            options: options(
              `${b} cm`,
              [`${c - a} cm`, `${Math.round(Math.sqrt(a * a + c * c) * 10) / 10} cm`, `${c + a} cm`],
              (k) => `${b + k} cm`,
            ),
            steps: [
              "The tangent is perpendicular to the radius at the point of contact.",
              `Tangent length = √(${c}² − ${a}²) = √${c * c - a * a} = ${b} cm.`,
            ],
            tip: "Radius ⟂ tangent: look for the right angle and use Pythagoras.",
          };
        },
        (rng) => {
          const t = rng.int(4, 15);
          return {
            figure: twoTangentsFigure(`${t} cm`, "?"),
            prompt: `PA and PB are tangents from the same point P to a circle. PA = ${t} cm. Find PB.`,
            options: options(`${t} cm`, [`${2 * t} cm`, `${t / 2} cm`, "It cannot be found"], (k) => `${t + k} cm`),
            steps: ["Tangents from the same outside point to a circle are equal in length.", `PB = PA = ${t} cm.`],
          };
        },
      ],
    },
  ],
};

export const SS2_SINE_COSINE: SyllabusChapter = {
  n: 12,
  title: "Trigonometry: sine and cosine rules",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Trigonometric ratios from 0° to 360°",
      makers: [
        (rng) => {
          const q = rng.int(2, 4);
          const exact = rng.next() < 0.6;
          const alpha = exact ? rng.pick([30, 45, 60]) : rng.int(11, 79);
          const theta = q === 2 ? 180 - alpha : q === 3 ? 180 + alpha : 360 - alpha;
          const fn = rng.pick(["sin", "cos", "tan"] as const);
          const positive = (q === 2 && fn === "sin") || (q === 3 && fn === "tan") || (q === 4 && fn === "cos");
          const sign = positive ? "" : "−";
          const flip = positive ? "−" : "";
          const EXACT: Record<string, Record<number, string>> = {
            sin: { 30: "1/2", 45: "1/√2", 60: "√3/2" },
            cos: { 30: "√3/2", 45: "1/√2", 60: "1/2" },
            tan: { 30: "1/√3", 45: "1", 60: "√3" },
          };
          const f = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[fn];
          const val = exact ? EXACT[fn][alpha] : fixed(f(rad(alpha)), 4);
          const other = exact
            ? EXACT[fn === "sin" ? "cos" : fn === "cos" ? "sin" : "tan"][fn === "tan" ? 90 - alpha : alpha]
            : fixed(
                Math.abs(
                  (fn === "tan" ? (x: number) => 1 / Math.tan(x) : fn === "sin" ? Math.cos : Math.sin)(rad(alpha)),
                ),
                4,
              );
          const ans = `${sign}${val}`;
          const rule = q === 2 ? `θ = 180° − ${alpha}°` : q === 3 ? `θ = 180° + ${alpha}°` : `θ = 360° − ${alpha}°`;
          return {
            figure: unitAngleFigure(theta, `${theta}°`),
            prompt: exact
              ? `Find the exact value of ${fn} ${theta}° (leave it in surd or fraction form).`
              : `Given that ${fn} ${alpha}° = ${val}, find ${fn} ${theta}°.`,
            options: options(ans, [`${flip}${val}`, `${sign}${other}`, `${flip}${other}`], (k) =>
              exact
                ? ["0", "1", "−1", "√3", "−√3", "1/2", "−1/2", "√3/2", "−√3/2", "1/√3", "−1/√3"][k % 11]
                : `${sign}${fixed(Number(val) + k / 100, 4)}`,
            ),
            steps: [
              `${theta}° is in the ${["", "first", "second", "third", "fourth"][q]} quadrant: ${rule}, so the reference (acute) angle is ${alpha}°.`,
              `In quadrant ${q} only ${q === 2 ? "sin" : q === 3 ? "tan" : "cos"} is positive (All, Sin, Tan, Cos going round), so ${fn} ${theta}° is ${positive ? "positive" : "negative"}.`,
              `${fn} ${theta}° = ${sign}${fn} ${alpha}° = ${ans}.`,
            ],
            tip: "Find the acute angle to the x-axis, then fix the sign with the quadrant: All, Sin, Tan, Cos.",
          };
        },
      ],
    },
    {
      title: "The sine rule",
      makers: [
        (rng) => {
          const A = rng.int(30, 80);
          const B = rng.int(30, 80);
          const a = rng.int(5, 20);
          const b = (a * Math.sin(rad(B))) / Math.sin(rad(A));
          return {
            figure: triangleFigure(triangleFromAngles(1, A, B), {
              a: `${a} cm`,
              b: "?",
              A: `${A}°`,
              B: `${B}°`,
            }),
            prompt: `In triangle ABC, a = ${a} cm, A = ${A}° and B = ${B}°. Find b, to 1 decimal place.`,
            options: options(
              `${fixed(b, 1)} cm`,
              [
                `${fixed((a * Math.sin(rad(A))) / Math.sin(rad(B)), 1)} cm`,
                `${fixed((a * B) / A, 1)} cm`,
                `${fixed(a * Math.sin(rad(B)), 1)} cm`,
              ],
              (k) => `${fixed(b + k, 1)} cm`,
            ),
            steps: [
              "Sine rule: a/sin A = b/sin B.",
              `b = ${a} × sin ${B}° ÷ sin ${A}° = ${a} × ${fixed(Math.sin(rad(B)), 4)} ÷ ${fixed(Math.sin(rad(A)), 4)} ≈ ${fixed(b, 1)} cm.`,
            ],
            tip: "Use the sine rule when you know a side and the angle OPPOSITE it.",
          };
        },
        (rng) => {
          const A = rng.int(35, 75);
          const a = rng.int(8, 20);
          const b = rng.int(4, a - 1);
          const B = deg(Math.asin((b * Math.sin(rad(A))) / a));
          return {
            figure: triangleFigure(triangleFromAngles(1, A, B), {
              a: `${a} cm`,
              b: `${b} cm`,
              A: `${A}°`,
              B: "?",
            }),
            prompt: `In triangle ABC, a = ${a} cm, b = ${b} cm and A = ${A}°. Find angle B, to the nearest degree.`,
            options: options(
              `${Math.round(B)}°`,
              [`${Math.round(180 - B)}°`, `${Math.round((A * b) / a)}°`, `${Math.round(90 - B)}°`],
              (k) => `${Math.round(B) + k}°`,
            ),
            steps: [
              "sin B / b = sin A / a.",
              `sin B = ${b} × sin ${A}° ÷ ${a} = ${fixed((b * Math.sin(rad(A))) / a, 4)}.`,
              `B ≈ ${Math.round(B)}° (B is opposite the shorter side, so it is acute).`,
            ],
          };
        },
      ],
    },
    {
      title: "The cosine rule",
      makers: [
        (rng) => {
          const b = rng.int(4, 15);
          const c = rng.int(4, 15);
          const A = rng.pick([30, 45, 60, 75, 100, 120, 135]);
          const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(rad(A)));
          return {
            figure: triangleFigure(
              {
                A: [0, 0],
                B: [c, 0],
                C: [b * Math.cos(rad(A)), b * Math.sin(rad(A))],
              },
              { a: "?", b: `${b} cm`, c: `${c} cm`, A: `${A}°` },
            ),
            prompt: `In triangle ABC, b = ${b} cm, c = ${c} cm and A = ${A}°. Find a, to 1 decimal place.`,
            options: options(
              `${fixed(a, 1)} cm`,
              [
                `${fixed(Math.sqrt(b * b + c * c + 2 * b * c * Math.cos(rad(A))), 1)} cm`,
                `${fixed(Math.sqrt(b * b + c * c), 1)} cm`,
                `${fixed(Math.abs(b * b + c * c - 2 * b * c * Math.cos(rad(A))), 1)} cm`,
              ],
              (k) => `${fixed(a + k, 1)} cm`,
            ),
            steps: [
              "Cosine rule: a² = b² + c² − 2bc cos A.",
              `a² = ${b * b} + ${c * c} − 2 × ${b} × ${c} × cos ${A}° = ${fixed(a * a, 2)}.`,
              `a = √${fixed(a * a, 2)} ≈ ${fixed(a, 1)} cm.`,
            ],
            tip: "If A is obtuse, cos A is negative, so −2bc cos A ADDS to b² + c².",
          };
        },
        (rng) => {
          let a = 0;
          let b = 0;
          let c = 0;
          do {
            a = rng.int(4, 14);
            b = rng.int(4, 14);
            c = rng.int(4, 14);
          } while (a + b <= c || a + c <= b || b + c <= a);
          const cosC = (a * a + b * b - c * c) / (2 * a * b);
          const C = deg(Math.acos(cosC));
          return {
            figure: triangleFigure(triangleFromSides(a, b, c), {
              a: `${a} cm`,
              b: `${b} cm`,
              c: `${c} cm`,
              C: "?",
            }),
            prompt: `A triangle has sides a = ${a} cm, b = ${b} cm and c = ${c} cm. Find angle C, to the nearest degree.`,
            options: options(
              `${Math.round(C)}°`,
              [
                `${Math.round(180 - C)}°`,
                `${Math.round(deg(Math.acos(Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c))))))}°`,
                `${Math.round(C / 2)}°`,
              ],
              (k) => `${Math.round(C) + k}°`,
            ),
            steps: [
              "cos C = (a² + b² − c²) ÷ 2ab.",
              `cos C = (${a * a} + ${b * b} − ${c * c}) ÷ ${2 * a * b} = ${fixed(cosC, 4)}.`,
              `C ≈ ${Math.round(C)}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Application of sine and cosine rules",
      makers: [
        (rng) => {
          const a = rng.int(5, 16);
          const b = rng.int(5, 16);
          const C = rng.pick([30, 45, 60, 90, 120, 150]);
          const area = 0.5 * a * b * Math.sin(rad(C));
          return {
            figure: triangleFigure(
              {
                C: [0, 0],
                B: [a, 0],
                A: [b * Math.cos(rad(C)), b * Math.sin(rad(C))],
              },
              { a: `${a} cm`, b: `${b} cm`, C: `${C}°` },
            ),
            prompt: `Find the area of a triangle with sides ${a} cm and ${b} cm and an included angle of ${C}°, to 1 decimal place.`,
            options: options(
              `${fixed(area, 1)} cm²`,
              [
                `${fixed(a * b * Math.sin(rad(C)), 1)} cm²`,
                `${fixed(0.5 * a * b, 1) === fixed(area, 1) ? fixed(0.5 * a * b * Math.cos(rad(C)) || a + b, 1) : fixed(0.5 * a * b, 1)} cm²`,
                `${fixed(0.5 * a * b * Math.abs(Math.cos(rad(C))), 1)} cm²`,
              ],
              (k) => `${fixed(area + k, 1)} cm²`,
            ),
            steps: ["Area = ½ab sin C.", `½ × ${a} × ${b} × sin ${C}° ≈ ${fixed(area, 1)} cm².`],
            tip: "½ab sin C needs the angle BETWEEN the two sides you use.",
          };
        },
        (rng) => {
          const p = rng.int(5, 15);
          const q = rng.int(5, 15);
          const ang = rng.pick([60, 90, 120]);
          const d = Math.sqrt(p * p + q * q - 2 * p * q * Math.cos(rad(ang)));
          return {
            figure: twoRoadsFigure(p, q, ang, {
              p: `${p} km`,
              q: `${q} km`,
              angle: `${ang}°`,
              d: "?",
            }),
            prompt: `Two roads leave a junction at an angle of ${ang}°. Ada walks ${p} km along one and Bisi ${q} km along the other. How far apart are they, to 1 decimal place?`,
            options: options(
              `${fixed(d, 1)} km`,
              [
                `${fixed(p + q, 1)} km`,
                `${fixed(Math.sqrt(p * p + q * q), 1) === fixed(d, 1) ? fixed(Math.abs(p - q) + 1, 1) : fixed(Math.sqrt(p * p + q * q), 1)} km`,
                `${fixed(Math.sqrt(p * p + q * q + 2 * p * q * Math.cos(rad(ang))), 1)} km`,
              ],
              (k) => `${fixed(d + k, 1)} km`,
            ),
            steps: [
              "The junction angle is between the two known sides: use the cosine rule.",
              `d² = ${p}² + ${q}² − 2 × ${p} × ${q} × cos ${ang}° = ${fixed(d * d, 2)}, so d ≈ ${fixed(d, 1)} km.`,
            ],
          };
        },
      ],
    },
  ],
};

export const SS2_BEARINGS: SyllabusChapter = {
  n: 13,
  title: "Bearings",
  term: 3,
  world: "motor-park",
  sections: [
    {
      title: "Angles of elevation and depression",
      makers: [
        (rng) => {
          const d = rng.int(10, 60);
          const t = rng.pick([20, 25, 30, 35, 40, 45, 50, 55, 60]);
          const h = d * Math.tan(rad(t));
          return {
            figure: elevationFigure(d, t, {
              d: `${d} m`,
              h: "?",
              angle: `${t}°`,
            }),
            prompt: `From a point ${d} m from the foot of a tree, the angle of elevation of its top is ${t}°. Find the height of the tree, to 1 decimal place.`,
            options: options(
              `${fixed(h, 1)} m`,
              [
                `${fixed(d * Math.sin(rad(t)), 1)} m`,
                `${fixed(d / Math.tan(rad(t)), 1)} m`,
                `${fixed(d * Math.cos(rad(t)), 1)} m`,
              ],
              (k) => `${fixed(h + k, 1)} m`,
            ),
            steps: [
              "tan(angle) = opposite ÷ adjacent = height ÷ distance.",
              `height = ${d} × tan ${t}° = ${d} × ${fixed(Math.tan(rad(t)), 4)} ≈ ${fixed(h, 1)} m.`,
            ],
            tip: "Elevation is measured UP from the horizontal; depression is measured DOWN from the horizontal.",
          };
        },
        (rng) => {
          const h = rng.int(20, 90);
          const t = rng.pick([25, 30, 35, 40, 45, 50, 60]);
          const d = h / Math.tan(rad(t));
          return {
            figure: depressionFigure(h, t, {
              h: `${h} m`,
              d: "?",
              angle: `${t}°`,
            }),
            prompt: `From the top of a cliff ${h} m high, the angle of depression of a boat is ${t}°. How far is the boat from the foot of the cliff, to 1 decimal place?`,
            options: options(
              `${fixed(d, 1)} m`,
              [
                `${fixed(h * Math.tan(rad(t)), 1)} m`,
                `${fixed(h / Math.sin(rad(t)), 1)} m`,
                `${fixed(h * Math.cos(rad(t)), 1)} m`,
              ],
              (k) => `${fixed(d + k, 1)} m`,
            ),
            steps: [
              "The angle of depression from the top equals the angle of elevation from the boat (alternate angles).",
              `distance = ${h} ÷ tan ${t}° ≈ ${fixed(d, 1)} m.`,
            ],
          };
        },
      ],
    },
    {
      title: "The cardinal points and bearing notation",
      makers: [
        (rng) => {
          const ns = rng.pick(["N", "S"] as const);
          const ew = rng.pick(["E", "W"] as const);
          const a = rng.int(5, 85);
          const b = ns === "N" ? (ew === "E" ? a : 360 - a) : ew === "E" ? 180 - a : 180 + a;
          return {
            figure: compassBearingFigure(ns, ew, `${a}°`, a),
            prompt: `Write the bearing ${ns}${a}°${ew} as a three-figure bearing.`,
            options: options(three(b), [three(360 - b), three(b + 180), three(a)], (k) => three(b + 10 * k)),
            steps: [
              "Three-figure bearings are measured clockwise from North.",
              ns === "N"
                ? ew === "E"
                  ? `${a}° clockwise from N: ${three(b)}.`
                  : `${a}° anticlockwise from N: 360° − ${a}° = ${three(b)}.`
                : ew === "E"
                  ? `${a}° from S towards E: 180° − ${a}° = ${three(b)}.`
                  : `${a}° from S towards W: 180° + ${a}° = ${three(b)}.`,
            ],
            tip: "Three-figure bearings: from North, clockwise, always three digits (e.g. 045°).",
          };
        },
        (rng) => {
          const b = rng.int(10, 350);
          const back = (b + 180) % 360;
          return {
            figure: backBearingFigure(b, three(b), "?"),
            prompt: `The bearing of Q from P is ${three(b)}. What is the bearing of P from Q?`,
            options: options(three(back), [three(360 - b), three(b), three(b + 90)], (k) => three(back + 10 * k)),
            steps: [
              "The back bearing differs by 180°.",
              b < 180 ? `${b}° + 180° = ${three(back)}.` : `${b}° − 180° = ${three(back)}.`,
            ],
            tip: "Back bearing: add 180° if the bearing is under 180°, otherwise subtract 180°.",
          };
        },
      ],
    },
    {
      title: "Practical problems on bearings and distances",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick(TRIPLES);
          return {
            figure: journeyFigure(
              [
                { bearing: 90, dist: a, label: `${a} km` },
                { bearing: 180, dist: b, label: `${b} km` },
              ],
              "?",
            ),
            prompt: `A cyclist rides ${a} km on a bearing of 090° and then ${b} km on a bearing of 180°. How far is she from her starting point?`,
            options: options(
              `${c} km`,
              [`${a + b} km`, `${Math.abs(b - a)} km`, `${fixed(Math.sqrt(a * a + b * b + a * b), 1)} km`],
              (k) => `${c + k} km`,
            ),
            steps: [
              "090° is due East and 180° is due South: they are at right angles.",
              `Distance = √(${a}² + ${b}²) = √${a * a + b * b} = ${c} km.`,
            ],
          };
        },
        (rng) => {
          const d = rng.int(5, 30);
          const t = rng.pick([30, 40, 50, 60, 120, 135, 150]);
          const east = d * Math.sin(rad(t));
          return {
            figure: eastwardFigure(t, d, {
              d: `${d} km`,
              bearing: three(t),
              east: "?",
            }),
            prompt: `A ship sails ${d} km on a bearing of ${three(t)}. How far east of its starting point is it, to 1 decimal place?`,
            options: options(
              `${fixed(east, 1)} km`,
              [
                `${fixed(d * Math.abs(Math.cos(rad(t))), 1)} km`,
                `${fixed(d * Math.tan(rad(t % 90 || 45)), 1)} km`,
                `${d} km`,
              ],
              (k) => `${fixed(east + k, 1)} km`,
            ),
            steps: [
              "Distance east = d × sin(bearing); distance north = d × cos(bearing).",
              `${d} × sin ${t}° ≈ ${fixed(east, 1)} km east.`,
            ],
            tip: "Bearings are measured from North, so EAST uses sine and NORTH uses cosine.",
          };
        },
      ],
    },
  ],
};
