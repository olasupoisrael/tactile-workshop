// src/lib/class-practice/syllabus/board-algebra.ts
// Textbook-style algebra working: each line written under the last, lined up on
// the = sign, with a short side note, the way a Nigerian teacher works it on the
// board (brackets side by side, split the middle term, label equations (1) and (2)).
import type { BoardLine, BoardWorking } from "@/lib/past-questions/types";
import { frac, gcd, lead, lin, quad, signed, term } from "./helpers";

export const lines = (rows: BoardLine[], note?: string): BoardWorking => ({ kind: "lines", rows, note });

/** " + 3(B)" / " − 3(B)" / " + 1(B)": the second multiplier written in front of a bracket. */
const times = (k: number, bracket: string) => `${k < 0 ? " − " : " + "}${Math.abs(k)}(${bracket})`;

/** The four products of (px + q)(rx + s) before collecting like terms. */
/** A number in brackets when negative, for writing after × or +. */
const br = (k: number) => (k < 0 ? `(${signed(k)})` : String(k));

/** A bracket, written without its own brackets when it is a single term: x(x − 1), not (x)(x − 1). */
const wrap = (t: string) => (/[+−]/.test(t.slice(1)) ? `(${t})` : t);

/** "a ÷ b = c" with b in brackets when negative. */
const divide = (a: number, b: number) => `${signed(a)} ÷ ${br(b)} = ${frac(a, b)}`;

const fourTerms = (p: number, q: number, r: number, s: number, v: string) =>
  `${lead(p * r, `${v}²`)}${term(p * s, v)}${term(q * r, v)}${term(q * s)}`;

/** Expand (px + q)(rx + s), or (px + q)² when the brackets match. */
export function expandRows(p: number, q: number, r: number, s: number, v = "x"): BoardLine[] {
  const A = lin(p, q, v);
  const B = lin(r, s, v);
  const same = A === B;
  const mid = p * s + q * r;
  const rows: BoardLine[] = [];
  if (same) rows.push({ l: `(${A})²`, r: `(${A})(${A})`, note: "write the bracket twice, side by side" });
  rows.push({
    l: same ? undefined : `(${A})(${B})`,
    r: `${lead(p, v)}(${B})${times(q, B)}`,
    note: `multiply the second bracket by ${lead(p, v)}, then by ${signed(q)}`,
  });
  rows.push({ r: fourTerms(p, q, r, s, v), note: "open each bracket" });
  rows.push({
    r: quad(p * r, mid, q * s, v),
    note:
      mid === 0
        ? `${lead(p * s, v)} and ${lead(q * r, v)} cancel out`
        : `collect like terms: ${lead(p * s, v)}${term(q * r, v)} = ${lead(mid, v)}`,
    answer: true,
  });
  return rows;
}

/**
 * Factorise ax² + bx + c = (px + q)(rx + s) by splitting the middle term.
 * Needs a = pr > 0 and gcd(p, q) = gcd(r, s) = 1 for the grouping to come out exactly.
 */
export function factoriseRows(p: number, q: number, r: number, s: number, v = "x"): BoardLine[] {
  const a = p * r;
  const b = p * s + q * r;
  const c = q * s;
  // Split b into m + n with mn = ac, putting first the term that groups with ax² into (rx + s).
  const m = p * s;
  const n = q * r;
  const rows: BoardLine[] = [
    { tag: "Product", l: `${a} × ${br(c)}`, r: signed(a * c), note: "first coefficient × last term" },
    { tag: "Sum", l: "", rel: "", r: `${signed(b)}`, note: "the coefficient of the middle term" },
    {
      tag: "Factors",
      l: "",
      rel: "",
      r: `${signed(m)} and ${signed(n)}`,
      note: `${signed(m)} × ${br(n)} = ${signed(a * c)} and ${signed(m)} + ${br(n)} = ${signed(b)}`,
    },
  ];
  const B = lin(r, s, v);
  rows.push({
    l: quad(a, b, c, v),
    r: `${lead(a, `${v}²`)}${term(m, v)}${term(n, v)}${term(c)}`,
    note: `split ${b === 0 ? "the middle" : lead(b, v)} into ${lead(m, v)}${term(n, v)}`,
    line: true,
  });
  rows.push({
    r: `${lead(p, v)}(${B})${times(q, B)}`,
    note: "group in pairs and take out the common factor of each pair",
  });
  rows.push({ r: `(${lin(p, q, v)})(${B})`, note: `take out the common bracket (${B})`, answer: true });
  return rows;
}

/** Solve (x + a)(x + b) = 0 style roots from (px + q)(rx + s) = 0 after factorising. */
export function rootRows(p: number, q: number, r: number, s: number, v = "x"): BoardLine[] {
  const A = lin(p, q, v);
  const B = lin(r, s, v);
  const root = (k: number, m: number) => frac(-m, k);
  return [
    { l: `${wrap(A)}${wrap(B)}`, r: "0", note: "if two brackets multiply to 0, one of them is 0" },
    { tag: "either", l: A, r: "0", line: true },
    { tag: "or", l: B, r: "0" },
    {
      l: v,
      r: `${root(p, q)}  or  ${v} = ${root(r, s)}`,
      note: "move the number across and change its sign",
      answer: true,
      line: true,
    },
  ];
}

/** Completing the square for x² + bx + c = 0 when b is even, giving x = h ± √k. */
export function completeSquareRows(b: number, c: number, v = "x"): BoardLine[] {
  const half = b / 2;
  const k = half * half - c;
  const root = Math.sqrt(k);
  const exact = Number.isInteger(root);
  const h = -half;
  return [
    { l: quad(1, b, c, v), r: "0" },
    ...(c === 0 ? [] : [{ l: `${v}²${term(b, v)}`, r: signed(-c), note: "move the constant term to the right" }]),
    {
      l: `${v}²${term(b, v)} + (${signed(half)})²`,
      r: `${signed(-c)} + (${signed(half)})²`,
      note: `add (half of ${signed(b)})² = ${half * half} to BOTH sides`,
    },
    { l: `(${lin(1, half, v)})²`, r: String(k), note: "the left side is now a perfect square" },
    { l: lin(1, half, v), r: `±√${k}${exact ? ` = ±${root}` : ""}`, note: "take the square root of both sides" },
    {
      l: v,
      r: exact ? `${signed(h - root)}  or  ${v} = ${signed(h + root)}` : `${signed(h)} ± √${k}`,
      note: `move ${signed(half)} across`,
      answer: true,
    },
  ];
}

/** The quadratic formula with a, b, c substituted line by line. */
export function formulaRows(a: number, b: number, c: number, finalText: string, v = "x"): BoardLine[] {
  const d = b * b - 4 * a * c;
  const sq = Math.sqrt(d);
  const exact = Number.isInteger(sq);
  return [
    { tag: "a, b, c", l: "", rel: "", r: `a = ${a},  b = ${signed(b)},  c = ${signed(c)}`, note: "read them off WITH their signs" },
    { l: v, r: "[−b ± √(b² − 4ac)] ÷ 2a", note: "the formula" },
    {
      r: `[${signed(-b)} ± √((${signed(b)})² − 4(${a})(${signed(c)}))] ÷ ${2 * a}`,
      note: "substitute",
    },
    { r: `[${signed(-b)} ± √(${b * b}${term(-4 * a * c)})] ÷ ${2 * a}`, note: "work out under the root first" },
    {
      r: `(${signed(-b)} ± ${exact ? sq : `√${d}`}) ÷ ${2 * a}`,
      note: exact ? `√${d} = ${sq}` : `√${d} = ${(Math.round(sq * 10000) / 10000).toFixed(4)}`,
    },
    ...(exact
      ? []
      : [
          {
            r: `(${signed(-b)} − ${sq.toFixed(4)}) ÷ ${2 * a}  or  (${signed(-b)} + ${sq.toFixed(4)}) ÷ ${2 * a}`,
            note: "take − then +",
          },
        ]),
    { l: v, r: finalText.replace(new RegExp(`^${v} = `), ""), note: exact ? "take − then +" : "round at the very end", answer: true },
  ];
}

const eq = (a: number, b: number, c: number) => ({ l: `${lin(a, 0)}${term(b, "y")}`, r: signed(c) });

/** Elimination for a1x + b1y = c1, a2x + b2y = c2 with whole-number answers x, y. */
export function eliminationRows(
  a1: number,
  b1: number,
  c1: number,
  a2: number,
  b2: number,
  c2: number,
  x: number,
  y: number,
): BoardLine[] {
  const rows: BoardLine[] = [
    { tag: "(1)", ...eq(a1, b1, c1) },
    { tag: "(2)", ...eq(a2, b2, c2) },
  ];
  let bb: number;
  let cc: number;
  if (a1 === -a2) {
    // x-terms are opposites: add the equations straight away.
    bb = b1 + b2;
    cc = c1 + c2;
    rows.push({ tag: "(1) + (2)", l: lead(bb, "y"), r: signed(cc), note: `${lead(a1, "x")} and ${lead(a2, "x")} cancel when you add`, line: true });
  } else if (a1 === a2) {
    bb = b1 - b2;
    cc = c1 - c2;
    rows.push({ tag: "(1) − (2)", l: lead(bb, "y"), r: signed(cc), note: "the x-terms are the same, so subtract", line: true });
  } else {
    const g = gcd(a1, a2) || 1;
    let k1 = a2 / g;
    let k2 = a1 / g;
    if (k1 < 0 && k2 < 0) [k1, k2] = [-k1, -k2];
    const mul = (k: number) => (k === 1 ? "" : ` × ${br(k)}`);
    bb = b1 * k1 - b2 * k2;
    cc = c1 * k1 - c2 * k2;
    rows.push(
      { tag: `(1)${mul(k1)}`, ...eq(a1 * k1, b1 * k1, c1 * k1), note: "make the x-terms the same", line: true },
      { tag: `(2)${mul(k2)}`, ...eq(a2 * k2, b2 * k2, c2 * k2) },
      { tag: "subtract", l: lead(bb, "y"), r: signed(cc), note: "the x-terms cancel", line: true },
    );
  }
  if (bb !== 1) rows.push({ l: "y", r: divide(cc, bb), answer: true });
  else rows[rows.length - 1] = { ...rows[rows.length - 1], answer: true };
  // With a plain ±y and a positive y there is no bracket to work out: −x + 7 = 11.
  const plain = Math.abs(b1) === 1 && y >= 0;
  rows.push(
    {
      tag: "in (1)",
      l: plain ? `${lin(a1, 0)}${term(b1 * y)}` : `${lin(a1, 0)}${term(b1, "")}(${signed(y)})`.replace(/ ([+−]) 1\(/, " $1 ("),
      r: signed(c1),
      note: "put y back into equation (1)",
      line: true,
    },
    ...(plain || b1 * y === 0 ? [] : [{ l: `${lin(a1, 0)}${term(b1 * y)}`, r: signed(c1), note: "work out the bracket" }]),
    ...(b1 * y === 0
      ? []
      : [{ l: lin(a1, 0), r: `${signed(c1)}${term(-b1 * y)}`, note: "move the number across and change its sign" }]),
  );
  if (a1 !== 1) rows.push({ l: lin(a1, 0), r: signed(a1 * x) });
  rows.push({
    l: "x",
    r: a1 === 1 ? signed(x) : divide(a1 * x, a1),
    answer: true,
    note: `check in (2): ${signed(a2 * x + b2 * y)} = ${signed(c2)} ✓`,
  });
  return rows;
}
