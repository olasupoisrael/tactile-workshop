// src/lib/class-practice/syllabus/fm3-part1.ts
// SSS 3 Further Mathematics, chapters 1–6 (First Term), in the section order
// of New Further Mathematics Project 3 (contents page only). SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { BoardWorking } from "@/lib/past-questions/types";
import { frac, lead, lin, nonZero, quad, signed, sup, term } from "./helpers";
import { facts, mk } from "./jss1";
import type { MadeQuestion, Maker, SyllabusChapter } from "./types";

const bracket = (x: number) => (x < 0 ? `(${signed(x)})` : String(x));

/** Format a 2×2 matrix neatly inline: [[a, b], [c, d]] as rows (a, b) and (c, d). */
const mat2 = (a: number, b: number, c: number, d: number) =>
  `rows (${signed(a)}, ${signed(b)}) and (${signed(c)}, ${signed(d)})`;

/** Format a 2×2 matrix with string entries (for fractions). */
const mat2s = (a: string, b: string, c: string, d: string) => `rows (${a}, ${b}) and (${c}, ${d})`;

/** Format a 3×3 matrix neatly inline. */
const mat3 = (r1: readonly [number, number, number], r2: readonly [number, number, number], r3: readonly [number, number, number]) =>
  `rows (${r1.map(signed).join(", ")}), (${r2.map(signed).join(", ")}) and (${r3.map(signed).join(", ")})`;

/** Linear factor (x − r) or (x + |r|) with clean signs. */
const linFac = (r: number, v = "x") => (r === 0 ? v : r > 0 ? `(${v} − ${r})` : `(${v} + ${Math.abs(r)})`);

/** Attach optional chalkboard table working to a made question. */
function withBoard(q: MadeQuestion, board: BoardWorking): MadeQuestion {
  return { ...q, board };
}

/** Pick two distinct integers r < s from [min, max]. */
function orderedPair(rng: Rng, min: number, max: number): [number, number] {
  const a = rng.int(min, max);
  let b = rng.int(min, max);
  if (b === a) b = a === max ? min : a + 1;
  return a < b ? [a, b] : [b, a];
}

// ---------------- Chapter 1: Inequalities in one and two variables ----------------

const quadIneqStandard: Maker = (rng) => {
  const [r, s] = orderedPair(rng, -6, 6);
  const b = -(r + s);
  const c = r * s;
  const kind = rng.pick([">", "<", "≥", "≤"] as const);
  const strict = kind === ">" || kind === "<";
  const outside = kind === ">" || kind === "≥";
  const lt = strict ? "<" : "≤";
  const gt = strict ? ">" : "≥";
  const betweenAns = `${signed(r)} ${lt} x ${lt} ${signed(s)}`;
  const outsideAns = `x ${lt} ${signed(r)} or x ${gt} ${signed(s)}`;
  const ans = outside ? outsideAns : betweenAns;
  const wrongSign = outside ? betweenAns : outsideAns;
  const wrongFlippedRoots = outside
    ? `x ${lt} ${signed(-s)} or x ${gt} ${signed(-r)}`
    : `${signed(-s)} ${lt} x ${lt} ${signed(-r)}`;
  const wrongOneSided = outside ? `x ${gt} ${signed(s)} only` : `x ${lt} ${signed(s)} only`;
  return withBoard(
    mk(
      `Solve the quadratic inequality ${quad(1, b, c)} ${kind} 0.`,
      ans,
      [wrongSign, wrongFlippedRoots, wrongOneSided],
      [
        `Factorise: ${quad(1, b, c)} = ${linFac(r)}${linFac(s)}.`,
        `Critical values are x = ${signed(r)} and x = ${signed(s)}.`,
        outside
          ? `The product is ${strict ? "positive" : "zero or positive"} outside the roots: ${ans}.`
          : `The product is ${strict ? "negative" : "zero or negative"} between the roots: ${ans}.`,
      ],
      (k) => `x ${gt} ${signed(s + k)}`,
      "For (x − r)(x − s) with r < s: > 0 lies outside the roots; < 0 lies between them.",
    ),
    {
      kind: "table",
      headers: ["Interval", linFac(r), linFac(s), "Product"],
      rows: [
        { c: [`x < ${signed(r)}`, "−", "−", "+"], answer: outside },
        { c: [`${signed(r)} < x < ${signed(s)}`, "+", "−", "−"], answer: !outside },
        { c: [`x > ${signed(s)}`, "+", "+", "+"], answer: outside },
      ],
      note: strict ? "Strict sign: endpoints are excluded." : "Includes =: endpoints are included.",
    },
  );
};

const quadIneqNegLead: Maker = (rng) => {
  const [r, s] = orderedPair(rng, -5, 5);
  // −(x − r)(x − s) = −x² + (r + s)x − rs
  const b = r + s;
  const c = -(r * s);
  const wantPos = rng.int(0, 1) === 0;
  const sym = wantPos ? "≥" : "<";
  const ans = wantPos ? `${signed(r)} ≤ x ≤ ${signed(s)}` : `x < ${signed(r)} or x > ${signed(s)}`;
  const forgotFlip = wantPos ? `x ≤ ${signed(r)} or x ≥ ${signed(s)}` : `${signed(r)} < x < ${signed(s)}`;
  const wrongRoots = wantPos ? `${signed(-s)} ≤ x ≤ ${signed(-r)}` : `x < ${signed(-s)} or x > ${signed(-r)}`;
  return mk(
    `Solve ${quad(-1, b, c)} ${sym} 0.`,
    ans,
    [forgotFlip, wrongRoots, wantPos ? `x ≥ ${signed(r)} only` : `x < ${signed(s)} only`],
    [
      `Multiply both sides by −1 and reverse the inequality sign: ${quad(1, -b, -c)} ${wantPos ? "≤" : ">"} 0.`,
      `Factorise: ${linFac(r)}${linFac(s)} ${wantPos ? "≤" : ">"} 0.`,
      wantPos
        ? `A ≤ 0 product lies between the roots: ${ans}.`
        : `A > 0 product lies outside the roots: ${ans}.`,
    ],
    (k) => `x > ${signed(s + k + 1)}`,
    "Always make the x² coefficient positive first — and flip the inequality sign when you multiply by −1.",
  );
};

const linearHalfPlane: Maker = (rng) => {
  const a = rng.pick([1, 2, 3]);
  const b = rng.pick([1, 2, 3, -1, -2]);
  const c = rng.int(2, 10);
  const strict = rng.int(0, 1) === 0;
  const sym = strict ? "<" : "≤";
  const lhs = `${lead(a, "x")}${term(b, "y")}`;
  // Build one point clearly inside and three outside
  const insideX = 0;
  const insideY = 0; // a*0 + b*0 = 0 < c always holds since c >= 2
  const out1: [number, number] = [c + 1, 0]; // a(c+1) > c
  const out2: [number, number] = [c + 2, b > 0 ? 1 : -1];
  const out3: [number, number] = [c, b > 0 ? 2 : -2];
  const pt = (p: [number, number]) => `(${signed(p[0])}, ${signed(p[1])})`;
  // Vary by shifting a clean inside point so prompts stay fresh
  const px = rng.int(-2, 1);
  const py = b > 0 ? rng.int(-2, 0) : rng.int(0, 2);
  const val = a * px + b * py;
  const okPt: [number, number] = val < c ? [px, py] : [insideX, insideY];
  const okVal = a * okPt[0] + b * okPt[1];
  return withBoard(
    mk(
      `Which point lies in the solution region of ${lhs} ${sym} ${c}?`,
      pt(okPt),
      [pt(out1), pt(out2), pt(out3)],
      [
        `Test ${pt(okPt)} in ${lhs}: ${a}(${signed(okPt[0])}) ${b < 0 ? "−" : "+"} ${Math.abs(b)}(${signed(okPt[1])}) = ${signed(okVal)}.`,
        `${signed(okVal)} ${sym} ${c} is true, so ${pt(okPt)} is in the region.`,
      ],
      (k) => pt([c + k + 3, 0]),
      "Substitute each point into the inequality; the boundary line is broken for < or > and solid for ≤ or ≥.",
    ),
    {
      kind: "table",
      headers: ["Point", lhs, `Compare with ${c}`],
      rows: [
        { c: [pt(okPt), signed(okVal), `${signed(okVal)} ${sym} ${c} (true)`], answer: true },
        { c: [pt(out1), signed(a * out1[0] + b * out1[1]), "false"] },
      ],
    },
  );
};

const linearSystemPoint: Maker = (rng) => {
  const c1 = rng.int(6, 12);
  const c2 = rng.int(1, 3);
  const ok: [number, number] = [rng.int(1, 2), rng.int(2, Math.min(4, c1 - 3))];
  // ensure x + y <= c1 and y - x >= c2 - 2
  const k2 = ok[1] - ok[0] - 1;
  const pt = (p: [number, number]) => `(${signed(p[0])}, ${signed(p[1])})`;
  const bad1: [number, number] = [c1, 2]; // fails x + y <= c1
  const bad2: [number, number] = [3, k2 - 2]; // fails y - x >= k2
  const bad3: [number, number] = [c1 + 1, k2 - 3]; // fails both
  return mk(
    `Which point satisfies BOTH x + y ≤ ${c1} and y − x ≥ ${signed(k2)}?`,
    pt(ok),
    [pt(bad1), pt(bad2), pt(bad3)],
    [
      `Check ${pt(ok)}: x + y = ${signed(ok[0] + ok[1])} ≤ ${c1} (true).`,
      `Also y − x = ${signed(ok[1] - ok[0])} ≥ ${signed(k2)} (true).`,
      `Every other choice fails at least one of the two inequalities.`,
    ],
    (k) => pt([c1 + k + 2, c1 + k]),
    "A point is in the combined feasible region only if it satisfies EVERY inequality in the system.",
  );
};

const nonlinearTwoVar: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // Parabola y >= x² + k
    const k = rng.int(-3, 4);
    const x0 = rng.pick([-2, -1, 0, 1, 2]);
    const yOn = x0 * x0 + k;
    const good: [number, number] = [x0, yOn + rng.int(1, 3)];
    const b1: [number, number] = [x0, yOn - 2];
    const b2: [number, number] = [x0 + 1, (x0 + 1) ** 2 + k - 3];
    const b3: [number, number] = [x0 - 1, (x0 - 1) ** 2 + k - 1];
    const pt = (p: [number, number]) => `(${signed(p[0])}, ${signed(p[1])})`;
    const rhs = k === 0 ? "x²" : `x²${term(k)}`;
    return mk(
      `Which point lies in the region y ≥ ${rhs}?`,
      pt(good),
      [pt(b1), pt(b2), pt(b3)],
      [
        `At x = ${signed(x0)}, ${rhs} = ${bracket(x0)}²${term(k)} = ${signed(yOn)}.`,
        `For ${pt(good)}, y = ${signed(good[1])} ≥ ${signed(yOn)}, which is true.`,
      ],
      (n) => pt([n + 3, -5]),
      "For y ≥ f(x), the solution region lies on and above the curve y = f(x).",
    );
  }
  // Circle x² + y² < r²
  const r = rng.pick([3, 4, 5, 6]);
  const good: [number, number] = [rng.int(1, r - 2), rng.int(0, 1)];
  const b1: [number, number] = [r, 0]; // on boundary, fails strict <
  const b2: [number, number] = [r, 1];
  const b3: [number, number] = [r - 1, r - 1]; // 2(r-1)² >= r² for r >= 4; check r=3: 2*4=8<9 so pick [r, 2]
  const safeB3: [number, number] = r === 3 ? [2, 3] : b3;
  const pt = (p: [number, number]) => `(${signed(p[0])}, ${signed(p[1])})`;
  return mk(
    `Which point lies strictly inside the circle x² + y² < ${r * r}?`,
    pt(good),
    [pt(b1), pt(b2), pt(safeB3)],
    [
      `Substitute ${pt(good)}: ${good[0]}² + ${good[1]}² = ${good[0] ** 2 + good[1] ** 2} < ${r * r}.`,
      `Notice ${pt(b1)} gives ${r * r}, which is on the circle and not strictly less than ${r * r}.`,
    ],
    (n) => pt([r + n, 1]),
    "x² + y² < r² describes the interior of the circle of radius r; points on the circle fail strict <.",
  );
};

const rationalIneq: Maker = (rng) => {
  const [r, s] = orderedPair(rng, -5, 5);
  const wantPos = rng.int(0, 1) === 0;
  const sym = wantPos ? ">" : "<";
  const ans = wantPos ? `x < ${signed(r)} or x > ${signed(s)}` : `${signed(r)} < x < ${signed(s)}`;
  const flip = wantPos ? `${signed(r)} < x < ${signed(s)}` : `x < ${signed(r)} or x > ${signed(s)}`;
  return withBoard(
    mk(
      `Solve the inequality ${linFac(r)} ÷ ${linFac(s)} ${sym} 0 (where x ≠ ${signed(s)}).`,
      ans,
      [flip, `x > ${signed(r)}`, `x < ${signed(s)}`],
      [
        `Do not multiply by ${linFac(s)} because its sign depends on x; multiply by ${linFac(s)}² > 0 instead.`,
        `This gives ${linFac(r)}${linFac(s)} ${sym} 0, with critical values x = ${signed(r)} and x = ${signed(s)}.`,
        wantPos ? `Positive outside the roots: ${ans}.` : `Negative between the roots: ${ans}.`,
      ],
      (k) => `x > ${signed(s + k + 1)}`,
      "To clear a denominator safely in an inequality, multiply both sides by the square of the denominator.",
    ),
    {
      kind: "table",
      headers: ["Interval", linFac(r), linFac(s), "Quotient"],
      rows: [
        { c: [`x < ${signed(r)}`, "−", "−", "+"], answer: wantPos },
        { c: [`${signed(r)} < x < ${signed(s)}`, "+", "−", "−"], answer: !wantPos },
        { c: [`x > ${signed(s)}`, "+", "+", "+"], answer: wantPos },
      ],
    },
  );
};

const absIneqBetween: Maker = (rng) => {
  const a = rng.pick([1, 2, 3]);
  const lo = rng.int(-5, 3);
  const half = rng.int(1, 5);
  const hi = lo + 2 * half;
  // a*lo + b = -c and a*hi + b = +c => b = -a*(lo + hi)/2, c = a*half
  const mid = lo + half;
  const b = -a * mid;
  const c = a * half;
  const strict = rng.int(0, 1) === 0;
  const sym = strict ? "<" : "≤";
  const expr = lin(a, b);
  return mk(
    `Solve |${expr}| ${sym} ${c}.`,
    `${signed(lo)} ${sym} x ${sym} ${signed(hi)}`,
    [
      `x ${sym} ${signed(lo)} or x ${strict ? ">" : "≥"} ${signed(hi)}`,
      `${signed(-hi)} ${sym} x ${sym} ${signed(-lo)}`,
      `x ${sym} ${signed(hi)}`,
    ],
    [
      `|u| ${sym} ${c} means −${c} ${sym} ${expr} ${sym} ${c}.`,
      b !== 0
        ? `${b < 0 ? `Add ${Math.abs(b)}` : `Subtract ${b}`} across all three parts: ${signed(-c - b)} ${sym} ${lead(a, "x")} ${sym} ${signed(c - b)}.`
        : `Already isolated: −${c} ${sym} ${lead(a, "x")} ${sym} ${c}.`,
      a > 1
        ? `Divide by ${a}: ${signed(lo)} ${sym} x ${sym} ${signed(hi)}.`
        : `So ${signed(lo)} ${sym} x ${sym} ${signed(hi)}.`,
    ],
    (k) => `${signed(lo - k)} ${sym} x ${sym} ${signed(hi + k)}`,
    "|u| < c means u is sandwiched between −c and +c.",
  );
};

const absIneqOutside: Maker = (rng) => {
  const mid = nonZero(rng, -5, 5);
  const half = rng.int(2, 6);
  const lo = mid - half;
  const hi = mid + half;
  const strict = rng.int(0, 1) === 0;
  const gt = strict ? ">" : "≥";
  const lt = strict ? "<" : "≤";
  const expr = lin(1, -mid);
  return mk(
    `Solve |${expr}| ${gt} ${half}.`,
    `x ${lt} ${signed(lo)} or x ${gt} ${signed(hi)}`,
    [
      `${signed(lo)} ${lt} x ${lt} ${signed(hi)}`,
      `x ${gt} ${signed(hi)} only`,
      `x ${lt} ${signed(-hi)} or x ${gt} ${signed(-lo)}`,
    ],
    [
      `|u| ${gt} ${half} splits into ${expr} ${lt} −${half} or ${expr} ${gt} ${half}.`,
      `Solve each part: x ${lt} ${signed(lo)} or x ${gt} ${signed(hi)}.`,
    ],
    (k) => `x ${gt} ${signed(hi + k + 1)}`,
    "|u| > c splits into two outside rays: u < −c or u > c.",
  );
};

const C1: SyllabusChapter = {
  n: 1,
  title: "Inequalities in one and two variables",
  term: 1,
  world: "football",
  sections: [
    { title: "Quadratic inequality", makers: [quadIneqStandard, quadIneqNegLead] },
    { title: "Inequalities in two variables", makers: [linearHalfPlane, linearSystemPoint] },
    { title: "Other inequalities in two variables", makers: [nonlinearTwoVar, rationalIneq] },
    { title: "Absolute value inequalities", makers: [absIneqBetween, absIneqOutside] },
  ],
};

// ---------------- Chapter 2: Matrices ----------------

const matrixOrderEntry: Maker = (rng) => {
  const mode = rng.int(0, 1);
  const r1 = [rng.int(-4, 9), rng.int(-4, 9), rng.int(-4, 9)] as const;
  const r2 = [rng.int(-4, 9), rng.int(-4, 9), rng.int(-4, 9)] as const;
  if (mode === 0) {
    const i = rng.int(1, 2);
    const j = rng.int(1, 3);
    const grid = [r1, r2];
    const ans = grid[i - 1][j - 1];
    const swapped = j <= 2 ? grid[j - 1][i - 1] : grid[2 - i][j - 1];
    return mk(
      `Matrix A has rows (${r1.map(signed).join(", ")}) and (${r2.map(signed).join(", ")}). State the order of A and the entry a${i}${j}.`,
      `2 × 3, entry ${signed(ans)}`,
      [
        `3 × 2, entry ${signed(ans)}`,
        `2 × 3, entry ${signed(swapped === ans ? ans + 1 : swapped)}`,
        `3 × 2, entry ${signed(swapped === ans ? ans - 1 : swapped)}`,
      ],
      [
        `A has 2 rows and 3 columns, so its order is 2 × 3 (rows first, then columns).`,
        `a${i}${j} is in row ${i}, column ${j}: ${signed(ans)}.`,
      ],
      (k) => `2 × 3, entry ${signed(ans + k + 2)}`,
      "Always read row first, column second — both for order (m × n) and entries (aᵢⱼ).",
    );
  }
  const x = nonZero(rng, -5, 6);
  const y = nonZero(rng, -5, 6);
  const k = rng.pick([2, 3]);
  const rhs1 = k * x + 1;
  const rhs2 = y - 2;
  return mk(
    `Given that rows (${k}x + 1, 4) and (3, y − 2) equals rows (${signed(rhs1)}, 4) and (3, ${signed(rhs2)}), find x + y.`,
    signed(x + y),
    [signed(x - y), signed(rhs1 + rhs2), signed(x + y + 2)],
    [
      `Equal matrices have identical matching entries.`,
      `${k}x + 1 = ${signed(rhs1)} gives x = ${signed(x)}; y − 2 = ${signed(rhs2)} gives y = ${signed(y)}.`,
      `x + y = ${signed(x)} + ${bracket(y)} = ${signed(x + y)}.`,
    ],
    (n) => signed(x + y + n + 3),
    "Equate corresponding entries one position at a time.",
  );
};

const matrixAddSub: Maker = (rng) => {
  const a1 = rng.int(-4, 6);
  const a2 = rng.int(-4, 6);
  const a3 = rng.int(-4, 6);
  const a4 = rng.int(-4, 6);
  const b1 = rng.int(-4, 6);
  const b2 = rng.int(-4, 6);
  const b3 = rng.int(-4, 6);
  const b4 = rng.int(-4, 6);
  const p = rng.pick([1, 2, 3]);
  const sub = rng.int(0, 1) === 1;
  const c1 = sub ? p * a1 - b1 : p * a1 + b1;
  const c2 = sub ? p * a2 - b2 : p * a2 + b2;
  const c3 = sub ? p * a3 - b3 : p * a3 + b3;
  const c4 = sub ? p * a4 - b4 : p * a4 + b4;
  const expr = `${p === 1 ? "" : p}A ${sub ? "−" : "+"} B`;
  return withBoard(
    mk(
      `A = ${mat2(a1, a2, a3, a4)} and B = ${mat2(b1, b2, b3, b4)}. Find ${expr}.`,
      mat2(c1, c2, c3, c4),
      [
        mat2(sub ? p * a1 + b1 : p * a1 - b1, sub ? p * a2 + b2 : p * a2 - b2, sub ? p * a3 + b3 : p * a3 - b3, sub ? p * a4 + b4 : p * a4 - b4),
        mat2(a1 + (sub ? -b1 : b1), a2 + (sub ? -b2 : b2), a3 + (sub ? -b3 : b3), a4 + (sub ? -b4 : b4)),
        mat2(c1, c3, c2, c4),
      ],
      [
        p > 1 ? `Multiply every entry of A by ${p}: ${mat2(p * a1, p * a2, p * a3, p * a4)}.` : `Combine matching entries directly.`,
        `${sub ? "Subtract" : "Add"} matching entries of B: ${mat2(c1, c2, c3, c4)}.`,
      ],
      (k) => mat2(c1 + k, c2, c3, c4),
      "Matrix addition and subtraction only work on matrices of the exact same order, entry by entry.",
    ),
    {
      kind: "table",
      headers: ["Position", expr, "Value"],
      rows: [
        { c: ["(1, 1)", `${p}(${signed(a1)}) ${sub ? "−" : "+"} ${bracket(b1)}`, signed(c1)] },
        { c: ["(1, 2)", `${p}(${signed(a2)}) ${sub ? "−" : "+"} ${bracket(b2)}`, signed(c2)] },
        { c: ["(2, 1)", `${p}(${signed(a3)}) ${sub ? "−" : "+"} ${bracket(b3)}`, signed(c3)] },
        { c: ["(2, 2)", `${p}(${signed(a4)}) ${sub ? "−" : "+"} ${bracket(b4)}`, signed(c4)], answer: true },
      ],
    },
  );
};

const matrixProductOrder: Maker = (rng) => {
  const m = rng.int(2, 5);
  const n = rng.int(2, 5);
  let p = rng.int(2, 5);
  if (p === m) p = m === 5 ? 2 : m + 1;
  const valid = rng.int(0, 2) !== 0;
  if (valid) {
    return mk(
      `A is a ${m} × ${n} matrix and B is a ${n} × ${p} matrix. What is the order of AB?`,
      `${m} × ${p}`,
      [`${p} × ${m}`, `${n} × ${n}`, "AB does not exist"],
      [
        `Check the inner numbers: A has ${n} columns and B has ${n} rows, so AB exists.`,
        `The outer numbers give the order of AB: ${m} × ${p}.`,
      ],
      (k) => `${m} × ${p + k}`,
      "(m × n) × (n × p) = (m × p): inner numbers must match, outer numbers give the result's order.",
    );
  }
  let q = rng.int(2, 5);
  if (q === n) q = n === 5 ? 2 : n + 1;
  return mk(
    `A is a ${m} × ${n} matrix and B is a ${q} × ${p} matrix. What is the order of AB?`,
    "AB does not exist",
    [`${m} × ${p}`, `${n} × ${q}`, `${m} × ${q}`],
    [
      `For AB to exist, columns of A (${n}) must equal rows of B (${q}).`,
      `${n} ≠ ${q}, so AB does not exist.`,
    ],
    (k) => `${m + k} × ${p}`,
    "Always check conformability before multiplying: columns of the left matrix must match rows of the right.",
  );
};

const matrixMultiply2x2: Maker = (rng) => {
  const a1 = nonZero(rng, -3, 4);
  const a2 = nonZero(rng, -3, 4);
  const a3 = rng.int(-3, 4);
  const a4 = nonZero(rng, -3, 4);
  const b1 = nonZero(rng, -3, 4);
  const b2 = rng.int(-3, 4);
  const b3 = nonZero(rng, -3, 4);
  const b4 = nonZero(rng, -3, 4);
  const c1 = a1 * b1 + a2 * b3;
  const c2 = a1 * b2 + a2 * b4;
  const c3 = a3 * b1 + a4 * b3;
  const c4 = a3 * b2 + a4 * b4;
  const ba1 = b1 * a1 + b2 * a3;
  const ba2 = b1 * a2 + b2 * a4;
  const ba3 = b3 * a1 + b4 * a3;
  const ba4 = b3 * a2 + b4 * a4;
  return withBoard(
    mk(
      `A = ${mat2(a1, a2, a3, a4)} and B = ${mat2(b1, b2, b3, b4)}. Find the product AB.`,
      mat2(c1, c2, c3, c4),
      [
        mat2(a1 * b1, a2 * b2, a3 * b3, a4 * b4), // entrywise trap
        mat2(ba1, ba2, ba3, ba4), // BA instead of AB
        mat2(a1 * b1 + a2 * b2, a1 * b3 + a2 * b4, a3 * b1 + a4 * b2, a3 * b3 + a4 * b4), // row × row
      ],
      [
        `Row 1 × Col 1: ${a1}(${signed(b1)}) + ${bracket(a2)}(${signed(b3)}) = ${signed(c1)}.`,
        `Row 1 × Col 2: ${a1}(${signed(b2)}) + ${bracket(a2)}(${signed(b4)}) = ${signed(c2)}.`,
        `Row 2 × Col 1: ${a3}(${signed(b1)}) + ${bracket(a4)}(${signed(b3)}) = ${signed(c3)}; Row 2 × Col 2: ${a3}(${signed(b2)}) + ${bracket(a4)}(${signed(b4)}) = ${signed(c4)}.`,
      ],
      (k) => mat2(c1 + k, c2, c3, c4),
      "Multiply across each row of A and down each column of B, then add. Remember AB ≠ BA in general.",
    ),
    {
      kind: "table",
      headers: ["Entry", "Row of A × Col of B", "Result"],
      rows: [
        { c: ["(1, 1)", `${signed(a1)}×${bracket(b1)} + ${bracket(a2)}×${bracket(b3)}`, signed(c1)] },
        { c: ["(1, 2)", `${signed(a1)}×${bracket(b2)} + ${bracket(a2)}×${bracket(b4)}`, signed(c2)] },
        { c: ["(2, 1)", `${signed(a3)}×${bracket(b1)} + ${bracket(a4)}×${bracket(b3)}`, signed(c3)] },
        { c: ["(2, 2)", `${signed(a3)}×${bracket(b2)} + ${bracket(a4)}×${bracket(b4)}`, signed(c4)], answer: true },
      ],
    },
  );
};

const matrixTransposeSym: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const a = rng.int(-5, 7);
    const b = nonZero(rng, -5, 7);
    const c = nonZero(rng, -5, 7);
    const d = rng.int(-5, 7);
    const e = rng.int(-5, 7);
    const f = rng.int(-5, 7);
    return mk(
      `Find the transpose Aᵀ of the 2 × 3 matrix A with rows (${signed(a)}, ${signed(b)}, ${signed(c)}) and (${signed(d)}, ${signed(e)}, ${signed(f)}).`,
      `rows (${signed(a)}, ${signed(d)}), (${signed(b)}, ${signed(e)}) and (${signed(c)}, ${signed(f)})`,
      [
        `rows (${signed(d)}, ${signed(a)}), (${signed(e)}, ${signed(b)}) and (${signed(f)}, ${signed(c)})`,
        `rows (${signed(a)}, ${signed(b)}), (${signed(c)}, ${signed(d)}) and (${signed(e)}, ${signed(f)})`,
        `rows (${signed(d)}, ${signed(e)}, ${signed(f)}) and (${signed(a)}, ${signed(b)}, ${signed(c)})`,
      ],
      [
        `To form Aᵀ, turn each row of A into a column (so a 2 × 3 matrix becomes 3 × 2).`,
        `Row 1 (${signed(a)}, ${signed(b)}, ${signed(c)}) becomes column 1; row 2 (${signed(d)}, ${signed(e)}, ${signed(f)}) becomes column 2.`,
      ],
      (k) => `rows (${signed(a + k)}, ${signed(d)}), (${signed(b)}, ${signed(e)}) and (${signed(c)}, ${signed(f)})`,
      "Transposing turns rows into columns and swaps the order from m × n to n × m.",
    );
  }
  const skew = rng.int(0, 1) === 1;
  const off = nonZero(rng, -8, 8);
  const kVal = skew ? -off : off;
  const diag1 = skew ? 0 : rng.int(1, 6);
  const diag2 = skew ? 0 : rng.int(1, 6);
  return mk(
    `Find k if the matrix rows (${diag1}, ${signed(off)}) and (k, ${diag2}) is ${skew ? "skew-symmetric" : "symmetric"}.`,
    signed(kVal),
    [signed(-kVal), "0", signed(diag1 + off)],
    [
      skew ? `A skew-symmetric matrix satisfies Aᵀ = −A, so matching off-diagonal entries are negatives.` : `A symmetric matrix satisfies Aᵀ = A, so matching off-diagonal entries are equal.`,
      `Therefore k = ${signed(kVal)}.`,
    ],
    (n) => signed(kVal + n + 2),
    "Symmetric: Aᵀ = A. Skew-symmetric: Aᵀ = −A (and its leading diagonal must be all zeros).",
  );
};

const specialMatrixFacts: Maker = facts([
  {
    q: "For any conformable matrices A and B, what is (AB)ᵀ equal to?",
    a: "BᵀAᵀ",
    w: ["AᵀBᵀ", "(BA)ᵀ", "ABᵀ"],
    why: "Transposing a product reverses the order: (AB)ᵀ = BᵀAᵀ.",
  },
  {
    q: "A square matrix whose leading diagonal entries are all 1 and all other entries are 0 is called:",
    a: "the identity (unit) matrix",
    w: ["a scalar matrix with k = 0", "a null matrix", "a skew-symmetric matrix"],
    why: "The identity matrix I has 1s on the main diagonal and 0s elsewhere, and satisfies AI = IA = A.",
  },
  {
    q: "A diagonal matrix in which all leading diagonal entries are equal (to k) is called:",
    a: "a scalar matrix",
    w: ["a triangular matrix", "a column matrix", "a singular matrix"],
    why: "A scalar matrix is kI: equal entries on the main diagonal and zeros off the diagonal.",
  },
  {
    q: "Which statement is ALWAYS true for a skew-symmetric matrix A (Aᵀ = −A)?",
    a: "Every entry on its leading diagonal is 0",
    w: ["Every entry on its leading diagonal is 1", "A must be 2 × 3", "A² = I"],
    why: "aᵢᵢ = −aᵢᵢ forces 2aᵢᵢ = 0, so aᵢᵢ = 0 on the main diagonal.",
  },
]);

const C2: SyllabusChapter = {
  n: 2,
  title: "Matrices",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Basic concepts", makers: [matrixOrderEntry] },
    { title: "Addition and subtraction of matrices", makers: [matrixAddSub] },
    { title: "Multiplication of matrices", makers: [matrixProductOrder, matrixMultiply2x2] },
    { title: "Transposition and special matrices", makers: [matrixTransposeSym, specialMatrixFacts] },
  ],
};

// ---------------- Chapter 3: Determinants ----------------

const det2x2: Maker = (rng) => {
  const a = nonZero(rng, -6, 7);
  const b = nonZero(rng, -6, 7);
  const c = nonZero(rng, -6, 7);
  const d = nonZero(rng, -6, 7);
  const det = a * d - b * c;
  return mk(
    `Evaluate the determinant of ${mat2(a, b, c, d)}.`,
    signed(det),
    [signed(a * d + b * c), signed(b * c - a * d), signed(a * b - c * d)],
    [
      `For a 2 × 2 matrix, det = ad − bc.`,
      `${signed(a)} × ${bracket(d)} − ${bracket(b)} × ${bracket(c)} = ${signed(a * d)} − ${bracket(b * c)} = ${signed(det)}.`,
    ],
    (k) => signed(det + k + 2),
    "Main diagonal minus other diagonal: ad − bc. Watch double negatives when bc < 0.",
  );
};

const singular2x2: Maker = (rng) => {
  const k = nonZero(rng, -6, 7);
  const d = rng.pick([2, 3, 4, 5]);
  const b = nonZero(rng, -4, 4);
  // k * d - b * c = 0 => pick c so b*c = k*d; easier: (k, b; c, d) with b = d, c = k
  const m = rng.pick([1, 2, -1]);
  const row1b = m * d;
  const row2c = k;
  const ans = m * k;
  // rows (x, m*d) and (k, d) => xd - mdk = 0 => x = mk
  return mk(
    `Find the value of x for which the matrix rows (x, ${signed(row1b)}) and (${signed(row2c)}, ${d}) is singular.`,
    signed(ans),
    [signed(-ans), frac(row1b + row2c, d), signed(ans + d)],
    [
      `A singular matrix has determinant 0.`,
      `${d}x − (${signed(row1b)})(${signed(row2c)}) = 0 gives ${d}x = ${signed(row1b * row2c)}, so x = ${signed(ans)}.`,
    ],
    (n) => signed(ans + n + 1),
    "Singular ⇔ det = 0 ⇔ no inverse.",
  );
};

const det3x3: Maker = (rng) => {
  const a1 = nonZero(rng, -3, 4);
  const a2 = nonZero(rng, -3, 4);
  const a3 = rng.int(-3, 4);
  const b1 = rng.int(-3, 4);
  const b2 = nonZero(rng, -3, 4);
  const b3 = rng.int(-3, 4);
  const c1 = rng.int(-3, 4);
  const c2 = rng.int(-3, 4);
  const c3 = nonZero(rng, -3, 4);
  const m1 = b2 * c3 - b3 * c2;
  const m2 = b1 * c3 - b3 * c1;
  const m3 = b1 * c2 - b2 * c1;
  const det = a1 * m1 - a2 * m2 + a3 * m3;
  const forgotMinus = a1 * m1 + a2 * m2 + a3 * m3;
  return withBoard(
    mk(
      `Evaluate the 3 × 3 determinant of the matrix with ${mat3([a1, a2, a3], [b1, b2, b3], [c1, c2, c3])}.`,
      signed(det),
      [signed(forgotMinus), signed(-det), signed(a1 * b2 * c3)],
      [
        `Expand along row 1 with signs (+, −, +): ${signed(a1)}M₁₁ − ${bracket(a2)}M₁₂ + ${bracket(a3)}M₁₃.`,
        `Minors: M₁₁ = ${signed(m1)}, M₁₂ = ${signed(m2)}, M₁₃ = ${signed(m3)}.`,
        `${signed(a1)}(${signed(m1)}) − ${bracket(a2)}(${signed(m2)}) + ${bracket(a3)}(${signed(m3)}) = ${signed(det)}.`,
      ],
      (k) => signed(det + k + 2),
      "Never forget the minus sign on the middle term of row 1: + a₁₁M₁₁ − a₁₂M₁₂ + a₁₃M₁₃.",
    ),
    {
      kind: "table",
      headers: ["Term", "Sign × Entry × Minor", "Contribution"],
      rows: [
        { c: ["1st", `+ ${bracket(a1)} × (${signed(b2)}×${bracket(c3)} − ${bracket(b3)}×${bracket(c2)})`, signed(a1 * m1)] },
        { c: ["2nd", `− ${bracket(a2)} × (${signed(b1)}×${bracket(c3)} − ${bracket(b3)}×${bracket(c1)})`, signed(-a2 * m2)] },
        { c: ["3rd", `+ ${bracket(a3)} × (${signed(b1)}×${bracket(c2)} − ${bracket(b2)}×${bracket(c1)})`, signed(a3 * m3)] },
        { c: ["Total", "Sum of terms", signed(det)], line: true, answer: true },
      ],
    },
  );
};

const det3x3Triangular: Maker = (rng) => {
  const d1 = nonZero(rng, -4, 5);
  const d2 = nonZero(rng, -4, 5);
  const d3 = nonZero(rng, -4, 5);
  const u1 = nonZero(rng, -5, 5);
  const u2 = nonZero(rng, -5, 5);
  const u3 = nonZero(rng, -5, 5);
  const det = d1 * d2 * d3;
  return mk(
    `Find the determinant of the upper-triangular matrix with ${mat3([d1, u1, u2], [0, d2, u3], [0, 0, d3])}.`,
    signed(det),
    [signed(d1 + d2 + d3), signed(-det), signed(d1 * d2 * d3 + u1)],
    [
      `Expand down column 1: only the top entry ${signed(d1)} is non-zero.`,
      `The determinant of any triangular matrix is the product of its leading diagonal: ${signed(d1)} × ${bracket(d2)} × ${bracket(d3)} = ${signed(det)}.`,
    ],
    (k) => signed(det + k + 3),
    "Quick trick: for any diagonal or triangular matrix, just multiply the leading diagonal entries.",
  );
};

const cramer2x2: Maker = (rng) => {
  const x = nonZero(rng, -4, 5);
  const y = nonZero(rng, -4, 5);
  const a = rng.pick([1, 2, 3]);
  const b = rng.pick([1, 2, -1, -2]);
  const c = rng.pick([2, 3, -1]);
  let d = rng.pick([1, 3, -2, 4]);
  if (a * d - b * c === 0) d += 1;
  const e = a * x + b * y;
  const f = c * x + d * y;
  const delta = a * d - b * c;
  const dx = e * d - b * f;
  const dy = a * f - e * c;
  const askX = rng.int(0, 1) === 0;
  const ans = askX ? x : y;
  return withBoard(
    mk(
      `Use Cramer's rule to find ${askX ? "x" : "y"} from ${lead(a, "x")}${term(b, "y")} = ${signed(e)} and ${lead(c, "x")}${term(d, "y")} = ${signed(f)}.`,
      signed(ans),
      [signed(askX ? y : x), signed(-ans), signed(askX ? dx : dy)],
      [
        `Δ = |${a}, ${signed(b)}; ${signed(c)}, ${signed(d)}| = ${signed(delta)}.`,
        askX
          ? `Replace the x-column with (${signed(e)}, ${signed(f)}): Δₓ = ${signed(e)}(${signed(d)}) − ${bracket(b)}(${signed(f)}) = ${signed(dx)}.`
          : `Replace the y-column with (${signed(e)}, ${signed(f)}): Δᵧ = ${signed(a)}(${signed(f)}) − ${bracket(e)}(${signed(c)}) = ${signed(dy)}.`,
        `${askX ? "x = Δₓ ÷ Δ" : "y = Δᵧ ÷ Δ"} = ${signed(askX ? dx : dy)} ÷ ${bracket(delta)} = ${signed(ans)}.`,
      ],
      (k) => signed(ans + k + 2),
      "Cramer's rule: replace the variable's own column with the RHS constants, then divide by Δ.",
    ),
    {
      kind: "table",
      headers: ["Determinant", "Formula", "Value"],
      rows: [
        { c: ["Δ", `${signed(a)}(${signed(d)}) − ${bracket(b)}(${signed(c)})`, signed(delta)] },
        {
          c: [
            askX ? "Δₓ" : "Δᵧ",
            askX ? `${signed(e)}(${signed(d)}) − ${bracket(b)}(${signed(f)})` : `${signed(a)}(${signed(f)}) − ${bracket(e)}(${signed(c)})`,
            signed(askX ? dx : dy),
          ],
        },
        { c: [askX ? "x = Δₓ/Δ" : "y = Δᵧ/Δ", `${signed(askX ? dx : dy)} ÷ ${bracket(delta)}`, signed(ans)], line: true, answer: true },
      ],
    },
  );
};

const adjoint2x2: Maker = (rng) => {
  const a = nonZero(rng, -5, 6);
  const b = nonZero(rng, -5, 6);
  const c = nonZero(rng, -5, 6);
  let d = nonZero(rng, -5, 6);
  if (d === a) d = a === 6 ? -2 : a + 1;
  return mk(
    `Find the adjoint matrix adj(A) of A = ${mat2(a, b, c, d)}.`,
    mat2(d, -b, -c, a),
    [mat2(d, -c, -b, a), mat2(a, -b, -c, d), mat2(-d, b, c, -a)],
    [
      `For a 2 × 2 matrix, swap the leading diagonal entries (${signed(a)} and ${signed(d)}).`,
      `Change the signs of the other two entries (${signed(b)} → ${signed(-b)}, ${signed(c)} → ${signed(-c)}).`,
      `So adj(A) = ${mat2(d, -b, -c, a)}.`,
    ],
    (k) => mat2(d + k, -b, -c, a),
    "2 × 2 adjoint quick trick: swap the main diagonal, negate the off-diagonal.",
  );
};

const cofactor3x3: Maker = (rng) => {
  const r1: [number, number, number] = [rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4)];
  const r2: [number, number, number] = [rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4)];
  const r3: [number, number, number] = [rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4)];
  const g = [r1, r2, r3];
  const i = rng.int(1, 3);
  const j = rng.int(1, 3);
  const rows = [0, 1, 2].filter((r) => r !== i - 1);
  const cols = [0, 1, 2].filter((c) => c !== j - 1);
  const minor = g[rows[0]][cols[0]] * g[rows[1]][cols[1]] - g[rows[0]][cols[1]] * g[rows[1]][cols[0]];
  const sign = (i + j) % 2 === 0 ? 1 : -1;
  const cof = sign * minor;
  return mk(
    `Find the cofactor C${i}${j} of the entry in row ${i}, column ${j} of the matrix with ${mat3(r1, r2, r3)}.`,
    signed(cof),
    [signed(-cof), signed(minor + 2), signed(g[i - 1][j - 1] * cof)],
    [
      `Delete row ${i} and column ${j} to get minor M${i}${j} = ${g[rows[0]][cols[0]]}(${signed(g[rows[1]][cols[1]])}) − ${bracket(g[rows[0]][cols[1]])}(${signed(g[rows[1]][cols[0]])}) = ${signed(minor)}.`,
      `Apply cofactor sign (−1)^(${i}+${j}) = ${sign > 0 ? "+1" : "−1"}: C${i}${j} = ${signed(cof)}.`,
    ],
    (k) => signed(cof + k + 3),
    "Cofactor Cᵢⱼ = (−1)ⁱ⁺ʲ Mᵢⱼ — do NOT multiply by the entry aᵢⱼ itself, and transpose the cofactor matrix to get adj(A).",
  );
};

const inverse2x2: Maker = (rng) => {
  // Construct a clean determinant in {±1, ±2, ±3, ±4}
  const presets: readonly [number, number, number, number][] = [
    [3, 2, 1, 1], // det 1
    [4, 3, 1, 1], // det 1
    [2, 1, 3, 2], // det 1
    [5, 2, 2, 1], // det 1
    [3, 1, 1, 1], // det 2
    [4, 2, 1, 1], // det 2
    [2, -1, 1, 1], // det 3
    [5, 1, 2, 1], // det 3
    [3, -1, 1, 1], // det 4
    [1, 2, 2, 3], // det -1
  ];
  const [a, b, c, d] = rng.pick(presets);
  const flipSign = rng.int(0, 1) === 1 ? -1 : 1;
  const A = a * flipSign;
  const B = b * flipSign;
  const C = c * flipSign;
  const D = d * flipSign;
  const det = A * D - B * C;
  const ans = mat2s(frac(D, det), frac(-B, det), frac(-C, det), frac(A, det));
  const forgotDet = mat2(D, -B, -C, A);
  const wrongSign = mat2s(frac(-D, det), frac(B, det), frac(C, det), frac(-A, det));
  const noSwap = mat2s(frac(A, det), frac(-B, det), frac(-C, det), frac(D, det));
  return mk(
    `Find the inverse A⁻¹ of A = ${mat2(A, B, C, D)}.`,
    ans,
    [forgotDet, wrongSign, noSwap].filter((x) => x !== ans),
    [
      `det(A) = (${signed(A)})(${signed(D)}) − (${signed(B)})(${signed(C)}) = ${signed(det)}.`,
      `adj(A) = ${mat2(D, -B, -C, A)}.`,
      `A⁻¹ = (1 ÷ ${bracket(det)}) adj(A) = ${ans}.`,
    ],
    (k) => mat2s(frac(D + k, det), frac(-B, det), frac(-C, det), frac(A, det)),
    "A⁻¹ = (1/det A) × adj(A). Quick check: multiply A × A⁻¹ — you must get I.",
  );
};

const matrixSolveSim: Maker = (rng) => {
  // Use unimodular (det = ±1) or det = 2 systems so matrix inverse arithmetic stays crisp
  const presets: readonly [number, number, number, number][] = [
    [2, 1, 1, 1],
    [3, 2, 1, 1],
    [3, 1, 2, 1],
    [2, 3, 1, 2],
    [4, 3, 1, 1],
    [1, 2, 1, 3],
  ];
  const [a, b, c, d] = rng.pick(presets);
  const x = nonZero(rng, -4, 5);
  const y = nonZero(rng, -4, 5);
  const e = a * x + b * y;
  const f = c * x + d * y;
  const det = a * d - b * c;
  return withBoard(
    mk(
      `Solve the matrix equation AX = B where A = ${mat2(a, b, c, d)} and B is the column (${signed(e)}, ${signed(f)}).`,
      `x = ${signed(x)}, y = ${signed(y)}`,
      [`x = ${signed(y)}, y = ${signed(x)}`, `x = ${signed(-x)}, y = ${signed(-y)}`, `x = ${signed(x + 1)}, y = ${signed(y - 1)}`],
      [
        `det(A) = ${a}(${d}) − ${b}(${c}) = ${signed(det)}.`,
        `A⁻¹ = ${mat2(d, -b, -c, a)}${det === 1 ? "" : ` ÷ ${signed(det)}`}.`,
        `X = A⁻¹B gives x = (${d}×${bracket(e)} − ${b}×${bracket(f)}) ÷ ${signed(det)} = ${signed(x)} and y = (−${c}×${bracket(e)} + ${a}×${bracket(f)}) ÷ ${signed(det)} = ${signed(y)}.`,
      ],
      (k) => `x = ${signed(x + k + 1)}, y = ${signed(y)}`,
      "Always multiply on the LEFT by A⁻¹: AX = B ⇒ X = A⁻¹B (never BA⁻¹).",
    ),
    {
      kind: "table",
      headers: ["Step", "Working", "Result"],
      rows: [
        { c: ["1. det(A)", `${a}×${d} − ${b}×${c}`, signed(det)] },
        { c: ["2. A⁻¹", `adj(A) ÷ ${signed(det)}`, mat2(d, -b, -c, a)] },
        { c: ["3. X = A⁻¹B", "Multiply A⁻¹ × column B", `(${signed(x)}, ${signed(y)})`], line: true, answer: true },
      ],
    },
  );
};

const C3: SyllabusChapter = {
  n: 3,
  title: "Determinants",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Determinants of order two", makers: [det2x2, singular2x2] },
    { title: "Third order determinants", makers: [det3x3, det3x3Triangular] },
    { title: "Simultaneous equations", makers: [cramer2x2] },
    { title: "The adjoint matrix", makers: [adjoint2x2, cofactor3x3] },
    { title: "The inverse of a square matrix", makers: [inverse2x2] },
    { title: "Matrix method for solving simultaneous linear equations", makers: [matrixSolveSim] },
  ],
};

// ---------------- Chapter 4: Linear transformation ----------------

const linearImage: Maker = (rng) => {
  const a = nonZero(rng, -3, 4);
  const b = rng.int(-3, 4);
  const c = rng.int(-3, 4);
  const d = nonZero(rng, -3, 4);
  const x = nonZero(rng, -4, 5);
  const y = nonZero(rng, -4, 5);
  const ix = a * x + b * y;
  const iy = c * x + d * y;
  return mk(
    `A linear transformation has matrix M = ${mat2(a, b, c, d)}. Find the image of (${signed(x)}, ${signed(y)}).`,
    `(${signed(ix)}, ${signed(iy)})`,
    [`(${signed(iy)}, ${signed(ix)})`, `(${signed(a * x + c * y)}, ${signed(b * x + d * y)})`, `(${signed(x + a)}, ${signed(y + d)})`],
    [
      `Multiply M by the column vector (${signed(x)}, ${signed(y)}).`,
      `x′ = ${signed(a)}(${signed(x)}) + ${bracket(b)}(${signed(y)}) = ${signed(ix)}; y′ = ${signed(c)}(${signed(x)}) + ${bracket(d)}(${signed(y)}) = ${signed(iy)}.`,
    ],
    (k) => `(${signed(ix + k + 1)}, ${signed(iy)})`,
    "Every linear transformation fixes the origin (0, 0) and maps column (x, y) to M(x, y).",
  );
};

const areaScaleFactor: Maker = (rng) => {
  const a = rng.pick([2, 3, 4, -2]);
  const b = rng.pick([0, 1, -1]);
  const c = rng.pick([1, 2]);
  let d = rng.pick([2, 3, -1]);
  if (a * d - b * c === 0) d += 1;
  const det = a * d - b * c;
  const sf = Math.abs(det);
  const area = rng.pick([3, 4, 5, 6, 8]);
  const newArea = sf * area;
  return mk(
    `A shape of area ${area} square units is transformed by M = ${mat2(a, b, c, d)}. Find the area of its image.`,
    `${newArea} square units`,
    [`${area + sf} square units`, `${sf} square units`, `${area * (Math.abs(a) + Math.abs(d))} square units`],
    [
      `Area scale factor = |det(M)| = |${signed(a)}(${signed(d)}) − ${bracket(b)}(${signed(c)})| = |${signed(det)}| = ${sf}.`,
      `Image area = ${area} × ${sf} = ${newArea} square units.`,
    ],
    (k) => `${newArea + k + 2} square units`,
    "Image area = |det M| × original area. A negative determinant means orientation is reversed, not negative area.",
  );
};

const rotationMaker: Maker = (rng) => {
  const x = nonZero(rng, -5, 6);
  let y = nonZero(rng, -5, 6);
  if (Math.abs(y) === Math.abs(x)) y = x === 6 ? 2 : x + 1;
  const cases = [
    { label: "90° anticlockwise", m: mat2(0, -1, 1, 0), ix: -y, iy: x },
    { label: "90° clockwise (270° anticlockwise)", m: mat2(0, 1, -1, 0), ix: y, iy: -x },
    { label: "180°", m: mat2(-1, 0, 0, -1), ix: -x, iy: -y },
  ];
  const pickCase = rng.pick(cases);
  return mk(
    `Find the image of (${signed(x)}, ${signed(y)}) under a rotation of ${pickCase.label} about the origin.`,
    `(${signed(pickCase.ix)}, ${signed(pickCase.iy)})`,
    [`(${signed(-pickCase.ix)}, ${signed(-pickCase.iy)})`, `(${signed(pickCase.iy)}, ${signed(pickCase.ix)})`, `(${signed(x)}, ${signed(-y)})`],
    [
      `Rotation matrix for ${pickCase.label} is ${pickCase.m}.`,
      `Applying it to (${signed(x)}, ${signed(y)}) gives (${signed(pickCase.ix)}, ${signed(pickCase.iy)}).`,
    ],
    (k) => `(${signed(pickCase.ix + k + 1)}, ${signed(pickCase.iy)})`,
    "General anticlockwise rotation by θ has matrix rows (cos θ, −sin θ) and (sin θ, cos θ).",
  );
};

const reflectionMaker: Maker = (rng) => {
  const x = nonZero(rng, -6, 6);
  let y = nonZero(rng, -6, 6);
  if (Math.abs(y) === Math.abs(x)) y = x === 6 ? 1 : x + 1;
  const cases = [
    { line: "the x-axis", m: mat2(1, 0, 0, -1), ix: x, iy: -y },
    { line: "the y-axis", m: mat2(-1, 0, 0, 1), ix: -x, iy: y },
    { line: "the line y = x", m: mat2(0, 1, 1, 0), ix: y, iy: x },
    { line: "the line y = −x", m: mat2(0, -1, -1, 0), ix: -y, iy: -x },
  ];
  const c = rng.pick(cases);
  return mk(
    `Find the image of (${signed(x)}, ${signed(y)}) under reflection in ${c.line}.`,
    `(${signed(c.ix)}, ${signed(c.iy)})`,
    [`(${signed(-c.ix)}, ${signed(-c.iy)})`, `(${signed(c.iy)}, ${signed(c.ix)})`, `(${signed(-x)}, ${signed(-y)})`],
    [
      `The reflection matrix in ${c.line} is ${c.m}.`,
      `Multiplying by (${signed(x)}, ${signed(y)}) gives (${signed(c.ix)}, ${signed(c.iy)}).`,
    ],
    (k) => `(${signed(c.ix + k + 1)}, ${signed(c.iy)})`,
    "Every reflection matrix has determinant −1 because reflection reverses orientation while keeping area.",
  );
};

const enlargementMaker: Maker = (rng) => {
  const k = rng.pick([2, 3, 4, -2, -3]);
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const x = nonZero(rng, -5, 5);
    const y = nonZero(rng, -5, 5);
    return mk(
      `Find the image of (${signed(x)}, ${signed(y)}) under an enlargement with centre (0, 0) and scale factor ${signed(k)}.`,
      `(${signed(k * x)}, ${signed(k * y)})`,
      [`(${signed(x + k)}, ${signed(y + k)})`, `(${signed(k * x)}, ${signed(y)})`, `(${signed(-k * x)}, ${signed(-k * y)})`],
      [
        `The enlargement matrix is ${mat2(k, 0, 0, k)}.`,
        `Multiply both coordinates by ${signed(k)}: (${signed(k * x)}, ${signed(k * y)}).`,
      ],
      (n) => `(${signed(k * x + n + 1)}, ${signed(k * y)})`,
      "Enlargement with scale factor k multiplies every length by |k| and every area by k².",
    );
  }
  const area = rng.pick([2, 3, 5, 7]);
  return mk(
    `A triangle of area ${area} cm² undergoes an enlargement of scale factor ${signed(k)} about the origin. Find the new area.`,
    `${area * k * k} cm²`,
    [`${area * Math.abs(k)} cm²`, `${area + k * k} cm²`, `${k * k} cm²`],
    [
      `Matrix M = ${mat2(k, 0, 0, k)} has determinant k² = ${k * k}.`,
      `Image area = ${area} × ${k * k} = ${area * k * k} cm².`,
    ],
    (n) => `${area * k * k + n + 2} cm²`,
    "For enlargement, area scales by k², never just k.",
  );
};

const stretchMaker: Maker = (rng) => {
  const k = rng.pick([2, 3, 4, 5]);
  const alongX = rng.int(0, 1) === 0;
  const x = nonZero(rng, -4, 5);
  let y = nonZero(rng, -4, 5);
  if (y === x) y = x === 5 ? 1 : x + 1;
  const ix = alongX ? k * x : x;
  const iy = alongX ? y : k * y;
  const m = alongX ? mat2(k, 0, 0, 1) : mat2(1, 0, 0, k);
  return mk(
    `Find the image of (${signed(x)}, ${signed(y)}) under a one-way stretch of scale factor ${k} parallel to the ${alongX ? "x-axis (y-axis invariant)" : "y-axis (x-axis invariant)"}.`,
    `(${signed(ix)}, ${signed(iy)})`,
    [`(${signed(alongX ? x : k * x)}, ${signed(alongX ? k * y : y)})`, `(${signed(k * x)}, ${signed(k * y)})`, `(${signed(x + k)}, ${signed(y)})`],
    [
      `Stretch matrix parallel to the ${alongX ? "x-axis" : "y-axis"} is ${m}.`,
      `Only the ${alongX ? "x" : "y"}-coordinate is multiplied by ${k}: (${signed(ix)}, ${signed(iy)}).`,
    ],
    (n) => `(${signed(ix + n + 1)}, ${signed(iy)})`,
    "Stretch parallel to the x-axis leaves the y-axis invariant: multiply x by k, keep y unchanged.",
  );
};

const shearMaker: Maker = (rng) => {
  const k = nonZero(rng, -4, 4);
  const alongX = rng.int(0, 1) === 0;
  const x = nonZero(rng, -4, 5);
  const y = nonZero(rng, -4, 5);
  const ix = alongX ? x + k * y : x;
  const iy = alongX ? y : y + k * x;
  const m = alongX ? mat2(1, k, 0, 1) : mat2(1, 0, k, 1);
  return mk(
    `Find the image of (${signed(x)}, ${signed(y)}) under a shear of factor ${signed(k)} parallel to the ${alongX ? "x-axis (x-axis invariant)" : "y-axis (y-axis invariant)"}.`,
    `(${signed(ix)}, ${signed(iy)})`,
    [`(${signed(alongX ? x : x + k * y)}, ${signed(alongX ? y + k * x : y)})`, `(${signed(x + k)}, ${signed(y)})`, `(${signed(k * x)}, ${signed(k * y)})`],
    [
      `The shear matrix is ${m} (determinant = 1, so area is unchanged).`,
      alongX
        ? `x′ = ${signed(x)} + ${bracket(k)}(${signed(y)}) = ${signed(ix)}, y′ = ${signed(y)}.`
        : `x′ = ${signed(x)}, y′ = ${signed(y)} + ${bracket(k)}(${signed(x)}) = ${signed(iy)}.`,
    ],
    (n) => `(${signed(ix + n + 2)}, ${signed(iy)})`,
    "A shear always has determinant 1, so it preserves area while sliding points parallel to the invariant line.",
  );
};

const combinedTransform: Maker = (rng) => {
  const k = rng.pick([2, 3, -2]);
  // M1 = rotation 90° anticlockwise [[0,-1],[1,0]], M2 = stretch x by k [[k,0],[0,1]]
  // T2 followed by T1 => M1 M2 = [[0, -1], [k, 0]]; wrong order M2 M1 = [[0, -k], [1, 0]]
  const mode = rng.int(0, 1);
  if (mode === 0) {
    return withBoard(
      mk(
        `Transformation T₂ is a stretch parallel to the x-axis by factor ${signed(k)} (matrix M₂ = ${mat2(k, 0, 0, 1)}), followed by T₁, a 90° anticlockwise rotation (matrix M₁ = ${mat2(0, -1, 1, 0)}). Find the single matrix for T₂ followed by T₁.`,
        mat2(0, -1, k, 0),
        [mat2(0, -k, 1, 0), mat2(k, -1, 1, 1), mat2(0, 1, -k, 0)],
        [
          `“T₂ followed by T₁” means apply M₂ first, then M₁ on the left: M = M₁M₂.`,
          `M₁M₂ = ${mat2(0, -1, 1, 0)} × ${mat2(k, 0, 0, 1)} = ${mat2(0, -1, k, 0)}.`,
        ],
        (n) => mat2(0, -1, k + n, 0),
        "Read combined transformations right to left: first T₂, then T₁ gives M₁M₂.",
      ),
      {
        kind: "table",
        headers: ["Order", "Matrix product", "Result"],
        rows: [
          { c: ["T₂ then T₁ (right)", "M₁ × M₂", mat2(0, -1, k, 0)], answer: true },
          { c: ["T₁ then T₂ (trap)", "M₂ × M₁", mat2(0, -k, 1, 0)] },
        ],
      },
    );
  }
  // Inverse mapping: find pre-image (x, y) mapped to (u, v) by M = [[2,1],[1,1]] (det = 1)
  const x = nonZero(rng, -4, 5);
  const y = nonZero(rng, -4, 5);
  const u = 2 * x + y;
  const v = x + y;
  return mk(
    `Under the transformation M = rows (2, 1) and (1, 1), the image of point P is (${signed(u)}, ${signed(v)}). Find P using the inverse mapping M⁻¹.`,
    `(${signed(x)}, ${signed(y)})`,
    [`(${signed(2 * u + v)}, ${signed(u + v)})`, `(${signed(y)}, ${signed(x)})`, `(${signed(-x)}, ${signed(-y)})`],
    [
      `det(M) = 2(1) − 1(1) = 1, so M⁻¹ = rows (1, −1) and (−1, 2).`,
      `P = M⁻¹(${signed(u)}, ${signed(v)}) = (${signed(u)} − ${bracket(v)}, −${bracket(u)} + 2×${bracket(v)}) = (${signed(x)}, ${signed(y)}).`,
    ],
    (n) => `(${signed(x + n + 1)}, ${signed(y)})`,
    "To reverse a transformation and find the pre-image, apply the inverse matrix M⁻¹.",
  );
};

const C4: SyllabusChapter = {
  n: 4,
  title: "Linear transformation",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Transformations", makers: [linearImage, areaScaleFactor] },
    { title: "Rotation", makers: [rotationMaker] },
    { title: "Reflection", makers: [reflectionMaker] },
    { title: "Enlargement", makers: [enlargementMaker] },
    { title: "Stretch", makers: [stretchMaker] },
    { title: "Shear", makers: [shearMaker] },
    { title: "Combination of transformations and inverse mapping", makers: [combinedTransform] },
  ],
};

// ---------------- Chapter 5: Partial fractions ----------------

const combinePartialFractions: Maker = (rng) => {
  const [a, b] = orderedPair(rng, -4, 4);
  const A = nonZero(rng, -4, 5);
  const B = nonZero(rng, -4, 5);
  // A/(x - a) + B/(x - b) = [(A+B)x - (Ab + Ba)] / [(x-a)(x-b)]
  const px = A + B;
  const q = -(A * b + B * a);
  const numStr = lin(px, q);
  const wrongCross = lin(px, -(A * a + B * b));
  const wrongSign = lin(A - B, -(A * b - B * a));
  const bOp = B > 0 ? `+ ${B}` : `− ${Math.abs(B)}`;
  return mk(
    `Express ${signed(A)}/${linFac(a)} ${bOp}/${linFac(b)} as a single fraction.`,
    `(${numStr}) ÷ [${linFac(a)}${linFac(b)}]`,
    [
      `(${wrongCross === numStr ? lin(px + 1, q) : wrongCross}) ÷ [${linFac(a)}${linFac(b)}]`,
      `(${wrongSign === numStr ? lin(px, q + 2) : wrongSign}) ÷ [${linFac(a)}${linFac(b)}]`,
      `${signed(A + B)} ÷ [${linFac(a)}${linFac(b)}]`,
    ],
    [
      `Common denominator is ${linFac(a)}${linFac(b)}.`,
      `Numerator = ${signed(A)}${linFac(b)} ${bOp}${linFac(a)} = ${numStr}.`,
    ],
    (k) => `(${lin(px, q + k + 1)}) ÷ [${linFac(a)}${linFac(b)}]`,
    "Combining fractions is the reverse of partial fractions — use it to check your splits!",
  );
};

const splitSetupSum: Maker = (rng) => {
  const [a, b] = orderedPair(rng, -4, 4);
  const A = nonZero(rng, -4, 5);
  const B = nonZero(rng, -4, 5);
  const px = A + B;
  const q = -(A * b + B * a);
  return mk(
    `Given (${lin(px, q)}) ÷ [${linFac(a)}${linFac(b)}] ≡ A/${linFac(a)} + B/${linFac(b)}, find A + B.`,
    signed(px),
    [signed(q), signed(A - B), signed(px + a + b)],
    [
      `Clear denominators: ${lin(px, q)} ≡ A${linFac(b)} + B${linFac(a)} = (A + B)x − (${signed(b)}A + ${signed(a)}B).`,
      `Comparing coefficients of x directly gives A + B = ${signed(px)}.`,
    ],
    (k) => signed(px + k + 2),
    "Equating coefficients of x is an instant shortcut for finding A + B.",
  );
};

const partialFractionTypes: Maker = facts([
  {
    q: "What is the correct partial fraction form for (2x + 3) ÷ [(x − 1)(x + 2)²]?",
    a: "A/(x − 1) + B/(x + 2) + C/(x + 2)²",
    w: [
      "A/(x − 1) + B/(x + 2)²",
      "A/(x − 1) + (Bx + C)/(x + 2)²",
      "A/(x − 1) + B/(x + 2)",
    ],
    why: "A repeated linear factor (x + 2)² needs BOTH a power-1 term and a power-2 term.",
  },
  {
    q: "What is the correct partial fraction form for (x + 5) ÷ [(x − 2)(x² + 4)]?",
    a: "A/(x − 2) + (Bx + C)/(x² + 4)",
    w: [
      "A/(x − 2) + B/(x² + 4)",
      "A/(x − 2) + B/(x + 2) + C/(x − 2)",
      "(Ax + B)/(x − 2) + C/(x² + 4)",
    ],
    why: "An irreducible quadratic factor (x² + 4) takes a linear numerator Bx + C.",
  },
  {
    q: "Before splitting (x² + 3x + 1) ÷ [(x − 1)(x + 2)] into partial fractions, what must you do first?",
    a: "Divide the numerator by the denominator because the fraction is improper",
    w: [
      "Write A/(x − 1) + B/(x + 2) directly",
      "Multiply top and bottom by x",
      "Differentiate the numerator",
    ],
    why: "Degree of top (2) ≥ degree of bottom (2), so it is improper: divide first to get a quotient plus a proper fraction.",
  },
  {
    q: "Which of the following is a proper rational fraction?",
    a: "(3x + 1) ÷ (x² − 4)",
    w: ["(x² + 1) ÷ (x² − 4)", "(x³ − 2) ÷ (x² + 1)", "(2x − 5) ÷ (x + 3)"],
    why: "A fraction is proper when the degree of the numerator is strictly less than the degree of the denominator.",
  },
]);

const pfDistinctLinear: Maker = (rng) => {
  const [a, b] = orderedPair(rng, -4, 4);
  const A = nonZero(rng, -5, 5);
  let B = nonZero(rng, -5, 5);
  if (B === A) B = A === 5 ? -2 : A + 1;
  const px = A + B;
  const q = -(A * b + B * a);
  const askA = rng.int(0, 1) === 0;
  const ans = askA ? A : B;
  const other = askA ? B : A;
  const root = askA ? a : b;
  const otherRoot = askA ? b : a;
  return withBoard(
    mk(
      `Split (${lin(px, q)}) ÷ [${linFac(a)}${linFac(b)}] into A/${linFac(a)} + B/${linFac(b)}. Find ${askA ? "A" : "B"}.`,
      signed(ans),
      [signed(other), signed(-ans), signed(px * root + q)],
      [
        `Cover-up method: hide ${linFac(root)} and substitute x = ${signed(root)} into the remaining expression.`,
        `${askA ? "A" : "B"} = (${signed(px)}(${signed(root)})${term(q)}) ÷ (${signed(root)} − ${bracket(otherRoot)}) = ${signed(px * root + q)} ÷ ${bracket(root - otherRoot)} = ${signed(ans)}.`,
      ],
      (k) => signed(ans + k + 2),
      "Cover-up trick: hide the factor under your constant and plug its root into everything else.",
    ),
    {
      kind: "table",
      headers: ["Constant", "Substitute", "Value"],
      rows: [
        { c: ["A", `x = ${signed(a)}`, signed(A)], answer: askA },
        { c: ["B", `x = ${signed(b)}`, signed(B)], answer: !askA },
      ],
    },
  );
};

const pfLinearAndQuadratic: Maker = (rng) => {
  const a = rng.pick([1, 2, -1, -2]);
  const c = rng.pick([1, 2, 4]);
  const A = nonZero(rng, -3, 4);
  const B = nonZero(rng, -3, 4);
  const C = rng.int(-3, 4);
  // A(x² + c) + (Bx + C)(x - a) = (A+B)x² + (C - aB)x + (Ac - aC)
  const c2 = A + B;
  const c1 = C - a * B;
  const c0 = A * c - a * C;
  const ask = rng.pick(["A", "B", "C"] as const);
  const ans = ask === "A" ? A : ask === "B" ? B : C;
  const others = [A, B, C, -ans, c2].filter((v) => v !== ans);
  return mk(
    `(${quad(c2, c1, c0)}) ÷ [${linFac(a)}(x² + ${c})] ≡ A/${linFac(a)} + (Bx + C)/(x² + ${c}). Find ${ask}.`,
    signed(ans),
    others.slice(0, 3).map(signed),
    [
      `Clear denominators: ${quad(c2, c1, c0)} ≡ A(x² + ${c}) + (Bx + C)${linFac(a)}.`,
      `Put x = ${signed(a)}: ${signed(c2 * a * a + c1 * a + c0)} = A(${a * a + c}), so A = ${signed(A)}.`,
      `Equate x² terms: A + B = ${signed(c2)} ⇒ B = ${signed(B)}. Equate constants: ${c}A − ${bracket(a)}C = ${signed(c0)} ⇒ C = ${signed(C)}.`,
    ],
    (k) => signed(ans + k + 3),
    "Find A first by putting the linear root, then match coefficients of x² and the constant term to get B and C.",
  );
};

const pfRepeatedLinear: Maker = (rng) => {
  const a = nonZero(rng, -4, 4);
  const A = nonZero(rng, -4, 5);
  let B = nonZero(rng, -5, 5);
  if (B === A) B = A === 5 ? -2 : A + 1;
  // A/(x - a) + B/(x - a)² = (Ax + (B - Aa)) / (x - a)²
  const q = B - A * a;
  const askB = rng.int(0, 1) === 0;
  const ans = askB ? B : A;
  return withBoard(
    mk(
      `(${lin(A, q)}) ÷ ${linFac(a)}² ≡ A/${linFac(a)} + B/${linFac(a)}². Find ${askB ? "B" : "A"}.`,
      signed(ans),
      [signed(askB ? A : B), signed(-ans), signed(q)],
      [
        `Multiply by ${linFac(a)}²: ${lin(A, q)} ≡ A${linFac(a)} + B.`,
        `Put x = ${signed(a)}: B = ${signed(A)}(${signed(a)})${term(q)} = ${signed(B)}.`,
        `Compare x-coefficients: A = ${signed(A)}.`,
      ],
      (k) => signed(ans + k + 2),
      "For a repeated factor (x − a)², cover-up gives the highest-power numerator B immediately; compare coefficients for A.",
    ),
    {
      kind: "table",
      headers: ["Step", "Equation", "Constant"],
      rows: [
        { c: [`Put x = ${signed(a)}`, `${signed(A)}(${signed(a)})${term(q)} = B`, `B = ${signed(B)}`], answer: askB },
        { c: ["Compare x", `A = ${signed(A)}`, `A = ${signed(A)}`], answer: !askB },
      ],
    },
  );
};

const pfImproper: Maker = (rng) => {
  const Q = rng.pick([1, 2, 3]);
  const [a, b] = orderedPair(rng, -3, 3);
  const A = nonZero(rng, -3, 4);
  const B = nonZero(rng, -3, 4);
  // Q + A/(x-a) + B/(x-b) = [Q(x² - (a+b)x + ab) + (A+B)x - (Ab+Ba)] / [(x-a)(x-b)]
  const c2 = Q;
  const c1 = -Q * (a + b) + A + B;
  const c0 = Q * a * b - (A * b + B * a);
  const askQ = rng.int(0, 1) === 0;
  const ans = askQ ? Q : A;
  return mk(
    `(${quad(c2, c1, c0)}) ÷ [${linFac(a)}${linFac(b)}] ≡ Q + A/${linFac(a)} + B/${linFac(b)}. Find ${askQ ? "Q" : "A"}.`,
    signed(ans),
    [signed(askQ ? A : Q), signed(B), signed(-ans)],
    [
      `The degree of the top (2) equals the degree of the bottom (2), so divide leading terms: Q = ${Q}.`,
      `Remainder numerator: (${quad(c2, c1, c0)}) − ${Q}(${quad(1, -(a + b), a * b)}) = ${lin(A + B, -(A * b + B * a))}.`,
      `Put x = ${signed(a)} in the remainder: A(${signed(a - b)}) = ${signed(A * (a - b))}, so A = ${signed(A)}.`,
    ],
    (k) => signed(ans + k + 2),
    "When degrees match (both quadratic), the constant quotient Q is simply the ratio of the leading coefficients.",
  );
};

const C5: SyllabusChapter = {
  n: 5,
  title: "Partial fractions",
  term: 1,
  world: "football",
  sections: [
    { title: "Partial and compound fractions", makers: [combinePartialFractions] },
    { title: "Splitting a fraction", makers: [splitSetupSum] },
    { title: "Types of partial fractions", makers: [partialFractionTypes] },
    { title: "Non-repeated linear factors at the denominator", makers: [pfDistinctLinear] },
    { title: "Other non-repeated factors at the denominator", makers: [pfLinearAndQuadratic] },
    { title: "Repeated factors at the denominator", makers: [pfRepeatedLinear] },
    { title: "Improper fractions", makers: [pfImproper] },
  ],
};

// ---------------- Chapter 6: Integration ----------------

const antiderivativePoly: Maker = (rng) => {
  const n = rng.pick([2, 3, 4]);
  const a = rng.pick([1, 2, 3, 4]);
  const b = nonZero(rng, -5, 5);
  const coeff = a * (n + 1);
  // ∫ (a(n+1) x^n + b) dx = a x^(n+1) + bx + c
  const ans = `${lead(a, `x${sup(n + 1)}`)}${term(b, "x")} + c`;
  const forgotDiv = `${lead(coeff, `x${sup(n + 1)}`)}${term(b, "x")} + c`;
  const diffTrap = `${lead(coeff * n, `x${sup(n - 1)}`)} + c`;
  const noConst = `${lead(a, `x${sup(n + 1)}`)}${term(b, "x")}`;
  return mk(
    `Find an indefinite integral (anti-derivative): ∫ (${lead(coeff, `x${sup(n)}`)}${term(b)}) dx.`,
    ans,
    [forgotDiv, diffTrap, noConst],
    [
      `Raise each power of x by 1 and divide by the new power: ${coeff}x${sup(n + 1)} ÷ ${n + 1} = ${lead(a, `x${sup(n + 1)}`)}.`,
      `The integral of ${signed(b)} is ${lead(b, "x")}. Add the constant of integration + c.`,
    ],
    (k) => `${lead(a + k, `x${sup(n + 1)}`)}${term(b, "x")} + c`,
    "Integration reverses differentiation — differentiate your answer to verify every coefficient.",
  );
};

const findConstantC: Maker = (rng) => {
  const a = rng.pick([1, 2, 3]);
  const b = nonZero(rng, -4, 4);
  const x0 = rng.pick([1, 2, -1]);
  const cVal = nonZero(rng, -6, 8);
  const y0 = a * x0 * x0 + b * x0 + cVal;
  return mk(
    `A curve has dy/dx = ${lin(2 * a, b)} and passes through (${signed(x0)}, ${signed(y0)}). Find the equation of the curve.`,
    `y = ${quad(a, b, cVal)}`,
    [`y = ${quad(a, b, y0)}`, `y = ${quad(2 * a, b, cVal)}`, `y = ${quad(a, b, -cVal)}`],
    [
      `Integrate: y = ${lead(a, "x²")}${term(b, "x")} + c.`,
      `Substitute (${signed(x0)}, ${signed(y0)}): ${signed(y0)} = ${signed(a * x0 * x0 + b * x0)} + c, so c = ${signed(cVal)}.`,
    ],
    (k) => `y = ${quad(a, b, cVal + k + 1)}`,
    "Plug the given point into y = F(x) + c to solve for c — c is NOT simply the y-coordinate unless x = 0.",
  );
};

const standardIntegrals: Maker = (rng) => {
  const k = rng.pick([2, 3, 4, 5]);
  const kind = rng.int(0, 3);
  if (kind === 0) {
    return mk(
      `Find ∫ ${k} sin x dx.`,
      `−${k} cos x + c`,
      [`${k} cos x + c`, `−${k} sin x + c`, `(1/${k}) cos x + c`],
      [`∫ sin x dx = −cos x + c (since d(cos x)/dx = −sin x).`, `Multiply by ${k}: −${k} cos x + c.`],
      (n) => `−${k + n} cos x + c`,
      "Careful with signs: ∫ sin x dx = −cos x + c, while ∫ cos x dx = +sin x + c.",
    );
  }
  if (kind === 1) {
    return mk(
      `Find ∫ (${k}/x) dx (x > 0).`,
      `${k} ln x + c`,
      [`−${k}/x² + c`, `ln(${k}x) + c`, `${k}x + c`],
      [`The power rule fails at x⁻¹; its standard integral is ln|x| + c.`, `So ∫ (${k}/x) dx = ${k} ln x + c.`],
      (n) => `${k + n} ln x + c`,
      "Remember ∫ (1/x) dx = ln|x| + c — never try to divide by 0 with the power rule!",
    );
  }
  if (kind === 2) {
    return mk(
      `Find ∫ ${k} sec² x dx.`,
      `${k} tan x + c`,
      [`−${k} tan x + c`, `${k} sec x + c`, `${k} sec³ x ÷ 3 + c`],
      [`d(tan x)/dx = sec² x.`, `Therefore ∫ ${k} sec² x dx = ${k} tan x + c.`],
      (n) => `${k + n} tan x + c`,
      "Spot derivatives of standard trig functions: sec² x comes from tan x.",
    );
  }
  return mk(
    `Find ∫ ${k} e^x dx.`,
    `${k} e^x + c`,
    [`${k} x e^(x − 1) + c`, `e^(${k}x) + c`, `(${k}/x) e^x + c`],
    [`e^x is its own derivative and integral.`, `So ∫ ${k} e^x dx = ${k} e^x + c.`],
    (n) => `${k + n} e^x + c`,
    "e^x stays e^x under both differentiation and integration.",
  );
};

const integralLinearSub: Maker = (rng) => {
  const a = rng.pick([2, 3, 4, 5]);
  const b = nonZero(rng, -5, 5);
  const expr = lin(a, b);
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const n = rng.pick([3, 4, 5]);
    const denom = a * (n + 1);
    return mk(
      `Find ∫ (${expr})${sup(n)} dx.`,
      `(${expr})${sup(n + 1)} ÷ ${denom} + c`,
      [
        `(${expr})${sup(n + 1)} ÷ ${n + 1} + c`,
        `${a}(${expr})${sup(n + 1)} ÷ ${n + 1} + c`,
        `${n * a}(${expr})${sup(n - 1)} + c`,
      ],
      [
        `Raise the bracket power to ${n + 1} and divide by BOTH the new power (${n + 1}) and the x-coefficient (${a}).`,
        `Denominator = ${a} × ${n + 1} = ${denom}: (${expr})${sup(n + 1)} ÷ ${denom} + c.`,
      ],
      (k) => `(${expr})${sup(n + 1)} ÷ ${denom + k} + c`,
      "Quick trick for ∫ f(ax + b) dx: integrate normally, then divide by a (the coefficient of x).",
    );
  }
  if (kind === 1) {
    return mk(
      `Find ∫ cos(${expr}) dx.`,
      `(1/${a}) sin(${expr}) + c`,
      [`−(1/${a}) sin(${expr}) + c`, `${a} sin(${expr}) + c`, `sin(${expr}) + c`],
      [`∫ cos u du = sin u + c.`, `Divide by the x-coefficient ${a}: (1/${a}) sin(${expr}) + c.`],
      (k) => `(1/${a + k}) sin(${expr}) + c`,
      "When differentiating you multiply by a; when integrating you DIVIDE by a.",
    );
  }
  return mk(
    `Find ∫ e^(${expr}) dx.`,
    `(1/${a}) e^(${expr}) + c`,
    [`${a} e^(${expr}) + c`, `e^(${expr}) + c`, `(1/${Math.abs(b) + a}) e^(${expr}) + c`],
    [`∫ e^u du = e^u + c.`, `Divide by a = ${a}: (1/${a}) e^(${expr}) + c.`],
    (k) => `(1/${a + k}) e^(${expr}) + c`,
    "∫ e^(ax + b) dx = (1/a) e^(ax + b) + c.",
  );
};

const integralLogForm: Maker = (rng) => {
  const a = rng.pick([1, 2, 3]);
  const b = nonZero(rng, -5, 5);
  const c = rng.pick([1, 2, 3, 5]);
  const m = rng.pick([1, 2, 3]);
  // Numerator = m * (2ax + b), denominator = ax² + bx + c
  const numExpr = lin(2 * a * m, b * m);
  const denExpr = quad(a, b, c);
  const coef = m === 1 ? "" : `${m} `;
  return mk(
    `Find ∫ (${numExpr}) ÷ (${denExpr}) dx.`,
    `${coef}ln|${denExpr}| + c`,
    [
      `${m * 2} ln|${denExpr}| + c`,
      `(${numExpr}) ln|${denExpr}| + c`,
      `−${coef}1 ÷ (${denExpr})² + c`,
    ],
    [
      `Differentiate the denominator: d(${denExpr})/dx = ${lin(2 * a, b)}.`,
      m === 1
        ? `The numerator matches f′(x) exactly, so ∫ f′(x)/f(x) dx = ln|${denExpr}| + c.`
        : `The numerator is ${m} × f′(x), so the integral is ${m} ln|${denExpr}| + c.`,
    ],
    (k) => `${m + k + 1} ln|${denExpr}| + c`,
    "Always check if the top is a constant multiple of the bottom's derivative: ∫ f′(x)/f(x) dx = ln|f(x)| + c.",
  );
};

const integralAlgSub: Maker = (rng) => {
  const k = rng.pick([1, 2, 3, 4]);
  const n = rng.pick([2, 3, 4]);
  // ∫ 2x (x² + k)^n dx = (x² + k)^(n+1) / (n+1) + c, or definite ∫_0^1
  const definite = rng.int(0, 1) === 1;
  if (definite && n <= 3 && k <= 2) {
    // ∫_0^1 2x (x² + k)^n dx = [(u)^(n+1)/(n+1)]_{k}^{k+1}
    const u1 = k;
    const u2 = k + 1;
    const diff = u2 ** (n + 1) - u1 ** (n + 1);
    const ans = frac(diff, n + 1);
    return withBoard(
      mk(
        `Use u = x² + ${k} to evaluate ∫₀^1 2x(x² + ${k})${sup(n)} dx.`,
        ans,
        [frac(diff, 2 * (n + 1)), frac(u2 ** (n + 1), n + 1), frac(u2 ** n - u1 ** n, n)],
        [
          `Let u = x² + ${k}, so du = 2x dx.`,
          `Change limits: x = 0 ⇒ u = ${u1}; x = 1 ⇒ u = ${u2}.`,
          `∫_${u1}^${u2} u${sup(n)} du = (${u2}${sup(n + 1)} − ${u1}${sup(n + 1)}) ÷ ${n + 1} = ${ans}.`,
        ],
        (j) => frac(diff + j + 1, n + 1),
        "With definite integrals, change the limits to u-values immediately so you never have to substitute back.",
      ),
      {
        kind: "table",
        headers: ["x-limit", "u = x² + " + k, "u" + sup(n + 1) + " ÷ " + (n + 1)],
        rows: [
          { c: ["x = 1 (top)", String(u2), frac(u2 ** (n + 1), n + 1)] },
          { c: ["x = 0 (bottom)", String(u1), frac(u1 ** (n + 1), n + 1)] },
          { c: ["Top − bottom", "Definite value", ans], line: true, answer: true },
        ],
      },
    );
  }
  const mult = rng.pick([1, 2]);
  const leadX = mult === 1 ? "x" : "2x";
  const denom = mult === 1 ? 2 * (n + 1) : n + 1;
  return mk(
    `Use u = x² + ${k} to find ∫ ${leadX}(x² + ${k})${sup(n)} dx.`,
    `(x² + ${k})${sup(n + 1)} ÷ ${denom} + c`,
    [
      `(x² + ${k})${sup(n + 1)} ÷ ${mult === 1 ? n + 1 : 2 * (n + 1)} + c`,
      `${leadX}(x² + ${k})${sup(n + 1)} ÷ ${n + 1} + c`,
      `(x² + ${k})${sup(n)} ÷ ${denom} + c`,
    ],
    [
      `Let u = x² + ${k}, so du/dx = 2x and ${leadX} dx = ${mult === 1 ? "(1/2) du" : "du"}.`,
      `Integrate: ${mult === 1 ? "(1/2) " : ""}u${sup(n + 1)} ÷ ${n + 1} + c = (x² + ${k})${sup(n + 1)} ÷ ${denom} + c.`,
    ],
    (j) => `(x² + ${k})${sup(n + 1)} ÷ ${denom + j + 1} + c`,
    "Choose u to be the inside expression whose derivative appears right beside dx.",
  );
};

const integralTrigSub: Maker = (rng) => {
  const a = rng.pick([2, 3, 4, 5]);
  const a2 = a * a;
  const kind = rng.int(0, 2);
  if (kind === 0) {
    return mk(
      `Using x = ${a} tan θ, evaluate ∫₀^${a} 1 ÷ (${a2} + x²) dx.`,
      `π/${4 * a}`,
      [`π/${2 * a}`, `π/4`, `π/${a}`],
      [
        `Standard form: ∫ 1 ÷ (a² + x²) dx = (1/a) tan⁻¹(x/a) with a = ${a}.`,
        `From 0 to ${a}: (1/${a})[tan⁻¹(1) − tan⁻¹(0)] = (1/${a})(π/4) = π/${4 * a}.`,
      ],
      (k) => `π/${4 * a + k * 2}`,
      "Match the shape: a² + x² → x = a tan θ; √(a² − x²) → x = a sin θ.",
    );
  }
  if (kind === 1) {
    return mk(
      `Which trigonometric substitution simplifies ∫ 1 ÷ √(${a2} − x²) dx?`,
      `x = ${a} sin θ`,
      [`x = ${a} tan θ`, `x = ${a} sec θ`, `x = ${a2} sin θ`],
      [
        `Putting x = ${a} sin θ turns ${a2} − x² into ${a2}(1 − sin² θ) = ${a2} cos² θ.`,
        `Taking the square root removes the radical cleanly to ${a} cos θ.`,
      ],
      (k) => `x = ${a + k} cos θ`,
      "Use 1 − sin²θ = cos²θ for a² − x², and 1 + tan²θ = sec²θ for a² + x².",
    );
  }
  return mk(
    `Evaluate ∫₀^${a} 1 ÷ √(${a2} − x²) dx using x = ${a} sin θ.`,
    "π/2",
    [`${a}π/2`, `π/${2 * a}`, "π/4"],
    [
      `Let x = ${a} sin θ, dx = ${a} cos θ dθ. Limits: x = 0 ⇒ θ = 0; x = ${a} ⇒ θ = π/2.`,
      `The ${a} cos θ cancels completely, leaving ∫₀^(π/2) 1 dθ = π/2.`,
    ],
    (k) => `π/${k + 3}`,
    "∫ 1/√(a² − x²) dx = sin⁻¹(x/a) + c, so from 0 to a it is always π/2 regardless of a!",
  );
};

const integralTrigPowers: Maker = (rng) => {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const a = rng.pick([1, 2, 3]);
    const ax = a === 1 ? "x" : `${a}x`;
    const twoAx = `${2 * a}x`;
    return mk(
      `Find ∫ sin²(${ax}) dx using the double-angle identity.`,
      `x/2 − sin(${twoAx})/${4 * a} + c`,
      [
        `x/2 + sin(${twoAx})/${4 * a} + c`,
        `sin³(${ax})/3 + c`,
        `x/2 − cos(${twoAx})/${4 * a} + c`,
      ],
      [
        `Use sin²(${ax}) = (1 − cos ${twoAx}) ÷ 2.`,
        `Integrate term by term: x/2 − sin(${twoAx}) ÷ (2 × ${2 * a}) + c = x/2 − sin(${twoAx})/${4 * a} + c.`,
      ],
      (k) => `x/2 − sin(${twoAx})/${4 * a + k} + c`,
      "Even powers sin²θ and cos²θ: NEVER use the power rule — replace them using cos 2θ first.",
    );
  }
  if (kind === 1) {
    const a = rng.pick([1, 2, 3]);
    const ax = a === 1 ? "x" : `${a}x`;
    const twoAx = `${2 * a}x`;
    return mk(
      `Find ∫ cos²(${ax}) dx using the double-angle identity.`,
      `x/2 + sin(${twoAx})/${4 * a} + c`,
      [
        `x/2 − sin(${twoAx})/${4 * a} + c`,
        `cos³(${ax})/3 + c`,
        `x/2 + cos(${twoAx})/${4 * a} + c`,
      ],
      [
        `Use cos²(${ax}) = (1 + cos ${twoAx}) ÷ 2.`,
        `Integrate term by term: x/2 + sin(${twoAx})/${4 * a} + c.`,
      ],
      (k) => `x/2 + sin(${twoAx})/${4 * a + k} + c`,
      "cos²θ has a PLUS sign in (1 + cos 2θ)/2; sin²θ has a MINUS sign.",
    );
  }
  const n = rng.pick([2, 3, 4]);
  return mk(
    `Find ∫ sin${sup(n)} x cos x dx.`,
    `sin${sup(n + 1)} x ÷ ${n + 1} + c`,
    [
      `−sin${sup(n + 1)} x ÷ ${n + 1} + c`,
      `cos${sup(n + 1)} x ÷ ${n + 1} + c`,
      `sin${sup(n)} x ÷ ${n} + c`,
    ],
    [
      `Let u = sin x, so du = cos x dx.`,
      `∫ u${sup(n)} du = u${sup(n + 1)} ÷ ${n + 1} + c = sin${sup(n + 1)} x ÷ ${n + 1} + c.`,
    ],
    (k) => `sin${sup(n + 1)} x ÷ ${n + k + 2} + c`,
    "When cos x sits beside a power of sin x, substitute u = sin x directly.",
  );
};

const integralByParts: Maker = (rng) => {
  const a = rng.pick([1, 2, 3]);
  const ax = a === 1 ? "x" : `${a}x`;
  const kind = rng.int(0, 1);
  if (kind === 0) {
    // ∫ x e^(ax) dx = (x/a) e^(ax) − (1/a²) e^(ax) + c
    const ans = a === 1 ? "x e^x − e^x + c" : `(x/${a}) e^(${ax}) − (1/${a * a}) e^(${ax}) + c`;
    const plusTrap = a === 1 ? "x e^x + e^x + c" : `(x/${a}) e^(${ax}) + (1/${a * a}) e^(${ax}) + c`;
    const prodTrap = a === 1 ? "(x²/2) e^x + c" : `(x²/${2 * a}) e^(${ax}) + c`;
    const noA2 = a === 1 ? "x e^x − 2e^x + c" : `(x/${a}) e^(${ax}) − (1/${a}) e^(${ax}) + c`;
    return withBoard(
      mk(
        `Use integration by parts to find ∫ x e^(${ax}) dx.`,
        ans,
        [plusTrap, prodTrap, noA2],
        [
          `Choose u = x (du/dx = 1) and dv/dx = e^(${ax}) (v = ${a === 1 ? "e^x" : `(1/${a}) e^(${ax})`}).`,
          `∫ u dv = uv − ∫ v du = ${ans}.`,
        ],
        (k) => `(x/${a}) e^(${ax}) − (${k + 2}/${a * a}) e^(${ax}) + c`,
        "LIATE rule for picking u: Logs, Inverse trig, Algebraic (x), Trig, Exponentials.",
      ),
      {
        kind: "table",
        headers: ["Part", "Expression", "Derivative / Integral"],
        rows: [
          { c: ["u", "x", "du/dx = 1"] },
          { c: ["dv/dx", `e^(${ax})`, a === 1 ? "v = e^x" : `v = (1/${a}) e^(${ax})`] },
          { c: ["uv − ∫v du", "Apply formula", ans], line: true, answer: true },
        ],
      },
    );
  }
  // ∫ x cos(ax) dx = (x/a) sin(ax) + (1/a²) cos(ax) + c
  const ans = a === 1 ? "x sin x + cos x + c" : `(x/${a}) sin(${ax}) + (1/${a * a}) cos(${ax}) + c`;
  const minusTrap = a === 1 ? "x sin x − cos x + c" : `(x/${a}) sin(${ax}) − (1/${a * a}) cos(${ax}) + c`;
  const wrongTrig = a === 1 ? "−x sin x + cos x + c" : `−(x/${a}) sin(${ax}) + (1/${a * a}) cos(${ax}) + c`;
  return mk(
    `Use integration by parts to find ∫ x cos(${ax}) dx.`,
    ans,
    [minusTrap, wrongTrig, `(x²/2) sin(${ax}) + c`],
    [
      `Let u = x (du/dx = 1) and dv/dx = cos(${ax}) (v = ${a === 1 ? "sin x" : `(1/${a}) sin(${ax})`}).`,
      `uv − ∫ v du = ${a === 1 ? "x sin x − ∫ sin x dx" : `(x/${a}) sin(${ax}) − (1/${a}) ∫ sin(${ax}) dx`} = ${ans}.`,
    ],
    (k) => `(x/${a}) sin(${ax}) + (${k + 2}/${a * a}) cos(${ax}) + c`,
    "Remember −∫ sin u du = +cos u (two minus signs cancel).",
  );
};

const integralByPartialFractions: Maker = (rng) => {
  const [a, b] = orderedPair(rng, -3, 3);
  const A = nonZero(rng, -3, 4);
  const B = nonZero(rng, -3, 4);
  const px = A + B;
  const q = -(A * b + B * a);
  const bTerm = B > 0 ? `+ ${B === 1 ? "" : `${B} `}ln|${linFac(b)}|` : `− ${Math.abs(B) === 1 ? "" : `${Math.abs(B)} `}ln|${linFac(b)}|`;
  const aLead = A === 1 ? "" : A === -1 ? "−" : `${signed(A)} `;
  const ans = `${aLead}ln|${linFac(a)}| ${bTerm} + c`;
  const swapped = `${B === 1 ? "" : B === -1 ? "−" : `${signed(B)} `}ln|${linFac(a)}| ${A > 0 ? `+ ${A === 1 ? "" : `${A} `}ln|${linFac(b)}|` : `− ${Math.abs(A) === 1 ? "" : `${Math.abs(A)} `}ln|${linFac(b)}|`} + c`;
  const flipped = `${aLead}ln|${linFac(a)}| ${B > 0 ? `− ${B === 1 ? "" : `${B} `}ln|${linFac(b)}|` : `+ ${Math.abs(B) === 1 ? "" : `${Math.abs(B)} `}ln|${linFac(b)}|`} + c`;
  return mk(
    `Find ∫ (${lin(px, q)}) ÷ [${linFac(a)}${linFac(b)}] dx using partial fractions.`,
    ans,
    [swapped === ans ? `ln|${linFac(a)}${linFac(b)}| + c` : swapped, flipped, `(${lin(px, q)}) ln|${linFac(a)}${linFac(b)}| + c`],
    [
      `Split by cover-up: ${signed(A)}/${linFac(a)} ${B > 0 ? `+ ${B}` : `− ${Math.abs(B)}`}/${linFac(b)}.`,
      `Integrate each linear fraction using ∫ 1/(x − r) dx = ln|x − r|: ${ans}.`,
    ],
    (k) => `${signed(A + k)} ln|${linFac(a)}| ${bTerm} + c`,
    "First split into simple partial fractions, then turn each A/(x − r) into A ln|x − r|.",
  );
};

const C6: SyllabusChapter = {
  n: 6,
  title: "Integration",
  term: 1,
  world: "football",
  sections: [
    { title: "Anti-derivative", makers: [antiderivativePoly, findConstantC] },
    { title: "Standard integral forms", makers: [standardIntegrals] },
    { title: "The integral ∫f(ax + b) dx", makers: [integralLinearSub] },
    { title: "The integral ∫f′(x)/f(x) dx", makers: [integralLogForm] },
    { title: "Integration by algebraic substitution", makers: [integralAlgSub] },
    { title: "Integration by trigonometric substitution", makers: [integralTrigSub] },
    { title: "Powers of sine and cosine", makers: [integralTrigPowers] },
    { title: "Integration by parts", makers: [integralByParts] },
    { title: "Integration by partial fractions", makers: [integralByPartialFractions] },
  ],
};

export const FM3_PART1: SyllabusChapter[] = [C1, C2, C3, C4, C5, C6];
