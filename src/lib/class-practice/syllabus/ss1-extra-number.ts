// src/lib/class-practice/syllabus/ss1-extra-number.ts
// More kinds of question for SSS 1 Chapters 1–8 (number bases, modular
// arithmetic, indices, logarithms, sets, variation, quadratics), so every
// section has at least three: direct, reverse, find-the-unknown, two-step,
// word problems and spot-the-mistake.
import type { ExtraMakers } from "./extras";
import { fixed, frac, gcd, lead, lin, nonZero, num, options, quad, rootsText, sig, signed, stdForm, sup, term } from "./helpers";
import type { MadeQuestion } from "./types";

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const sub = (n: number) =>
  String(n)
    .split("")
    .map((d) => SUB[Number(d)])
    .join("");
const inBase = (n: number, b: number) => `${n.toString(b)}${sub(b)}`;
const digits = (n: number, b: number) => n.toString(b);
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const mod = (a: number, n: number) => ((a % n) + n) % n;

// ---------- Chapter 1: Number base system ----------

const ch1: ExtraMakers = {
  "1|Number bases": [
    (rng) => {
      const b = rng.int(3, 9);
      const ds = [rng.int(1, b - 1), rng.int(0, b - 1), rng.int(1, b - 1), rng.int(0, b - 1)];
      const pos = rng.int(0, 2);
      const d = ds[pos];
      const power = 3 - pos;
      const value = d * b ** power;
      return {
        prompt: `In the base-${b} numeral ${ds.join("")}${sub(b)}, what is the place value of the digit ${d} in position ${pos + 1} from the left?`,
        options: options(String(value), [String(d * 10 ** power), String(d * b ** (power - 1)), String(b ** power)], (k) => String(value + k * b)),
        steps: [`Place values in base ${b}, from the left: ${b}³, ${b}², ${b}¹, ${b}⁰.`, `Position ${pos + 1} is ${b}${sup(power)} = ${b ** power}.`, `Value = ${d} × ${b ** power} = ${value}.`],
      };
    },
    (rng) => {
      const max = rng.int(4, 8);
      const ds = [rng.int(1, max - 1), max, rng.int(0, max - 1), rng.int(0, max)];
      const shown = rng.shuffle(ds).join("");
      return {
        prompt: `What is the smallest base in which ${shown} could be a numeral?`,
        options: options(`Base ${max + 1}`, [`Base ${max}`, `Base ${max + 2}`, "Base 10"], (k) => `Base ${max + 1 + k}`),
        steps: [`Every digit must be less than the base. The biggest digit here is ${max}.`, `So the base is at least ${max + 1}.`],
        tip: "A base-b numeral uses only the digits 0 to b − 1.",
      };
    },
  ],
  "1|Conversion of numbers in other bases to base 10": [
    (rng) => {
      const n = rng.int(40, 120);
      const s = digits(n, 2);
      const parts = s.split("").map((d, i) => (d === "1" ? 2 ** (s.length - 1 - i) : 0)).filter((x) => x > 0);
      return {
        prompt: `Convert ${s}₂ to base ten.`,
        options: options(String(n), [String(n - 1), String(n + 2), String(parseInt(s.split("").reverse().join(""), 2))], (k) => String(n + k)),
        steps: ["Write the place values (powers of 2) under each digit, from the right: 1, 2, 4, 8, 16, 32, 64.", `Add the place values under the 1s: ${parts.join(" + ")} = ${n}.`],
      };
    },
    (rng) => {
      for (let t = 0; t < 30; t++) {
        const vals = [rng.int(10, 60), rng.int(10, 60), rng.int(10, 60)];
        if (new Set(vals).size < 3) continue;
        const bases = rng.shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 3);
        const shown = vals.map((v, i) => inBase(v, bases[i]));
        const top = vals.indexOf(Math.max(...vals));
        return {
          prompt: `Which is the largest number: ${shown.join(", ")}?`,
          options: [shown[top], ...shown.filter((_, i) => i !== top), "They are all equal"] as unknown as MadeQuestion["options"],
          steps: ["Change each one to base ten, then compare.", shown.map((s, i) => `${s} = ${vals[i]}`).join("; ") + ".", `The largest is ${shown[top]}.`],
          tip: "Never compare numerals in different bases digit by digit: convert them first.",
        };
      }
      return { prompt: "Which is the largest number: 101₂, 12₃, 11₄?", options: ["11₄", "101₂", "12₃", "They are all equal"], steps: ["101₂ = 5, 12₃ = 5, 11₄ = 5.", "Hmm: they are all 5."] } as MadeQuestion;
    },
  ],
  "1|Conversion of numbers involving fractions (bicimals) to base 10": [
    (rng) => {
      const b = rng.pick([3, 4, 5, 8]);
      const d = rng.int(1, b - 1);
      const w = rng.int(1, b - 1);
      const value = w + d / b;
      return {
        prompt: `Convert ${w}.${d}${sub(b)} to base ten.`,
        options: options(num(value, 4), [`${w}.${d}`, num(w + d / 10, 4), num(w + d * b / 100, 4)], (k) => num(value + k / 10, 4)),
        steps: [`The first place after the point in base ${b} is worth ${b}⁻¹ = 1/${b}.`, `${w}.${d}${sub(b)} = ${w} + ${d}/${b} = ${num(value, 4)}.`],
      };
    },
    (rng) => {
      const choices = [
        [0.5, "0.1"],
        [0.25, "0.01"],
        [0.75, "0.11"],
        [0.125, "0.001"],
        [0.375, "0.011"],
        [0.625, "0.101"],
        [0.875, "0.111"],
      ] as const;
      const [x, bin] = rng.pick(choices);
      return {
        prompt: `Convert ${x} (base ten) to base 2.`,
        options: options(`${bin}₂`, [`${bin.replace("0.", "0.0")}₂`, `${bin.split("").reverse().join("").replace(/\.0$/, "")}₂`, "0.5₂"], (k) => `0.${"1".repeat(k)}0₂`),
        steps: ["Multiply the fraction by 2 again and again; each whole-number part is the next binary digit.", `${x} → digits ${bin.slice(2).split("").join(", ")}.`, `So ${x} = ${bin}₂.`],
      };
    },
  ],
  "1|Conversion from one base to another": [
    (rng) => {
      const n = rng.int(20, 250);
      const bin = digits(n, 2);
      const oct = digits(n, 8);
      return {
        prompt: `Convert ${bin}₂ to base 8.`,
        options: options(`${oct}₈`, [`${digits(n + 8, 8)}₈`, `${oct.split("").reverse().join("").replace(/^0+/, "") || "0"}₈`, `${digits(n - 1, 8)}₈`], (k) => `${digits(n + k, 8)}₈`),
        steps: ["8 = 2³, so group the binary digits in threes from the right.", `${bin.padStart(Math.ceil(bin.length / 3) * 3, "0").replace(/(\d{3})(?=\d)/g, "$1 ")} → ${oct.split("").join(" ")}.`, `${bin}₂ = ${oct}₈.`],
        tip: "Base 2 ↔ base 8: three binary digits make one octal digit.",
      };
    },
  ],
  "1|Basic operations in number bases": [
    (rng) => {
      const b = rng.int(4, 9);
      const x = rng.int(b * b, b * b * b - 1);
      const y = rng.int(b, x - 1);
      const d = x - y;
      return {
        prompt: `Work in base ${b}: ${inBase(x, b)} − ${inBase(y, b)}.`,
        options: options(inBase(d, b), [inBase(d + b, b), inBase(Math.abs(Number(digits(x, b)) - Number(digits(y, b))) % b ** 3 || d + 1, b), `${Number(digits(x, b)) - Number(digits(y, b))}${sub(b)}`], (k) => inBase(d + k, b)),
        steps: [`When you borrow in base ${b}, you borrow ${b}, not 10.`, `Check in base ten: ${x} − ${y} = ${d} = ${inBase(d, b)}.`],
        tip: `Borrowing brings ${b} to the column, not 10.`,
      };
    },
    (rng) => {
      const b = rng.int(3, 8);
      const x = rng.int(b + 1, b * b - 1);
      const y = rng.int(2, b - 1);
      const p = x * y;
      return {
        prompt: `Work in base ${b}: ${inBase(x, b)} × ${inBase(y, b)}.`,
        options: options(inBase(p, b), [`${Number(digits(x, b)) * y}${sub(b)}`, inBase(p + 1, b), inBase(x + y, b)], (k) => inBase(p + k + 1, b)),
        steps: [`In base ten: ${inBase(x, b)} = ${x}, so ${x} × ${y} = ${p}.`, `Change back to base ${b}: ${p} = ${inBase(p, b)}.`],
        tip: `Each time a column reaches ${b}, carry 1.`,
      };
    },
  ],
  "1|Equations involving number bases": [
    (rng) => {
      const b = rng.int(5, 9);
      const a = rng.int(1, b - 1);
      const y = rng.int(0, b - 1);
      const c = rng.int(0, b - 1);
      const value = a * b * b + y * b + c;
      return {
        prompt: `Find the digit y if ${a}y${c}${sub(b)} = ${value} (base ten).`,
        options: options(String(y), [String((y + 1) % b), String((y + 2) % b), String(b - 1 === y ? 0 : b - 1)], (k) => String((y + k + 2) % b)),
        steps: [`${a}y${c}${sub(b)} = ${a} × ${b}² + y × ${b} + ${c} = ${a * b * b + c} + ${b}y.`, `${a * b * b + c} + ${b}y = ${value}, so ${b}y = ${value - a * b * b - c} and y = ${y}.`],
      };
    },
  ],
  "1|Application of number bases to computers": [
    (rng) => {
      const n = rng.int(3, 10);
      return {
        prompt: `A code is made of ${n} binary digits (bits), each 0 or 1. How many different codes are possible?`,
        options: options(String(2 ** n), [String(2 * n), String(2 ** n - 1), String(n ** 2)], (k) => String(2 ** n + k)),
        steps: [`Each bit has 2 choices, and there are ${n} bits.`, `2${sup(n)} = ${2 ** n} codes.`],
        tip: `${n} bits store numbers from 0 to 2${sup(n)} − 1, which is ${2 ** n} different values.`,
      };
    },
  ],
};

// ---------- Chapter 2: Modular arithmetic ----------

const ch2: ExtraMakers = {
  "2|Operations on integers": [
    (rng) => {
      const n = rng.int(5, 11);
      const a = rng.int(1, n - 1);
      return {
        prompt: `In arithmetic modulo ${n}, find the additive inverse of ${a}.`,
        options: options(String(n - a), [String(a), String(-a).replace("-", "−"), String(n)], (k) => String(mod(n - a + k, n))),
        steps: [`The additive inverse x satisfies ${a} + x ≡ 0 (mod ${n}).`, `x = ${n} − ${a} = ${n - a}.`],
      };
    },
    (rng) => {
      const n = rng.int(5, 9);
      const a = rng.int(1, n - 1);
      const b = rng.int(a + 1, a + 2 * n);
      const ans = mod(a - b, n);
      return {
        prompt: `Evaluate ${a} − ${b} (mod ${n}).`,
        options: options(String(ans), [String(a - b).replace("-", "−"), String(mod(b - a, n)), String((ans + 1) % n)], (k) => String((ans + k + 1) % n)),
        steps: [`${a} − ${b} = ${signed(a - b)}.`, `Add ${n} until the result lies from 0 to ${n - 1}: ${signed(a - b)} → ${ans}.`],
        tip: "A negative answer is not finished: keep adding the modulus.",
      };
    },
  ],
  "2|Algebraic processes in modular arithmetic": [
    (rng) => {
      const n = rng.pick([5, 7, 9, 11]);
      const a = rng.int(2, 4);
      const p = rng.int(3, 5);
      const ans = mod(a ** p, n);
      return {
        prompt: `Evaluate ${a}${sup(p)} (mod ${n}).`,
        options: options(String(ans), [String(mod(a * p, n)), String(a ** p), String((ans + 1) % n)], (k) => String((ans + k + 1) % n)),
        steps: [`${a}${sup(p)} = ${a ** p}.`, `${a ** p} ÷ ${n} leaves remainder ${ans}, so ${a}${sup(p)} ≡ ${ans} (mod ${n}).`],
      };
    },
    (rng) => {
      const n = rng.pick([5, 7, 11]);
      const a = rng.int(2, n - 1);
      let inv = 1;
      while ((a * inv) % n !== 1) inv++;
      return {
        prompt: `Find the multiplicative inverse of ${a} in modulo ${n}.`,
        options: options(String(inv), [String(n - a), String(a), String((inv % (n - 1)) + 1)], (k) => String(((inv + k) % (n - 1)) + 1)),
        steps: [`We want x with ${a}x ≡ 1 (mod ${n}).`, `Try x = 1, 2, 3, …: ${a} × ${inv} = ${a * inv} = ${Math.floor((a * inv) / n)} × ${n} + 1.`, `So the inverse is ${inv}.`],
      };
    },
  ],
  "2|Simple equations in modular arithmetic": [
    (rng) => {
      const n = rng.pick([5, 7, 9, 11]);
      let a = rng.int(2, n - 1);
      while (gcd(a, n) !== 1) a++;
      const x = rng.int(0, n - 1);
      const b = rng.int(1, n - 1);
      const r = mod(a * x - b, n);
      return {
        prompt: `Solve ${a}x − ${b} ≡ ${r} (mod ${n}), where 0 ≤ x < ${n}.`,
        options: options(String(x), [String(mod(x + 1, n)), String(mod(r + b, n)), String(mod(x + 2, n))], (k) => String(mod(x + k + 2, n))),
        steps: [`Add ${b}: ${a}x ≡ ${r + b} ≡ ${mod(r + b, n)} (mod ${n}).`, `Try x = 0, 1, 2, …: ${a} × ${x} = ${a * x} ≡ ${mod(a * x, n)}.`, `x = ${x}.`],
      };
    },
  ],
  "2|Application of modular arithmetic to real-life situations": [
    (rng) => {
      const start = rng.int(1, 12);
      const h = rng.int(14, 80);
      const end = mod(start + h - 1, 12) + 1;
      return {
        prompt: `It is ${start} o'clock on a 12-hour clock. What time will the clock show ${h} hours later?`,
        options: options(`${end} o'clock`, [`${mod(start + h, 24)} o'clock`, `${mod(end, 12) + 1} o'clock`, `${mod(h, 12)} o'clock`], (k) => `${mod(end + k, 12) + 1} o'clock`),
        steps: [`${start} + ${h} = ${start + h}.`, `Work in modulo 12: ${start + h} = ${Math.floor((start + h - 1) / 12)} × 12 + ${end === 12 ? 12 : end - 0}, which shows ${end} o'clock.`],
      };
    },
    (rng) => {
      const d = rng.int(0, 6);
      const leap = rng.next() < 0.5;
      const ans = DAYS[(d + (leap ? 2 : 1)) % 7];
      return {
        prompt: `Ada's birthday falls on a ${DAYS[d]} this year. Next year has ${leap ? 366 : 365} days before her next birthday. On which day will it fall?`,
        options: options(ans, [DAYS[d], DAYS[(d + (leap ? 1 : 2)) % 7], DAYS[(d + 6) % 7]], (k) => DAYS[(d + 3 + k) % 7]),
        steps: [`${leap ? 366 : 365} = 52 × 7 + ${leap ? 2 : 1}, so ${leap ? 366 : 365} ≡ ${leap ? 2 : 1} (mod 7).`, `Move ${leap ? 2 : 1} day${leap ? "s" : ""} on from ${DAYS[d]}: ${ans}.`],
      };
    },
  ],
};

// ---------- Chapter 3: Indices ----------

const ch3: ExtraMakers = {
  "3|Standard form": [
    (rng) => {
      const a = rng.int(11, 99);
      const zeros = rng.int(2, 5);
      const text = `0.${"0".repeat(zeros)}${a}`;
      const mant = `${String(a)[0]}.${String(a)[1]}`.replace(/\.0$/, "");
      const e = -(zeros + 1);
      return {
        prompt: `Write ${text} in standard form.`,
        options: options(stdForm(mant, e), [stdForm(mant, e + 1), stdForm(mant, -e), stdForm(String(a), -(zeros + 2))], (k) => stdForm(mant, e - k)),
        steps: ["Move the point to just after the first non-zero digit.", `It moves ${zeros + 1} places to the right, so the power is ${signed(e)}.`, `${text} = ${stdForm(mant, e)}.`],
        tip: "Small numbers (less than 1) have a negative power of 10.",
      };
    },
  ],
  "3|Laws of indices": [
    (rng) => {
      const [p, q, r, s, t, u] = [rng.int(2, 6), rng.int(1, 4), nonZero(rng, -2, 2), rng.int(2, 5), rng.int(1, 3), rng.int(1, 3)];
      const ea = p + r - t;
      const eb = q + s - u;
      const show = (v: string, e: number) => (e === 0 ? "" : e === 1 ? v : `${v}${sup(e)}`);
      const ans = `${show("a", ea)}${show("b", eb)}` || "1";
      return {
        prompt: `Simplify a${sup(p)}b${sup(q)} × a${sup(r)}b${sup(s)} ÷ a${sup(t)}b${sup(u)}.`,
        options: options(ans, [`${show("a", p * r - t)}${show("b", q * s - u)}` || "ab", `${show("a", ea + 2 * t)}${show("b", eb + 2 * u)}`, `${show("a", eb)}${show("b", ea)}`], (k) => `${show("a", ea + k)}${show("b", eb)}`),
        steps: ["Multiplying: add the powers of the same letter. Dividing: subtract.", `a: ${p} + ${signed(r).replace(/^(\d)/, "$1")} − ${t} = ${ea}.`.replace("+ −", "− "), `b: ${q} + ${s} − ${u} = ${eb}.`, `Answer: ${ans}.`],
      };
    },
  ],
  "3|Zero and negative indices": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 5);
      const n = rng.int(1, 2);
      const ans = frac(b ** n + 1, b ** n);
      return {
        prompt: `Evaluate ${a}⁰ + ${b}${sup(-n)}.`,
        options: options(ans, [frac(1, b ** n), frac(a * b ** n + 1, b ** n), String(1 - b ** n).replace("-", "−")], (k) => frac(b ** n + 1 + k, b ** n)),
        steps: [`Any non-zero number to the power 0 is 1: ${a}⁰ = 1.`, n === 1 ? `${b}⁻¹ = 1/${b}.` : `${b}${sup(-n)} = 1/${b}${sup(n)} = 1/${b ** n}.`, `1 + 1/${b ** n} = ${ans}.`],
        tip: `${a}⁰ is 1, not 0 and not ${a}.`,
      };
    },
    (rng) => {
      const p = rng.int(2, 4);
      const q = rng.int(2, 3);
      const r = rng.int(p * q - 2, p * q + 4);
      const e = -p * q + r;
      const ans = e === 0 ? "1" : e === 1 ? "x" : e < 0 ? `1/x${e === -1 ? "" : sup(-e)}` : `x${sup(e)}`;
      return {
        prompt: `Simplify (x${sup(-p)})${sup(q)} × x${sup(r)}.`,
        options: options(ans, [`x${sup(-p + q + r)}`, `x${sup(p * q + r)}`, `x${sup(-p * q * r)}`], (k) => `x${sup(e + k + 1)}`),
        steps: [`(x${sup(-p)})${sup(q)} = x${sup(-p * q)} (multiply the powers).`, `x${sup(-p * q)} × x${sup(r)} = x${sup(e)}${e < 0 || e === 0 ? ` = ${ans}` : ""}.`],
      };
    },
  ],
  "3|Fractional indices": [
    (rng) => {
      const [base, root] = rng.pick([
        [8, 3],
        [27, 3],
        [16, 4],
        [32, 5],
        [64, 3],
        [125, 3],
        [81, 4],
      ] as const);
      const r = Math.round(base ** (1 / root));
      const p = rng.int(1, 2);
      const val = r ** p;
      return {
        prompt: `Evaluate ${base}^(−${p}/${root}).`,
        options: options(`1/${val}`, [String(val), `−${val}`, `1/${r}`].filter((o) => o !== `1/${val}`), (k) => `1/${val + k}`),
        steps: [`Negative power: ${base}^(−${p}/${root}) = 1 ÷ ${base}^(${p}/${root}).`, `Root first: ${root === 3 ? "∛" : `${root}th root of `}${base} = ${r}; then power ${p}: ${val}.`, `Answer: 1/${val}.`],
        tip: "Denominator = root, numerator = power, minus sign = turn it upside down.",
      };
    },
    (rng) => {
      const k = rng.pick([4, 9, 16, 25, 36, 49]);
      const e = 2 * rng.int(1, 4);
      const ans = `${Math.sqrt(k)}x${e / 2 === 1 ? "" : sup(e / 2)}`;
      return {
        prompt: `Simplify (${k}x${sup(e)})^(1/2).`,
        options: options(ans, [`${k / 2}x${sup(e / 2)}`, `${Math.sqrt(k)}x${sup(e)}`, `${k}x${sup(e / 2)}`], (j) => `${Math.sqrt(k) + j}x${sup(e / 2)}`),
        steps: ["The power ½ is a square root, and it applies to every factor in the bracket.", `√${k} = ${Math.sqrt(k)} and (x${sup(e)})^(1/2) = x${sup(e / 2)}.`],
      };
    },
  ],
  "3|Problems involving indicial equations": [
    (rng) => {
      const k = rng.int(1, 4);
      return {
        prompt: `Solve 4ˣ = 8^(x − ${k}).`,
        options: options(`x = ${3 * k}`, [`x = ${k}`, `x = ${-3 * k}`.replace("-", "−"), `x = ${2 * k}`], (j) => `x = ${3 * k + j}`),
        steps: ["Write both sides as powers of 2: 4ˣ = 2^(2x) and 8^(x − " + k + ") = 2^(3x − " + 3 * k + ").", `2x = 3x − ${3 * k}.`, `x = ${3 * k}.`],
        tip: "Same base on both sides, then equate the powers.",
      };
    },
  ],
};

// ---------- Chapter 4: Logarithms ----------

const LOGS: readonly (readonly [number, string])[] = [
  [2.45, "0.3892"],
  [3.42, "0.5340"],
  [4.83, "0.6839"],
  [5.67, "0.7536"],
  [6.12, "0.7868"],
  [7.26, "0.8609"],
  [8.04, "0.9053"],
  [1.86, "0.2695"],
];

const ch4: ExtraMakers = {
  "4|Deducing logarithms from indices and standard form": [
    (rng) => {
      const b = rng.int(2, 5);
      const p = rng.int(2, 5);
      return {
        prompt: `Write log${sub(b)} ${b ** p} = ${p} in index form.`,
        options: options(`${b}${sup(p)} = ${b ** p}`, [`${p}${sup(b)} = ${b ** p}`, `${b ** p}${sup(p)} = ${b}`, `${b} × ${p} = ${b ** p}`].filter((o) => o !== `${b}${sup(p)} = ${b ** p}`), (k) => `${b}${sup(p + k)} = ${b ** p}`),
        steps: ["logₐ N = x means aˣ = N: the base stays the base and the log is the power.", `So ${b}${sup(p)} = ${b ** p}.`],
      };
    },
  ],
  "4|Meaning of logarithm": [
    (rng) => {
      const x = rng.int(2, 6);
      const p = x <= 3 ? rng.int(3, 4) : 2;
      return {
        prompt: `If logₓ ${x ** p} = ${p}, find x.`,
        options: options(String(x), [String(x ** p / p), String(x * p), String(x + 1)], (k) => String(x + k + 1)),
        steps: [`logₓ ${x ** p} = ${p} means x${sup(p)} = ${x ** p}.`, `x = ${p === 2 ? "√" : p === 3 ? "∛" : "fourth root of "}${x ** p} = ${x}.`],
      };
    },
    (rng) => {
      const b = rng.int(2, 5);
      const p = rng.int(2, b === 2 ? 6 : 4);
      return {
        prompt: `If log${sub(b)} y = ${p}, find y.`,
        options: options(String(b ** p), [String(b * p), String(p ** b), String(b ** (p - 1))], (k) => String(b ** p + k)),
        steps: [`log${sub(b)} y = ${p} means y = ${b}${sup(p)}.`, `y = ${b ** p}.`],
      };
    },
  ],
  "4|Logarithms to base 10 and the graph of y = 10ˣ": [
    (rng) => {
      const pairs = [
        [20, 5],
        [25, 4],
        [50, 2],
        [125, 8],
        [40, 25],
        [200, 5],
      ] as const;
      const [a, b] = rng.pick(pairs);
      const ans = Math.round(Math.log10(a * b));
      return {
        prompt: `Without tables, evaluate log ${a} + log ${b}.`,
        options: options(String(ans), [`log ${a + b}`, String(ans + 1), `${num(Math.log10(a) * Math.log10(b), 2)}`], (k) => String(ans + k + 1)),
        steps: ["log A + log B = log (A × B).", `log ${a} + log ${b} = log ${a * b} = log 10${sup(ans)} = ${ans}.`],
        tip: "log A + log B is NOT log (A + B).",
      };
    },
  ],
  "4|Use of logarithm tables: characteristic and mantissa": [
    (rng) => {
      const n = rng.int(1, 5);
      const lead = rng.int(1, 9);
      const shown = String(lead) + String(rng.int(10, 99)).padEnd(n, "0").slice(0, n);
      const num2 = `${shown}.${rng.int(1, 9)}`;
      return {
        prompt: `What is the characteristic of log ${num2}?`,
        options: options(String(n), [String(n + 1), String(n - 1), String(shown.length + 1)], (k) => String(n + k + 1)),
        steps: [`${num2} has ${n + 1} digits before the point, so it is between 10${sup(n)} and 10${sup(n + 1)}.`, `The characteristic is one less than the number of whole-number digits: ${n}.`],
      };
    },
  ],
  "4|Antilogarithm tables": [
    (rng) => {
      const [x, m] = rng.pick(LOGS);
      const c = rng.int(1, 3);
      const val = x * 10 ** c;
      return {
        prompt: `Find antilog ${c}.${m.slice(2)}. (Antilog table: .${m.slice(2)} → ${x})`,
        options: options(num(val), [String(x), num(x * 10 ** (c + 1)), num(x * 10 ** (c - 1))], (k) => num(val + k)),
        steps: [`The mantissa .${m.slice(2)} gives the digits ${String(x).replace(".", "")}.`, `The characteristic ${c} means ${c + 1} figure${c + 1 === 1 ? "" : "s"} before the point.`, `Antilog = ${num(val)}.`],
      };
    },
    (rng) => {
      const c = rng.int(0, 4);
      return {
        prompt: `The logarithm of a number is ${c}.4771. How many digits does the number have before the decimal point?`,
        options: options(String(c + 1), [String(c), String(c + 2), "4"], (k) => String(c + k + 3)),
        steps: [`Characteristic ${c} means the number is between 10${sup(c)} and 10${sup(c + 1)}.`, `So it has ${c + 1} digit${c === 0 ? "" : "s"} before the point.`],
      };
    },
  ],
  "4|Multiplication and division using logarithms": [
    (rng) => {
      const [[x, lx], [y, ly]] = rng.shuffle(LOGS).slice(0, 2);
      const big = x * 10;
      const lbig = 1 + Number(lx);
      const ans = sig(big / y, 3);
      const diff = fixed(lbig - Number(ly), 4);
      return {
        prompt: `Use logarithms to evaluate ${big} ÷ ${y}, to 3 significant figures. (log ${x} = ${lx}, log ${y} = ${ly})`,
        options: options(ans, [sig(big * y, 3), sig(big / y / 10, 3), sig((big / y) * 10, 3)], (k) => sig((big / y) * (1 + k / 20), 3)),
        steps: [`log ${big} = 1.${lx.slice(2)} and log ${y} = ${ly}.`, `Divide: subtract the logs: 1.${lx.slice(2)} − ${ly} = ${diff}.`, `Antilog ${diff} ≈ ${ans}.`],
        board: { kind: "table", headers: ["No.", "Log"], rows: [{ c: [String(big), `1.${lx.slice(2)}`] }, { c: [`÷ ${y}`, ly] }, { c: [ans, diff], answer: true }] },
      };
    },
    (rng) => {
      const [[x, lx], [y, ly], [z, lz]] = rng.shuffle(LOGS).slice(0, 3);
      const total = Number(lx) + Number(ly) + Number(lz);
      const ans = sig(x * y * z, 3);
      return {
        prompt: `Use logarithms to evaluate ${x} × ${y} × ${z}, to 3 significant figures. (log ${x} = ${lx}, log ${y} = ${ly}, log ${z} = ${lz})`,
        options: options(ans, [sig(x * y * z / 10, 3), sig(x + y + z, 3), sig(x * y * z * 10, 3)], (k) => sig(x * y * z * (1 + k / 20), 3)),
        steps: ["Multiply: add the logs.", `${lx} + ${ly} + ${lz} = ${fixed(total, 4)}.`, `Antilog ${fixed(total, 4)} ≈ ${ans}.`],
        board: { kind: "table", headers: ["No.", "Log"], rows: [{ c: [String(x), lx] }, { c: [String(y), ly] }, { c: [String(z), lz] }, { c: [ans, fixed(total, 4)], answer: true }] },
      };
    },
  ],
  "4|Powers and roots using logarithms": [
    (rng) => {
      const [x, lx] = rng.pick(LOGS);
      const p = rng.int(2, 3);
      const l = Number(lx) * p;
      const ans = sig(x ** p, 3);
      return {
        prompt: `Use logarithms to evaluate ${x}${sup(p)}, to 3 significant figures. (log ${x} = ${lx})`,
        options: options(ans, [sig(x * p, 3), sig(x ** p / 10, 3), sig(x ** (p + 1), 3)], (k) => sig(x ** p * (1 + k / 20), 3)),
        steps: [`Power: multiply the log by ${p}: ${lx} × ${p} = ${fixed(l, 4)}.`, `Antilog ${fixed(l, 4)} ≈ ${ans}.`],
        board: { kind: "table", headers: ["No.", "Log"], rows: [{ c: [String(x), lx] }, { c: [`${x}${sup(p)}`, `${lx} × ${p} = ${fixed(l, 4)}`] }, { c: [ans, fixed(l, 4)], answer: true }] },
      };
    },
    (rng) => {
      const [x, lx] = rng.pick(LOGS);
      const big = x * 10;
      const l = (1 + Number(lx)) / 2;
      const ans = sig(Math.sqrt(big), 3);
      return {
        prompt: `Use logarithms to evaluate √${big}, to 3 significant figures. (log ${x} = ${lx})`,
        options: options(ans, [sig(Math.sqrt(x), 3), sig(big / 2, 3), sig(Math.sqrt(big * 10), 3)], (k) => sig(Math.sqrt(big) * (1 + k / 20), 3)),
        steps: [`log ${big} = 1.${lx.slice(2)}.`, `Square root: divide the log by 2: 1.${lx.slice(2)} ÷ 2 = ${fixed(l, 4)}.`, `Antilog ${fixed(l, 4)} ≈ ${ans}.`],
        tip: `Use log ${big} = 1.${lx.slice(2)}, not log ${x}: the characteristic matters.`,
      };
    },
  ],
  "4|Application of logarithms to the capital market": [
    (rng) => {
      const P = rng.pick([200000, 450000, 800000, 1200000]);
      const r = rng.pick([10, 15, 20]);
      const n = rng.int(3, 5);
      const v = P * (1 - r / 100) ** n;
      const ans = `₦${Number(sig(v, 3)).toLocaleString("en-NG")}`;
      return {
        prompt: `A machine bought for ₦${P.toLocaleString("en-NG")} loses ${r}% of its value each year. Use logarithms to find its value after ${n} years, V = ${P.toLocaleString("en-NG")} × (${num(1 - r / 100)})${sup(n)}, to 3 significant figures.`,
        options: options(ans, [`₦${Number(sig(P * (1 - (r * n) / 100), 3)).toLocaleString("en-NG")}`, `₦${Number(sig(P * (1 + r / 100) ** n, 3)).toLocaleString("en-NG")}`, `₦${Number(sig(v * 1.1, 3)).toLocaleString("en-NG")}`], (k) => `₦${Number(sig(v * (1 + k / 15), 3)).toLocaleString("en-NG")}`),
        steps: [`log V = log ${P} + ${n} × log ${num(1 - r / 100)}.`, `= ${fixed(Math.log10(P), 4)} + ${n} × (${fixed(Math.log10(1 - r / 100), 4)}) = ${fixed(Math.log10(v), 4)}.`, `V ≈ ${ans}.`],
        tip: "Depreciation multiplies by (1 − r/100) each year, not subtracting r% of the first price every year.",
      };
    },
    (rng) => {
      const r = rng.pick([8, 10, 12, 15, 20]);
      const n = Math.ceil(Math.log10(2) / Math.log10(1 + r / 100));
      return {
        prompt: `Money is invested at ${r}% compound interest per year. Use logarithms to find the least whole number of years for it to double.`,
        options: options(`${n} years`, [`${Math.round(100 / r)} years`, `${n - 1} years`, `${n + 2} years`].filter((o) => o !== `${n} years`), (k) => `${n + k + 2} years`),
        steps: [`We need (${num(1 + r / 100)})ⁿ ≥ 2, so n ≥ log 2 ÷ log ${num(1 + r / 100)}.`, `n ≥ 0.3010 ÷ ${fixed(Math.log10(1 + r / 100), 4)} ≈ ${num(Math.log10(2) / Math.log10(1 + r / 100), 2)}.`, `Least whole number of years: ${n}.`],
      };
    },
  ],
};

// ---------- Chapters 5 and 6: Sets ----------

const WORDS = ["MATHEMATICS", "LAGOS", "ABUJA", "STATISTICS", "IBADAN", "CALCULUS", "GEOMETRY", "NIGERIA"];
const fmtSet = (xs: readonly (string | number)[]) => (xs.length === 0 ? "∅" : `{${xs.join(", ")}}`);

const ch56: ExtraMakers = {
  "5|Definition, elements, notation and cardinality of a set": [
    (rng) => {
      const w = rng.pick(WORDS);
      const n = new Set(w).size;
      return {
        prompt: `A is the set of letters in the word ${w}. Find n(A).`,
        options: options(String(n), [String(w.length), String(n - 1), String(n + 1)], (k) => String(n + k + 1)),
        steps: ["In a set, each element is listed once: repeated letters count once.", `A = ${fmtSet([...new Set(w)])}, so n(A) = ${n}.`],
      };
    },
  ],
  "5|Description of sets": [
    (rng) => {
      const k = rng.int(2, 5);
      const n = rng.int(4, 6);
      const els = Array.from({ length: n }, (_, i) => k * (i + 1));
      return {
        prompt: `Which describes the set ${fmtSet(els)}?`,
        options: [
          `{x : x is a multiple of ${k}, ${k} ≤ x ≤ ${k * n}}`,
          `{x : x is a factor of ${k * n}}`,
          `{x : x is a multiple of ${k}, x < ${k * n}}`,
          `{x : x is an even number, x ≤ ${k * n}}`,
        ],
        steps: [`Each element is ${k} × 1, ${k} × 2, …, ${k} × ${n}.`, `So it is the set of multiples of ${k} from ${k} to ${k * n}, both included.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 9);
      return {
        prompt: `List the elements of {x : x² = ${a * a}, x is an integer}.`,
        options: [fmtSet([`−${a}`, a]), fmtSet([a]), fmtSet([a * a]), "∅"],
        steps: [`x² = ${a * a} has two integer solutions: x = ${a} and x = −${a}.`, `The set is ${fmtSet([`−${a}`, a])}.`],
        tip: "Squaring a negative number also gives a positive answer.",
      };
    },
  ],
  "5|Classification of sets: subsets, power set, finite, empty and equal sets": [
    (rng) => {
      const n = rng.int(2, 6);
      return {
        prompt: `A set P has ${n} elements. How many elements does its power set (the set of all its subsets) have?`,
        options: options(String(2 ** n), [String(2 ** n - 1), String(2 * n), String(n * n)], (k) => String(2 ** n + k)),
        steps: [`Each of the ${n} elements is either in a subset or not: 2 choices each.`, `n(power set) = 2${sup(n)} = ${2 ** n}.`],
      };
    },
  ],
  "6|Complement of a set": [
    (rng) => {
      const U = rng.int(30, 60);
      const a = rng.int(8, U - 5);
      return {
        prompt: `n(U) = ${U} and n(A) = ${a}. Find n(A′).`,
        options: options(String(U - a), [String(a), String(U + a), String(U)], (k) => String(U - a + k)),
        steps: ["A′ holds every element of U that is not in A.", `n(A′) = ${U} − ${a} = ${U - a}.`],
      };
    },
    (rng) => {
      const U = Array.from({ length: 10 }, (_, i) => i + 1);
      const A = rng.shuffle(U).slice(0, 4).sort((x, y) => x - y);
      const B = rng.shuffle(U).slice(0, 4).sort((x, y) => x - y);
      const union = [...new Set([...A, ...B])].sort((x, y) => x - y);
      const comp = U.filter((x) => !union.includes(x));
      const inter = A.filter((x) => B.includes(x));
      return {
        prompt: `U = {1, 2, …, 10}, A = ${fmtSet(A)} and B = ${fmtSet(B)}. Find (A ∪ B)′.`,
        options: options(fmtSet(comp), [fmtSet(union), fmtSet(U.filter((x) => !inter.includes(x))), fmtSet(U.filter((x) => !A.includes(x)))], (k) => fmtSet(comp.slice(0, Math.max(0, comp.length - k)))),
        steps: [`A ∪ B = ${fmtSet(union)}.`, `(A ∪ B)′ is what is left in U: ${fmtSet(comp)}.`],
      };
    },
  ],
  "6|Union, intersection and disjoint sets": [
    (rng) => {
      const a = rng.int(10, 30);
      const b = rng.int(10, 30);
      const both = rng.int(2, Math.min(a, b) - 2);
      return {
        prompt: `n(A) = ${a}, n(B) = ${b} and n(A ∩ B) = ${both}. Find n(A ∪ B).`,
        options: options(String(a + b - both), [String(a + b), String(a + b + both), String(a + b - 2 * both)], (k) => String(a + b - both + k)),
        steps: ["n(A ∪ B) = n(A) + n(B) − n(A ∩ B): the overlap was counted twice.", `= ${a} + ${b} − ${both} = ${a + b - both}.`],
      };
    },
    (rng) => {
      const A = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 5).sort((x, y) => x - y);
      const disjoint = rng.next() < 0.5;
      const B = disjoint ? [12, 13, 15].slice(0, 3) : [A[1], 14, 15];
      const inter = A.filter((x) => B.includes(x));
      return {
        prompt: `A = ${fmtSet(A)} and B = ${fmtSet(B)}. Find A ∩ B.`,
        options: options(fmtSet(inter), [fmtSet([...new Set([...A, ...B])].sort((x, y) => x - y)), fmtSet(A), disjoint ? fmtSet([A[0]]) : "∅"], (k) => fmtSet(A.slice(0, k))),
        steps: ["A ∩ B holds the elements in BOTH sets.", inter.length ? `Only ${inter.join(", ")} is in both: ${fmtSet(inter)}.` : "No element is in both, so A ∩ B = ∅: A and B are disjoint."],
      };
    },
  ],
  "6|Application of Venn diagrams to set problems": [
    (rng) => {
      const total = rng.int(40, 60);
      const both = rng.int(4, 10);
      const onlyF = rng.int(8, 15);
      const onlyB = rng.int(8, 15);
      const neither = total - both - onlyF - onlyB;
      return {
        prompt: `In a class of ${total}, ${onlyF + both} study French, ${onlyB + both} study Hausa and ${both} study both. How many study French only?`,
        options: options(String(onlyF), [String(onlyF + both), String(neither), String(onlyF - both)], (k) => String(onlyF + k)),
        steps: [`Start with the overlap: ${both} study both.`, `French only = ${onlyF + both} − ${both} = ${onlyF}.`],
      };
    },
    (rng) => {
      const x = rng.int(2, 8);
      const a = rng.int(2, 4);
      const b = rng.int(1, 3);
      const neither = rng.int(2, 6);
      const total = a * x + x + b * x + neither;
      return {
        prompt: `In a Venn diagram for a group of ${total} pupils, the region "A only" holds ${a}x, "both" holds x, "B only" holds ${b === 1 ? "" : b}x and ${neither} are outside both sets. Find x.`,
        options: options(String(x), [String(x + 1), String(x - 1), String(total - neither)], (k) => String(x + k + 1)),
        steps: [`Add every region: ${a}x + x + ${b === 1 ? "" : b}x + ${neither} = ${total}.`, `${a + b + 1}x = ${total - neither}, so x = ${x}.`],
      };
    },
  ],
  "6|Solving problems involving three sets": [
    (rng) => {
      const all3 = rng.int(1, 4);
      const ab = rng.int(all3 + 1, all3 + 5);
      const ac = rng.int(all3 + 1, all3 + 5);
      const nA = ab + ac - all3 + rng.int(3, 9);
      const only = nA - ab - ac + all3;
      return {
        prompt: `n(A) = ${nA}, n(A ∩ B) = ${ab}, n(A ∩ C) = ${ac} and n(A ∩ B ∩ C) = ${all3}. How many elements are in A only?`,
        options: options(String(only), [String(nA - ab - ac), String(nA - ab - ac - all3), String(nA - all3)], (k) => String(only + k + 1)),
        steps: [`A and B but not C: ${ab} − ${all3} = ${ab - all3}. A and C but not B: ${ac} − ${all3} = ${ac - all3}.`, `A only = ${nA} − ${ab - all3} − ${ac - all3} − ${all3} = ${only}.`],
        tip: "Fill the centre of the Venn diagram first, then work outwards.",
      };
    },
    (rng) => {
      const r = [rng.int(3, 9), rng.int(3, 9), rng.int(3, 9), rng.int(1, 4), rng.int(1, 4), rng.int(1, 4), rng.int(1, 3)];
      const inAny = r.reduce((s, v) => s + v, 0);
      const total = inAny + rng.int(2, 8);
      return {
        prompt: `In a survey of ${total} traders, the seven regions of a three-set Venn diagram (Rice, Beans, Garri) hold ${r.join(", ")} traders. How many traders sell none of the three?`,
        options: options(String(total - inAny), [String(inAny), String(total - inAny + r[6]), String(total - r[0] - r[1] - r[2])], (k) => String(total - inAny + k + 1)),
        steps: [`Traders in at least one set: ${r.join(" + ")} = ${inAny}.`, `None = ${total} − ${inAny} = ${total - inAny}.`],
      };
    },
  ],
};

// ---------- Chapter 7: Change of subject and variation ----------

const ch7: ExtraMakers = {
  "7|Change of subject of formulae": [
    () => ({
      prompt: "Make r the subject of A = πr².",
      options: ["r = √(A/π)", "r = A/(2π)", "r = √(Aπ)", "r = (A/π)²"],
      steps: ["Divide both sides by π: r² = A/π.", "Take the square root: r = √(A/π)."],
    }),
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(1, 6);
      return {
        prompt: `Make x the subject of y = (${a}x − ${b})/(x + 1).`,
        options: [`x = (y + ${b})/(${a} − y)`, `x = (y − ${b})/(${a} + y)`, `x = (${a} − y)/(y + ${b})`, `x = (y + ${b})/${a}`],
        steps: [`Multiply out: y(x + 1) = ${a}x − ${b}, so xy + y = ${a}x − ${b}.`, `Collect x terms: ${a}x − xy = y + ${b}, so x(${a} − y) = y + ${b}.`, `x = (y + ${b})/(${a} − y).`],
        tip: "When x appears twice, collect every x term on one side and factorise x out.",
      };
    },
  ],
  "7|Word problems on change of subject": [
    (rng) => {
      const P = rng.pick([2000, 5000, 8000, 10000]);
      const R = rng.pick([4, 5, 8, 10]);
      const T = rng.int(2, 6);
      const A = P * (1 + (R * T) / 100);
      return {
        prompt: `A = P(1 + RT/100). Find T when A = ${A.toLocaleString("en-NG")}, P = ${P.toLocaleString("en-NG")} and R = ${R}.`,
        options: options(String(T), [String(T + 1), num((A / P) * 100 / R, 2), String(R)], (k) => String(T + k + 1)),
        steps: [`Make T the subject: T = 100(A − P)/(PR).`, `T = 100 × (${A} − ${P}) ÷ (${P} × ${R}) = ${100 * (A - P)} ÷ ${P * R} = ${T}.`],
      };
    },
    (rng) => {
      const C = 5 * rng.int(-4, 20);
      const F = (9 * C) / 5 + 32;
      return {
        prompt: `F = 9C/5 + 32 changes °C to °F. Find C when F = ${F}.`,
        options: options(String(C).replace("-", "−"), [num((9 * F) / 5 + 32, 1), num((F - 32) * (9 / 5), 1), num(F / 1.8, 1)].map((s) => s.replace("-", "−")), (k) => String(C + 5 * k).replace("-", "−")),
        steps: ["Make C the subject: C = 5(F − 32)/9.", `C = 5 × (${F} − 32) ÷ 9 = ${C}.`],
      };
    },
  ],
  "7|Direct variation": [
    (rng) => {
      const k = rng.int(2, 5);
      const x1 = rng.int(2, 4);
      const x2 = rng.int(5, 9);
      return {
        prompt: `y varies directly as x². y = ${k * x1 * x1} when x = ${x1}. Find y when x = ${x2}.`,
        options: options(String(k * x2 * x2), [String(k * x1 * x1 * (x2 / x1)), String(k * x2), String(k * x2 * x2 * 2)].map((s) => num(Number(s), 2)), (j) => String(k * x2 * x2 + j * k)),
        steps: [`y = kx². ${k * x1 * x1} = k × ${x1 * x1}, so k = ${k}.`, `y = ${k} × ${x2}² = ${k * x2 * x2}.`],
      };
    },
    (rng) => {
      const k = rng.int(2, 6);
      const r1 = rng.int(2, 4);
      const r2 = rng.int(5, 9);
      return {
        prompt: `y varies directly as √x. y = ${k * r1} when x = ${r1 * r1}. Find x when y = ${k * r2}.`,
        options: options(String(r2 * r2), [String(r2), String(k * r2), String(r2 * r2 * k)], (j) => String(r2 * r2 + j)),
        steps: [`y = k√x: ${k * r1} = k × ${r1}, so k = ${k}.`, `${k * r2} = ${k}√x, so √x = ${r2} and x = ${r2 * r2}.`],
      };
    },
  ],
  "7|Inverse variation": [
    (rng) => {
      const k = rng.pick([36, 72, 144, 180]);
      const x1 = rng.pick([2, 3, 6].filter((v) => k % (v * v) === 0));
      const x2 = rng.pick([2, 3, 6].filter((v) => v !== x1 && k % (v * v) === 0)) ?? 1;
      return {
        prompt: `y varies inversely as x². y = ${k / (x1 * x1)} when x = ${x1}. Find y when x = ${x2}.`,
        options: options(num(k / (x2 * x2)), [num(k / x2), num((k / (x1 * x1)) * x2 * x2), num(k / (x2 * x2) * 2)], (j) => num(k / (x2 * x2) + j)),
        steps: [`y = k/x²: ${k / (x1 * x1)} = k ÷ ${x1 * x1}, so k = ${k}.`, `y = ${k} ÷ ${x2}² = ${num(k / (x2 * x2))}.`],
      };
    },
  ],
  "7|Joint variation": [
    (rng) => {
      const k = rng.int(2, 4);
      const [r1, h1, r2, h2] = [rng.int(2, 4), rng.int(3, 6), rng.int(2, 5), rng.int(2, 8)];
      return {
        prompt: `V varies jointly as r² and h. V = ${k * r1 * r1 * h1} when r = ${r1} and h = ${h1}. Find V when r = ${r2} and h = ${h2}.`,
        options: options(String(k * r2 * r2 * h2), [String(k * r2 * h2), String(r2 * r2 * h2), String(k * r2 * r2 * h2 * 2)], (j) => String(k * r2 * r2 * h2 + j * k)),
        steps: [`V = kr²h: ${k * r1 * r1 * h1} = k × ${r1 * r1} × ${h1}, so k = ${k}.`, `V = ${k} × ${r2 * r2} × ${h2} = ${k * r2 * r2 * h2}.`],
      };
    },
    (rng) => {
      const k = rng.int(2, 5);
      const [y1, z1, y2] = [rng.int(2, 5), rng.int(2, 6), rng.int(2, 6)];
      const x2 = k * y2 * rng.int(2, 6);
      const z2 = x2 / (k * y2);
      return {
        prompt: `x varies jointly as y and z. x = ${k * y1 * z1} when y = ${y1} and z = ${z1}. Find z when x = ${x2} and y = ${y2}.`,
        options: options(num(z2), [num(x2 / y2), num(z2 * k), num(z2 + y2)], (j) => num(z2 + j)),
        steps: [`x = kyz: ${k * y1 * z1} = k × ${y1} × ${z1}, so k = ${k}.`, `${x2} = ${k} × ${y2} × z, so z = ${x2} ÷ ${k * y2} = ${num(z2)}.`],
      };
    },
  ],
  "7|Partial variation": [
    (rng) => {
      const a = 100 * rng.int(5, 20);
      const b = 50 * rng.int(2, 8);
      const [n1, n2] = [rng.int(2, 5), rng.int(6, 12)];
      return {
        prompt: `The cost C (₦) of a party is partly fixed and partly varies as the number of guests n. It costs ₦${(a + b * n1).toLocaleString("en-NG")} for ${n1} guests and ₦${(a + b * n2).toLocaleString("en-NG")} for ${n2} guests. Find the fixed part.`,
        options: options(`₦${a.toLocaleString("en-NG")}`, [`₦${b}`, `₦${(a + b * n1).toLocaleString("en-NG")}`, `₦${(a + b).toLocaleString("en-NG")}`], (k) => `₦${(a + k * 50).toLocaleString("en-NG")}`),
        steps: [`C = a + bn. Subtract the two equations: ${n2 - n1}b = ${b * (n2 - n1)}, so b = ${b}.`, `a = ${a + b * n1} − ${b} × ${n1} = ${a}.`],
      };
    },
    (rng) => {
      const b = rng.int(2, 5);
      const a = rng.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== b && v !== 2 * b));
      const [x1, x2] = [rng.int(1, 3), rng.int(4, 6)];
      return {
        prompt: `y is partly constant and partly varies as x. y = ${a + b * x1} when x = ${x1}, and y = ${a + b * x2} when x = ${x2}. Find the formula for y.`,
        options: options(`y = ${a} + ${b}x`, [`y = ${b} + ${a}x`, `y = ${a + b}x`, `y = ${a + b * x1} + ${b}x`], (k) => `y = ${a + k} + ${b}x`),
        steps: [`y = a + bx: ${a + b * x1} = a + ${x1}b and ${a + b * x2} = a + ${x2}b.`, `Subtract: ${x2 - x1}b = ${b * (x2 - x1)}, so b = ${b}; then a = ${a}.`, `y = ${a} + ${b}x.`],
      };
    },
  ],
};

// ---------- Chapter 8: Quadratic equations ----------

const ch8: ExtraMakers = {
  "8|Linear and quadratic expressions": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(1, 6);
      return {
        prompt: "Which of these is a quadratic expression?",
        options: [quad(a, -b, 3), lin(a, b), `${a}x³ + ${b}x`, `${a}/x + ${b}`],
        steps: ["A quadratic expression has x² as its highest power of x.", `${quad(a, -b, 3)} has x² as the highest power.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -7, 7);
      return {
        prompt: `Expand (${lin(a, b)})².`,
        options: options(quad(a * a, 2 * a * b, b * b), [quad(a * a, 0, b * b), quad(a * a, a * b, b * b), quad(a, 2 * a * b, b * b)], (k) => quad(a * a, 2 * a * b + k, b * b)),
        steps: [`(${lin(a, b)})² = (${lin(a, b)})(${lin(a, b)}).`, `= ${a * a}x²${term(a * b, "x")}${term(a * b, "x")}${term(b * b)} = ${quad(a * a, 2 * a * b, b * b)}.`],
        tip: "(a + b)² ≠ a² + b²: the middle term 2ab is the one people forget.",
      };
    },
  ],
  "8|Factorisation of quadratic expressions": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = nonZero(rng, -9, 9);
      return {
        prompt: `Factorise ${quad(a, b * a, 0)}.`,
        options: options(`${a === 1 ? "" : a}x(x${term(b)})`, [`(x${term(b)})(x${term(-b)})`, `${a === 1 ? "" : a}x(x${term(-b)})`, `x(${lin(a, b)})`], (k) => `${a === 1 ? "" : a}x(x${term(b + k)})`),
        steps: [`Both terms share ${a === 1 ? "" : a}x.`, `${quad(a, b * a, 0)} = ${a === 1 ? "" : a}x(x${term(b)}).`],
      };
    },
    (rng) => {
      const p = rng.int(2, 9);
      const q = -rng.int(2, 9);
      return {
        prompt: `Factorise ${quad(1, p + q, p * q)}.`,
        options: options(`(x${term(p)})(x${term(q)})`, [`(x${term(-p)})(x${term(-q)})`, `(x${term(p)})(x${term(-q)})`, `(x${term(p * q)})(x + 1)`], (k) => `(x${term(p + k)})(x${term(q)})`),
        steps: [`Find two numbers that multiply to ${signed(p * q)} and add to ${signed(p + q)}: ${p} and ${signed(q)}.`, `${quad(1, p + q, p * q)} = (x${term(p)})(x${term(q)}).`],
        tip: "A negative constant term means the two numbers have opposite signs.",
      };
    },
  ],
  "8|Factorisation of ax² + bx + c": [
    (rng) => {
      // Build from factors (p x + r)(x + s), with B ≠ 0 so there is a middle term.
      const p = rng.int(2, 6);
      const s = rng.int(1, 4);
      const r = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter((v) => p * s + v !== 0 && Math.abs(v) !== p * s));
      const B = p * s + r;
      const C = r * s;
      return {
        prompt: `To factorise ${quad(p, B, C)} by grouping, which two numbers split the middle term?`,
        options: options(`${p * s} and ${signed(r)}`, [`${p} and ${signed(C)}`, `${B} and 1`, `${signed(p * C)} and 1`], (k) => `${p * s + k} and ${signed(r - k)}`),
        steps: [`Multiply a × c: ${p} × ${signed(C)} = ${signed(p * C)}.`, `Find two numbers that multiply to ${signed(p * C)} and add to ${signed(B)}: ${p * s} and ${signed(r)}.`, `${quad(p, B, C)} = ${lead(p, "x²")}${term(p * s, "x")}${term(r, "x")}${term(C)} = (${lin(p, r)})(x${term(s)}).`],
      };
    },
    (rng) => {
      // (px + r)(qx + s) with no common factor inside a bracket and a middle term.
      let p = 2, q = 3, r = 1, s = -2;
      for (let t = 0; t < 50; t++) {
        [p, q, r, s] = [rng.int(2, 5), rng.int(2, 4), nonZero(rng, -5, 5), nonZero(rng, -5, 5)];
        if (gcd(p, Math.abs(r)) === 1 && gcd(q, Math.abs(s)) === 1 && p * s + q * r !== 0) break;
      }
      const A = p * q;
      const B = p * s + q * r;
      const C = r * s;
      const pair = (a1: number, b1: number, a2: number, b2: number) => `(${lin(a1, b1)})(${lin(a2, b2)})`;
      const isAnswer = (a1: number, b1: number, a2: number, b2: number) => a1 * a2 === A && a1 * b2 + a2 * b1 === B && b1 * b2 === C;
      const wrong = [
        [p, -r, q, -s],
        [p, s, q, r],
        [p, -r, q, s],
        [A, r, 1, s],
      ].filter(([a1, b1, a2, b2]) => !isAnswer(a1, b1, a2, b2)).map(([a1, b1, a2, b2]) => pair(a1, b1, a2, b2));
      return {
        prompt: `Factorise ${quad(A, B, C)}.`,
        options: options(pair(p, r, q, s), wrong, (k) => pair(p, r + k, q, s)),
        steps: [`a × c = ${A} × ${signed(C)} = ${signed(A * C)}. Two numbers with product ${signed(A * C)} and sum ${signed(B)}: ${signed(p * s)} and ${signed(q * r)}.`, `Group and factorise: ${pair(p, r, q, s)}.`, `Check by expanding: ${quad(A, B, C)}.`],
      };
    },
  ],
  "8|Difference of two squares": [
    (rng) => {
      const a = rng.int(1, 6);
      const b = rng.int(1, 9);
      return {
        prompt: `Factorise (x + ${a})² − ${b * b}.`,
        options: options(`(x${term(a + b)})(x${term(a - b)})`, [`(x${term(a)})(x${term(-a)}) − ${b * b}`, `(x${term(a + b)})²`, `(x${term(a - b)})(x${term(a - b)})`], (k) => `(x${term(a + b + k)})(x${term(a - b)})`),
        steps: [`This is A² − B² with A = x + ${a} and B = ${b}.`, `(A + B)(A − B) = (x + ${a} + ${b})(x + ${a} − ${b}) = (x${term(a + b)})(x${term(a - b)}).`],
      };
    },
  ],
  "8|Solutions of quadratic equations": [
    (rng) => {
      const k = nonZero(rng, -9, 9);
      return {
        prompt: `Solve x² = ${k === 1 ? "" : k === -1 ? "−" : signed(k)}x.`,
        options: [rootsText(Math.min(0, k), Math.max(0, k)), `x = ${signed(k)} only`, `x = 0 only`, rootsText(-Math.abs(k), Math.abs(k))].filter((o, i, all) => all.indexOf(o) === i).concat(["No real solution"]).slice(0, 4) as unknown as MadeQuestion["options"],
        steps: [`Bring everything to one side: x² ${k > 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}x = 0.`, `Factorise: x(x${term(-k)}) = 0, so x = 0 or x = ${signed(k)}.`],
        tip: "Don't divide both sides by x: you lose the root x = 0.",
      };
    },
    (rng) => {
      const p = rng.int(2, 4);
      const r = nonZero(rng, -5, 5);
      const s = nonZero(rng, -6, 6);
      const A = p;
      const B = p * s + r;
      const C = r * s;
      const roots = [-r / p, -s].sort((x, y) => x - y);
      const show = (v: number) => (Number.isInteger(v) ? signed(v) : frac(Math.round(v * p), p));
      return {
        prompt: `Solve ${quad(A, B, C)} = 0.`,
        options: options(rootsText(show(roots[0]), show(roots[1])), [rootsText(show(-roots[1]), show(-roots[0])), rootsText(show(r), show(s)), rootsText(show(roots[0] * p), show(roots[1]))], (k) => rootsText(show(roots[0] + k), show(roots[1]))),
        steps: [`Factorise: (${lin(p, r)})(x${term(s)}) = 0.`, `${lin(p, r)} = 0 gives x = ${show(-r / p)}; x${term(s)} = 0 gives x = ${signed(-s)}.`],
      };
    },
  ],
  "8|Formation of quadratic equations with given roots": [
    (rng) => {
      const d = rng.int(2, 4);
      const n = nonZero(rng, -5, 5);
      const r2 = nonZero(rng, -6, 6);
      // roots n/d and r2: (dx − n)(x − r2) = 0
      const A = d;
      const B = -(d * r2 + n);
      const C = n * r2;
      return {
        prompt: `Find the quadratic equation whose roots are ${frac(n, d)} and ${signed(r2)}.`,
        options: options(`${quad(A, B, C)} = 0`, [`${quad(A, -B, C)} = 0`, `${quad(A, B, -C)} = 0`, `${quad(1, -(n / d + r2), (n / d) * r2).replace(/\.\d+/g, "")} = 0`], (k) => `${quad(A, B + k, C)} = 0`),
        steps: [`x = ${frac(n, d)} gives the factor (${lin(d, -n)}); x = ${signed(r2)} gives (x${term(-r2)}).`, `(${lin(d, -n)})(x${term(-r2)}) = ${quad(A, B, C)} = 0.`],
      };
    },
    (rng) => {
      const a = nonZero(rng, -6, 8);
      const b = nonZero(rng, -6, 8);
      const S = a + b;
      const P = a * b;
      return {
        prompt: `Find the sum and product of the roots of ${quad(1, -S, P)} = 0.`,
        options: options(`Sum ${signed(S)}, product ${signed(P)}`, [`Sum ${signed(-S)}, product ${signed(P)}`, `Sum ${signed(P)}, product ${signed(S)}`, `Sum ${signed(S)}, product ${signed(-P)}`], (k) => `Sum ${signed(S + k)}, product ${signed(P)}`),
        steps: ["For x² + bx + c = 0: sum of roots = −b and product = c.", `Sum = ${signed(S)}, product = ${signed(P)}. (Roots ${signed(Math.min(a, b))} and ${signed(Math.max(a, b))}.)`],
      };
    },
  ],
  "8|Word problems leading to quadratic equations": [
    (rng) => {
      const n = rng.int(4, 15);
      return {
        prompt: `When a positive number is added to its square, the result is ${n * n + n}. Find the number.`,
        options: options(String(n), [String(n + 1), String(-(n + 1)).replace("-", "−"), String((n * n + n) / 2)], (k) => String(n + k + 1)),
        steps: [`x² + x = ${n * n + n}, so x² + x − ${n * n + n} = 0.`, `(x − ${n})(x + ${n + 1}) = 0, so x = ${n} or x = −${n + 1}.`, `The number is positive: ${n}.`],
      };
    },
  ],
};

export const SS1_EXTRA_NUMBER: ExtraMakers = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch56, ...ch7, ...ch8 };
