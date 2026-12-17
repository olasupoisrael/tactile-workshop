// src/lib/class-practice/syllabus/ss3-vectors.ts
// SSS 3 Chapter 22: Vectors and transformations in a plane. This is section G
// of the WAEC General Mathematics syllabus (vectors; reflection, rotation and
// translation) which the New Concept SS 3 guide does not have as a chapter, so
// it is added after the book's 21 chapters, in the third term.
import type { Rng } from "@/lib/curriculum/types";
import { gridFigure } from "@/lib/geometry/grid-figures";
import { num, options } from "./helpers";
import type { MadeQuestion, SyllabusChapter } from "./types";

type V = readonly [number, number];

const m = (n: number) => String(n).replace("-", "−");
/** A column vector written across: (3, −2). */
const vec = ([x, y]: V) => `(${m(x)}, ${m(y)})`;
const pt = vec;
/** Negative numbers in brackets after a minus sign: 3 − (−2). */
const br = (n: number) => (n < 0 ? `(${m(n)})` : m(n));
/** n² with brackets round a negative: (−5)². */
const sq = (n: number) => `${br(n)}²`;
const nz = (rng: Rng, lo: number, hi: number) => {
  const v = rng.int(lo, hi);
  return v === 0 ? 1 : v;
};
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const scale = (k: number, a: V): V => [k * a[0], k * a[1]];
const vecOpts = (answer: V, wrong: V[]) =>
  options(
    vec(answer),
    wrong.map(vec),
    (k) => vec([answer[0] + k, answer[1] - k]),
  );

const TRIPLES = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [9, 12, 15],
] as const;

const COLUMN_NOTE = "Vectors are written as column vectors across the line: (x, y) means x across and y up.";

// ---------- Vectors and their components ----------

const componentMakers = [
  (rng: Rng): MadeQuestion => {
    const A: V = [nz(rng, -5, 5), nz(rng, -5, 5)];
    let B: V = [nz(rng, -5, 5), nz(rng, -5, 5)];
    if (B[0] === A[0] && B[1] === A[1]) B = [A[0] + 2, A[1] - 3];
    const ab = sub(B, A);
    return {
      figure: gridFigure({ points: { A, B }, arrows: [["A", "B"]], alt: `Points A${pt(A)} and B${pt(B)} with the vector from A to B.` }),
      prompt: `A is the point ${pt(A)} and B is the point ${pt(B)}. Find the vector AB.`,
      options: vecOpts(ab, [sub(A, B), add(A, B), [B[0], B[1]]]),
      steps: ["AB = (position of B) − (position of A): end minus start.", `AB = (${m(B[0])} − ${br(A[0])}, ${m(B[1])} − ${br(A[1])}) = ${vec(ab)}.`],
      tip: "End minus start. Doing start minus end gives BA, the vector the other way.",
    };
  },
  (rng: Rng): MadeQuestion => {
    const A: V = [nz(rng, -4, 4), nz(rng, -4, 4)];
    const v: V = [nz(rng, -4, 4), nz(rng, -4, 4)];
    const B = add(A, v);
    return {
      prompt: `The point A is ${pt(A)} and the vector AB = ${vec(v)}. Find the coordinates of B.`,
      options: vecOpts(B, [sub(A, v), v, sub(v, A)]),
      steps: ["AB = B − A, so B = A + AB.", `B = ${pt(A)} + ${vec(v)} = ${pt(B)}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const e = rng.int(2, 9);
    const n = rng.int(2, 9);
    const west = rng.next() < 0.5;
    const south = rng.next() < 0.5;
    const ans: V = [west ? -e : e, south ? -n : n];
    return {
      prompt: `A boy walks ${e} km ${west ? "west" : "east"} and then ${n} km ${south ? "south" : "north"}. Taking east and north as positive, write his displacement as a column vector.`,
      options: vecOpts(ans, [[ans[1], ans[0]], [e, n], [-ans[0], -ans[1]]]),
      steps: [COLUMN_NOTE, `${west ? "West" : "East"} ${e} km gives x = ${m(ans[0])}; ${south ? "south" : "north"} ${n} km gives y = ${m(ans[1])}.`, `Displacement = ${vec(ans)}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const a: V = [nz(rng, -6, 6), nz(rng, -6, 6)];
    const b: V = [nz(rng, -6, 6), nz(rng, -6, 6)];
    const mid: V = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = (x: number) => m(Number(num(x)));
    const ans = `(${s(mid[0])}, ${s(mid[1])})`;
    return {
      prompt: `The position vectors of P and Q are OP = ${vec(a)} and OQ = ${vec(b)}. Find the position vector of M, the midpoint of PQ.`,
      options: options(ans, [vec(sub(b, a)), vec(add(a, b)), `(${s((b[0] - a[0]) / 2)}, ${s((b[1] - a[1]) / 2)})`], (k) => `(${s(mid[0] + k)}, ${s(mid[1])})`),
      steps: ["OM = ½(OP + OQ).", `OP + OQ = ${vec(add(a, b))}.`, `OM = ${ans}.`],
    };
  },
];

// ---------- Magnitude and direction ----------

const magnitudeMakers = [
  (rng: Rng): MadeQuestion => {
    const [a, b, c] = rng.pick(TRIPLES);
    const v: V = [rng.next() < 0.5 ? -a : a, rng.next() < 0.5 ? -b : b];
    return {
      prompt: `Find the magnitude of the vector ${vec(v)}.`,
      options: options(String(c), [String(a + b), String(c * c), String(Math.abs(v[0] + v[1]))], (k) => String(c + k)),
      steps: ["|(x, y)| = √(x² + y²): Pythagoras on the two components.", `√(${sq(v[0])} + ${sq(v[1])}) = √(${a * a} + ${b * b}) = √${c * c} = ${c}.`],
      tip: "Square first, so the minus signs disappear.",
    };
  },
  (rng: Rng): MadeQuestion => {
    let x = nz(rng, -7, 7);
    let y = nz(rng, -7, 7);
    if (Number.isInteger(Math.sqrt(x * x + y * y))) [x, y] = [x, y + 1 === 0 ? 2 : y + 1];
    const s = x * x + y * y;
    return {
      prompt: `Find |a| if a = ${vec([x, y])}. Leave your answer in surd form.`,
      options: options(`√${s}`, [`√${Math.abs(x) + Math.abs(y)}`, `${s}`, `√${Math.abs(x * x - y * y) || s + 2}`], (k) => `√${s + k}`),
      steps: [`|a| = √(${sq(x)} + ${sq(y)})`, `= √(${x * x} + ${y * y}) = √${s}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const [a, b, c] = rng.pick(TRIPLES);
    const A: V = [rng.int(-4, 1), rng.int(-4, 1)];
    const B: V = [A[0] + a, A[1] + b];
    return {
      figure: gridFigure({ points: { A, B }, joins: [["A", "B"]], alt: `Points A${pt(A)} and B${pt(B)}.` }),
      prompt: `A is ${pt(A)} and B is ${pt(B)}. Find |AB|, the distance from A to B.`,
      options: options(String(c), [String(a + b), String(c * c), String(Math.abs(b - a) || c + 2)], (k) => String(c + k)),
      steps: [`AB = ${vec([a, b])}.`, `|AB| = √(${a}² + ${b}²) = √${c * c} = ${c}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const cases = [
      { v: [3, 3] as V, ang: 45 },
      { v: [5, 5] as V, ang: 45 },
      { v: [4, 0] as V, ang: 0 },
      { v: [0, 6] as V, ang: 90 },
      { v: [-2, 2] as V, ang: 135 },
      { v: [-4, 0] as V, ang: 180 },
      { v: [-3, -3] as V, ang: 225 },
      { v: [0, -5] as V, ang: 270 },
    ];
    const { v, ang } = rng.pick(cases);
    return {
      prompt: `What angle does the vector ${vec(v)} make with the positive x-axis, measured anticlockwise?`,
      options: options(`${ang}°`, [`${(ang + 90) % 360}°`, `${(ang + 180) % 360}°`, `${(360 - ang) % 360 || 45}°`], (k) => `${(ang + 45 * k) % 360}°`),
      steps: [`Draw ${vec(v)} from the origin: ${m(v[0])} across, ${m(v[1])} up.`, v[0] !== 0 && v[1] !== 0 ? "Equal-sized components make 45° with the axes." : "It lies along an axis.", `Measured anticlockwise from the positive x-axis, the angle is ${ang}°.`],
    };
  },
];

// ---------- Equal and parallel vectors ----------

const parallelMakers = [
  (rng: Rng): MadeQuestion => {
    const p = nz(rng, -6, 9);
    const q = nz(rng, -6, 9);
    const a = rng.int(2, 6);
    const b = rng.int(1, 6);
    return {
      prompt: `The vectors (x + ${b}, ${a}y) and (${m(p + b)}, ${m(a * q)}) are equal. Find x and y.`,
      options: options(`x = ${m(p)}, y = ${m(q)}`, [`x = ${m(p + 2 * b)}, y = ${m(q)}`, `x = ${m(p)}, y = ${m(a * q)}`, `x = ${m(q)}, y = ${m(p)}`], (k) => `x = ${m(p + k)}, y = ${m(q - k)}`),
      steps: ["Equal vectors have equal components.", `x + ${b} = ${m(p + b)}, so x = ${m(p)}.`, `${a}y = ${m(a * q)}, so y = ${m(q)}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const u: V = [nz(rng, 1, 5), nz(rng, -5, 5)];
    const k = rng.pick([2, 3, -2, 4]);
    const v = scale(k, u);
    return {
      prompt: `The vector (${m(u[0])}, p) is parallel to (${m(v[0])}, ${m(v[1])}). Find p.`,
      options: options(m(u[1]), [m(v[1] - (v[0] - u[0])), m(v[1]), m(-u[1])], (j) => m(u[1] + j)),
      steps: ["Parallel vectors are multiples of each other.", `${m(v[0])} ÷ ${m(u[0])} = ${m(k)}, so (${m(v[0])}, ${m(v[1])}) = ${m(k)} × (${m(u[0])}, p).`, `${m(k)}p = ${m(v[1])}, so p = ${m(u[1])}.`],
      tip: "Parallel means one is a number times the other: the ratios x₁ : x₂ and y₁ : y₂ are the same.",
    };
  },
  (rng: Rng): MadeQuestion => {
    let u: V = [nz(rng, -4, 4), nz(rng, -4, 4)];
    if (Math.abs(u[0]) === Math.abs(u[1])) u = [u[0], u[1] > 0 ? u[1] + 1 : u[1] - 1];
    const k = rng.pick([2, 3, -1, -2]);
    const good = scale(k, u);
    return {
      prompt: `Which of these vectors is parallel to ${vec(u)}?`,
      options: options(vec(good), [vec([u[1], u[0]]), vec([u[0] + 1, u[1] + 1]), vec([-u[0], u[1]])], (j) => vec([good[0] + j, good[1]])),
      steps: ["A parallel vector is a multiple of the vector.", `${vec(good)} = ${m(k)} × ${vec(u)}, so it is parallel.`],
    };
  },
];

// ---------- Addition, subtraction and scalar multiples ----------

const operationMakers = [
  (rng: Rng): MadeQuestion => {
    const a: V = [nz(rng, -6, 6), nz(rng, -6, 6)];
    let b: V = [nz(rng, -6, 6), nz(rng, -6, 6)];
    if (b[0] === a[0] || b[1] === a[1]) b = [a[0] === 5 ? -3 : a[0] + 2, a[1] === -5 ? 4 : a[1] - 3];
    const p = rng.int(2, 3);
    const q = rng.int(1, 3);
    const ans = sub(scale(p, a), scale(q, b));
    return {
      prompt: `a = ${vec(a)} and b = ${vec(b)}. Find ${p}a − ${q === 1 ? "" : q}b.`,
      options: vecOpts(ans, [add(scale(p, a), scale(q, b)), sub(a, b), sub(scale(p, a), b)]),
      steps: [`${p}a = ${vec(scale(p, a))} and ${q === 1 ? "" : q}b = ${vec(scale(q, b))}.`, `${p}a − ${q === 1 ? "" : q}b = ${vec(ans)}.`],
      tip: "Multiply each component, then subtract top from top and bottom from bottom. Watch minus a minus.",
    };
  },
  (rng: Rng): MadeQuestion => {
    const [x, y, c] = rng.pick(TRIPLES);
    const b: V = [nz(rng, -4, 4), nz(rng, -4, 4)];
    const a: V = [x - b[0], y - b[1]];
    return {
      prompt: `a = ${vec(a)} and b = ${vec(b)}. Find |a + b|.`,
      options: options(String(c), [String(x + y), num(Math.hypot(...a) + Math.hypot(...b), 2), String(c * c)], (k) => String(c + k)),
      steps: [`a + b = ${vec([x, y])}.`, `|a + b| = √(${x}² + ${y}²) = √${c * c} = ${c}.`],
      tip: "Add the vectors first, then find the length. |a| + |b| is not |a + b|.",
    };
  },
  (rng: Rng): MadeQuestion => {
    const a: V = [nz(rng, -4, 4), nz(rng, -4, 4)];
    const b: V = [nz(rng, -4, 4), nz(rng, -4, 4)];
    const k = rng.pick([2, 3, -2, -3, 4]);
    const c = add(a, scale(k, b));
    return {
      prompt: `a = ${vec(a)}, b = ${vec(b)} and a + kb = ${vec(c)}. Find k.`,
      options: options(m(k), [m(-k), m(k + 1), m(2 * k)], (j) => m(k + j + 1)),
      steps: [`kb = ${vec(c)} − ${vec(a)} = ${vec(scale(k, b))}.`, `${vec(scale(k, b))} = k × ${vec(b)}, so k = ${m(k)}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const kinds = [
      { q: "In triangle OAB, OA = a and OB = b. Express AB in terms of a and b.", ans: "b − a", wrong: ["a − b", "a + b", "−a − b"], steps: ["AB = AO + OB.", "AO = −a, so AB = −a + b = b − a."] },
      { q: "OA = a and OB = b. M is the midpoint of AB. Express OM in terms of a and b.", ans: "½(a + b)", wrong: ["½(b − a)", "a + b", "b − a"], steps: ["OM = OA + ½AB.", "= a + ½(b − a) = ½a + ½b = ½(a + b)."] },
      { q: "OPQR is a parallelogram with OP = p and OR = r. Express the diagonal OQ in terms of p and r.", ans: "p + r", wrong: ["p − r", "r − p", "½(p + r)"], steps: ["OQ = OP + PQ.", "PQ is equal and parallel to OR, so PQ = r.", "OQ = p + r."] },
      { q: "OPQR is a parallelogram with OP = p and OR = r. Express the diagonal RP in terms of p and r.", ans: "p − r", wrong: ["r − p", "p + r", "½(p − r)"], steps: ["RP = RO + OP.", "RO = −r, so RP = −r + p = p − r."] },
    ];
    const k = rng.pick(kinds);
    return { prompt: k.q, options: [k.ans, ...k.wrong] as unknown as MadeQuestion["options"], steps: k.steps, tip: "Walk from the start to the end along vectors you know; going backwards along a vector flips its sign." };
  },
];

// ---------- Transformations ----------

type T = { name: string; rule: string; f: (p: V) => V; mirror?: { from: V; to: V; label: string } };

const reflections = (k: number): T[] => [
  { name: "the x-axis", rule: "(x, y) → (x, −y)", f: ([x, y]) => [x, -y] },
  { name: "the y-axis", rule: "(x, y) → (−x, y)", f: ([x, y]) => [-x, y] },
  { name: "the line y = x", rule: "(x, y) → (y, x)", f: ([x, y]) => [y, x], mirror: { from: [-6, -6], to: [6, 6], label: "y = x" } },
  { name: "the line y = −x", rule: "(x, y) → (−y, −x)", f: ([x, y]) => [-y, -x], mirror: { from: [-6, 6], to: [6, -6], label: "y = −x" } },
  { name: `the line x = ${m(k)}`, rule: `(x, y) → (${2 * k === 0 ? "" : `${m(2 * k)} − `}x, y)`.replace("( − x", "(−x"), f: ([x, y]) => [2 * k - x, y], mirror: { from: [k, -6], to: [k, 6], label: `x = ${m(k)}` } },
  { name: `the line y = ${m(k)}`, rule: `(x, y) → (x, ${m(2 * k)} − y)`, f: ([x, y]) => [x, 2 * k - y], mirror: { from: [-6, k], to: [6, k], label: `y = ${m(k)}` } },
];

const rotations: T[] = [
  { name: "90° anticlockwise", rule: "(x, y) → (−y, x)", f: ([x, y]) => [-y, x] },
  { name: "90° clockwise", rule: "(x, y) → (y, −x)", f: ([x, y]) => [y, -x] },
  { name: "180°", rule: "(x, y) → (−x, −y)", f: ([x, y]) => [-x, -y] },
  { name: "270° anticlockwise", rule: "(x, y) → (y, −x), the same as 90° clockwise", f: ([x, y]) => [y, -x] },
];

const point = (rng: Rng): V => {
  const x = nz(rng, -5, 5);
  let y = nz(rng, -5, 5);
  if (Math.abs(x) === Math.abs(y)) y = y > 0 ? y + 1 : y - 1;
  return [x, y];
};

const translationMakers = [
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const t: V = [nz(rng, -5, 5), nz(rng, -5, 5)];
    const ans = add(P, t);
    return {
      figure: gridFigure({ points: { P }, alt: `The point P${pt(P)}.` }),
      prompt: `The point P${pt(P)} is translated by the vector ${vec(t)}. Find the coordinates of its image P′.`,
      options: vecOpts(ans, [sub(P, t), [P[0] + t[1], P[1] + t[0]], t]),
      steps: ["A translation adds the vector to every point.", `P′ = ${pt(P)} + ${vec(t)} = ${pt(ans)}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const t: V = [nz(rng, -5, 5), nz(rng, -5, 5)];
    const Q = add(P, t);
    return {
      figure: gridFigure({ points: { P, "P′": Q }, arrows: [["P", "P′"]], alt: `P${pt(P)} and its image P′${pt(Q)}.` }),
      prompt: `A translation maps P${pt(P)} onto P′${pt(Q)}. Find the translation vector.`,
      options: vecOpts(t, [sub(P, Q), add(P, Q), Q]),
      steps: ["Translation vector = image − object.", `${pt(Q)} − ${pt(P)} = ${vec(t)}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const t: V = [nz(rng, -4, 4), nz(rng, -4, 4)];
    const Q = add(P, t);
    return {
      prompt: `Under the translation ${vec(t)}, a point is mapped onto ${pt(Q)}. Find the original point.`,
      options: vecOpts(P, [add(Q, t), t, [-P[0], -P[1]]]),
      steps: ["Undo the translation: subtract the vector from the image.", `${pt(Q)} − ${vec(t)} = ${pt(P)}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const A: V = [rng.int(-4, 0), rng.int(-3, 0)];
    const B: V = [A[0] + rng.int(2, 3), A[1]];
    const C: V = [A[0], A[1] + rng.int(2, 3)];
    const t: V = [nz(rng, 1, 4), nz(rng, -3, 3)];
    const ask = rng.pick(["A", "B", "C"] as const);
    const src = { A, B, C }[ask];
    return {
      figure: gridFigure({ points: { A, B, C }, joins: [["A", "B"], ["B", "C"], ["C", "A"]], alt: `Triangle ABC with A${pt(A)}, B${pt(B)}, C${pt(C)}.` }),
      prompt: `Triangle ABC has vertices A${pt(A)}, B${pt(B)} and C${pt(C)}. It is translated by ${vec(t)}. Find ${ask}′.`,
      options: vecOpts(add(src, t), [sub(src, t), [src[0] + t[1], src[1] + t[0]], t]),
      steps: ["Every vertex moves by the same vector.", `${ask}′ = ${pt(src)} + ${vec(t)} = ${pt(add(src, t))}.`],
      tip: "A translation slides the shape: same size, same way round.",
    };
  },
];

const reflectionMakers = [
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const t = rng.pick(reflections(0).slice(0, 2));
    const ans = t.f(P);
    return {
      figure: gridFigure({ points: { P }, alt: `The point P${pt(P)}.` }),
      prompt: `Find the image of P${pt(P)} after a reflection in ${t.name}.`,
      options: vecOpts(ans, [[-P[0], -P[1]], t.name === "the x-axis" ? [-P[0], P[1]] : [P[0], -P[1]], [P[1], P[0]]]),
      steps: [`Reflection in ${t.name}: ${t.rule}.`, `P′ = ${pt(ans)}.`],
      tip: "Reflecting in the x-axis keeps x and changes the sign of y. The y-axis does the opposite.",
    };
  },
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const t = rng.pick(reflections(0).slice(2, 4));
    const ans = t.f(P);
    return {
      figure: gridFigure({ points: { P }, mirror: t.mirror, alt: `The point P${pt(P)} and the line ${t.mirror?.label}.` }),
      prompt: `Find the image of P${pt(P)} after a reflection in ${t.name}.`,
      options: vecOpts(ans, [[-P[0], -P[1]], t.name.includes("−") ? [P[1], P[0]] : [-P[1], -P[0]], [P[0], -P[1]]]),
      steps: [`Reflection in ${t.name}: ${t.rule}.`, `P′ = ${pt(ans)}.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const k = nz(rng, -3, 3);
    const P = point(rng);
    const t = rng.pick(reflections(k).slice(4));
    const ans = t.f(P);
    const isX = t.name.includes("x =");
    return {
      figure: gridFigure({ points: { P }, mirror: t.mirror, alt: `The point P${pt(P)} and the mirror line ${t.mirror?.label}.` }),
      prompt: `Find the image of P${pt(P)} after a reflection in ${t.name}.`,
      options: vecOpts(ans, [isX ? [-P[0], P[1]] : [P[0], -P[1]], isX ? [P[0] + 2 * k, P[1]] : [P[0], P[1] + 2 * k], isX ? [k - P[0], P[1]] : [P[0], k - P[1]]]),
      steps: isX
        ? [`P is ${num(Math.abs(P[0] - k))} unit${Math.abs(P[0] - k) === 1 ? "" : "s"} ${P[0] > k ? "right" : "left"} of the line x = ${m(k)}.`, `The image is the same distance on the other side: x = 2 × ${br(k)} − ${br(P[0])} = ${m(ans[0])}.`, `y does not change: P′ = ${pt(ans)}.`]
        : [`P is ${num(Math.abs(P[1] - k))} unit${Math.abs(P[1] - k) === 1 ? "" : "s"} ${P[1] > k ? "above" : "below"} the line y = ${m(k)}.`, `The image is the same distance on the other side: y = 2 × ${br(k)} − ${br(P[1])} = ${m(ans[1])}.`, `x does not change: P′ = ${pt(ans)}.`],
      tip: "Measure the distance to the mirror, then go the same distance beyond it.",
    };
  },
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const all = reflections(0).slice(0, 4);
    const t = rng.pick(all);
    const Q = t.f(P);
    return {
      figure: gridFigure({ points: { P, "P′": Q }, alt: `P${pt(P)} and its image P′${pt(Q)}.` }),
      prompt: `A reflection maps P${pt(P)} onto P′${pt(Q)}. In which line is the mirror?`,
      options: [t.name.replace("the ", "The "), ...all.filter((o) => o !== t).map((o) => o.name.replace("the ", "The "))] as unknown as MadeQuestion["options"],
      steps: [`Compare: ${pt(P)} → ${pt(Q)}.`, `That is the rule ${t.rule}, a reflection in ${t.name}.`],
    };
  },
];

const rotationMakers = [
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const t = rng.pick(rotations);
    const ans = t.f(P);
    return {
      figure: gridFigure({ points: { P }, alt: `The point P${pt(P)}.` }),
      prompt: `P${pt(P)} is rotated ${t.name} about the origin. Find its image P′.`,
      options: vecOpts(ans, rotations.filter((o) => o.f(P).join() !== ans.join()).map((o) => o.f(P)).concat([[P[1], P[0]]])),
      steps: [`Rotation of ${t.name} about O: ${t.rule}.`, `P′ = ${pt(ans)}.`],
      tip: "90° anticlockwise: swap the numbers and change the sign of the new first one.",
    };
  },
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const t = rng.pick(rotations.slice(0, 3));
    const Q = t.f(P);
    const names = ["90° anticlockwise", "90° clockwise", "180°", "a reflection in the y-axis"];
    return {
      figure: gridFigure({ points: { P, "P′": Q }, alt: `P${pt(P)} and its image P′${pt(Q)}.` }),
      prompt: `P${pt(P)} is mapped onto P′${pt(Q)} by a rotation about the origin. Describe the rotation.`,
      options: [t.name, ...names.filter((n) => n !== t.name)].slice(0, 4) as unknown as MadeQuestion["options"],
      steps: [`${pt(P)} → ${pt(Q)} fits the rule ${t.rule}.`, `So it is a rotation of ${t.name} about the origin.`],
    };
  },
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const t = rng.pick(rotations.slice(0, 3));
    const Q = t.f(P);
    const back = t.name === "90° anticlockwise" ? rotations[1] : t.name === "90° clockwise" ? rotations[0] : rotations[2];
    return {
      prompt: `After a rotation of ${t.name} about the origin, the image of a point is ${pt(Q)}. Find the original point.`,
      options: vecOpts(P, [t.f(Q), [Q[1], Q[0]], [-Q[0], Q[1]]].filter((w) => w.join() !== P.join()) as V[]),
      steps: [`Undo it with a rotation of ${back.name}: ${back.rule}.`, `${pt(Q)} → ${pt(back.f(Q))}.`],
    };
  },
  // Combined transformations.
  (rng: Rng): MadeQuestion => {
    const P = point(rng);
    const r1 = rng.pick(reflections(0).slice(0, 3));
    const r2 = rng.pick(rotations.slice(0, 3));
    const mid = r1.f(P);
    const ans = r2.f(mid);
    return {
      prompt: `P${pt(P)} is reflected in ${r1.name}, and the image is then rotated ${r2.name} about the origin. Find the final image.`,
      options: vecOpts(ans, [r1.f(r2.f(P)), mid, r2.f(P)].filter((w) => w.join() !== ans.join())),
      steps: [`Reflection in ${r1.name}: ${pt(P)} → ${pt(mid)}.`, `Rotation ${r2.name}: ${pt(mid)} → ${pt(ans)}.`],
      tip: "Do the transformations in the order given; the other order can give a different point.",
    };
  },
];

export const SS3_VECTORS: SyllabusChapter = {
  n: 22,
  title: "Vectors and transformations in a plane",
  term: 3,
  world: "solar-lab",
  sections: [
    { title: "Vectors and their components", makers: componentMakers },
    { title: "Magnitude and direction of a vector", makers: magnitudeMakers },
    { title: "Equal and parallel vectors", makers: parallelMakers },
    { title: "Addition, subtraction and scalar multiples of vectors", makers: operationMakers },
    { title: "Translation", makers: translationMakers },
    { title: "Reflection", makers: reflectionMakers },
    { title: "Rotation about the origin", makers: rotationMakers },
  ],
};
