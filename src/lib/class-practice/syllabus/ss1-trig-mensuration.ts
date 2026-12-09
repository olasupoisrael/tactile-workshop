// src/lib/class-practice/syllabus/ss1-trig-mensuration.ts
// SSS 1 Chapters 15–20 (New Concept Mathematics SS 1, third term):
// trigonometrical ratios, general angles and graphs, plane mensuration,
// surface area and volume of solids, and statistics (1) and (2).
import type { Rng } from "@/lib/curriculum/types";
import {
  baseHeightFigure,
  circleRadiusFigure,
  sameBaseFigure,
  sectorFigure,
  trapeziumFigure,
} from "@/lib/geometry/mensuration-figures";
import { elevationFigure, unitAngleFigure } from "@/lib/geometry/plane-figures";
import { ratioLineFigure, rightTrigFigure, specialTrianglesFigure, trigGraphFigure } from "@/lib/geometry/trig-figures";
import { fixed, frac, num, options } from "./helpers";
import { SS2_BEARINGS } from "./ss2-geometry";
import { SS2_HISTOGRAMS } from "./ss2-statistics";
import type { SyllabusChapter } from "./types";

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
] as const;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const PI = 22 / 7;

// Exact values of the special angles, as fractions [n, d] of squares where needed.
type Exact = { text: string; n: number; d: number };
const SPECIAL: readonly Exact[] = [
  { text: "sin 30°", n: 1, d: 2 },
  { text: "cos 60°", n: 1, d: 2 },
  { text: "tan 45°", n: 1, d: 1 },
  { text: "sin 90°", n: 1, d: 1 },
  { text: "cos 0°", n: 1, d: 1 },
  { text: "sin² 45°", n: 1, d: 2 },
  { text: "cos² 45°", n: 1, d: 2 },
  { text: "cos² 30°", n: 3, d: 4 },
  { text: "sin² 60°", n: 3, d: 4 },
  { text: "tan² 60°", n: 3, d: 1 },
  { text: "tan² 30°", n: 1, d: 3 },
  { text: "sin² 30°", n: 1, d: 4 },
];

const QUADRANT_SIGNS = ["All positive", "Only sin positive", "Only tan positive", "Only cos positive"] as const;

export const SS1_TRIG_RATIOS: SyllabusChapter = {
  n: 15,
  title: "Trigonometrical ratios",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Sine, cosine and tangent of an acute angle",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick(TRIPLES);
          const ratio = rng.pick(["sin", "cos", "tan"] as const);
          const ans = ratio === "sin" ? frac(a, c) : ratio === "cos" ? frac(b, c) : frac(a, b);
          return {
            figure: rightTrigFigure(b, a, { opp: `${a} cm`, adj: `${b} cm`, hyp: `${c} cm`, theta: "θ" }),
            prompt: `In right-angled triangle ABC, ∠B = 90°, the side opposite angle θ at A is ${a} cm, the side adjacent to θ is ${b} cm and the hypotenuse is ${c} cm. Find ${ratio} θ.`,
            options: options(ans, [frac(a, c), frac(b, c), frac(a, b), frac(b, a), frac(c, a)], (k) => frac(a + k, c)),
            steps: [
              "SOH CAH TOA: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent.",
              `${ratio} θ = ${ans}.`,
            ],
            tip: "SOH CAH TOA. Label the sides from the angle you are given, not from the right angle.",
          };
        },
      ],
    },
    {
      title: "Finding sides using trigonometrical ratios",
      makers: [
        (rng) => {
          const ang = rng.int(20, 70);
          const h = rng.int(5, 30);
          const kind = rng.pick(["opp", "adj"] as const);
          const v = kind === "opp" ? h * Math.sin(rad(ang)) : h * Math.cos(rad(ang));
          return {
            figure: rightTrigFigure(h * Math.cos(rad(ang)), h * Math.sin(rad(ang)), {
              hyp: `${h} m`,
              theta: `${ang}°`,
              ...(kind === "opp" ? { opp: "?" } : { adj: "?" }),
            }),
            prompt: `A ladder ${h} m long leans against a wall and makes ${ang}° with the ground. How ${kind === "opp" ? "high up the wall does it reach" : "far is its foot from the wall"}? (to 1 d.p.)`,
            options: options(
              `${fixed(v, 1)} m`,
              [
                `${fixed(kind === "opp" ? h * Math.cos(rad(ang)) : h * Math.sin(rad(ang)), 1)} m`,
                `${fixed(h * Math.tan(rad(ang)), 1)} m`,
                `${fixed(h / Math.sin(rad(ang)), 1)} m`,
              ],
              (k) => `${fixed(v + k, 1)} m`,
            ),
            steps: [
              `The ladder is the hypotenuse (${h} m). The ${kind === "opp" ? "height is opposite" : "distance is adjacent to"} the ${ang}° angle.`,
              kind === "opp"
                ? `height = ${h} × sin ${ang}° = ${h} × ${fixed(Math.sin(rad(ang)), 4)} = ${fixed(v, 1)} m.`
                : `distance = ${h} × cos ${ang}° = ${h} × ${fixed(Math.cos(rad(ang)), 4)} = ${fixed(v, 1)} m.`,
            ],
          };
        },
        (rng) => {
          const ang = rng.int(20, 70);
          const adj = rng.int(5, 40);
          const v = adj * Math.tan(rad(ang));
          return {
            figure: elevationFigure(adj, ang, { d: `${adj} m`, h: "?", angle: `${ang}°` }),
            prompt: `From a point ${adj} m from the foot of a pole, the angle between the ground and the top of the pole is ${ang}°. Find the height of the pole (to 1 d.p.).`,
            options: options(
              `${fixed(v, 1)} m`,
              [
                `${fixed(adj * Math.sin(rad(ang)), 1)} m`,
                `${fixed(adj / Math.tan(rad(ang)), 1)} m`,
                `${fixed(adj * Math.cos(rad(ang)), 1)} m`,
              ],
              (k) => `${fixed(v + k, 1)} m`,
            ),
            steps: [
              "Height is opposite the angle; the distance on the ground is adjacent: use tan.",
              `height = ${adj} × tan ${ang}° = ${adj} × ${fixed(Math.tan(rad(ang)), 4)} = ${fixed(v, 1)} m.`,
            ],
          };
        },
      ],
    },
    {
      title: "Finding angles using trigonometrical ratios",
      makers: [
        (rng) => {
          const o = rng.int(3, 20);
          const a = rng.int(3, 20);
          if (o === a) return SS1_TRIG_RATIOS.sections[2].makers[0](rng);
          const th = deg(Math.atan(o / a));
          return {
            figure: rightTrigFigure(a, o, { opp: `${o} cm`, adj: `${a} cm`, theta: "θ" }),
            prompt: `In a right-angled triangle the side opposite θ is ${o} cm and the side adjacent to θ is ${a} cm. Find θ to the nearest degree.`,
            options: options(
              `${Math.round(th)}°`,
              [`${Math.round(90 - th)}°`, `${Math.round(deg(Math.atan(a / o)) + 3)}°`, `${Math.round(th) + 5}°`],
              (k) => `${Math.round(th) + k}°`,
            ),
            steps: [
              `tan θ = ${o}/${a} = ${fixed(o / a, 4)}.`,
              `θ = tan⁻¹ ${fixed(o / a, 4)} ≈ ${Math.round(th)}° (from tables or calculator).`,
            ],
          };
        },
        (rng) => {
          const o = rng.int(2, 15);
          const h = o + rng.int(1, 15);
          const th = deg(Math.asin(o / h));
          return {
            figure: rightTrigFigure(Math.sqrt(h * h - o * o), o, { opp: `${o}`, hyp: `${h}`, theta: "θ" }),
            prompt: `sin θ = ${o}/${h} and θ is acute. Find θ to the nearest degree.`,
            options: options(
              `${Math.round(th)}°`,
              [`${Math.round(90 - th)}°`, `${Math.round(deg(Math.atan(o / h)))}°`, `${Math.round(th) + 4}°`],
              (k) => `${Math.round(th) + k}°`,
            ),
            steps: [`sin θ = ${fixed(o / h, 4)}.`, `θ = sin⁻¹ ${fixed(o / h, 4)} ≈ ${Math.round(th)}°.`],
          };
        },
      ],
    },
    {
      title: "Trigonometrical ratios of complementary angles",
      makers: [
        (rng) => {
          const a = rng.int(5, 30);
          const b = rng.int(5, 30);
          const x = 90 - a - b;
          return {
            figure: rightTrigFigure(Math.cos(rad(90 - b)), Math.sin(rad(90 - b)), {
              theta: `(x + ${a})°`,
              other: `${b}°`,
            }),
            prompt: `If sin(x + ${a})° = cos ${b}°, find x, given that the angles are acute.`,
            options: options(
              `${x}°`,
              [`${b - a}°`, `${90 - b}°`, `${x + a}°`].map((s) => s.replace(/^-/, "−")),
              (k) => `${x + k}°`,
            ),
            steps: ["sin θ = cos(90° − θ), so the two angles add up to 90°.", `x + ${a} + ${b} = 90.`, `x = ${x}°.`],
            tip: "sin of an angle = cos of its complement. The two angles must add up to 90°.",
          };
        },
        (rng) => {
          const t = rng.int(10, 80);
          return {
            figure: rightTrigFigure(Math.cos(rad(t)), Math.sin(rad(t)), { theta: `${t}°`, other: `${90 - t}°` }),
            prompt: `Without tables, simplify sin ${t}° ÷ cos ${90 - t}°.`,
            options: ["1", "0", `tan ${t}°`, `sin ${2 * t}°`],
            steps: [`cos ${90 - t}° = sin ${t}° (complementary angles).`, "So the quotient is 1."],
          };
        },
      ],
    },
    {
      title: "Trigonometrical ratios of special angles (30°, 45°, 60°)",
      makers: [
        (rng) => {
          const [p, q] = rng.shuffle(SPECIAL).slice(0, 2);
          const op = rng.pick(["+", "×", "−"] as const);
          const n = op === "+" ? p.n * q.d + q.n * p.d : op === "−" ? p.n * q.d - q.n * p.d : p.n * q.n;
          const d = p.d * q.d;
          const ans = frac(n, d);
          return {
            figure: specialTrianglesFigure(),
            prompt: `Without tables, evaluate ${p.text} ${op} ${q.text}.`,
            options: options(ans, [frac(p.n + q.n, p.d + q.d), frac(n + d, d), frac(d, n || 1)], (k) => frac(n + k, d)),
            steps: [
              `${p.text} = ${frac(p.n, p.d)} and ${q.text} = ${frac(q.n, q.d)}.`,
              `${frac(p.n, p.d)} ${op} ${frac(q.n, q.d)} = ${ans}.`,
            ],
            tip: "Draw the half-equilateral triangle (sides 1, √3, 2) and the half-square (1, 1, √2) to read off every special value.",
          };
        },
        (rng) => {
          const v = rng.pick([
            { t: "sin 60°", a: "√3/2" },
            { t: "cos 30°", a: "√3/2" },
            { t: "tan 60°", a: "√3" },
            { t: "tan 30°", a: "1/√3" },
            { t: "sin 45°", a: "1/√2" },
            { t: "cos 45°", a: "1/√2" },
            { t: "sin 30°", a: "1/2" },
            { t: "cos 60°", a: "1/2" },
          ]);
          const pool = ["√3/2", "√3", "1/√3", "1/√2", "1/2", "2", "√2"].filter((x) => x !== v.a);
          return {
            figure: specialTrianglesFigure(),
            prompt: `Give the exact value of ${v.t}.`,
            options: [v.a, ...rng.shuffle(pool).slice(0, 3)] as [string, string, string, string],
            steps: [
              "Use the triangle with sides 1, √3, 2 (angles 30°, 60°, 90°) or 1, 1, √2 (45°, 45°, 90°).",
              `${v.t} = ${v.a}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Finding other ratios from one given ratio",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick(TRIPLES);
          const given = rng.pick(["sin", "cos", "tan"] as const);
          const ask = rng.pick((["sin", "cos", "tan"] as const).filter((r) => r !== given));
          const val = { sin: frac(a, c), cos: frac(b, c), tan: frac(a, b) };
          return {
            figure: rightTrigFigure(b, a, {
              theta: "θ",
              opp: given === "cos" ? "?" : `${a}`,
              adj: given === "sin" ? "?" : `${b}`,
              hyp: given === "tan" ? "?" : `${c}`,
            }),
            prompt: `${given} θ = ${val[given]} and θ is acute. Find ${ask} θ.`,
            options: options(val[ask], [frac(b, a), frac(c, a), frac(c, b), frac(a, c), frac(b, c)], (k) =>
              frac(a + k, c),
            ),
            steps: [
              `Draw a right-angled triangle that fits ${given} θ = ${val[given]}.`,
              `By Pythagoras the sides are ${a}, ${b} and ${c}.`,
              `${ask} θ = ${val[ask]}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Angles of elevation and depression",
      makers: [...SS2_BEARINGS.sections[0].makers],
    },
  ],
};

function quadrantOf(t: number) {
  return t < 90 ? 1 : t < 180 ? 2 : t < 270 ? 3 : 4;
}

export const SS1_TRIG_GRAPHS: SyllabusChapter = {
  n: 16,
  title: "Trigonometry: general angles and graphs",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Angles between 0° and 360°: the four quadrants",
      makers: [
        (rng) => {
          const t = rng.int(1, 35) * 10 + rng.pick([0, 5]);
          if (t % 90 === 0) return SS1_TRIG_GRAPHS.sections[0].makers[0](rng);
          const q = quadrantOf(t);
          return {
            figure: unitAngleFigure(t, `${t}°`),
            prompt: `In which quadrant does an angle of ${t}° lie, and which ratios are positive there?`,
            options: [
              `Quadrant ${q}: ${QUADRANT_SIGNS[q - 1]}`,
              ...[1, 2, 3, 4].filter((x) => x !== q).map((x) => `Quadrant ${x}: ${QUADRANT_SIGNS[x - 1]}`),
            ] as [string, string, string, string],
            steps: [
              "Quadrants: 0°–90° (1st), 90°–180° (2nd), 180°–270° (3rd), 270°–360° (4th).",
              "CAST, going anticlockwise from the 4th: Cos, All, Sin, Tan.",
              `${t}° is in quadrant ${q}: ${QUADRANT_SIGNS[q - 1].toLowerCase()}.`,
            ],
            tip: "CAST: All in the first, Sin in the second, Tan in the third, Cos in the fourth.",
          };
        },
      ],
    },
    {
      title: "Trigonometrical ratios of obtuse and reflex angles",
      makers: [
        (rng) => {
          const ref = rng.int(1, 8) * 10;
          const q = rng.int(2, 4);
          const t = q === 2 ? 180 - ref : q === 3 ? 180 + ref : 360 - ref;
          const r = rng.pick(["sin", "cos", "tan"] as const);
          const positive = (q === 2 && r === "sin") || (q === 3 && r === "tan") || (q === 4 && r === "cos");
          const ans = `${positive ? "" : "−"}${r} ${ref}°`;
          return {
            figure: unitAngleFigure(t, `${t}°`),
            prompt: `Express ${r} ${t}° as a ratio of an acute angle.`,
            options: [
              ans,
              `${positive ? "−" : ""}${r} ${ref}°`,
              `${positive ? "" : "−"}${r} ${90 - ref === 0 ? 45 : 90 - ref}°`,
              `${r === "sin" ? "cos" : "sin"} ${ref}°`,
            ],
            steps: [
              `${t}° is in quadrant ${q}, and its acute (reference) angle is ${ref}°.`,
              `In quadrant ${q}, ${r} is ${positive ? "positive" : "negative"} (CAST).`,
              `So ${r} ${t}° = ${ans}.`,
            ],
          };
        },
        (rng) => {
          const ref = rng.pick([30, 45, 60]);
          const q = rng.int(2, 4);
          const t = q === 2 ? 180 - ref : q === 3 ? 180 + ref : 360 - ref;
          const r = rng.pick(["sin", "cos"] as const);
          const pos = (q === 2 && r === "sin") || (q === 4 && r === "cos");
          const base = ref === 45 ? "1/√2" : (ref === 30) === (r === "sin") ? "1/2" : "√3/2";
          const ans = `${pos ? "" : "−"}${base}`;
          return {
            figure: unitAngleFigure(t, `${t}°`),
            prompt: `Without tables, find the exact value of ${r} ${t}°.`,
            options: options(
              ans,
              [
                `${pos ? "−" : ""}${base}`,
                base === "1/2" ? `${pos ? "" : "−"}√3/2` : `${pos ? "" : "−"}1/2`,
                base === "1/2" ? `${pos ? "−" : ""}√3/2` : `${pos ? "−" : ""}1/2`,
              ],
              () => "1",
            ),
            steps: [
              `Reference angle: ${ref}°. ${r} ${ref}° = ${base}.`,
              `${t}° is in quadrant ${q}, where ${r} is ${pos ? "positive" : "negative"}.`,
              `${r} ${t}° = ${ans}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Finding angles from 0° to 360° for a given ratio",
      makers: [
        (rng) => {
          const r = rng.pick(["sin", "cos", "tan"] as const);
          const neg = rng.next() < 0.5;
          const ref = r === "tan" ? 45 : 30;
          const value = r === "tan" ? (neg ? "−1" : "1") : neg ? "−0.5" : "0.5";
          const refAng = r === "cos" ? 60 : ref;
          // Quadrants where the ratio has the required sign.
          const qs =
            r === "sin" ? (neg ? [3, 4] : [1, 2]) : r === "cos" ? (neg ? [2, 3] : [1, 4]) : neg ? [2, 4] : [1, 3];
          const at = (q: number) => (q === 1 ? refAng : q === 2 ? 180 - refAng : q === 3 ? 180 + refAng : 360 - refAng);
          const ans = qs.map(at);
          const wrongQs = [
            [1, 2],
            [3, 4],
            [2, 3],
            [1, 4],
            [2, 4],
            [1, 3],
          ].filter((x) => x.join() !== qs.join());
          return {
            figure: ratioLineFigure(
              r,
              r === "tan" ? (neg ? -1 : 1) : neg ? -0.5 : 0.5,
              r === "sin" ? `y = ${value}` : r === "cos" ? `x = ${value}` : neg ? "y = −x" : "y = x",
            ),
            prompt: `Solve ${r} θ = ${value} for 0° ≤ θ ≤ 360°.`,
            options: [
              `θ = ${ans[0]}° or ${ans[1]}°`,
              ...rng
                .shuffle(wrongQs)
                .slice(0, 3)
                .map((x) => `θ = ${at(x[0])}° or ${at(x[1])}°`),
            ] as [string, string, string, string],
            steps: [
              `The acute angle with ${r} = ${value.replace("−", "")} is ${refAng}°.`,
              `${r} is ${neg ? "negative" : "positive"} in quadrants ${qs.join(" and ")}.`,
              `θ = ${ans[0]}° or ${ans[1]}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Graphs of sine and cosine",
      makers: [
        (rng) => {
          const a = rng.int(1, 5);
          const c = rng.int(-3, 4);
          const f = rng.pick(["sin", "cos"] as const);
          const yText = `y = ${a === 1 ? "" : a}${f} x${c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`}`;
          return {
            figure: trigGraphFigure(f, a, c, { label: yText }),
            prompt: `Find the greatest and least values of ${yText} for 0° ≤ x ≤ 360°.`,
            options: options(
              `${a + c} and ${c - a}`.replace(/(^| )-/g, "$1−"),
              [
                `${a} and ${-a}`.replace(/(^| )-/g, "$1−"),
                `${a + c} and ${c}`.replace(/(^| )-/g, "$1−"),
                `${a * (1 + c)} and ${-a}`.replace(/(^| )-/g, "$1−"),
              ],
              (k) => `${a + c + k} and ${c - a}`.replace(/(^| )-/g, "$1−"),
            ),
            steps: [
              `${f} x goes from −1 to 1.`,
              `Greatest: ${a}(1)${c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`} = ${a + c}. Least: ${a}(−1)${c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`} = ${c - a}.`,
            ],
            tip: "The sine and cosine curves repeat every 360° and never go above 1 or below −1.",
          };
        },
        (rng) => {
          const f = rng.pick(["sin", "cos"] as const);
          return {
            figure: trigGraphFigure(f, 1, 0, { label: `y = ${f} x` }),
            prompt: `Between 0° and 360°, where does the graph of y = ${f} x cut the x-axis?`,
            options:
              f === "sin"
                ? ["0°, 180° and 360°", "90° and 270°", "0° and 360° only", "180° only"]
                : ["90° and 270°", "0°, 180° and 360°", "0° and 360° only", "180° only"],
            steps: [
              `y = 0 when ${f} x = 0.`,
              f === "sin" ? "sin x = 0 at 0°, 180° and 360°." : "cos x = 0 at 90° and 270°.",
            ],
          };
        },
      ],
    },
    {
      title: "Tables of values and reading the graphs",
      makers: [
        (rng) => {
          const a = rng.int(2, 5);
          const f = rng.pick(["sin", "cos"] as const);
          const x = rng.pick([0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]);
          const y = a * (f === "sin" ? Math.sin(rad(x)) : Math.cos(rad(x)));
          return {
            figure: trigGraphFigure(f, a, 0, { mark: x, label: `y = ${a} ${f} x` }),
            prompt: `Complete the table of values for y = ${a} ${f} x: find y when x = ${x}°, to 2 d.p.`,
            options: options(
              fixed(y, 2)
                .replace(/^-/, "−")
                .replace(/^−0\.00$/, "0.00"),
              [
                fixed(-y, 2)
                  .replace(/^-/, "−")
                  .replace(/^−0\.00$/, "0.00"),
                fixed(a * (f === "sin" ? Math.cos(rad(x)) : Math.sin(rad(x))), 2)
                  .replace(/^-/, "−")
                  .replace(/^−0\.00$/, "0.00"),
                fixed(y + a, 2).replace(/^-/, "−"),
              ],
              (k) => fixed(y + k / 2, 2).replace(/^-/, "−"),
            ),
            steps: [
              `${f} ${x}° = ${fixed(f === "sin" ? Math.sin(rad(x)) : Math.cos(rad(x)), 4)
                .replace(/^-/, "−")
                .replace(/^−0\.0000$/, "0.0000")}.`,
              `y = ${a} × that = ${fixed(y, 2)
                .replace(/^-/, "−")
                .replace(/^−0\.00$/, "0.00")}.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Plane mensuration ----------

const angles = [30, 45, 60, 72, 90, 120, 135, 150, 180, 210, 240, 270];

export const SS1_PLANE_MENSURATION: SyllabusChapter = {
  n: 17,
  title: "Plane shapes: mensuration",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Perimeter and area of plane shapes",
      makers: [
        (rng) => {
          const a = rng.int(4, 14);
          const b = a + rng.int(2, 10);
          const h = rng.int(3, 12);
          const A = ((a + b) * h) / 2;
          return {
            prompt: `A trapezium has parallel sides ${a} cm and ${b} cm, ${h} cm apart. Find its area.`,
            figure: trapeziumFigure(a, b, h, { top: `${a} cm`, bottom: `${b} cm`, h: `${h} cm` }),
            options: options(
              `${num(A)} cm²`,
              [`${(a + b) * h} cm²`, `${a * b} cm²`, `${num((a * b * h) / 2)} cm²`],
              (k) => `${num(A + k)} cm²`,
            ),
            steps: [
              "Area of trapezium = ½ × (sum of parallel sides) × height.",
              `½ × (${a} + ${b}) × ${h} = ${num(A)} cm².`,
            ],
          };
        },
        (rng) => {
          const b = rng.int(4, 20);
          const h = rng.int(3, 15);
          const kind = rng.pick(["triangle", "parallelogram"] as const);
          const A = kind === "triangle" ? (b * h) / 2 : b * h;
          return {
            prompt: `Find the area of a ${kind} with base ${b} cm and perpendicular height ${h} cm.`,
            figure: baseHeightFigure(kind, b, h, { b: `${b} cm`, h: `${h} cm` }),
            options: options(
              `${num(A)} cm²`,
              [`${kind === "triangle" ? b * h : num((b * h) / 2)} cm²`, `${2 * (b + h)} cm²`, `${b + h} cm²`],
              (k) => `${num(A + k)} cm²`,
            ),
            steps: [
              kind === "triangle" ? "Area of triangle = ½ × base × height." : "Area of parallelogram = base × height.",
              `= ${num(A)} cm².`,
            ],
          };
        },
        (rng) => {
          const r = 7 * rng.int(1, 4);
          return {
            prompt: `Find the circumference and area of a circle of radius ${r} cm. (Take π = 22/7)`,
            figure: circleRadiusFigure(`${r} cm`),
            options: options(
              `${num(2 * PI * r)} cm and ${num(PI * r * r)} cm²`,
              [
                `${num(PI * r)} cm and ${num(PI * r * r)} cm²`,
                `${num(2 * PI * r)} cm and ${num(2 * PI * r * r)} cm²`,
                `${num(PI * r * r)} cm and ${num(2 * PI * r)} cm²`,
              ],
              (k) => `${num(2 * PI * r)} cm and ${num(PI * r * r + 11 * k)} cm²`,
            ),
            steps: [
              `C = 2πr = 2 × 22/7 × ${r} = ${num(2 * PI * r)} cm.`,
              `A = πr² = 22/7 × ${r}² = ${num(PI * r * r)} cm².`,
            ],
          };
        },
      ],
    },
    {
      title: "Theorems on areas",
      makers: [
        (rng) => {
          const b = rng.int(5, 16);
          const h = rng.int(3, 12);
          const slant = Math.round(Math.sqrt(h * h + rng.int(2, 6) ** 2) * 10) / 10;
          const kind = rng.int(0, 2);
          if (kind === 0) {
            const area = b * h;
            return {
              prompt: `ABCD is a parallelogram with AB = ${b} cm and height ${h} cm. E is any point on DC. Find the area of triangle ABE.`,
              figure: sameBaseFigure("tri-para", b, h, { b: `${b} cm`, h: `${h} cm` }),
              options: options(
                `${num(area / 2)} cm²`,
                [`${area} cm²`, `${num(area / 4)} cm²`, `${num((b * slant) / 2)} cm²`],
                (k) => `${num(area / 2 + k)} cm²`,
              ),
              steps: [
                "Triangle ABE and parallelogram ABCD stand on the same base AB and lie between the same parallels AB and DC.",
                "Theorem: such a triangle is half the area of the parallelogram.",
                `Area of ABCD = base × height = ${b} × ${h} = ${area} cm². Area of ABE = ½ × ${area} = ${num(area / 2)} cm².`,
              ],
              tip: "Same base, same parallels: triangle = ½ parallelogram, whatever the position of E on DC.",
            };
          }
          if (kind === 1) {
            const area = (b * h) / 2;
            return {
              prompt: `Triangles ABC and ABD stand on the same base AB and between the same parallels AB and CD. AB = ${b} cm and the distance between the parallels is ${h} cm. Find the area of triangle ABD.`,
              figure: sameBaseFigure("tri-tri", b, h, { b: `${b} cm`, h: `${h} cm` }),
              options: options(
                `${num(area)} cm²`,
                [`${b * h} cm²`, `${num((b * slant) / 2)} cm²`, `${num(area / 2)} cm²`],
                (k) => `${num(area + k)} cm²`,
              ),
              steps: [
                "Triangles on the same base and between the same parallels are equal in area, because they have the same base and the same height.",
                `Area = ½ × base × height = ½ × ${b} × ${h} = ${num(area)} cm².`,
              ],
            };
          }
          const area = b * h;
          return {
            prompt: `Parallelograms ABCD and ABEF stand on the same base AB = ${b} cm and between the same parallels, which are ${h} cm apart. The slanting side AF is ${slant} cm. Find the area of ABEF.`,
            figure: sameBaseFigure("para-para", b, h, {
              b: `${b} cm`,
              h: `${h} cm`,
              slant: `${slant} cm`,
              slantRun: Math.sqrt(Math.max(slant * slant - h * h, 1)),
            }),
            options: options(
              `${area} cm²`,
              [`${num(b * slant)} cm²`, `${num(area / 2)} cm²`, `${num(2 * (b + slant))} cm²`],
              (k) => `${area + k} cm²`,
            ),
            steps: [
              "Parallelograms on the same base and between the same parallels are equal in area.",
              `Area = base × perpendicular height = ${b} × ${h} = ${area} cm². The slanting side (${slant} cm) is not the height.`,
            ],
            tip: "Area uses the PERPENDICULAR height between the parallels, never the slanting side.",
          };
        },
      ],
    },
    {
      title: "Length of an arc",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 6);
          const t = rng.pick(angles);
          const L = (t / 360) * 2 * PI * r;
          return {
            prompt: `Find the length of an arc of a circle of radius ${r} cm which subtends ${t}° at the centre. (Take π = 22/7)`,
            figure: sectorFigure(t, { r: `${r} cm`, angle: `${t}°`, arc: "arc = ?" }, { shade: "none", ghost: true }),
            options: options(
              `${num(L, 2)} cm`,
              [`${num((t / 360) * PI * r * r, 2)} cm`, `${num((t / 360) * PI * r, 2)} cm`, `${num(2 * PI * r, 2)} cm`],
              (k) => `${num(L + k, 2)} cm`,
            ),
            steps: ["Arc length = (θ/360°) × 2πr.", `= ${t}/360 × 2 × 22/7 × ${r} = ${num(L, 2)} cm.`],
          };
        },
        (rng) => {
          const r = 7 * rng.int(1, 6);
          const t = rng.pick(angles);
          const L = (t / 360) * 2 * PI * r;
          return {
            prompt: `An arc of length ${num(L, 2)} cm is cut from a circle of radius ${r} cm. Find the angle it subtends at the centre. (Take π = 22/7)`,
            figure: sectorFigure(
              t,
              { r: `${r} cm`, angle: "?", arc: `${num(L, 2)} cm` },
              { shade: "none", ghost: true },
            ),
            options: options(
              `${t}°`,
              [`${t > 180 ? t - 90 : 2 * t}°`, `${num(t / 2, 1)}°`, `${360 - t}°`],
              (k) => `${t + 15 * k}°`,
            ),
            steps: ["θ/360° × 2πr = arc length.", `θ = ${num(L, 2)} × 360 ÷ (2 × 22/7 × ${r}) = ${t}°.`],
          };
        },
      ],
    },
    {
      title: "Perimeter of sectors and segments",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 5);
          const t = rng.pick(angles.filter((a) => a < 360));
          const L = (t / 360) * 2 * PI * r;
          return {
            prompt: `Find the perimeter of a sector of radius ${r} cm and angle ${t}°. (Take π = 22/7)`,
            figure: sectorFigure(t, { r: `${r} cm`, angle: `${t}°` }),
            options: options(
              `${num(L + 2 * r, 2)} cm`,
              [`${num(L, 2)} cm`, `${num(L + r, 2)} cm`, `${num(2 * PI * r + 2 * r, 2)} cm`],
              (k) => `${num(L + 2 * r + k, 2)} cm`,
            ),
            steps: [
              `Arc = ${t}/360 × 2 × 22/7 × ${r} = ${num(L, 2)} cm.`,
              `Perimeter = arc + 2 radii = ${num(L, 2)} + ${2 * r} = ${num(L + 2 * r, 2)} cm.`,
            ],
            tip: "A sector has three edges: the arc and two radii. Don't forget the radii.",
          };
        },
        (rng) => {
          const r = 7 * rng.int(1, 5);
          const t = rng.pick([60, 90, 120]);
          const chord = 2 * r * Math.sin(rad(t / 2));
          const L = (t / 360) * 2 * PI * r;
          return {
            prompt: `A chord subtends ${t}° at the centre of a circle of radius ${r} cm. Find the perimeter of the minor segment, to 1 d.p. (Take π = 22/7)`,
            figure: sectorFigure(t, { r: `${r} cm`, angle: `${t}°` }, { shade: "segment", ghost: true }),
            options: options(
              `${fixed(L + chord, 1)} cm`,
              [`${fixed(L + 2 * r, 1)} cm`, `${fixed(L, 1)} cm`, `${fixed(L + r, 1)} cm`],
              (k) => `${fixed(L + chord + k, 1)} cm`,
            ),
            steps: [
              `Arc = ${t}/360 × 2 × 22/7 × ${r} = ${fixed(L, 2)} cm.`,
              `Chord = 2r sin(θ/2) = 2 × ${r} × sin ${t / 2}° = ${fixed(chord, 2)} cm.`,
              `Perimeter = arc + chord = ${fixed(L + chord, 1)} cm.`,
            ],
          };
        },
      ],
    },
    {
      title: "Area of a sector",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 5);
          const t = rng.pick(angles);
          const A = (t / 360) * PI * r * r;
          return {
            prompt: `Find the area of a sector of radius ${r} cm and angle ${t}°. (Take π = 22/7)`,
            figure: sectorFigure(t, { r: `${r} cm`, angle: `${t}°` }, { ghost: true }),
            options: options(
              `${num(A, 2)} cm²`,
              [
                `${num((t / 360) * 2 * PI * r, 2)} cm²`,
                `${num(PI * r * r, 2)} cm²`,
                `${num((t / 180) * PI * r * r, 2)} cm²`,
              ],
              (k) => `${num(A + 11 * k, 2)} cm²`,
            ),
            steps: ["Area of sector = (θ/360°) × πr².", `= ${t}/360 × 22/7 × ${r}² = ${num(A, 2)} cm².`],
          };
        },
      ],
    },
    {
      title: "Area of a segment",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 4);
          const t = rng.pick([60, 90, 120, 150]);
          const sector = (t / 360) * PI * r * r;
          const tri = 0.5 * r * r * Math.sin(rad(t));
          const A = sector - tri;
          return {
            prompt: `Find the area of the minor segment cut off by a chord that subtends ${t}° at the centre of a circle of radius ${r} cm, to 1 d.p. (Take π = 22/7)`,
            figure: sectorFigure(t, { r: `${r} cm`, angle: `${t}°` }, { shade: "segment", ghost: true }),
            options: options(
              `${fixed(A, 1)} cm²`,
              [`${fixed(sector, 1)} cm²`, `${fixed(sector + tri, 1)} cm²`, `${fixed(tri, 1)} cm²`],
              (k) => `${fixed(A + k, 1)} cm²`,
            ),
            steps: [
              `Sector = ${t}/360 × 22/7 × ${r}² = ${fixed(sector, 2)} cm².`,
              `Triangle = ½r² sin θ = ½ × ${r}² × sin ${t}° = ${fixed(tri, 2)} cm².`,
              `Segment = sector − triangle = ${fixed(A, 1)} cm².`,
            ],
            tip: "Segment = sector − triangle. The triangle uses ½ r² sin θ.",
          };
        },
      ],
    },
    {
      title: "Forming a cone from a sector",
      makers: [
        (rng) => {
          const L = 7 * rng.int(1, 4);
          const t = rng.pick([90, 120, 180, 216, 240, 270, 288]);
          const r = (t / 360) * L;
          return {
            prompt: `A sector of radius ${L} cm and angle ${t}° is folded to form a cone. Find the base radius of the cone.`,
            figure: sectorFigure(t, { r: `${L} cm`, angle: `${t}°` }, { note: "fold into a cone" }),
            options: options(
              `${num(r, 2)} cm`,
              [`${num((t / 180) * L, 2)} cm`, `${num(L - r, 2)} cm`, `${num(t / L, 2)} cm`],
              (k) => `${num(r + k, 2)} cm`,
            ),
            steps: [
              "The arc of the sector becomes the circumference of the base; the sector radius becomes the slant height.",
              `${t}/360 × 2π × ${L} = 2πr.`,
              `r = ${t}/360 × ${L} = ${num(r, 2)} cm.`,
            ],
          };
        },
        (rng) => {
          const [a, b, c] = rng.pick([
            [3, 4, 5],
            [4, 3, 5],
            [6, 8, 10],
            [8, 6, 10],
            [9, 12, 15],
            [12, 9, 15],
            [12, 16, 20],
            [16, 12, 20],
          ] as const);
          const t = (a / c) * 360;
          return {
            prompt: `A sector of radius ${c} cm and angle ${num(t, 1)}° is bent into a cone. Find the height of the cone.`,
            figure: sectorFigure(t, { r: `${c} cm`, angle: `${num(t, 1)}°` }, { note: "bend into a cone" }),
            options: options(
              `${b} cm`,
              [`${a} cm`, `${c - a} cm`, `${num(Math.sqrt(c * c + a * a), 1)} cm`],
              (k) => `${b + k} cm`,
            ),
            steps: [
              `Base radius = ${num(t, 1)}/360 × ${c} = ${a} cm.`,
              `Slant height = ${c} cm.`,
              `Height = √(${c}² − ${a}²) = ${b} cm.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Solids ----------

export const SS1_SOLIDS: SyllabusChapter = {
  n: 18,
  title: "Surface area and volume of solid shapes",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Surface area of cubes, cuboids and prisms",
      makers: [
        (rng) => {
          const [l, b, h] = [rng.int(2, 15), rng.int(2, 12), rng.int(2, 10)];
          const S = 2 * (l * b + b * h + l * h);
          return {
            prompt: `Find the total surface area of a closed cuboid ${l} cm by ${b} cm by ${h} cm.`,
            options: options(
              `${S} cm²`,
              [`${l * b * h} cm²`, `${l * b + b * h + l * h} cm²`, `${S - l * b} cm²`],
              (k) => `${S + 2 * k} cm²`,
            ),
            figure: { solid: "cuboid", l, b, h, labels: { l: `${l} cm`, b: `${b} cm`, h: `${h} cm` } },
            steps: [
              "A cuboid has three pairs of equal rectangular faces.",
              `S = 2(${l}×${b} + ${b}×${h} + ${l}×${h}) = ${S} cm².`,
            ],
          };
        },
        (rng) => {
          const [a, b, c] = rng.pick([
            [3, 4, 5],
            [6, 8, 10],
            [5, 12, 13],
          ] as const);
          const len = rng.int(5, 20);
          const S = a * b + (a + b + c) * len;
          return {
            prompt: `A triangular prism has a right-angled triangle cross-section with sides ${a} cm, ${b} cm and ${c} cm, and length ${len} cm. Find its total surface area.`,
            options: options(
              `${S} cm²`,
              [`${(a * b * len) / 2} cm²`, `${(a + b + c) * len} cm²`, `${S + a * b} cm²`],
              (k) => `${S + 2 * k} cm²`,
            ),
            figure: {
              solid: "tri-prism",
              a,
              b,
              len,
              labels: { a: `${a} cm`, b: `${b} cm`, c: `${c} cm`, len: `${len} cm` },
            },
            steps: [
              `Two triangular ends: 2 × ½ × ${a} × ${b} = ${a * b} cm².`,
              `Three rectangles: (${a} + ${b} + ${c}) × ${len} = ${(a + b + c) * len} cm².`,
              `Total = ${S} cm².`,
            ],
          };
        },
      ],
    },
    {
      title: "Surface area of cylinders and cones",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 3);
          const h = rng.int(3, 20);
          const curved = 2 * PI * r * h;
          const total = curved + 2 * PI * r * r;
          const closed = rng.next() < 0.5;
          const ans = closed ? total : curved;
          return {
            prompt: `Find the ${closed ? "total surface area of a closed" : "curved surface area of a"} cylinder of radius ${r} cm and height ${h} cm. (Take π = 22/7)`,
            options: options(
              `${num(ans)} cm²`,
              [`${num(closed ? curved : total)} cm²`, `${num(PI * r * r * h)} cm²`, `${num(PI * r * h)} cm²`],
              (k) => `${num(ans + 22 * k)} cm²`,
            ),
            figure: { solid: "cylinder", r, h, labels: { r: `${r} cm`, h: `${h} cm` } },
            steps: [
              `Curved surface = 2πrh = 2 × 22/7 × ${r} × ${h} = ${num(curved)} cm².`,
              ...(closed ? [`Two ends = 2πr² = ${num(2 * PI * r * r)} cm².`, `Total = ${num(total)} cm².`] : []),
            ],
          };
        },
        (rng) => {
          const m = rng.int(1, 2);
          const r = 7 * m;
          const h = 24 * m;
          const l = 25 * m;
          const curved = PI * r * l;
          return {
            prompt: `A cone has base radius ${r} cm and vertical height ${h} cm. Find its curved surface area. (Take π = 22/7)`,
            options: options(
              `${num(curved)} cm²`,
              [`${num(PI * r * h)} cm²`, `${num(curved + PI * r * r)} cm²`, `${num(2 * PI * r * l)} cm²`],
              (k) => `${num(curved + 22 * k)} cm²`,
            ),
            figure: { solid: "cone", r, h, labels: { r: `${r} cm`, h: `${h} cm`, l: "l" } },
            steps: [
              `Slant height l = √(${r}² + ${h}²) = ${l} cm.`,
              `Curved surface = πrl = 22/7 × ${r} × ${l} = ${num(curved)} cm².`,
            ],
            tip: "The curved surface of a cone uses the SLANT height, not the vertical height.",
          };
        },
      ],
    },
    {
      title: "Volume of prisms and cylinders",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 3);
          const h = rng.int(2, 20);
          const V = PI * r * r * h;
          return {
            prompt: `Find the volume of a cylinder of radius ${r} cm and height ${h} cm. (Take π = 22/7)`,
            options: options(
              `${num(V)} cm³`,
              [`${num(2 * PI * r * h)} cm³`, `${num(PI * r * h)} cm³`, `${num(V / 3, 2)} cm³`],
              (k) => `${num(V + 22 * k)} cm³`,
            ),
            figure: { solid: "cylinder", r, h, labels: { r: `${r} cm`, h: `${h} cm` } },
            steps: ["Volume = πr²h.", `= 22/7 × ${r}² × ${h} = ${num(V)} cm³.`],
          };
        },
        (rng) => {
          const [a, b] = [rng.int(3, 12), rng.int(3, 12)];
          const len = rng.int(5, 25);
          const V = (a * b * len) / 2;
          return {
            prompt: `A prism has a right-angled triangular cross-section with the two shorter sides ${a} cm and ${b} cm. Its length is ${len} cm. Find its volume.`,
            options: options(
              `${num(V)} cm³`,
              [`${a * b * len} cm³`, `${num(V / 3)} cm³`, `${(a + b) * len} cm³`],
              (k) => `${num(V + k)} cm³`,
            ),
            figure: { solid: "tri-prism", a, b, len, labels: { a: `${a} cm`, b: `${b} cm`, len: `${len} cm` } },
            steps: [
              "Volume of a prism = area of cross-section × length.",
              `Cross-section = ½ × ${a} × ${b} = ${num((a * b) / 2)} cm².`,
              `V = ${num((a * b) / 2)} × ${len} = ${num(V)} cm³.`,
            ],
          };
        },
      ],
    },
    {
      title: "Volume of pyramids and cones",
      makers: [
        (rng) => {
          const s = rng.int(3, 12);
          const h = 3 * rng.int(1, 6);
          const V = (s * s * h) / 3;
          return {
            prompt: `A pyramid has a square base of side ${s} cm and height ${h} cm. Find its volume.`,
            options: options(
              `${num(V)} cm³`,
              [`${s * s * h} cm³`, `${num(V / 2)} cm³`, `${num((s * s * h) / 2)} cm³`],
              (k) => `${num(V + k)} cm³`,
            ),
            figure: { solid: "pyramid", s, h, labels: { s: `${s} cm`, h: `${h} cm` } },
            steps: ["Volume of a pyramid = ⅓ × base area × height.", `= ⅓ × ${s}² × ${h} = ${num(V)} cm³.`],
          };
        },
        (rng) => {
          const r = 7 * rng.int(1, 2);
          const h = 3 * rng.int(1, 8);
          const V = (PI * r * r * h) / 3;
          return {
            prompt: `Find the volume of a cone of base radius ${r} cm and height ${h} cm. (Take π = 22/7)`,
            options: options(
              `${num(V)} cm³`,
              [`${num(PI * r * r * h)} cm³`, `${num((PI * r * h) / 3)} cm³`, `${num(V / 2)} cm³`],
              (k) => `${num(V + 22 * k)} cm³`,
            ),
            figure: { solid: "cone", r, h, labels: { r: `${r} cm`, h: `${h} cm` } },
            steps: ["Volume of a cone = ⅓πr²h.", `= ⅓ × 22/7 × ${r}² × ${h} = ${num(V)} cm³.`],
            tip: "A cone holds exactly one third of the cylinder with the same base and height.",
          };
        },
      ],
    },
    {
      title: "Spheres and hemispheres",
      makers: [
        (rng) => {
          const r = rng.pick([7, 14, 21, 3.5, 10.5]);
          const area = rng.next() < 0.5;
          const v = area ? 4 * PI * r * r : (4 / 3) * PI * r ** 3;
          return {
            prompt: `Find the ${area ? "surface area" : "volume"} of a sphere of radius ${r} cm. (Take π = 22/7)`,
            options: options(
              `${num(v, 2)} ${area ? "cm²" : "cm³"}`,
              area
                ? [`${num(PI * r * r, 2)} cm²`, `${num(2 * PI * r * r, 2)} cm²`, `${num((4 / 3) * PI * r ** 3, 2)} cm²`]
                : [
                    `${num(4 * PI * r * r, 2)} cm³`,
                    `${num(PI * r ** 3, 2)} cm³`,
                    `${num((2 / 3) * PI * r ** 3, 2)} cm³`,
                  ],
              (k) => `${num(v + 22 * k, 2)} ${area ? "cm²" : "cm³"}`,
            ),
            figure: { solid: "sphere", r, label: `${r} cm` },
            steps: [
              area ? "Surface area of a sphere = 4πr²." : "Volume of a sphere = ⁴⁄₃πr³.",
              `= ${num(v, 2)} ${area ? "cm²" : "cm³"}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Frustum of a cone and of a pyramid",
      makers: [
        (rng) => {
          const r = 7;
          const R = 14;
          const h = 3 * rng.int(1, 6);
          const V = ((PI * h) / 3) * (R * R + R * r + r * r);
          return {
            prompt: `A bucket is a frustum of a cone with top radius ${R} cm, bottom radius ${r} cm and depth ${h} cm. Find its volume. (Take π = 22/7)`,
            options: options(
              `${num(V)} cm³`,
              [
                `${num(((PI * h) / 3) * (R * R + r * r))} cm³`,
                `${num(PI * h * (R * R - r * r))} cm³`,
                `${num(((PI * h) / 3) * R * R)} cm³`,
              ],
              (k) => `${num(V + 22 * k)} cm³`,
            ),
            figure: {
              solid: "cone-frustum",
              R,
              r,
              h,
              wideTop: true,
              labels: { R: `${R} cm`, r: `${r} cm`, h: `${h} cm` },
            },
            steps: [
              "Volume of a frustum = ⅓πh(R² + Rr + r²).",
              `= ⅓ × 22/7 × ${h} × (${R * R} + ${R * r} + ${r * r}) = ${num(V)} cm³.`,
            ],
          };
        },
        (rng) => {
          const a = 2 * rng.int(3, 8);
          const b = a / 2;
          const h = 3 * rng.int(1, 5);
          const V = (h / 3) * (a * a + a * b + b * b);
          return {
            prompt: `A frustum of a square pyramid has a base of side ${a} cm, a top of side ${b} cm and height ${h} cm. Find its volume.`,
            options: options(
              `${num(V)} cm³`,
              [
                `${num((h / 3) * (a * a + b * b))} cm³`,
                `${num(h * (a * a - b * b))} cm³`,
                `${num((h / 3) * a * a)} cm³`,
              ],
              (k) => `${num(V + k)} cm³`,
            ),
            figure: { solid: "pyramid-frustum", a, b, h, labels: { a: `${a} cm`, b: `${b} cm`, h: `${h} cm` } },
            steps: [
              "Volume = ⅓h(A₁ + √(A₁A₂) + A₂), with A₁, A₂ the end areas.",
              `= ⅓ × ${h} × (${a * a} + ${a * b} + ${b * b}) = ${num(V)} cm³.`,
            ],
          };
        },
      ],
    },
    {
      title: "Composite solids",
      makers: [
        (rng) => {
          const r = rng.pick([3.5, 7]);
          const h = rng.int(4, 20);
          const cyl = PI * r * r * h;
          const hemi = (2 / 3) * PI * r ** 3;
          const V = cyl + hemi;
          return {
            prompt: `A solid is a cylinder of radius ${r} cm and height ${h} cm with a hemisphere of the same radius on top. Find its volume, to 1 d.p. (Take π = 22/7)`,
            options: options(
              `${fixed(V, 1)} cm³`,
              [`${fixed(cyl, 1)} cm³`, `${fixed(cyl + 2 * hemi, 1)} cm³`, `${fixed(cyl + hemi / 2, 1)} cm³`],
              (k) => `${fixed(V + 10 * k, 1)} cm³`,
            ),
            figure: { solid: "cylinder-hemisphere", r, h, labels: { r: `${r} cm`, h: `${h} cm` } },
            steps: [
              `Cylinder = πr²h = ${fixed(cyl, 2)} cm³.`,
              `Hemisphere = ⅔πr³ = ${fixed(hemi, 2)} cm³.`,
              `Total = ${fixed(V, 1)} cm³.`,
            ],
          };
        },
        (rng) => {
          const r = 7;
          const h = 3 * rng.int(2, 6);
          const H = rng.int(5, 20);
          const V = PI * r * r * H + (PI * r * r * h) / 3;
          return {
            prompt: `A rocket model is a cylinder of radius ${r} cm and length ${H} cm with a cone of height ${h} cm on top. Find its volume. (Take π = 22/7)`,
            options: options(
              `${num(V)} cm³`,
              [
                `${num(PI * r * r * (H + h))} cm³`,
                `${num(PI * r * r * H)} cm³`,
                `${num((PI * r * r * (H + h)) / 3)} cm³`,
              ],
              (k) => `${num(V + 22 * k)} cm³`,
            ),
            figure: { solid: "cylinder-cone", r, H, h, labels: { r: `${r} cm`, H: `${H} cm`, h: `${h} cm` } },
            steps: [
              `Cylinder = 22/7 × ${r}² × ${H} = ${num(PI * r * r * H)} cm³.`,
              `Cone = ⅓ × 22/7 × ${r}² × ${h} = ${num((PI * r * r * h) / 3)} cm³.`,
              `Total = ${num(V)} cm³.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Statistics ----------

function dataList(rng: Rng, n: number, lo: number, hi: number) {
  return Array.from({ length: n }, () => rng.int(lo, hi));
}

const SUBJECTS = ["Maths", "English", "Biology", "Physics", "Economics", "Yoruba", "Igbo", "Hausa"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"] as const;

export const SS1_STATISTICS_1: SyllabusChapter = {
  n: 19,
  title: "Statistics (1)",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Data: types and collection",
      makers: [
        (rng) => {
          const items = [
            { d: "the number of children in each family on a street", t: "Discrete" },
            { d: "the heights of students in a class", t: "Continuous" },
            { d: "the number of goals scored in each match", t: "Discrete" },
            { d: "the masses of yams in a market", t: "Continuous" },
            { d: "the time taken to run 100 m", t: "Continuous" },
            { d: "the number of cars passing a junction each minute", t: "Discrete" },
            { d: "the favourite food of each student", t: "Qualitative (categorical)" },
          ];
          const i = rng.pick(items);
          const all = ["Discrete", "Continuous", "Qualitative (categorical)", "None of these"];
          return {
            prompt: `What type of data is ${i.d}?`,
            options: [i.t, ...all.filter((x) => x !== i.t).slice(0, 3)] as [string, string, string, string],
            steps: [
              "Discrete data is counted (whole numbers). Continuous data is measured. Qualitative data is a category, not a number.",
              `${i.d.charAt(0).toUpperCase()}${i.d.slice(1)}: ${i.t.toLowerCase()}.`,
            ],
          };
        },
        (rng) => {
          const items = [
            { d: "A student counts the cars passing the school gate herself.", t: "Primary data" },
            { d: "A student copies population figures from a census report.", t: "Secondary data" },
            { d: "A teacher gives a questionnaire to her class.", t: "Primary data" },
            { d: "A researcher uses past WAEC results from a newspaper.", t: "Secondary data" },
          ];
          const i = rng.pick(items);
          return {
            prompt: `${i.d} What kind of data is this?`,
            options: [
              i.t,
              i.t === "Primary data" ? "Secondary data" : "Primary data",
              "Grouped data",
              "Continuous data",
            ],
            steps: [
              "Primary data is collected first-hand by the person using it.",
              "Secondary data was collected by someone else.",
            ],
          };
        },
      ],
    },
    {
      title: "Frequency distribution tables",
      makers: [
        (rng) => {
          const xs = dataList(rng, rng.int(15, 22), 1, 6);
          const v = rng.pick(xs);
          const f = xs.filter((x) => x === v).length;
          return {
            prompt: `A die was thrown and the scores were: ${xs.join(", ")}. What is the frequency of ${v}?`,
            options: options(String(f), [String(f + 1), String(Math.max(0, f - 1)), String(v)], (k) =>
              String(f + k + 1),
            ),
            steps: [`Tally the ${v}s: there are ${f} of them.`, `So the frequency of ${v} is ${f}.`],
            tip: "Tally in groups of five (four strokes and one across) so you don't miss any.",
          };
        },
        (rng) => {
          const xs = dataList(rng, rng.int(15, 22), 0, 5);
          const counts = [0, 1, 2, 3, 4, 5].map((v) => xs.filter((x) => x === v).length);
          const max = Math.max(...counts);
          if (counts.filter((c) => c === max).length > 1) return SS1_STATISTICS_1.sections[1].makers[1](rng);
          const mode = counts.indexOf(max);
          return {
            prompt: `Goals scored in some matches: ${xs.join(", ")}. From a frequency table, which number of goals is most frequent?`,
            options: options(
              String(mode),
              [String(max), String(counts.indexOf(Math.min(...counts))), String((mode + 1) % 6)],
              (k) => String((mode + k + 1) % 6),
            ),
            steps: [
              `Frequencies of 0 to 5 goals: ${counts.join(", ")}.`,
              `The highest frequency is ${max}, for ${mode} goal${mode === 1 ? "" : "s"}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Line graphs and bar charts",
      makers: [
        (rng) => {
          const vals = MONTHS.map(() => 5 * rng.int(4, 30));
          const i = rng.int(0, 4);
          const j = rng.int(i + 1, 5);
          const diff = Math.abs(vals[j] - vals[i]);
          return {
            prompt: `A shop's sales of bags (shown on a line graph) were: ${MONTHS.map((m, k) => `${m} ${vals[k]}`).join(", ")}. By how much did sales change from ${MONTHS[i]} to ${MONTHS[j]}?`,
            options: options(String(diff), [String(vals[j] + vals[i]), String(vals[j]), String(diff + 5)], (k) =>
              String(diff + 10 * k),
            ),
            steps: [
              `${MONTHS[i]}: ${vals[i]}, ${MONTHS[j]}: ${vals[j]}.`,
              `Change = ${diff} bags (${vals[j] >= vals[i] ? "a rise" : "a fall"}).`,
            ],
          };
        },
        (rng) => {
          const subs = rng.shuffle(SUBJECTS).slice(0, 5);
          const vals = subs.map(() => rng.int(3, 20));
          const total = vals.reduce((a, b) => a + b, 0);
          return {
            prompt: `A bar chart shows the favourite subjects of a class: ${subs.map((s, k) => `${s} ${vals[k]}`).join(", ")}. How many students are in the class?`,
            options: options(
              String(total),
              [String(Math.max(...vals)), String(total - vals[0]), String(subs.length)],
              (k) => String(total + k),
            ),
            steps: [
              "Each bar's height is the number of students for that subject.",
              `Total = ${vals.join(" + ")} = ${total}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Grouped data and histograms",
      makers: [...SS2_HISTOGRAMS.sections[0].makers, ...SS2_HISTOGRAMS.sections[1].makers],
    },
  ],
};

export const SS1_STATISTICS_2: SyllabusChapter = {
  n: 20,
  title: "Statistics (2)",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Pie charts: finding the angles",
      makers: [
        (rng) => {
          const total = rng.pick([36, 40, 45, 60, 72, 90, 120, 180]);
          const items = rng.shuffle(["Rice", "Beans", "Yam", "Garri", "Plantain"]).slice(0, 4);
          const f = rng.int(1, Math.floor(total / 3));
          const ang = (f / total) * 360;
          return {
            prompt: `In a survey of ${total} people, ${f} chose ${items[0]}. What angle should ${items[0]} have on a pie chart?`,
            options: options(
              `${num(ang, 1)}°`,
              [`${num((f / total) * 100, 1)}°`, `${f}°`, `${num((f / total) * 180, 1)}°`],
              (k) => `${num(ang + 6 * k, 1)}°`,
            ),
            steps: ["Angle = (frequency ÷ total) × 360°.", `= ${f}/${total} × 360° = ${num(ang, 1)}°.`],
          };
        },
      ],
    },
    {
      title: "Pie charts: reading and interpreting",
      makers: [
        (rng) => {
          const total = rng.pick([60, 90, 120, 180, 240, 360, 720]);
          const ang = rng.pick([30, 45, 60, 72, 90, 120, 150]);
          const f = (ang / 360) * total;
          if (!Number.isInteger(f)) return SS1_STATISTICS_2.sections[1].makers[0](rng);
          return {
            prompt: `A pie chart shows how ${total} students travel to school. The sector for "bus" has an angle of ${ang}°. How many students travel by bus?`,
            options: options(String(f), [String(ang), String(total - f), num((ang / 100) * total, 1)], (k) =>
              String(f + 5 * k),
            ),
            steps: ["Frequency = (angle ÷ 360°) × total.", `= ${ang}/360 × ${total} = ${f}.`],
          };
        },
        (rng) => {
          const income = 1000 * rng.pick([36, 45, 60, 72, 90, 120]);
          const ang = rng.pick([40, 60, 80, 90, 100, 120]);
          const spent = (ang / 360) * income;
          return {
            prompt: `A family's monthly income is ₦${income.toLocaleString("en-NG")}. On a pie chart, food takes ${ang}°. How much is spent on food?`,
            options: options(
              `₦${Math.round(spent).toLocaleString("en-NG")}`,
              [
                `₦${Math.round((ang / 100) * income).toLocaleString("en-NG")}`,
                `₦${Math.round(income - spent).toLocaleString("en-NG")}`,
                `₦${(ang * 100).toLocaleString("en-NG")}`,
              ],
              (k) => `₦${Math.round(spent + 500 * k).toLocaleString("en-NG")}`,
            ),
            steps: [
              `Food = ${ang}/360 × ₦${income.toLocaleString("en-NG")} = ₦${Math.round(spent).toLocaleString("en-NG")}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Frequency polygon",
      makers: [
        (rng) => {
          const w = rng.pick([5, 10]);
          const lo = rng.int(1, 8) * w + 1;
          const hi = lo + w - 1;
          const mid = (lo + hi) / 2;
          return {
            prompt: `To draw a frequency polygon for the class ${lo}–${hi}, at what x-value is the point plotted?`,
            options: options(num(mid), [String(lo), String(hi), num(lo - 0.5)], (k) => num(mid + k)),
            steps: [
              "A frequency polygon plots each frequency at its class mark (mid-value).",
              `Class mark = (${lo} + ${hi}) ÷ 2 = ${num(mid)}.`,
            ],
            tip: "Close the polygon by joining to the x-axis at the class marks of the empty classes on either side.",
          };
        },
        () => ({
          prompt: "How can a frequency polygon be drawn from a histogram?",
          options: [
            "Join the mid-points of the tops of the bars with straight lines",
            "Join the top-left corners of the bars",
            "Draw a smooth curve through the upper class boundaries",
            "Join the tallest bar to the shortest bar",
          ],
          steps: [
            "Mark the middle of the top of each bar (the class mark and its frequency).",
            "Join the marks with straight lines, and close the polygon on the x-axis at both ends.",
          ],
        }),
      ],
    },
  ],
};
