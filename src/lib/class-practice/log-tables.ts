// src/lib/class-practice/log-tables.ts
// Calculations with four-figure log tables, laid out the way they are worked
// on the board: a No. | Log table, the working line, then the antilog.
// Log values are log₁₀ rounded to 4 decimal places (what the tables give).
// Bar notation: 2̄.6395 means −2 + 0.6395. The characteristic is negative,
// the mantissa (decimal part) always stays positive.
import { build, type ClassQuestion } from "./types";

const H = ["No.", "Log", "Working"] as const;

export const LOG_TABLE_QUESTIONS: readonly ClassQuestion[] = [
  // SSS 1, first term: logarithms of numbers greater than one.
  ...build(
    "ss1",
    1,
    [
      {
        t: "Logarithms",
        w: "market",
        q: "What is the characteristic of log 4,630?",
        o: ["3", "4", "0.6656", "2"],
        s: ["Write the number in standard form: 4,630 = 4.63 × 10³.", "The power of 10 is the characteristic: 3. (log 4,630 = 3.6656)"],
        h: "Characteristic = (number of digits before the decimal point) − 1.",
      },
      {
        t: "Logarithms",
        w: "market",
        q: "Use tables to evaluate 34.5 × 2.18, to 3 significant figures.",
        o: ["75.2", "36.7", "7.52", "752"],
        s: ["Find each log: log 34.5 = 1.5378, log 2.18 = 0.3385.", "Multiplying numbers means adding logs: 1.5378 + 0.3385 = 1.8763.", "Antilog of 1.8763: digits 7521, characteristic 1 means 2 figures before the point: 75.21 ≈ 75.2."],
        h: "Multiply → add the logs. Divide → subtract the logs.",
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["34.5", "1.5378", ""] },
            { c: ["2.18", "0.3385", "add (×)"] },
            { c: ["", "1.8763", ""], line: true },
            { c: ["75.21", "1.8763", "antilog"], answer: true },
          ],
        },
      },
      {
        t: "Logarithms",
        w: "market",
        q: "Use tables to evaluate 486 ÷ 23.7, to 3 significant figures.",
        o: ["20.5", "2.05", "205", "462"],
        s: ["log 486 = 2.6866 and log 23.7 = 1.3747.", "Dividing means subtracting logs: 2.6866 − 1.3747 = 1.3119.", "Antilog of 1.3119 = 20.51 ≈ 20.5."],
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["486", "2.6866", ""] },
            { c: ["23.7", "1.3747", "subtract (÷)"] },
            { c: ["", "1.3119", ""], line: true },
            { c: ["20.51", "1.3119", "antilog"], answer: true },
          ],
        },
      },
      {
        t: "Logarithms",
        w: "market",
        q: "Use tables to evaluate (3.14)², to 3 significant figures.",
        o: ["9.86", "6.28", "0.986", "98.6"],
        s: ["log 3.14 = 0.4969.", "For a square, multiply the log by 2: 0.4969 × 2 = 0.9938.", "Antilog of 0.9938 = 9.858 ≈ 9.86."],
        h: "Power → multiply the log by the power. Root → divide the log by the root.",
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["3.14", "0.4969", ""] },
            { c: ["(3.14)²", "0.4969 × 2", "multiply by the power"] },
            { c: ["", "0.9938", ""], line: true },
            { c: ["9.858", "0.9938", "antilog"], answer: true },
          ],
        },
      },
      {
        t: "Logarithms",
        w: "market",
        q: "Use tables to evaluate √57.6, to 3 significant figures.",
        o: ["7.59", "28.8", "2.40", "75.9"],
        s: ["log 57.6 = 1.7604.", "A square root halves the log: 1.7604 ÷ 2 = 0.8802.", "Antilog of 0.8802 = 7.590 ≈ 7.59."],
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["57.6", "1.7604", ""] },
            { c: ["√57.6", "1.7604 ÷ 2", "divide by the root"] },
            { c: ["", "0.8802", ""], line: true },
            { c: ["7.590", "0.8802", "antilog"], answer: true },
          ],
        },
      },
    ],
    "core",
    "lg",
  ),

  // SSS 2, first term: logarithms of numbers less than one.
  ...build(
    "ss2",
    1,
    [
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Find log 0.0436 in bar notation. (log 4.36 = 0.6395)",
        o: ["2̄.6395", "1̄.6395", "−2.6395", "2.6395"],
        s: ["0.0436 = 4.36 × 10⁻², so the characteristic is −2, written 2̄.", "The mantissa stays positive: log 0.0436 = 2̄.6395."],
        h: "Count the zeros after the point, then add 1: 0.0436 has one zero, so the characteristic is 2̄.",
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Find the antilog of 2̄.3010.",
        o: ["0.02", "0.2", "200", "0.002"],
        s: ["The digits from the antilog table for .3010 are 2000.", "2̄ means one zero after the point before the digits: 0.02."],
        h: "Antilog with a bar: 1̄ → 0.x, 2̄ → 0.0x, 3̄ → 0.00x. Bar n gives n − 1 zeros after the point.",
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Find the antilog of 3̄.6990.",
        o: ["0.005", "0.05", "0.0005", "5000"],
        s: ["The antilog table gives 5000 for .6990.", "3̄ means two zeros after the point: 0.005."],
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Simplify 1̄.6 + 2̄.7.",
        o: ["2̄.3", "3̄.3", "1̄.3", "4̄.3"],
        s: ["Add the positive mantissas first: 0.6 + 0.7 = 1.3. Carry the 1.", "Characteristics: −1 + (−2) + 1 = −2, so the answer is 2̄.3."],
        h: "Work the mantissa first, then carry into the bar characteristic.",
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Simplify 2̄.6 × 2.",
        o: ["3̄.2", "4̄.2", "4̄.12", "3̄.12"],
        s: ["Mantissa: 0.6 × 2 = 1.2. Keep 0.2 and carry 1.", "Characteristic: −2 × 2 = −4, then −4 + 1 = −3. Answer 3̄.2."],
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Simplify 1̄.4 ÷ 2.",
        o: ["1̄.7", "1̄.2", "0.7", "−0.7"],
        s: ["−1 does not divide evenly by 2, so rewrite 1̄.4 as 2̄ + 1.4.", "Now divide each part: 2̄ ÷ 2 = 1̄ and 1.4 ÷ 2 = 0.7. Answer 1̄.7."],
        h: "Before dividing, borrow so the bar characteristic divides exactly by the root.",
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Use tables to evaluate 0.0436 × 3.7, to 3 significant figures.",
        o: ["0.161", "1.61", "0.0161", "0.403"],
        s: ["log 0.0436 = 2̄.6395 and log 3.7 = 0.5682.", "Add: 0.6395 + 0.5682 = 1.2077, carry 1 into 2̄ to get 1̄.2077.", "Antilog: digits 1613, and 1̄ gives 0.1613 ≈ 0.161."],
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["0.0436", "2̄.6395", ""] },
            { c: ["3.7", "0.5682", "add (×)"] },
            { c: ["", "1̄.2077", "carry 1 into 2̄"], line: true },
            { c: ["0.1613", "1̄.2077", "antilog: 1̄ → 0.x"], answer: true },
          ],
        },
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Use tables to evaluate 0.836 ÷ 4.25, to 3 significant figures.",
        o: ["0.197", "1.97", "0.0197", "0.213"],
        s: ["log 0.836 = 1̄.9222 and log 4.25 = 0.6284.", "Subtract: 1̄.9222 − 0.6284 = 1̄.2938.", "Antilog: 1̄ gives 0.1967 ≈ 0.197."],
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["0.836", "1̄.9222", ""] },
            { c: ["4.25", "0.6284", "subtract (÷)"] },
            { c: ["", "1̄.2938", ""], line: true },
            { c: ["0.1967", "1̄.2938", "antilog: 1̄ → 0.x"], answer: true },
          ],
        },
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Use tables to evaluate (0.0436)³, in standard form to 3 significant figures.",
        o: ["8.29 × 10⁻⁵", "8.29 × 10⁻⁶", "8.29 × 10⁻⁴", "1.31 × 10⁻¹"],
        s: ["log 0.0436 = 2̄.6395. A cube means multiply the log by 3.", "Mantissa: 0.6395 × 3 = 1.9185, carry 1. Characteristic: −2 × 3 + 1 = −5, so 5̄.9185.", "Antilog: digits 8289, 5̄ means four zeros after the point: 0.00008289 ≈ 8.29 × 10⁻⁵."],
        h: "Power → multiply the log by the power, then carry from the mantissa into the bar.",
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["0.0436", "2̄.6395", ""] },
            { c: ["(0.0436)³", "2̄.6395 × 3", "multiply by the power"] },
            { c: ["", "6̄ + 1.9185", "−2 × 3 = −6; 0.6395 × 3 = 1.9185"], line: true },
            { c: ["", "5̄.9185", "carry 1 into the bar"] },
            { c: ["0.00008289", "5̄.9185", "antilog: 5̄ → 0.0000x"], answer: true },
          ],
        },
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Use tables to evaluate ∛0.0436, to 3 significant figures.",
        o: ["0.352", "0.0352", "0.0145", "3.52"],
        s: ["log 0.0436 = 2̄.6395. A cube root means divide the log by 3.", "2̄ does not divide by 3, so write it as 3̄ + 1.6395.", "3̄ ÷ 3 = 1̄ and 1.6395 ÷ 3 = 0.5465, so 1̄.5465. Antilog: 0.3520 ≈ 0.352."],
        h: "Root → divide the log by the root. Borrow first so the bar divides exactly.",
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["0.0436", "2̄.6395", ""] },
            { c: ["∛0.0436", "2̄.6395 ÷ 3", "divide by the root"] },
            { c: ["", "(3̄ + 1.6395) ÷ 3", "borrow: 2̄.6395 = 3̄ + 1.6395"], line: true },
            { c: ["", "1̄.5465", "3̄ ÷ 3 = 1̄; 1.6395 ÷ 3 = 0.5465"] },
            { c: ["0.3520", "1̄.5465", "antilog: 1̄ → 0.x"], answer: true },
          ],
        },
      },
      {
        t: "Logarithms of numbers less than one",
        w: "market",
        q: "Use tables to evaluate √0.0729.",
        o: ["0.27", "0.027", "2.7", "0.0365"],
        s: ["log 0.0729 = 2̄.8627. Divide by 2 for a square root.", "2̄ divides exactly: 2̄ ÷ 2 = 1̄ and 0.8627 ÷ 2 = 0.4314 (to 4 d.p.).", "Antilog of 1̄.4314 = 0.2700. Check: 0.27² = 0.0729 ✓."],
        b: {
          kind: "table",
          headers: H,
          rows: [
            { c: ["0.0729", "2̄.8627", ""] },
            { c: ["√0.0729", "2̄.8627 ÷ 2", "divide by the root"] },
            { c: ["", "1̄.4314", "2̄ ÷ 2 = 1̄; 0.8627 ÷ 2 ≈ 0.4314"], line: true },
            { c: ["0.2700", "1̄.4314", "antilog: 1̄ → 0.x"], answer: true },
          ],
        },
      },
    ],
    "core",
    "lg",
  ),
];
