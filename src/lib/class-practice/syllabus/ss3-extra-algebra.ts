// src/lib/class-practice/syllabus/ss3-extra-algebra.ts
// More kinds of question for SSS 3 Chapters 1–5 (surds, matrices, logarithms,
// arithmetic of finance, equations), so every section has at least three:
// direct, reverse, find-the-unknown, word problems and spot-the-mistake.
import type { ExtraMakers } from "./extras";
import { commas, frac, lin, nonZero, num, options, quad, rootsText, signed, sup, term } from "./helpers";

const SQUAREFREE = [2, 3, 5, 6, 7, 10, 11];
const surd = (a: number, b: number) => {
  if (a === 0) return "0";
  if (b === 1) return signed(a);
  if (a === 1) return `√${b}`;
  if (a === -1) return `−√${b}`;
  return `${signed(a)}√${b}`;
};
/** √n as k√m with m square-free: [k, m]. */
function simplest(n: number): [number, number] {
  let k = 1;
  let m = n;
  for (let f = 2; f * f <= m; f++) {
    while (m % (f * f) === 0) {
      m /= f * f;
      k *= f;
    }
  }
  return [k, m];
}
const naira = (x: number) => `₦${commas(Math.round(x))}`;
type M2 = [number, number, number, number];
const m2 = (m: M2) => `[${m.slice(0, 2).map(signed).join(" ")}; ${m.slice(2).map(signed).join(" ")}]`;
const det2 = (m: M2) => m[0] * m[3] - m[1] * m[2];

// ---------- Chapter 1: Surds ----------

const ch1: ExtraMakers = {
  "1|Rational and irrational numbers leading to surds": [
    (rng) => {
      const sq = rng.int(2, 12);
      let n = rng.pick(SQUAREFREE) * rng.pick([1, 1, 4]);
      if (n === sq * sq + 1) n += 1;
      const ask = rng.next() < 0.5;
      return {
        prompt: `Which of these is a rational number?`,
        options: ask
          ? [`√${sq * sq}`, `√${n}`, `√${sq * sq + 1}`, "π"]
          : [`√${sq * sq}/√${(sq + 1) * (sq + 1)}`, `√${n}`, `${sq} + √${n}`, "π"],
        steps: [
          "A rational number can be written as p/q with p and q whole numbers.",
          ask ? `√${sq * sq} = ${sq}, a whole number, so it is rational.` : `√${sq * sq}/√${(sq + 1) * (sq + 1)} = ${sq}/${sq + 1}, a fraction, so it is rational.`,
          "The square root of a number that is not a perfect square is irrational (a surd).",
        ],
      };
    },
    (rng) => {
      const n = rng.int(10, 140);
      const lo = Math.floor(Math.sqrt(n));
      const exact = lo * lo === n;
      const m = exact ? n + 1 : n;
      const a = Math.floor(Math.sqrt(m));
      return {
        prompt: `Between which two whole numbers does √${m} lie?`,
        options: options(`${a} and ${a + 1}`, [`${a - 1} and ${a}`, `${a + 1} and ${a + 2}`, `${Math.floor(m / 2)} and ${Math.floor(m / 2) + 1}`], (k) => `${a + k + 1} and ${a + k + 2}`),
        steps: [`${a}² = ${a * a} and ${a + 1}² = ${(a + 1) * (a + 1)}.`, `${a * a} < ${m} < ${(a + 1) * (a + 1)}, so ${a} < √${m} < ${a + 1}.`],
        tip: "Find the perfect squares on each side of the number.",
      };
    },
  ],
  "1|Rules of surds: simplifying": [
    (rng) => {
      const b = rng.pick(SQUAREFREE);
      const k = rng.int(2, 7);
      return {
        prompt: `Express ${surd(k, b)} as the square root of a single number.`,
        options: options(`√${k * k * b}`, [`√${k * b}`, `√${k * k + b}`, `√${2 * k * b}`], (j) => `√${k * k * b + j}`),
        steps: [`${k} = √${k * k}.`, `${k}√${b} = √${k * k} × √${b} = √${k * k * b}.`],
        tip: "To put a number inside the root sign, square it first.",
      };
    },
    (rng) => {
      const b = rng.pick([2, 3, 5]);
      const m = rng.int(2, 4);
      const k = 2 * m;
      const n = k * k * b;
      return {
        prompt: `Tolu wrote √${n} = ${m}√${4 * b}. Which answer is √${n} in its simplest form?`,
        options: options(surd(k, b), [surd(m, 4 * b), surd(k * k, b), surd(b, k * k)], (j) => surd(k + j, b)),
        steps: [`${m}√${4 * b} is not finished: ${4 * b} still has the square factor 4.`, `Use the biggest square factor of ${n}, which is ${k * k}: √${n} = √${k * k} × √${b} = ${surd(k, b)}.`],
        tip: "Use the biggest square factor, so the number left inside has no square factor.",
      };
    },
  ],
  "1|Addition and subtraction of surds": [
    (rng) => {
      const b = rng.pick([2, 3, 5]);
      const p = rng.int(2, 6);
      const q = rng.int(2, 5);
      const r = rng.int(1, 4);
      const ans = p * q - r * p;
      return {
        prompt: `Simplify ${p}√${q * q * b} − ${r}√${p * p * b}.`,
        options: options(surd(ans, b), [surd(p - r, b), surd(p * q + r * p, b), surd(ans, q * b)], (k) => surd(ans + k, b)),
        steps: [`${p}√${q * q * b} = ${p} × ${q}√${b} = ${surd(p * q, b)}.`, `${r}√${p * p * b} = ${r} × ${p}√${b} = ${surd(r * p, b)}.`, `${surd(p * q, b)} − ${surd(r * p, b)} = ${surd(ans, b)}.`],
      };
    },
    (rng) => {
      const [b, c] = rng.shuffle([2, 3, 5]).slice(0, 2);
      const p = rng.int(2, 4);
      const q = rng.int(2, 4);
      return {
        prompt: `Simplify √${p * p * b} + √${q * q * c} + √${b}.`,
        options: options(`${surd(p + 1, b)} + ${surd(q, c)}`, [surd(p + q + 1, b * c), `${surd(p, b)} + ${surd(q + 1, c)}`, surd(p + q + 1, b + c)], (k) => `${surd(p + 1 + k, b)} + ${surd(q, c)}`),
        steps: [`√${p * p * b} = ${surd(p, b)} and √${q * q * c} = ${surd(q, c)}.`, `Only like surds can be added: ${surd(p, b)} + √${b} = ${surd(p + 1, b)}.`, `Answer: ${surd(p + 1, b)} + ${surd(q, c)}.`],
        tip: "√a + √b is NOT √(a + b). Only like surds combine.",
      };
    },
  ],
  "1|Multiplication of surds": [
    (rng) => {
      const b = rng.pick(SQUAREFREE);
      const a = rng.int(2, 6);
      return {
        prompt: `Simplify (${surd(a, b)})².`,
        options: options(String(a * a * b), [String(a * b), String(a * a + b), surd(a * a, b)], (k) => String(a * a * b + k)),
        steps: [`(${surd(a, b)})² = ${a}² × (√${b})² = ${a * a} × ${b} = ${a * a * b}.`],
      };
    },
    (rng) => {
      const b = rng.pick([2, 3, 5]);
      const m = rng.int(2, 5);
      const n = rng.int(2, 5);
      const x = m * b;
      const y = n * b;
      const [k, r] = simplest(x * y);
      const ans = surd(k, r);
      return {
        prompt: `Simplify √${x} × √${y}.`,
        options: options(ans, [`√${x + y}`, surd(m * n, b), String(x * y)], (j) => surd(k + j, r)),
        steps: [`√${x} × √${y} = √${x * y}.`, r === 1 ? `${x * y} = ${k}², so √${x * y} = ${k}.` : `${x * y} = ${k * k} × ${r}, so √${x * y} = ${ans}.`],
      };
    },
  ],
  "1|Division of surds": [
    (rng) => {
      const b = rng.pick([2, 3, 5, 7]);
      const k = rng.int(2, 6);
      const c = rng.int(2, 5);
      return {
        prompt: `Simplify √${k * k * b * c} ÷ √${c}.`,
        options: options(surd(k, b), [surd(k, b * c), surd(c, b), `√${k * b}`], (j) => surd(k + j, b)),
        steps: [`√${k * k * b * c} ÷ √${c} = √(${k * k * b * c} ÷ ${c}) = √${k * k * b}.`, `√${k * k * b} = ${surd(k, b)}.`],
      };
    },
  ],
  "1|Multiplication of surds involving brackets": [
    (rng) => {
      const b = rng.pick([2, 3, 5, 6, 7]);
      const a = rng.int(2, 9);
      return {
        prompt: `Simplify (${a} + √${b})(${a} − √${b}).`,
        options: options(String(a * a - b), [String(a * a + b), `${a * a - b} + ${2 * a}√${b}`, String(a - b)], (k) => String(a * a - b + k)),
        steps: [`This is (x + y)(x − y) = x² − y².`, `${a}² − (√${b})² = ${a * a} − ${b} = ${a * a - b}.`],
        tip: "Conjugate brackets always give a whole number: the surds cancel.",
      };
    },
    (rng) => {
      const b = rng.pick([2, 3, 5, 7]);
      const a = rng.int(1, 6);
      const s = rng.pick([1, -1]);
      const rat = a * a + b;
      return {
        prompt: `Expand (${a} ${s > 0 ? "+" : "−"} √${b})².`,
        options: options(`${rat} ${s > 0 ? "+" : "−"} ${2 * a}√${b}`, [String(a * a + b), `${a * a - b} ${s > 0 ? "+" : "−"} ${2 * a}√${b}`, `${rat} ${s > 0 ? "+" : "−"} ${a}√${b}`], (k) => `${rat + k} ${s > 0 ? "+" : "−"} ${2 * a}√${b}`),
        steps: [`(x ${s > 0 ? "+" : "−"} y)² = x² ${s > 0 ? "+" : "−"} 2xy + y².`, `= ${a * a} ${s > 0 ? "+" : "−"} 2(${a})√${b} + ${b}`, `= ${rat} ${s > 0 ? "+" : "−"} ${2 * a}√${b}.`],
        tip: "Don't forget the middle term 2xy.",
      };
    },
  ],
  "1|Conjugates: rationalising binomial denominators": [
    (rng) => {
      const b = rng.pick([2, 3, 5, 6, 7]);
      const a = rng.int(2, 6);
      const plus = rng.next() < 0.5;
      return {
        prompt: `What is the conjugate of ${a} ${plus ? "+" : "−"} √${b}?`,
        options: [`${a} ${plus ? "−" : "+"} √${b}`, `−${a} ${plus ? "+" : "−"} √${b}`, `${a} ${plus ? "+" : "−"} √${b}`, `√${b} ${plus ? "+" : "−"} ${a}`],
        steps: ["The conjugate keeps the first term and changes the sign in front of the surd.", `Conjugate of ${a} ${plus ? "+" : "−"} √${b} is ${a} ${plus ? "−" : "+"} √${b}.`],
      };
    },
    (rng) => {
      let b = 2;
      let c = 3;
      while (b === c) [b, c] = [rng.pick([2, 3, 5, 7]), rng.pick([2, 3, 5, 7])];
      if (b < c) [b, c] = [c, b];
      const d = b - c;
      const top = `√${b} + √${c}`;
      const ans = d === 1 ? top : `(${top})/${d}`;
      return {
        prompt: `Rationalise 1/(√${b} − √${c}).`,
        options: options(ans, [d === 1 ? `√${b} − √${c}` : `(√${b} − √${c})/${d}`, `(${top})/${b + c}`, `${top}`], (k) => `(${top})/${d + k + 1}`),
        steps: [`Multiply top and bottom by the conjugate √${b} + √${c}.`, `Bottom: (√${b})² − (√${c})² = ${b} − ${c} = ${d}.`, `Answer: ${ans}.`],
      };
    },
  ],
  "1|Application of surds to triangles (special angles)": [
    (rng) => {
      const k = rng.int(2, 9);
      return {
        prompt: `A square has side ${k} cm. Find the length of its diagonal in surd form.`,
        options: options(`${k}√2 cm`, [`${2 * k} cm`, `${k}√3 cm`, `√${2 * k} cm`], (j) => `${k + j}√2 cm`),
        steps: ["The diagonal cuts the square into two right-angled isosceles triangles (45°, 45°, 90°).", `d² = ${k}² + ${k}² = ${2 * k * k}, so d = √${2 * k * k} = ${k}√2 cm.`],
        tip: "In a 45°–45°–90° triangle, hypotenuse = side × √2.",
      };
    },
  ],
  "1|Evaluation of expressions involving surds": [
    (rng) => {
      const b = rng.pick([2, 3, 5]);
      const a = rng.int(2, 5);
      const d = a * a - b;
      const sum = d === 1 ? String(2 * a) : frac(2 * a, d);
      return {
        prompt: `If x = ${a} + √${b} and y = ${a} − √${b}, find 1/x + 1/y.`,
        options: options(sum, [frac(2 * a, a * a + b), frac(2, d), String(2 * a)], (k) => frac(2 * a + k, d)),
        steps: [`1/x + 1/y = (x + y)/(xy).`, `x + y = ${2 * a}; xy = ${a}² − ${b} = ${d}.`, `So 1/x + 1/y = ${2 * a}/${d}${sum === `${2 * a}/${d}` ? "" : ` = ${sum}`}.`],
        tip: "Use the sum and product of conjugates: no surds left.",
      };
    },
  ],
};

// ---------- Chapter 2: Matrices ----------

const ch2: ExtraMakers = {
  "2|Definition, order and notation": [
    (rng) => {
      const r = rng.int(1, 4);
      const c = rng.int(1, 4);
      return {
        prompt: `A matrix has ${r} row${r > 1 ? "s" : ""} and ${c} column${c > 1 ? "s" : ""}. How many elements does it have, and what is its order?`,
        options: options(`${r * c} elements, order ${r} × ${c}`, [`${r * c} elements, order ${c} × ${r}`, `${r + c} elements, order ${r} × ${c}`, `${r + c} elements, order ${c} × ${r}`], (k) => `${r * c + k} elements, order ${r} × ${c}`),
        steps: ["Order is written rows × columns.", `Elements = ${r} × ${c} = ${r * c}.`],
      };
    },
  ],
  "2|Types of matrices and the negative of a matrix": [
    (rng) => {
      const n = rng.int(2, 3);
      const I = n === 2 ? "[1 0; 0 1]" : "[1 0 0; 0 1 0; 0 0 1]";
      const t = rng.pick([
        { q: `the ${n} × ${n} identity matrix`, a: I, w: [n === 2 ? "[1 1; 1 1]" : "[1 1 1; 1 1 1; 1 1 1]", n === 2 ? "[0 1; 1 0]" : "[0 0 1; 0 1 0; 1 0 0]", n === 2 ? "[0 0; 0 0]" : "[0 0 0; 0 0 0; 0 0 0]"] },
        { q: `the ${n} × ${n} zero matrix`, a: n === 2 ? "[0 0; 0 0]" : "[0 0 0; 0 0 0; 0 0 0]", w: [I, n === 2 ? "[0 1; 1 0]" : "[0 0 1; 0 1 0; 1 0 0]", n === 2 ? "[1 1; 1 1]" : "[1 1 1; 1 1 1; 1 1 1]"] },
      ]);
      return {
        prompt: `Which of these is ${t.q}?`,
        options: [t.a, ...t.w] as [string, string, string, string],
        steps: ["The identity matrix I has 1s on the leading diagonal and 0s elsewhere; AI = IA = A.", "The zero matrix has every element 0."],
      };
    },
  ],
  "2|Matrix addition and subtraction": [
    (rng) => {
      const A: M2 = [rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6)];
      const X: M2 = [rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6)];
      const B = A.map((v, i) => v + X[i]) as M2;
      return {
        prompt: `A = ${m2(A)} and A + X = ${m2(B)}. Find X.`,
        options: options(m2(X), [m2(B.map((v, i) => v + A[i]) as M2), m2(A.map((v, i) => v - B[i]) as M2), m2([X[1], X[0], X[3], X[2]])], (k) => m2([X[0] + k, X[1], X[2], X[3]])),
        steps: ["X = (A + X) − A: subtract element by element.", `X = ${m2(X)}.`],
      };
    },
    (rng) => {
      const A: M2 = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
      const B: M2 = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
      const p = rng.int(2, 3);
      const R = A.map((v, i) => p * v - B[i]) as M2;
      return {
        prompt: `A = ${m2(A)} and B = ${m2(B)}. Find ${p}A − B.`,
        options: options(m2(R), [m2(A.map((v, i) => p * v + B[i]) as M2), m2(A.map((v, i) => p * (v - B[i])) as M2), m2(A.map((v, i) => v - B[i]) as M2)], (k) => m2([R[0], R[1] + k, R[2], R[3]])),
        steps: [`${p}A: multiply every element of A by ${p}.`, `Then subtract B element by element: ${m2(R)}.`],
      };
    },
  ],
  "2|Transpose of a matrix": [
    (rng) => {
      const A: M2 = [rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6)];
      while (A[1] === A[2]) A[2] = rng.int(-5, 6);
      const T: M2 = [A[0], A[2], A[1], A[3]];
      return {
        prompt: `A = ${m2(A)}. Find Aᵀ.`,
        options: options(m2(T), [m2(A), m2([A[3], A[1], A[2], A[0]]), m2([A[1], A[0], A[3], A[2]])], (k) => m2([T[0] + k, T[1], T[2], T[3]])),
        steps: ["Rows become columns.", `Row 1 (${signed(A[0])}, ${signed(A[1])}) becomes column 1: Aᵀ = ${m2(T)}.`],
      };
    },
    (rng) => {
      const b = nonZero(rng, -6, 6);
      const a = rng.int(-5, 5);
      const d = rng.int(-5, 5);
      return {
        prompt: `A = [${signed(a)} ${signed(b)}; x ${signed(d)}] and A is symmetric (Aᵀ = A). Find x.`,
        options: options(`x = ${signed(b)}`, [`x = ${signed(-b)}`, `x = ${signed(a)}`, `x = ${signed(d)}`], (j) => `x = ${signed(b + j + 1)}`),
        steps: ["Aᵀ = A means the element in row 2, column 1 equals the element in row 1, column 2.", `So x = ${signed(b)}.`],
      };
    },
  ],
  "2|Determinant of a matrix": [
    (rng) => {
      const b = nonZero(rng, -5, 5);
      const c = nonZero(rng, -5, 5);
      const d = nonZero(rng, -5, 5);
      const x = nonZero(rng, -6, 6);
      const D = x * d - b * c;
      return {
        prompt: `The determinant of [x ${signed(b)}; ${signed(c)} ${signed(d)}] is ${signed(D)}. Find x.`,
        options: options(`x = ${signed(x)}`, [`x = ${signed(-x)}`, `x = ${signed(x + d)}`, `x = ${signed(x - b)}`], (k) => `x = ${signed(x + k + 1)}`),
        steps: [`det = ${signed(d)}x − (${signed(b)})(${signed(c)}) = ${signed(d)}x ${b * c >= 0 ? "−" : "+"} ${Math.abs(b * c)}.`, `${signed(d)}x ${b * c >= 0 ? "−" : "+"} ${Math.abs(b * c)} = ${signed(D)}, so x = ${signed(x)}.`],
      };
    },
  ],
  "2|Inverse of a matrix": [
    (rng) => {
      let A: M2 = [1, 0, 0, 1];
      while (det2(A) === 0 || A.includes(0)) A = [rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6)];
      const D = det2(A);
      const adj: M2 = [A[3], -A[1], -A[2], A[0]];
      return {
        prompt: `A = ${m2(A)}. Find the adjoint (adjugate) of A, used in A⁻¹ = (1/|A|) × adj A.`,
        options: options(m2(adj), [m2([A[0], -A[1], -A[2], A[3]]), m2([A[3], A[1], A[2], A[0]]), m2([-A[3], A[1], A[2], -A[0]])], (k) => m2([adj[0] + k, adj[1], adj[2], adj[3]])),
        steps: ["For [a b; c d], swap a and d, and change the signs of b and c.", `adj A = ${m2(adj)}; |A| = ${signed(D)}.`],
        tip: "Swap the leading diagonal, negate the other diagonal.",
      };
    },
  ],
  "2|Solving simultaneous equations with matrices (Cramer's rule)": [
    (rng) => {
      let A: M2 = [0, 0, 0, 0];
      while (det2(A) === 0 || A.includes(0)) A = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
      const x = nonZero(rng, -5, 5);
      const y = nonZero(rng, -5, 5);
      const p = A[0] * x + A[1] * y;
      const q = A[2] * x + A[3] * y;
      return {
        prompt: `Write ${lin(A[0], 0)}${term(A[1], "y")} = ${signed(p)} and ${lin(A[2], 0)}${term(A[3], "y")} = ${signed(q)} as a matrix equation.`,
        options: options(
          `${m2(A)}[x; y] = [${signed(p)}; ${signed(q)}]`,
          [`${m2([A[0], A[2], A[1], A[3]])}[x; y] = [${signed(p)}; ${signed(q)}]`, `${m2(A)}[${signed(p)}; ${signed(q)}] = [x; y]`, `${m2(A)}[y; x] = [${signed(p)}; ${signed(q)}]`],
          (k) => `${m2(A)}[x; y] = [${signed(p + k)}; ${signed(q)}]`,
        ),
        steps: ["Coefficient matrix × column of unknowns = column of constants.", `Row 1 holds the coefficients of the first equation: ${signed(A[0])}, ${signed(A[1])}.`],
      };
    },
    (rng) => {
      let A: M2 = [0, 0, 0, 0];
      while (det2(A) === 0 || A.includes(0)) A = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
      const x = nonZero(rng, -5, 5);
      const y = nonZero(rng, -5, 5);
      const p = A[0] * x + A[1] * y;
      const q = A[2] * x + A[3] * y;
      const Dy = A[0] * q - p * A[2];
      return {
        prompt: `For ${lin(A[0], 0)}${term(A[1], "y")} = ${signed(p)} and ${lin(A[2], 0)}${term(A[3], "y")} = ${signed(q)}, find Dy, the determinant used for y in Cramer's rule.`,
        options: options(signed(Dy), [signed(p * A[3] - A[1] * q), signed(-Dy), signed(det2(A))], (k) => signed(Dy + k)),
        steps: [`Replace the y column with the constants: [${signed(A[0])} ${signed(p)}; ${signed(A[2])} ${signed(q)}].`, `Dy = (${signed(A[0])})(${signed(q)}) − (${signed(p)})(${signed(A[2])}) = ${signed(Dy)}.`, `Check: y = Dy/D = ${signed(Dy)} ÷ ${signed(det2(A))} = ${signed(y)}.`],
      };
    },
  ],
};

// ---------- Chapter 3: Logarithms ----------

const ch3: ExtraMakers = {
  "3|Theory of logarithms": [
    (rng) => {
      const b = rng.pick([2, 3, 4, 5, 10]);
      const n = rng.pick([2, 3, 4].filter((v) => v !== b));
      return {
        prompt: `Write ${b}${sup(n)} = ${b ** n} in logarithm form.`,
        options: [`log${sub(b)} ${b ** n} = ${n}`, `log${sub(n)} ${b ** n} = ${b}`, `log${sub(b)} ${n} = ${b ** n}`, `log${sub(b ** n)} ${b} = ${n}`],
        steps: ["If bˣ = N, then log_b N = x.", `${b}${sup(n)} = ${b ** n} gives log${sub(b)} ${b ** n} = ${n}.`],
      };
    },
    (rng) => {
      const b = rng.pick([2, 3, 5]);
      const n = rng.int(2, 4);
      const neg = rng.next() < 0.5;
      const N = neg ? `1/${b ** n}` : String(b ** n);
      const ans = neg ? -n : n;
      return {
        prompt: `Find x if log${sub(b)} x = ${signed(ans)}.`,
        options: options(`x = ${N}`, [`x = ${neg ? -(b ** n) : b * n}`, `x = ${neg ? `1/${b * n}` : n ** b}`, `x = ${neg ? `${b ** n}` : `1/${b ** n}`}`], (k) => `x = ${b ** n + k}`),
        steps: [`log${sub(b)} x = ${signed(ans)} means x = ${b}^${signed(ans)}.`, `x = ${N}.`],
      };
    },
  ],
  "3|Laws of logarithms": [
    (rng) => {
      const [p, q] = rng.shuffle([2, 3, 5, 7]).slice(0, 2);
      const a = rng.int(1, 3);
      const b = rng.int(1, 2);
      const N = p ** a * q ** b;
      return {
        prompt: `Express log ${N} in terms of log ${p} and log ${q}.`,
        options: options(`${a === 1 ? "" : a}log ${p} + ${b === 1 ? "" : b}log ${q}`, [`${a === 1 ? "" : a}log ${p} × ${b === 1 ? "" : b}log ${q}`, `log ${p} + log ${q}`, `${a + b}log ${p * q}`], (k) => `${a + k}log ${p} + ${b}log ${q}`),
        steps: [`${N} = ${p}${sup(a)} × ${q}${sup(b)}.`, `log ${N} = log ${p}${sup(a)} + log ${q}${sup(b)} = ${a}log ${p} + ${b}log ${q}.`],
        tip: "log(xy) = log x + log y and log xⁿ = n log x.",
      };
    },
  ],
  "3|Logarithmic equations": [
    (rng) => {
      const b = rng.pick([2, 3]);
      const x = b ** rng.int(2, 4);
      const k = rng.int(2, 3);
      const rhs = Math.log(x ** k) / Math.log(b);
      return {
        prompt: `Solve ${k}log${sub(b)} x = ${Math.round(rhs)}.`,
        options: options(`x = ${x}`, [`x = ${x * k}`, `x = ${Math.round(rhs / k)}`, `x = ${x ** k}`], (j) => `x = ${x + j * b}`),
        steps: [`log${sub(b)} x = ${Math.round(rhs)} ÷ ${k} = ${Math.round(rhs / k)}.`, `x = ${b}${sup(Math.round(rhs / k))} = ${x}.`],
      };
    },
  ],
};

function sub(n: number) {
  const S = "₀₁₂₃₄₅₆₇₈₉";
  return String(n)
    .split("")
    .map((d) => S[Number(d)])
    .join("");
}

// ---------- Chapter 4: Arithmetic of finance ----------

const ch4: ExtraMakers = {
  "4|Simple interest": [
    (rng) => {
      const P = rng.int(4, 40) * 5000;
      const R = rng.int(2, 15);
      const I = rng.int(1, 6);
      const T = I;
      const A = P + (P * R * T) / 100;
      return {
        prompt: `Find the amount (principal + interest) when ${naira(P)} is invested at ${R}% simple interest for ${T} year${T > 1 ? "s" : ""}.`,
        options: options(naira(A), [naira((P * R * T) / 100), naira(P * (1 + R / 100) ** T), naira(P + (P * R) / 100)], (k) => naira(A + k * 500)),
        steps: [`I = PRT/100 = ${commas(P)} × ${R} × ${T} ÷ 100 = ${naira((P * R * T) / 100)}.`, `Amount = P + I = ${naira(A)}.`],
      };
    },
    (rng) => {
      const P = rng.int(2, 20) * 10000;
      const R = rng.pick([4, 5, 8, 10, 12.5, 20, 25]);
      const T = 100 / R;
      return {
        prompt: `How many years will it take ${naira(P)} to double at ${R}% simple interest per annum?`,
        options: options(`${num(T)} years`, [`${num(T / 2)} years`, `${num(2 * T)} years`, `${num(R / 2)} years`], (k) => `${num(T + k)} years`),
        steps: [`Doubling means the interest equals the principal: I = ${naira(P)}.`, `T = 100I/(PR) = 100 ÷ ${R} = ${num(T)} years.`],
      };
    },
  ],
  "4|Compound interest": [
    (rng) => {
      const P = rng.int(2, 20) * 10000;
      const r = rng.pick([5, 10, 20]);
      const A1 = P * (1 + r / 100);
      return {
        prompt: `${naira(P)} is saved at ${r}% compound interest per annum. How much interest is earned in the SECOND year?`,
        options: options(naira((A1 * r) / 100), [naira((P * r) / 100), naira((2 * P * r) / 100), naira(A1 * (1 + r / 100))], (k) => naira((A1 * r) / 100 + k * 200)),
        steps: [`After year 1: ${naira(P)} + ${r}% = ${naira(A1)}.`, `Year 2 interest = ${r}% of ${naira(A1)} = ${naira((A1 * r) / 100)}.`],
        tip: "Compound interest is earned on the interest too, so each year's interest grows.",
      };
    },
    (rng) => {
      const P = rng.int(2, 20) * 10000;
      const r = rng.pick([5, 8, 10, 12]);
      const n = rng.int(2, 3);
      const ci = P * (1 + r / 100) ** n - P;
      const si = (P * r * n) / 100;
      return {
        prompt: `Find the difference between the compound interest and the simple interest on ${naira(P)} at ${r}% per annum for ${n} years (to the nearest naira).`,
        options: options(naira(ci - si), [naira(ci), naira(si), naira((P * r) / 100)], (k) => naira(ci - si + k * 50)),
        steps: [`CI = ${naira(P)} × (1.${String(r).padStart(2, "0")})${sup(n)} − ${naira(P)} = ${naira(ci)}.`, `SI = ${commas(P)} × ${r} × ${n} ÷ 100 = ${naira(si)}.`, `Difference = ${naira(ci - si)}.`],
      };
    },
  ],
  "4|Depreciation": [
    (rng) => {
      const P = rng.int(10, 60) * 50000;
      const r = rng.pick([10, 15, 20, 25]);
      const V = P * (1 - r / 100);
      return {
        prompt: `A generator loses ${r}% of its value each year. It is worth ${naira(V)} after one year. What did it cost?`,
        options: options(naira(P), [naira(V * (1 + r / 100)), naira(V - (V * r) / 100), naira(V + r * 1000)], (k) => naira(P + k * 10000)),
        steps: [`After one year it is worth ${100 - r}% of the cost.`, `Cost = ${naira(V)} ÷ ${(100 - r) / 100} = ${naira(P)}.`],
        tip: "Undo a percentage loss by dividing, not by adding the percentage back.",
      };
    },
  ],
  "4|Annuity": [
    (rng) => {
      const R = rng.int(2, 10) * 10000;
      const r = rng.pick([5, 10]);
      const g = 1 + r / 100;
      const terms = [R * g * g, R * g, R];
      const A = terms.reduce((s, x) => s + x, 0);
      return {
        prompt: `${naira(R)} is paid into a fund at the end of each year for 3 years at ${r}% compound interest. Find the value of the fund just after the third payment.`,
        options: options(naira(A), [naira(3 * R), naira(3 * R * g), naira(R * g ** 3)], (k) => naira(A + k * 1000)),
        steps: [`First payment grows 2 years: ${naira(terms[0])}. Second grows 1 year: ${naira(terms[1])}. Third: ${naira(R)}.`, `Total = ${naira(A)}.`],
        board: { kind: "table", headers: ["Payment", "Years growing", "Value"], rows: [{ c: ["1st", "2", naira(terms[0])] }, { c: ["2nd", "1", naira(terms[1])] }, { c: ["3rd", "0", naira(R)] }, { c: ["Total", "", naira(A)], line: true, answer: true }] },
      };
    },
    (rng) => {
      const r = rng.pick([5, 8, 10]);
      const n = rng.int(3, 5);
      const g = 1 + r / 100;
      const factor = (g ** n - 1) / (r / 100);
      const A = rng.int(2, 9) * 100000;
      const R = A / factor;
      return {
        prompt: `How much must be saved at the end of each year for ${n} years at ${r}% compound interest to build up ${naira(A)}? (to the nearest naira)`,
        options: options(naira(R), [naira(A / n), naira(A / (n * g)), naira((A * r) / 100)], (k) => naira(R + k * 500)),
        steps: [`Amount of annuity A = R[(1 + i)ⁿ − 1]/i with i = ${r / 100}.`, `[(${num(g)})${sup(n)} − 1]/${r / 100} = ${num(factor, 4)}.`, `R = ${commas(A)} ÷ ${num(factor, 4)} = ${naira(R)}.`],
      };
    },
  ],
  "4|Amortisation": [
    (rng) => {
      const P = rng.int(2, 10) * 100000;
      const r = rng.pick([5, 10, 12]);
      const n = rng.int(2, 4);
      const i = r / 100;
      const R = (P * i) / (1 - (1 + i) ** -n);
      const int1 = P * i;
      return {
        prompt: `A loan of ${naira(P)} at ${r}% per annum is repaid in ${n} equal yearly instalments of ${naira(R)}. How much of the FIRST instalment pays off the loan itself (not interest)?`,
        options: options(naira(R - int1), [naira(int1), naira(P / n), naira(R)], (k) => naira(R - int1 + k * 1000)),
        steps: [`Interest in year 1 = ${r}% of ${naira(P)} = ${naira(int1)}.`, `Principal repaid = ${naira(R)} − ${naira(int1)} = ${naira(R - int1)}.`],
        board: { kind: "table", headers: ["Year", "Owed at start", "Interest", "Instalment", "Principal repaid"], rows: [{ c: ["1", naira(P), naira(int1), naira(R), naira(R - int1)], answer: true }] },
      };
    },
    (rng) => {
      const P = rng.int(2, 10) * 100000;
      const r = rng.pick([5, 10, 12]);
      const n = rng.int(2, 4);
      const i = r / 100;
      const R = (P * i) / (1 - (1 + i) ** -n);
      const total = R * n - P;
      return {
        prompt: `A loan of ${naira(P)} is repaid in ${n} yearly instalments of ${naira(R)}. How much interest is paid altogether?`,
        options: options(naira(total), [naira(R * n), naira(P * i * n), naira(P * i)], (k) => naira(total + k * 2000)),
        steps: [`Total paid = ${n} × ${naira(R)} = ${naira(R * n)}.`, `Interest = total paid − loan = ${naira(R * n)} − ${naira(P)} = ${naira(total)}.`],
      };
    },
  ],
};

// ---------- Chapter 5: Equations ----------

const ch5: ExtraMakers = {
  "5|Linear equations (revision)": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const c = rng.pick([2, 3, 4, 5, 7].filter((v) => v !== a));
      const x = nonZero(rng, -6, 8);
      const rhs = a * (x - b) - c * x;
      return {
        prompt: `Solve ${a}(x − ${b}) − ${c}x = ${signed(rhs)}.`,
        options: options(`x = ${signed(x)}`, [`x = ${signed(-x)}`, `x = ${signed(x - b)}`, `x = ${signed(x + b)}`], (k) => `x = ${signed(x + k)}`),
        steps: [`Expand: ${a}x − ${a * b} − ${c}x = ${signed(rhs)}.`, `${signed(a - c)}x = ${signed(rhs + a * b)}.`, `x = ${signed(x)}.`],
      };
    },
  ],
  "5|Word problems leading to linear equations": [
    (rng) => {
      const w = rng.int(3, 12);
      const l = w + rng.int(2, 8);
      const P = 2 * (l + w);
      return {
        prompt: `A rectangular plot is ${l - w} m longer than it is wide. Its perimeter is ${P} m. Find its width.`,
        options: options(`${w} m`, [`${l} m`, `${P / 4} m`, `${(P - (l - w)) / 2} m`], (k) => `${w + k} m`),
        steps: [`Let the width be x; length = x + ${l - w}.`, `2(x + x + ${l - w}) = ${P}, so 4x + ${2 * (l - w)} = ${P}.`, `x = ${w} m.`],
      };
    },
  ],
  "5|Simultaneous linear equations": [
    (rng) => {
      const a = rng.int(10, 60) * 5;
      const b = a + rng.int(1, 20) * 5;
      return pensAndRulers(a, b, rng.int(2, 5), rng.int(2, 5), rng.int(1, 4), rng.int(3, 6));
    },
    (rng) => {
      const x = nonZero(rng, -6, 6);
      const y = nonZero(rng, -6, 6);
      const a = rng.int(2, 5);
      const b = rng.int(2, 5);
      return {
        prompt: `Solve x/${a} + y/${b} = ${frac(x * b + y * a, a * b)} and x − y = ${signed(x - y)}.`,
        options: options(`x = ${signed(x)}, y = ${signed(y)}`, [`x = ${signed(y)}, y = ${signed(x)}`, `x = ${signed(-x)}, y = ${signed(-y)}`, `x = ${signed(x)}, y = ${signed(-y)}`], (k) => `x = ${signed(x + k)}, y = ${signed(y + k)}`),
        steps: [`Multiply the first equation by ${a * b}: ${b}x + ${a}y = ${x * b + y * a}.`, `From the second, x = y${term(x - y)}. Substitute and solve.`, `x = ${signed(x)}, y = ${signed(y)}.`],
        tip: "Clear the fractions first by multiplying through by the LCM.",
      };
    },
  ],
  "5|Quadratic equations": [
    (rng) => {
      const p = rng.int(1, 9);
      const q = rng.int(1, 9);
      const s = p + q;
      const pr = p * q;
      return {
        prompt: `Form the quadratic equation whose roots are ${p} and ${q}.`,
        options: options(`${quad(1, -s, pr)} = 0`, [`${quad(1, s, pr)} = 0`, `${quad(1, -pr, s)} = 0`, `${quad(1, -s, -pr)} = 0`], (k) => `${quad(1, -s, pr + k)} = 0`),
        steps: ["x² − (sum of roots)x + (product of roots) = 0.", `Sum = ${s}, product = ${pr}.`, `${quad(1, -s, pr)} = 0.`],
      };
    },
  ],
  "5|Simultaneous equations: one linear and one quadratic": [
    (rng) => {
      const p = rng.int(1, 6);
      const q = rng.int(1, 6);
      const s = p + q;
      const pr = p * q;
      return {
        prompt: `Solve x + y = ${s} and xy = ${pr}.`,
        options: options(
          p === q ? `x = ${p}, y = ${q}` : `x = ${p}, y = ${q} or x = ${q}, y = ${p}`,
          [`x = ${-p}, y = ${-q}`, `x = ${s}, y = ${pr}`, `x = ${p + 1}, y = ${q - 1}`],
          (k) => `x = ${p + k}, y = ${q + k}`,
        ),
        steps: [`y = ${s} − x, so x(${s} − x) = ${pr}.`, `${quad(1, -s, pr)} = 0 → (x − ${p})(x − ${q}) = 0.`, `${rootsText(Math.min(p, q), Math.max(p, q))}; then y = ${s} − x.`],
      };
    },
    (rng) => {
      const a = nonZero(rng, -4, 4);
      const b = nonZero(rng, -4, 4);
      const lo = Math.min(a, b);
      const hi = Math.max(a, b) === lo ? lo + 2 : Math.max(a, b);
      const m = lo + hi;
      const c = -lo * hi;
      return {
        prompt: `Find the x-coordinates where the line y = ${lin(m, c)} meets the curve y = x².`,
        options: options(rootsText(lo, hi), [rootsText(-hi, -lo), rootsText(lo, -hi), rootsText(m, c)], (k) => rootsText(lo + k, hi + k)),
        steps: [`x² = ${lin(m, c)} → ${quad(1, -m, -c)} = 0.`, `(x${term(-lo)})(x${term(-hi)}) = 0.`, `${rootsText(lo, hi)}.`],
      };
    },
  ],
};

function pensAndRulers(a: number, b: number, p: number, q: number, r: number, s: number) {
  if (p * s === q * r) s += 1;
  const t1 = p * a + q * b;
  const t2 = r * a + s * b;
  return {
    prompt: `${p} pens and ${q} rulers cost ₦${commas(t1)}. ${r} pen${r > 1 ? "s" : ""} and ${s} rulers cost ₦${commas(t2)}. Find the cost of one pen.`,
    options: options(`₦${a}`, [`₦${b}`, `₦${Math.round(t1 / (p + q))}`, `₦${a + b}`], (k) => `₦${a + 5 * k}`),
    steps: [`Let a pen cost p and a ruler r: ${p}p + ${q}r = ${t1}; ${r}p + ${s}r = ${t2}.`, `Eliminate r (or use substitution): p = ₦${a}, r = ₦${b}.`],
  };
}

export const SS3_EXTRA_ALGEBRA: ExtraMakers = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch5 };
