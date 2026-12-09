// src/lib/class-practice/syllabus/ss3-part1.ts
// SSS 3 Chapters 1–7 (New Concept Mathematics SS 3, first term): surds,
// matrices and determinants, logarithms, arithmetic of finance, linear and
// quadratic equations, graphs of trigonometrical ratios, and solids.
import type { Rng } from "@/lib/curriculum/types";
import { unitAngleFigure } from "@/lib/geometry/plane-figures";
import { sinCosFigure, tanGraphFigure, trigGraphFigure } from "@/lib/geometry/trig-figures";
import { commas, frac, gcd, lin, nonZero, num, options, quad, signed, term } from "./helpers";
import { SS1_LOGARITHMS, SS1_QUADRATICS } from "./ss1-number";
import { SS1_SOLIDS, SS1_TRIG_GRAPHS } from "./ss1-trig-mensuration";
import { SS2_QUADRATICS, SS2_SIMULTANEOUS } from "./ss2-algebra";
import type { SyllabusChapter } from "./types";

// ---------- Surds ----------

/** n = a²b with b square-free: returns [a, b]. */
function simplify(n: number): [number, number] {
  let a = 1;
  let b = n;
  for (let k = 2; k * k <= b; k++) {
    while (b % (k * k) === 0) {
      b /= k * k;
      a *= k;
    }
  }
  return [a, b];
}
/** a√b as text: 3√2, √5, 4 (when b = 1), −2√3. */
function surd(a: number, b: number): string {
  if (a === 0) return "0";
  if (b === 1) return signed(a);
  if (a === 1) return `√${b}`;
  if (a === -1) return `−√${b}`;
  return `${signed(a)}√${b}`;
}
const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11];
/** p + q√b as text. */
function pq(p: number, q: number, b: number): string {
  if (p === 0) return surd(q, b);
  if (q === 0) return signed(p);
  return `${signed(p)} ${q > 0 ? "+" : "−"} ${surd(Math.abs(q), b)}`;
}

export const SS3_SURDS: SyllabusChapter = {
  n: 1,
  title: "Surds",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Rational and irrational numbers leading to surds",
      makers: [
        (rng) => {
          const b = rng.pick(SQUARE_FREE) * rng.pick([1, 1, 4]);
          const sq = rng.int(2, 12) ** 2;
          const top = rng.int(1, 5);
          const bottom = rng.pick([2, 3, 4, 5, 6].filter((d) => d !== top));
          const r = rng.shuffle([
            `${rng.int(1, 9)}/${rng.int(2, 9)}`,
            `0.${rng.int(1, 9)}${rng.int(1, 9)}`,
            `√(${top ** 2}/${bottom ** 2})`,
          ]);
          return {
            prompt: "Which of these numbers is irrational (a surd)?",
            // √(perfect square) is always offered, so the working below matches the choices.
            options: [`√${b}`, `√${sq}`, r[0], r[1]],
            steps: [
              `${b} is not a perfect square, so √${b} cannot be written as a fraction: it is irrational.`,
              `√${sq} = ${Math.sqrt(sq)}, and fractions and terminating decimals are rational.`,
            ],
            tip: "A surd is the root of a number that is not a perfect power. The square root of a perfect square is rational.",
          };
        },
      ],
    },
    {
      title: "Rules of surds: simplifying",
      makers: [
        (rng) => {
          const b = rng.pick(SQUARE_FREE);
          const a = rng.int(2, 9);
          const n = a * a * b;
          return {
            prompt: `Simplify √${n}.`,
            options: options(surd(a, b), [surd(b, a), surd(a * a, b), `${a}√${a * b}`], (k) => surd(a + k, b)),
            steps: [
              `Find the largest perfect-square factor: ${n} = ${a * a} × ${b}.`,
              `√${n} = √${a * a} × √${b} = ${surd(a, b)}.`,
            ],
            tip: "√(ab) = √a × √b. Pull out the biggest square factor you can find.",
          };
        },
      ],
    },
    {
      title: "Addition and subtraction of surds",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 5]);
          const [m, n] = [rng.int(1, 6), rng.int(1, 6)];
          let p = rng.int(1, 5);
          if (p === n) p = p === 5 ? 1 : p + 1;
          const s = rng.next() < 0.5 ? 1 : -1;
          const total = m + s * n + p;
          return {
            prompt: `Simplify √${m * m * b} ${s > 0 ? "+" : "−"} √${n * n * b} + √${p * p * b}.`,
            options: options(
              surd(total, b),
              [`√${m * m * b + n * n * b + p * p * b}`, surd(m + n + p, b), surd(total, 3 * b)],
              (k) => surd(total + k, b),
            ),
            steps: [
              `√${m * m * b} = ${surd(m, b)}, √${n * n * b} = ${surd(n, b)}, √${p * p * b} = ${surd(p, b)}.`,
              `Like surds add like terms: (${m} ${s > 0 ? "+" : "−"} ${n} + ${p})√${b} = ${surd(total, b)}.`,
            ],
            tip: "Only like surds (same number under the root) can be added. √a + √b is NOT √(a + b).",
          };
        },
      ],
    },
    {
      title: "Multiplication of surds",
      makers: [
        (rng) => {
          const [a, c] = [rng.int(2, 6), rng.int(2, 6)];
          const [b, d] = [rng.pick(SQUARE_FREE), rng.pick(SQUARE_FREE)];
          const [k, r] = simplify(b * d);
          return {
            prompt: `Simplify ${surd(a, b)} × ${surd(c, d)}.`,
            options: options(
              surd(a * c * k, r),
              [`${a * c}√${b + d}`, surd(a + c, b * d), surd(a * c, b * d === r ? b * d + 1 : b * d)],
              (j) => surd(a * c * k + j, r),
            ),
            steps: [
              `Multiply the numbers outside and the numbers inside: ${a * c}√${b * d}.`,
              k > 1
                ? `√${b * d} = ${surd(k, r)}, so the answer is ${surd(a * c * k, r)}.`
                : `√${b * d} cannot be simplified: ${surd(a * c, r)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Division of surds",
      makers: [
        (rng) => {
          const b = rng.pick(SQUARE_FREE);
          const k = rng.int(2, 6);
          const a = rng.int(2, 6) * k;
          return {
            prompt: `Simplify ${surd(a, b * k * k)} ÷ ${surd(k, b)}.`,
            options: options(String(a), [surd(a, k), surd(a / k, b), String(a * k)], (j) => String(a + j)),
            steps: [
              `${surd(a, b * k * k)} = ${a} × ${k}√${b} = ${surd(a * k, b)}.`,
              `${surd(a * k, b)} ÷ ${surd(k, b)} = ${a}.`,
            ],
          };
        },
        (rng) => {
          const b = rng.pick([2, 3, 5, 6, 7]);
          const p = rng.int(1, 9);
          const g = gcd(p, b);
          const top = p / g === 1 ? `√${b}` : `${p / g}√${b}`;
          const ans = b / g === 1 ? top : `${top}/${b / g}`;
          return {
            prompt: `Rationalise the denominator: ${p}/√${b}.`,
            options: options(ans, [`${p}√${b}`, frac(p, b), `√${b}/${p}`], (j) => `${p + j}√${b}/${b}`),
            steps: [
              `Multiply top and bottom by √${b}: ${p}√${b}/(√${b} × √${b}) = ${p}√${b}/${b}.`,
              `In simplest form: ${ans}.`,
            ],
            tip: "√b × √b = b. Multiply top and bottom by the surd in the denominator.",
          };
        },
      ],
    },
    {
      title: "Multiplication of surds involving brackets",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 5, 7]);
          const [p, q, r, s] = [rng.int(1, 6), nonZero(rng, -3, 3), rng.int(1, 6), nonZero(rng, -3, 3)];
          const P = p * r + q * s * b;
          const Q = p * s + q * r;
          return {
            prompt: `Expand and simplify (${pq(p, q, b)})(${pq(r, s, b)}).`,
            options: options(
              pq(P, Q, b),
              [pq(p * r + q * s, Q, b), pq(P, p * s - q * r, b), pq(p * r, q * s, b)],
              (k) => pq(P + k, Q, b),
            ),
            steps: [
              `First × first: ${p} × ${r} = ${p * r}. Outer + inner: (${p} × ${signed(s)} + ${signed(q)} × ${r})√${b} = ${surd(Q, b)}.`,
              `Last × last: (${surd(q, b)})(${surd(s, b)}) = ${signed(q * s * b)}.`,
              `Total: ${pq(P, Q, b)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Conjugates: rationalising binomial denominators",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 5, 6, 7]);
          let a = rng.int(1, 4);
          while (a * a === b) a += 1;
          const d = a * a - b;
          const p = rng.int(1, 6) * Math.abs(d);
          const plus = rng.next() < 0.5;
          // p/(a ± √b) = p(a ∓ √b)/d
          const P = (p * a) / d;
          const Q = ((plus ? -1 : 1) * p) / d;
          return {
            prompt: `Rationalise ${p}/(${a} ${plus ? "+" : "−"} √${b}).`,
            options: options(pq(P, Q, b), [pq(P, -Q, b), pq(p * a, plus ? -p : p, b), pq(P, Q, b + 1)], (k) =>
              pq(P + k, Q, b),
            ),
            steps: [
              `Multiply top and bottom by the conjugate ${a} ${plus ? "−" : "+"} √${b}.`,
              `Denominator: (${a})² − (√${b})² = ${a * a} − ${b} = ${d}.`,
              `${p}(${a} ${plus ? "−" : "+"} √${b}) ÷ ${signed(d)} = ${pq(P, Q, b)}.`,
            ],
            tip: "(a + √b)(a − √b) = a² − b, by the difference of two squares. That removes the root.",
          };
        },
      ],
    },
    {
      title: "Application of surds to triangles (special angles)",
      makers: [
        (rng) => {
          const h = 2 * rng.int(2, 10);
          const ang = rng.pick([30, 60, 45]);
          const ans = ang === 45 ? surd(h / 2, 2) : surd(h / 2, 3);
          return {
            prompt: `A right-angled triangle has hypotenuse ${h} cm and one angle of ${ang}°. Find, in surd form, the side opposite the ${ang === 30 ? 60 : ang}° angle.`,
            options: options(ans, [String(h / 2), surd(h, 3), surd(h / 2, ang === 45 ? 3 : 2)], (k) =>
              surd(h / 2 + k, ang === 45 ? 2 : 3),
            ),
            steps: [
              ang === 45 ? `sin 45° = 1/√2 = √2/2.` : "sin 60° = √3/2.",
              `Side = ${h} × ${ang === 45 ? "√2/2" : "√3/2"} = ${ans} cm.`,
            ],
          };
        },
        (rng) => {
          const k = rng.int(2, 12);
          return {
            prompt: `In a right-angled triangle, the side adjacent to a 30° angle is ${k} cm. Find the opposite side in surd form.`,
            options: options(
              k % 3 === 0 ? surd(k / 3, 3) : `${k}√3/3`,
              [surd(k, 3), frac(k, 3), `${k}√2/2`],
              (j) => `${k + j}√3/3`,
            ),
            steps: [
              "tan 30° = 1/√3 = √3/3.",
              `Opposite = ${k} × √3/3 = ${k % 3 === 0 ? surd(k / 3, 3) : `${k}√3/3`} cm.`,
            ],
          };
        },
      ],
    },
    {
      title: "Evaluation of expressions involving surds",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 5, 7]);
          const a = rng.int(1, 5);
          return {
            prompt: `If x = ${a} + √${b}, find x².`,
            options: options(
              pq(a * a + b, 2 * a, b),
              [pq(a * a + b, a, b), String(a * a + b), pq(a * a, 2 * a, b)],
              (k) => pq(a * a + b + k, 2 * a, b),
            ),
            steps: [
              `(${a} + √${b})² = ${a}² + 2(${a})(√${b}) + (√${b})².`,
              `= ${a * a} + ${surd(2 * a, b)} + ${b} = ${pq(a * a + b, 2 * a, b)}.`,
            ],
          };
        },
        (rng) => {
          const [a, b] = rng.pick([
            [2, 3],
            [3, 8],
            [4, 15],
            [5, 24],
          ] as const);
          const [k, r] = simplify(b);
          return {
            prompt: `If x = ${a} + ${surd(k, r)}, find x + 1/x.`,
            options: options(String(2 * a), [pq(2 * a, 2 * k, r), String(a), surd(2 * k, r)], (j) => String(2 * a + j)),
            steps: [
              `1/x = 1/(${a} + ${surd(k, r)}). Multiply by the conjugate: (${a} − ${surd(k, r)})/(${a * a} − ${b}) = ${a} − ${surd(k, r)}.`,
              `x + 1/x = ${a} + ${surd(k, r)} + ${a} − ${surd(k, r)} = ${2 * a}.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Matrices ----------

type M2 = [number, number, number, number];
const m2 = (m: M2) => `[${m[0]} ${m[1]}; ${m[2]} ${m[3]}]`.replace(/-(\d)/g, "−$1");
const det2 = (m: M2) => m[0] * m[3] - m[1] * m[2];
const randM = (rng: Rng, lo = -5, hi = 6): M2 => [rng.int(lo, hi), rng.int(lo, hi), rng.int(lo, hi), rng.int(lo, hi)];
const MTIP = "Matrices are written row by row: [a b; c d] means first row a b, second row c d.";

export const SS3_MATRICES: SyllabusChapter = {
  n: 2,
  title: "Matrices and determinants",
  term: 1,
  world: "workshop",
  sections: [
    {
      title: "Definition, order and notation",
      makers: [
        (rng) => {
          const r = rng.int(1, 4);
          const c = rng.int(1, 4);
          const rows = Array.from({ length: r }, () => Array.from({ length: c }, () => rng.int(0, 9)).join(" ")).join(
            "; ",
          );
          return {
            prompt: `What is the order of the matrix [${rows}]?`,
            options: options(`${r} × ${c}`, [`${c} × ${r}`, `${r * c}`, `${r + c} × 1`], (k) => `${r + k} × ${c}`),
            steps: [
              "Order = (number of rows) × (number of columns).",
              `It has ${r} row${r > 1 ? "s" : ""} and ${c} column${c > 1 ? "s" : ""}: ${r} × ${c}.`,
            ],
            tip: MTIP,
          };
        },
        (rng) => {
          const m = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => rng.int(-9, 9)));
          const i = rng.int(1, 3);
          const j = rng.int(1, 3);
          const others = [m[j - 1][i - 1], m[i - 1][j % 3], m[i % 3][j - 1]];
          return {
            prompt: `A = [${m.map((r) => r.join(" ")).join("; ")}]. What is the element a${"₀₁₂₃"[i]}${"₀₁₂₃"[j]}?`,
            options: options(signed(m[i - 1][j - 1]), others.map(signed), (k) => signed(m[i - 1][j - 1] + k)),
            steps: [
              `a${"₀₁₂₃"[i]}${"₀₁₂₃"[j]} is in row ${i}, column ${j}.`,
              `That element is ${signed(m[i - 1][j - 1])}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Types of matrices and the negative of a matrix",
      makers: [
        (rng) => {
          const t = rng.pick([
            { m: "[1 0; 0 1]", a: "Identity (unit) matrix" },
            { m: "[0 0; 0 0]", a: "Null (zero) matrix" },
            { m: `[${rng.int(2, 9)} 0; 0 ${rng.int(2, 9)}]`, a: "Diagonal matrix" },
            { m: `[${rng.int(1, 9)} ${rng.int(1, 9)} ${rng.int(1, 9)}]`, a: "Row matrix" },
            { m: `[${rng.int(1, 9)}; ${rng.int(1, 9)}; ${rng.int(1, 9)}]`, a: "Column matrix" },
          ]);
          const all = [
            "Identity (unit) matrix",
            "Null (zero) matrix",
            "Diagonal matrix",
            "Row matrix",
            "Column matrix",
          ].filter((x) => x !== t.a);
          return {
            prompt: `What type of matrix is ${t.m}?`,
            options: [t.a, ...rng.shuffle(all).slice(0, 3)] as [string, string, string, string],
            steps: [`${t.m} is a ${t.a.toLowerCase()}.`],
            tip: MTIP,
          };
        },
        (rng) => {
          const A = randM(rng);
          const neg = A.map((x) => -x) as M2;
          return {
            prompt: `A = ${m2(A)}. Find −A.`,
            options: options(m2(neg), [m2(A), m2([neg[0], A[1], A[2], neg[3]]), m2([A[3], A[2], A[1], A[0]])], (k) =>
              m2([neg[0] + k, neg[1], neg[2], neg[3]]),
            ),
            steps: ["−A changes the sign of every element.", `−A = ${m2(neg)}.`],
          };
        },
      ],
    },
    {
      title: "Matrix addition and subtraction",
      makers: [
        (rng) => {
          const A = randM(rng);
          const B = randM(rng);
          const add = rng.next() < 0.5;
          const R = A.map((x, i) => (add ? x + B[i] : x - B[i])) as M2;
          return {
            prompt: `A = ${m2(A)} and B = ${m2(B)}. Find A ${add ? "+" : "−"} B.`,
            options: options(
              m2(R),
              [
                m2(A.map((x, i) => (add ? x - B[i] : x + B[i])) as M2),
                m2(A.map((x, i) => x * B[i]) as M2),
                m2([R[0], R[2], R[1], R[3]]),
              ],
              (k) => m2([R[0] + k, R[1], R[2], R[3]]),
            ),
            steps: [
              `${add ? "Add" : "Subtract"} matching elements (same row and column).`,
              `A ${add ? "+" : "−"} B = ${m2(R)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Matrix multiplication and scalar multiplication",
      makers: [
        (rng) => {
          const A = randM(rng, -3, 4);
          const B = randM(rng, -3, 4);
          const R: M2 = [
            A[0] * B[0] + A[1] * B[2],
            A[0] * B[1] + A[1] * B[3],
            A[2] * B[0] + A[3] * B[2],
            A[2] * B[1] + A[3] * B[3],
          ];
          const wrong: M2 = [A[0] * B[0], A[1] * B[1], A[2] * B[2], A[3] * B[3]];
          const BA: M2 = [
            B[0] * A[0] + B[1] * A[2],
            B[0] * A[1] + B[1] * A[3],
            B[2] * A[0] + B[3] * A[2],
            B[2] * A[1] + B[3] * A[3],
          ];
          return {
            prompt: `A = ${m2(A)} and B = ${m2(B)}. Find AB.`,
            options: options(m2(R), [m2(wrong), m2(BA), m2([R[0], R[2], R[1], R[3]])], (k) =>
              m2([R[0] + k, R[1], R[2], R[3]]),
            ),
            steps: [
              "Row of A × column of B, multiplying pairs and adding.",
              `Row 1: ${signed(A[0])}×${signed(B[0])} + ${signed(A[1])}×${signed(B[2])} = ${signed(R[0])}, ${signed(A[0])}×${signed(B[1])} + ${signed(A[1])}×${signed(B[3])} = ${signed(R[1])}.`,
              `Row 2: ${signed(R[2])}, ${signed(R[3])}. AB = ${m2(R)}.`,
            ],
            tip: "AB is usually NOT equal to BA. Order matters in matrix multiplication.",
          };
        },
        (rng) => {
          const A = randM(rng);
          const k = nonZero(rng, -4, 5);
          const R = A.map((x) => k * x) as M2;
          return {
            prompt: `A = ${m2(A)}. Find ${signed(k)}A.`,
            options: options(
              m2(R),
              [m2([R[0], A[1], A[2], A[3]]), m2(A.map((x) => x + k) as M2), m2(A.map((x) => -k * x) as M2)],
              (j) => m2([R[0] + j, R[1], R[2], R[3]]),
            ),
            steps: [`Multiply every element by ${signed(k)}.`, `${signed(k)}A = ${m2(R)}.`],
          };
        },
        (rng) => {
          const [r1, c1] = [rng.int(1, 4), rng.int(1, 4)];
          const ok = rng.next() < 0.6;
          const r2 = ok ? c1 : c1 + 1;
          const c2 = rng.int(1, 4);
          return {
            prompt: `A is ${r1} × ${c1} and B is ${r2} × ${c2}. Can AB be found, and if so what is its order?`,
            options: options(
              ok ? `Yes, ${r1} × ${c2}` : "No, AB is not defined",
              ok
                ? [`Yes, ${c1} × ${r2}`, "No, AB is not defined", `Yes, ${r2} × ${c1}`]
                : [`Yes, ${r1} × ${c2}`, `Yes, ${c1} × ${r2}`, `Yes, ${r2} × ${c1}`],
              (k) => `Yes, ${r1 + k} × ${c2}`,
            ),
            steps: [
              "AB exists only when the columns of A equal the rows of B.",
              ok ? `${c1} = ${r2}, so AB is ${r1} × ${c2}.` : `${c1} ≠ ${r2}, so AB is not defined.`,
            ],
          };
        },
      ],
    },
    {
      title: "Transpose of a matrix",
      makers: [
        (rng) => {
          const a = Array.from({ length: 6 }, () => rng.int(-5, 9));
          const t = (x: number[]) => x.map(signed);
          const A = `[${t(a.slice(0, 3)).join(" ")}; ${t(a.slice(3)).join(" ")}]`;
          const T = `[${signed(a[0])} ${signed(a[3])}; ${signed(a[1])} ${signed(a[4])}; ${signed(a[2])} ${signed(a[5])}]`;
          return {
            prompt: `Find the transpose of A = ${A}.`,
            options: options(
              T,
              [
                A,
                `[${signed(a[3])} ${signed(a[0])}; ${signed(a[4])} ${signed(a[1])}; ${signed(a[5])} ${signed(a[2])}]`,
                `[${t(a.slice(3)).join(" ")}; ${t(a.slice(0, 3)).join(" ")}]`,
              ],
              (k) =>
                `[${signed(a[0] + k)} ${signed(a[3])}; ${signed(a[1])} ${signed(a[4])}; ${signed(a[2])} ${signed(a[5])}]`,
            ),
            steps: ["The transpose Aᵀ turns rows into columns.", `Row 1 of A becomes column 1: Aᵀ = ${T}.`],
          };
        },
      ],
    },
    {
      title: "Determinant of a matrix",
      makers: [
        (rng) => {
          const A = randM(rng);
          const d = det2(A);
          return {
            prompt: `Find the determinant of ${m2(A)}.`,
            options: options(
              signed(d),
              [signed(A[0] * A[3] + A[1] * A[2]), signed(A[1] * A[2] - A[0] * A[3]), signed(A[0] * A[1] - A[2] * A[3])],
              (k) => signed(d + k),
            ),
            steps: [
              "|A| = ad − bc.",
              `= (${signed(A[0])})(${signed(A[3])}) − (${signed(A[1])})(${signed(A[2])}) = ${signed(d)}.`,
            ],
            tip: "Leading diagonal product MINUS the other diagonal product.",
          };
        },
        (rng) => {
          const m = Array.from({ length: 9 }, () => rng.int(-3, 4));
          const [a, b, c, d, e, f, g, h, i] = m;
          const D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
          return {
            prompt: `Find the determinant of [${[a, b, c].map(signed).join(" ")}; ${[d, e, f].map(signed).join(" ")}; ${[g, h, i].map(signed).join(" ")}].`,
            options: options(
              signed(D),
              [
                signed(a * (e * i - f * h) + b * (d * i - f * g) + c * (d * h - e * g)),
                signed(a * e * i),
                signed(-D === D ? D + 3 : -D),
              ],
              (k) => signed(D + k),
            ),
            steps: [
              "Expand along the first row with signs + − +.",
              `${signed(a)}(${signed(e * i - f * h)}) − ${signed(b)}(${signed(d * i - f * g)}) + ${signed(c)}(${signed(d * h - e * g)}).`,
              `= ${signed(D)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Inverse of a matrix",
      makers: [
        (rng) => {
          let A = randM(rng, -4, 6);
          while (det2(A) === 0) A = randM(rng, -4, 6);
          const d = det2(A);
          const adj: M2 = [A[3], -A[1], -A[2], A[0]];
          const ans = `(1/${signed(d)})${m2(adj)}`.replace("(1/1)", "").replace("(1/−1)", "−");
          return {
            prompt: `Find the inverse of A = ${m2(A)}.`,
            options: options(
              ans,
              [
                `(1/${signed(d)})${m2([A[3], A[1], A[2], A[0]])}`,
                `(1/${signed(-d)})${m2(adj)}`,
                `(1/${signed(d)})${m2([A[0], -A[1], -A[2], A[3]])}`,
              ],
              (k) => `(1/${signed(d + k)})${m2(adj)}`,
            ),
            steps: [
              `|A| = ${signed(d)}.`,
              "Swap the leading diagonal, change the signs of the other two elements, and divide by |A|.",
              `A⁻¹ = ${ans}.`,
            ],
            tip: "A matrix with determinant 0 (a singular matrix) has no inverse.",
          };
        },
        (rng) => {
          const x = rng.int(-6, 9);
          const b = rng.int(1, 6);
          const c = rng.int(1, 6);
          const d = rng.int(1, 6);
          // det = x*d - b*c = 0  →  pick a so that a·d = b·c
          const a = (b * c) / d;
          if (!Number.isInteger(a)) return SS3_MATRICES.sections[6].makers[1](rng);
          void x;
          return {
            prompt: `For what value of k is the matrix [k ${b}; ${c} ${d}] singular?`,
            options: options(String(a), [String(-a), String(b + c - d), String(d)], (j) => String(a + j)),
            steps: ["A singular matrix has determinant 0.", `${d}k − ${b * c} = 0, so k = ${a}.`],
          };
        },
      ],
    },
    {
      title: "Solving simultaneous equations with matrices (Cramer's rule)",
      makers: [
        (rng) => {
          const x = rng.int(-5, 6);
          const y = rng.int(-5, 6);
          let A = randM(rng, -4, 5);
          while (det2(A) === 0 || A.includes(0)) A = randM(rng, -4, 5);
          const [a, b, c, d] = A;
          const p = a * x + b * y;
          const q = c * x + d * y;
          const D = det2(A);
          const Dx = p * d - b * q;
          const Dy = a * q - p * c;
          return {
            prompt: `Use Cramer's rule to solve ${lin(a, 0)}${term(b, "y")} = ${signed(p)} and ${lin(c, 0)}${term(d, "y")} = ${signed(q)}.`,
            options: options(
              `x = ${signed(x)}, y = ${signed(y)}`,
              [
                `x = ${signed(y)}, y = ${signed(x)}`,
                `x = ${signed(-x)}, y = ${signed(y)}`,
                `x = ${signed(x)}, y = ${signed(-y)}`,
              ],
              (k) => `x = ${signed(x + k)}, y = ${signed(y)}`,
            ),
            steps: [
              `D = ${m2(A)} determinant = ${signed(D)}.`,
              `Dx (replace the x column with the constants) = ${signed(Dx)}; Dy = ${signed(Dy)}.`,
              `x = Dx/D = ${signed(x)}, y = Dy/D = ${signed(y)}.`,
            ],
            tip: "x = Dx ÷ D and y = Dy ÷ D. Replace the column of the unknown you want with the constants.",
          };
        },
      ],
    },
  ],
};

// ---------- Logarithms ----------

export const SS3_LOGARITHMS: SyllabusChapter = {
  n: 3,
  title: "Logarithms",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Relation between indices and logarithms",
      makers: [...SS1_LOGARITHMS.sections[0].makers, ...SS1_LOGARITHMS.sections[1].makers],
    },
    {
      title: "Theory of logarithms",
      makers: [
        (rng) => {
          const b = rng.int(2, 9);
          const kind = rng.int(0, 2);
          const n = rng.int(2, 7);
          const q =
            kind === 0
              ? `log${"₀₁₂₃₄₅₆₇₈₉"[b]} 1`
              : kind === 1
                ? `log${"₀₁₂₃₄₅₆₇₈₉"[b]} ${b}`
                : `log${"₀₁₂₃₄₅₆₇₈₉"[b]} ${b}${"⁰¹²³⁴⁵⁶⁷⁸⁹"[n]}`;
          const a = kind === 0 ? 0 : kind === 1 ? 1 : n;
          return {
            prompt: `Evaluate ${q}.`,
            options: options(String(a), [String(b), String(a === 0 ? 1 : 0), String(b ** (a || 1))], (k) =>
              String(a + k + 1),
            ),
            steps: [
              kind === 0
                ? "Any base to the power 0 is 1, so log_b 1 = 0."
                : kind === 1
                  ? "b¹ = b, so log_b b = 1."
                  : `log_b bⁿ = n.`,
              `Answer: ${a}.`,
            ],
            tip: "log_b 1 = 0, log_b b = 1 and log_b bⁿ = n.",
          };
        },
      ],
    },
    {
      title: "Laws of logarithms",
      makers: [
        (rng) => {
          const [l2, l3] = [0.301, 0.4771];
          const p = rng.int(0, 4);
          const q = rng.int(0, 3);
          if (p + q < 2) return SS3_LOGARITHMS.sections[2].makers[0](rng);
          const n = 2 ** p * 3 ** q;
          const v = p * l2 + q * l3;
          return {
            prompt: `Given log 2 = 0.3010 and log 3 = 0.4771, find log ${n}.`,
            options: options(
              v.toFixed(4),
              [(l2 + l3).toFixed(4), (p * l2 * q * l3 || l2 * l3).toFixed(4), (v + 0.301).toFixed(4)],
              (k) => (v + 0.1 * k).toFixed(4),
            ),
            steps: [
              `${n} = ${[p ? `2${p > 1 ? "⁰¹²³⁴"[p] : ""}` : "", q ? `3${q > 1 ? "⁰¹²³"[q] : ""}` : ""].filter(Boolean).join(" × ")}.`,
              `log ${n} = ${p ? `${p} log 2` : ""}${p && q ? " + " : ""}${q ? `${q} log 3` : ""} = ${v.toFixed(4)}.`,
            ],
            tip: "log(ab) = log a + log b, log(a/b) = log a − log b, log aⁿ = n log a.",
          };
        },
        (rng) => {
          const b = rng.pick([2, 3, 5]);
          const [x, y] = [rng.int(1, 4), rng.int(1, 4)];
          let z = rng.int(1, 5);
          if (z === x || z === y) z = z === 5 ? 1 : z + 1;
          if (z === x || z === y) z = 5;
          const s = x + y - z;
          const sub = "₀₁₂₃₄₅"[b];
          return {
            prompt: `Simplify log${sub} ${b ** x} + log${sub} ${b ** y} − log${sub} ${b ** z}.`,
            options: options(signed(s), [signed(x + y + z), signed(b ** x + b ** y - b ** z), signed(x * y - z)], (k) =>
              signed(s + k),
            ),
            steps: [
              `Combine into one log: log${sub} (${b ** x} × ${b ** y} ÷ ${b ** z}) = log${sub} ${b}${s < 0 ? "⁻" : ""}${"⁰¹²³⁴⁵⁶⁷⁸⁹"[Math.abs(s)]}.`,
              `= ${signed(s)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Logarithmic equations",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 5]);
          const n = rng.int(1, 4);
          const c = rng.int(-5, 9);
          const x = b ** n - c;
          const sub = "₀₁₂₃₄₅"[b];
          return {
            prompt: `Solve log${sub}(x ${c >= 0 ? "+" : "−"} ${Math.abs(c)}) = ${n}.`,
            options: options(
              `x = ${signed(x)}`,
              [`x = ${signed(b * n - c)}`, `x = ${signed(b ** n + c)}`, `x = ${signed(n - c)}`],
              (k) => `x = ${signed(x + k)}`,
            ),
            steps: [
              `Change to index form: x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = ${b}${"⁰¹²³⁴"[n]} = ${b ** n}.`,
              `x = ${signed(x)}.`,
            ],
          };
        },
        (rng) => {
          const r = rng.int(2, 6);
          const k = rng.int(1, 5);
          // log x + log(x − k) = log(r(r − k)) → x = r (reject negative root)
          const N = r * (r - k);
          if (N <= 0) return SS3_LOGARITHMS.sections[3].makers[1](rng);
          return {
            prompt: `Solve log x + log(x − ${k}) = log ${N}.`,
            options: options(
              `x = ${r}`,
              [`x = ${r - k}`, `x = ${k - r}`, `x = ${r} or x = ${k - r}`],
              (j) => `x = ${r + j}`,
            ),
            steps: [
              `Combine: log x(x − ${k}) = log ${N}, so ${quad(1, -k, -N)} = 0.`,
              `(x − ${r})(x + ${r - k}) = 0 gives x = ${r} or x = ${k - r}.`,
              "The log of a negative number does not exist, so x = " + r + ".",
            ],
            tip: "Always check log equation roots: the number inside every log must be positive.",
          };
        },
      ],
    },
  ],
};

// ---------- Finance ----------

const naira = (x: number) => `₦${commas(Math.round(x))}`;

export const SS3_FINANCE: SyllabusChapter = {
  n: 4,
  title: "Arithmetic of finance",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Simple interest",
      makers: [
        (rng) => {
          const P = 1000 * rng.int(5, 200);
          const R = rng.pick([2, 2.5, 3, 4, 5, 6, 7.5, 8, 10, 12]);
          const T = rng.int(2, 8);
          const I = (P * R * T) / 100;
          const ask = rng.int(0, 2);
          if (ask === 0)
            return {
              prompt: `Find the simple interest on ${naira(P)} at ${R}% per annum for ${T} years.`,
              options: options(naira(I), [naira((P * R) / 100), naira(P + I), naira((P * R * T) / 10)], (k) =>
                naira(I + 1000 * k),
              ),
              steps: ["I = PRT/100.", `= ${commas(P)} × ${R} × ${T} ÷ 100 = ${naira(I)}.`],
            };
          if (ask === 1)
            return {
              prompt: `What principal will earn ${naira(I)} simple interest at ${R}% per annum in ${T} years?`,
              options: options(naira(P), [naira((I * R * T) / 100), naira(P + I), naira(I * 100)], (k) =>
                naira(P + 1000 * k),
              ),
              steps: ["P = 100I/(RT).", `= 100 × ${commas(I)} ÷ (${R} × ${T}) = ${naira(P)}.`],
            };
          return {
            prompt: `${naira(P)} earns ${naira(I)} simple interest in ${T} years. Find the rate per annum.`,
            options: options(
              `${R}%`,
              [`${num(R * T, 1)}%`, `${num(R / 2, 2)}%`, `${num(R + 1, 1)}%`],
              (k) => `${num(R + k + 1, 1)}%`,
            ),
            steps: ["R = 100I/(PT).", `= 100 × ${commas(I)} ÷ (${commas(P)} × ${T}) = ${R}%.`],
          };
        },
      ],
    },
    {
      title: "Compound interest",
      makers: [
        (rng) => {
          const P = 1000 * rng.int(10, 500);
          const r = rng.pick([5, 8, 10, 12, 15, 20]);
          const n = rng.int(2, 4);
          const A = P * (1 + r / 100) ** n;
          const askInterest = rng.next() < 0.5;
          const ans = askInterest ? A - P : A;
          return {
            prompt: `Find the compound ${askInterest ? "interest" : "amount"} on ${naira(P)} at ${r}% per annum for ${n} years (to the nearest naira).`,
            options: options(
              naira(ans),
              [
                naira(askInterest ? A : A - P),
                naira(askInterest ? (P * r * n) / 100 : P + (P * r * n) / 100),
                naira(P * (1 + (r * n) / 100) ** 2),
              ],
              (k) => naira(ans + 500 * k),
            ),
            steps: [
              `A = P(1 + r/100)ⁿ = ${commas(P)} × (${num(1 + r / 100)})${"⁰¹²³⁴"[n]} = ${naira(A)}.`,
              ...(askInterest ? [`Interest = A − P = ${naira(A - P)}.`] : []),
            ],
            tip: "Compound interest grows on the new amount each year; simple interest only on the first principal.",
          };
        },
      ],
    },
    {
      title: "Depreciation",
      makers: [
        (rng) => {
          const P = 50000 * rng.int(2, 40);
          const r = rng.pick([5, 10, 12, 15, 20, 25]);
          const n = rng.int(2, 4);
          const V = P * (1 - r / 100) ** n;
          return {
            prompt: `A car bought for ${naira(P)} depreciates by ${r}% each year (reducing balance). Find its value after ${n} years (to the nearest naira).`,
            options: options(
              naira(V),
              [naira(P * (1 - (r * n) / 100)), naira(P * (1 + r / 100) ** n), naira(P - V)],
              (k) => naira(V + 5000 * k),
            ),
            steps: [`V = P(1 − r/100)ⁿ = ${commas(P)} × (${num(1 - r / 100)})${"⁰¹²³⁴"[n]}.`, `= ${naira(V)}.`],
          };
        },
        (rng) => {
          const P = 100000 * rng.int(2, 30);
          const S = 10000 * rng.int(1, 10);
          const n = rng.int(3, 10);
          const d = (P - S) / n;
          return {
            prompt: `A machine costs ${naira(P)} and has a scrap value of ${naira(S)} after ${n} years. Find the yearly depreciation by the straight-line method.`,
            options: options(naira(d), [naira(P / n), naira((P + S) / n), naira(P - S)], (k) => naira(d + 1000 * k)),
            steps: [
              "Straight-line depreciation = (cost − scrap value) ÷ useful life.",
              `= (${commas(P)} − ${commas(S)}) ÷ ${n} = ${naira(d)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Annuity",
      makers: [
        (rng) => {
          const R = 5000 * rng.int(2, 40);
          const r = rng.pick([5, 6, 8, 10, 12]);
          const n = rng.int(3, 8);
          const i = r / 100;
          const A = (R * ((1 + i) ** n - 1)) / i;
          return {
            prompt: `A woman saves ${naira(R)} at the end of each year for ${n} years at ${r}% compound interest. Find the amount of the annuity (to the nearest naira).`,
            options: options(naira(A), [naira(R * n), naira(R * (1 + i) ** n), naira(R * n * (1 + i))], (k) =>
              naira(A + 2000 * k),
            ),
            steps: [
              "Amount of an annuity: A = R[(1 + i)ⁿ − 1] ÷ i.",
              `= ${commas(R)} × [(${num(1 + i)})${"⁰¹²³⁴⁵⁶⁷⁸"[n]} − 1] ÷ ${num(i)} = ${naira(A)}.`,
            ],
            tip: "An annuity is a fixed payment made every period; each payment earns compound interest for the years left.",
          };
        },
      ],
    },
    {
      title: "Amortisation",
      makers: [
        (rng) => {
          const P = 100000 * rng.int(2, 50);
          const r = rng.pick([5, 8, 10, 12, 15]);
          const n = rng.int(2, 6);
          const i = r / 100;
          const R = (P * i) / (1 - (1 + i) ** -n);
          return {
            prompt: `A loan of ${naira(P)} at ${r}% per annum is to be repaid in ${n} equal yearly instalments. Find each instalment (to the nearest naira).`,
            options: options(naira(R), [naira(P / n), naira((P * (1 + i * n)) / n), naira(P * i)], (k) =>
              naira(R + 2000 * k),
            ),
            steps: [
              "Amortisation instalment: R = Pi ÷ [1 − (1 + i)⁻ⁿ].",
              `= ${commas(P)} × ${num(i)} ÷ [1 − (${num(1 + i)})⁻${"⁰¹²³⁴⁵⁶"[n]}] = ${naira(R)}.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Linear and quadratic equations ----------

export const SS3_EQUATIONS: SyllabusChapter = {
  n: 5,
  title: "Linear and quadratic equations",
  term: 1,
  world: "football",
  sections: [
    {
      title: "Linear equations (revision)",
      makers: [
        (rng) => {
          const x = rng.int(-6, 9);
          const a = rng.int(2, 6);
          const b = nonZero(rng, -5, 6);
          let c = rng.int(1, 5);
          if (c === a) c += 1;
          const d = nonZero(rng, -5, 6);
          const e = a * (x + b) - c * (x - d);
          return {
            prompt:
              `Solve ${a}(x ${b > 0 ? "+" : "−"} ${Math.abs(b)}) = ${c === 1 ? "" : c}(x ${d > 0 ? "−" : "+"} ${Math.abs(d)})${term(e)}.`.replace(
                "= (",
                "= (",
              ),
            options: options(
              `x = ${signed(x)}`,
              [`x = ${signed(-x)}`, `x = ${signed(x + 1)}`, `x = ${num((e - a * b) / (a - c), 2)}`].map((s) =>
                s.replace("-", "−"),
              ),
              (k) => `x = ${signed(x + k + 1)}`,
            ),
            steps: [
              `Expand: ${a}x ${a * b >= 0 ? "+" : "−"} ${Math.abs(a * b)} = ${c}x ${-c * d >= 0 ? "+" : "−"} ${Math.abs(c * d)}${term(e)}.`,
              `Collect terms: ${a - c}x = ${signed(-c * d + e - a * b)}.`,
              `x = ${signed(x)}.`,
            ],
          };
        },
        (rng) => {
          const x = rng.int(1, 12) * 6;
          const p = rng.pick([2, 3]);
          const q = rng.pick([3, 6]);
          const r = x / p - x / q;
          if (r === 0) return SS3_EQUATIONS.sections[0].makers[1](rng);
          return {
            prompt: `Solve x/${p} − x/${q} = ${num(r)}.`,
            options: options(
              `x = ${x}`,
              [`x = ${num(r * (q - p))}`, `x = ${num(r * p * q)}`, `x = ${x / 2}`],
              (k) => `x = ${x + 6 * k}`,
            ),
            steps: [
              `Multiply through by ${(p * q) / gcd(p, q)} (the L.C.M.) to clear fractions.`,
              `${q / gcd(p, q)}x − ${p / gcd(p, q)}x = ${num((r * p * q) / gcd(p, q))}, so x = ${x}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Word problems leading to linear equations",
      makers: [
        (rng) => {
          const son = rng.int(5, 15);
          const k = rng.int(3, 5);
          const y = rng.int(2, 8);
          const dad = k * son;
          return {
            prompt: `A father is ${k} times as old as his son. In ${y} years the sum of their ages will be ${dad + son + 2 * y}. How old is the son now?`,
            options: options(
              `${son} years`,
              [`${son + y} years`, `${dad} years`, `${num((dad + son + 2 * y) / k, 1)} years`],
              (j) => `${son + j} years`,
            ),
            steps: [
              `Let the son be x; the father is ${k}x.`,
              `(x + ${y}) + (${k}x + ${y}) = ${dad + son + 2 * y}, so ${k + 1}x = ${dad + son}.`,
              `x = ${son}.`,
            ],
          };
        },
        (rng) => {
          const n = rng.int(5, 40);
          const c = rng.pick([3, 4, 5]);
          const s = n * c + (c * (c - 1)) / 2;
          return {
            prompt: `The sum of ${c} consecutive whole numbers is ${s}. Find the smallest.`,
            options: options(String(n), [String(n + 1), String(Math.round(s / c)), String(n - 1)], (k) =>
              String(n + k + 1),
            ),
            steps: [
              `Let the numbers be x, x + 1, …, x + ${c - 1}.`,
              `${c}x + ${(c * (c - 1)) / 2} = ${s}, so x = ${n}.`,
            ],
          };
        },
      ],
    },
    { title: "Simultaneous linear equations", makers: SS2_SIMULTANEOUS.sections[0].makers },
    {
      title: "Quadratic equations",
      makers: [...SS1_QUADRATICS.sections[4].makers, ...SS2_QUADRATICS.sections[4].makers],
    },
    { title: "Simultaneous equations: one linear and one quadratic", makers: SS2_SIMULTANEOUS.sections[1].makers },
    {
      title: "Word problems leading to simultaneous and quadratic equations",
      makers: [...SS2_SIMULTANEOUS.sections[3].makers, ...SS2_QUADRATICS.sections[6].makers],
    },
  ],
};

// ---------- Graphs of trig ratios ----------

const UNIT: Record<number, [string, string]> = {
  0: ["1", "0"],
  30: ["√3/2", "1/2"],
  45: ["1/√2", "1/√2"],
  60: ["1/2", "√3/2"],
  90: ["0", "1"],
  120: ["−1/2", "√3/2"],
  135: ["−1/√2", "1/√2"],
  150: ["−√3/2", "1/2"],
  180: ["−1", "0"],
  210: ["−√3/2", "−1/2"],
  225: ["−1/√2", "−1/√2"],
  240: ["−1/2", "−√3/2"],
  270: ["0", "−1"],
  300: ["1/2", "−√3/2"],
  315: ["1/√2", "−1/√2"],
  330: ["√3/2", "−1/2"],
};

export const SS3_TRIG_GRAPHS: SyllabusChapter = {
  n: 6,
  title: "Graphs of trigonometrical ratios",
  term: 1,
  world: "workshop",
  sections: [
    { title: "Trigonometrical ratios of any angle", makers: SS1_TRIG_GRAPHS.sections[1].makers },
    {
      title: "The sine graph and the unit circle",
      makers: [
        (rng) => {
          const t = rng.pick(
            Object.keys(UNIT)
              .map(Number)
              .filter((x) => x % 90 !== 0),
          );
          const [c, s] = UNIT[t];
          const flip = (v: string) => (v.startsWith("−") ? v.slice(1) : `−${v}`);
          return {
            prompt: `A point moves round the unit circle. What are its coordinates when the radius makes ${t}° with the positive x-axis?`,
            figure: unitAngleFigure(t, `${t}°`),
            options: options(
              `(${c}, ${s})`,
              [`(${s}, ${c})`, `(${flip(c)}, ${s})`, `(${c}, ${flip(s)})`],
              () => `(${flip(c)}, ${flip(s)})`,
            ),
            steps: [
              "On the unit circle the point at angle θ is (cos θ, sin θ).",
              `cos ${t}° = ${c} and sin ${t}° = ${s}.`,
            ],
            tip: "The y-coordinate on the unit circle IS sin θ: tracing it as θ turns draws the sine graph.",
          };
        },
        ...SS1_TRIG_GRAPHS.sections[3].makers,
      ],
    },
    {
      title: "The cosine graph",
      makers: [
        (rng) => {
          const a = rng.int(1, 5);
          return {
            prompt: `For y = ${a === 1 ? "" : a}cos x, 0° ≤ x ≤ 360°, at which values of x is y greatest and least?`,
            figure: trigGraphFigure("cos", a, 0, { label: `y = ${a === 1 ? "" : a}cos x` }),
            options: [
              "Greatest at 0° and 360°, least at 180°",
              "Greatest at 90°, least at 270°",
              "Greatest at 180°, least at 0°",
              "Greatest at 270°, least at 90°",
            ],
            steps: [`cos x = 1 at 0° and 360°, so y = ${a} there.`, `cos x = −1 at 180°, so y = −${a} there.`],
          };
        },
        ...SS1_TRIG_GRAPHS.sections[4].makers,
      ],
    },
    {
      title: "The tangent graph",
      makers: [
        () => ({
          prompt: "For 0° ≤ x ≤ 360°, at which values is y = tan x not defined (where the graph has asymptotes)?",
          figure: tanGraphFigure(),
          options: ["90° and 270°", "0°, 180° and 360°", "45° and 225°", "180° only"],
          steps: [
            "tan x = sin x ÷ cos x.",
            "cos x = 0 at 90° and 270°, so tan x is undefined there and the curve shoots to ±∞.",
          ],
          tip: "The tangent graph repeats every 180°, not 360°.",
        }),
        (rng) => {
          const x = rng.pick([20, 35, 50, 70, 110, 140, 160, 200, 230, 250, 300, 320, 340]);
          const v = Math.tan((x * Math.PI) / 180);
          const t = (n: number) => n.toFixed(2).replace(/^-/, "−");
          return {
            prompt: `Complete the table for y = tan x: find y when x = ${x}°, to 2 d.p.`,
            figure: tanGraphFigure({ mark: x }),
            options: options(t(v), [t(-v), t(1 / v), t(Math.sin((x * Math.PI) / 180))], (k) => t(v + k / 2)),
            steps: [
              `tan ${x}° = ${t(v)} (reference angle ${[x, 180 - x, x - 180, 360 - x].find((r) => r >= 0 && r < 90)}°, sign by CAST).`,
            ],
          };
        },
      ],
    },
    {
      title: "Solving equations from trigonometrical graphs",
      makers: [
        ...SS1_TRIG_GRAPHS.sections[2].makers,
        () => ({
          prompt: "Where do the graphs of y = sin x and y = cos x cross, for 0° ≤ x ≤ 360°?",
          figure: sinCosFigure(),
          options: ["x = 45° and x = 225°", "x = 45° and x = 135°", "x = 90° and x = 270°", "x = 135° and x = 315°"],
          steps: ["sin x = cos x means tan x = 1.", "tan x = 1 at 45° and 45° + 180° = 225°."],
        }),
      ],
    },
  ],
};

// ---------- Solids ----------

export const SS3_SOLIDS: SyllabusChapter = {
  n: 7,
  title: "Surface areas and volumes of solid shapes",
  term: 1,
  world: "workshop",
  sections: [
    {
      title: "Surface areas and volumes of solid shapes (revision)",
      makers: [0, 1, 2, 3, 5, 6].flatMap((i) => SS1_SOLIDS.sections[i].makers),
    },
    {
      title: "Surface areas and volumes of spheres and hemispheres",
      makers: [
        ...SS1_SOLIDS.sections[4].makers,
        (rng) => {
          const r = rng.pick([3.5, 7, 10.5, 14, 21]);
          const vol = rng.next() < 0.5;
          const v = vol ? (2 / 3) * (22 / 7) * r ** 3 : 3 * (22 / 7) * r * r;
          return {
            prompt: `Find the ${vol ? "volume" : "total surface area"} of a solid hemisphere of radius ${r} cm. (Take π = 22/7)`,
            options: options(
              `${num(v, 2)} ${vol ? "cm³" : "cm²"}`,
              vol
                ? [
                    `${num((4 / 3) * (22 / 7) * r ** 3, 2)} cm³`,
                    `${num((1 / 3) * (22 / 7) * r ** 3, 2)} cm³`,
                    `${num(2 * (22 / 7) * r * r, 2)} cm³`,
                  ]
                : [
                    `${num(2 * (22 / 7) * r * r, 2)} cm²`,
                    `${num(4 * (22 / 7) * r * r, 2)} cm²`,
                    `${num((22 / 7) * r * r, 2)} cm²`,
                  ],
              (k) => `${num(v + 11 * k, 2)} ${vol ? "cm³" : "cm²"}`,
            ),
            steps: vol
              ? ["Volume of a hemisphere = ⅔πr³.", `= ⅔ × 22/7 × ${r}³ = ${num(v, 2)} cm³.`]
              : [
                  "Curved surface = 2πr² and the flat circle = πr², so total = 3πr².",
                  `= 3 × 22/7 × ${r}² = ${num(v, 2)} cm².`,
                ],
            tip: "A SOLID hemisphere has a flat face too: total surface = 3πr², not 2πr².",
          };
        },
      ],
    },
  ],
};
