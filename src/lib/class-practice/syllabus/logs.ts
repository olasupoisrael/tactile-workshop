// src/lib/class-practice/syllabus/logs.ts
// Four-figure logarithms kept as (characteristic, mantissa) with the mantissa
// in ten-thousandths, so bar-notation arithmetic is exact, the way it is done
// with log tables: the mantissa stays positive and carries into the bar.

export type Log4 = { c: number; m: number };

const BAR = "̄";

/** log of a × 10ⁿ for a table number a in [1, 10). */
export function logOf(a: number, n: number): Log4 {
  return { c: n, m: Math.round(Math.log10(a) * 10000) };
}

/** Log of any positive number, as the tables give it. */
export function logOfValue(x: number): Log4 {
  const n = Math.floor(Math.log10(x) + 1e-12);
  return logOf(x / 10 ** n, n);
}

export const mantissaText = (m: number) => `.${String(m).padStart(4, "0")}`;

/** 2̄.6395 for c = −2, or 1.5378 for c = 1. */
export function barText(l: Log4): string {
  return l.c < 0 ? `${-l.c}${BAR}${mantissaText(l.m)}` : `${l.c}${mantissaText(l.m)}`;
}

/** The plain negative decimal: 2̄.6395 → −1.3605. */
export function decimalText(l: Log4): string {
  const v = l.c * 10000 + l.m;
  const s = (Math.abs(v) / 10000).toFixed(4);
  return v < 0 ? `−${s}` : s;
}

/** Bar characteristic as text: 3̄, or 2 for positives. */
export const charText = (c: number) => (c < 0 ? `${-c}${BAR}` : String(c));

export function addLogs(a: Log4, b: Log4): Log4 {
  const m = a.m + b.m;
  return { c: a.c + b.c + Math.floor(m / 10000), m: m % 10000 };
}

export function subLogs(a: Log4, b: Log4): Log4 {
  let m = a.m - b.m;
  let c = a.c - b.c;
  if (m < 0) {
    m += 10000;
    c -= 1;
  }
  return { c, m };
}

export function mulLog(a: Log4, k: number): { raw: { c: number; m: number }; result: Log4 } {
  const m = a.m * k;
  return { raw: { c: a.c * k, m }, result: { c: a.c * k + Math.floor(m / 10000), m: m % 10000 } };
}

/** Divide by k, borrowing first so the characteristic divides exactly. */
export function divLog(a: Log4, k: number): { borrow: number; c: number; m: number; result: Log4 } {
  const borrow = ((a.c % k) + k) % k;
  const c = a.c - borrow;
  const m = a.m + borrow * 10000;
  return { borrow, c, m, result: { c: c / k, m: Math.round(m / k) } };
}

/** Antilog digits from the table, as a 4-figure number in [1, 10). */
export function antilogDigits(m: number): number {
  const a = Math.round(10 ** (m / 10000) * 1000) / 1000;
  return a >= 10 ? 9.999 : a;
}

/** The antilog value of a log, to 4 significant figures. */
export function antilogValue(l: Log4): number {
  return antilogDigits(l.m) * 10 ** l.c;
}

/** Plain decimal text of a × 10ⁿ with sf significant figures, never in e-notation. */
export function placeDecimal(a: number, n: number, sf = 4): string {
  const digits = Math.round(a * 10 ** (sf - 1)).toString(); // e.g. 4360
  if (n >= 0) {
    const intLen = n + 1;
    if (digits.length <= intLen) return digits + "0".repeat(intLen - digits.length);
    return `${digits.slice(0, intLen)}.${digits.slice(intLen)}`;
  }
  return `0.${"0".repeat(-n - 1)}${digits}`;
}

/** Trim trailing zeros after a decimal point: 0.02000 → 0.02. */
export const trimZeros = (s: string) => (s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s);

/** Number of zeros straight after the decimal point for an antilog with a bar characteristic. */
export const zerosAfterPoint = (c: number) => -c - 1;
