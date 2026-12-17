// src/lib/class-practice/syllabus/fm2-extra-a.ts
// More kinds of question for SSS 2 Further Mathematics Chapters 1–6
// (quadratics, polynomials, logic, predicates, permutations and
// combinations, the binomial theorem), so every section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { frac, lead, nonZero, num, options, quad, signed, term } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const fac = (n: number): number => (n <= 1 ? 1 : n * fac(n - 1));
const nPr = (n: number, r: number) => fac(n) / fac(n - r);
const nCr = (n: number, r: number) => fac(n) / (fac(r) * fac(n - r));
const bracket = (r: number) => (r === 0 ? "x" : `(x ${r < 0 ? "+" : "−"} ${Math.abs(r)})`);
const cubic = (a: number, b: number, c: number, d: number) => `${lead(a, "x³")}${term(b, "x²")}${term(c, "x")}${term(d)}`;

// ---------- Chapter 1: Quadratic functions ----------

const ch1: ExtraMakers = {
  "1|Quadratic trinomial": [
    fact([
      { q: "Which of these is a quadratic trinomial?", a: "2x² − 5x + 3", w: ["x³ + x + 1", "4x − 7", "x² − 9"], why: "It has degree 2 and three terms." },
      { q: "In ax² + bx + c, which value can NOT be zero for it to be quadratic?", a: "a", w: ["b", "c", "x"] },
      { q: "The degree of a quadratic trinomial is:", a: "2", w: ["3", "1", "0"] },
    ]),
    (rng) => {
      const a = nonZero(rng, -5, 5);
      const b = nonZero(rng, -9, 9);
      const c = nonZero(rng, -9, 9);
      const x = rng.int(-3, 3);
      const v = a * x * x + b * x + c;
      return {
        prompt: `Evaluate ${quad(a, b, c)} when x = ${signed(x)}.`,
        options: options(signed(v), [signed(a * x + b * x + c), signed(-a * x * x + b * x + c), signed(a * x * x - b * x + c)], (k) => signed(v + k)),
        steps: [`${a} × (${signed(x)})² ${b < 0 ? "−" : "+"} ${Math.abs(b)} × (${signed(x)}) ${c < 0 ? "−" : "+"} ${Math.abs(c)}.`, `= ${signed(a * x * x)} ${b * x < 0 ? "−" : "+"} ${Math.abs(b * x)} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${signed(v)}.`],
      };
    },
  ],
  "1|Factorising a quadratic trinomial": [
    (rng) => {
      const p = rng.pick([2, 3]);
      const r = rng.pick([-5, -4, -2, -1, 1, 2, 4, 5].filter((v) => v % p !== 0));
      const s0 = nonZero(rng, -5, 5);
      const s = p * s0 + r === 0 ? s0 + 1 || 1 : s0;
      const a = p;
      const b = p * s + r;
      const c = r * s;
      const f1 = `(${p}x ${r < 0 ? "−" : "+"} ${Math.abs(r)})`;
      const f2 = `(x ${s < 0 ? "−" : "+"} ${Math.abs(s)})`;
      return {
        prompt: `Factorise ${quad(a, b, c)}.`,
        options: options(`${f1}${f2}`, [`(${p}x ${s < 0 ? "−" : "+"} ${Math.abs(s)})(x ${r < 0 ? "−" : "+"} ${Math.abs(r)})`, `(${p}x ${r < 0 ? "+" : "−"} ${Math.abs(r)})(x ${s < 0 ? "+" : "−"} ${Math.abs(s)})`, `${p}(x ${r < 0 ? "−" : "+"} ${Math.abs(r)})${f2}`], (k) => `(${p}x ${r < 0 ? "−" : "+"} ${Math.abs(r) + k})${f2}`),
        steps: [`Look for ${f1}${f2}: ${p}x × ${signed(s)} + ${signed(r)} × x = ${signed(b)}x and ${signed(r)} × ${signed(s)} = ${signed(c)}.`],
      };
    },
    (rng) => {
      const g = rng.int(2, 5);
      const r = nonZero(rng, -6, 6);
      const s = nonZero(rng, -6, 6);
      return {
        prompt: `Factorise completely ${quad(g, g * -(r + s), g * r * s)}.`,
        options: options(`${g}${bracket(r)}${bracket(s)}`, [`${bracket(r)}${bracket(s)}`, `${g}${bracket(-r)}${bracket(-s)}`, `(${g}x ${r < 0 ? "+" : "−"} ${Math.abs(r)})${bracket(s)}`], (k) => `${g + k}${bracket(r)}${bracket(s)}`),
        steps: [`Take out the common factor ${g}: ${g}(${quad(1, -(r + s), r * s)}).`, `= ${g}${bracket(r)}${bracket(s)}.`],
      };
    },
  ],
  "1|Quadratic equations": [
    (rng) => {
      const r = nonZero(rng, -7, 7);
      let s = nonZero(rng, -7, 7);
      if (s === r) s = -r;
      return {
        prompt: `Solve ${quad(1, -(r + s), r * s)} = 0.`,
        options: options(`x = ${signed(Math.min(r, s))} or ${signed(Math.max(r, s))}`, [`x = ${signed(-Math.max(r, s))} or ${signed(-Math.min(r, s))}`, `x = ${signed(r * s)} or 1`, `x = ${signed(Math.min(r, s))} only`], (k) => `x = ${signed(Math.min(r, s) - k)} or ${signed(Math.max(r, s))}`),
        steps: [`Factorise: ${bracket(r)}${bracket(s)} = 0.`, `x = ${signed(r)} or x = ${signed(s)}.`],
      };
    },
    (rng) => {
      const r = nonZero(rng, -6, 6);
      let s = nonZero(rng, -6, 6);
      if (s === r) s = r + 1 || 2;
      return {
        prompt: `Form the quadratic equation whose roots are ${signed(r)} and ${signed(s)}.`,
        options: options(`${quad(1, -(r + s), r * s)} = 0`, [`${quad(1, r + s, r * s)} = 0`, `${quad(1, -(r + s), -r * s)} = 0`, `${quad(1, r * s, r + s)} = 0`], (k) => `${quad(1, -(r + s), r * s + k)} = 0`),
        steps: [`x² − (sum)x + (product) = 0.`, `Sum = ${signed(r + s)}, product = ${signed(r * s)}: ${quad(1, -(r + s), r * s)} = 0.`],
      };
    },
  ],
  "1|Completing the square": [
    (rng) => {
      const h = nonZero(rng, -6, 6);
      const k = rng.int(-9, 9);
      return {
        prompt: `Write ${quad(1, 2 * h, h * h + k)} in the form (x + p)² + q.`,
        options: options(`(x ${h < 0 ? "−" : "+"} ${Math.abs(h)})² ${k < 0 ? "−" : "+"} ${Math.abs(k)}`, [`(x ${h < 0 ? "+" : "−"} ${Math.abs(h)})² ${k < 0 ? "−" : "+"} ${Math.abs(k)}`, `(x ${h < 0 ? "−" : "+"} ${Math.abs(2 * h)})² ${k < 0 ? "−" : "+"} ${Math.abs(k)}`, `(x ${h < 0 ? "−" : "+"} ${Math.abs(h)})² ${h * h + k < 0 ? "−" : "+"} ${Math.abs(h * h + k)}`], (j) => `(x ${h < 0 ? "−" : "+"} ${Math.abs(h)})² ${k + j < 0 ? "−" : "+"} ${Math.abs(k + j)}`),
        steps: [`Half of ${signed(2 * h)} is ${signed(h)}: (x ${h < 0 ? "−" : "+"} ${Math.abs(h)})² = ${quad(1, 2 * h, h * h)}.`, `${h * h + k} − ${h * h} = ${signed(k)}.`],
      };
    },
  ],
  "1|The quadratic formula": [
    (rng) => {
      const a = rng.int(1, 3);
      const b = rng.int(3, 9);
      const c = nonZero(rng, -6, 6);
      const D = b * b - 4 * a * c;
      return {
        prompt: `For ${quad(a, b, c)} = 0, find the discriminant b² − 4ac.`,
        options: options(String(D), [String(b * b + 4 * a * c), String(b - 4 * a * c), String(-D)], (k) => String(D + k)),
        steps: [`b² − 4ac = ${b}² − 4 × ${a} × (${signed(c)}).`, `= ${D}.`],
      };
    },
  ],
  "1|Symmetric properties of roots": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = nonZero(rng, -9, 9);
      const c = nonZero(rng, -9, 9);
      return {
        prompt: `α and β are the roots of ${quad(a, b, c)} = 0. Find α² + β².`,
        options: options(frac(b * b - 2 * a * c, a * a), [frac(b * b + 2 * a * c, a * a), frac(b * b - a * c, a * a), frac(-b * b - 2 * a * c, a * a)], (k) => frac(b * b - 2 * a * c + k * a * a, a * a)),
        steps: [`α + β = ${frac(-b, a)}, αβ = ${frac(c, a)}.`, `α² + β² = (α + β)² − 2αβ = ${frac(b * b - 2 * a * c, a * a)}.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 4);
      const b = nonZero(rng, -9, 9);
      const c = nonZero(rng, -9, 9);
      return {
        prompt: `α and β are the roots of ${quad(a, b, c)} = 0. Find 1/α + 1/β.`,
        options: options(frac(-b, c), [frac(b, c), frac(c, -b), frac(-b, a)], (k) => frac(-b + k, c)),
        steps: [`1/α + 1/β = (α + β)/(αβ).`, `= (${frac(-b, a)}) ÷ (${frac(c, a)}) = ${frac(-b, c)}.`],
      };
    },
  ],
  "1|Graph of y = ax² + bx + c": [
    (rng) => {
      const a = nonZero(rng, -3, 3);
      const h = rng.int(-4, 4);
      const b = -2 * a * h;
      return {
        prompt: `Find the equation of the axis of symmetry of y = ${quad(a, b, rng.int(-5, 5))}.`,
        options: options(`x = ${signed(h)}`, [`x = ${signed(-h || 1)}`, `y = ${signed(h)}`, `x = ${signed(b)}`].filter((o) => o !== `x = ${signed(h)}`), (k) => `x = ${signed(h + k)}`),
        steps: ["Axis of symmetry: x = −b/(2a).", `= −(${signed(b)})/(${2 * a}) = ${signed(h)}.`],
      };
    },
    fact([
      { q: "If a > 0, the graph of y = ax² + bx + c:", a: "opens upwards and has a minimum point", w: ["opens downwards and has a maximum point", "is a straight line", "never crosses the y-axis"] },
      { q: "The graph of y = ax² + bx + c cuts the y-axis at:", a: "(0, c)", w: ["(c, 0)", "(0, a)", "(−b/2a, 0)"] },
      { q: "If b² − 4ac < 0, the graph of y = ax² + bx + c:", a: "does not cross the x-axis", w: ["crosses the x-axis twice", "touches the x-axis once", "is a straight line"] },
    ]),
  ],
  "1|Maximum and minimum values": [
    (rng) => {
      const a = rng.pick([1, 2, 3]);
      const h = rng.int(-4, 4);
      const k = rng.int(-9, 9);
      return {
        prompt: `Find the minimum value of y = ${quad(a, -2 * a * h, a * h * h + k)}.`,
        options: options(signed(k), [signed(a * h * h + k), signed(-k), signed(h)], (j) => signed(k + j)),
        steps: [`Write it as ${a === 1 ? "" : a}(x ${h < 0 ? "+" : "−"} ${Math.abs(h)})² ${k < 0 ? "−" : "+"} ${Math.abs(k)}.`, `Minimum is ${signed(k)} when x = ${signed(h)}.`],
      };
    },
    (rng) => {
      const P = rng.int(10, 40) * 2;
      return {
        prompt: `A farmer has ${P} m of fencing to make a rectangle. Find the greatest area he can enclose.`,
        options: options(`${(P / 4) ** 2} m²`, [`${P * P / 8} m²`, `${(P / 2) ** 2} m²`, `${(P / 4) ** 2 - P} m²`], (k) => `${(P / 4) ** 2 + 10 * k} m²`),
        steps: [`Sides x and ${P / 2} − x: A = x(${P / 2} − x).`, `Greatest when x = ${P / 4} (a square): A = ${(P / 4) ** 2} m².`],
      };
    },
  ],
};

// ---------- Chapter 2: Polynomials ----------

const ch2: ExtraMakers = {
  "2|Addition and subtraction of polynomials": [
    (rng) => {
      const p = [rng.int(1, 5), nonZero(rng, -6, 6), nonZero(rng, -6, 6), nonZero(rng, -9, 9)];
      const q = [rng.int(1, 4), nonZero(rng, -6, 6), nonZero(rng, -6, 6), nonZero(rng, -9, 9)];
      const r = p.map((x, i) => x + q[i]);
      return {
        prompt: `Simplify (${cubic(p[0], p[1], p[2], p[3])}) + (${cubic(q[0], q[1], q[2], q[3])}).`,
        options: options(cubic(r[0], r[1], r[2], r[3]), [cubic(p[0] - q[0] || 1, p[1] - q[1], p[2] - q[2], p[3] - q[3]), cubic(r[0], r[1], r[2], p[3] - q[3]), cubic(r[0], -r[1], r[2], r[3])], (k) => cubic(r[0], r[1], r[2], r[3] + k)),
        steps: ["Add like terms.", `= ${cubic(r[0], r[1], r[2], r[3])}.`],
      };
    },
    (rng) => {
      const p = [rng.int(3, 6), nonZero(rng, -6, 6), nonZero(rng, -9, 9)];
      const q = [rng.int(1, 2), nonZero(rng, -6, 6), nonZero(rng, -9, 9)];
      const r = p.map((x, i) => x - q[i]);
      return {
        prompt: `Subtract ${quad(q[0], q[1], q[2])} from ${quad(p[0], p[1], p[2])}.`,
        options: options(quad(r[0], r[1], r[2]), [quad(-r[0], -r[1], -r[2]), quad(p[0] + q[0], p[1] + q[1], p[2] + q[2]), quad(r[0], p[1] + q[1], r[2])], (k) => quad(r[0], r[1], r[2] + k)),
        steps: [`(${quad(p[0], p[1], p[2])}) − (${quad(q[0], q[1], q[2])}).`, `= ${quad(r[0], r[1], r[2])}.`],
      };
    },
  ],
  "2|Multiplication of polynomials": [
    (rng) => {
      const a = nonZero(rng, -4, 4);
      const b = nonZero(rng, -5, 5);
      const c = nonZero(rng, -5, 5);
      return {
        prompt: `Expand ${bracket(-a)}(${quad(1, b, c)}).`,
        options: options(cubic(1, b + a, c + a * b, a * c), [cubic(1, b + a, c, a * c), cubic(1, b, c + a * b, a * c), cubic(1, b - a, c - a * b, -a * c)], (k) => cubic(1, b + a, c + a * b, a * c + k)),
        steps: [`x(${quad(1, b, c)}) ${a < 0 ? "−" : "+"} ${Math.abs(a)}(${quad(1, b, c)}).`, `= ${cubic(1, b + a, c + a * b, a * c)}.`],
      };
    },
    (rng) => {
      const a = nonZero(rng, -3, 3);
      const b = nonZero(rng, -3, 3);
      const c = nonZero(rng, -3, 3);
      return {
        prompt: `Find the coefficient of x in ${bracket(-a)}${bracket(-b)}${bracket(-c)}.`,
        options: options(signed(a * b + b * c + a * c), [signed(a + b + c), signed(a * b * c), signed(-(a * b + b * c + a * c))], (k) => signed(a * b + b * c + a * c + k)),
        steps: ["The x term comes from choosing x from one bracket and numbers from the other two.", `${signed(a * b)} + ${signed(b * c)} + ${signed(a * c)} = ${signed(a * b + b * c + a * c)}.`],
      };
    },
  ],
  "2|Division of polynomials": [
    (rng) => {
      const r = nonZero(rng, -4, 4);
      const b = nonZero(rng, -5, 5);
      const c = nonZero(rng, -6, 6);
      return {
        prompt: `Divide ${cubic(1, b - r, c - r * b, -r * c)} by ${bracket(r)}.`,
        options: options(quad(1, b, c), [quad(1, b - r, c), quad(1, -b, c), quad(1, b, -c)], (k) => quad(1, b, c + k)),
        steps: [`Long division (or check by multiplying back): ${bracket(r)}(${quad(1, b, c)}) = ${cubic(1, b - r, c - r * b, -r * c)}.`, `Quotient = ${quad(1, b, c)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -6, 6);
      const n = nonZero(rng, -5, 5);
      const rem = rng.int(1, 9);
      return {
        prompt: `Find the remainder when ${quad(a, b + a * n, b * n + rem)} is divided by ${bracket(-n)}.`,
        options: options(String(rem), [String(-rem), String(b * n + rem), String(rem + a)], (k) => String(rem + k)),
        steps: [`${quad(a, b + a * n, b * n + rem)} = ${bracket(-n)}(${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}) + ${rem}.`, `Remainder = ${rem}.`],
      };
    },
  ],
  "2|Zeros of a polynomial": [
    (rng) => {
      const r = [nonZero(rng, -4, 4), nonZero(rng, -4, 4), nonZero(rng, -4, 4)];
      const z = rng.pick(r);
      const b = -(r[0] + r[1] + r[2]);
      const c = r[0] * r[1] + r[1] * r[2] + r[0] * r[2];
      const d = -r[0] * r[1] * r[2];
      return {
        prompt: `Which of these is a zero of f(x) = ${cubic(1, b, c, d)}?`,
        options: options(signed(z), [signed(-z), signed(d), signed(z + (r.includes(z + 5) ? 7 : 5))].filter((v) => !r.map(signed).includes(v) || v === signed(z)), (k) => signed(10 + k)),
        steps: [`f(${signed(z)}) = 0, so ${signed(z)} is a zero.`, `In fact f(x) = ${r.map((x) => bracket(x)).join("")}.`],
      };
    },
    (rng) => {
      const n = rng.int(2, 5);
      return {
        prompt: `At most how many real zeros can a polynomial of degree ${n} have?`,
        options: options(String(n), [String(n - 1), String(n + 1), String(2 * n)], (k) => String(n + k + 1)),
        steps: [`A polynomial of degree ${n} has at most ${n} real zeros.`],
      };
    },
  ],
  "2|The remainder theorem": [
    (rng) => {
      const a = rng.int(1, 3);
      const b = nonZero(rng, -5, 5);
      const c = nonZero(rng, -5, 5);
      const d = nonZero(rng, -9, 9);
      const k = nonZero(rng, -3, 3);
      const r = a * k ** 3 + b * k * k + c * k + d;
      return {
        prompt: `Find the remainder when ${cubic(a, b, c, d)} is divided by ${bracket(k)}.`,
        options: options(signed(r), [signed(a * (-k) ** 3 + b * k * k - c * k + d), signed(d), signed(r + 2 * k)], (j) => signed(r + j)),
        steps: [`Remainder = f(${signed(k)}).`, `= ${signed(r)}.`],
      };
    },
    (rng) => {
      const k = nonZero(rng, -3, 3);
      const b = nonZero(rng, -5, 5);
      const c = nonZero(rng, -5, 5);
      const p = -(k ** 3 + b * k * k + c * k);
      return {
        prompt: `${bracket(k)} is a factor of ${cubic(1, b, c, 0)} + p. Find p.`,
        options: options(signed(p), [signed(-p), signed(k ** 3), signed(p + k)], (j) => signed(p + j)),
        steps: [`f(${signed(k)}) = 0 (factor theorem).`, `${signed(k ** 3 + b * k * k + c * k)} + p = 0, so p = ${signed(p)}.`],
      };
    },
  ],
  "2|Graphs of polynomial functions": [
    fact([
      { q: "The graph of a cubic y = x³ + … with a positive x³ coefficient:", a: "falls on the left and rises on the right", w: ["rises on both sides", "falls on both sides", "is a straight line"] },
      { q: "The points where the graph of y = f(x) cuts the x-axis are the:", a: "zeros of f(x)", w: ["turning points", "y-intercepts", "asymptotes"] },
      { q: "If (x − 2)² is a factor of f(x), at x = 2 the graph:", a: "touches the x-axis without crossing", w: ["crosses the x-axis", "has no point", "cuts the y-axis"] },
    ]),
    (rng) => {
      const r = [nonZero(rng, -4, 4), nonZero(rng, -4, 4)];
      const sgn = rng.pick([1, -1]);
      const y0 = -sgn * r[0] * r[1];
      return {
        prompt: `Where does y = ${sgn === 1 ? "" : "−"}${bracket(r[0])}${bracket(r[1])}(x − 1) cut the y-axis?`,
        options: options(`(0, ${signed(y0)})`, [`(0, ${signed(-y0)})`, `(${signed(r[0])}, 0)`, "(0, 1)"], (j) => `(0, ${signed(y0 + j)})`),
        steps: ["Put x = 0.", `y = ${sgn === 1 ? "" : "−"}(${signed(-r[0])})(${signed(-r[1])})(−1) = ${signed(y0)}.`],
      };
    },
  ],
  "2|Roots of cubic equations": [
    (rng) => {
      const a = rng.int(1, 3);
      const b = nonZero(rng, -9, 9);
      const c = nonZero(rng, -9, 9);
      const d = nonZero(rng, -9, 9);
      const what = rng.pick(["sum", "product"] as const);
      const ans = what === "sum" ? frac(-b, a) : frac(-d, a);
      return {
        prompt: `α, β, γ are the roots of ${cubic(a, b, c, d)} = 0. Find the ${what} of the roots.`,
        options: options(ans, [what === "sum" ? frac(b, a) : frac(d, a), frac(c, a), what === "sum" ? frac(-d, a) : frac(-b, a)], (k) => frac((what === "sum" ? -b : -d) + k, a)),
        steps: [`For ax³ + bx² + cx + d = 0: α + β + γ = −b/a, αβ + βγ + γα = c/a, αβγ = −d/a.`, `${what === "sum" ? "Sum" : "Product"} = ${ans}.`],
      };
    },
    (rng) => {
      const r = [nonZero(rng, -3, 3), nonZero(rng, -4, 4), nonZero(rng, -5, 5)];
      const b = -(r[0] + r[1] + r[2]);
      const c = r[0] * r[1] + r[1] * r[2] + r[0] * r[2];
      const d = -r[0] * r[1] * r[2];
      const roots = [...new Set(r)].sort((x, y) => x - y).map(signed).join(", ");
      return {
        prompt: `Given that x = ${signed(r[0])} is a root, solve ${cubic(1, b, c, d)} = 0.`,
        options: options(`x = ${roots}`, [`x = ${[...new Set(r)].sort((x, y) => x - y).map((v) => signed(-v)).join(", ")}`, `x = ${signed(r[0])} only`, `x = ${signed(r[0])}, ${signed(b)}, ${signed(c)}`], (k) => `x = ${signed(r[0])}, ${signed(r[1] + k)}, ${signed(r[2])}`),
        steps: [`Divide by ${bracket(r[0])} to get ${quad(1, -(r[1] + r[2]), r[1] * r[2])}.`, `Factorise: ${bracket(r[1])}${bracket(r[2])}. Roots: ${roots}.`],
      };
    },
  ],
};

// ---------- Chapter 3: Logic ----------

const ch3: ExtraMakers = {
  "3|Propositions": [
    fact([
      { q: "Which of these is a proposition?", a: "Lagos is in Nigeria.", w: ["Close the door.", "Is it raining?", "What a lovely day!"], why: "A proposition is a statement that is either true or false." },
      { q: "Which of these is NOT a proposition?", a: "Please sit down.", w: ["2 + 3 = 6.", "Abuja is the capital of Nigeria.", "7 is a prime number."], why: "A command is neither true nor false." },
      { q: "The truth value of \"9 is a prime number\" is:", a: "false", w: ["true", "both true and false", "not defined"] },
    ]),
    fact([
      { q: "Which sentence is a proposition?", a: "x + 2 = 5 when x = 3.", w: ["x + 2 = 5.", "Find x.", "Solve the equation."], why: "x + 2 = 5 alone has no fixed truth value until x is known." },
      { q: "A proposition must be:", a: "either true or false, but not both", w: ["always true", "a question", "a command"] },
    ]),
  ],
  "3|Compound propositions": [
    (rng) => {
      const p = rng.pick([true, false]);
      const q = rng.pick([true, false]);
      const op = rng.pick(["∧", "∨"] as const);
      const v = op === "∧" ? p && q : p || q;
      return {
        prompt: `p is ${p ? "true" : "false"} and q is ${q ? "true" : "false"}. What is the truth value of p ${op} q?`,
        options: options(v ? "true" : "false", [v ? "false" : "true", "cannot be found", "both"], () => "neither"),
        steps: [op === "∧" ? "p ∧ q is true only when both are true." : "p ∨ q is false only when both are false.", `So p ${op} q is ${v ? "true" : "false"}.`],
      };
    },
    fact([
      { q: "p: \"It is hot.\" q: \"It is sunny.\" Write \"It is hot and sunny\" in symbols.", a: "p ∧ q", w: ["p ∨ q", "p ⇒ q", "~p ∧ q"] },
      { q: "p: \"I read.\" q: \"I sleep.\" What does p ∨ q mean?", a: "I read or I sleep", w: ["I read and I sleep", "If I read then I sleep", "I neither read nor sleep"] },
    ]),
  ],
  "3|The biconditional": [
    (rng) => {
      const p = rng.pick([true, false]);
      const q = rng.pick([true, false]);
      const v = p === q;
      return {
        prompt: `p is ${p ? "true" : "false"} and q is ${q ? "true" : "false"}. Find the truth value of p ⇔ q.`,
        options: options(v ? "true" : "false", [v ? "false" : "true", "cannot be found", "both"], () => "neither"),
        steps: ["p ⇔ q is true when p and q have the same truth value.", `Here it is ${v ? "true" : "false"}.`],
      };
    },
    fact([
      { q: "p ⇔ q means the same as:", a: "(p ⇒ q) ∧ (q ⇒ p)", w: ["(p ⇒ q) ∨ (q ⇒ p)", "p ∧ q", "~p ∨ q"] },
      { q: "\"A triangle is equilateral if and only if all its angles are 60°\" is a:", a: "biconditional", w: ["negation", "disjunction", "conditional only"] },
    ]),
  ],
  "3|Negation of compound, conditional and biconditional propositions": [
    fact([
      { q: "~(p ∨ q) ≡ ?", a: "~p ∧ ~q", w: ["~p ∨ ~q", "p ∧ q", "~p ∨ q"] },
      { q: "~(p ⇒ q) ≡ ?", a: "p ∧ ~q", w: ["~p ⇒ ~q", "~p ∧ q", "q ⇒ p"] },
      { q: "~(p ⇔ q) is true when:", a: "p and q have different truth values", w: ["p and q are both true", "p and q are both false", "p is true only"] },
    ]),
    fact([
      { q: "The negation of \"If it rains, the match is cancelled\" is:", a: "It rains and the match is not cancelled", w: ["If it does not rain, the match is not cancelled", "It does not rain and the match is cancelled", "If the match is cancelled, it rains"] },
      { q: "The negation of \"Ada is tall or Bayo is short\" is:", a: "Ada is not tall and Bayo is not short", w: ["Ada is not tall or Bayo is not short", "Ada is tall and Bayo is short", "Ada is short or Bayo is tall"] },
    ]),
  ],
  "3|Tautologies and contradictions": [
    fact([
      { q: "Which of these is a tautology?", a: "p ∨ ~p", w: ["p ∧ ~p", "p ⇒ ~p", "p ∧ q"], why: "p ∨ ~p is true whatever p is." },
      { q: "Which of these is a contradiction?", a: "p ∧ ~p", w: ["p ∨ ~p", "p ⇒ p", "~(p ∧ ~p)"] },
      { q: "A tautology is a compound statement that is:", a: "always true", w: ["always false", "sometimes true", "a question"] },
    ]),
    fact([
      { q: "Is (p ∧ q) ⇒ p a tautology?", a: "Yes, it is true in every row of the truth table", w: ["No, it is false when p is false", "No, it is a contradiction", "Only when q is true"] },
      { q: "A statement that is always false is called a:", a: "contradiction", w: ["tautology", "contingency", "converse"] },
    ]),
  ],
  "3|Laws of the algebra of propositions": [
    fact([
      { q: "p ∧ (q ∨ r) ≡ ?", a: "(p ∧ q) ∨ (p ∧ r)", w: ["(p ∨ q) ∧ (p ∨ r)", "p ∧ q ∧ r", "(p ∧ q) ∧ r"], why: "Distributive law." },
      { q: "p ∨ p ≡ ?", a: "p", w: ["~p", "T", "F"], why: "Idempotent law." },
      { q: "~(~p) ≡ ?", a: "p", w: ["~p", "T", "F"], why: "Double negation." },
    ]),
    fact([
      { q: "p ∧ T ≡ ?", a: "p", w: ["T", "F", "~p"], why: "Identity law." },
      { q: "p ∨ T ≡ ?", a: "T", w: ["p", "F", "~p"], why: "Domination law." },
      { q: "p ⇒ q ≡ ?", a: "~p ∨ q", w: ["p ∨ ~q", "~p ∧ q", "q ⇒ p"] },
    ]),
  ],
};

// ---------- Chapter 4: Predicates and quantifiers ----------

const ch4: ExtraMakers = {
  "4|Predicates": [
    fact([
      { q: "In \"x is a prime number\", the predicate is:", a: "is a prime number", w: ["x", "prime", "number"] },
      { q: "P(x): \"x > 5\". What is the truth value of P(3)?", a: "false", w: ["true", "not defined", "both"] },
      { q: "P(x): \"x² = 9\". Which value makes P(x) true?", a: "x = −3", w: ["x = 9", "x = 0", "x = 4.5"] },
    ]),
    (rng) => {
      const k = rng.int(2, 9);
      const x = rng.int(1, 20);
      const v = x % k === 0;
      return {
        prompt: `P(x): "x is divisible by ${k}". Is P(${x}) true or false?`,
        options: options(v ? "true" : "false", [v ? "false" : "true", "not a proposition", "both"], () => "neither"),
        steps: [`${x} ÷ ${k} = ${num(x / k, 2)}.`, v ? "It divides exactly, so P is true." : "It does not divide exactly, so P is false."],
      };
    },
  ],
  "4|Statement functions": [
    fact([
      { q: "A statement function such as P(x): \"x + 1 = 4\" becomes a proposition when:", a: "x is replaced by a value", w: ["it is negated", "it is written twice", "x is left unknown"] },
      { q: "The set of values that make P(x) true is called the:", a: "truth set", w: ["domain", "power set", "empty set always"] },
    ]),
    (rng) => {
      const a = rng.int(1, 5);
      const b = rng.int(a + 2, 12);
      const ts = [] as number[];
      for (let x = 0; x <= 10; x++) if (x + a <= b) ts.push(x);
      return {
        prompt: `Find the truth set of P(x): "x + ${a} ≤ ${b}" on {0, 1, 2, …, 10}.`,
        options: options(`{${ts.join(", ")}}`, [`{${ts.filter((x) => x < ts[ts.length - 1]).join(", ")}}`, `{${[...ts, ts[ts.length - 1] + 1].join(", ")}}`, `{${b - a}}`], (k) => `{0, …, ${b - a + k + 1}}`),
        steps: [`x ≤ ${b - a}.`, `Truth set = {${ts.join(", ")}}.`],
      };
    },
  ],
  "4|Quantifiers": [
    fact([
      { q: "The symbol ∀ means:", a: "for all", w: ["there exists", "not", "if and only if"] },
      { q: "The symbol ∃ means:", a: "there exists", w: ["for all", "belongs to", "implies"] },
      { q: "Is \"∀x ∈ ℝ, x² ≥ 0\" true?", a: "Yes", w: ["No, it fails for x = −1", "No, it fails for x = 0", "It is not a proposition"] },
    ]),
    fact([
      { q: "Is \"∃x ∈ ℤ such that 2x = 7\" true?", a: "No, x = 3.5 is not an integer", w: ["Yes, x = 3.5", "Yes, x = 7", "It is not a proposition"] },
      { q: "Is \"∀x ∈ ℕ, x + 1 > x\" true?", a: "Yes", w: ["No", "Only for even x", "Only for x = 1"] },
    ]),
  ],
  "4|Negation of quantified propositions": [
    fact([
      { q: "~(∀x, P(x)) ≡ ?", a: "∃x, ~P(x)", w: ["∀x, ~P(x)", "∃x, P(x)", "~∃x, P(x)"] },
      { q: "~(∃x, P(x)) ≡ ?", a: "∀x, ~P(x)", w: ["∃x, ~P(x)", "∀x, P(x)", "∃x, P(x)"] },
      { q: "The negation of \"Every student has a phone\" is:", a: "Some student does not have a phone", w: ["No student has a phone", "Every student has no phone", "Some student has a phone"] },
    ]),
    fact([
      { q: "The negation of \"There is a number whose square is negative\" is:", a: "Every number has a square that is not negative", w: ["There is a number whose square is positive", "No number has a square", "Some squares are negative"] },
      { q: "The negation of \"All birds can fly\" is:", a: "At least one bird cannot fly", w: ["No bird can fly", "All birds cannot fly", "Some birds can fly"] },
    ]),
  ],
  "4|Theorem proving": [
    fact([
      { q: "To prove \"√2 is irrational\", the usual method is:", a: "proof by contradiction", w: ["direct substitution", "drawing a graph", "a counter-example"] },
      { q: "To show \"all primes are odd\" is false, you need:", a: "one counter-example, such as 2", w: ["a proof by induction", "a truth table", "to check every prime"] },
      { q: "A direct proof of p ⇒ q starts by:", a: "assuming p and showing q follows", w: ["assuming q is false", "assuming p is false", "drawing a Venn diagram"] },
    ]),
  ],
};

// ---------- Chapter 5: Permutations and combinations ----------

const ch5: ExtraMakers = {
  "5|Permutation": [
    (rng) => {
      const n = rng.int(5, 9);
      const r = rng.int(2, 4);
      return {
        prompt: `In how many ways can ${r} pupils be chosen from ${n} to be captain, vice-captain${r > 2 ? ", secretary" : ""}${r > 3 ? " and treasurer" : ""}?`,
        options: options(String(nPr(n, r)), [String(nCr(n, r)), String(n ** r), String(n * r)], (k) => String(nPr(n, r) + k)),
        steps: [`Order matters: ⁿPᵣ = ${n}!/${n - r}!.`, `= ${Array.from({ length: r }, (_, i) => n - i).join(" × ")} = ${nPr(n, r)}.`],
      };
    },
    (rng) => {
      const n = rng.int(4, 7);
      return {
        prompt: `How many different ${n}-letter arrangements can be made from ${n} different letters?`,
        options: options(String(fac(n)), [String(n * n), String(fac(n - 1)), String(2 ** n)], (k) => String(fac(n) + k)),
        steps: [`${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(" × ")} = ${fac(n)}.`],
      };
    },
  ],
  "5|Cyclic permutation": [
    (rng) => {
      const n = rng.int(4, 8);
      return {
        prompt: `In how many ways can ${n} people sit round a circular table?`,
        options: options(String(fac(n - 1)), [String(fac(n)), String(fac(n - 1) / 2), String(n * n)], (k) => String(fac(n - 1) + k)),
        steps: ["Fix one person; arrange the rest.", `(${n} − 1)! = ${fac(n - 1)}.`],
      };
    },
    (rng) => {
      const n = rng.int(5, 8);
      return {
        prompt: `In how many ways can ${n} different beads be arranged on a necklace (which can be turned over)?`,
        options: options(String(fac(n - 1) / 2), [String(fac(n - 1)), String(fac(n)), String(fac(n) / 2)], (k) => String(fac(n - 1) / 2 + k)),
        steps: [`Round arrangements: (${n} − 1)! = ${fac(n - 1)}.`, `Turning over gives the same necklace, so ÷ 2: ${fac(n - 1) / 2}.`],
      };
    },
  ],
  "5|Permutation of indistinguishable objects": [
    (rng) => {
      const w = rng.pick([
        { s: "LAGOS", n: 5, reps: [] as number[] },
        { s: "ABUJA", n: 5, reps: [2] },
        { s: "KADUNA", n: 6, reps: [2] },
        { s: "ANAMBRA", n: 7, reps: [3] },
        { s: "ENUGU", n: 5, reps: [2] },
        { s: "MINNA", n: 5, reps: [2] },
      ]);
      const den = w.reps.reduce((a, r) => a * fac(r), 1);
      const ans = fac(w.n) / den;
      return {
        prompt: `How many different arrangements can be made of the letters of ${w.s}?`,
        options: options(String(ans), [String(fac(w.n)), String(fac(w.n - 1)), String(ans / 2 === Math.floor(ans / 2) && ans / 2 !== ans ? ans / 2 : ans + 1)], (k) => String(ans + k)),
        steps: [`${w.n} letters${w.reps.length ? `, with a letter repeated ${w.reps[0]} times` : ", all different"}.`, `${w.n}!${den > 1 ? ` ÷ ${w.reps[0]}!` : ""} = ${ans}.`],
      };
    },
    (rng) => {
      const r = rng.int(2, 4);
      const b = rng.int(2, 4);
      return {
        prompt: `In how many ways can ${r} identical red and ${b} identical blue flags be arranged in a row?`,
        options: options(String(fac(r + b) / (fac(r) * fac(b))), [String(fac(r + b)), String(r * b), String(fac(r + b) / fac(r))], (k) => String(fac(r + b) / (fac(r) * fac(b)) + k)),
        steps: [`${r + b}! ÷ (${r}! × ${b}!).`, `= ${fac(r + b) / (fac(r) * fac(b))}.`],
      };
    },
  ],
  "5|Conditional permutation": [
    (rng) => {
      const n = rng.int(5, 7);
      return {
        prompt: `In how many ways can ${n} books be arranged on a shelf if two particular books must be together?`,
        options: options(String(2 * fac(n - 1)), [String(fac(n - 1)), String(fac(n)), String(fac(n) - 2 * fac(n - 1))], (k) => String(2 * fac(n - 1) + k)),
        steps: [`Treat the two as one block: ${n - 1}! arrangements.`, `The two can swap: × 2 = ${2 * fac(n - 1)}.`],
      };
    },
    (rng) => {
      const n = rng.int(4, 6);
      return {
        prompt: `How many arrangements of ${n} different letters begin with a particular letter, A?`,
        options: options(String(fac(n - 1)), [String(fac(n)), String(n), String(fac(n) - fac(n - 1))], (k) => String(fac(n - 1) + k)),
        steps: ["A is fixed in the first place.", `The other ${n - 1} letters: ${n - 1}! = ${fac(n - 1)}.`],
      };
    },
  ],
  "5|Combination": [
    (rng) => {
      const n = rng.int(6, 12);
      const r = rng.int(2, 4);
      return {
        prompt: `A committee of ${r} is chosen from ${n} people. How many committees are possible?`,
        options: options(String(nCr(n, r)), [String(nPr(n, r)), String(n * r), String(nCr(n, r - 1))], (k) => String(nCr(n, r) + k)),
        steps: [`Order does not matter: ⁿCᵣ = ${n}!/(${r}! ${n - r}!).`, `= ${nCr(n, r)}.`],
      };
    },
    (rng) => {
      const m = rng.int(4, 7);
      const w = rng.int(3, 6);
      const a = rng.int(1, 3);
      const b = rng.int(1, 2);
      return {
        prompt: `A team of ${a} men and ${b} women is chosen from ${m} men and ${w} women. In how many ways?`,
        options: options(String(nCr(m, a) * nCr(w, b)), [String(nCr(m, a) + nCr(w, b)), String(nCr(m + w, a + b)), String(nPr(m, a) * nPr(w, b))], (k) => String(nCr(m, a) * nCr(w, b) + k)),
        steps: [`${m}C${a} = ${nCr(m, a)} and ${w}C${b} = ${nCr(w, b)}.`, `${nCr(m, a)} × ${nCr(w, b)} = ${nCr(m, a) * nCr(w, b)}.`],
      };
    },
  ],
};

// ---------- Chapter 6: Binomial theorem ----------

const ch6: ExtraMakers = {
  "6|Pascal's triangle": [
    (rng) => {
      const n = rng.int(4, 7);
      const row = Array.from({ length: n + 1 }, (_, r) => nCr(n, r));
      return {
        prompt: `Write row ${n} of Pascal's triangle (the coefficients of (a + b)${"⁰¹²³⁴⁵⁶⁷"[n]}).`,
        options: options(row.join(", "), [Array.from({ length: n }, (_, r) => nCr(n - 1, r)).join(", "), Array.from({ length: n + 2 }, (_, r) => nCr(n + 1, r)).join(", "), row.map((v, i) => (i === 1 ? v + 1 : v)).join(", ")], (k) => row.map((v, i) => (i === 2 ? v + k : v)).join(", ")),
        steps: ["Each number is the sum of the two above it.", `Row ${n}: ${row.join(", ")}.`],
      };
    },
    (rng) => {
      const n = rng.int(3, 8);
      return {
        prompt: `What is the sum of the numbers in row ${n} of Pascal's triangle?`,
        options: options(String(2 ** n), [String(n * n), String(2 * n), String(2 ** (n + 1))], (k) => String(2 ** n + k)),
        steps: [`Put a = b = 1 in (a + b)${"⁰¹²³⁴⁵⁶⁷⁸"[n]}: the sum is 2${"⁰¹²³⁴⁵⁶⁷⁸"[n]}.`, `= ${2 ** n}.`],
      };
    },
  ],
  "6|The binomial expansion formula": [
    (rng) => {
      const n = rng.int(4, 7);
      const r = rng.int(1, n - 1);
      const a = rng.pick([1, 2]);
      const coef = nCr(n, r) * a ** (n - r);
      return {
        prompt: `Find the coefficient of x${"⁰¹²³⁴⁵⁶⁷"[r]} in the expansion of (${a === 1 ? "1" : a} + x)${"⁰¹²³⁴⁵⁶⁷"[n]}.`,
        options: options(String(coef), [String(nCr(n, r)), String(nCr(n, r) * a ** r), String(coef + nCr(n, r))], (k) => String(coef + k)),
        steps: [`Term = ⁿCᵣ × ${a}^(n − r) × xʳ with n = ${n}, r = ${r}.`, `${nCr(n, r)} × ${a ** (n - r)} = ${coef}.`],
      };
    },
  ],
};

export const FM2_EXTRA_A: ExtraMakers = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6 };
