// src/lib/class-practice/syllabus/fm2-part1.ts
// SSS 2 Further Mathematics, chapters 1–9, in the section order of New
// Further Mathematics Project 2 (contents page only). SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import { frac, lead, nonZero, quad, signed, sup, term } from "./helpers";
import { facts, mk, pick } from "./jss1";
import { SS2_QUADRATICS, SS2_SIMULTANEOUS } from "./ss2-algebra";
import { SS2_LOGIC } from "./ss2-reasoning";
import { SS3_DIFFERENTIATION } from "./ss3-part2";
import { SS3_TRIG_GRAPHS } from "./ss3-part1";
import type { Maker, SyllabusChapter } from "./types";
import { factoriseRows, lines, rootRows } from "./board-algebra";

/** Polynomial text from coefficients, highest power first. */
export function poly(cs: readonly number[], v = "x"): string {
  const n = cs.length - 1;
  const unit = (p: number) => (p === 0 ? "" : p === 1 ? v : `${v}${sup(p)}`);
  let out = "";
  cs.forEach((c, i) => {
    const p = n - i;
    if (c === 0) return;
    out += out === "" ? lead(c, unit(p)) : term(c, unit(p));
  });
  return out || "0";
}

/** Value of a polynomial (coefficients highest first) at x. */
export const evalPoly = (cs: readonly number[], x: number) => cs.reduce((acc, c) => acc * x + c, 0);

/** Multiply two polynomials. */
export function mulPoly(a: readonly number[], b: readonly number[]): number[] {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

const bracket = (x: number) => (x < 0 ? `(${signed(x)})` : String(x));
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const nCr = (n: number, r: number) => Math.round(fact(n) / (fact(r) * fact(n - r)));
const nPr = (n: number, r: number) => Math.round(fact(n) / fact(n - r));

// ---------------- Chapter 1: Algebraic equations ----------------

/** Two integer roots r, s and a leading coefficient 1 or a small a. */
function rootsPair(rng: Rng) {
  const r = nonZero(rng, -7, 7);
  let s = nonZero(rng, -7, 7);
  if (s === r) s = r === 7 ? -2 : r + 1;
  return [Math.min(r, s), Math.max(r, s)] as const;
}

const discriminant: Maker = (rng) => {
  const a = nonZero(rng, -4, 5);
  const b = rng.int(-9, 9);
  const c = nonZero(rng, -9, 9);
  const d = b * b - 4 * a * c;
  const nature = d > 0 ? "two real and distinct roots" : d === 0 ? "two equal roots" : "no real roots";
  return mk(
    `For the quadratic trinomial ${quad(a, b, c)}, find b² − 4ac and say what kind of roots ${quad(a, b, c)} = 0 has.`,
    `${signed(d)}: ${nature}`,
    [
      `${signed(b * b + 4 * a * c)}: ${b * b + 4 * a * c > 0 ? "two real and distinct roots" : b * b + 4 * a * c === 0 ? "two equal roots" : "no real roots"}`,
      `${signed(d)}: ${d > 0 ? "no real roots" : "two real and distinct roots"}`,
      `${signed(-d)}: ${-d > 0 ? "two real and distinct roots" : -d === 0 ? "two equal roots" : "no real roots"}`,
    ],
    [
      `a = ${signed(a)}, b = ${signed(b)}, c = ${signed(c)}.`,
      `b² − 4ac = ${bracket(b)}² − 4 × ${bracket(a)} × ${bracket(c)} = ${signed(d)}.`,
      `b² − 4ac > 0: two distinct roots; = 0: equal roots; < 0: no real roots. So ${nature}.`,
    ],
    (k) => `${signed(d + 4 * (k + 1))}: two equal roots`,
    "The discriminant b² − 4ac tells you the nature of the roots before you solve.",
  );
};

const factorTrinomial: Maker = (rng) => {
  const [r, s] = rootsPair(rng);
  const p = rng.pick([1, 1, 2, 3]);
  // (p x − r)(x − s)
  const a = p;
  const b = -(p * s + r);
  const c = r * s;
  const f1 = p === 1 ? `(x ${r > 0 ? "−" : "+"} ${Math.abs(r)})` : `(${p}x ${r > 0 ? "−" : "+"} ${Math.abs(r)})`;
  const f2 = `(x ${s > 0 ? "−" : "+"} ${Math.abs(s)})`;
  const flip = (t: string) => t.replace(/[−+]/, (m) => (m === "−" ? "+" : "−"));
  const made = mk(
    `Factorise ${quad(a, b, c)}.`,
    `${f1}${f2}`,
    [`${flip(f1)}${flip(f2)}`, `${f1}${flip(f2)}`, `${flip(f1)}${f2}`],
    [
      `Look for two numbers whose product is ac = ${signed(a * c)} and whose sum is b = ${signed(b)}: ${signed(-p * s)} and ${signed(-r)}.`,
      `Split the middle term and group: ${quad(a, b, c)} = ${f1}${f2}.`,
    ],
    (k) => `(x + ${k + 1})(x − ${k + 2})`,
    "Check by expanding: the brackets must give back every term.",
  );
  return { ...made, board: lines(factoriseRows(p, -r, 1, -s)) };
};

const solveByFactor: Maker = (rng) => {
  const [r, s] = rootsPair(rng);
  const b = -(r + s);
  const c = r * s;
  const made = mk(
    `Solve the quadratic equation ${quad(1, b, c)} = 0.`,
    `x = ${signed(r)} or x = ${signed(s)}`,
    [
      `x = ${signed(-r)} or x = ${signed(-s)}`,
      `x = ${signed(r)} or x = ${signed(-s)}`,
      `x = ${signed(b)} or x = ${signed(c)}`,
    ],
    [
      `Two numbers with product ${signed(c)} and sum ${signed(b)}: ${signed(-r)} and ${signed(-s)}.`,
      `(x ${r > 0 ? "−" : "+"} ${Math.abs(r)})(x ${s > 0 ? "−" : "+"} ${Math.abs(s)}) = 0, so x = ${signed(r)} or x = ${signed(s)}.`,
    ],
    (k) => `x = ${signed(r + k + 1)} or x = ${signed(s + k + 1)}`,
    "If a product is zero, one of the factors must be zero.",
  );
  return { ...made, board: lines([...factoriseRows(1, -r, 1, -s), ...rootRows(1, -r, 1, -s)]) };
};

const sumProduct: Maker = (rng) => {
  const a = rng.pick([1, 2, 3, 4, 5]);
  const b = nonZero(rng, -9, 9);
  const c = nonZero(rng, -9, 9);
  const kind = rng.int(0, 1);
  const ans = kind === 0 ? frac(-b, a) : frac(c, a);
  return mk(
    `α and β are the roots of ${quad(a, b, c)} = 0. Find ${kind === 0 ? "α + β" : "αβ"}.`,
    ans,
    [
      kind === 0 ? frac(b, a) : frac(-c, a),
      kind === 0 ? frac(c, a) : frac(-b, a),
      kind === 0 ? frac(-a, b) : frac(a, c),
    ].filter((x) => x !== ans),
    [
      `For ax² + bx + c = 0: α + β = −b/a and αβ = c/a.`,
      kind === 0 ? `α + β = −(${signed(b)})/${a} = ${ans}.` : `αβ = c/a = ${ans}.`,
    ],
    (k) => frac(-b + (k + 1) * a, a),
    "Sum of roots = −b/a; product of roots = c/a.",
  );
};

const symmetric: Maker = (rng) => {
  const S = nonZero(rng, -6, 6);
  const P = nonZero(rng, -6, 6);
  const kind = rng.int(0, 2);
  const eq = quad(1, -S, P);
  if (kind === 0) {
    const v = S * S - 2 * P;
    return mk(
      `α and β are the roots of ${eq} = 0. Find α² + β².`,
      signed(v),
      [signed(S * S + 2 * P), signed(S * S - P), signed(S * S)].filter((x) => x !== signed(v)),
      [
        `α + β = ${signed(S)} and αβ = ${signed(P)}.`,
        `α² + β² = (α + β)² − 2αβ = ${bracket(S)}² − 2(${signed(P)}) = ${signed(v)}.`,
      ],
      (k) => signed(v + k + 1),
      "Write every symmetric expression in terms of α + β and αβ.",
    );
  }
  if (kind === 1) {
    const ans = frac(S, P);
    return mk(
      `α and β are the roots of ${eq} = 0. Find 1/α + 1/β.`,
      ans,
      [frac(P, S), frac(-S, P), frac(S * S - 2 * P, P)].filter((x) => x !== ans),
      [`α + β = ${signed(S)} and αβ = ${signed(P)}.`, `1/α + 1/β = (α + β)/αβ = ${signed(S)}/${bracket(P)} = ${ans}.`],
      (k) => frac(S + k + 1, P),
      "Write every symmetric expression in terms of α + β and αβ.",
    );
  }
  const v = S * S - 4 * P;
  return mk(
    `α and β are the roots of ${eq} = 0. Find (α − β)².`,
    signed(v),
    [signed(S * S + 4 * P), signed(S * S - 2 * P), signed(4 * P - S * S)].filter((x) => x !== signed(v)),
    [
      `α + β = ${signed(S)} and αβ = ${signed(P)}.`,
      `(α − β)² = (α + β)² − 4αβ = ${bracket(S)}² − 4(${signed(P)}) = ${signed(v)}.`,
    ],
    (k) => signed(v + 2 * (k + 1)),
    "Write every symmetric expression in terms of α + β and αβ.",
  );
};

const graphFacts: Maker = (rng) => {
  const a = nonZero(rng, -3, 3);
  const h = rng.int(-4, 4);
  const b = -2 * a * h;
  const c = rng.int(-9, 9);
  const kind = rng.int(0, 1);
  if (kind === 0)
    return mk(
      `Find the equation of the axis of symmetry of the graph of y = ${quad(a, b, c)}.`,
      `x = ${signed(h)}`,
      [`x = ${signed(-h)}`, `y = ${signed(c)}`, `x = ${signed(c)}`].filter((x) => x !== `x = ${signed(h)}`),
      [`The axis of symmetry is x = −b/(2a).`, `x = −(${signed(b)})/(2 × ${bracket(a)}) = ${signed(h)}.`],
      (k) => `x = ${signed(h + k + 1)}`,
      "The graph is symmetrical about the vertical line through its turning point.",
    );
  return mk(
    `The graph of y = ${quad(a, b, c)} is drawn. Where does it cut the y-axis, and which way does it open?`,
    `(0, ${signed(c)}); it opens ${a > 0 ? "upwards (∪)" : "downwards (∩)"}`,
    [
      `(0, ${signed(c)}); it opens ${a > 0 ? "downwards (∩)" : "upwards (∪)"}`,
      `(${signed(c)}, 0); it opens ${a > 0 ? "upwards (∪)" : "downwards (∩)"}`,
      `(0, ${signed(a)}); it opens ${a > 0 ? "upwards (∪)" : "downwards (∩)"}`,
    ],
    [
      `At the y-axis x = 0, so y = ${signed(c)}.`,
      `a = ${signed(a)} is ${a > 0 ? "positive: a ∪ shape" : "negative: a ∩ shape"}.`,
    ],
    (k) => `(0, ${signed(c + k + 1)}); it opens upwards (∪)`,
  );
};

const maxMin: Maker = (rng) => {
  const a = nonZero(rng, -3, 3);
  const h = rng.int(-4, 4);
  const kk = rng.int(-9, 9);
  const b = -2 * a * h;
  const c = a * h * h + kk;
  const word = a > 0 ? "minimum" : "maximum";
  return mk(
    `Find the ${word} value of y = ${quad(a, b, c)} and the value of x where it occurs.`,
    `${word} ${signed(kk)} at x = ${signed(h)}`,
    [
      `${word} ${signed(c)} at x = 0`,
      `${word} ${signed(kk)} at x = ${signed(-h)}`,
      `${a > 0 ? "maximum" : "minimum"} ${signed(kk)} at x = ${signed(h)}`,
    ],
    [
      `Turning point at x = −b/(2a) = ${signed(h)}.`,
      `y = ${quad(a, b, c).replace(/x/g, `(${signed(h)})`)} = ${signed(kk)}.`,
      `a ${a > 0 ? "> 0, so it is a minimum" : "< 0, so it is a maximum"}.`,
    ],
    (k) => `${word} ${signed(kk + k + 1)} at x = ${signed(h)}`,
    "Completing the square: a(x − h)² + k has its turning point at (h, k).",
  );
};

const C1: SyllabusChapter = {
  n: 1,
  title: "Algebraic equations",
  term: 1,
  world: "workshop",
  sections: [
    { title: "Quadratic trinomial", makers: [discriminant] },
    { title: "Factorising a quadratic trinomial", makers: [factorTrinomial] },
    { title: "Quadratic equations", makers: [solveByFactor] },
    { title: "Completing the square", makers: pick(SS2_QUADRATICS, 1, 2) },
    { title: "The quadratic formula", makers: pick(SS2_QUADRATICS, 4, 3) },
    { title: "Sum and product of roots", makers: [sumProduct, ...pick(SS2_QUADRATICS, 5)] },
    { title: "Symmetric properties of roots", makers: [symmetric] },
    { title: "Graph of y = ax² + bx + c", makers: [graphFacts] },
    { title: "Maximum and minimum values", makers: [maxMin] },
    { title: "Linear and quadratic simultaneous equations", makers: pick(SS2_SIMULTANEOUS, 1, 3) },
  ],
};

// ---------------- Chapter 2: Polynomials ----------------

const randPoly = (rng: Rng, deg: number) => [nonZero(rng, -4, 5), ...Array.from({ length: deg }, () => rng.int(-7, 7))];

const addPoly: Maker = (rng) => {
  const p = randPoly(rng, 3);
  const q = randPoly(rng, 2);
  const q4 = [0, ...q];
  const sub = rng.next() < 0.5;
  const r = p.map((c, i) => (sub ? c - q4[i] : c + q4[i]));
  const wrong = p.map((c, i) => (sub ? c + q4[i] : c - q4[i]));
  return mk(
    `P(x) = ${poly(p)} and Q(x) = ${poly(q)}. Find P(x) ${sub ? "−" : "+"} Q(x).`,
    poly(r),
    [poly(wrong), poly(r.map((c, i) => (i === 3 ? c + 2 : c))), poly(r.map((c, i) => (i === 1 ? -c || 1 : c)))],
    [
      `Collect like terms (same power of x).`,
      `${sub ? "Change every sign in Q, then add" : "Add the coefficients of each power"}: ${poly(r)}.`,
    ],
    (k) => poly(r.map((c, i) => (i === 2 ? c + k + 1 : c))),
    "Line up the powers of x before you add or subtract.",
  );
};

const mulPolyMaker: Maker = (rng) => {
  const a = nonZero(rng, -5, 5);
  const q = [1, rng.int(-5, 5), nonZero(rng, -6, 6)];
  const r = mulPoly([1, a], q);
  return mk(
    `Expand (${poly([1, a])})(${poly(q)}).`,
    poly(r),
    [poly(mulPoly([1, -a], q)), poly([1, q[1] + a, q[2], a * q[2]]), poly([1, q[1], q[2] + a, a * q[2]])].filter(
      (x) => x !== poly(r),
    ),
    [`Multiply every term of the second bracket by x, then by ${signed(a)}.`, `Collect like terms: ${poly(r)}.`],
    (k) => poly(r.map((c, i) => (i === 1 ? c + k + 1 : c))),
  );
};

/** Synthetic division of a cubic by (x − r). */
const dividePoly: Maker = (rng) => {
  const r = nonZero(rng, -4, 4);
  const q = [nonZero(rng, -3, 4), rng.int(-6, 6), rng.int(-6, 6)];
  const R = rng.int(-9, 9);
  const p = mulPoly(q, [1, -r]).map((c, i) => (i === 3 ? c + R : c));
  return mk(
    `Divide ${poly(p)} by ${poly([1, -r])}. Give the quotient and remainder.`,
    `quotient ${poly(q)}, remainder ${signed(R)}`,
    [
      `quotient ${poly(q.map((c, i) => (i === 2 ? c + R : c)))}, remainder 0`,
      `quotient ${poly(q)}, remainder ${signed(-R || 5)}`,
      `quotient ${poly(q.map((c, i) => (i === 1 ? -c || 2 : c)))}, remainder ${signed(R)}`,
    ],
    [
      `Synthetic division by x = ${signed(r)}: bring down ${signed(p[0])}, multiply by ${signed(r)} and add, column by column.`,
      `Row: ${q.map(signed).join(", ")} | ${signed(R)}.`,
      `Quotient ${poly(q)}, remainder ${signed(R)}.`,
    ],
    (k) => `quotient ${poly(q)}, remainder ${signed(R + k + 1)}`,
    "Check: (divisor × quotient) + remainder must give back the dividend.",
  );
};

const cubicRoots = (rng: Rng) => {
  const set = new Set<number>();
  while (set.size < 3) set.add(rng.int(-4, 4));
  return [...set].sort((a, b) => a - b);
};

const zeroMaker: Maker = (rng) => {
  const rs = cubicRoots(rng);
  const p = mulPoly(mulPoly([1, -rs[0]], [1, -rs[1]]), [1, -rs[2]]);
  const z = rng.pick(rs);
  const wrong = [5, -5, 6, -6, 7].filter((v) => evalPoly(p, v) !== 0).slice(0, 3);
  return mk(
    `Which of these is a zero of P(x) = ${poly(p)}?`,
    `x = ${signed(z)}`,
    wrong.map((w) => `x = ${signed(w)}`),
    [`A zero makes P(x) = 0.`, `P(${signed(z)}) = 0 ✓; the others give a non-zero value.`],
    (k) => `x = ${signed(8 + k)}`,
    "Try the factors of the constant term first.",
  );
};

const remainderMaker: Maker = (rng) => {
  const p = randPoly(rng, 3);
  const a = nonZero(rng, -3, 3);
  if (rng.next() < 0.5) {
    const v = evalPoly(p, a);
    return mk(
      `Find the remainder when ${poly(p)} is divided by ${poly([1, -a])}.`,
      signed(v),
      [signed(evalPoly(p, -a)), signed(p[3]), signed(v + p[0])].filter((x) => x !== signed(v)),
      [`Remainder theorem: the remainder is P(${signed(a)}).`, `P(${signed(a)}) = ${signed(v)}.`],
      (k) => signed(v + k + 2),
      "Dividing by (x − a) leaves remainder P(a); for (x + a) use P(−a).",
    );
  }
  const R = rng.int(-9, 9);
  // choose k so that P(a) = R where the constant term is k
  const base = evalPoly([...p.slice(0, 3), 0], a);
  const k = R - base;
  const shown = `${poly([...p.slice(0, 3), 0])} + k`;
  return mk(
    `When ${shown} is divided by ${poly([1, -a])}, the remainder is ${signed(R)}. Find k.`,
    signed(k),
    [signed(R + base), signed(-k), signed(k + a)].filter((x) => x !== signed(k)),
    [`P(${signed(a)}) = ${signed(base)} + k.`, `${signed(base)} + k = ${signed(R)}, so k = ${signed(k)}.`],
    (j) => signed(k + j + 2),
    "Dividing by (x − a) leaves remainder P(a); for (x + a) use P(−a).",
  );
};

const cubicGraph: Maker = (rng) => {
  const rs = cubicRoots(rng);
  const p = mulPoly(mulPoly([1, -rs[0]], [1, -rs[1]]), [1, -rs[2]]);
  const ans = rs.map(signed).join(", ");
  return mk(
    `y = ${poly(p)} = ${rs
      .map((r) => `(x ${r > 0 ? "−" : "+"} ${Math.abs(r)})`)
      .join("")
      .replace(/\(x \+ 0\)|\(x − 0\)/, "x")}. Where does its graph cross the x-axis?`,
    `x = ${ans}`,
    [
      `x = ${rs.map((r) => signed(-r)).join(", ")}`,
      `x = ${rs.slice(0, 2).map(signed).join(", ")} only`,
      `y = ${signed(p[3])} only`,
    ].filter((x) => x !== `x = ${ans}`),
    [`The graph crosses the x-axis where y = 0.`, `Each bracket = 0 gives x = ${ans}.`],
    (k) => `x = ${rs.map((r) => signed(r + k + 1)).join(", ")}`,
    "A cubic with three real roots crosses the x-axis three times and has two turning points.",
  );
};

const cubicRootSums: Maker = (rng) => {
  const a = rng.pick([1, 2, 3]);
  const b = nonZero(rng, -9, 9);
  const c = nonZero(rng, -9, 9);
  const d = nonZero(rng, -9, 9);
  const kind = rng.int(0, 2);
  const ans = kind === 0 ? frac(-b, a) : kind === 1 ? frac(c, a) : frac(-d, a);
  const what = ["α + β + γ", "αβ + βγ + γα", "αβγ"][kind];
  return mk(
    `α, β and γ are the roots of ${poly([a, b, c, d])} = 0. Find ${what}.`,
    ans,
    [frac(b, a), frac(-c, a), frac(d, a), frac(-b, a), frac(c, a), frac(-d, a)].filter((x) => x !== ans).slice(0, 3),
    [`For ax³ + bx² + cx + d = 0: Σα = −b/a, Σαβ = c/a, αβγ = −d/a.`, `${what} = ${ans}.`],
    (k) => frac(-b + (k + 1) * a, a),
    "The signs alternate: −b/a, +c/a, −d/a.",
  );
};

const C2: SyllabusChapter = {
  n: 2,
  title: "Polynomials",
  term: 1,
  world: "workshop",
  sections: [
    { title: "Addition and subtraction of polynomials", makers: [addPoly] },
    { title: "Multiplication of polynomials", makers: [mulPolyMaker] },
    { title: "Division of polynomials", makers: [dividePoly] },
    { title: "Zeros of a polynomial", makers: [zeroMaker] },
    { title: "The remainder theorem", makers: [remainderMaker] },
    { title: "Graphs of polynomial functions", makers: [cubicGraph] },
    { title: "Roots of cubic equations", makers: [cubicRootSums] },
  ],
};

// ---------------- Chapter 3: Propositional logic ----------------

const OPS: { text: string; f: (p: boolean, q: boolean) => boolean }[] = [
  { text: "p ∧ q", f: (p, q) => p && q },
  { text: "p ∨ q", f: (p, q) => p || q },
  { text: "p ⇒ q", f: (p, q) => !p || q },
  { text: "p ⇔ q", f: (p, q) => p === q },
  { text: "~p ∨ q", f: (p, q) => !p || q },
  { text: "p ∧ ~q", f: (p, q) => p && !q },
  { text: "~(p ∨ q)", f: (p, q) => !(p || q) },
  { text: "(p ⇒ q) ∧ p", f: (p, q) => (!p || q) && p },
];
const TF = (b: boolean) => (b ? "T" : "F");

const truthRow: Maker = (rng) => {
  const op = rng.pick(OPS);
  const rows = [
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ] as const;
  const col = rows.map(([p, q]) => TF(op.f(p, q))).join(" ");
  const others = OPS.map((o) => rows.map(([p, q]) => TF(o.f(p, q))).join(" ")).filter((c) => c !== col);
  const uniq = [...new Set(others)];
  return mk(
    `With rows (p, q) = TT, TF, FT, FF, which is the truth-table column for ${op.text}?`,
    col,
    rng.shuffle(uniq).slice(0, 3),
    [`Work out ${op.text} row by row.`, `Column: ${col}.`],
    (k) => ["T T T T", "F F F F", "T F T F", "F T F T"][k % 4],
    "p ⇒ q is false only when p is true and q is false; p ⇔ q is true when p and q match.",
  );
};

const truthValue: Maker = (rng) => {
  const op = rng.pick(OPS);
  const p = rng.next() < 0.5;
  const q = rng.next() < 0.5;
  const v = op.f(p, q);
  return mk(
    `p is ${p ? "true" : "false"} and q is ${q ? "true" : "false"}. What is the truth value of ${op.text}?`,
    v ? "True" : "False",
    [v ? "False" : "True", "It cannot be decided", "Neither true nor false"],
    [`Put p = ${TF(p)} and q = ${TF(q)} into ${op.text}.`, `It is ${v ? "true" : "false"}.`],
    () => "Both true and false",
  );
};

const C3: SyllabusChapter = {
  n: 3,
  title: "Propositional logic",
  term: 1,
  world: "exam-hall",
  sections: [
    { title: "Propositions", makers: pick(SS2_LOGIC, 0) },
    { title: "Compound propositions", makers: [truthValue] },
    { title: "Truth tables", makers: [truthRow, ...pick(SS2_LOGIC, 1)] },
    {
      title: "The biconditional",
      makers: [
        facts([
          {
            q: "p ⇔ q is true when:",
            a: "p and q have the same truth value",
            w: ["p is true only", "q is false only", "p and q differ"],
          },
          { q: "p ⇔ q is equivalent to:", a: "(p ⇒ q) ∧ (q ⇒ p)", w: ["(p ⇒ q) ∨ (q ⇒ p)", "p ∧ q", "~p ⇒ q"] },
          { q: "Read p ⇔ q in words:", a: "p if and only if q", w: ["p or q", "if p then q", "p and not q"] },
        ]),
      ],
    },
    {
      title: "Negation of compound, conditional and biconditional propositions",
      makers: [
        facts([
          {
            q: "~(p ∧ q) is equivalent to:",
            a: "~p ∨ ~q",
            w: ["~p ∧ ~q", "p ∨ q", "~p ∧ q"],
            why: "De Morgan: the negation of 'and' is 'or' of the negations.",
          },
          {
            q: "~(p ∨ q) is equivalent to:",
            a: "~p ∧ ~q",
            w: ["~p ∨ ~q", "p ∧ q", "~p ∨ q"],
            why: "De Morgan: the negation of 'or' is 'and' of the negations.",
          },
          {
            q: "~(p ⇒ q) is equivalent to:",
            a: "p ∧ ~q",
            w: ["~p ⇒ ~q", "q ⇒ p", "~p ∧ q"],
            why: "p ⇒ q fails only when p is true and q is false.",
          },
          {
            q: "~(p ⇔ q) is equivalent to:",
            a: "p ⇔ ~q",
            w: ["~p ⇔ ~q", "p ∧ q", "p ⇒ ~q"],
            why: "The biconditional fails exactly when p and q differ.",
          },
          {
            q: "Negate: 'If it rains, the match is cancelled.'",
            a: "It rains and the match is not cancelled.",
            w: [
              "If it does not rain, the match is not cancelled.",
              "It does not rain and the match is cancelled.",
              "If the match is cancelled, it rains.",
            ],
            why: "~(p ⇒ q) ≡ p ∧ ~q.",
          },
        ]),
      ],
    },
    { title: "Tautologies and contradictions", makers: pick(SS2_LOGIC, 3) },
    { title: "Laws of the algebra of propositions", makers: pick(SS2_LOGIC, 4) },
  ],
};

// ---------------- Chapter 4: Predicate logic ----------------

const PREDS: { text: string; f: (x: number) => boolean }[] = [
  { text: "x² < 20", f: (x) => x * x < 20 },
  { text: "x is a prime number", f: (x) => [2, 3, 5, 7, 11, 13].includes(x) },
  { text: "2x + 1 > 9", f: (x) => 2 * x + 1 > 9 },
  { text: "x is a factor of 12", f: (x) => 12 % x === 0 },
  { text: "x² − 5x + 6 = 0", f: (x) => x * x - 5 * x + 6 === 0 },
  { text: "x is even", f: (x) => x % 2 === 0 },
];

const truthSet: Maker = (rng) => {
  const P = rng.pick(PREDS);
  const top = rng.int(6, 9);
  const dom = Array.from({ length: top }, (_, i) => i + 1);
  const set = dom.filter(P.f);
  const show = (s: number[]) => `{${s.join(", ")}}`;
  const ans = show(set);
  return mk(
    `P(x): ${P.text}. The domain is {1, 2, …, ${top}}. Find the truth set of P(x).`,
    set.length ? ans : "∅",
    [show(dom.filter((x) => !P.f(x))), show(dom), show(set.slice(1).concat(top + 1))].filter((x) => x !== ans),
    [`Test each x in the domain.`, `P(x) is true for ${set.length ? set.join(", ") : "no x"}.`],
    (k) => show([k + 1]),
    "A statement function becomes a statement once x is given a value.",
  );
};

const quantifier: Maker = (rng) => {
  const P = rng.pick(PREDS);
  const top = rng.int(4, 8);
  const dom = Array.from({ length: top }, (_, i) => i + 1);
  const all = dom.every(P.f);
  const some = dom.some(P.f);
  const useAll = rng.next() < 0.5;
  const v = useAll ? all : some;
  const witness = useAll ? dom.find((x) => !P.f(x)) : dom.find(P.f);
  return mk(
    `Domain {1, 2, …, ${top}}. Is "${useAll ? "∀x" : "∃x"}, ${P.text}" true or false?`,
    v ? "True" : "False",
    [v ? "False" : "True", "It is not a proposition", "It depends on x"],
    [
      useAll ? `∀x means "for every x": one failure makes it false.` : `∃x means "there is at least one x".`,
      witness === undefined
        ? `No x ${useAll ? "fails" : "works"}, so it is ${v ? "true" : "false"}.`
        : `x = ${witness} ${useAll ? "fails" : "works"}, so it is ${v ? "true" : "false"}.`,
    ],
    () => "Both true and false",
    "Once a quantifier is attached, the statement function becomes a proposition with a truth value.",
  );
};

const counterExample: Maker = (rng) => {
  const a = rng.pick([3, 5, 11, 17, 23, 29]);
  const odds = Array.from({ length: 20 }, (_, i) => a + 2 * i);
  const isPrime = (n: number) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
  const first = odds.find((n) => !isPrime(n))!;
  const primes = odds.filter(isPrime).filter((n) => n < first + 12);
  return mk(
    `Claim: "Every odd number from ${a} upwards is prime." Which number is a counter-example?`,
    String(first),
    primes.slice(0, 3).map(String),
    [`A counter-example is one case where the claim fails.`, `${first} is odd but not prime, so the claim is false.`],
    (k) => String(first + 2 * k + 4),
    "One counter-example is enough to disprove a 'for all' statement.",
  );
};

const C4: SyllabusChapter = {
  n: 4,
  title: "Predicate logic",
  term: 1,
  world: "exam-hall",
  sections: [
    {
      title: "Predicates",
      makers: [
        facts([
          { q: "In 'Ada is a teacher', the predicate is:", a: "is a teacher", w: ["Ada", "a", "Ada is"] },
          { q: "In 'x is greater than 5', the subject is:", a: "x", w: ["is greater than 5", "5", "greater"] },
          { q: "In 'Lagos is a city', the predicate is:", a: "is a city", w: ["Lagos", "city", "Lagos is"] },
        ]),
      ],
    },
    { title: "Statement functions", makers: [truthSet] },
    { title: "Quantifiers", makers: [quantifier] },
    {
      title: "Negation of quantified propositions",
      makers: [
        facts([
          { q: "The negation of '∀x, P(x)' is:", a: "∃x, ~P(x)", w: ["∀x, ~P(x)", "∃x, P(x)", "~∃x, ~P(x)"] },
          { q: "The negation of '∃x, P(x)' is:", a: "∀x, ~P(x)", w: ["∃x, ~P(x)", "∀x, P(x)", "∃x, P(x)"] },
          {
            q: "Negate: 'All students passed.'",
            a: "Some students did not pass.",
            w: ["No student passed.", "All students failed.", "Some students passed."],
          },
          {
            q: "Negate: 'Some cars are red.'",
            a: "No car is red.",
            w: ["Some cars are not red.", "All cars are red.", "All cars are not blue."],
          },
        ]),
      ],
    },
    {
      title: "Theorem proving",
      makers: [
        counterExample,
        facts([
          {
            q: "Proving p ⇒ q by assuming ~q and reaching ~p is proof by:",
            a: "contrapositive",
            w: ["induction", "counter-example", "exhaustion"],
          },
          {
            q: "Assuming the statement is false and reaching an impossibility is proof by:",
            a: "contradiction",
            w: ["direct proof", "exhaustion", "counter-example"],
          },
          {
            q: "Checking every case one by one is proof by:",
            a: "exhaustion",
            w: ["contradiction", "induction", "contrapositive"],
          },
        ]),
      ],
    },
  ],
};

// ---------------- Chapter 5: Permutation and combination ----------------

const permMaker: Maker = (rng) => {
  const n = rng.int(5, 9);
  const r = rng.int(2, 4);
  const v = nPr(n, r);
  return mk(
    `In how many ways can ${r} of ${n} students be chosen to fill the posts of ${["", "", "captain and vice-captain", "captain, vice-captain and secretary", "chairman, secretary, treasurer and P.R.O."][r]}?`,
    String(v),
    [String(nCr(n, r)), String(n ** r), String(fact(n))].filter((x) => x !== String(v)),
    [
      `Order matters (different posts), so use ⁿPᵣ = n!/(n − r)!.`,
      `${n}P${r} = ${Array.from({ length: r }, (_, i) => n - i).join(" × ")} = ${v}.`,
    ],
    (k) => String(v + n * (k + 1)),
    "Arrangement (order matters) → permutation; selection (order does not matter) → combination.",
  );
};

const cyclicMaker: Maker = (rng) => {
  const n = rng.int(4, 8);
  const v = fact(n - 1);
  return mk(
    `In how many ways can ${n} people sit round a circular table?`,
    String(v),
    [String(fact(n)), String(fact(n - 1) / 2 || 1), String(n * n)].filter((x) => x !== String(v)),
    [`Fix one person's seat; arrange the other ${n - 1}.`, `(${n} − 1)! = ${n - 1}! = ${v}.`],
    (k) => String(v + k + 1),
    "Round a circle, rotations are the same arrangement: (n − 1)!.",
  );
};

const WORDS = ["LAGOS", "ABUJA", "KADUNA", "OYO", "BENIN", "IBADAN", "OSOGBO", "AKURE", "ENUGU", "MAKURDI"];
const wordArrange: Maker = (rng) => {
  const w = rng.pick(WORDS);
  const counts = new Map<string, number>();
  for (const ch of w) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  const reps = [...counts.values()].filter((c) => c > 1);
  const v = fact(w.length) / reps.reduce((a, c) => a * fact(c), 1);
  return mk(
    `How many different arrangements of the letters of the word ${w} are possible?`,
    String(v),
    [String(fact(w.length)), String(fact(w.length - 1)), String(v * 2)].filter((x) => x !== String(v)),
    [
      `${w} has ${w.length} letters${
        reps.length
          ? ` with repeats: ${[...counts]
              .filter(([, c]) => c > 1)
              .map(([l, c]) => `${l} × ${c}`)
              .join(", ")}`
          : ", all different"
      }.`,
      `${w.length}!${reps.map((c) => ` ÷ ${c}!`).join("")} = ${v}.`,
    ],
    (k) => String(v + k + 1),
    "Divide by the factorial of each repeat, because swapping identical letters gives nothing new.",
  );
};

const conditionalPerm: Maker = (rng) => {
  const n = rng.int(4, 7);
  const kind = rng.int(0, 1);
  if (kind === 0) {
    const v = 2 * fact(n - 1);
    return mk(
      `${n} friends, including Ade and Bola, stand in a line. In how many ways can this be done if Ade and Bola must stand together?`,
      String(v),
      [String(fact(n)), String(fact(n - 1)), String(fact(n) - v)].filter((x) => x !== String(v)),
      [
        `Tie Ade and Bola together as one unit: ${n - 1} units give ${n - 1}! arrangements.`,
        `They can swap inside the unit: × 2. Total = ${v}.`,
      ],
      (k) => String(v + k + 1),
      "Treat items that must be together as one block, then arrange inside the block.",
    );
  }
  const v = fact(n) - 2 * fact(n - 1);
  return mk(
    `${n} friends, including Ade and Bola, stand in a line. In how many ways can this be done if Ade and Bola must NOT stand together?`,
    String(v),
    [String(2 * fact(n - 1)), String(fact(n)), String(fact(n - 1))].filter((x) => x !== String(v)),
    [
      `All arrangements: ${n}! = ${fact(n)}. Together: 2 × ${n - 1}! = ${2 * fact(n - 1)}.`,
      `Not together = ${fact(n)} − ${2 * fact(n - 1)} = ${v}.`,
    ],
    (k) => String(v + k + 1),
    "'Not together' = all arrangements − 'together'.",
  );
};

const combMaker: Maker = (rng) => {
  if (rng.next() < 0.5) {
    const n = rng.int(6, 12);
    const r = rng.int(2, 4);
    const v = nCr(n, r);
    return mk(
      `In how many ways can a team of ${r} be chosen from ${n} players?`,
      String(v),
      [String(nPr(n, r)), String(n * r), String(nCr(n, r - 1))].filter((x) => x !== String(v)),
      [`Order does not matter, so use ⁿCᵣ = n!/(r!(n − r)!).`, `${n}C${r} = ${v}.`],
      (k) => String(v + k + 1),
      "ⁿCᵣ = ⁿPᵣ ÷ r!.",
    );
  }
  const m = rng.int(4, 7);
  const w = rng.int(3, 6);
  const a = rng.int(1, 3);
  const b = rng.int(1, 3);
  const v = nCr(m, a) * nCr(w, b);
  return mk(
    `A committee of ${a} ${a === 1 ? "man" : "men"} and ${b} ${b === 1 ? "woman" : "women"} is chosen from ${m} men and ${w} women. How many committees are possible?`,
    String(v),
    [String(nCr(m, a) + nCr(w, b)), String(nCr(m + w, a + b)), String(nPr(m, a) * nPr(w, b))].filter(
      (x) => x !== String(v),
    ),
    [
      `Men: ${m}C${a} = ${nCr(m, a)}. Women: ${w}C${b} = ${nCr(w, b)}.`,
      `Both choices happen together, so multiply: ${v}.`,
    ],
    (k) => String(v + k + 1),
    "'And' → multiply the counts; 'or' → add them.",
  );
};

const C5: SyllabusChapter = {
  n: 5,
  title: "Permutation and combination",
  term: 1,
  world: "football",
  sections: [
    { title: "Permutation", makers: [permMaker] },
    { title: "Cyclic permutation", makers: [cyclicMaker] },
    { title: "Permutation of indistinguishable objects", makers: [wordArrange] },
    { title: "Conditional permutation", makers: [conditionalPerm] },
    { title: "Combination", makers: [combMaker] },
  ],
};

// ---------------- Chapter 6: The binomial theorem ----------------

const pascalRow = (n: number) => Array.from({ length: n + 1 }, (_, r) => nCr(n, r));

const pascalMaker: Maker = (rng) => {
  const n = rng.int(4, 7);
  const row = pascalRow(n);
  return mk(
    `Use Pascal's triangle to write the coefficients in the expansion of (a + b)${sup(n)}.`,
    row.join(", "),
    [pascalRow(n - 1).join(", "), pascalRow(n + 1).join(", "), row.map((c, i) => (i === 2 ? c + 1 : c)).join(", ")],
    [`Each number is the sum of the two above it.`, `Row ${n}: ${row.join(", ")}.`],
    (k) => row.map((c) => c + k + 1).join(", "),
    "Row n of Pascal's triangle starts and ends with 1 and has n + 1 numbers.",
  );
};

const binomCoef: Maker = (rng) => {
  const n = rng.int(4, 7);
  const a = rng.pick([1, 2, 3]);
  const b = nonZero(rng, -3, 3);
  const r = rng.int(1, Math.min(3, n));
  const v = nCr(n, r) * a ** (n - r) * b ** r;
  const expr = `(${a === 1 ? "" : a} + ${b === 1 ? "" : b === -1 ? "−" : signed(b)}x)`
    .replace("( + ", "(1 + ")
    .replace("+ −", "− ");
  const fixedExpr = a === 1 ? expr.replace("(", "(1").replace("(1 ", "(1 ") : expr;
  return mk(
    `Find the coefficient of x${r === 1 ? "" : sup(r)} in the expansion of ${fixedExpr.replace("(11", "(1")}${sup(n)}.`,
    signed(v),
    [signed(nCr(n, r) * b ** r), signed(nCr(n, r) * a ** r * b ** (n - r)), signed(-v)].filter((x) => x !== signed(v)),
    [
      `General term: ⁿCᵣ a^(n−r) (bx)^r with n = ${n}, r = ${r}.`,
      `${n}C${r} × ${a}${sup(n - r)} × ${bracket(b)}${sup(r)} = ${nCr(n, r)} × ${a ** (n - r)} × ${bracket(b ** r)} = ${signed(v)}.`,
    ],
    (k) => signed(v + k + 1),
    "The (r + 1)th term of (a + b)ⁿ is ⁿCᵣ aⁿ⁻ʳ bʳ.",
  );
};

const binomApprox: Maker = (rng) => {
  const n = rng.int(4, 6);
  const h = rng.pick([0.01, 0.02, 0.03]);
  const v = 1 + n * h + nCr(n, 2) * h * h;
  const s = v.toFixed(4);
  return mk(
    `Use the first three terms of the binomial expansion of (1 + x)${sup(n)} to evaluate (${(1 + h).toFixed(2)})${sup(n)} to 4 decimal places.`,
    s,
    [(1 + n * h).toFixed(4), (1 + n * h + h * h).toFixed(4), (1 + n * h + nCr(n, 2) * h).toFixed(4)].filter(
      (x) => x !== s,
    ),
    [
      `(1 + x)${sup(n)} ≈ 1 + ${n}x + ${nCr(n, 2)}x² with x = ${h}.`,
      `1 + ${num4(n * h)} + ${num4(nCr(n, 2) * h * h)} = ${s}.`,
    ],
    (k) => (v + (k + 1) * 0.001).toFixed(4),
    "For small x, the later terms are tiny, so a few terms give a good approximation.",
  );
};
const num4 = (x: number) => String(Math.round(x * 1e6) / 1e6);

const C6: SyllabusChapter = {
  n: 6,
  title: "The binomial theorem",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Pascal's triangle", makers: [pascalMaker] },
    { title: "The binomial expansion formula", makers: [binomCoef, binomApprox] },
  ],
};

// ---------------- Chapter 7: Trigonometric functions ----------------

const radianMaker: Maker = (rng) => {
  const d = rng.pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]);
  const g = gcd2(d, 180);
  const t = `${d / g === 1 ? "" : d / g}π${180 / g === 1 ? "" : `/${180 / g}`}`;
  if (rng.next() < 0.5)
    return mk(
      `Convert ${d}° to radians.`,
      t,
      [`${d / 10}π`, `π/${d}`, `${180 / g === 1 ? "" : 180 / g}π/${d / g}`.replace(/^π\/1$/, "π")].filter(
        (x) => x !== t,
      ),
      [`π radians = 180°, so multiply by π/180.`, `${d} × π/180 = ${t}.`],
      (k) => `${k + 2}π/${k + 7}`,
      "Degrees → radians: × π/180. Radians → degrees: × 180/π.",
    );
  return mk(
    `Convert ${t} radians to degrees.`,
    `${d}°`,
    [`${(d * 2) % 360 || 360}°`, `${d / 2}°`, `${180 - d === 0 ? 270 : Math.abs(180 - d)}°`].filter(
      (x) => x !== `${d}°`,
    ),
    [`π radians = 180°.`, `${t} × 180/π = ${d}°.`],
    (k) => `${d + 5 * (k + 1)}°`,
    "Degrees → radians: × π/180. Radians → degrees: × 180/π.",
  );
};
const gcd2 = (a: number, b: number): number => (b === 0 ? a : gcd2(b, a % b));

const arcSector: Maker = (rng) => {
  const r = rng.int(3, 12);
  const th = rng.pick([0.5, 1.2, 1.5, 2, 2.5]);
  if (rng.next() < 0.5) {
    const s = Math.round(r * th * 100) / 100;
    return mk(
      `A circle has radius ${r} cm. Find the length of the arc that subtends an angle of ${th} radians at the centre.`,
      `${s} cm`,
      [
        `${Math.round(0.5 * r * r * th * 100) / 100} cm`,
        `${Math.round((r / th) * 100) / 100} cm`,
        `${Math.round(r * th * 2 * 100) / 100} cm`,
      ],
      [`Arc length s = rθ (θ in radians).`, `s = ${r} × ${th} = ${s} cm.`],
      (k) => `${s + k + 1} cm`,
      "s = rθ and area = ½r²θ only work with θ in radians.",
    );
  }
  const A = Math.round(0.5 * r * r * th * 100) / 100;
  return mk(
    `Find the area of a sector of radius ${r} cm with angle ${th} radians.`,
    `${A} cm²`,
    [
      `${Math.round(r * r * th * 100) / 100} cm²`,
      `${Math.round(r * th * 100) / 100} cm²`,
      `${Math.round(0.5 * r * th * 100) / 100} cm²`,
    ].filter((x) => x !== `${A} cm²`),
    [`Area = ½r²θ.`, `½ × ${r}² × ${th} = ${A} cm².`],
    (k) => `${A + k + 1} cm²`,
    "s = rθ and area = ½r²θ only work with θ in radians.",
  );
};

const amplitudePeriod: Maker = (rng) => {
  const a = rng.int(2, 5);
  const b = rng.pick([2, 3, 4, 6]);
  const fn = rng.pick(["sin", "cos"]);
  return mk(
    `Find the amplitude and the period of y = ${a} ${fn} ${b}x.`,
    `amplitude ${a}, period ${360 / b}°`,
    [`amplitude ${b}, period ${360 / a}°`, `amplitude ${a}, period ${360 * b}°`, `amplitude ${a * b}, period 360°`],
    [`For y = a ${fn} bx: amplitude = |a|, period = 360° ÷ b.`, `Amplitude ${a}; period 360° ÷ ${b} = ${360 / b}°.`],
    (k) => `amplitude ${a + k + 1}, period ${360 / b}°`,
    "b squeezes the graph sideways; a stretches it up and down.",
  );
};

const inverseTrig: Maker = facts([
  { q: "Find sin⁻¹(1/2) (principal value).", a: "30°", w: ["60°", "45°", "150°"] },
  { q: "Find cos⁻¹(1/2) (principal value).", a: "60°", w: ["30°", "45°", "120°"] },
  { q: "Find tan⁻¹(1) (principal value).", a: "45°", w: ["90°", "30°", "60°"] },
  { q: "Find tan⁻¹(√3) (principal value).", a: "60°", w: ["30°", "45°", "120°"] },
  {
    q: "Find sin⁻¹(−1/2) (principal value).",
    a: "−30°",
    w: ["210°", "30°", "−60°"],
    why: "The principal value of sin⁻¹ lies between −90° and 90°.",
  },
  {
    q: "Find cos⁻¹(−1/2) (principal value).",
    a: "120°",
    w: ["−60°", "60°", "240°"],
    why: "The principal value of cos⁻¹ lies between 0° and 180°.",
  },
  {
    q: "The principal values of sin⁻¹x lie in the interval:",
    a: "−90° ≤ θ ≤ 90°",
    w: ["0° ≤ θ ≤ 180°", "0° ≤ θ ≤ 360°", "−180° ≤ θ ≤ 180°"],
  },
]);

const identities: Maker = facts([
  { q: "1 + tan²θ equals:", a: "sec²θ", w: ["cosec²θ", "cos²θ", "1"] },
  { q: "1 + cot²θ equals:", a: "cosec²θ", w: ["sec²θ", "tan²θ", "sin²θ"] },
  { q: "sin²θ + cos²θ equals:", a: "1", w: ["0", "tan²θ", "2"] },
  { q: "Simplify sec θ × cos θ.", a: "1", w: ["sec²θ", "cos²θ", "tan θ"] },
  {
    q: "Simplify (sec²θ − 1) ÷ tan θ.",
    a: "tan θ",
    w: ["sec θ", "1", "cot θ"],
    why: "sec²θ − 1 = tan²θ, and tan²θ ÷ tan θ = tan θ.",
  },
  { q: "Simplify sin θ ÷ tan θ.", a: "cos θ", w: ["sin²θ", "sec θ", "1"] },
]);

const C7: SyllabusChapter = {
  n: 7,
  title: "Trigonometric functions",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Review of trigonometric ratios", makers: pick(SS3_TRIG_GRAPHS, 0) },
    { title: "Radian measure", makers: [radianMaker, arcSector] },
    { title: "Graphs of trigonometric functions", makers: [amplitudePeriod] },
    { title: "Inverse trigonometric functions", makers: [inverseTrig] },
    { title: "Trigonometric identities", makers: [identities] },
  ],
};

// ---------------- Chapter 8: Compound angles ----------------

const SURDS: Record<number, { s: string; c: string; t: string }> = {
  15: { s: "(√6 − √2)/4", c: "(√6 + √2)/4", t: "2 − √3" },
  75: { s: "(√6 + √2)/4", c: "(√6 − √2)/4", t: "2 + √3" },
  105: { s: "(√6 + √2)/4", c: "(√2 − √6)/4", t: "−2 − √3" },
};

const compoundExact: Maker = (rng) => {
  const ang = rng.pick([15, 75, 105] as const);
  const fn = rng.pick(["s", "c", "t"] as const);
  const name = { s: "sin", c: "cos", t: "tan" }[fn];
  const split = { 15: "45° − 30°", 75: "45° + 30°", 105: "60° + 45°" }[ang];
  const ans = SURDS[ang][fn];
  const pool = [SURDS[15].s, SURDS[15].c, SURDS[75].t, SURDS[15].t, SURDS[105].c].filter((x) => x !== ans);
  return mk(
    `Without tables, find the exact value of ${name} ${ang}°.`,
    ans,
    pool.slice(0, 3),
    [
      `${ang}° = ${split}.`,
      `Use ${name}(A ± B) with the special values of 30°, 45°, 60°.`,
      `${name} ${ang}° = ${ans}.`,
    ],
    (k) => `(√${k + 3} + 1)/4`,
    "sin(A ± B) = sin A cos B ± cos A sin B; cos(A ± B) = cos A cos B ∓ sin A sin B.",
  );
};

const TRIP = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
] as const;

const compoundGiven: Maker = (rng) => {
  const [a1, b1, h1] = rng.pick(TRIP);
  let [a2, b2, h2]: readonly number[] = rng.pick(TRIP);
  if (h2 === h1) [a2, b2, h2] = [b1, a1, h1];
  const plus = rng.next() < 0.5;
  // sin A = a1/h1, cos A = b1/h1; sin B = a2/h2, cos B = b2/h2
  const kind = rng.int(0, 1);
  const n = kind === 0 ? a1 * b2 + (plus ? 1 : -1) * b1 * a2 : b1 * b2 - (plus ? 1 : -1) * a1 * a2;
  const d = h1 * h2;
  const ans = frac(n, d);
  const name = kind === 0 ? "sin" : "cos";
  return mk(
    `A and B are acute, sin A = ${a1}/${h1} and sin B = ${a2}/${h2}. Find ${name}(A ${plus ? "+" : "−"} B).`,
    ans,
    [
      frac(kind === 0 ? a1 * b2 - (plus ? 1 : -1) * b1 * a2 : b1 * b2 + (plus ? 1 : -1) * a1 * a2, d),
      frac(kind === 0 ? b1 * b2 - a1 * a2 : a1 * b2 + b1 * a2, d),
      frac(a1 * h2 + a2 * h1, d),
    ].filter((x) => x !== ans),
    [
      `Right-angled triangles give cos A = ${b1}/${h1} and cos B = ${b2}/${h2}.`,
      kind === 0
        ? `sin(A ${plus ? "+" : "−"} B) = sin A cos B ${plus ? "+" : "−"} cos A sin B = (${a1 * b2} ${plus ? "+" : "−"} ${b1 * a2})/${d} = ${ans}.`
        : `cos(A ${plus ? "+" : "−"} B) = cos A cos B ${plus ? "−" : "+"} sin A sin B = (${b1 * b2} ${plus ? "−" : "+"} ${a1 * a2})/${d} = ${ans}.`,
    ],
    (k) => frac(n + k + 1, d),
    "cos(A + B) has a MINUS sign in the middle; cos(A − B) has a plus.",
  );
};

const doubleAngle: Maker = (rng) => {
  const [a, b, h] = rng.pick(TRIP);
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const ans = frac(2 * a * b, h * h);
    return mk(
      `θ is acute and sin θ = ${a}/${h}. Find sin 2θ.`,
      ans,
      [frac(2 * a, h), frac(b * b - a * a, h * h), frac(a * b, h * h)].filter((x) => x !== ans),
      [`cos θ = ${b}/${h}.`, `sin 2θ = 2 sin θ cos θ = 2 × ${a}/${h} × ${b}/${h} = ${ans}.`],
      (k) => frac(2 * a * b + k + 1, h * h),
      "sin 2θ = 2 sin θ cos θ; cos 2θ = cos²θ − sin²θ = 1 − 2sin²θ = 2cos²θ − 1.",
    );
  }
  if (kind === 1) {
    const ans = frac(b * b - a * a, h * h);
    return mk(
      `θ is acute and sin θ = ${a}/${h}. Find cos 2θ.`,
      ans,
      [frac(2 * a * b, h * h), frac(a * a - b * b, h * h), frac(2 * b, h)].filter((x) => x !== ans),
      [`cos 2θ = 1 − 2sin²θ = 1 − 2 × ${a * a}/${h * h}.`, `= ${ans}.`],
      (k) => frac(b * b - a * a + k + 1, h * h),
      "sin 2θ = 2 sin θ cos θ; cos 2θ = cos²θ − sin²θ = 1 − 2sin²θ = 2cos²θ − 1.",
    );
  }
  const ans = frac(2 * a * b, b * b - a * a);
  return mk(
    `θ is acute and tan θ = ${a}/${b}. Find tan 2θ.`,
    ans,
    [frac(2 * a, b), frac(2 * a * b, b * b + a * a), frac(a * b, b * b - a * a)].filter((x) => x !== ans),
    [`tan 2θ = 2 tan θ ÷ (1 − tan²θ).`, `= (2 × ${a}/${b}) ÷ (1 − ${a * a}/${b * b}) = ${ans}.`],
    (k) => frac(2 * a * b + k + 1, b * b - a * a),
    "tan 2θ = 2 tan θ ÷ (1 − tan²θ).",
  );
};

const productFormula: Maker = facts([
  {
    q: "2 sin A cos B equals:",
    a: "sin(A + B) + sin(A − B)",
    w: ["cos(A + B) + cos(A − B)", "sin(A + B) − sin(A − B)", "cos(A − B) − cos(A + B)"],
  },
  {
    q: "2 cos A cos B equals:",
    a: "cos(A + B) + cos(A − B)",
    w: ["sin(A + B) + sin(A − B)", "cos(A − B) − cos(A + B)", "cos(A + B) − cos(A − B)"],
  },
  {
    q: "2 sin A sin B equals:",
    a: "cos(A − B) − cos(A + B)",
    w: ["cos(A + B) − cos(A − B)", "sin(A + B) + sin(A − B)", "cos(A + B) + cos(A − B)"],
  },
  {
    q: "Express 2 sin 3x cos x as a sum.",
    a: "sin 4x + sin 2x",
    w: ["sin 4x − sin 2x", "cos 4x + cos 2x", "sin 3x + sin x"],
    why: "2 sin A cos B = sin(A + B) + sin(A − B) with A = 3x, B = x.",
  },
  {
    q: "Express 2 cos 5x cos 2x as a sum.",
    a: "cos 7x + cos 3x",
    w: ["cos 7x − cos 3x", "sin 7x + sin 3x", "cos 10x"],
    why: "2 cos A cos B = cos(A + B) + cos(A − B).",
  },
  {
    q: "sin P + sin Q equals:",
    a: "2 sin((P + Q)/2) cos((P − Q)/2)",
    w: ["2 cos((P + Q)/2) sin((P − Q)/2)", "sin(P + Q)", "2 sin P cos Q"],
  },
  {
    q: "Evaluate 2 sin 75° cos 15° exactly.",
    a: "1 + √3/2",
    w: ["1", "√3/2", "1/2"],
    why: "= sin 90° + sin 60° = 1 + √3/2.",
  },
]);

const C8: SyllabusChapter = {
  n: 8,
  title: "Trigonometric ratios of compound angles",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Addition formulae", makers: [compoundExact, compoundGiven] },
    { title: "Multiple angles", makers: [doubleAngle] },
    { title: "Product formulae", makers: [productFormula] },
  ],
};

// ---------------- Chapter 9: Differential calculus ----------------

const limitMaker: Maker = (rng) => {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const a = nonZero(rng, -6, 6);
    return mk(
      `Evaluate lim (x → ${signed(a)}) of (x² − ${a * a}) ÷ (x ${a > 0 ? "−" : "+"} ${Math.abs(a)}).`,
      signed(2 * a),
      [signed(a), "0", signed(a * a)].filter((x) => x !== signed(2 * a)),
      [
        `Factorise: x² − ${a * a} = (x − ${Math.abs(a)})(x + ${Math.abs(a)}).`,
        `Cancel, then put x = ${signed(a)}: ${signed(a)} + ${bracket(a)} = ${signed(2 * a)}.`,
      ],
      (k) => signed(2 * a + k + 1),
      "If direct substitution gives 0/0, factorise and cancel first.",
    );
  }
  if (kind === 1) {
    const [p, q, r, s] = [nonZero(rng, -6, 6), rng.int(-9, 9), rng.pick([1, 2, 3, 4]), rng.int(1, 9)];
    const ans = frac(p, r);
    return mk(
      `Evaluate lim (x → ∞) of (${poly([p, q])}) ÷ (${poly([r, s])}).`,
      ans,
      [frac(q, s), "0", frac(r, p)].filter((x) => x !== ans),
      [
        `Divide top and bottom by x: (${signed(p)} + ${q}/x) ÷ (${r} + ${s}/x).`.replace("+ -", "− "),
        `As x → ∞, the fractions → 0, leaving ${ans}.`,
      ],
      (k) => frac(p + k + 1, r),
      "As x → ∞, divide every term by the highest power of x.",
    );
  }
  const cs = [rng.int(1, 3), rng.int(-5, 5), rng.int(-9, 9)];
  const x = rng.int(-3, 3);
  const v = evalPoly(cs, x);
  return mk(
    `Evaluate lim (x → ${signed(x)}) of (${poly(cs)}).`,
    signed(v),
    [signed(v + cs[0]), signed(cs[2]), signed(-v || 1)].filter((s) => s !== signed(v)),
    [`A polynomial is continuous, so substitute x = ${signed(x)}.`, `= ${signed(v)}.`],
    (k) => signed(v + k + 2),
  );
};

const derivPoly: Maker = (rng) => {
  const cs = [nonZero(rng, -4, 5), rng.int(-6, 6), rng.int(-9, 9), rng.int(-9, 9)];
  const d = [3 * cs[0], 2 * cs[1], cs[2]];
  return mk(
    `Differentiate y = ${poly(cs)} with respect to x.`,
    `dy/dx = ${poly(d)}`,
    [
      `dy/dx = ${poly([cs[0], cs[1], cs[2]])}`,
      `dy/dx = ${poly([3 * cs[0], 2 * cs[1], cs[2], 0])}`,
      `dy/dx = ${poly([3 * cs[0], cs[1], cs[2]])}`,
    ],
    [`d/dx(axⁿ) = naxⁿ⁻¹, and the derivative of a sum is the sum of the derivatives.`, `dy/dx = ${poly(d)}.`],
    (k) => `dy/dx = ${poly(d.map((c, i) => (i === 2 ? c + k + 1 : c)))}`,
    "A constant term differentiates to 0.",
  );
};

const chainRule: Maker = (rng) => {
  const a = nonZero(rng, -4, 5);
  const b = nonZero(rng, -6, 6);
  const n = rng.int(2, 6);
  const inner = poly([a, b]);
  const coef = n * a;
  return mk(
    `Differentiate y = (${inner})${sup(n)}.`,
    `${lead(coef, "")}(${inner})${sup(n - 1)}`.replace(/^1\(/, "("),
    [`${n}(${inner})${sup(n - 1)}`, `${coef}(${inner})${sup(n)}`, `${signed(a)}(${inner})${sup(n - 1)}`].filter(
      (x) => !x.startsWith(`${coef}(${inner})${sup(n - 1)}`),
    ),
    [
      `Let u = ${inner}, so y = u${sup(n)} and du/dx = ${signed(a)}.`,
      `dy/dx = ${n}u${sup(n - 1)} × ${bracket(a)} = ${signed(coef)}(${inner})${sup(n - 1)}.`,
    ],
    (k) => `${signed(coef + k + 1)}(${inner})${sup(n - 1)}`,
    "Chain rule: dy/dx = dy/du × du/dx. Differentiate the outside, then multiply by the derivative of the inside.",
  );
};

const productQuotient: Maker = (rng) => {
  const a = nonZero(rng, -5, 5);
  const b = nonZero(rng, -5, 5);
  const x0 = rng.int(-3, 3);
  if (rng.next() < 0.5) {
    // y = x²(x + a) at x0: dy/dx = 2x(x + a) + x²
    const v = 2 * x0 * (x0 + a) + x0 * x0;
    return mk(
      `y = x²(${poly([1, a])}). Use the product rule to find dy/dx at x = ${signed(x0)}.`,
      signed(v),
      [signed(2 * x0), signed(2 * x0 * (x0 + a)), signed(v + 2)].filter((s) => s !== signed(v)),
      [
        `Product rule: d(uv)/dx = u dv/dx + v du/dx with u = x², v = ${poly([1, a])}.`,
        `dy/dx = x² + 2x(${poly([1, a])}). At x = ${signed(x0)}: ${signed(v)}.`,
      ],
      (k) => signed(v + k + 3),
      "Product rule: (uv)′ = uv′ + vu′.",
    );
  }
  // y = (x + a)/(x + b): dy/dx = (b − a)/(x + b)²
  const bb = a === b ? b + 1 : b;
  const ans = `${signed(bb - a)}/(${poly([1, bb])})²`;
  return mk(
    `Use the quotient rule to differentiate y = (${poly([1, a])}) ÷ (${poly([1, bb])}).`,
    ans,
    [`${signed(a - bb)}/(${poly([1, bb])})²`, `1/(${poly([1, bb])})²`, `${signed(a + bb)}/(${poly([1, bb])})²`].filter(
      (x) => x !== ans,
    ),
    [
      `Quotient rule: (v du/dx − u dv/dx) ÷ v² with u = ${poly([1, a])}, v = ${poly([1, bb])}.`,
      `= [(${poly([1, bb])}) − (${poly([1, a])})] ÷ (${poly([1, bb])})² = ${ans}.`,
    ],
    (k) => `${signed(bb - a + k + 1)}/(${poly([1, bb])})²`,
    "Quotient rule: (u/v)′ = (vu′ − uv′)/v². Bottom times derivative of top first.",
  );
};

const implicitMaker: Maker = (rng) => {
  const T = rng.pick([
    [3, 4, 5],
    [5, 12, 13],
    [6, 8, 10],
    [8, 6, 10],
    [4, 3, 5],
  ] as const);
  const sx = rng.pick([1, -1]);
  const sy = rng.pick([1, -1]);
  const x = T[0] * sx;
  const y = T[1] * sy;
  const ans = frac(-x, y);
  return mk(
    `Find dy/dx at (${signed(x)}, ${signed(y)}) on the circle x² + y² = ${T[2] * T[2]}.`,
    ans,
    [frac(x, y), frac(-y, x), frac(y, x)].filter((v) => v !== ans),
    [`Differentiate each term with respect to x: 2x + 2y dy/dx = 0.`, `dy/dx = −x/y = ${ans}.`],
    (k) => frac(-x + k + 1, y),
    "Implicit differentiation: d/dx(y²) = 2y dy/dx.",
  );
};

const trigDeriv: Maker = facts([
  { q: "d/dx (sin 3x) =", a: "3 cos 3x", w: ["cos 3x", "−3 cos 3x", "3 sin 3x"] },
  { q: "d/dx (cos 2x) =", a: "−2 sin 2x", w: ["2 sin 2x", "−sin 2x", "2 cos 2x"] },
  { q: "d/dx (tan x) =", a: "sec²x", w: ["cot x", "−cosec²x", "sec x tan x"] },
  {
    q: "d/dx (sin²x) =",
    a: "2 sin x cos x",
    w: ["2 sin x", "cos²x", "−2 sin x cos x"],
    why: "Chain rule: 2 sin x × cos x.",
  },
  {
    q: "d/dx (5 sin x − 2 cos x) =",
    a: "5 cos x + 2 sin x",
    w: ["5 cos x − 2 sin x", "−5 cos x + 2 sin x", "5 sin x + 2 cos x"],
  },
]);

const inverseDeriv: Maker = facts([
  { q: "d/dx (sin⁻¹x) =", a: "1/√(1 − x²)", w: ["−1/√(1 − x²)", "1/(1 + x²)", "cos⁻¹x"] },
  { q: "d/dx (cos⁻¹x) =", a: "−1/√(1 − x²)", w: ["1/√(1 − x²)", "−1/(1 + x²)", "sin⁻¹x"] },
  { q: "d/dx (tan⁻¹x) =", a: "1/(1 + x²)", w: ["1/√(1 − x²)", "sec²x", "1/(1 − x²)"] },
  { q: "If y = f(x), then dx/dy equals:", a: "1 ÷ (dy/dx)", w: ["dy/dx", "−dy/dx", "(dy/dx)²"] },
]);

const logExpDeriv: Maker = (rng) => {
  const a = rng.int(2, 7);
  const b = nonZero(rng, -9, 9);
  if (rng.next() < 0.5)
    return mk(
      `Differentiate y = ln(${poly([a, b])}).`,
      `${a}/(${poly([a, b])})`,
      [`1/(${poly([a, b])})`, `${a} ln(${poly([a, b])})`, `${a}x/(${poly([a, b])})`],
      [`d/dx[ln u] = (du/dx) ÷ u with u = ${poly([a, b])}.`, `= ${a}/(${poly([a, b])}).`],
      (k) => `${a + k + 1}/(${poly([a, b])})`,
      "d/dx(ln x) = 1/x; for ln(f(x)) it is f′(x)/f(x).",
    );
  return mk(
    `Differentiate y = e^(${a}x).`,
    `${a}e^(${a}x)`,
    [`e^(${a}x)`, `${a}xe^(${a}x − 1)`, `e^(${a}x)/${a}`],
    [`d/dx(e^(kx)) = ke^(kx).`, `dy/dx = ${a}e^(${a}x).`],
    (k) => `${a + k + 1}e^(${a}x)`,
    "eˣ is its own derivative; the chain rule brings down the k.",
  );
};

const higherDeriv: Maker = (rng) => {
  const cs = [nonZero(rng, -3, 4), rng.int(-6, 6), rng.int(-9, 9), rng.int(-9, 9)];
  const x = rng.int(-3, 3);
  const v = 6 * cs[0] * x + 2 * cs[1];
  return mk(
    `y = ${poly(cs)}. Find d²y/dx² at x = ${signed(x)}.`,
    signed(v),
    [signed(3 * cs[0] * x * x + 2 * cs[1] * x + cs[2]), signed(6 * cs[0] + 2 * cs[1]), signed(v + 6)].filter(
      (s) => s !== signed(v),
    ),
    [
      `dy/dx = ${poly([3 * cs[0], 2 * cs[1], cs[2]])}.`,
      `d²y/dx² = ${poly([6 * cs[0], 2 * cs[1]])}; at x = ${signed(x)} it is ${signed(v)}.`,
    ],
    (k) => signed(v + k + 1),
    "Differentiate twice: the second derivative measures how the gradient changes.",
  );
};

const C9: SyllabusChapter = {
  n: 9,
  title: "Differential calculus",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Limits", makers: [limitMaker] },
    { title: "The gradient function", makers: pick(SS3_DIFFERENTIATION, 0) },
    { title: "Differentiation from first principles", makers: pick(SS3_DIFFERENTIATION, 1) },
    { title: "Derivative of a sum", makers: [derivPoly] },
    { title: "The chain rule", makers: [chainRule] },
    { title: "Product and quotient rules", makers: [productQuotient] },
    { title: "Implicit differentiation", makers: [implicitMaker] },
    { title: "Derivatives of trigonometric functions", makers: [trigDeriv] },
    { title: "Derivatives of inverse functions", makers: [inverseDeriv] },
    { title: "Logarithmic and exponential functions", makers: [logExpDeriv] },
    { title: "Higher derivatives", makers: [higherDeriv] },
  ],
};

export const FM2_PART1: SyllabusChapter[] = [C1, C2, C3, C4, C5, C6, C7, C8, C9];
