// src/lib/class-practice/syllabus/helpers.ts
// Number formatting and option helpers shared by the question makers.
import type { Rng } from "@/lib/curriculum/types";

/** Round to dp decimal places, avoiding float noise. */
export const round = (x: number, dp: number) => {
  const f = 10 ** dp;
  return Math.round((x + Math.sign(x) * Number.EPSILON) * f) / f;
};

/** Fixed decimal places as text (keeps trailing zeros). */
export const fixed = (x: number, dp: number) => round(x, dp).toFixed(dp);

/** Plain decimal text with no float noise and no trailing zeros. */
export const num = (x: number, maxDp = 6) => String(round(x, maxDp));

/** Significant figures as plain text (no exponent), keeping trailing zeros. */
export function sig(x: number, sf: number): string {
  if (x === 0) return "0";
  const p = Math.floor(Math.log10(Math.abs(x)));
  if (sf - 1 - p < 0) {
    const unit = 10 ** (p - sf + 1);
    return String(Math.round(x / unit) * unit);
  }
  const r = round(x, sf - 1 - p);
  // Rounding can push to the next power (9.996 → 10.0): recompute.
  const p2 = Math.floor(Math.log10(Math.abs(r)));
  return r.toFixed(Math.max(0, sf - 1 - p2));
}

/** Group thousands with commas: 12345.6 → 12,345.6 */
export function commas(text: string | number): string {
  const s = String(text);
  const [i, d] = s.split(".");
  const neg = i.startsWith("−") || i.startsWith("-");
  const digits = neg ? i.slice(1) : i;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg ? "−" : ""}${grouped}${d !== undefined ? `.${d}` : ""}`;
}

/** Use the true minus sign for negatives. */
export const signed = (x: number | string) => String(x).replace(/^-/, "−");

const SUP: Record<string, string> = {
  "-": "⁻",
  "−": "⁻",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};
export const sup = (n: number | string) =>
  String(n)
    .split("")
    .map((c) => SUP[c] ?? c)
    .join("");

/** a × 10ⁿ */
export const stdForm = (a: string, n: number) => `${a} × 10${sup(n)}`;

/**
 * Four distinct options with the answer first. Candidates that equal the
 * answer or each other are skipped; `extra` fills any gap.
 */
export function options(
  answer: string,
  candidates: readonly string[],
  extra: (k: number) => string,
): [string, string, string, string] {
  const out = [answer];
  for (const c of candidates) {
    if (out.length === 4) break;
    if (!out.includes(c)) out.push(c);
  }
  for (let k = 1; out.length < 4 && k < 50; k++) {
    const c = extra(k);
    if (!out.includes(c)) out.push(c);
  }
  return out as [string, string, string, string];
}

/** A 3-significant-figure table entry d.dd (1.01 to 9.99), avoiding round numbers if asked. */
export function tableNumber(rng: Rng): number {
  return rng.int(101, 999) / 100;
}

/** Replace ASCII minus signs before digits with the true minus sign, everywhere in a made question. */
export function tidyMinus(text: string): string {
  return text.replace(/(^|[\s(\[:=+×÷,/])-(?=\d)/g, "$1−");
}

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** n/d in lowest terms with a true minus sign: "3/4", "−2", "5". */
export function frac(n: number, d: number): string {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  const nn = n / g;
  const dd = d / g;
  const sign = nn < 0 ? "−" : "";
  return dd === 1 ? `${sign}${Math.abs(nn)}` : `${sign}${Math.abs(nn)}/${dd}`;
}

/** Signed term for building expressions: (+3) → " + 3", (−3) → " − 3", 0 → "". */
export function term(coef: number, unit = ""): string {
  if (coef === 0) return "";
  const a = Math.abs(coef);
  const body = unit ? `${a === 1 ? "" : a}${unit}` : String(a);
  return coef < 0 ? ` − ${body}` : ` + ${body}`;
}

/** Leading term: 1x → x, −1x → −x, 3 → 3. */
export function lead(coef: number, unit = ""): string {
  if (!unit) return signed(coef);
  if (coef === 1) return unit;
  if (coef === -1) return `−${unit}`;
  return `${signed(coef)}${unit}`;
}

/** ax² + bx + c as text. */
export const quad = (a: number, b: number, c: number, v = "x") => `${lead(a, `${v}²`)}${term(b, v)}${term(c)}`;

/** mx + c as text. */
export const lin = (m: number, c: number, v = "x") => (m === 0 ? signed(c) : `${lead(m, v)}${term(c)}`);

/** Pick a non-zero integer in [min, max]. */
export function nonZero(rng: Rng, min: number, max: number): number {
  let v = 0;
  while (v === 0) v = rng.int(min, max);
  return v;
}

/** "x = a or x = b" with the smaller root first. */
export const rootsText = (a: string | number, b: string | number, v = "x") =>
  `${v} = ${signed(a)} or ${v} = ${signed(b)}`;
