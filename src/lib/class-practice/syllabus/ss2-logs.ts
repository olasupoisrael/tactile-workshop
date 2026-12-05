// src/lib/class-practice/syllabus/ss2-logs.ts
// SSS 2, Chapter 1: Logarithms of numbers less than one (New Concept
// Mathematics SS 2). One set of question makers per section of the chapter.
import type { Rng } from "@/lib/curriculum/types";
import type { BoardRow } from "@/lib/past-questions/types";
import { fixed, options, sig, stdForm, sup, tableNumber } from "./helpers";
import {
  addLogs,
  antilogDigits,
  antilogValue,
  barText,
  charText,
  decimalText,
  divLog,
  logOf,
  mantissaText,
  mulLog,
  placeDecimal,
  subLogs,
  trimZeros,
  type Log4,
} from "./logs";
import type { MadeQuestion, SyllabusChapter } from "./types";

export const H = ["No.", "Log", "Working"] as const;

/** A number a × 10ⁿ written out, to 3 significant figures. */
export const written = (a: number, n: number) => trimZeros(placeDecimal(a, n, 3));

/** How an answer is written: plain to 3 s.f., or standard form when very small. */
export function answerText(v: number): string {
  if (v < 0.001) {
    const n = Math.floor(Math.log10(v) + 1e-12);
    return stdForm(sig(v / 10 ** n, 3), n);
  }
  return sig(v, 3);
}

/** Same value with the decimal point moved k places, written the same way. */
export const shifted = (v: number, k: number) => answerText(v * 10 ** k);

const antilogRule =
  "Antilog with a bar: 1̄ → 0.x, 2̄ → 0.0x, 3̄ → 0.00x. A bar of n gives n − 1 zeros straight after the point.";

/** Retry a maker until its table answer agrees with the true value to 3 s.f. */
export function agreeing(
  rng: Rng,
  build: (rng: Rng) => { q: MadeQuestion; table: number; exact: number },
): MadeQuestion {
  let last: MadeQuestion | undefined;
  for (let i = 0; i < 25; i++) {
    const { q, table, exact } = build(rng);
    last = q;
    if (answerText(table) === answerText(exact)) return q;
  }
  return last!;
}

/** A number less than one: a × 10ⁿ with n from −1 to −3. */
function smallNumber(rng: Rng, nMin = -3) {
  const a = tableNumber(rng);
  const n = rng.int(nMin, -1);
  return { a, n, x: a * 10 ** n, text: written(a, n), log: logOf(a, n) };
}

function bigNumber(rng: Rng, nMax = 2) {
  const a = tableNumber(rng);
  const n = rng.int(0, nMax);
  return { a, n, x: a * 10 ** n, text: written(a, n), log: logOf(a, n) };
}

export const antilogNote = (l: Log4) =>
  l.c < 0 ? `antilog: ${charText(l.c)} → ${l.c === -1 ? "0.x" : `0.${"0".repeat(-l.c - 1)}x`}` : "antilog";

export const SS2_LOGS_CHAPTER: SyllabusChapter = {
  n: 1,
  title: "Logarithms of numbers less than one",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Logarithms of numbers greater than 1",
      makers: [
        (rng) => {
          const a = tableNumber(rng);
          const n = rng.int(0, 4);
          const text = written(a, n);
          const l = logOf(a, n);
          return {
            prompt: `What is the characteristic of log ${text}?`,
            options: options(
              String(n),
              [String(n + 1), n > 0 ? String(n - 1) : String(n + 2), fixed(l.m / 10000, 4)],
              (k) => String(n + 2 + k),
            ),
            steps: [
              `In standard form, ${text} = ${stdForm(trimZeros(fixed(a, 2)), n)}.`,
              `The power of 10 is the characteristic: ${n}.`,
            ],
            tip: "Characteristic = (number of digits before the decimal point) − 1.",
          };
        },
        (rng) => {
          const a = tableNumber(rng);
          const n = rng.int(1, 4);
          const l = logOf(a, n);
          const m = mantissaText(l.m);
          return {
            prompt: `Given log ${fixed(a, 2)} = 0${m}, find log ${written(a, n)}.`,
            options: options(`${n}${m}`, [`0${m}`, `${n + 1}${m}`, `${n - 1}${m}`], (k) => `${n + 1 + k}${m}`),
            steps: [
              `${written(a, n)} = ${fixed(a, 2)} × 10${n === 1 ? "" : sup(n)}, so the characteristic is ${n}.`,
              `The mantissa ${m} comes from the table and does not change: log ${written(a, n)} = ${n}${m}.`,
            ],
            tip: "Moving the decimal point changes only the characteristic, never the mantissa.",
          };
        },
        (rng) =>
          agreeing(rng, (r) => {
            const x = bigNumber(r);
            const y = bigNumber(r);
            const mult = r.next() < 0.5;
            const res = mult ? addLogs(x.log, y.log) : subLogs(x.log, y.log);
            const exact = mult ? x.x * y.x : x.x / y.x;
            const table = antilogValue(res);
            const rows: BoardRow[] = [
              { c: [x.text, barText(x.log), ""] },
              { c: [y.text, barText(y.log), mult ? "add (×)" : "subtract (÷)"] },
              { c: ["", barText(res), ""], line: true },
              { c: [placeDecimal(antilogDigits(res.m), res.c), barText(res), antilogNote(res)], answer: true },
            ];
            return {
              exact,
              table,
              q: {
                prompt: `Use tables to evaluate ${x.text} ${mult ? "×" : "÷"} ${y.text}, to 3 significant figures.`,
                options: options(
                  answerText(table),
                  [shifted(table, 1), shifted(table, -1), answerText(mult ? x.x + y.x : Math.abs(x.x - y.x))],
                  (k) => shifted(table, k + 1),
                ),
                steps: [
                  `log ${x.text} = ${barText(x.log)} and log ${y.text} = ${barText(y.log)}.`,
                  mult
                    ? `Multiplying: add the logs to get ${barText(res)}.`
                    : `Dividing: subtract the logs to get ${barText(res)}.`,
                  `Antilog of ${barText(res)} = ${placeDecimal(antilogDigits(res.m), res.c)} ≈ ${answerText(table)}.`,
                ],
                tip: "Multiply → add the logs. Divide → subtract the logs.",
                board: { kind: "table", headers: H, rows },
              },
            };
          }),
      ],
    },
    {
      title: "Expressing numbers less than 1 in standard form",
      makers: [
        (rng) => {
          const a = tableNumber(rng);
          const n = rng.int(-5, -1);
          const text = written(a, n);
          return {
            prompt: `Write ${text} in standard form.`,
            options: options(
              stdForm(trimZeros(fixed(a, 2)), n),
              [
                stdForm(trimZeros(fixed(a, 2)), n + 1),
                stdForm(trimZeros(fixed(a, 2)), n - 1),
                stdForm(trimZeros(fixed(a, 2)), -n),
              ],
              (k) => stdForm(trimZeros(fixed(a, 2)), n - 1 - k),
            ),
            steps: [
              `Move the point to just after the first non-zero digit: ${trimZeros(fixed(a, 2))}.`,
              `It moved ${-n} place${n === -1 ? "" : "s"} to the right, so the power is ${n}: ${stdForm(trimZeros(fixed(a, 2)), n)}.`,
            ],
            tip: "Numbers less than 1 have a negative power of 10 in standard form.",
          };
        },
        (rng) => {
          const a = tableNumber(rng);
          const n = rng.int(-5, -1);
          return {
            prompt: `Write ${stdForm(trimZeros(fixed(a, 2)), n)} as an ordinary number.`,
            options: options(written(a, n), [written(a, n + 1), written(a, n - 1), written(a, -n)], (k) =>
              written(a, n - 1 - k),
            ),
            steps: [
              `A power of ${n} means move the point ${-n} place${n === -1 ? "" : "s"} to the left.`,
              `${trimZeros(fixed(a, 2))} becomes ${written(a, n)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Logarithms of numbers less than 1",
      makers: [
        (rng) => {
          const s = smallNumber(rng);
          const m = mantissaText(s.log.m);
          const wrongMinus = `−${-s.n}${m}`;
          return {
            prompt: `Given log ${fixed(s.a, 2)} = 0${m}, find log ${s.text} in bar notation.`,
            options: options(
              barText(s.log),
              [barText({ c: s.n - 1, m: s.log.m }), barText({ c: s.n + 1, m: s.log.m }), wrongMinus],
              (k) => barText({ c: s.n - 1 - k, m: s.log.m }),
            ),
            steps: [
              `${s.text} = ${stdForm(trimZeros(fixed(s.a, 2)), s.n)}, so the characteristic is ${s.n}, written ${charText(s.n)}.`,
              `The mantissa stays positive: log ${s.text} = ${barText(s.log)}.`,
            ],
            tip: `Count the zeros straight after the point and add 1. ${s.text} has ${-s.n - 1} such zero${s.n === -2 ? "" : "s"}, so the bar is ${charText(s.n)}.`,
          };
        },
        (rng) => {
          const s = smallNumber(rng);
          const m = mantissaText(s.log.m);
          const dec = decimalText(s.log);
          const decAbs = dec.slice(1);
          return {
            prompt: `Write ${barText(s.log)} as an ordinary negative number.`,
            options: options(
              dec,
              [`−${-s.n}${m}`, `−${-s.n - 1}${m}`, `−${-s.n}.${decAbs.split(".")[1]}`],
              (k) => `−${-s.n + k}${m}`,
            ),
            steps: [`${barText(s.log)} means ${s.n} + 0${m}.`, `${s.n} + 0${m} = ${dec}.`],
            tip: "A bar number is a negative whole number plus a positive decimal. Add them to get the ordinary value.",
          };
        },
        (rng) => {
          const a: Log4 = { c: rng.int(-3, 1), m: rng.int(1000, 9999) };
          const b: Log4 = { c: rng.int(-3, 0), m: rng.int(1000, 9999) };
          const add = rng.next() < 0.5;
          const res = add ? addLogs(a, b) : subLogs(a, b);
          const naive: Log4 = add
            ? { c: a.c + b.c, m: (a.m + b.m) % 10000 }
            : { c: a.c - b.c, m: (a.m - b.m + 10000) % 10000 };
          return {
            prompt: `Simplify ${barText(a)} ${add ? "+" : "−"} ${barText(b)}.`,
            options: options(
              barText(res),
              [barText(naive), barText({ c: res.c + 1, m: res.m }), barText({ c: res.c - 1, m: res.m })],
              (k) => barText({ c: res.c - 1 - k, m: res.m }),
            ),
            steps: add
              ? [
                  `Mantissas: 0${mantissaText(a.m)} + 0${mantissaText(b.m)} = ${fixed((a.m + b.m) / 10000, 4)}. Keep ${mantissaText(res.m)}${a.m + b.m >= 10000 ? " and carry 1" : ""}.`,
                  `Characteristics: ${a.c} + (${b.c})${a.m + b.m >= 10000 ? " + 1" : ""} = ${res.c}. Answer ${barText(res)}.`,
                ]
              : [
                  `Mantissas: 0${mantissaText(a.m)} − 0${mantissaText(b.m)}${a.m < b.m ? ": too small, so borrow 1 from the characteristic" : ""}, giving ${mantissaText(res.m)}.`,
                  `Characteristics: ${a.c} − (${b.c})${a.m < b.m ? " − 1" : ""} = ${res.c}. Answer ${barText(res)}.`,
                ],
            tip: "Work the positive mantissa first, then carry or borrow into the bar characteristic.",
          };
        },
      ],
    },
    {
      title: "Antilogarithms",
      makers: [
        (rng) => {
          const a = tableNumber(rng);
          const c = rng.next() < 0.75 ? rng.int(-4, -1) : rng.int(0, 2);
          const l = logOf(a, c);
          const d = antilogDigits(l.m);
          const ans = trimZeros(placeDecimal(d, c));
          return {
            prompt: `Find the antilog of ${barText(l)}. (Antilog table: ${mantissaText(l.m)} → ${d.toFixed(3)})`,
            options: options(
              ans,
              [trimZeros(placeDecimal(d, c + 1)), trimZeros(placeDecimal(d, c - 1)), trimZeros(placeDecimal(d, -c))],
              (k) => trimZeros(placeDecimal(d, c - 1 - k)),
            ),
            steps: [
              `The table gives the digits ${d.toFixed(3)}.`,
              c < 0
                ? `${charText(c)} means ${-c - 1} zero${c === -2 ? "" : "s"} straight after the point: ${ans}.`
                : `A characteristic of ${c} means ${c + 1} figure${c === 0 ? "" : "s"} before the point: ${ans}.`,
            ],
            tip: antilogRule,
          };
        },
      ],
    },
    {
      title: "Multiplication and division of numbers less than 1",
      makers: [
        (rng) =>
          agreeing(rng, (r) => {
            const x = smallNumber(r, -2);
            const y = r.next() < 0.5 ? smallNumber(r, -1) : bigNumber(r, 1);
            const mult = r.next() < 0.5;
            const res = mult ? addLogs(x.log, y.log) : subLogs(x.log, y.log);
            const exact = mult ? x.x * y.x : x.x / y.x;
            const table = antilogValue(res);
            const carry = mult ? x.log.m + y.log.m >= 10000 : x.log.m < y.log.m;
            return {
              exact,
              table,
              q: {
                prompt: `Use tables to evaluate ${x.text} ${mult ? "×" : "÷"} ${y.text}, to 3 significant figures.`,
                options: options(answerText(table), [shifted(table, 1), shifted(table, -1), shifted(table, 2)], (k) =>
                  shifted(table, -1 - k),
                ),
                steps: [
                  `log ${x.text} = ${barText(x.log)} and log ${y.text} = ${barText(y.log)}.`,
                  `${mult ? "Add" : "Subtract"} the logs${carry ? (mult ? ", carrying 1 into the bar" : ", borrowing 1 from the bar") : ""}: ${barText(res)}.`,
                  `Antilog of ${barText(res)} = ${placeDecimal(antilogDigits(res.m), res.c)} ≈ ${answerText(table)}.`,
                ],
                tip: "Multiply → add the logs. Divide → subtract the logs. The mantissa never goes negative.",
                board: {
                  kind: "table",
                  headers: H,
                  rows: [
                    { c: [x.text, barText(x.log), ""] },
                    { c: [y.text, barText(y.log), mult ? "add (×)" : "subtract (÷)"] },
                    {
                      c: ["", barText(res), carry ? (mult ? "carry 1 into the bar" : "borrow 1 from the bar") : ""],
                      line: true,
                    },
                    { c: [placeDecimal(antilogDigits(res.m), res.c), barText(res), antilogNote(res)], answer: true },
                  ],
                },
              },
            };
          }),
      ],
    },
    {
      title: "Powers and roots of numbers less than 1",
      makers: [
        (rng) =>
          agreeing(rng, (r) => {
            const x = smallNumber(r, -2);
            const k = r.pick([2, 3] as const);
            const { raw, result } = mulLog(x.log, k);
            const exact = x.x ** k;
            const table = antilogValue(result);
            const pow = k === 2 ? "²" : "³";
            const carry = Math.floor(raw.m / 10000);
            return {
              exact,
              table,
              q: {
                prompt: `Use tables to evaluate (${x.text})${pow}, to 3 significant figures.`,
                options: options(answerText(table), [shifted(table, 1), shifted(table, -1), answerText(x.x * k)], (j) =>
                  shifted(table, j + 1),
                ),
                steps: [
                  `log ${x.text} = ${barText(x.log)}. A power means multiply the log by ${k}.`,
                  `Mantissa: 0${mantissaText(x.log.m)} × ${k} = ${fixed(raw.m / 10000, 4)}${carry ? `, carry ${carry}` : ""}. Characteristic: ${x.log.c} × ${k}${carry ? ` + ${carry}` : ""} = ${result.c}. So ${barText(result)}.`,
                  `Antilog of ${barText(result)} = ${placeDecimal(antilogDigits(result.m), result.c)} ≈ ${answerText(table)}.`,
                ],
                tip: "Power → multiply the log by the power, then carry from the mantissa into the bar.",
                board: {
                  kind: "table",
                  headers: H,
                  rows: [
                    { c: [x.text, barText(x.log), ""] },
                    { c: [`(${x.text})${pow}`, `${barText(x.log)} × ${k}`, "multiply by the power"] },
                    {
                      c: ["", `${charText(raw.c)} + ${fixed(raw.m / 10000, 4)}`, `${x.log.c} × ${k} = ${raw.c}`],
                      line: true,
                    },
                    { c: ["", barText(result), carry ? `carry ${carry} into the bar` : ""] },
                    {
                      c: [placeDecimal(antilogDigits(result.m), result.c), barText(result), antilogNote(result)],
                      answer: true,
                    },
                  ],
                },
              },
            };
          }),
        (rng) =>
          agreeing(rng, (r) => {
            const x = smallNumber(r, -3);
            const k = r.pick([2, 3] as const);
            const d = divLog(x.log, k);
            const exact = x.x ** (1 / k);
            const table = antilogValue(d.result);
            const root = k === 2 ? "√" : "∛";
            return {
              exact,
              table,
              q: {
                prompt: `Use tables to evaluate ${root}${x.text}, to 3 significant figures.`,
                options: options(answerText(table), [shifted(table, 1), shifted(table, -1), answerText(x.x / k)], (j) =>
                  shifted(table, j + 1),
                ),
                steps: [
                  `log ${x.text} = ${barText(x.log)}. A ${k === 2 ? "square" : "cube"} root means divide the log by ${k}.`,
                  d.borrow
                    ? `${charText(x.log.c)} does not divide exactly by ${k}, so write ${barText(x.log)} as ${charText(d.c)} + ${fixed(d.m / 10000, 4)}.`
                    : `${charText(x.log.c)} divides exactly by ${k}.`,
                  `${charText(d.c)} ÷ ${k} = ${charText(d.result.c)} and ${fixed(d.m / 10000, 4)} ÷ ${k} ≈ ${fixed(d.result.m / 10000, 4)}, so ${barText(d.result)}.`,
                  `Antilog of ${barText(d.result)} = ${placeDecimal(antilogDigits(d.result.m), d.result.c)} ≈ ${answerText(table)}.`,
                ],
                tip: "Root → divide the log by the root. Borrow first so the bar divides exactly.",
                board: {
                  kind: "table",
                  headers: H,
                  rows: [
                    { c: [x.text, barText(x.log), ""] },
                    { c: [`${root}${x.text}`, `${barText(x.log)} ÷ ${k}`, "divide by the root"] },
                    ...(d.borrow
                      ? [
                          {
                            c: [
                              "",
                              `(${charText(d.c)} + ${fixed(d.m / 10000, 4)}) ÷ ${k}`,
                              `borrow ${d.borrow}: ${barText(x.log)} = ${charText(d.c)} + ${fixed(d.m / 10000, 4)}`,
                            ],
                            line: true,
                          },
                        ]
                      : []),
                    {
                      c: ["", barText(d.result), `${charText(d.c)} ÷ ${k} = ${charText(d.result.c)}`],
                      line: !d.borrow,
                    },
                    {
                      c: [
                        placeDecimal(antilogDigits(d.result.m), d.result.c),
                        barText(d.result),
                        antilogNote(d.result),
                      ],
                      answer: true,
                    },
                  ],
                },
              },
            };
          }),
        (rng) => {
          const l: Log4 = { c: rng.int(-4, -1), m: rng.int(1000, 9999) };
          const k = rng.pick([2, 3] as const);
          if (rng.next() < 0.5) {
            const { raw, result } = mulLog(l, k);
            const naive: Log4 = { c: l.c * k, m: raw.m % 10000 };
            return {
              prompt: `Simplify ${barText(l)} × ${k}.`,
              options: options(
                barText(result),
                [barText(naive), barText({ c: result.c - 1, m: result.m }), barText({ c: result.c + 1, m: result.m })],
                (j) => barText({ c: result.c - 1 - j, m: result.m }),
              ),
              steps: [
                `Mantissa: 0${mantissaText(l.m)} × ${k} = ${fixed(raw.m / 10000, 4)}.`,
                `Characteristic: ${l.c} × ${k}${raw.m >= 10000 ? ` + ${Math.floor(raw.m / 10000)} (carried)` : ""} = ${result.c}. Answer ${barText(result)}.`,
              ],
              tip: "Multiply the mantissa and the characteristic separately, then carry.",
            };
          }
          const d = divLog(l, k);
          const naive: Log4 = { c: Math.trunc(l.c / k) || -1, m: Math.round(l.m / k) };
          return {
            prompt: `Simplify ${barText(l)} ÷ ${k}.`,
            options: options(
              barText(d.result),
              [
                barText(naive),
                barText({ c: d.result.c - 1, m: d.result.m }),
                barText({ c: d.result.c, m: Math.round(l.m / k) }),
              ],
              (j) => barText({ c: d.result.c - 1 - j, m: d.result.m }),
            ),
            steps: [
              d.borrow
                ? `${charText(l.c)} does not divide by ${k}. Borrow ${d.borrow}: ${barText(l)} = ${charText(d.c)} + ${fixed(d.m / 10000, 4)}.`
                : `${charText(l.c)} divides exactly by ${k}.`,
              `${charText(d.c)} ÷ ${k} = ${charText(d.result.c)} and ${fixed(d.m / 10000, 4)} ÷ ${k} ≈ ${fixed(d.result.m / 10000, 4)}. Answer ${barText(d.result)}.`,
            ],
            tip: "Before dividing, borrow so the bar characteristic divides exactly.",
          };
        },
      ],
    },
    {
      title: "Solving simple logarithmic equations",
      makers: [
        (rng) => {
          const a = tableNumber(rng);
          const c = rng.int(-3, -1);
          const l = logOf(a, c);
          const d = antilogDigits(l.m);
          const ans = trimZeros(placeDecimal(d, c));
          return {
            prompt: `Solve log x = ${decimalText(l)}. (Antilog table: ${mantissaText(l.m)} → ${d.toFixed(3)})`,
            options: options(
              ans,
              [
                trimZeros(placeDecimal(d, c + 1)),
                trimZeros(placeDecimal(d, c - 1)),
                sig(10 ** (-(l.c * 10000 + l.m) / 10000), 3),
              ],
              (k) => trimZeros(placeDecimal(d, c - 1 - k)),
            ),
            steps: [
              `Make the mantissa positive: ${decimalText(l)} = ${c} + 0${mantissaText(l.m)} = ${barText(l)}.`,
              `x = antilog of ${barText(l)} = ${ans}.`,
            ],
            tip: "To use the tables, first turn a negative log into bar form: add the next whole number below, keep the rest positive.",
          };
        },
        (rng) => {
          const a = rng.int(2, 9);
          const x = rng.int(2, 12);
          const add = rng.next() < 0.5;
          const b = add ? a * x : 0;
          if (add) {
            return {
              prompt: `Solve log x + log ${a} = log ${b}.`,
              options: options(String(x), [String(b - a), String(a * b), String(b + a)], (k) => String(x + k)),
              steps: [`log x + log ${a} = log ${a}x.`, `So ${a}x = ${b} and x = ${x}.`],
              tip: "Adding logs multiplies the numbers; it does not add them.",
            };
          }
          const q = x;
          return {
            prompt: `Solve log x − log ${a} = log ${q}.`,
            options: options(String(a * q), [String(a + q), String(q - a > 0 ? q - a : a - q), fixed(q / a, 2)], (k) =>
              String(a * q + k),
            ),
            steps: [`log x − log ${a} = log (x ÷ ${a}).`, `So x ÷ ${a} = ${q} and x = ${a * q}.`],
            tip: "Subtracting logs divides the numbers.",
          };
        },
        (rng) => {
          const base = rng.pick([2, 3, 5, 10] as const);
          const k = base === 10 ? rng.int(1, 4) : base === 2 ? rng.int(1, 5) : rng.int(1, 3);
          const p = base ** k;
          const ans = base === 10 ? trimZeros(placeDecimal(1, -k)) : `1/${p}`;
          return {
            prompt: `Solve log${base === 10 ? "" : subBase(base)} x = −${k}.`,
            options: options(
              ans,
              [`−${p}`, String(p), base === 10 ? trimZeros(placeDecimal(1, -k - 1)) : `−1/${p}`],
              (j) => `1/${p * base ** j}`,
            ),
            steps: [
              `Change to index form: x = ${base}${sup(-k)}.`,
              `${base}${sup(-k)} = 1 ÷ ${base}${k === 1 ? "" : sup(k)} = ${ans}.`,
            ],
            tip: "logₐ x = n means x = aⁿ. A negative power gives a fraction, not a negative number.",
          };
        },
        (rng) => {
          const x = rng.int(2, 15);
          const a = x * x;
          return {
            prompt: `Solve 2 log x = log ${a}.`,
            options: options(String(x), [String(a / 2), String(a), String(2 * a)], (k) => String(x + k)),
            steps: [`2 log x = log x².`, `x² = ${a}, and x must be positive for log x to exist, so x = ${x}.`],
            tip: "Move the number in front up as a power: n log x = log xⁿ.",
          };
        },
      ],
    },
  ],
};

function subBase(b: number) {
  const SUB = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
  return String(b)
    .split("")
    .map((d) => SUB[Number(d)])
    .join("");
}
