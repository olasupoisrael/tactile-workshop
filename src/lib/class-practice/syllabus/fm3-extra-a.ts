// src/lib/class-practice/syllabus/fm3-extra-a.ts
// More kinds of question for SSS 3 Further Mathematics Chapters 1–5
// (inequalities, matrices, determinants, linear transformations, partial
// fractions), so every section has at least three. SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { frac, lin, nonZero, options, quad, signed } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };

const rows = (a: number, b: number, c: number, d: number) => `rows (${signed(a)}, ${signed(b)}) and (${signed(c)}, ${signed(d)})`;
const pt = (x: number, y: number) => `(${signed(x)}, ${signed(y)})`;
/** (x − r) with clean signs. */
const fac = (r: number) => (r === 0 ? "x" : r > 0 ? `(x − ${r})` : `(x + ${-r})`);

// ---------- Chapter 1: Inequalities ----------

const ch1: ExtraMakers = {
  "1|Quadratic inequality": [
    (rng) => {
      const r = rng.int(2, 9);
      const kind = rng.pick(["<", ">"] as const);
      const ans = kind === "<" ? `−${r} < x < ${r}` : `x < −${r} or x > ${r}`;
      const other = kind === "<" ? `x < −${r} or x > ${r}` : `−${r} < x < ${r}`;
      return {
        prompt: `Solve x² ${kind} ${r * r}.`,
        options: options(ans, [other, `x ${kind} ${r}`, `x ${kind} ±${r}`], (k) => `−${r + k} < x < ${r + k}`),
        steps: [`x² − ${r * r} ${kind} 0, so (x − ${r})(x + ${r}) ${kind} 0.`, `The roots are ±${r}; the product is ${kind === "<" ? "negative between" : "positive outside"} them: ${ans}.`],
      };
    },
  ],
  "1|Inequalities in two variables": [
    (rng) => {
      const m = nonZero(rng, -3, 3);
      const c = rng.int(-4, 4);
      const x = rng.int(-3, 3);
      const yLine = m * x + c;
      const good = yLine + rng.int(1, 4);
      const bad = [yLine - 1, yLine - rng.int(2, 4), yLine];
      return {
        prompt: `Which point lies in the region y > ${lin(m, c)}?`,
        options: options(pt(x, good), bad.map((y) => pt(x, y)), (k) => pt(x, yLine - 4 - k)),
        steps: [`At x = ${signed(x)} the line gives y = ${signed(yLine)}.`, `The region is above the line, so y must be more than ${signed(yLine)}: ${pt(x, good)}.`],
      };
    },
  ],
  "1|Other inequalities in two variables": [
    (rng) => {
      const r = rng.int(2, 6);
      const inside = [pt(0, 0), pt(1, 1), pt(r - 1, 0), pt(0, 1 - r)];
      const p = rng.pick(inside);
      return {
        prompt: `Which point lies inside the region x² + y² < ${r * r}?`,
        options: options(p, [pt(r, r), pt(r, 0), pt(0, -r)], (k) => pt(r + k, 1)),
        steps: [`x² + y² < ${r * r} is the inside of the circle centre (0, 0), radius ${r}.`, `For ${p}, x² + y² is less than ${r * r}; points on or outside the circle fail.`],
      };
    },
  ],
  "1|Absolute value inequalities": [
    (rng) => {
      const a = rng.int(-5, 5);
      const b = rng.int(2, 7);
      const ans = `${signed(a - b)} ≤ x ≤ ${signed(a + b)}`;
      return {
        prompt: `Solve |x ${a < 0 ? "+" : "−"} ${Math.abs(a)}| ≤ ${b}.`,
        options: options(ans, [`x ≤ ${signed(a - b)} or x ≥ ${signed(a + b)}`, `${signed(-a - b)} ≤ x ≤ ${signed(-a + b)}`, `x ≤ ${signed(a + b)}`], (k) => `${signed(a - b - k)} ≤ x ≤ ${signed(a + b + k)}`),
        steps: [`−${b} ≤ x ${a < 0 ? "+" : "−"} ${Math.abs(a)} ≤ ${b}.`, `${a < 0 ? "Subtract" : "Add"} ${Math.abs(a)} throughout: ${ans}.`],
      };
    },
  ],
};

// ---------- Chapter 2: Matrices ----------

const ch2: ExtraMakers = {
  "2|Basic concepts": [
    (rng) => {
      const m = rng.int(2, 5);
      const n = rng.int(2, 5);
      return {
        prompt: `How many entries does a ${m} × ${n} matrix have?`,
        options: options(String(m * n), [String(m + n), String(2 * (m + n)), String(m * n + 1)], (k) => String(m * n + k + 1)),
        steps: [`${m} rows × ${n} columns = ${m * n} entries.`],
      };
    },
    fact([
      { q: "A matrix with only one row is called a:", a: "row matrix", w: ["column matrix", "square matrix", "unit matrix"] },
      { q: "A matrix with the same number of rows and columns is a:", a: "square matrix", w: ["row matrix", "diagonal set", "zero vector"] },
      { q: "Two matrices are equal when they:", a: "have the same order and equal corresponding entries", w: ["have the same number of entries", "have the same determinant", "have the same first row"] },
      { q: "A 3 × 1 matrix is also called a:", a: "column matrix", w: ["row matrix", "square matrix", "scalar"] },
    ]),
  ],
  "2|Addition and subtraction of matrices": [
    (rng) => {
      const [a, b, c, d] = [rng.int(-5, 9), rng.int(-5, 9), rng.int(-5, 9), rng.int(-5, 9)];
      const k = rng.int(2, 4);
      return {
        prompt: `A has ${rows(a, b, c, d)}. Find ${k}A.`,
        options: options(rows(k * a, k * b, k * c, k * d), [rows(k * a, b, c, d), rows(a + k, b + k, c + k, d + k), rows(k * a, k * b, c, d)], (j) => rows(k * a + j, k * b, k * c, k * d)),
        steps: [`Multiply every entry by ${k}.`, `${k}A has ${rows(k * a, k * b, k * c, k * d)}.`],
      };
    },
    (rng) => {
      const [a, b, c, d] = [rng.int(-4, 9), rng.int(-4, 9), rng.int(-4, 9), rng.int(-4, 9)];
      const [p, q, r, s] = [rng.int(-4, 9), rng.int(-4, 9), rng.int(-4, 9), rng.int(-4, 9)];
      return {
        prompt: `A + X = B, where A has ${rows(a, b, c, d)} and B has ${rows(p, q, r, s)}. Find X.`,
        options: options(rows(p - a, q - b, r - c, s - d), [rows(a - p, b - q, c - r, d - s), rows(p + a, q + b, r + c, s + d), rows(p - a, q - b, c - r, d - s)], (k) => rows(p - a + k, q - b, r - c, s - d)),
        steps: ["X = B − A.", `Subtract entry by entry: X has ${rows(p - a, q - b, r - c, s - d)}.`],
      };
    },
  ],
  "2|Multiplication of matrices": [
    (rng) => {
      const [a, b, c, d] = [rng.int(-3, 5), rng.int(-3, 5), rng.int(-3, 5), rng.int(-3, 5)];
      const x = rng.int(-4, 4);
      const y = rng.int(-4, 4);
      const col = (u: number, v: number) => `column (${signed(u)}, ${signed(v)})`;
      return {
        prompt: `A has ${rows(a, b, c, d)}. Find A times the ${col(x, y)}.`,
        options: options(col(a * x + b * y, c * x + d * y), [col(a * x + c * y, b * x + d * y), col(a * x, d * y), col(a + x, d + y)], (k) => col(a * x + b * y + k, c * x + d * y)),
        steps: [`Top: ${signed(a)} × ${signed(x)} + ${signed(b)} × ${signed(y)} = ${signed(a * x + b * y)}.`, `Bottom: ${signed(c)} × ${signed(x)} + ${signed(d)} × ${signed(y)} = ${signed(c * x + d * y)}.`],
      };
    },
  ],
  "2|Transposition and special matrices": [
    (rng) => {
      const [a, b, c, d] = [rng.int(-5, 9), rng.int(-5, 9), rng.int(-5, 9), rng.int(-5, 9)];
      const B = b === c ? b + 1 : b;
      return {
        prompt: `A has ${rows(a, B, c, d)}. Find the transpose Aᵀ.`,
        options: options(rows(a, c, B, d), [rows(d, B, c, a), rows(a, B, c, d), rows(d, c, B, a)], (k) => rows(a + k, c, B, d)),
        steps: ["Rows become columns.", `Aᵀ has ${rows(a, c, B, d)}.`],
      };
    },
  ],
};

// ---------- Chapter 3: Determinants ----------

/** An invertible integer 2 × 2 matrix with determinant ±1, ±2 or similar small value. */
function niceMatrix(rng: Rng) {
  for (;;) {
    const [a, b, c, d] = [rng.int(-4, 6), rng.int(-4, 6), rng.int(-4, 6), rng.int(-4, 6)];
    const det = a * d - b * c;
    if (det !== 0 && Math.abs(det) <= 12 && a !== 0 && b !== 0 && d !== 0) return { a, b, c, d, det };
  }
}

const ch3: ExtraMakers = {
  "3|Determinants of order two": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 6);
      const d = rng.int(1, 6);
      const x = rng.int(-4, 6);
      const det = a * d - b * x;
      return {
        prompt: `The determinant of the matrix with rows (${a}, ${b}) and (x, ${d}) is ${signed(det)}. Find x.`,
        options: options(signed(x), [signed(-x), signed(x + 1), signed(x + 2)], (j) => signed(x - j - 1)),
        steps: [`${a} × ${d} − ${b}x = ${signed(det)}.`, `${b}x = ${a * d} − ${bracketS(det)} = ${a * d - det}, so x = ${signed(x)}.`],
      };
    },
  ],
  "3|Third order determinants": [
    (rng) => {
      const a = rng.int(1, 5);
      const b = rng.int(1, 5);
      const c = rng.int(1, 5);
      const p = rng.int(-4, 6);
      const q = rng.int(-4, 6);
      const r = rng.int(-4, 6);
      return {
        prompt: `Find the determinant of the matrix with rows (${a}, ${p}, ${q}), (0, ${b}, ${r}) and (0, 0, ${c}).`,
        options: options(String(a * b * c), [String(a + b + c), String(a * b * c + p * q * r), String(a * b * c - p * r)], (k) => String(a * b * c + k)),
        steps: ["Below the leading diagonal every entry is 0 (upper triangular).", `Determinant = product of the diagonal = ${a} × ${b} × ${c} = ${a * b * c}.`],
      };
    },
  ],
  "3|Simultaneous equations": [
    (rng) => {
      const { a, b, c, d, det } = niceMatrix(rng);
      const x = rng.int(-4, 5);
      const y = rng.int(-4, 5);
      const e = a * x + b * y;
      const f = c * x + d * y;
      return {
        prompt: `For ${lin2(a, b)} = ${signed(e)} and ${lin2(c, d)} = ${signed(f)}, find the determinant Δ of the coefficient matrix.`,
        options: options(signed(det), [signed(a * d + b * c), signed(b * c - a * d), signed(a * b - c * d)], (k) => signed(det + k)),
        steps: [`Coefficient matrix has ${rows(a, b, c, d)}.`, `Δ = ${signed(a)} × ${signed(d)} − ${signed(b)} × ${signed(c)} = ${signed(det)}.`],
      };
    },
    (rng) => {
      const { a, b, c, d, det } = niceMatrix(rng);
      const x = rng.int(-4, 5);
      const y = rng.int(-4, 5);
      const e = a * x + b * y;
      const f = c * x + d * y;
      const dx = e * d - b * f;
      return {
        prompt: `Use Cramer's rule to find x: ${lin2(a, b)} = ${signed(e)}, ${lin2(c, d)} = ${signed(f)}.`,
        options: options(signed(x), [signed(y), signed(-x), signed(dx)], (k) => signed(x + k)),
        steps: [`Δ = ${signed(det)}. Δx (replace the x column with the constants) = ${signed(e)} × ${signed(d)} − ${signed(b)} × ${signed(f)} = ${signed(dx)}.`, `x = Δx ÷ Δ = ${signed(dx)} ÷ ${signed(det)} = ${signed(x)}.`],
      };
    },
  ],
  "3|The adjoint matrix": [
    (rng) => {
      const { a, b, c, d } = niceMatrix(rng);
      return {
        prompt: `A has ${rows(a, b, c, d)}. Find the matrix of cofactors of A.`,
        options: options(rows(d, -c, -b, a), [rows(d, -b, -c, a), rows(a, -b, -c, d), rows(-d, c, b, -a)], (k) => rows(d + k, -c, -b, a)),
        steps: ["Cofactor of each entry = ± the entry left when its row and column are covered.", `Signs + − / − +: cofactors have ${rows(d, -c, -b, a)}. (Its transpose is the adjoint.)`],
      };
    },
  ],
  "3|The inverse of a square matrix": [
    (rng) => {
      const { a, b, c, d, det } = niceMatrix(rng);
      return {
        prompt: `A has ${rows(a, b, c, d)}. Find the determinant of A⁻¹.`,
        options: options(frac(1, det), [signed(det), frac(-1, det), signed(det * det)], (k) => frac(k + 1, det)),
        steps: [`|A| = ${signed(det)}.`, `|A⁻¹| = 1 ÷ |A| = ${frac(1, det)}.`],
      };
    },
    fact([
      { q: "A square matrix has an inverse only when its determinant is:", a: "not zero", w: ["zero", "positive", "equal to 1"] },
      { q: "A matrix whose determinant is zero is called:", a: "singular", w: ["non-singular", "identity", "symmetric"] },
      { q: "If A⁻¹ is the inverse of A, then AA⁻¹ equals:", a: "the identity matrix I", w: ["the zero matrix", "A²", "|A|"] },
      { q: "(AB)⁻¹ is equal to:", a: "B⁻¹A⁻¹", w: ["A⁻¹B⁻¹", "AB", "BA"] },
    ]),
  ],
  "3|Matrix method for solving simultaneous linear equations": [
    (rng) => {
      const { a, b, c, d, det } = niceMatrix(rng);
      return {
        prompt: `To solve ${lin2(a, b)} = p, ${lin2(c, d)} = q by the matrix method, which matrix multiplies the column (p, q)?`,
        options: options(`${frac(1, det)} × ${rowsBare(d, -b, -c, a)}`, [`${frac(1, det)} × ${rowsBare(a, b, c, d)}`, `${frac(1, det)} × ${rowsBare(-d, b, c, -a)}`, `${signed(det)} × ${rowsBare(d, -b, -c, a)}`], (k) => `${frac(1, det)} × ${rowsBare(d + k, -b, -c, a)}`),
        steps: [`The column (x, y) = A⁻¹ (p, q), with Δ = ${signed(det)}.`, `A⁻¹ = (1/Δ) × adj A: swap ${signed(a)} and ${signed(d)}, change the signs of ${signed(b)} and ${signed(c)}.`],
      };
    },
    (rng) => {
      const { a, b, c, d } = niceMatrix(rng);
      const x = rng.int(-4, 5);
      const y = rng.int(-4, 5);
      const e = a * x + b * y;
      const f = c * x + d * y;
      return {
        prompt: `Solve by the matrix method: ${lin2(a, b)} = ${signed(e)}, ${lin2(c, d)} = ${signed(f)}.`,
        options: options(`x = ${signed(x)}, y = ${signed(y)}`, [`x = ${signed(y)}, y = ${signed(x)}`, `x = ${signed(-x)}, y = ${signed(-y)}`, `x = ${signed(x + 1)}, y = ${signed(y - 1)}`], (k) => `x = ${signed(x + k)}, y = ${signed(y)}`),
        steps: [`Write A(x, y) = (${signed(e)}, ${signed(f)}) with A having ${rows(a, b, c, d)}.`, `Multiply by A⁻¹: x = ${signed(x)}, y = ${signed(y)}. Check in both equations.`],
      };
    },
  ],
};

function bracketS(n: number) {
  return n < 0 ? `(${signed(n)})` : String(n);
}
function lin2(a: number, b: number) {
  const first = a === 1 ? "x" : a === -1 ? "−x" : `${signed(a)}x`;
  if (b === 0) return first;
  const sign = b < 0 ? " − " : " + ";
  const mag = Math.abs(b) === 1 ? "y" : `${Math.abs(b)}y`;
  return a === 0 ? (b < 0 ? `−${mag}` : mag) : `${first}${sign}${mag}`;
}
function rowsBare(a: number, b: number, c: number, d: number) {
  return `[(${signed(a)}, ${signed(b)}), (${signed(c)}, ${signed(d)})]`;
}

// ---------- Chapter 4: Linear transformations ----------

const ch4: ExtraMakers = {
  "4|Transformations": [
    fact([
      { q: "A transformation that keeps the origin fixed and maps straight lines to straight lines can be written as a:", a: "2 × 2 matrix", w: ["single number", "3 × 1 matrix", "vector sum only"] },
      { q: "The image of the origin under any linear transformation is:", a: "the origin", w: ["(1, 1)", "(1, 0)", "(0, 1)"] },
      { q: "The columns of a transformation matrix are the images of:", a: "(1, 0) and (0, 1)", w: ["(1, 1) and (0, 0)", "(0, 0) and (1, 1)", "(2, 0) and (0, 2)"] },
    ]),
  ],
  "4|Rotation": [
    (rng) => {
      const x = nonZero(rng, -6, 6);
      const y = nonZero(rng, -6, 6);
      const c = rng.pick([
        { name: "90° anticlockwise", img: [-y, x] },
        { name: "180°", img: [-x, -y] },
        { name: "90° clockwise", img: [y, -x] },
      ]);
      return {
        prompt: `Find the image of ${pt(x, y)} under a rotation of ${c.name} about the origin.`,
        options: options(pt(c.img[0], c.img[1]), [pt(-y, x), pt(y, -x), pt(-x, -y), pt(y, x)], (k) => pt(c.img[0] + k, c.img[1])),
        steps: [c.name === "180°" ? "(x, y) → (−x, −y)." : c.name === "90° clockwise" ? "(x, y) → (y, −x)." : "(x, y) → (−y, x).", `Image = ${pt(c.img[0], c.img[1])}.`],
      };
    },
    fact([
      { q: "The matrix of a rotation of 90° anticlockwise about the origin has rows:", a: "(0, −1) and (1, 0)", w: ["(0, 1) and (−1, 0)", "(1, 0) and (0, −1)", "(−1, 0) and (0, −1)"] },
      { q: "The matrix of a rotation of 180° about the origin has rows:", a: "(−1, 0) and (0, −1)", w: ["(0, −1) and (1, 0)", "(1, 0) and (0, 1)", "(−1, 0) and (0, 1)"] },
      { q: "The determinant of any rotation matrix is:", a: "1", w: ["0", "−1", "2"], why: "cos²θ + sin²θ = 1, and a rotation keeps area." },
      { q: "A rotation through θ anticlockwise has matrix with rows:", a: "(cos θ, −sin θ) and (sin θ, cos θ)", w: ["(cos θ, sin θ) and (sin θ, cos θ)", "(sin θ, cos θ) and (cos θ, −sin θ)", "(cos θ, sin θ) and (−sin θ, −cos θ)"] },
    ]),
  ],
  "4|Reflection": [
    (rng) => {
      const x = nonZero(rng, -6, 6);
      let y = nonZero(rng, -6, 6);
      if (Math.abs(y) === Math.abs(x)) y = y > 0 ? y + 1 : y - 1;
      const c = rng.pick([
        { line: "the x-axis", img: [x, -y], rule: "(x, y) → (x, −y)" },
        { line: "the y-axis", img: [-x, y], rule: "(x, y) → (−x, y)" },
        { line: "the line y = x", img: [y, x], rule: "(x, y) → (y, x)" },
        { line: "the line y = −x", img: [-y, -x], rule: "(x, y) → (−y, −x)" },
      ]);
      return {
        prompt: `Find the image of ${pt(x, y)} after a reflection in ${c.line}.`,
        options: options(pt(c.img[0], c.img[1]), [pt(x, -y), pt(-x, y), pt(y, x), pt(-y, -x)], (k) => pt(c.img[0] + k, c.img[1])),
        steps: [`${c.rule}.`, `Image = ${pt(c.img[0], c.img[1])}.`],
      };
    },
    fact([
      { q: "The matrix of a reflection in the x-axis has rows:", a: "(1, 0) and (0, −1)", w: ["(−1, 0) and (0, 1)", "(0, 1) and (1, 0)", "(0, −1) and (−1, 0)"] },
      { q: "The matrix of a reflection in the line y = x has rows:", a: "(0, 1) and (1, 0)", w: ["(1, 0) and (0, −1)", "(0, −1) and (1, 0)", "(1, 1) and (0, 0)"] },
      { q: "The determinant of a reflection matrix is:", a: "−1", w: ["1", "0", "2"], why: "Area is kept but the shape is flipped over." },
      { q: "Reflecting twice in the same line gives:", a: "the identity (no change)", w: ["a rotation of 90°", "an enlargement", "a shear"] },
    ]),
  ],
  "4|Enlargement": [
    (rng) => {
      const k = rng.pick([2, 3, -2, 4]);
      const area = rng.int(2, 12);
      return {
        prompt: `A shape of area ${area} cm² is enlarged by scale factor ${signed(k)} about the origin. Find the area of the image.`,
        options: options(`${area * k * k} cm²`, [`${area * Math.abs(k)} cm²`, `${area * k} cm²`, `${area + k * k} cm²`], (j) => `${area * k * k + j} cm²`),
        steps: [`Area scale factor = k² = ${k * k}.`, `${area} × ${k * k} = ${area * k * k} cm².`],
      };
    },
    (rng) => {
      const k = rng.int(2, 4);
      const x = rng.int(-5, 5);
      const y = rng.int(-5, 5);
      return {
        prompt: `Write the matrix of an enlargement, centre the origin, scale factor ${k}, and find the image of ${pt(x, y)}.`,
        options: options(`rows (${k}, 0) and (0, ${k}); ${pt(k * x, k * y)}`, [`rows (${k}, ${k}) and (${k}, ${k}); ${pt(2 * k * x, 2 * k * y)}`, `rows (0, ${k}) and (${k}, 0); ${pt(k * y, k * x)}`, `rows (${k}, 0) and (0, ${k}); ${pt(x + k, y + k)}`], (j) => `rows (${k}, 0) and (0, ${k}); ${pt(k * x + j, k * y)}`),
        steps: [`Enlargement matrix = ${k}I, rows (${k}, 0) and (0, ${k}).`, `Image = ${k} × ${pt(x, y)} = ${pt(k * x, k * y)}.`],
      };
    },
  ],
  "4|Stretch": [
    (rng) => {
      const k = rng.int(2, 5);
      const x = nonZero(rng, -5, 5);
      const y = nonZero(rng, -5, 5);
      const axis = rng.pick(["x", "y"] as const);
      const img = axis === "x" ? [k * x, y] : [x, k * y];
      return {
        prompt: `A one-way stretch parallel to the ${axis}-axis, factor ${k}, maps ${pt(x, y)} to:`,
        options: options(pt(img[0], img[1]), [pt(k * x, k * y), axis === "x" ? pt(x, k * y) : pt(k * x, y), pt(x + k, y)], (j) => pt(img[0] + j, img[1])),
        steps: [`Only the ${axis}-coordinate is multiplied by ${k}.`, `Image = ${pt(img[0], img[1])}.`],
      };
    },
    (rng) => {
      const k = rng.int(2, 6);
      const area = rng.int(3, 15);
      return {
        prompt: `A triangle of area ${area} square units is stretched parallel to the y-axis with factor ${k}. Find the new area.`,
        options: options(String(area * k), [String(area * k * k), String(area + k), String(area)], (j) => String(area * k + j)),
        steps: [`Stretch matrix rows (1, 0) and (0, ${k}); determinant ${k}.`, `New area = ${area} × ${k} = ${area * k}.`],
      };
    },
  ],
  "4|Shear": [
    (rng) => {
      const k = nonZero(rng, -3, 3);
      const x = rng.int(-5, 5);
      const y = nonZero(rng, -5, 5);
      return {
        prompt: `A shear with the x-axis invariant has matrix rows (1, ${signed(k)}) and (0, 1). Find the image of ${pt(x, y)}.`,
        options: options(pt(x + k * y, y), [pt(x, y + k * x), pt(x + k, y), pt(k * x, y)], (j) => pt(x + k * y + j, y)),
        steps: [`x′ = x + ${bracketS(k)}y = ${signed(x)} + ${bracketS(k)} × ${bracketS(y)} = ${signed(x + k * y)}.`, `y′ = y = ${signed(y)}.`],
      };
    },
    fact([
      { q: "Under a shear, the area of a shape is:", a: "unchanged", w: ["doubled", "halved", "squared"], why: "A shear matrix has determinant 1." },
      { q: "Under a shear with the x-axis invariant, points on the x-axis:", a: "do not move", w: ["move to the y-axis", "double their distance", "reflect"] },
      { q: "The determinant of a shear matrix is:", a: "1", w: ["0", "−1", "the shear factor"] },
    ]),
  ],
  "4|Combination of transformations and inverse mapping": [
    (rng) => {
      const x = nonZero(rng, -5, 5);
      let y = nonZero(rng, -5, 5);
      if (y === x) y = -y;
      return {
        prompt: `${pt(x, y)} is reflected in the x-axis and the image is then rotated 90° anticlockwise about the origin. Find the final image.`,
        options: options(pt(y, x), [pt(-y, x), pt(-y, -x), pt(x, -y)], (k) => pt(y + k, x)),
        steps: [`Reflect in the x-axis: ${pt(x, -y)}.`, `Rotate 90° anticlockwise (x, y) → (−y, x): ${pt(y, x)}.`],
      };
    },
    (rng) => {
      const { a, b, c, d, det } = niceMatrixDet1(rng);
      const x = rng.int(-4, 4);
      const y = rng.int(-4, 4);
      const X = a * x + b * y;
      const Y = c * x + d * y;
      return {
        prompt: `The transformation with matrix rows (${signed(a)}, ${signed(b)}) and (${signed(c)}, ${signed(d)}) maps P to ${pt(X, Y)}. Find P.`,
        options: options(pt(x, y), [pt(y, x), pt(-x, -y), pt(X - x, Y - y)], (k) => pt(x + k, y)),
        steps: [`Use the inverse mapping: determinant = ${signed(det)}, so the inverse has rows (${signed(d * det)}, ${signed(-b * det)}) and (${signed(-c * det)}, ${signed(a * det)}).`, `P = inverse × ${pt(X, Y)} = ${pt(x, y)}.`],
      };
    },
  ],
};

/** A 2 × 2 integer matrix with determinant ±1, so its inverse has whole entries. */
function niceMatrixDet1(rng: Rng) {
  for (;;) {
    const [a, b, c, d] = [rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4)];
    const det = a * d - b * c;
    if (Math.abs(det) === 1 && b !== 0 && c !== 0) return { a, b, c, d, det };
  }
}

// ---------- Chapter 5: Partial fractions ----------

function distinctRoots(rng: Rng) {
  const p = rng.int(-5, 5);
  let q = rng.int(-5, 5);
  if (q === p) q = p + rng.int(1, 3);
  return [p, q] as const;
}

const ch5: ExtraMakers = {
  "5|Partial and compound fractions": [
    (rng) => {
      const [p, q] = distinctRoots(rng);
      const A = nonZero(rng, -4, 5);
      const B = nonZero(rng, -4, 5);
      // A/(x − p) + B/(x − q) = ((A + B)x − (Aq + Bp)) / ((x − p)(x − q))
      const num = lin(A + B, -(A * q + B * p));
      return {
        prompt: `Express ${A}/${fac(p)} + ${B}/${fac(q)} as a single fraction.`,
        options: options(`(${num})/(${quad(1, -(p + q), p * q)})`, [`(${lin(A + B, A * q + B * p)})/(${quad(1, -(p + q), p * q)})`, `${A + B}/(${quad(1, -(p + q), p * q)})`, `(${num})/(${quad(1, p + q, p * q)})`], (k) => `(${lin(A + B + k, -(A * q + B * p))})/(${quad(1, -(p + q), p * q)})`),
        steps: [`Common denominator ${fac(p)}${fac(q)} = ${quad(1, -(p + q), p * q)}.`, `Numerator ${A}${fac(q)} + ${B}${fac(p)} = ${num}.`],
      };
    },
    fact([
      { q: "Writing a single fraction as a sum of simpler fractions is called:", a: "resolving into partial fractions", w: ["rationalising", "factorising", "long division"] },
      { q: "A compound fraction such as (3x + 1)/((x − 1)(x + 2)) is first checked to see if it is:", a: "proper (numerator degree less than denominator degree)", w: ["an integer", "a surd", "negative"] },
      { q: "Partial fractions are useful mainly for:", a: "integration and series expansion", w: ["finding HCF", "drawing bar charts", "solving triangles"] },
    ]),
  ],
  "5|Splitting a fraction": [
    (rng) => {
      const [p, q] = distinctRoots(rng);
      const A = nonZero(rng, -4, 5);
      const B = nonZero(rng, -4, 5);
      const num = lin(A + B, -(A * q + B * p));
      return {
        prompt: `(${num})/(${fac(p)}${fac(q)}) = A/${fac(p)} + B/${fac(q)}. Use the cover-up rule to find A.`,
        options: options(signed(A), [signed(B), signed(-A), signed(A + B)], (k) => signed(A + k)),
        steps: [`Cover ${fac(p)} and put x = ${signed(p)} in the rest.`, `A = (${signed((A + B) * p - (A * q + B * p))}) ÷ (${signed(p - q)}) = ${signed(A)}.`],
      };
    },
    (rng) => {
      const [p, q] = distinctRoots(rng);
      const A = nonZero(rng, -4, 5);
      const B = nonZero(rng, -4, 5);
      const num = lin(A + B, -(A * q + B * p));
      return {
        prompt: `(${num})/(${fac(p)}${fac(q)}) = A/${fac(p)} + B/${fac(q)}. Find B.`,
        options: options(signed(B), [signed(A), signed(-B), signed(A + B)], (k) => signed(B + k)),
        steps: [`Cover ${fac(q)} and put x = ${signed(q)} in the rest.`, `B = (${signed((A + B) * q - (A * q + B * p))}) ÷ (${signed(q - p)}) = ${signed(B)}.`],
      };
    },
  ],
  "5|Types of partial fractions": [
    fact([
      { q: "The correct form for (5x − 1)/((x − 1)(x² + 4)) is:", a: "A/(x − 1) + (Bx + C)/(x² + 4)", w: ["A/(x − 1) + B/(x² + 4)", "A/(x − 1) + B/(x + 2) + C/(x − 2)", "(Ax + B)/(x − 1) + C/(x² + 4)"] },
      { q: "The correct form for (x + 3)/((x − 2)²) is:", a: "A/(x − 2) + B/(x − 2)²", w: ["A/(x − 2)²", "A/(x − 2) + B/(x + 2)", "(Ax + B)/(x − 2)"] },
      { q: "The correct form for 7/((x + 1)(x − 3)) is:", a: "A/(x + 1) + B/(x − 3)", w: ["(Ax + B)/(x + 1) + C/(x − 3)", "A/(x + 1)²", "A/(x² − 2x − 3)"] },
      { q: "x² + 4 has no real linear factors, so its numerator in partial fractions is:", a: "linear, Bx + C", w: ["a constant only", "quadratic", "zero"] },
    ]),
    (rng) => {
      const n = rng.int(2, 3);
      const p = rng.int(1, 5);
      const pw = n === 2 ? "²" : "³";
      const forms = n === 2 ? `A/(x + ${p}) + B/(x + ${p})²` : `A/(x + ${p}) + B/(x + ${p})² + C/(x + ${p})³`;
      return {
        prompt: `Which is the correct form of the partial fractions of (x + 1)/(x + ${p})${pw}?`,
        options: options(forms, [`A/(x + ${p})${pw}`, `A/(x + ${p}) + B/(x − ${p})`, `(Ax + B)/(x + ${p})${pw}`], (k) => `A/(x + ${p + k})${pw}`),
        steps: [`A repeated factor (x + ${p})${pw} needs one fraction for each power from 1 to ${n}.`, `Form: ${forms}.`],
      };
    },
  ],
  "5|Non-repeated linear factors at the denominator": [
    (rng) => {
      const [p, q] = distinctRoots(rng);
      const A = nonZero(rng, -4, 5);
      const B = nonZero(rng, -4, 5);
      const num = lin(A + B, -(A * q + B * p));
      const ans = `${A}/${fac(p)} ${B < 0 ? "−" : "+"} ${Math.abs(B)}/${fac(q)}`;
      return {
        prompt: `Resolve (${num})/(${quad(1, -(p + q), p * q)}) into partial fractions.`,
        options: options(ans, [`${B}/${fac(p)} ${A < 0 ? "−" : "+"} ${Math.abs(A)}/${fac(q)}`, `${A}/${fac(-p)} ${B < 0 ? "−" : "+"} ${Math.abs(B)}/${fac(-q)}`, `${A + 1}/${fac(p)} ${B < 0 ? "−" : "+"} ${Math.abs(B)}/${fac(q)}`], (k) => `${A + k}/${fac(p)} ${B < 0 ? "−" : "+"} ${Math.abs(B)}/${fac(q)}`),
        steps: [`Denominator = ${fac(p)}${fac(q)}.`, `Cover-up at x = ${signed(p)} gives ${A}; at x = ${signed(q)} gives ${B}. So ${ans}.`],
      };
    },
    (rng) => {
      const p = rng.int(1, 5);
      // 2p/((x − p)(x + p)) = 1/(x − p) − 1/(x + p)
      return {
        prompt: `Resolve ${2 * p}/(x² − ${p * p}) into partial fractions.`,
        options: options(`1/(x − ${p}) − 1/(x + ${p})`, [`1/(x + ${p}) − 1/(x − ${p})`, `${p}/(x − ${p}) + ${p}/(x + ${p})`, `2/(x − ${p}) − 2/(x + ${p})`], (k) => `${k + 1}/(x − ${p}) − ${k + 1}/(x + ${p})`),
        steps: [`x² − ${p * p} = (x − ${p})(x + ${p}).`, `x = ${p}: A = ${2 * p} ÷ ${2 * p} = 1. x = −${p}: B = ${2 * p} ÷ (−${2 * p}) = −1.`],
      };
    },
  ],
  "5|Other non-repeated factors at the denominator": [
    (rng) => {
      const p = rng.int(1, 4);
      const c = rng.pick([1, 4, 9]);
      const A = rng.int(1, 4);
      let B = nonZero(rng, -3, 3);
      if (A + B === 0) B = A;
      const C = rng.int(-3, 3);
      // A/(x − p) + (Bx + C)/(x² + c): numerator = A(x² + c) + (Bx + C)(x − p)
      const n2 = A + B;
      const n1 = C - B * p;
      const n0 = A * c - C * p;
      return {
        prompt: `(${quad(n2, n1, n0)})/((x − ${p})(x² + ${c})) = A/(x − ${p}) + (Bx + C)/(x² + ${c}). Find A.`,
        options: options(String(A), [signed(B), String(A + 1), signed(n0)], (k) => String(A + k + 1)),
        steps: [`Put x = ${p}: the numerator is ${n2 * p * p + n1 * p + n0} and (Bx + C) is multiplied by 0.`, `A = ${n2 * p * p + n1 * p + n0} ÷ (${p * p} + ${c}) = ${A}.`],
      };
    },
    (rng) => {
      const p = rng.int(1, 4);
      const c = rng.pick([1, 4, 9]);
      const A = rng.int(1, 4);
      let B = nonZero(rng, -3, 3);
      if (A + B === 0) B = A;
      const C = rng.int(-3, 3);
      const n2 = A + B;
      const n1 = C - B * p;
      const n0 = A * c - C * p;
      return {
        prompt: `(${quad(n2, n1, n0)})/((x − ${p})(x² + ${c})) = ${A}/(x − ${p}) + (Bx + C)/(x² + ${c}). Find B by comparing coefficients of x².`,
        options: options(signed(B), [signed(n2), signed(-B), signed(C)], (k) => signed(B + k)),
        steps: [`x² terms: A + B = ${n2}.`, `B = ${n2} − ${A} = ${signed(B)}.`],
      };
    },
  ],
  "5|Repeated factors at the denominator": [
    (rng) => {
      const p = nonZero(rng, -4, 4);
      const A = nonZero(rng, -4, 5);
      const B = nonZero(rng, -4, 5);
      // A/(x − p) + B/(x − p)² = (Ax − Ap + B)/(x − p)²
      return {
        prompt: `(${lin(A, B - A * p)})/${fac(p)}² = A/${fac(p)} + B/${fac(p)}². Find B.`,
        options: options(signed(B), [signed(A), signed(B - A * p), signed(-B)], (k) => signed(B + k)),
        steps: [`Multiply through: ${lin(A, B - A * p)} = A${fac(p)} + B.`, `Put x = ${signed(p)}: B = ${signed(A * p + (B - A * p))} = ${signed(B)}.`],
      };
    },
    (rng) => {
      const p = nonZero(rng, -4, 4);
      const A = nonZero(rng, -4, 5);
      const B = nonZero(rng, -4, 5);
      return {
        prompt: `(${lin(A, B - A * p)})/${fac(p)}² = A/${fac(p)} + B/${fac(p)}². Find A.`,
        options: options(signed(A), [signed(B), signed(B - A * p), signed(-A)], (k) => signed(A + k)),
        steps: [`${lin(A, B - A * p)} = A${fac(p)} + B.`, `Compare the coefficients of x: A = ${signed(A)}.`],
      };
    },
  ],
  "5|Improper fractions": [
    (rng) => {
      const [p, q] = distinctRoots(rng);
      const r = rng.int(1, 6);
      const N2 = quad(1, -(p + q), p * q + r);
      return {
        prompt: `Divide to write (${N2})/(${quad(1, -(p + q), p * q)}) as a whole part plus a proper fraction.`,
        options: options(`1 + ${r}/(${quad(1, -(p + q), p * q)})`, [`${r} + 1/(${quad(1, -(p + q), p * q)})`, `x + ${r}/(${quad(1, -(p + q), p * q)})`, `1 − ${r}/(${quad(1, -(p + q), p * q)})`], (k) => `1 + ${r + k}/(${quad(1, -(p + q), p * q)})`),
        steps: ["The numerator and denominator have the same degree: the fraction is improper.", `Numerator = denominator + ${r}, so the result is 1 + ${r}/(${quad(1, -(p + q), p * q)}).`],
      };
    },
    fact([
      { q: "A fraction is improper when the degree of the numerator is:", a: "greater than or equal to the degree of the denominator", w: ["less than the degree of the denominator", "zero", "negative"] },
      { q: "Before resolving an improper fraction into partial fractions you must first:", a: "divide (long division)", w: ["multiply out the denominator", "differentiate", "take logs"] },
      { q: "(x³ + 1)/(x² − 1) is improper. Its whole (quotient) part is:", a: "x", w: ["1", "x²", "x + 1"], why: "x³ ÷ x² = x; the remainder then has lower degree than x² − 1." },
    ]),
  ],
};

export const FM3_EXTRA_A: ExtraMakers = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch5 };
