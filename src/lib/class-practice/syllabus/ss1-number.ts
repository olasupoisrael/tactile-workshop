// src/lib/class-practice/syllabus/ss1-number.ts
// SSS 1 Chapters 1–8 (New Concept Mathematics SS 1): number bases, modular
// arithmetic, indices, logarithms, sets (1) and (2), change of subject and
// variation, and quadratic equations.
import {
  commas,
  fixed,
  frac,
  gcd,
  lead,
  lin,
  nonZero,
  num,
  options,
  quad,
  rootsText,
  signed,
  stdForm,
  sup,
  tableNumber,
  term,
} from "./helpers";
import {
  addLogs,
  antilogDigits,
  antilogValue,
  barText,
  logOf,
  mantissaText,
  mulLog,
  divLog,
  placeDecimal,
  trimZeros,
} from "./logs";
import { SS2_LOGS_CHAPTER, agreeing, answerText, antilogNote, H, shifted, written } from "./ss2-logs";
import { SS2_QUADRATICS } from "./ss2-algebra";
import type { SyllabusChapter } from "./types";
import { expandRows, factoriseRows, lines, rootRows } from "./board-algebra";

const SUBS = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
const sub = (n: number) =>
  String(n)
    .split("")
    .map((d) => SUBS[Number(d)])
    .join("");
/** 1011₂ */
const inBase = (n: number, b: number) => `${n.toString(b).toUpperCase()}${sub(b)}`;
const expansion = (digits: string, b: number) =>
  digits
    .split("")
    .map((d, i) => `${d} × ${b}${sup(digits.length - 1 - i)}`)
    .join(" + ");

export const SS1_NUMBER_BASES: SyllabusChapter = {
  n: 1,
  title: "Number base system",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Number bases",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 5, 6, 7, 8]);
          const good = [1, 2, 3].map(() => rng.int(b, b * b * b - 1).toString(b));
          const badDigit = rng.int(b, 9);
          const bad = `${rng.int(1, b - 1)}${badDigit}${rng.int(0, b - 1)}`;
          return {
            prompt: `Which of these is NOT a valid base-${b} numeral?`,
            options: options(bad, good, (k) => (k + 1).toString(b)),
            steps: [
              `Base ${b} uses only the digits 0 to ${b - 1}.`,
              `${bad} contains the digit ${badDigit}, which is not allowed in base ${b}.`,
            ],
            tip: "In base b, the largest digit is b − 1.",
          };
        },
      ],
    },
    {
      title: "Conversion of numbers in other bases to base 10",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 4, 5, 6, 7, 8]);
          const n = rng.int(b * b, b ** 4 - 1);
          const d = n.toString(b);
          return {
            prompt: `Convert ${d}${sub(b)} to base ten.`,
            options: options(String(n), [d, String(n + b), String(n - 1)], (k) => String(n + k + 1)),
            steps: [
              "Multiply each digit by its place value (powers of the base) and add.",
              `${expansion(d, b)} = ${n}.`,
            ],
            tip: "Place values in base b, from the right: 1, b, b², b³, …",
          };
        },
      ],
    },
    {
      title: "Conversion of numbers involving fractions (bicimals) to base 10",
      makers: [
        (rng) => {
          const whole = rng.int(1, 15);
          const fracBits = rng.pick(["1", "01", "11", "101", "011"]);
          const value = whole + fracBits.split("").reduce((s, bit, i) => s + Number(bit) / 2 ** (i + 1), 0);
          const parts = fracBits.split("").map((bit, i) => `${bit} × 2${sup(-(i + 1))}`);
          return {
            prompt: `Convert ${whole.toString(2)}.${fracBits}₂ to base ten.`,
            options: options(
              num(value),
              [`${whole}.${fracBits}`, num(whole + Number(`0.${fracBits}`) / 2), num(value + 0.5)],
              (k) => num(value + k / 4 + 0.25),
            ),
            steps: [
              `Whole part: ${whole.toString(2)}₂ = ${whole}.`,
              `After the point the places are 2⁻¹, 2⁻², 2⁻³: ${parts.join(" + ")} = ${num(value - whole)}.`,
              `Total: ${num(value)}.`,
            ],
            tip: "After the binary point, the places are ½, ¼, ⅛, …",
          };
        },
      ],
    },
    {
      title: "Conversion from one base to another",
      makers: [
        (rng) => {
          const from = rng.pick([3, 4, 5, 6, 7]);
          let to = rng.pick([2, 3, 4, 5, 8]);
          if (to === from) to = 2;
          const n = rng.int(from * 2, from ** 3 - 1);
          return {
            prompt: `Convert ${n.toString(from)}${sub(from)} to base ${to}.`,
            options: options(
              inBase(n, to),
              [
                `${n.toString(from)}${sub(to)}`,
                inBase(n + 1, to),
                `${n.toString(to).split("").reverse().join("")}${sub(to)}`,
              ],
              (k) => inBase(n + k + 1, to),
            ),
            steps: [
              `First change to base ten: ${expansion(n.toString(from), from)} = ${n}.`,
              `Then divide ${n} by ${to} repeatedly and read the remainders upwards: ${inBase(n, to)}.`,
            ],
            tip: "Between two bases that are not 10, go through base ten.",
            board: { kind: "ladder", n, base: to },
          };
        },
        (rng) => {
          const b = rng.pick([2, 5, 8]);
          const n = rng.int(20, b === 2 ? 120 : 400);
          return {
            prompt: `Convert ${n} to base ${b}.`,
            options: options(
              inBase(n, b),
              [`${n.toString(b).split("").reverse().join("")}${sub(b)}`, inBase(n - 1, b), inBase(n + b, b)],
              (k) => inBase(n + k + 2, b),
            ),
            steps: [
              `Divide by ${b} again and again, writing each remainder.`,
              `Read the remainders from the bottom up: ${inBase(n, b)}.`,
            ],
            tip: "Read the remainders from the BOTTOM up. Reading top-down reverses the number.",
            board: { kind: "ladder", n, base: b },
          };
        },
      ],
    },
    {
      title: "Basic operations in number bases",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 4, 5, 6, 7, 8]);
          const op = rng.pick(["+", "−", "×"] as const);
          let x = rng.int(b, b ** 3 - 1);
          let y = rng.int(b, op === "×" ? b * b - 1 : b ** 3 - 1);
          if (op === "−" && y > x) [x, y] = [y, x];
          const r = op === "+" ? x + y : op === "−" ? x - y : x * y;
          return {
            prompt: `Work in base ${b}: ${x.toString(b)}${sub(b)} ${op} ${y.toString(b)}${sub(b)}.`,
            options: options(
              inBase(r, b),
              [
                `${String(Number(x.toString(b)) + (op === "+" ? 1 : op === "−" ? -1 : 0) * Number(y.toString(b)) || Number(x.toString(b)) * Number(y.toString(b)))}${sub(b)}`,
                inBase(r + 1, b),
                inBase(Math.max(0, r - b), b),
              ],
              (k) => inBase(r + k + 2, b),
            ),
            steps: [`In base ten: ${x} ${op} ${y} = ${r}.`, `Change ${r} back to base ${b}: ${inBase(r, b)}.`],
            tip: `When a column reaches ${b}, carry 1 (base ${b}), not when it reaches 10.`,
          };
        },
      ],
    },
    {
      title: "Equations involving number bases",
      makers: [
        (rng) => {
          const x = rng.int(4, 9);
          const a = rng.int(1, 3);
          const c = rng.int(0, x - 1);
          const val = a * x + c;
          return {
            prompt: `Find x if ${a}${c}ₓ = ${val} (in base ten).`,
            options: options(String(x), [String(val - c), String(x + 1), String(Math.floor(val / 10))], (k) =>
              String(x + k + 2),
            ),
            steps: [`${a}${c}ₓ = ${a} × x + ${c}.`, `${a}x + ${c} = ${val}, so ${a}x = ${val - c} and x = ${x}.`],
          };
        },
        (rng) => {
          const x = rng.int(3, 9);
          const val = x * x + 2 * x + 1;
          return {
            prompt: `Find the base x if 121ₓ = ${val}.`,
            options: options(String(x), [String(x + 1), String(x - 1), String(val % 10)], (k) => String(x + k + 2)),
            steps: [`121ₓ = x² + 2x + 1 = (x + 1)².`, `(x + 1)² = ${val}, so x + 1 = ${x + 1} and x = ${x}.`],
          };
        },
      ],
    },
    {
      title: "Application of number bases to computers",
      makers: [
        (rng) => {
          const bits = rng.pick([4, 5, 6, 7, 8]);
          return {
            prompt: `A computer stores whole numbers in ${bits} bits. What is the largest number it can store (in base ten)?`,
            options: options(
              String(2 ** bits - 1),
              [String(2 ** bits), String(bits * 2), String(2 ** (bits - 1))],
              (k) => String(2 ** bits - 1 + k),
            ),
            steps: [
              `The largest ${bits}-bit number is ${"1".repeat(bits)}₂.`,
              `That is 2${sup(bits)} − 1 = ${2 ** bits - 1}.`,
            ],
          };
        },
        (rng) => {
          const n = rng.int(9, 63);
          return {
            prompt: `Computers store numbers in binary. Write ${n} in binary.`,
            options: options(
              inBase(n, 2),
              [inBase(n + 1, 2), `${n.toString(2).split("").reverse().join("")}₂`, inBase(n - 2, 2)],
              (k) => inBase(n + k + 2, 2),
            ),
            steps: ["Divide by 2 repeatedly and note the remainders.", `Read from the bottom up: ${inBase(n, 2)}.`],
            board: { kind: "ladder", n, base: 2 },
          };
        },
      ],
    },
  ],
};

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const mod = (a: number, n: number) => ((a % n) + n) % n;

export const SS1_MODULAR: SyllabusChapter = {
  n: 2,
  title: "Modular arithmetic",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Operations on integers",
      makers: [
        (rng) => {
          const a = nonZero(rng, -12, 12);
          const b = nonZero(rng, -9, 9);
          const c = nonZero(rng, -9, 9);
          const r = a * b - c;
          return {
            prompt: `Evaluate (${signed(a)}) × (${signed(b)}) − (${signed(c)}).`,
            options: options(signed(r), [signed(a * b + c), signed(-a * b - c), signed(a + b - c)], (k) =>
              signed(r + k),
            ),
            steps: [
              `(${signed(a)}) × (${signed(b)}) = ${signed(a * b)}.`,
              `${signed(a * b)} − (${signed(c)}) = ${signed(r)}.`,
            ],
            tip: "Subtracting a negative is the same as adding.",
          };
        },
      ],
    },
    {
      title: "Circular variables and modular arithmetic",
      makers: [
        (rng) => {
          const start = rng.int(0, 6);
          const d = rng.int(10, 200);
          const ans = DAYS[(start + d) % 7];
          return {
            prompt: `Today is ${DAYS[start]}. What day of the week will it be in ${d} days?`,
            options: options(
              ans,
              [DAYS[(start + d + 1) % 7], DAYS[(start + d + 6) % 7], DAYS[(start + (d % 10)) % 7]],
              (k) => DAYS[(start + d + k + 1) % 7],
            ),
            steps: [
              `Days repeat every 7: ${d} = ${Math.floor(d / 7)} × 7 + ${d % 7}, so ${d} ≡ ${d % 7} (mod 7).`,
              `${d % 7} day${d % 7 === 1 ? "" : "s"} after ${DAYS[start]} is ${ans}.`,
            ],
            tip: "For days of the week, work in mod 7.",
          };
        },
        (rng) => {
          const n = rng.pick([4, 5, 6, 7, 9, 12]);
          const a = rng.int(n + 1, 200);
          return {
            prompt: `Find ${a} (mod ${n}).`,
            options: options(
              String(a % n),
              [String(Math.floor(a / n)), String(n - (a % n)), String((a % n) + 1)],
              (k) => String(mod(a + k + 2, n)),
            ),
            steps: [
              `${a} = ${Math.floor(a / n)} × ${n} + ${a % n}.`,
              `The remainder is ${a % n}, so ${a} ≡ ${a % n} (mod ${n}).`,
            ],
          };
        },
        (rng) => {
          const now = rng.int(0, 23);
          const add = rng.int(10, 100);
          const t = (now + add) % 24;
          const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;
          return {
            prompt: `It is ${hh(now)} on a 24-hour clock. What time will it be ${add} hours later?`,
            options: options(hh(t), [hh((now + add) % 12), hh((t + 1) % 24), hh(add % 24)], (k) =>
              hh((t + 2 + k) % 24),
            ),
            steps: [`Work in mod 24: ${now} + ${add} = ${now + add}.`, `${now + add} ≡ ${t} (mod 24), so ${hh(t)}.`],
          };
        },
      ],
    },
    {
      title: "Algebraic processes in modular arithmetic",
      makers: [
        (rng) => {
          const n = rng.pick([5, 6, 7, 8, 9]);
          const a = rng.int(2, 20);
          const b = rng.int(2, 20);
          const mul = rng.next() < 0.5;
          const r = mul ? mod(a * b, n) : mod(a + b, n);
          return {
            prompt: `Evaluate ${a} ${mul ? "×" : "+"} ${b} (mod ${n}).`,
            options: options(
              String(r),
              [String(mul ? a * b : a + b), String(mod(r + 1, n)), String(mod(mul ? a + b : a * b, n))],
              (k) => String(mod(r + k + 2, n)),
            ),
            steps: [
              `${a} ${mul ? "×" : "+"} ${b} = ${mul ? a * b : a + b}.`,
              `${mul ? a * b : a + b} ÷ ${n} leaves remainder ${r}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Simple equations in modular arithmetic",
      makers: [
        (rng) => {
          const n = rng.pick([5, 7]);
          const a = rng.int(2, n - 1);
          const x = rng.int(1, n - 1);
          const b = mod(a * x, n);
          return {
            prompt: `Solve ${a}x ≡ ${b} (mod ${n}), where 0 ≤ x < ${n}.`,
            options: options(String(x), [String(mod(x + 1, n)), String(b), String(mod(b - a, n))], (k) =>
              String(mod(x + k + 2, n)),
            ),
            steps: [
              `Try x = 0, 1, 2, … in ${a}x (mod ${n}).`,
              `${a} × ${x} = ${a * x} ≡ ${b} (mod ${n}), so x = ${x}.`,
            ],
            tip: "With a small modulus, test each value from 0 to n − 1.",
          };
        },
        (rng) => {
          const n = rng.pick([6, 8, 9, 12]);
          const a = rng.int(2, 20);
          const b = rng.int(0, n - 1);
          const x = mod(b - a, n);
          return {
            prompt: `Solve x + ${a} ≡ ${b} (mod ${n}), where 0 ≤ x < ${n}.`,
            options: options(String(x), [String(b - a), String(mod(a - b, n)), String(mod(x + 1, n))], (k) =>
              String(mod(x + k + 2, n)),
            ),
            steps: [
              `x ≡ ${b} − ${a} = ${signed(b - a)} (mod ${n}).`,
              `Add multiples of ${n} until it lies from 0 to ${n - 1}: x = ${x}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Application of modular arithmetic to real-life situations",
      makers: [
        (rng) => {
          const cycle = rng.pick([4, 5, 8]);
          const start = rng.int(0, 6);
          const k = rng.int(3, 12);
          const days = cycle * k;
          const ans = DAYS[(start + days) % 7];
          return {
            prompt: `A village market holds every ${cycle} days. It held on a ${DAYS[start]}. On which day of the week will the market hold after ${k} more market days?`,
            options: options(
              ans,
              [DAYS[(start + k) % 7], DAYS[(start + days + 1) % 7], DAYS[(start + cycle) % 7]],
              (j) => DAYS[(start + days + 2 + j) % 7],
            ),
            steps: [
              `${k} market days = ${k} × ${cycle} = ${days} days.`,
              `${days} ≡ ${days % 7} (mod 7), so it falls ${days % 7} day${days % 7 === 1 ? "" : "s"} after ${DAYS[start]}: ${ans}.`,
            ],
          };
        },
      ],
    },
  ],
};

export const SS1_INDICES: SyllabusChapter = {
  n: 3,
  title: "Indices",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Standard form",
      makers: [
        (rng) => {
          const a = tableNumber(rng);
          const n = rng.int(3, 8);
          const x = Math.round(a * 10 ** n);
          return {
            prompt: `Write ${commas(x)} in standard form.`,
            options: options(
              stdForm(trimZeros(fixed(a, 2)), n),
              [
                stdForm(trimZeros(fixed(a, 2)), n - 1),
                stdForm(trimZeros(fixed(a * 10, 1)), n - 1),
                stdForm(trimZeros(fixed(a, 2)), -n),
              ],
              (k) => stdForm(trimZeros(fixed(a, 2)), n + k + 1),
            ),
            steps: [
              "Standard form is A × 10ⁿ with 1 ≤ A < 10.",
              `Move the point ${n} places left: ${stdForm(trimZeros(fixed(a, 2)), n)}.`,
            ],
          };
        },
        (rng) => {
          const a = rng.int(2, 9);
          const b = rng.int(2, 9);
          const m = rng.int(2, 6);
          const n = rng.int(2, 6);
          const prod = a * b;
          const A = prod >= 10 ? prod / 10 : prod;
          const N = m + n + (prod >= 10 ? 1 : 0);
          return {
            prompt: `Evaluate (${a} × 10${sup(m)}) × (${b} × 10${sup(n)}), giving the answer in standard form.`,
            options: options(
              stdForm(num(A), N),
              [stdForm(String(prod), m + n), stdForm(num(A), m * n), stdForm(num(A), m + n)],
              (k) => stdForm(num(A), N + k + 1),
            ),
            steps: [
              `Multiply the numbers: ${a} × ${b} = ${prod}. Add the powers: 10${sup(m + n)}.`,
              prod >= 10 ? `${prod} × 10${sup(m + n)} = ${stdForm(num(A), N)}.` : `${stdForm(num(A), N)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Laws of indices",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 5, 10]);
          const m = rng.int(2, 8);
          const n = rng.int(2, 8);
          const k = rng.int(1, m + n - 1);
          const e = m + n - k;
          return {
            prompt: `Simplify (${b}${sup(m)} × ${b}${sup(n)}) ÷ ${b}${sup(k)}, leaving the answer as a power of ${b}.`,
            options: options(
              `${b}${sup(e)}`,
              [`${b}${sup(m * n - k)}`, `${b}${sup(m + n + k)}`, `${b * b}${sup(e)}`],
              (j) => `${b}${sup(e + j + 1)}`,
            ),
            steps: [
              "Multiply → add powers; divide → subtract powers (same base).",
              `${m} + ${n} − ${k} = ${e}, so ${b}${sup(e)}.`,
            ],
            tip: "aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ.",
          };
        },
        (rng) => {
          const m = rng.int(2, 5);
          const n = rng.int(2, 4);
          const c = rng.int(2, 5);
          return {
            prompt: `Simplify (${c}x${sup(m)})${sup(n)}.`,
            options: options(
              `${c ** n}x${sup(m * n)}`,
              [`${c}x${sup(m * n)}`, `${c * n}x${sup(m + n)}`, `${c ** n}x${sup(m + n)}`],
              (j) => `${c ** n}x${sup(m * n + j + 1)}`,
            ),
            steps: [
              `Raise BOTH the number and the letter to the power ${n}.`,
              `${c}${sup(n)} = ${c ** n} and (x${sup(m)})${sup(n)} = x${sup(m * n)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Zero and negative indices",
      makers: [
        (rng) => {
          const p = rng.int(2, 5);
          let q = rng.int(2, 7);
          while (gcd(p, q) !== 1) q += 1;
          const n = rng.int(1, 3);
          const zero = rng.next() < 0.3;
          if (zero) {
            const b = rng.int(2, 99);
            return {
              prompt: `Evaluate ${b}⁰ + ${p}⁻¹.`,
              options: options(frac(p + 1, p), [frac(1, p), String(b + p), frac(b * p + 1, p)], (k) =>
                frac(p + 1 + k, p),
              ),
              steps: [
                `Any non-zero number to the power 0 is 1: ${b}⁰ = 1.`,
                `${p}⁻¹ = 1/${p}. Total: 1 + 1/${p} = ${frac(p + 1, p)}.`,
              ],
              tip: "a⁰ = 1, not 0.",
            };
          }
          return {
            prompt: `Evaluate (${p}/${q})${sup(-n)}.`,
            options: options(
              frac(q ** n, p ** n),
              [frac(p ** n, q ** n), frac(-(p ** n), q ** n), frac(q * n, p)],
              (k) => frac(q ** n + k, p ** n),
            ),
            steps: [
              "A negative power means take the reciprocal.",
              `(${p}/${q})${sup(-n)} = (${q}/${p})${sup(n)} = ${frac(q ** n, p ** n)}.`,
            ],
            tip: "A negative index flips the fraction; it does not make the answer negative.",
          };
        },
      ],
    },
    {
      title: "Fractional indices",
      makers: [
        (rng) => {
          const base = rng.pick([2, 3, 4, 5]);
          const q = rng.pick([2, 3]);
          const p = rng.pick(q === 2 ? [1, 3, 5] : [1, 2, 4]);
          const N = base ** q;
          const neg = rng.next() < 0.3;
          const v = base ** p;
          return {
            prompt: `Evaluate ${N}^(${neg ? "−" : ""}${p}/${q}).`,
            options: options(
              neg ? frac(1, v) : String(v),
              [neg ? String(v) : frac(1, v), num((N * p) / q, 2), String(N ** p)],
              (k) => (neg ? frac(1, v + k) : String(v + k)),
            ),
            steps: [
              `The bottom of the fraction is the root: ${q === 2 ? "√" : "∛"}${N} = ${base}.`,
              `The top is the power: ${base}${sup(p)} = ${v}.${neg ? ` The minus sign means reciprocal: 1/${v}.` : ""}`,
            ],
            tip: "a^(p/q): take the qth root first (smaller numbers), then raise to the power p.",
          };
        },
      ],
    },
    {
      title: "Problems involving indicial equations",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 5]);
          const x = rng.int(-2, 5);
          const k = rng.int(-3, 3);
          const rhsPow = x + k;
          const rhs = rhsPow >= 0 ? String(b ** rhsPow) : `1/${b ** -rhsPow}`;
          return {
            prompt: `Solve ${k === 0 ? `${b}ˣ` : `${b}^(x ${k > 0 ? "+" : "−"} ${Math.abs(k)})`} = ${rhs}.`,
            options: options(
              `x = ${signed(x)}`,
              [`x = ${signed(rhsPow)}`, `x = ${signed(-x)}`, `x = ${signed(x + 1)}`],
              (j) => `x = ${signed(x + j + 2)}`,
            ),
            steps: [
              `Write ${rhs} as a power of ${b}: ${b}${sup(rhsPow)}.`,
              `Equate powers: x ${k >= 0 ? "+" : "−"} ${Math.abs(k)} = ${signed(rhsPow)}, so x = ${signed(x)}.`,
            ],
            tip: "Make the bases equal, then equate the powers.",
          };
        },
        (rng) => {
          const pairs = [
            { a: 4, b: 8, base: 2, pa: 2, pb: 3 },
            { a: 9, b: 27, base: 3, pa: 2, pb: 3 },
            { a: 8, b: 4, base: 2, pa: 3, pb: 2 },
            { a: 25, b: 125, base: 5, pa: 2, pb: 3 },
            { a: 27, b: 9, base: 3, pa: 3, pb: 2 },
          ];
          const p = rng.pick(pairs);
          return {
            prompt: `Solve ${p.a}ˣ = ${p.b}.`,
            options: options(
              `x = ${frac(p.pb, p.pa)}`,
              [`x = ${frac(p.pa, p.pb)}`, `x = ${frac(p.b, p.a)}`, `x = ${p.pb - p.pa}`],
              (k) => `x = ${frac(p.pb + k, p.pa)}`,
            ),
            steps: [
              `${p.a} = ${p.base}${sup(p.pa)} and ${p.b} = ${p.base}${sup(p.pb)}.`,
              `${p.pa}x = ${p.pb}, so x = ${frac(p.pb, p.pa)}.`,
            ],
          };
        },
      ],
    },
  ],
};

const LOG_TABLES = SS2_LOGS_CHAPTER.sections[0].makers;

export const SS1_LOGARITHMS: SyllabusChapter = {
  n: 4,
  title: "Logarithms",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Deducing logarithms from indices and standard form",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 4, 5, 10]);
          const n = rng.int(2, b === 10 ? 5 : 5);
          const v = b ** n;
          return {
            prompt: `Write ${b}${sup(n)} = ${commas(v)} in logarithm form.`,
            options: options(
              `log${b === 10 ? "" : sub(b)} ${commas(v)} = ${n}`,
              [
                `log${b === 10 ? "" : sub(b)} ${n} = ${commas(v)}`,
                `log${sub(n)} ${commas(v)} = ${b}`,
                `log${b === 10 ? "" : sub(b)} ${commas(v)} = ${b}`,
              ],
              (k) => `log${b === 10 ? "" : sub(b)} ${commas(v)} = ${n + k + 1}`,
            ),
            steps: ["bⁿ = N is the same as log_b N = n.", `So log${b === 10 ? "" : sub(b)} ${commas(v)} = ${n}.`],
            tip: "The base stays the base; the power becomes the answer of the log.",
          };
        },
        (rng) => {
          const a = tableNumber(rng);
          const l = logOf(a, 0);
          const n = rng.int(1, 4);
          return {
            prompt: `Given 10^0${mantissaText(l.m)} = ${fixed(a, 2)}, find log ${written(a, n)}.`,
            options: options(
              `${n}${mantissaText(l.m)}`,
              [`0${mantissaText(l.m)}`, `${n + 1}${mantissaText(l.m)}`, `${n}${mantissaText(10000 - l.m)}`],
              (k) => `${n + 2 + k}${mantissaText(l.m)}`,
            ),
            steps: [
              `${written(a, n)} = ${fixed(a, 2)} × 10${sup(n)} = 10^0${mantissaText(l.m)} × 10${sup(n)}.`,
              `Add the powers: 10^${n}${mantissaText(l.m)}, so log ${written(a, n)} = ${n}${mantissaText(l.m)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Meaning of logarithm",
      makers: [
        (rng) => {
          const b = rng.pick([2, 3, 4, 5, 6, 10]);
          const n = rng.int(-3, 4);
          const v = n >= 0 ? String(b ** n) : `1/${b ** -n}`;
          return {
            prompt: `Evaluate log${b === 10 ? "" : sub(b)} ${v}.`,
            options: options(
              signed(n),
              [signed(-n), n >= 0 ? String(b ** n / b) : frac(1, b ** -n), signed(n + 1)],
              (k) => signed(n + k + 2),
            ),
            steps: [`Ask: ${b} to what power gives ${v}?`, `${b}${sup(n)} = ${v}, so the answer is ${signed(n)}.`],
            tip: "log_b 1 = 0 and log_b b = 1 for every base b.",
          };
        },
      ],
    },
    {
      title: "Logarithms to base 10 and the graph of y = 10ˣ",
      makers: [
        (rng) => {
          const n = rng.int(-3, 6);
          const v = n >= 0 ? commas(10 ** n) : trimZeros(placeDecimal(1, n));
          return {
            prompt: `Find log ${v}.`,
            options: options(signed(n), [signed(-n), signed(n + 1), signed(Math.abs(n) * 10)], (k) =>
              signed(n + k + 2),
            ),
            steps: [`${v} = 10${sup(n)}.`, `So log ${v} = ${signed(n)}.`],
          };
        },
        (rng) => {
          const y = rng.int(2, 9);
          const l = Math.log10(y);
          return {
            prompt: `On the graph of y = 10ˣ, which x-value gives y = ${y}, to 2 decimal places?`,
            options: options(
              fixed(l, 2),
              [fixed(y / 10, 2), fixed(Math.log10(y + 1), 2), fixed(10 ** (y / 10), 2)],
              (k) => fixed(l + 0.05 * (k + 1), 2),
            ),
            steps: [`10ˣ = ${y} means x = log ${y}.`, `log ${y} ≈ ${fixed(l, 4)}, so x ≈ ${fixed(l, 2)}.`],
            tip: "Reading across from y to the curve, then down to x, is finding a logarithm.",
          };
        },
      ],
    },
    { title: "Use of logarithm tables: characteristic and mantissa", makers: [LOG_TABLES[0], LOG_TABLES[1]] },
    {
      title: "Antilogarithm tables",
      makers: [
        (rng) => {
          const a = tableNumber(rng);
          const c = rng.int(0, 4);
          const l = logOf(a, c);
          const d = antilogDigits(l.m);
          const ans = trimZeros(placeDecimal(d, c));
          return {
            prompt: `Find the antilog of ${barText(l)}. (Antilog table: ${mantissaText(l.m)} → ${d.toFixed(3)})`,
            options: options(
              ans,
              [
                trimZeros(placeDecimal(d, c + 1)),
                trimZeros(placeDecimal(d, c - 1)),
                trimZeros(placeDecimal(d, 0)) === ans ? trimZeros(placeDecimal(d, 2)) : trimZeros(placeDecimal(d, 0)),
              ],
              (k) => trimZeros(placeDecimal(d, c + 2 + k)),
            ),
            steps: [
              `The table gives the digits ${d.toFixed(3)}.`,
              `A characteristic of ${c} means ${c + 1} figure${c === 0 ? "" : "s"} before the point: ${ans}.`,
            ],
            tip: "Characteristic n → n + 1 digits before the decimal point.",
          };
        },
      ],
    },
    { title: "Multiplication and division using logarithms", makers: [LOG_TABLES[2]] },
    {
      title: "Powers and roots using logarithms",
      makers: [
        (rng) =>
          agreeing(rng, (r) => {
            const a = tableNumber(r);
            const n = r.int(0, 2);
            const x = a * 10 ** n;
            const l = logOf(a, n);
            const k = r.pick([2, 3] as const);
            const isRoot = r.next() < 0.5;
            const res = isRoot ? divLog(l, k).result : mulLog(l, k).result;
            const exact = isRoot ? x ** (1 / k) : x ** k;
            const table = antilogValue(res);
            const label = isRoot ? `${k === 2 ? "√" : "∛"}${written(a, n)}` : `(${written(a, n)})${sup(k)}`;
            return {
              exact,
              table,
              q: {
                prompt: `Use tables to evaluate ${label}, to 3 significant figures.`,
                options: options(
                  answerText(table),
                  [shifted(table, 1), shifted(table, -1), answerText(isRoot ? x / k : x * k)],
                  (j) => shifted(table, j + 2),
                ),
                steps: [
                  `log ${written(a, n)} = ${barText(l)}.`,
                  isRoot ? `Divide the log by ${k}: ${barText(res)}.` : `Multiply the log by ${k}: ${barText(res)}.`,
                  `Antilog of ${barText(res)} ≈ ${answerText(table)}.`,
                ],
                tip: "Power → multiply the log. Root → divide the log.",
                board: {
                  kind: "table",
                  headers: H,
                  rows: [
                    { c: [written(a, n), barText(l), ""] },
                    {
                      c: [
                        label,
                        `${barText(l)} ${isRoot ? "÷" : "×"} ${k}`,
                        isRoot ? "divide by the root" : "multiply by the power",
                      ],
                    },
                    { c: ["", barText(res), ""], line: true },
                    { c: [placeDecimal(antilogDigits(res.m), res.c), barText(res), antilogNote(res)], answer: true },
                  ],
                },
              },
            };
          }),
      ],
    },
    {
      title: "Application of logarithms to the capital market",
      makers: [
        (rng) =>
          agreeing(rng, (r) => {
            const P = r.pick([1000, 2000, 5000, 20000, 50000]);
            const rate = r.pick([5, 8, 10, 12, 15]);
            const n = r.int(2, 6);
            const g = 1 + rate / 100;
            const lg = logOf(g, 0);
            const lp = logOf(P / 10 ** Math.floor(Math.log10(P)), Math.floor(Math.log10(P)));
            const pw = mulLog(lg, n).result;
            const res = addLogs(lp, pw);
            const table = antilogValue(res);
            const exact = P * g ** n;
            return {
              exact,
              table,
              q: {
                prompt: `₦${commas(P)} is invested at ${rate}% compound interest per year. Use logarithms to find the amount after ${n} years, A = ${commas(P)} × (${num(g)})${sup(n)}, to 3 significant figures.`,
                options: options(
                  `₦${commas(answerText(table))}`,
                  [
                    `₦${commas(answerText(P * (1 + (rate * n) / 100)))}`,
                    `₦${commas(answerText(table * 10))}`,
                    `₦${commas(answerText(P * g * n))}`,
                  ],
                  (j) => `₦${commas(answerText(table + (j + 1) * 100))}`,
                ),
                steps: [
                  `log ${num(g)} = ${barText(lg)}; × ${n} = ${barText(pw)}.`,
                  `log ${commas(P)} = ${barText(lp)}. Add: ${barText(res)}.`,
                  `Antilog ≈ ₦${commas(answerText(table))}.`,
                ],
                board: {
                  kind: "table",
                  headers: H,
                  rows: [
                    { c: [`(${num(g)})${sup(n)}`, `${barText(lg)} × ${n} = ${barText(pw)}`, "multiply by the power"] },
                    { c: [commas(P), barText(lp), "add (×)"] },
                    { c: ["", barText(res), ""], line: true },
                    { c: [commas(placeDecimal(antilogDigits(res.m), res.c)), barText(res), "antilog"], answer: true },
                  ],
                },
              },
            };
          }),
      ],
    },
  ],
};

// ---------- Sets ----------

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
const setText = (xs: readonly (number | string)[]) => (xs.length ? `{${xs.join(", ")}}` : "∅");

export const SS1_SETS_1: SyllabusChapter = {
  n: 5,
  title: "Sets (1)",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Definition, elements, notation and cardinality of a set",
      makers: [
        (rng) => {
          const lim = rng.int(10, 30);
          const kind = rng.pick(["prime numbers", "odd numbers", "multiples of 3", "even numbers"] as const);
          const xs = Array.from({ length: lim - 1 }, (_, i) => i + 1).filter((v) =>
            kind === "prime numbers"
              ? PRIMES.includes(v)
              : kind === "odd numbers"
                ? v % 2 === 1
                : kind === "multiples of 3"
                  ? v % 3 === 0
                  : v % 2 === 0,
          );
          return {
            prompt: `A = {x : x is one of the ${kind} less than ${lim}}. Find n(A).`,
            options: options(String(xs.length), [String(xs.length + 1), String(xs.length - 1), String(lim)], (k) =>
              String(xs.length + k + 2),
            ),
            steps: [`A = ${setText(xs)}.`, `n(A) counts the elements: ${xs.length}.`],
            tip: "n(A) is the number of DIFFERENT elements; never count a repeated one twice.",
          };
        },
        (rng) => {
          const xs = rng
            .shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
            .slice(0, 5)
            .sort((a, b) => a - b);
          const notIn = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((v) => !xs.includes(v))!;
          return {
            prompt: `B = ${setText(xs)}. Which statement is true?`,
            options: [`${notIn} ∉ B`, `${notIn} ∈ B`, `${xs[0]} ∉ B`, `{${xs[0]}} ∈ B`],
            steps: [
              "∈ means “is an element of”; ∉ means “is not an element of”.",
              `${notIn} is not listed in B, so ${notIn} ∉ B. ({${xs[0]}} is a subset, written ⊂, not an element.)`,
            ],
          };
        },
      ],
    },
    {
      title: "Description of sets",
      makers: [
        (rng) => {
          const a = rng.int(-3, 4);
          const b = a + rng.int(3, 6);
          const xs = Array.from({ length: b - a }, (_, i) => a + 1 + i);
          return {
            prompt: `List the elements of {x : ${signed(a)} < x ≤ ${signed(b)}, x is an integer}.`,
            options: options(
              setText(xs.map(signed)),
              [
                setText([a, ...xs].map(signed)),
                setText([a, ...xs.slice(0, -1)].map(signed)),
                setText(xs.slice(0, -1).map(signed)),
              ],
              (k) => setText(xs.map((v) => signed(v + k + 1))),
            ),
            steps: [`< leaves out ${signed(a)}; ≤ includes ${signed(b)}.`, `${setText(xs.map(signed))}.`],
          };
        },
      ],
    },
    {
      title: "Classification of sets: subsets, power set, finite, empty and equal sets",
      makers: [
        (rng) => {
          const n = rng.int(2, 6);
          const proper = rng.next() < 0.5;
          const els = ["a", "b", "c", "d", "e", "f"].slice(0, n);
          return {
            prompt: `How many ${proper ? "proper " : ""}subsets does ${setText(els)} have?`,
            options: options(
              String(proper ? 2 ** n - 1 : 2 ** n),
              [String(proper ? 2 ** n : 2 ** n - 1), String(n * n), String(2 * n)],
              (k) => String(2 ** n + k + 1),
            ),
            steps: [
              `A set with ${n} elements has 2${sup(n)} = ${2 ** n} subsets (its power set has ${2 ** n} members).`,
              proper
                ? `Proper subsets leave out the set itself: ${2 ** n} − 1 = ${2 ** n - 1}.`
                : "That includes ∅ and the set itself.",
            ],
          };
        },
        (rng) => {
          const kinds = [
            {
              d: "{x : x is a whole number between 3 and 4}",
              a: "an empty set",
              why: "No whole number lies between 3 and 4.",
            },
            {
              d: "{x : x is an even prime number}",
              a: "a singleton (unit) set",
              why: "2 is the only even prime, so the set has exactly one element.",
            },
            { d: "{x : x is a positive integer}", a: "an infinite set", why: "Positive integers go on for ever." },
            { d: "{x : x is a month of the year}", a: "a finite set", why: "There are exactly 12 months." },
          ];
          const k = rng.pick(kinds);
          return {
            prompt: `${k.d} is best described as:`,
            options: [k.a, ...kinds.filter((o) => o.a !== k.a).map((o) => o.a)].slice(0, 4) as unknown as [
              string,
              string,
              string,
              string,
            ],
            steps: [k.why, `So it is ${k.a}.`],
          };
        },
      ],
    },
  ],
};

export const SS1_SETS_2: SyllabusChapter = {
  n: 6,
  title: "Sets (2)",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Complement of a set",
      makers: [
        (rng) => {
          const U = Array.from({ length: rng.int(8, 12) }, (_, i) => i + 1);
          const A = rng
            .shuffle(U)
            .slice(0, rng.int(3, 6))
            .sort((a, b) => a - b);
          const comp = U.filter((v) => !A.includes(v));
          return {
            prompt: `U = {1, 2, …, ${U.length}} and A = ${setText(A)}. Find A′.`,
            options: options(
              setText(comp),
              [setText(A), setText(comp.slice(1)), setText([...comp, A[0]].sort((a, b) => a - b))],
              (k) => setText(comp.slice(0, -1 - k)),
            ),
            steps: ["A′ (complement of A) is everything in U that is not in A.", `A′ = ${setText(comp)}.`],
          };
        },
      ],
    },
    {
      title: "Union, intersection and disjoint sets",
      makers: [
        (rng) => {
          const base = Array.from({ length: 12 }, (_, i) => i + 1);
          const A = rng
            .shuffle(base)
            .slice(0, 5)
            .sort((a, b) => a - b);
          const B = rng
            .shuffle(base)
            .slice(0, 5)
            .sort((a, b) => a - b);
          const union = rng.next() < 0.5;
          const ans = union ? [...new Set([...A, ...B])].sort((a, b) => a - b) : A.filter((v) => B.includes(v));
          const other = union ? A.filter((v) => B.includes(v)) : [...new Set([...A, ...B])].sort((a, b) => a - b);
          return {
            prompt: `A = ${setText(A)} and B = ${setText(B)}. Find A ${union ? "∪" : "∩"} B.`,
            options: options(setText(ans), [setText(other), setText(A), setText(B)], (k) => setText(ans.slice(k + 1))),
            steps: [
              union
                ? "A ∪ B: every element in A or B (or both), listed once."
                : "A ∩ B: only the elements in BOTH A and B.",
              `${setText(ans)}${!union && ans.length === 0 ? ": A and B are disjoint" : ""}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Application of Venn diagrams to set problems",
      makers: [
        (rng) => {
          const both = rng.int(2, 10);
          const onlyA = rng.int(3, 15);
          const onlyB = rng.int(3, 15);
          const neither = rng.int(0, 8);
          const total = both + onlyA + onlyB + neither;
          const a = both + onlyA;
          const b = both + onlyB;
          const subj = rng.pick([
            ["football", "basketball"],
            ["Physics", "Chemistry"],
            ["jollof rice", "amala"],
          ] as const);
          return {
            prompt: `In a class of ${total}, ${a} like ${subj[0]}, ${b} like ${subj[1]} and ${neither} like neither. How many like both?`,
            options: options(
              String(both),
              [
                String(a + b - total),
                String(total - a - b + neither) === String(both) ? String(both + 1) : String(total - a - b + neither),
                String(a + b - neither),
              ],
              (k) => String(both + k + 1),
            ),
            steps: [
              `Those who like at least one: ${total} − ${neither} = ${total - neither}.`,
              `n(A ∪ B) = n(A) + n(B) − n(A ∩ B): ${total - neither} = ${a} + ${b} − x, so x = ${both}.`,
            ],
            tip: "Fill a Venn diagram from the middle (both) outwards.",
          };
        },
      ],
    },
    {
      title: "Solving problems involving three sets",
      makers: [
        (rng) => {
          const abc = rng.int(1, 5);
          const ab = abc + rng.int(1, 6);
          const bc = abc + rng.int(1, 6);
          const ac = abc + rng.int(1, 6);
          const a = ab + ac - abc + rng.int(2, 10);
          const b = ab + bc - abc + rng.int(2, 10);
          const c = ac + bc - abc + rng.int(2, 10);
          const union = a + b + c - ab - bc - ac + abc;
          return {
            prompt: `n(A) = ${a}, n(B) = ${b}, n(C) = ${c}, n(A∩B) = ${ab}, n(B∩C) = ${bc}, n(A∩C) = ${ac} and n(A∩B∩C) = ${abc}. Find n(A∪B∪C).`,
            options: options(
              String(union),
              [String(a + b + c - ab - bc - ac), String(a + b + c), String(union - abc)],
              (k) => String(union + k + 1),
            ),
            steps: [
              "n(A∪B∪C) = n(A) + n(B) + n(C) − n(A∩B) − n(B∩C) − n(A∩C) + n(A∩B∩C).",
              `${a + b + c} − ${ab + bc + ac} + ${abc} = ${union}.`,
            ],
            tip: "Subtract the pairs, then ADD BACK the triple overlap.",
          };
        },
      ],
    },
  ],
};

// ---------- Change of subject and variation ----------

const SUBJECTS = [
  { f: "v = u + at", s: "t", a: "t = (v − u)/a", w: ["t = v − u/a", "t = (v + u)/a", "t = a(v − u)"] },
  { f: "A = πr²", s: "r", a: "r = √(A/π)", w: ["r = A/(2π)", "r = √A/π", "r = (A/π)²"] },
  { f: "s = ut + ½at²", s: "a", a: "a = 2(s − ut)/t²", w: ["a = (s − ut)/2t²", "a = 2s/t² − u", "a = (2s − ut)/t²"] },
  { f: "y = (ax + b)/c", s: "x", a: "x = (cy − b)/a", w: ["x = (cy + b)/a", "x = cy − b/a", "x = (y − b)/ac"] },
  { f: "T = 2π√(l/g)", s: "l", a: "l = gT²/(4π²)", w: ["l = gT/(2π)", "l = T²/(4π²g)", "l = g(T − 2π)²"] },
  { f: "V = ⅓πr²h", s: "h", a: "h = 3V/(πr²)", w: ["h = V/(3πr²)", "h = 3Vπr²", "h = πr²/(3V)"] },
  { f: "F = 9C/5 + 32", s: "C", a: "C = 5(F − 32)/9", w: ["C = 5F/9 − 32", "C = 9(F − 32)/5", "C = (F + 32)5/9"] },
] as const;

export const SS1_VARIATION: SyllabusChapter = {
  n: 7,
  title: "Change of subject of formulae and variation",
  term: 1,
  world: "football",
  sections: [
    {
      title: "Change of subject of formulae",
      makers: [
        (rng) => {
          const f = rng.pick(SUBJECTS);
          return {
            prompt: `Make ${f.s} the subject of ${f.f}.`,
            options: [f.a, f.w[0], f.w[1], f.w[2]],
            steps: [`Undo the operations around ${f.s} in reverse order, doing the same to both sides.`, `${f.a}.`],
            tip: "Undo in reverse order: last thing done to the letter is the first thing you undo.",
          };
        },
      ],
    },
    {
      title: "Word problems on change of subject",
      makers: [
        (rng) => {
          const u = rng.int(0, 20);
          const a = rng.int(2, 6);
          const t = rng.int(2, 10);
          const v = u + a * t;
          return {
            prompt: `Using v = u + at, find t when v = ${v}, u = ${u} and a = ${a}.`,
            options: options(String(t), [num((v + u) / a, 2), String(v - u), num(v / a - u, 2)], (k) =>
              String(t + k + 1),
            ),
            steps: ["Make t the subject: t = (v − u)/a.", `t = (${v} − ${u}) ÷ ${a} = ${t}.`],
          };
        },
      ],
    },
    {
      title: "Direct variation",
      makers: [
        (rng) => {
          const k = rng.int(2, 9);
          const x1 = rng.int(2, 10);
          const x2 = rng.int(2, 15);
          const sq = rng.next() < 0.4;
          const y1 = k * (sq ? x1 * x1 : x1);
          const y2 = k * (sq ? x2 * x2 : x2);
          return {
            prompt: `y varies directly as ${sq ? "the square of x" : "x"}, and y = ${y1} when x = ${x1}. Find y when x = ${x2}.`,
            options: options(
              String(y2),
              [String(k * (sq ? x2 : x2 * x2)), num((y1 * x1) / x2, 2), String(y1 + x2 - x1)],
              (j) => String(y2 + k * (j + 1)),
            ),
            steps: [
              `y = k${sq ? "x²" : "x"}: ${y1} = k × ${sq ? x1 * x1 : x1}, so k = ${k}.`,
              `y = ${k} × ${sq ? `${x2}²` : x2} = ${y2}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Inverse variation",
      makers: [
        (rng) => {
          const x1 = rng.int(2, 12);
          const y1 = rng.int(2, 12);
          const k = x1 * y1;
          const divs = Array.from({ length: k }, (_, i) => i + 1).filter((d) => k % d === 0 && d !== x1);
          const x2 = rng.pick(divs);
          return {
            prompt: `y varies inversely as x, and y = ${y1} when x = ${x1}. Find y when x = ${x2}.`,
            options: options(
              String(k / x2),
              [num((y1 * x2) / x1, 2), String(k * x2), String(Math.abs(y1 - (x2 - x1)))],
              (j) => String(k / x2 + j + 1),
            ),
            steps: [`y = k/x: ${y1} = k/${x1}, so k = ${k}.`, `y = ${k}/${x2} = ${k / x2}.`],
            tip: "Inverse variation: as one doubles, the other halves. xy stays constant.",
          };
        },
        (rng) => {
          const workers = rng.int(3, 12);
          const days = rng.int(4, 20);
          const total = workers * days;
          const divs = Array.from({ length: 30 }, (_, i) => i + 2).filter((d) => total % d === 0 && d !== workers);
          const w2 = rng.pick(divs);
          return {
            prompt: `${workers} workers can build a fence in ${days} days. Working at the same rate, how many days would ${w2} workers take?`,
            options: options(
              String(total / w2),
              [num((days * w2) / workers, 2), String(days + workers - w2), String(total)],
              (j) => String(total / w2 + j + 1),
            ),
            steps: [
              `Work = workers × days = ${workers} × ${days} = ${total} worker-days.`,
              `${total} ÷ ${w2} = ${total / w2} days.`,
            ],
          };
        },
      ],
    },
    {
      title: "Joint variation",
      makers: [
        (rng) => {
          const k = rng.int(2, 6);
          const x1 = rng.int(2, 6);
          const y1 = rng.int(1, 4);
          const x2 = x1 + rng.int(1, 4);
          const y2 = rng.int(1, 4);
          return {
            prompt: `z varies directly as x and inversely as the square of y. z = ${frac(k * x1, y1 * y1)} when x = ${x1} and y = ${y1}. Find z when x = ${x2} and y = ${y2}.`,
            options: options(
              frac(k * x2, y2 * y2),
              [frac(k * x2, y2), String(k * x2 * y2 * y2), frac(k * y2 * y2, x2)],
              (j) => frac(k * x2 + j * y2 * y2, y2 * y2),
            ),
            steps: [
              `z = kx/y²: ${frac(k * x1, y1 * y1)} = k × ${x1} ÷ ${y1 * y1}, so k = ${k}.`,
              `z = ${k} × ${x2} ÷ ${y2 * y2} = ${frac(k * x2, y2 * y2)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Partial variation",
      makers: [
        (rng) => {
          const a = rng.int(2, 20);
          const b = rng.int(2, 9);
          const x1 = rng.int(1, 5);
          const x2 = x1 + rng.int(1, 5);
          const x3 = rng.int(6, 15);
          const y = (x: number) => a + b * x;
          return {
            prompt: `y is partly constant and partly varies as x. y = ${y(x1)} when x = ${x1}, and y = ${y(x2)} when x = ${x2}. Find y when x = ${x3}.`,
            options: options(String(y(x3)), [String(b * x3), String((y(x1) / x1) * x3), String(y(x3) + a)], (j) =>
              String(y(x3) + j + 1),
            ),
            steps: [
              `y = a + bx. Subtract: ${y(x2)} − ${y(x1)} = b(${x2} − ${x1}), so b = ${b}.`,
              `a = ${y(x1)} − ${b} × ${x1} = ${a}. When x = ${x3}: y = ${a} + ${b} × ${x3} = ${y(x3)}.`,
            ],
            tip: "Partial variation has TWO constants: set up two equations and solve.",
          };
        },
      ],
    },
  ],
};

export const SS1_QUADRATICS: SyllabusChapter = {
  n: 8,
  title: "Quadratic equations",
  term: 2,
  world: "football",
  sections: [
    {
      title: "Linear and quadratic expressions",
      makers: [
        (rng) => {
          const a = nonZero(rng, -9, 9);
          const b = nonZero(rng, -9, 9);
          return {
            prompt: `Expand (${lin(1, a)})(${lin(1, b)}).`,
            options: options(
              quad(1, a + b, a * b),
              [quad(1, a * b, a + b), quad(1, a + b, -(a * b)), quad(1, 0, a * b)],
              (k) => quad(1, a + b + k + 1, a * b),
            ),
            steps: [
              `x × x = x²; x × (${signed(b)}) + (${signed(a)}) × x = ${lead(a + b, "x")}; (${signed(a)}) × (${signed(b)}) = ${signed(a * b)}.`,
              `${quad(1, a + b, a * b)}.`,
            ],
            board: lines(expandRows(1, a, 1, b)),
          };
        },
      ],
    },
    {
      title: "Factorisation of quadratic expressions",
      makers: [
        (rng) => {
          const a = nonZero(rng, -9, 9);
          let b = nonZero(rng, -9, 9);
          if (b === -a) b = a + 1 || 2;
          return {
            prompt: `Factorise ${quad(1, a + b, a * b)}.`,
            options: options(
              `(${lin(1, a)})(${lin(1, b)})`,
              [`(${lin(1, -a)})(${lin(1, -b)})`, `(${lin(1, a)})(${lin(1, -b)})`, `(${lin(1, a + b)})(${lin(1, 1)})`],
              (k) => `(${lin(1, a + k + 1)})(${lin(1, b)})`,
            ),
            steps: [
              `Find two numbers that multiply to ${signed(a * b)} and add to ${signed(a + b)}: ${signed(a)} and ${signed(b)}.`,
              `(${lin(1, a)})(${lin(1, b)}).`,
            ],
            tip: "Product = last term, sum = middle coefficient. Signs matter!",
            board: lines(factoriseRows(1, a, 1, b)),
          };
        },
      ],
    },
    {
      title: "Factorisation of ax² + bx + c",
      makers: [
        (rng) => {
          const p = rng.pick([2, 3, 5]);
          let q = nonZero(rng, -7, 7);
          // Keep px + q free of a common factor, so the answer is fully factorised.
          while (gcd(p, q) !== 1) q = nonZero(rng, -7, 7);
          const s = nonZero(rng, -7, 7);
          const a = p;
          const b = p * s + q;
          const c = q * s;
          if (b === 0)
            return {
              prompt: "Factorise 2x² + 7x + 3.",
              options: ["(2x + 1)(x + 3)", "(2x + 3)(x + 1)", "(2x − 1)(x − 3)", "(x + 1)(x + 3)"],
              steps: [
                "ac = 6: find factors of 6 that add to 7: 6 and 1.",
                "2x² + 6x + x + 3 = 2x(x + 3) + 1(x + 3) = (2x + 1)(x + 3).",
              ],
            };
          return {
            prompt: `Factorise ${quad(a, b, c)}.`,
            options: options(
              `(${lin(p, q)})(${lin(1, s)})`,
              [`(${lin(p, s)})(${lin(1, q)})`, `(${lin(p, -q)})(${lin(1, -s)})`, `(${lin(1, q)})(${lin(1, s)})`],
              (k) => `(${lin(p, q + k + 1)})(${lin(1, s)})`,
            ),
            steps: [
              `ac = ${a} × ${signed(c)} = ${signed(a * c)}. Find two numbers with product ${signed(a * c)} and sum ${signed(b)}: ${signed(p * s)} and ${signed(q)}.`,
              `Split the middle term and group: (${lin(p, q)})(${lin(1, s)}).`,
            ],
            tip: "Multiply a × c, find the pair that adds to b, then split the middle term.",
            board: lines(factoriseRows(p, q, 1, s)),
          };
        },
      ],
    },
    {
      title: "Difference of two squares",
      makers: [
        (rng) => {
          const a = rng.int(1, 5);
          let b = rng.int(1, 9);
          while (gcd(a, b) !== 1) b = rng.int(1, 9);
          return {
            prompt: `Factorise ${a * a === 1 ? "" : a * a}x² − ${b * b}.`,
            options: options(
              `(${lin(a, -b)})(${lin(a, b)})`,
              [`(${lin(a, -b)})²`, `(${lin(a * a, -b)})(${lin(1, b)})`, `(${lin(a, b)})²`],
              (k) => `(${lin(a, -b - k - 1)})(${lin(a, b + k + 1)})`,
            ),
            steps: [
              `${a * a === 1 ? "" : a * a}x² = (${lead(a, "x")})² and ${b * b} = ${b}².`,
              `A² − B² = (A − B)(A + B): (${lin(a, -b)})(${lin(a, b)}).`,
            ],
          };
        },
        (rng) => {
          const m = rng.pick([50, 100, 200, 1000]);
          const d = rng.int(1, 9);
          const x = m + d;
          const y = m - d;
          return {
            prompt: `Use the difference of two squares to evaluate ${x}² − ${y}².`,
            options: options(commas((x - y) * (x + y)), [commas((x - y) ** 2), commas(x * x), commas(x + y)], (k) =>
              commas((x - y) * (x + y) + (k + 1) * 10),
            ),
            steps: [
              `${x}² − ${y}² = (${x} − ${y})(${x} + ${y}).`,
              `= ${x - y} × ${x + y} = ${commas((x - y) * (x + y))}.`,
            ],
            tip: "A² − B² = (A − B)(A + B) turns big squares into easy multiplication.",
          };
        },
      ],
    },
    {
      title: "Solutions of quadratic equations",
      makers: [
        (rng) => {
          const a = nonZero(rng, -9, 9);
          let b = nonZero(rng, -9, 9);
          if (b === a) b = a + 2;
          const r = [-a, -b].sort((x, y) => x - y);
          return {
            prompt: `Solve ${quad(1, a + b, a * b)} = 0.`,
            options: options(
              rootsText(r[0], r[1]),
              [rootsText(-r[1], -r[0]), rootsText(a + b, a * b), rootsText(r[0] + 1, r[1] - 1)],
              (k) => rootsText(r[0] - k - 1, r[1]),
            ),
            steps: [
              `Factorise: (${lin(1, a)})(${lin(1, b)}) = 0.`,
              `If ab = 0 then a = 0 or b = 0: ${rootsText(r[0], r[1])}.`,
            ],
            tip: "Each bracket gives a root with the OPPOSITE sign of its number.",
            board: lines([...factoriseRows(1, a, 1, b), ...rootRows(1, a, 1, b)]),
          };
        },
      ],
    },
    { title: "Formation of quadratic equations with given roots", makers: [SS2_QUADRATICS.sections[5].makers[0]] },
    {
      title: "Graphs of quadratic equations",
      makers: [
        (rng) => {
          const b = rng.int(-4, 4);
          const c = rng.int(-6, 6);
          const x = rng.int(-3, 4);
          const y = x * x + b * x + c;
          return {
            prompt: `For y = ${quad(1, b, c)}, find y when x = ${signed(x)} (a value for the table).`,
            options: options(
              signed(y),
              [signed(-(x * x) + b * x + c), signed(x * x - b * x + c), signed(2 * x + b * x + c)],
              (k) => signed(y + k + 1),
            ),
            steps: [
              `y = (${signed(x)})² ${b >= 0 ? "+" : "−"} ${Math.abs(b)} × (${signed(x)}) ${c >= 0 ? "+" : "−"} ${Math.abs(c)}.`,
              `= ${x * x}${term(b * x)}${term(c)} = ${signed(y)}.`,
            ],
            tip: "(−3)² = 9, but −3² = −9. Always bracket a negative x before squaring.",
          };
        },
        (rng) => {
          const r1 = rng.int(-5, 2);
          const r2 = r1 + rng.int(1, 6);
          const b = -(r1 + r2);
          const c = r1 * r2;
          return {
            prompt: `The graph of y = ${quad(1, b, c)} is drawn. Where does it cut the x-axis?`,
            options: options(
              `x = ${signed(r1)} and x = ${signed(r2)}`,
              [
                `x = ${signed(-r1)} and x = ${signed(-r2)}`,
                `x = ${signed(c)} only`,
                `x = ${signed(b)} and x = ${signed(c)}`,
              ],
              (k) => `x = ${signed(r1 - k - 1)} and x = ${signed(r2)}`,
            ),
            steps: [
              "The curve cuts the x-axis where y = 0.",
              `${quad(1, b, c)} = 0 gives (${lin(1, -r1)})(${lin(1, -r2)}) = 0: x = ${signed(r1)} or ${signed(r2)}.`,
            ],
          };
        },
        (rng) => {
          const a = rng.pick([1, 2, -1, -2]);
          const h = rng.int(-4, 4);
          const b = -2 * a * h;
          const c = rng.int(-6, 6);
          return {
            prompt: `Find the equation of the line of symmetry of y = ${quad(a, b, c)}.`,
            options: options(
              `x = ${signed(h)}`,
              [`x = ${signed(-h)}`, `y = ${signed(h)}`, `x = ${signed(c)}`],
              (k) => `x = ${signed(h + k + 1)}`,
            ),
            steps: ["The line of symmetry is x = −b/(2a).", `x = −(${signed(b)}) ÷ ${2 * a} = ${signed(h)}.`],
            tip: "The turning point lies on the line of symmetry x = −b/2a.",
          };
        },
      ],
    },
    { title: "Word problems leading to quadratic equations", makers: SS2_QUADRATICS.sections[6].makers },
  ],
};
