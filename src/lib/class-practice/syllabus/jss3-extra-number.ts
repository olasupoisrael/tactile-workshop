// src/lib/class-practice/syllabus/jss3-extra-number.ts
// More kinds of question for JSS 3 Chapters 1–11 (binary numbers, word
// problems, proportion, interest, rational numbers, factorisation,
// algebraic fractions, simultaneous equations, formulae), so every
// section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, frac, gcd, lin, nonZero, num, options, quad, signed, term } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const naira = (x: number) => `₦${commas(Math.round(x * 100) / 100)}`;
const bin = (n: number) => n.toString(2);
const two = (n: number) => `${bin(n)}₂`;

// ---------- Chapter 1: Binary number system ----------

const ch1: ExtraMakers = {
  "1|Conversion of binary numbers to base 10": [
    (rng) => {
      const n = rng.int(9, 63);
      const b = bin(n);
      const parts = b.split("").map((d, i) => `${d} × 2${"⁰¹²³⁴⁵⁶"[b.length - 1 - i]}`);
      return {
        prompt: `Convert ${two(n)} to base 10.`,
        options: options(String(n), [String(n + 1), String(Number(b) % 1000), String(n * 2)], (k) => String(n + k + 1)),
        steps: [`${parts.join(" + ")}.`, `= ${n}.`],
      };
    },
    (rng) => {
      const a = rng.int(5, 20);
      const b0 = rng.int(5, 20);
      const b = b0 === a ? a + 3 : b0;
      const hi = Math.max(a, b);
      return {
        prompt: `Which is larger: ${two(a)} or ${two(b)}? Give its value in base 10.`,
        options: options(String(hi), [String(Math.min(a, b)), String(a + b), bin(hi)], (k) => String(hi + k)),
        steps: [`${two(a)} = ${a}; ${two(b)} = ${b}.`, `The larger is ${hi}.`],
      };
    },
  ],
  "1|Binary numbers and computers": [
    fact([
      { q: "Computers store data in binary because a switch (circuit) has:", a: "two states, on and off", w: ["ten states", "eight states", "no states"] },
      { q: "One binary digit (0 or 1) is called a:", a: "bit", w: ["byte", "digit ten", "base"] },
      { q: "A byte is a group of:", a: "8 bits", w: ["2 bits", "10 bits", "16 bits"] },
      { q: "The largest number that 4 bits can hold, in base 10, is:", a: "15", w: ["16", "4", "1111"], why: "1111₂ = 8 + 4 + 2 + 1 = 15." },
    ]),
  ],
};

// ---------- Chapter 2: Word problems ----------

const ch2: ExtraMakers = {
  "2|Sum and difference of numbers": [
    (rng) => {
      const small = rng.int(5, 40);
      const big = small + rng.int(3, 30);
      return {
        prompt: `The sum of two numbers is ${big + small} and their difference is ${big - small}. Find the smaller number.`,
        options: options(String(small), [String(big), String(big + small - small * 2 + 1), String((big + small) / 2)], (k) => String(small + k)),
        steps: [`Sum − difference = 2 × smaller = ${big + small} − ${big - small} = ${2 * small}.`, `Smaller = ${small}.`],
      };
    },
    (rng) => {
      const n = rng.int(10, 40);
      return {
        prompt: `The sum of three consecutive numbers is ${3 * n + 3}. Find the largest.`,
        options: options(String(n + 2), [String(n), String(n + 1), String(n + 3)], (k) => String(n + 3 + k)),
        steps: ["Let them be n, n + 1, n + 2.", `3n + 3 = ${3 * n + 3}, so n = ${n}. Largest = ${n + 2}.`],
      };
    },
  ],
  "2|Product of numbers": [
    (rng) => {
      const a = rng.int(3, 12);
      const b = rng.int(3, 12);
      return {
        prompt: `The product of two numbers is ${a * b}. One of them is ${a}. What is their sum?`,
        options: options(String(a + b), [String(a * b - a), String(b), String(a * b + a)], (k) => String(a + b + k)),
        steps: [`Other number = ${a * b} ÷ ${a} = ${b}.`, `Sum = ${a} + ${b} = ${a + b}.`],
      };
    },
    (rng) => {
      const n = rng.int(4, 15);
      return {
        prompt: `A number multiplied by itself gives ${n * n}. A second number is 3 more than it. Find the product of the two numbers.`,
        options: options(String(n * (n + 3)), [String(n * n + 3), String((n + 3) ** 2), String(n * 3)], (k) => String(n * (n + 3) + k)),
        steps: [`n × n = ${n * n}, so n = ${n}. The second number is ${n + 3}.`, `${n} × ${n + 3} = ${n * (n + 3)}.`],
      };
    },
  ],
  "2|Combined operations": [
    (rng) => {
      const x = rng.int(4, 25);
      const a = rng.int(2, 9);
      const b = rng.int(2, 5);
      const v = (x + a) * b;
      return {
        prompt: `I add ${a} to a number and multiply the result by ${b}. I get ${v}. What is the number?`,
        options: options(String(x), [String(v / b + a), String(v - a), String(Math.round(v / b))], (k) => String(x + k)),
        steps: [`Work backwards: ${v} ÷ ${b} = ${v / b}.`, `${v / b} − ${a} = ${x}.`],
      };
    },
    (rng) => {
      const x = rng.int(3, 15) * 2;
      const a = rng.int(1, 10);
      const v = x / 2 + a;
      return {
        prompt: `Half of a number, plus ${a}, is ${v}. Find the number.`,
        options: options(String(x), [String(v - a), String((v + a) * 2), String(v * 2)], (k) => String(x + 2 * k)),
        steps: [`${v} − ${a} = ${v - a} (that is half the number).`, `Number = ${v - a} × 2 = ${x}.`],
      };
    },
  ],
  "2|Word problems involving fractions": [
    (rng) => {
      const d = rng.pick([3, 4, 5, 6]);
      const n = rng.int(1, d - 1);
      const total = d * rng.int(4, 15) * 100;
      const spent = (total * n) / d;
      return {
        prompt: `Uche spent ${frac(n, d)} of her ₦${commas(total)} pocket money. How much is left?`,
        options: options(naira(total - spent), [naira(spent), naira(total / d), naira(total - total / d - 100)], (k) => naira(total - spent + 100 * k)),
        steps: [`Spent: ${frac(n, d)} × ${commas(total)} = ${naira(spent)}.`, `Left: ${commas(total)} − ${commas(spent)} = ${naira(total - spent)}.`],
      };
    },
    (rng) => {
      const left = rng.int(4, 20);
      const d = rng.pick([3, 4, 5]);
      const total = left * d;
      return {
        prompt: `A boy ate ${frac(d - 1, d)} of a bag of oranges and had ${left} left. How many oranges were in the bag?`,
        options: options(String(total), [String(left * (d - 1)), String(left + d), String(total + left)], (k) => String(total + k)),
        steps: [`${left} oranges are the remaining ${frac(1, d)}.`, `Whole bag = ${left} × ${d} = ${total}.`],
      };
    },
  ],
  "2|Numbers in words and figures": [
    (rng) => {
      const m = rng.int(1, 9);
      const th = rng.int(1, 999);
      const u = rng.int(1, 999);
      const n = m * 1_000_000 + th * 1000 + u;
      const words = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
      return {
        prompt: `Write ${words[m]} million, ${commas(th)} thousand and ${u} in figures.`,
        options: options(commas(n), [commas(m * 1_000_000 + th * 100 + u), commas(m * 100_000 + th * 1000 + u), commas(m * 1_000_000 + u * 1000 + th)], (k) => commas(n + k * 1000)),
        steps: [`${m} million = ${commas(m * 1_000_000)}; ${th} thousand = ${commas(th * 1000)}.`, `${commas(m * 1_000_000)} + ${commas(th * 1000)} + ${u} = ${commas(n)}.`],
      };
    },
  ],
  "2|Word problems leading to equations": [
    (rng) => {
      const age = rng.int(8, 16);
      const k = rng.int(2, 4);
      const yrs = rng.int(3, 10);
      return {
        prompt: `A father is ${k} times as old as his son. In ${yrs} years their ages will add up to ${(k + 1) * age + 2 * yrs}. How old is the son now?`,
        options: options(String(age), [String(age + yrs), String(k * age), String(age - 2)], (j) => String(age + j)),
        steps: [`Son = s, father = ${k}s. In ${yrs} years: s + ${yrs} + ${k}s + ${yrs} = ${(k + 1) * age + 2 * yrs}.`, `${k + 1}s = ${(k + 1) * age}, so s = ${age}.`],
      };
    },
  ],
};

// ---------- Chapter 3: Proportion ----------

const ch3: ExtraMakers = {
  "3|Direct proportion": [
    (rng) => {
      const n = rng.int(3, 8);
      const price = rng.int(3, 12) * 50;
      const m = rng.int(9, 20);
      return {
        prompt: `${n} exercise books cost ₦${commas(n * price)}. Find the cost of ${m} books.`,
        options: options(naira(m * price), [naira(n * price * m), naira((n * price) / m), naira((m - n) * price)], (k) => naira(m * price + 50 * k)),
        steps: [`1 book = ${commas(n * price)} ÷ ${n} = ${naira(price)}.`, `${m} books = ${m} × ${price} = ${naira(m * price)}.`],
      };
    },
    (rng) => {
      const km = rng.int(6, 15) * 10;
      const l = rng.int(5, 12);
      const d = rng.int(15, 40) * 10;
      const need = (l * d) / km;
      return {
        prompt: `A car uses ${l} litres of fuel for ${km} km. How much fuel does it need for ${d} km?`,
        options: options(`${num(need, 2)} litres`, [`${num((km * d) / l / 100, 2)} litres`, `${num((d / km) * l + l, 2)} litres`, `${num(d / l, 2)} litres`], (k) => `${num(need + k, 2)} litres`),
        steps: [`Fuel per km = ${l} ÷ ${km}.`, `${d} km needs ${l} × ${d} ÷ ${km} = ${num(need, 2)} litres.`],
      };
    },
  ],
  "3|Inverse proportion": [
    (rng) => {
      const men = rng.pick([4, 6, 8, 10, 12]);
      const days = rng.pick([6, 9, 12, 15]);
      const work = men * days;
      const opts = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36].filter((m) => m !== men && work % m === 0);
      const m2 = rng.pick(opts);
      return {
        prompt: `${men} men can build a wall in ${days} days. How long would ${m2} men take, working at the same rate?`,
        options: options(`${work / m2} days`, [`${num((days * m2) / men, 2)} days`, `${days} days`, `${work} days`], (k) => `${work / m2 + k} days`),
        steps: [`Total work = ${men} × ${days} = ${work} man-days.`, `${work} ÷ ${m2} = ${work / m2} days.`],
      };
    },
    (rng) => {
      const speed = rng.pick([40, 50, 60, 80]);
      const t = rng.pick([3, 4, 6]);
      const d = speed * t;
      const s2 = rng.pick([30, 40, 60, 80, 120].filter((s) => s !== speed && (d / s) * 2 === Math.round((d / s) * 2)));
      return {
        prompt: `At ${speed} km/h a journey takes ${t} hours. How long does it take at ${s2} km/h?`,
        options: options(`${num(d / s2, 2)} hours`, [`${num((t * s2) / speed, 2)} hours`, `${t} hours`, `${num(d / s2 + 1, 2)} hours`], (k) => `${num(d / s2 + k / 2 + 1, 2)} hours`),
        steps: [`Distance = ${speed} × ${t} = ${d} km.`, `Time = ${d} ÷ ${s2} = ${num(d / s2, 2)} hours.`, "Faster speed, less time: inverse proportion."],
      };
    },
  ],
  "3|Reciprocals": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const n = a === b ? a + 1 : a;
      return {
        prompt: `Find the reciprocal of ${frac(n, b)}.`,
        options: options(frac(b, n), [frac(n, b), `−${frac(n, b)}`, frac(n * b, 1)], (k) => frac(b + k, n)),
        steps: ["The reciprocal of a/b is b/a (turn it upside down).", `So the reciprocal is ${frac(b, n)}.`],
      };
    },
  ],
};

// ---------- Chapter 4: Interest ----------

const ch4: ExtraMakers = {
  "4|Simple interest (revision)": [
    (rng) => {
      const p = rng.int(5, 40) * 10000;
      const r = rng.pick([5, 8, 10, 12, 15]);
      const t = rng.int(2, 5);
      const i = (p * r * t) / 100;
      return {
        prompt: `Find the simple interest on ₦${commas(p)} at ${r}% per annum for ${t} years.`,
        options: options(naira(i), [naira((p * r) / 100), naira(p + i), naira((p * r * t) / 1000)], (k) => naira(i + 1000 * k)),
        steps: [`I = PRT/100 = ${commas(p)} × ${r} × ${t} ÷ 100.`, `= ${naira(i)}.`],
      };
    },
    (rng) => {
      const p = rng.int(5, 20) * 10000;
      const r = rng.pick([5, 10, 20]);
      const t = 100 / r;
      return {
        prompt: `How many years will it take ₦${commas(p)} to double at ${r}% simple interest per annum?`,
        options: options(`${t} years`, [`${t * 2} years`, `${r} years`, `${t / 2} years`], (k) => `${t + k} years`),
        steps: [`Doubling means the interest = ${naira(p)}.`, `T = 100I/(PR) = 100 ÷ ${r} = ${t} years.`],
      };
    },
  ],
  "4|Compound interest": [
    (rng) => {
      const p = rng.int(1, 9) * 10000;
      const r = rng.pick([10, 20]);
      const a1 = p * (1 + r / 100);
      const a2 = a1 * (1 + r / 100);
      return {
        prompt: `₦${commas(p)} is saved at ${r}% compound interest per annum. How much is in the account after 2 years?`,
        options: options(naira(a2), [naira(p + (2 * p * r) / 100), naira(a1), naira(a2 - p)], (k) => naira(a2 + 500 * k)),
        steps: [`Year 1: ${commas(p)} + ${r}% = ${naira(a1)}.`, `Year 2: ${commas(a1)} + ${r}% = ${naira(a2)}.`],
      };
    },
    (rng) => {
      const p = rng.int(2, 9) * 10000;
      const r = rng.pick([10, 20]);
      const ci = p * ((1 + r / 100) ** 2 - 1);
      const si = (p * r * 2) / 100;
      return {
        prompt: `For ₦${commas(p)} at ${r}% per annum for 2 years, how much more is compound interest than simple interest?`,
        options: options(naira(ci - si), [naira(ci), naira(si), naira((p * r) / 100)], (k) => naira(ci - si + 100 * k)),
        steps: [`Compound interest = ${naira(ci)}.`, `Simple interest = ${naira(si)}.`, `Difference = ${naira(ci - si)} (interest earned on the first year's interest).`],
      };
    },
  ],
  "4|Instalmental repayment of loans": [
    (rng) => {
      const p = rng.int(10, 50) * 10000;
      const r = rng.pick([10, 12, 15, 20]);
      const months = rng.pick([10, 12, 20, 24]);
      const total = p * (1 + r / 100);
      return {
        prompt: `Bisi borrows ₦${commas(p)} and must repay it plus ${r}% interest in ${months} equal monthly instalments. Find each instalment.`,
        options: options(naira(total / months), [naira(p / months), naira(total / 12 === total / months ? total / 10 : total / 12), naira((p * r) / 100 / months)], (k) => naira(total / months + 500 * k)),
        steps: [`Total to repay = ${commas(p)} + ${r}% = ${naira(total)}.`, `÷ ${months} = ${naira(total / months)} a month.`],
      };
    },
    (rng) => {
      const each = rng.int(5, 30) * 1000;
      const n = rng.pick([6, 10, 12]);
      const loan = Math.round((each * n) / 1.2 / 1000) * 1000;
      const interest = each * n - loan;
      return {
        prompt: `A loan of ₦${commas(loan)} is repaid in ${n} monthly instalments of ₦${commas(each)}. How much interest was paid?`,
        options: options(naira(interest), [naira(each * n), naira(loan - each), naira(interest + each)], (k) => naira(interest + 1000 * k)),
        steps: [`Total repaid = ${n} × ${commas(each)} = ${naira(each * n)}.`, `Interest = ${commas(each * n)} − ${commas(loan)} = ${naira(interest)}.`],
      };
    },
  ],
};

// ---------- Chapter 5: Rational and non-rational numbers ----------

const ch5: ExtraMakers = {
  "5|Rational numbers": [
    (rng) => {
      const d = rng.pick([4, 5, 8, 20, 25]);
      const n = rng.int(1, d - 1);
      return {
        prompt: `Write ${num(n / d)} as a fraction in its lowest terms.`,
        options: options(frac(n, d), [`${n}/${d * 10}`, frac(n + 1, d), frac(d, n)], (k) => frac(n + k + 1, d + k)),
        steps: [`${num(n / d)} = ${num((n / d) * 100)}/100.`, `Lowest terms: ${frac(n, d)}.`],
      };
    },
  ],
  "5|Non-rational (irrational) numbers": [
    (rng) => {
      const sq = [4, 9, 16, 25, 36, 49];
      const non = [2, 3, 5, 7, 10, 11];
      const irr = rng.pick(non);
      const rats = rng.shuffle([`√${rng.pick(sq)}`, "0.25", "22/7", "−3", "1.5"]).slice(0, 3);
      return {
        prompt: "Which of these numbers is irrational?",
        options: [`√${irr}`, ...rats] as [string, string, string, string],
        steps: [`√${irr} is not a perfect square root, so its decimal goes on for ever without repeating.`, "The others can be written as a fraction a/b."],
      };
    },
    fact([
      { q: "π is:", a: "irrational", w: ["exactly 22/7", "exactly 3.14", "a whole number"], why: "22/7 and 3.14 are only approximations of π." },
      { q: "The decimal of an irrational number:", a: "never ends and never repeats", w: ["always ends", "repeats a pattern", "has at most 3 places"] },
      { q: "0.333… (recurring) is:", a: "rational, equal to 1/3", w: ["irrational", "not a number", "equal to 0.3"] },
    ]),
  ],
  "5|Square roots of numbers": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      return {
        prompt: `Evaluate √(${a * a} × ${b * b}).`,
        options: options(String(a * b), [String(a * a * b * b), String(a + b), String(a * b * 2)], (k) => String(a * b + k)),
        steps: [`√${a * a} = ${a} and √${b * b} = ${b}.`, `${a} × ${b} = ${a * b}.`],
      };
    },
    (rng) => {
      const n = rng.pick([20, 30, 40, 50, 60, 70, 80, 90]);
      const lo = Math.floor(Math.sqrt(n));
      return {
        prompt: `√${n} lies between which two whole numbers?`,
        options: options(`${lo} and ${lo + 1}`, [`${lo - 1} and ${lo}`, `${lo + 1} and ${lo + 2}`, `${Math.floor(n / 2)} and ${Math.floor(n / 2) + 1}`], (k) => `${lo + k + 1} and ${lo + k + 2}`),
        steps: [`${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) ** 2}.`, `${n} is between them, so √${n} is between ${lo} and ${lo + 1}.`],
      };
    },
  ],
};

// ---------- Chapter 6: Binary operations ----------

const ch6: ExtraMakers = {
  "6|Addition and subtraction of binary numbers": [
    (rng) => {
      const a = rng.int(20, 60);
      const b = rng.int(5, a - 5);
      return {
        prompt: `Subtract: ${two(a)} − ${two(b)}.`,
        options: options(two(a - b), [two(a + b), two(a - b + 1), two(Math.abs(a - b - 2))], (k) => two(a - b + k + 1)),
        steps: [`${two(a)} = ${a}, ${two(b)} = ${b}.`, `${a} − ${b} = ${a - b} = ${two(a - b)}.`],
      };
    },
  ],
  "6|Multiplication and division of binary numbers": [
    (rng) => {
      const b = rng.pick([2, 3, 4, 5]);
      const q = rng.int(3, 12);
      const a = b * q;
      return {
        prompt: `Divide: ${two(a)} ÷ ${two(b)}.`,
        options: options(two(q), [two(q + 1), two(a - b), two(q * 2)], (k) => two(q + k + 1)),
        steps: [`${two(a)} = ${a}, ${two(b)} = ${b}.`, `${a} ÷ ${b} = ${q} = ${two(q)}.`],
      };
    },
  ],
};

// ---------- Chapter 7: Factorisation ----------

const ch7: ExtraMakers = {
  "7|HCF of algebraic terms and common factors": [
    (rng) => {
      const g = rng.int(2, 6);
      const a = rng.int(2, 5);
      const b0 = rng.int(2, 7);
      const b = gcd(a, b0) > 1 ? a + 1 : b0;
      return {
        prompt: `Find the HCF of ${g * a}x²y and ${g * b}xy².`,
        options: options(`${g}xy`, [`${g}x²y²`, `${g * a * b}xy`, `xy`], (k) => `${g + k}xy`),
        steps: [`HCF of ${g * a} and ${g * b} is ${g}.`, "Lowest power of x is x, of y is y.", `HCF = ${g}xy.`],
      };
    },
  ],
  "7|Using factors to simplify calculations": [
    (rng) => {
      const a = rng.int(51, 99);
      const b = 100 - a;
      const m = rng.int(13, 49);
      return {
        prompt: `Use factors to evaluate ${m} × ${a} + ${m} × ${b}.`,
        options: options(commas(m * 100), [commas(m * a), commas(m * 10), commas(m * 100 + a)], (k) => commas(m * 100 + 10 * k)),
        steps: [`${m} is a common factor: ${m}(${a} + ${b}).`, `= ${m} × 100 = ${commas(m * 100)}.`],
      };
    },
    (rng) => {
      const a = rng.int(51, 99);
      const b = rng.int(1, 9);
      return {
        prompt: `Use the difference of two squares to evaluate ${a + b}² − ${a - b}².`,
        options: options(commas(4 * a * b), [commas(2 * a * b), commas((2 * b) ** 2), commas(4 * a * b + 4 * b * b)], (k) => commas(4 * a * b + 10 * k)),
        steps: [`a² − b² = (a + b)(a − b).`, `(${a + b} + ${a - b})(${a + b} − ${a - b}) = ${2 * a} × ${2 * b} = ${commas(4 * a * b)}.`],
      };
    },
  ],
  "7|Factorisation by grouping": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      return {
        prompt: `Factorise xy + ${a}x + ${b}y + ${a * b}.`,
        options: options(`(x + ${b})(y + ${a})`, [`(x + ${a})(y + ${b})`, `(x + y)(${a} + ${b})`, `xy(${a} + ${b})`], (k) => `(x + ${b + k})(y + ${a})`),
        steps: [`Group: x(y + ${a}) + ${b}(y + ${a}).`, `= (x + ${b})(y + ${a}).`],
      };
    },
    (rng) => {
      const a = rng.int(2, 7);
      const b = rng.int(2, 7);
      return {
        prompt: `Factorise ax − ${b}a + ${a}x − ${a * b}.`,
        options: options(`(a + ${a})(x − ${b})`, [`(a − ${a})(x + ${b})`, `(a + ${b})(x − ${a})`, `a(x − ${b}) + ${a}`], (k) => `(a + ${a + k})(x − ${b})`),
        steps: [`Group: a(x − ${b}) + ${a}(x − ${b}).`, `= (a + ${a})(x − ${b}).`],
      };
    },
  ],
};

// ---------- Chapter 8: Factorisation of quadratic expressions ----------

const ch8: ExtraMakers = {
  "8|Expansion of binomial products": [
    (rng) => {
      const p = nonZero(rng, -7, 7);
      const q = nonZero(rng, -7, 7);
      return {
        prompt: `Expand (x ${p < 0 ? "−" : "+"} ${Math.abs(p)})(x ${q < 0 ? "−" : "+"} ${Math.abs(q)}).`,
        options: options(quad(1, p + q, p * q), [quad(1, p * q, p + q), quad(1, 0, p * q), quad(1, p + q, -p * q)], (k) => quad(1, p + q + k, p * q)),
        steps: [`x × x = x²; middle: ${signed(p)}x ${q < 0 ? "−" : "+"} ${Math.abs(q)}x = ${signed(p + q)}x; last: ${signed(p)} × ${signed(q)} = ${signed(p * q)}.`, `${quad(1, p + q, p * q)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 4);
      const b = nonZero(rng, -5, 5);
      const c = rng.int(2, 3);
      const d = nonZero(rng, -5, 5);
      return {
        prompt: `Expand (${lin(a, b)})(${lin(c, d)}).`,
        options: options(quad(a * c, a * d + b * c, b * d), [quad(a * c, a * d, b * d), quad(a + c, a * d + b * c, b * d), quad(a * c, a * d + b * c, b + d)], (k) => quad(a * c, a * d + b * c + k, b * d)),
        steps: [`${a}x × ${c}x = ${a * c}x²; ${a}x × ${signed(d)} + ${signed(b)} × ${c}x = ${signed(a * d + b * c)}x; ${signed(b)} × ${signed(d)} = ${signed(b * d)}.`],
      };
    },
  ],
  "8|Coefficients in quadratic expressions": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -6, 6);
      return {
        prompt: `Find the coefficient of x in the expansion of (${lin(a, b)})(x + 1).`,
        options: options(signed(a + b), [signed(a * b), signed(b), signed(a)], (k) => signed(a + b + k + 1)),
        steps: [`(${lin(a, b)})(x + 1) = ${quad(a, a + b, b)}.`, `Coefficient of x = ${signed(a + b)}.`],
      };
    },
    (rng) => {
      const c = nonZero(rng, -9, 9);
      const b = nonZero(rng, -9, 9);
      return {
        prompt: `In ${b < 0 ? "−" : ""}${Math.abs(b) === 1 ? "" : Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)} − 3x², what is the coefficient of x²?`,
        options: options("−3", ["3", signed(b), signed(c)], (k) => signed(-3 - k)),
        steps: ["Rearranged: −3x² " + `${term(b, "x")}${term(c)}.`, "The coefficient of x² is −3 (keep the sign)."],
      };
    },
  ],
  "8|Factorising quadratic expressions": [
    (rng) => {
      const p = nonZero(rng, -8, 8);
      let q = nonZero(rng, -8, 8);
      if (q === -p) q = p;
      const f = (n: number) => `(x ${n < 0 ? "−" : "+"} ${Math.abs(n)})`;
      return {
        prompt: `Factorise ${quad(1, p + q, p * q)}.`,
        options: options(`${f(p)}${f(q)}`, [`${f(-p)}${f(-q)}`, `${f(p)}${f(-q)}`, `${f(p * q)}(x + 1)`], (k) => `${f(p + k)}${f(q)}`),
        steps: [`Find two numbers that multiply to ${signed(p * q)} and add to ${signed(p + q)}: ${signed(p)} and ${signed(q)}.`, `${f(p)}${f(q)}.`],
      };
    },
    (rng) => {
      const p = rng.int(1, 5);
      const q = rng.int(1, 5);
      const f = (n: number) => `(${n === 1 ? "" : n}x + 1)`;
      return {
        prompt: `Factorise ${quad(p * q, p + q, 1)}.`,
        options: options(p === q ? `${f(p)}²` : `${f(p)}${f(q)}`, [`(${p * q}x + 1)(x + 1)`, `(x + ${p})(x + ${q})`, `${f(p + q)}(x + 1)`], (k) => `(${p + k}x + 1)(${q}x + 1)`),
        steps: [`Look for ${p * q}x² = (${p}x)(${q}x) and middle term ${p}x + ${q}x = ${p + q}x.`, `${p === q ? `${f(p)}²` : `${f(p)}${f(q)}`}.`],
      };
    },
  ],
  "8|Perfect squares": [
    (rng) => {
      const a = rng.int(1, 9);
      return {
        prompt: `What number must be added to x² + ${2 * a}x to make it a perfect square?`,
        options: options(String(a * a), [String(2 * a), String(a), String(4 * a * a)], (k) => String(a * a + k)),
        steps: [`Half of ${2 * a} is ${a}; ${a}² = ${a * a}.`, `x² + ${2 * a}x + ${a * a} = (x + ${a})².`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(1, 7);
      return {
        prompt: `Factorise ${quad(a * a, -2 * a * b, b * b)}.`,
        options: options(`(${a}x − ${b})²`, [`(${a}x + ${b})²`, `(${a}x − ${b})(${a}x + ${b})`, `(${a * a}x − ${b})²`], (k) => `(${a}x − ${b + k})²`),
        steps: [`${a * a}x² = (${a}x)², ${b * b} = ${b}², and 2 × ${a}x × ${b} = ${2 * a * b}x.`, `The middle sign is −, so (${a}x − ${b})².`],
      };
    },
  ],
  "8|Difference of two squares": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      return {
        prompt: `Factorise ${a * a}x² − ${b * b}y².`,
        options: options(`(${a}x − ${b}y)(${a}x + ${b}y)`, [`(${a}x − ${b}y)²`, `(${a * a}x − ${b}y)(x + ${b}y)`, `(${a}x + ${b}y)²`], (k) => `(${a + k}x − ${b}y)(${a + k}x + ${b}y)`),
        steps: [`${a * a}x² = (${a}x)² and ${b * b}y² = (${b}y)².`, `p² − q² = (p − q)(p + q).`],
      };
    },
  ],
};

// ---------- Chapter 9: Algebraic fractions ----------

const ch9: ExtraMakers = {
  "9|Fractions with monomial denominators": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(2, 5) + (rng.int(0, 1) ? 0 : 1);
      const B = b === a ? a + 1 : b;
      return {
        prompt: `Simplify x/${a} + x/${B}.`,
        options: options(`${a + B}x/${a * B}`, [`2x/${a + B}`, `x/${a * B}`, `2x/${a * B}`], (k) => `${a + B + k}x/${a * B}`),
        steps: [`LCM of ${a} and ${B} is ${a * B}.`, `${B}x/${a * B} + ${a}x/${a * B} = ${a + B}x/${a * B}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const d = a === 2 ? 3 : 2;
      const b = d * rng.int(0, a - 1) + 1;
      const top = a * d - b;
      return {
        prompt: `Simplify ${a}/x − ${b}/(${d}x).`,
        options: options(`${top}/(${d}x)`, [`${a - b}/x`, `${a - b}/(${d}x)`, `${a * d + b}/(${d}x)`], (k) => `${top + k}/(${d}x)`),
        steps: [`Common denominator ${d}x: ${a * d}/(${d}x) − ${b}/(${d}x).`, `= ${top}/(${d}x).`],
      };
    },
  ],
  "9|Fractions with binomial denominators": [
    (rng) => {
      const a = rng.int(1, 6);
      const b = rng.int(1, 6) + (a === 0 ? 1 : 0);
      const B = b === a ? a + 1 : b;
      return {
        prompt: `Simplify 1/(x + ${a}) + 1/(x + ${B}).`,
        options: options(`(2x + ${a + B})/((x + ${a})(x + ${B}))`, [`2/(2x + ${a + B})`, `(2x + ${a + B})/(x + ${a * B})`, `2/((x + ${a})(x + ${B}))`], (k) => `(2x + ${a + B + k})/((x + ${a})(x + ${B}))`),
        steps: [`Common denominator (x + ${a})(x + ${B}).`, `Top: (x + ${B}) + (x + ${a}) = 2x + ${a + B}.`],
      };
    },
  ],
  "9|Word problems involving fractions": [
    (rng) => {
      const x = rng.int(2, 8) * 12;
      return {
        prompt: `When ${frac(1, 3)} of a number is added to ${frac(1, 4)} of it, the result is ${(7 * x) / 12}. Find the number.`,
        options: options(String(x), [String((7 * x) / 12), String(x / 12), String(x + 12)], (k) => String(x + 12 * k)),
        steps: [`x/3 + x/4 = 7x/12.`, `7x/12 = ${(7 * x) / 12}, so x = ${x}.`],
      };
    },
    (rng) => {
      const t1 = rng.pick([2, 3, 4, 6]);
      const t2 = rng.pick([3, 4, 6, 12].filter((t) => t !== t1));
      const together = (t1 * t2) / (t1 + t2);
      return {
        prompt: `One tap fills a tank in ${t1} hours and another in ${t2} hours. How long do both take together?`,
        options: options(`${num(together, 2)} hours`, [`${num((t1 + t2) / 2, 2)} hours`, `${t1 + t2} hours`, `${num(Math.abs(t2 - t1), 2)} hours`], (k) => `${num(together + k / 2, 2)} hours`),
        steps: [`In 1 hour: 1/${t1} + 1/${t2} = ${frac(t1 + t2, t1 * t2)} of the tank.`, `Time = ${frac(t1 * t2, t1 + t2)} = ${num(together, 2)} hours.`],
      };
    },
  ],
};

// ---------- Chapter 10: Simultaneous linear equations ----------

const pair = (rng: Rng) => {
  const x = nonZero(rng, -5, 6);
  const y = nonZero(rng, -5, 6);
  return { x, y };
};

const ch10: ExtraMakers = {
  "10|Graphical method": [
    (rng) => {
      const { x, y } = pair(rng);
      const s = x + y;
      const d = x - y;
      return {
        prompt: `The graphs of x + y = ${s} and x − y = ${d} are drawn. Where do the lines meet?`,
        options: options(`(${signed(x)}, ${signed(y)})`, [`(${signed(y)}, ${signed(x)})`, `(${signed(s)}, ${signed(d)})`, `(${signed(-x)}, ${signed(-y)})`], (k) => `(${signed(x + k)}, ${signed(y)})`),
        steps: ["The meeting point satisfies both equations.", `x = ${signed(x)}, y = ${signed(y)}: ${signed(x)} + ${signed(y)} = ${s}, ${signed(x)} − ${signed(y)} = ${d}.`],
      };
    },
    fact([
      { q: "If the graphs of two linear equations are parallel lines, the equations have:", a: "no solution", w: ["one solution", "two solutions", "every number as a solution"] },
      { q: "In the graphical method, the solution of two simultaneous equations is:", a: "the point where the two lines cross", w: ["where a line meets the y-axis", "the gradient of a line", "where a line meets the x-axis"] },
      { q: "Before drawing each line, you first make:", a: "a table of values for each equation", w: ["a pie chart", "a frequency table", "a scale of 1 : 1000"] },
    ]),
  ],
  "10|Substitution method": [
    (rng) => {
      const { x, y } = pair(rng);
      const a = rng.int(2, 4);
      const c = a * x + y;
      const m = rng.int(1, 3);
      const k = x + m * y;
      return {
        prompt: `Solve by substitution: y = ${c} − ${a}x and x + ${m === 1 ? "" : m}y = ${k}.`,
        options: options(`x = ${signed(x)}, y = ${signed(y)}`, [`x = ${signed(y)}, y = ${signed(x)}`, `x = ${signed(-x)}, y = ${signed(y)}`, `x = ${signed(x)}, y = ${signed(c)}`], (j) => `x = ${signed(x + j)}, y = ${signed(y - j)}`),
        steps: [`Put y = ${c} − ${a}x into the second: x + ${m}(${c} − ${a}x) = ${k}.`, `${1 - m * a}x = ${k - m * c}, so x = ${signed(x)}.`, `y = ${c} − ${a} × ${signed(x)} = ${signed(y)}.`],
      };
    },
    (rng) => {
      const { y } = pair(rng);
      const a = rng.int(2, 5);
      return {
        prompt: `Solve: x = ${a}y and x + y = ${(a + 1) * y}.`.replace("x = 1y", "x = y"),
        options: options(`x = ${signed(a * y)}, y = ${signed(y)}`, [`x = ${signed(y)}, y = ${signed(a * y)}`, `x = ${signed((a + 1) * y)}, y = ${signed(y)}`, `x = ${signed(a * y)}, y = ${signed(-y)}`], (j) => `x = ${signed(a * y + j)}, y = ${signed(y)}`),
        steps: [`Substitute x = ${a}y: ${a}y + y = ${(a + 1) * y}.`, `${a + 1}y = ${(a + 1) * y}, so y = ${signed(y)} and x = ${signed(a * y)}.`],
      };
    },
  ],
  "10|Elimination method": [
    (rng) => {
      const { x, y } = pair(rng);
      const a = rng.int(2, 5);
      const b = rng.int(1, 4);
      return {
        prompt: `Solve by elimination: ${a}x + ${b === 1 ? "" : b}y = ${a * x + b * y} and ${a}x − ${b === 1 ? "" : b}y = ${a * x - b * y}.`,
        options: options(`x = ${signed(x)}, y = ${signed(y)}`, [`x = ${signed(y)}, y = ${signed(x)}`, `x = ${signed(x)}, y = ${signed(-y)}`, `x = ${signed(-x)}, y = ${signed(y)}`], (j) => `x = ${signed(x + j)}, y = ${signed(y)}`),
        steps: [`Add the equations: ${2 * a}x = ${2 * a * x}, so x = ${signed(x)}.`, `Subtract: ${2 * b}y = ${2 * b * y}, so y = ${signed(y)}.`],
      };
    },
    (rng) => {
      const { x, y } = pair(rng);
      const a = rng.int(2, 4);
      return {
        prompt: `Solve: x + y = ${x + y} and ${a}x + y = ${a * x + y}.`,
        options: options(`x = ${signed(x)}, y = ${signed(y)}`, [`x = ${signed(y)}, y = ${signed(x)}`, `x = ${signed(x)}, y = ${signed(x + y)}`, `x = ${signed(-x)}, y = ${signed(-y)}`], (j) => `x = ${signed(x - j)}, y = ${signed(y + j)}`),
        steps: [`Subtract the first from the second: ${a - 1}x = ${(a - 1) * x}, so x = ${signed(x)}.`, `y = ${x + y} − ${signed(x)} = ${signed(y)}.`],
      };
    },
  ],
  "10|Word problems on simultaneous equations": [
    (rng) => {
      const p = rng.int(2, 6) * 50;
      const q = rng.int(2, 6) * 50 + 25;
      const a = rng.int(2, 5);
      const b = rng.int(1, 4);
      return {
        prompt: `${a} pens and ${b} pencil${b === 1 ? "" : "s"} cost ₦${commas(a * p + b * q)}. 1 pen and ${b} pencil${b === 1 ? "" : "s"} cost ₦${commas(p + b * q)}. Find the cost of one pen.`,
        options: options(naira(p), [naira(q), naira(a * p), naira(p + q)], (k) => naira(p + 25 * k)),
        steps: [`Subtract: ${a - 1} pens = ${commas(a * p + b * q)} − ${commas(p + b * q)} = ${naira((a - 1) * p)}.`, `1 pen = ${naira(p)}.`],
      };
    },
    (rng) => {
      const c = rng.int(10, 30);
      const h = rng.int(5, 25);
      return {
        prompt: `A farm has cows and hens: ${c + h} heads and ${4 * c + 2 * h} legs. How many cows are there?`,
        options: options(String(c), [String(h), String(c + h), String((4 * c + 2 * h) / 4)], (k) => String(c + k)),
        steps: [`c + h = ${c + h} and 4c + 2h = ${4 * c + 2 * h}.`, `Double the first: 2c + 2h = ${2 * (c + h)}. Subtract: 2c = ${2 * c}, so c = ${c}.`],
      };
    },
  ],
};

// ---------- Chapter 11: Formulae ----------

const ch11: ExtraMakers = {
  "11|Formulae and substitution": [
    (rng) => {
      const u = rng.int(0, 20);
      const a = rng.int(2, 10);
      const t = rng.int(2, 9);
      return {
        prompt: `Given v = u + at, find v when u = ${u}, a = ${a} and t = ${t}.`,
        options: options(String(u + a * t), [String((u + a) * t), String(u * a + t), String(a * t)], (k) => String(u + a * t + k)),
        steps: [`v = ${u} + ${a} × ${t}.`, `= ${u} + ${a * t} = ${u + a * t}.`],
      };
    },
  ],
  "11|Change of subject of formulae": [
    fact([
      { q: "Make r the subject of A = πr².", a: "r = √(A/π)", w: ["r = A/π", "r = √A/π²", "r = A − π"] },
      { q: "Make t the subject of v = u + at.", a: "t = (v − u)/a", w: ["t = v − u − a", "t = (v + u)/a", "t = a/(v − u)"] },
      { q: "Make h the subject of V = lbh.", a: "h = V/(lb)", w: ["h = V − lb", "h = lb/V", "h = Vlb"] },
      { q: "Make C the subject of F = 9C/5 + 32.", a: "C = 5(F − 32)/9", w: ["C = 9(F − 32)/5", "C = 5F/9 − 32", "C = (F + 32)/9"] },
    ]),
  ],
};

export const JSS3_EXTRA_NUMBER: ExtraMakers = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6, ...ch7, ...ch8, ...ch9, ...ch10, ...ch11 };
