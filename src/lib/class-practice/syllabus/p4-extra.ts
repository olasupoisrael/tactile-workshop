// src/lib/class-practice/syllabus/p4-extra.ts
// More kinds of question for Primary 4 (NERDC scheme, 23 chapters), so every
// unit has at least three. SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { frac, gcd } from "./helpers";
import { facts, mk, roman, words } from "./jss1";
import { PEOPLE, c, naira, row } from "./primary-kit";

const who = (rng: Rng) => rng.pick(PEOPLE);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const ch1to4: ExtraMakers = {
  "1|Counting and reading numbers from 1,000 to 9,999": [
    (rng) => {
      const n = rng.int(1001, 9999);
      return mk(`Write ${c(n)} in words.`, words(n), [words(n + 100), words(n + 10), words(n - 1000 > 999 ? n - 1000 : n + 1000)], [`Thousands first, then hundreds, tens and units.`, `${c(n)} = ${words(n)}.`], (k) => words(n + k + 1));
    },
    (rng) => {
      const n = rng.int(1000, 9989);
      return mk(`What number comes just after ${c(n)}?`, c(n + 1), [c(n - 1), c(n + 10), c(n + 100)], [`Add 1: ${c(n)} + 1 = ${c(n + 1)}.`], (k) => c(n + k + 2));
    },
  ],
  "1|Place value of numbers up to 9,999": [
    (rng) => {
      const d = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
      const n = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3];
      return mk(`What is the value of the digit ${d[1]} in the hundreds place of ${c(n)}?`, c(d[1] * 100), [String(d[1]), c(d[1] * 10), c(d[1] * 1000)], [`The hundreds place is worth 100.`, `${d[1]} × 100 = ${c(d[1] * 100)}.`], (k) => c(d[1] * 100 + k + 1));
    },
    (rng) => {
      const [t, h, u] = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9)];
      const n = t * 1000 + h * 100 + u;
      return mk(`Which number is ${t} thousands, ${h} hundreds, 0 tens and ${u} units?`, c(n), [c(t * 1000 + h * 100 + u * 10), String(t) + h + u, c(t * 100 + h * 10 + u)], [`${t} × 1,000 + ${h} × 100 + 0 × 10 + ${u}.`, `= ${c(n)}.`], (k) => c(n + 10 * (k + 1)));
    },
  ],
  "1|Writing numbers up to one million": [
    (rng) => {
      const n = rng.int(100, 999) * 1000 + rng.int(1, 999);
      return mk(`Write ${c(n)} in words.`, words(n), [words(n + 1000), words(n + 100), words(Math.floor(n / 1000) * 1000)], [`Read the thousands part first: ${words(Math.floor(n / 1000))} thousand.`, `Then the rest: ${words(n % 1000)}.`], (k) => words(n + k + 1));
    },
    facts([
      { q: "How do we write one million in figures?", a: "1,000,000", w: ["100,000", "10,000,000", "1,000"], why: "One million is a thousand thousands: 1 followed by six zeros." },
      { q: "How many thousands make one million?", a: "1,000", w: ["100", "10,000", "10"] },
      { q: "Write \"five hundred thousand\" in figures.", a: "500,000", w: ["50,000", "5,000,000", "500,000,000"] },
    ]),
  ],
  "1|Place value of numbers up to one million": [
    (rng) => {
      const d = rng.int(2, 9);
      const n = d * 100000 + rng.int(10000, 99999);
      return mk(`What is the value of the first digit in ${c(n)}?`, c(d * 100000), [c(d * 10000), String(d), c(d * 1000000)], [`The first digit is in the hundred-thousands place.`, `${d} × 100,000 = ${c(d * 100000)}.`], (k) => c(d * 100000 + k + 1));
    },
    (rng) => {
      const n = rng.int(100000, 999999);
      const s = String(n);
      return mk(`Which digit is in the ten-thousands place in ${c(n)}?`, s[1], [s[0], s[2], s[3] === s[1] ? String((+s[1] + 1) % 10) : s[3]].map((x, i, a) => (i > 0 && a.indexOf(x) !== i ? String((+x + 5) % 10) : x)), [`Places from the left: hundred-thousands, ten-thousands, thousands, ...`, `The second digit is ${s[1]}.`], (k) => String((+s[1] + k + 2) % 10));
    },
  ],
  "2|Counting in 5s and 7s": [
    (rng) => {
      const by = rng.pick([5, 7]);
      const k = rng.int(4, 9);
      return mk(`Count in ${by}s from 0. What is the ${k}th number?`, String(by * k), [String(by * (k - 1)), String(by * (k + 1)), String(by + k)], [`The ${k}th number is ${k} × ${by}.`, `= ${by * k}.`], (j) => String(by * k + j + 1));
    },
    (rng) => {
      const n = 7 * rng.int(20, 140);
      return mk(`Is ${c(n)} in the count of 7s from 0?`, "Yes", ["No", "Only if it ends in 7", "Only if it is even"], [`${c(n)} ÷ 7 = ${c(n / 7)} with no remainder.`, `So it is in the count of 7s.`], () => "Not sure");
    },
  ],
  "2|Counting in 60s": [
    (rng) => {
      const h = rng.int(2, 9);
      return mk(`How many minutes are in ${h} hours?`, String(60 * h), [String(100 * h), String(60 + h), String(60 * (h - 1))], [`1 hour = 60 minutes.`, `${h} × 60 = ${60 * h} minutes.`], (k) => String(60 * h + k + 1));
    },
    (rng) => {
      const m = 60 * rng.int(2, 8);
      return mk(`How many hours are ${m} minutes?`, String(m / 60), [String(m / 10), String(m / 100), String(m / 60 + 1)], [`Count in 60s: ${m} ÷ 60 = ${m / 60}.`], (k) => String(m / 60 + k + 2));
    },
  ],
  "2|Counting in 100s and 1,000s up to 10,000": [
    (rng) => {
      const n = rng.int(1, 8) * 1000 + rng.int(0, 9) * 100;
      return mk(`What is 1,000 more than ${c(n)}?`, c(n + 1000), [c(n + 100), c(n + 10000), c(n - 1000)], [`Add 1 to the thousands digit.`, `${c(n)} + 1,000 = ${c(n + 1000)}.`], (k) => c(n + 1000 + 100 * (k + 1)));
    },
    (rng) => {
      const start = rng.int(1, 5) * 1000;
      return mk(`Count in 1,000s: ${c(start)}, ${c(start + 1000)}, ${c(start + 2000)}, □`, c(start + 3000), [c(start + 2100), c(start + 4000), c(start + 3100)], [`Add 1,000 each time.`, `${c(start + 2000)} + 1,000 = ${c(start + 3000)}.`], (k) => c(start + 3000 + 100 * (k + 2)));
    },
  ],
  "3|Ordering numbers up to 1,000,000": [
    (rng) => {
      const base = rng.int(100, 900) * 1000;
      const ns = rng.shuffle([base + rng.int(1, 300), base + rng.int(301, 600), base + rng.int(601, 999)]);
      const up = [...ns].sort((a, b) => a - b).map(c);
      return mk(`Arrange in ascending order: ${ns.map(c).join(", ")}.`, up.join(", "), [[up[2], up[1], up[0]].join(", "), [up[1], up[0], up[2]].join(", "), [up[0], up[2], up[1]].join(", ")], [`The thousands are the same, so compare the last three digits.`, `${up.join(" < ")}.`], () => [up[2], up[0], up[1]].join(", "));
    },
    (rng) => {
      const a = rng.int(10000, 99999);
      const b = rng.int(100000, 999999);
      const d = rng.int(1000, 9999);
      const e = rng.int(100000, 999999);
      const ns = [a, b, d, e];
      const small = Math.min(...ns);
      return mk(`Which is the smallest: ${ns.map(c).join(", ")}?`, c(small), ns.filter((x) => x !== small).map(c), [`The number with the fewest digits is smallest.`, `${c(small)}.`], (k) => c(small + k + 1));
    },
  ],
  "3|Using <, > and =": [
    (rng) => {
      const a = rng.int(10000, 99999);
      const b = a + rng.pick([-1, 1]) * rng.int(1, 9) * 1000;
      const sign = a > b ? ">" : "<";
      return mk(`Which sign makes this true? ${c(a)} □ ${c(b)}`, sign, [sign === ">" ? "<" : ">", "=", "×"], [`Compare from the left. The thousands digits differ.`, `${c(a)} ${sign} ${c(b)}.`], () => "+");
    },
    facts([
      { q: "What does the sign > mean?", a: "is greater than", w: ["is less than", "is equal to", "is not equal to"] },
      { q: "Which is true?", a: "40,000 > 39,999", w: ["40,000 < 39,999", "40,000 = 39,999", "39,999 > 40,000"] },
      { q: "What does the sign < mean?", a: "is less than", w: ["is greater than", "is equal to", "plus"] },
    ]),
  ],
  "4|Counting Roman numerals up to M (1,000)": [
    (rng) => {
      const n = rng.int(11, 99);
      return mk(`Write ${n} in Roman numerals.`, roman(n), [roman(n + 1), roman(n + 10), roman(n - 1)], [`Split it: ${Math.floor(n / 10) * 10} + ${n % 10}.`, `${n} = ${roman(n)}.`], (k) => roman(n + k + 2));
    },
    facts([
      { q: "What is the value of D?", a: "500", w: ["50", "100", "1,000"], why: "I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1,000." },
      { q: "What is the value of L?", a: "50", w: ["5", "500", "100"] },
      { q: "What is the value of C?", a: "100", w: ["10", "50", "1,000"] },
      { q: "Which Roman numeral stands for 1,000?", a: "M", w: ["D", "C", "K"] },
    ]),
  ],
  "4|Reading clock faces with Roman numerals": [
    (rng) => {
      const h = rng.int(1, 12);
      return mk(`On a Roman numeral clock, the short hand points to ${roman(h)} and the long hand to VI. What time is it?`, `half past ${h}`, [`${h} o'clock`, `6 o'clock`, `quarter past ${h}`], [`Long hand on VI = 30 minutes.`, `Short hand on ${roman(h)} = ${h}.`], () => `half past ${(h % 12) + 1}`);
    },
    (rng) => {
      const h = rng.int(1, 12);
      return mk(`Which Roman numeral is at the ${h} o'clock position on a clock?`, roman(h), [roman(h === 12 ? 11 : h + 1), roman(h === 1 ? 2 : h - 1), String(h)], [`${h} = ${roman(h)}.`], (k) => roman(((h + k + 2) % 12) + 1));
    },
  ],
  "4|Changing Arabic numbers to Roman numerals and back": [
    (rng) => {
      const n = rng.int(14, 99);
      return mk(`What number is ${roman(n)}?`, String(n), [String(n + 1), String(n + 10), String(n - 1)], [`Read from the left, adding values; a smaller one before a bigger one is taken away.`, `${roman(n)} = ${n}.`], (k) => String(n + k + 2));
    },
    (rng) => {
      const n = rng.int(101, 999);
      return mk(`Write ${n} in Roman numerals.`, roman(n), [roman(n + 100), roman(n + 10), roman(n + 1)], [`Hundreds, then tens, then units.`, `${n} = ${roman(n)}.`], (k) => roman(n + k + 2));
    },
  ],
};

const ch5to9: ExtraMakers = {
  "5|Addition of whole numbers": [
    (rng) => {
      const a = rng.int(1200, 4800);
      const b = rng.int(1200, 4800);
      return mk(`A school library had ${c(a)} books. It got ${c(b)} more. How many books does it have now?`, c(a + b), [c(Math.abs(a - b)), c(a + b + 1000), c(a + b - 10)], [`${c(a)} + ${c(b)} = ${c(a + b)}.`], (k) => c(a + b + k + 1));
    },
  ],
  "5|Subtraction of whole numbers": [
    (rng) => {
      const a = rng.int(5000, 9999);
      const b = rng.int(1000, a - 500);
      return mk(`A town had ${c(a)} people. ${c(b)} moved away. How many are left?`, c(a - b), [c(a + b), c(a - b + 1000), c(a - b - 10)], [`${c(a)} − ${c(b)} = ${c(a - b)}.`], (k) => c(a - b + k + 1));
    },
  ],
  "7|Dividing whole numbers": [
    (rng) => {
      const d = rng.int(3, 9);
      const q = rng.int(21, 120);
      return mk(`${c(d * q)} chairs are put into ${d} equal rows. How many chairs are in each row?`, String(q), [String(q + 1), String(d * q - d), String(q * 10)], [`${c(d * q)} ÷ ${d} = ${q}.`], (k) => String(q + k + 2));
    },
  ],
  "8|Multiples of numbers": [
    (rng) => {
      const n = rng.int(3, 9);
      const k = rng.int(4, 9);
      return mk(`Which of these is a multiple of ${n}?`, String(n * k), [String(n * k + 1), String(n * k - 1), String(n * k + 2 === n * (k + 1) ? n * k + 3 : n * k + 2)], [`A multiple of ${n} is in the ${n} times table.`, `${n} × ${k} = ${n * k}.`], (j) => String(n * k + j + 3));
    },
    (rng) => {
      const n = rng.int(4, 9);
      return mk(`What is the 10th multiple of ${n}?`, String(10 * n), [String(9 * n), String(11 * n), String(n + 10)], [`10th multiple = ${n} × 10 = ${10 * n}.`], (k) => String(10 * n + k + 1));
    },
  ],
  "8|Lowest common multiple": [
    (rng) => {
      const [a, b] = rng.pick([[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [9, 12], [10, 15]] as const);
      const l = lcm(a, b);
      return mk(`One bell rings every ${a} minutes and another every ${b} minutes. They ring together now. After how many minutes will they next ring together?`, `${l} minutes`, [`${a * b === l ? l + a : a * b} minutes`, `${a + b} minutes`, `${gcd(a, b)} minutes`], [`We need the L.C.M. of ${a} and ${b}.`, `Multiples of ${b}: ${b}, ${2 * b}, ${3 * b}, ... the first one ${a} divides is ${l}.`], (k) => `${l + k + 1} minutes`);
    },
  ],
  "9|Highest common factor": [
    (rng) => {
      const h = rng.int(2, 6);
      const [x, y] = rng.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const);
      return mk(`${h * x} oranges and ${h * y} mangoes are shared so that each child gets the same number of oranges and the same number of mangoes. What is the largest number of children?`, String(h), [String(h * x * y), String(x + y), String(h + 1)], [`We need the H.C.F. of ${h * x} and ${h * y}.`, `The biggest number that divides both is ${h}.`], (k) => String(h + k + 2));
    },
  ],
};

const ch10to13: ExtraMakers = {
  "10|Proper, improper and mixed fractions": [
    (rng) => {
      const d = rng.int(3, 8);
      const w = rng.int(1, 4);
      const n = rng.int(1, d - 1);
      return mk(`Change ${w} ${n}/${d} to an improper fraction.`, `${w * d + n}/${d}`, [`${w + n}/${d}`, `${w * n + d}/${d}`, `${w * d}/${n}`], [`${w} × ${d} = ${w * d}.`, `${w * d} + ${n} = ${w * d + n}, so ${w * d + n}/${d}.`], (k) => `${w * d + n + k + 1}/${d}`);
    },
    (rng) => {
      const d = rng.int(3, 8);
      const n = d * rng.int(1, 3) + rng.int(1, d - 1);
      return mk(`Change ${n}/${d} to a mixed fraction.`, `${Math.floor(n / d)} ${n % d}/${d}`, [`${n % d} ${Math.floor(n / d)}/${d}`, `${Math.floor(n / d) + 1} ${n % d}/${d}`, `${Math.floor(n / d)} ${d}/${n % d === d ? 1 : n}`], [`${n} ÷ ${d} = ${Math.floor(n / d)} remainder ${n % d}.`, `= ${Math.floor(n / d)} ${n % d}/${d}.`], (k) => `${Math.floor(n / d)} ${n % d}/${d + k + 1}`);
    },
  ],
  "10|Equivalent fractions": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = a + rng.int(1, 5);
      const m = rng.int(2, 6);
      return mk(`Which fraction is NOT equal to ${a}/${b}?`, `${a * m}/${b * m + 1}`, [`${a * m}/${b * m}`, `${a * (m + 1)}/${b * (m + 1)}`, `${a * 10}/${b * 10}`], [`Equal fractions come from multiplying top and bottom by the same number.`, `${a * m}/${b * m + 1} does not.`], (k) => `${a * m + k + 1}/${b * m + 2}`);
    },
    (rng) => {
      const a = rng.int(1, 4);
      const b = a + rng.int(1, 5);
      const m = rng.int(2, 5);
      return mk(`${a * m}/${b * m} = □/${b}. What is □?`, String(a), [String(a * m), String(a + 1), String(b - a)].map((x, i, arr) => (i > 0 && arr.indexOf(x) !== i ? String(+x + 7) : x)), [`${b * m} ÷ ${m} = ${b}, so divide the top by ${m} too.`, `${a * m} ÷ ${m} = ${a}.`], (k) => String(a + k + 9));
    },
  ],
  "10|Reducing to lowest terms": [
    (rng) => {
      const a = rng.int(1, 5);
      let b = a + rng.int(1, 6);
      while (gcd(a, b) !== 1) b++;
      const m = rng.int(3, 9);
      return mk(`Reduce ${a * m}/${b * m} to its lowest terms.`, frac(a, b), [`${a * m}/${b}`, `${a}/${b * m}`, frac(a + 1, b + 1) === frac(a, b) ? `${a + 2}/${b}` : frac(a + 1, b + 1)], [`The H.C.F. of ${a * m} and ${b * m} is ${m}.`, `${a * m} ÷ ${m} = ${a}; ${b * m} ÷ ${m} = ${b}.`], (k) => `${a + k + 3}/${b + 2 * k + 7}`);
    },
    facts([
      { q: "Which fraction is already in its lowest terms?", a: "5/7", w: ["4/8", "6/9", "10/15"], why: "5 and 7 have no common factor except 1." },
      { q: "To reduce a fraction to its lowest terms we divide top and bottom by their:", a: "H.C.F.", w: ["L.C.M.", "sum", "difference"] },
      { q: "Reduce 15/25 to its lowest terms.", a: "3/5", w: ["5/15", "1/5", "3/25"] },
    ]),
  ],
  "10|Adding and subtracting like fractions": [
    (rng) => {
      const d = rng.int(5, 12);
      const a = rng.int(3, d - 1);
      const b = rng.int(1, a - 1);
      const top = a - b;
      return mk(`Work out: ${a}/${d} − ${b}/${d}`, frac(top, d), [`${top}/${2 * d}`, `${a + b}/${d}`, `${top + 1}/${d}`], [`Same denominator: subtract the numerators.`, `${a} − ${b} = ${top}, so ${top}/${d}${frac(top, d) !== `${top}/${d}` ? ` = ${frac(top, d)}` : ""}.`], (k) => `${top}/${d + k + 1}`);
    },
    (rng) => {
      const d = rng.pick([6, 8, 10, 12]);
      const a = rng.int(1, d / 2);
      const b = rng.int(1, d / 2 - 1);
      const p = who(rng);
      return mk(`${p} painted ${a}/${d} of a wall in the morning and ${b}/${d} in the afternoon. What fraction is painted?`, frac(a + b, d), [`${a + b}/${2 * d}`, frac(Math.abs(a - b) || d - 1, d), `${a * b}/${d}`].map((x, i, arr) => (arr.indexOf(x) !== i || x === frac(a + b, d) ? `${a + b + 1}/${d + 1}` : x)), [`${a}/${d} + ${b}/${d} = ${a + b}/${d}.`, frac(a + b, d) !== `${a + b}/${d}` ? `= ${frac(a + b, d)} in lowest terms.` : `That is already in lowest terms.`], (k) => `${a + b}/${d + k + 2}`);
    },
  ],
  "10|Adding and subtracting unlike fractions": [
    (rng) => {
      const [x, y] = rng.pick([[2, 4], [3, 6], [2, 6], [4, 8], [5, 10], [3, 9]] as const);
      const m = y / x;
      return mk(`Work out: 1/${x} + 1/${y}`, frac(m + 1, y), [`2/${x + y}`, `1/${x + y}`, `2/${y}`], [`Change 1/${x} to ${m}/${y}.`, `${m}/${y} + 1/${y} = ${m + 1}/${y}${frac(m + 1, y) !== `${m + 1}/${y}` ? ` = ${frac(m + 1, y)}` : ""}.`], (k) => `${m + 1}/${y + k + 1}`);
    },
    (rng) => {
      const [x, y] = rng.pick([[2, 4], [2, 8], [3, 6], [4, 8], [2, 10], [5, 10]] as const);
      const m = y / x;
      return mk(`Work out: 1/${x} − 1/${y}`, frac(m - 1, y), [`1/${y - x}`, `${m}/${y}`, `1/${x * y}`], [`Change 1/${x} to ${m}/${y}.`, `${m}/${y} − 1/${y} = ${m - 1}/${y}${frac(m - 1, y) !== `${m - 1}/${y}` ? ` = ${frac(m - 1, y)}` : ""}.`], (k) => `${m + k}/${y + 1}`);
    },
  ],
  "11|Fractions with 10, 100 and 1,000 as denominator": [
    (rng) => {
      const n = rng.int(11, 99);
      return mk(`Write ${n}/100 as a decimal.`, `0.${n}`, [`${n}.0`, `0.0${n}`, `${(n / 10).toFixed(1)}`], [`Hundredths: two places after the point.`, `${n}/100 = 0.${n}.`], (k) => `0.${n + k + 1}`);
    },
    (rng) => {
      const n = rng.int(1, 9);
      return mk(`Write 0.${n} as a fraction.`, `${n}/10`, [`${n}/100`, `${n}/1000`, `1/${n}`].map((x) => (x === `${n}/10` ? "10/1" : x)), [`One place after the point = tenths.`, `0.${n} = ${n}/10.`], (k) => `${n}/${10 + k + 1}`);
    },
  ],
  "11|Adding and subtracting decimals": [
    (rng) => {
      const a = rng.int(120, 900) / 100;
      const b = rng.int(110, 500) / 100;
      const s = Math.round((a + b) * 100) / 100;
      return mk(`${who(rng)} walked ${a.toFixed(2)} km to school and ${b.toFixed(2)} km to the market. How far is that in all?`, `${s.toFixed(2)} km`, [`${(s + 1).toFixed(2)} km`, `${(s + 0.1).toFixed(2)} km`, `${Math.abs(a - b).toFixed(2)} km`], [`Line up the decimal points.`, `${a.toFixed(2)} + ${b.toFixed(2)} = ${s.toFixed(2)}.`], (k) => `${(s + 0.01 * (k + 2)).toFixed(2)} km`);
    },
  ],
  "11|Multiplying decimals": [
    (rng) => {
      const a = rng.int(11, 99) / 10;
      const n = rng.pick([10, 100]);
      const p = Math.round(a * n * 100) / 100;
      return mk(`Work out: ${a.toFixed(1)} × ${n}`, String(p), [String(Math.round(a * 1000) / 100 === p ? a * 1000 : Math.round(a * 1000) / 100), a.toFixed(1) + "0", String(Math.round(a * n * 10) / 1000)], [`× ${n} moves the point ${n === 10 ? "1 place" : "2 places"} to the right.`, `${a.toFixed(1)} × ${n} = ${p}.`], (k) => String(p + k + 1));
    },
    (rng) => {
      const a = rng.int(12, 48) / 10;
      const n = rng.int(3, 6);
      const p = Math.round(a * n * 10) / 10;
      return mk(`A ribbon is ${a.toFixed(1)} m long. How long are ${n} such ribbons?`, `${p} m`, [`${Math.round((a + n) * 10) / 10} m`, `${Math.round(p * 10)} m`, `${Math.round((p + 1) * 10) / 10} m`], [`${a.toFixed(1)} × ${n} = ${p} m.`], (k) => `${Math.round((p + 0.1 * (k + 2)) * 10) / 10} m`);
    },
  ],
  "11|Dividing decimals": [
    (rng) => {
      const q = rng.int(11, 99) / 10;
      const n = rng.int(2, 6);
      const a = Math.round(q * n * 10) / 10;
      return mk(`${a} litres of water is shared equally into ${n} buckets. How much is in each bucket?`, `${q} litres`, [`${Math.round((q + 1) * 10) / 10} litres`, `${Math.round(q * 100) / 1000} litres`, `${Math.round((q + 0.1) * 10) / 10} litres`], [`${a} ÷ ${n} = ${q}.`], (k) => `${Math.round((q + 0.1 * (k + 2)) * 10) / 10} litres`);
    },
    (rng) => {
      const a = rng.int(11, 99);
      return mk(`Work out: ${a} ÷ 10`, String(a / 10), [String(a * 10), String(a / 100), String(a / 10 + 1)], [`÷ 10 moves the point one place to the left.`, `${a} ÷ 10 = ${a / 10}.`], (k) => String(a / 10 + k + 2));
    },
  ],
  "12|Squares of whole numbers": [
    (rng) => {
      const n = rng.int(4, 12);
      return mk(`What is ${n} × ${n}?`, String(n * n), [String(2 * n), String(n * n + n), String(n * (n - 1))], [`${n} × ${n} = ${n}² = ${n * n}.`], (k) => String(n * n + k + 1));
    },
    (rng) => {
      const n = rng.int(3, 10);
      return mk(`A square garden has sides of ${n} m. How many 1 m by 1 m square tiles cover it?`, String(n * n), [String(4 * n), String(2 * n), String(n * n - n)], [`${n} rows of ${n} tiles.`, `${n}² = ${n * n}.`], (k) => String(n * n + k + 1));
    },
  ],
  "12|Square roots of whole numbers": [
    (rng) => {
      const n = rng.int(4, 12);
      return mk(`What is √${n * n}?`, String(n), [String((n * n) / 2), String(n + 1), String(n * n)], [`${n} × ${n} = ${n * n}.`, `So √${n * n} = ${n}.`], (k) => String(n + k + 2));
    },
    (rng) => {
      const n = rng.int(4, 11);
      return mk(`A square has an area of ${n * n} cm². How long is one side?`, `${n} cm`, [`${4 * n} cm`, `${n * n} cm`, `${n + 1} cm`].map((x, i, a) => (a.indexOf(x) !== i || x === `${n} cm` ? `${2 * n} cm` : x)), [`Side × side = ${n * n}.`, `√${n * n} = ${n} cm.`], (k) => `${n + k + 2} cm`);
    },
  ],
  "13|Rounding numbers": [
    (rng) => {
      const n = rng.int(1000, 9999);
      const r = Math.round(n / 100) * 100;
      return mk(`Round ${c(n)} to the nearest hundred.`, c(r), [c(Math.round(n / 10) * 10 === r ? r + 100 : Math.round(n / 10) * 10), c(Math.round(n / 1000) * 1000 === r ? r - 100 : Math.round(n / 1000) * 1000), c(r === Math.floor(n / 100) * 100 ? r + 100 : Math.floor(n / 100) * 100)].map((x, i, a) => (a.indexOf(x) !== i ? c(r + 200 * (i + 1)) : x)), [`Look at the tens digit: ${Math.floor(n / 10) % 10}.`, `${Math.floor(n / 10) % 10 >= 5 ? "5 or more: round up" : "Less than 5: round down"} → ${c(r)}.`], (k) => c(r + 300 + 100 * k));
    },
    (rng) => {
      const n = rng.int(10000, 99999);
      const r = Math.round(n / 1000) * 1000;
      return mk(`Round ${c(n)} to the nearest thousand.`, c(r), [c(r + 1000), c(r - 1000), c(Math.round(n / 100) * 100 === r ? r + 100 : Math.round(n / 100) * 100)], [`Look at the hundreds digit: ${Math.floor(n / 100) % 10}.`, `So ${c(n)} ≈ ${c(r)}.`], (k) => c(r + 2000 + 1000 * k));
    },
  ],
  "13|Estimating sums and differences": [
    (rng) => {
      const a = rng.int(21, 89);
      const b = rng.int(21, 89);
      const ra = Math.round(a / 10) * 10;
      const rb = Math.round(b / 10) * 10;
      return mk(`Estimate ${a} + ${b} by rounding each to the nearest ten.`, String(ra + rb), [String(a + b), String(ra + rb + 10), String(ra + rb - 10)].map((x, i, arr) => (arr.indexOf(x) !== i || x === String(ra + rb) ? String(ra + rb + 20) : x)), [`${a} ≈ ${ra}, ${b} ≈ ${rb}.`, `${ra} + ${rb} = ${ra + rb}.`], (k) => String(ra + rb + 30 + 10 * k));
    },
  ],
};

const ch14to17: ExtraMakers = {
  "14|Conversion of money (naira and kobo)": [
    (rng) => {
      const k = rng.int(2, 9) * 100 + rng.pick([0, 50]);
      const n = Math.floor(k / 100);
      const r = k % 100;
      return mk(`Change ${c(k)}k to naira and kobo.`, r ? `₦${n} ${r}k` : `₦${n}`, [r ? `₦${n * 10} ${r}k` : `₦${n * 10}`, `₦${k}`, r ? `₦${r} ${n}k` : `₦${n + 1}`], [`100k = ₦1.`, `${c(k)}k ÷ 100 = ${r ? `₦${n} and ${r}k` : `₦${n}`}.`], (j) => `₦${n + j + 2}`);
    },
    (rng) => {
      const n = rng.int(2, 20);
      const r = rng.pick([25, 50, 75]);
      return mk(`Change ₦${n} ${r}k to kobo.`, `${c(n * 100 + r)}k`, [`${n + r}k`, `${c(n * 10 + r)}k`, `${c(n * 100)}k`], [`₦${n} = ${c(n * 100)}k.`, `${c(n * 100)} + ${r} = ${c(n * 100 + r)}k.`], (k) => `${c(n * 100 + r + k + 1)}k`);
    },
  ],
  "14|Adding and subtracting money": [
    (rng) => {
      const pay = rng.pick([1000, 2000, 5000]);
      const cost = rng.int(Math.floor(pay / 4), pay - 50);
      return mk(`${who(rng)} buys a bag for ${naira(cost)} and pays with ${naira(pay)}. What is the change?`, naira(pay - cost), [naira(pay + cost), naira(pay - cost + 100), naira(cost)], [`Change = ${naira(pay)} − ${naira(cost)}.`, `= ${naira(pay - cost)}.`], (k) => naira(pay - cost + k + 1));
    },
    (rng) => {
      const a = rng.int(120, 900);
      const b = rng.int(120, 900);
      const d = rng.int(50, 300);
      return mk(`Add: ${naira(a)} + ${naira(b)} + ${naira(d)}`, naira(a + b + d), [naira(a + b), naira(a + b + d + 100), naira(a + b + d - 10)], [`${naira(a)} + ${naira(b)} = ${naira(a + b)}.`, `+ ${naira(d)} = ${naira(a + b + d)}.`], (k) => naira(a + b + d + k + 1));
    },
  ],
  "14|Profit and loss": [
    (rng) => {
      const cp = rng.int(10, 80) * 10;
      const p = rng.int(2, 20) * 10;
      return mk(`A trader buys a shirt for ${naira(cp)} and sells it for ${naira(cp + p)}. What is the profit?`, naira(p), [naira(cp + p), naira(cp), naira(p + 10)], [`Selling price is more than cost price, so a profit.`, `${naira(cp + p)} − ${naira(cp)} = ${naira(p)}.`], (k) => naira(p + 10 * (k + 2)));
    },
    (rng) => {
      const cp = rng.int(20, 90) * 10;
      const p = rng.int(2, 15) * 10;
      return mk(`A woman bought a basket of tomatoes for ${naira(cp)}. She wants a profit of ${naira(p)}. What must she sell it for?`, naira(cp + p), [naira(cp - p), naira(p), naira(cp + p + 10)], [`Selling price = cost price + profit.`, `${naira(cp)} + ${naira(p)} = ${naira(cp + p)}.`], (k) => naira(cp + p + 10 * (k + 2)));
    },
  ],
  "14|Multiplication and division of money": [
    (rng) => {
      const each = rng.int(15, 95) * 10;
      const n = rng.int(3, 9);
      return mk(`One exercise book costs ${naira(each)}. What do ${n} cost?`, naira(each * n), [naira(each + n), naira(each * (n - 1)), naira(each * n + 100)], [`${naira(each)} × ${n} = ${naira(each * n)}.`], (k) => naira(each * n + 10 * (k + 1)));
    },
    (rng) => {
      const each = rng.int(12, 80) * 10;
      const n = rng.int(3, 8);
      return mk(`${n} pens cost ${naira(each * n)}. What does one pen cost?`, naira(each), [naira(each * n - n), naira(each + 10), naira(each * 10)], [`${naira(each * n)} ÷ ${n} = ${naira(each)}.`], (k) => naira(each + 10 * (k + 2)));
    },
  ],
  "15|Addition and subtraction": [
    (rng) => {
      const a = rng.int(1000, 5000);
      const b = rng.int(100, 900);
      return mk(`Find the missing number: ${c(a)} − □ = ${c(a - b)}`, c(b), [c(2 * a - b), c(a + b), c(b + 10)], [`□ = ${c(a)} − ${c(a - b)}.`, `= ${c(b)}.`], (k) => c(b + k + 1));
    },
    (rng) => {
      const x = rng.int(100, 900);
      const add = rng.int(100, 900);
      return mk(`I think of a number and add ${add}. The answer is ${c(x + add)}. What is my number?`, c(x), [c(x + 2 * add), c(x + add), c(x + 10)], [`Undo the adding: ${c(x + add)} − ${add}.`, `= ${c(x)}.`], (k) => c(x + k + 1));
    },
  ],
  "15|Multiplication": [
    (rng) => {
      const a = rng.int(3, 9);
      const b = rng.int(11, 25);
      return mk(`Find the missing number: ${a} × □ = ${a * b}`, String(b), [String(a * b - a), String(b + 1), String(a + b)], [`□ = ${a * b} ÷ ${a}.`, `= ${b}.`], (k) => String(b + k + 2));
    },
    (rng) => {
      const x = rng.int(6, 30);
      const m = rng.int(3, 9);
      return mk(`${who(rng)} thinks of a number and multiplies it by ${m}. The answer is ${x * m}. What was the number?`, String(x), [String(x * m - m), String(x + m), String(x + 1)], [`Undo × ${m} by ÷ ${m}.`, `${x * m} ÷ ${m} = ${x}.`], (k) => String(x + k + 2));
    },
  ],
  "15|Division": [
    (rng) => {
      const q = rng.int(4, 15);
      const d = rng.int(3, 9);
      return mk(`Find the missing number: ${q * d} ÷ □ = ${q}`, String(d), [c(q * d * q), String(d + 1), String(q)].map((x, i, a) => (a.indexOf(x) !== i || x === String(d) ? String(d + 2 + i) : x)), [`□ = ${q * d} ÷ ${q}.`, `= ${d}.`], (k) => String(d + k + 5));
    },
    (rng) => {
      const q = rng.int(5, 20);
      const d = rng.int(3, 8);
      return mk(`Some sweets were shared equally among ${d} children. Each got ${q}. How many sweets were there?`, String(q * d), [String(q + d), String(q * d - d), String(q * (d + 1))], [`□ ÷ ${d} = ${q}.`, `□ = ${q} × ${d} = ${q * d}.`], (k) => String(q * d + k + 1));
    },
  ],
  "16|Estimating length": [
    facts([
      { q: "About how long is a new pencil?", a: "18 cm", w: ["18 m", "18 mm", "18 km"] },
      { q: "About how tall is a Primary 4 pupil?", a: "1.3 m", w: ["13 m", "13 cm", "1.3 km"] },
      { q: "Which unit is best for measuring the distance from Lagos to Ibadan?", a: "kilometres", w: ["centimetres", "metres", "millimetres"] },
      { q: "About how long is your thumb nail?", a: "1 cm", w: ["1 m", "10 cm", "1 km"] },
    ]),
    (rng) => {
      const n = rng.int(8, 20);
      return mk(`A pupil's stride is about 50 cm. She walks ${n} strides across the classroom. About how wide is the room?`, `${n / 2} m`, [`${n * 50} m`, `${n} m`, `${n * 5} m`], [`${n} × 50 cm = ${n * 50} cm.`, `${n * 50} cm = ${n / 2} m.`], (k) => `${n / 2 + k + 1} m`);
    },
  ],
  "16|Comparing measurements": [
    (rng) => {
      const m = rng.int(2, 9);
      const cm = m * 100 + rng.pick([-30, -10, 20, 40]);
      const bigger = cm > m * 100 ? `${cm} cm` : `${m} m`;
      return mk(`Which is longer: ${m} m or ${cm} cm?`, bigger, [bigger === `${m} m` ? `${cm} cm` : `${m} m`, "They are equal", `${m * 10} cm`], [`${m} m = ${m * 100} cm.`, `Compare ${m * 100} cm with ${cm} cm.`], () => "Cannot tell");
    },
    (rng) => {
      const km = rng.int(2, 9);
      return mk(`How many metres are in ${km} km?`, `${c(km * 1000)} m`, [`${km * 100} m`, `${c(km * 10000)} m`, `${km * 10} m`], [`1 km = 1,000 m.`, `${km} × 1,000 = ${c(km * 1000)} m.`], (k) => `${c(km * 1000 + 100 * (k + 1))} m`);
    },
  ],
  "16|Adding and subtracting lengths": [
    (rng) => {
      const total = rng.int(5, 12);
      const cut = rng.int(110, 380);
      const left = total * 100 - cut;
      return mk(`${Math.floor(cut / 100)} m ${cut % 100} cm is cut from a ${total} m rope. How much is left?`, `${Math.floor(left / 100)} m ${left % 100} cm`, [`${Math.floor(left / 100) + 1} m ${left % 100} cm`, `${total - Math.floor(cut / 100)} m ${cut % 100} cm`, `${Math.floor(left / 100)} m ${(left % 100) + 1} cm`].map((x, i, a) => (a.indexOf(x) !== i || x === `${Math.floor(left / 100)} m ${left % 100} cm` ? `${Math.floor(left / 100) - 1} m ${left % 100} cm` : x)), [`${total} m = ${total * 100} cm.`, `${total * 100} − ${cut} = ${left} cm = ${Math.floor(left / 100)} m ${left % 100} cm.`], (k) => `${Math.floor(left / 100) + k + 2} m ${left % 100} cm`);
    },
  ],
  "17|Adding and subtracting weights": [
    (rng) => {
      const total = rng.int(5, 12);
      const used = rng.int(1100, total * 1000 - 500);
      const left = total * 1000 - used;
      const f = (g: number) => `${Math.floor(g / 1000)} kg ${g % 1000} g`;
      return mk(`Mother had ${total} kg of rice and cooked ${f(used)}. How much is left?`, f(left), [f(left + 1000), f(total * 1000 + used), f(left + 100)], [`${total} kg = ${c(total * 1000)} g.`, `${c(total * 1000)} − ${c(used)} = ${c(left)} g = ${f(left)}.`], (k) => f(left + 10 * (k + 1)));
    },
    (rng) => {
      const a = rng.int(2, 9) * 100;
      const b = rng.int(3, 9) * 100;
      return mk(`A bag of beans weighs ${a} g and a bag of garri weighs ${b} g. What is their total weight?`, a + b >= 1000 ? `${Math.floor((a + b) / 1000)} kg ${(a + b) % 1000} g` : `${a + b} g`, [`${Math.abs(a - b)} g`, `${c(a + b + 100)} g`, `${c(a + b)} kg`], [`${a} + ${b} = ${a + b} g${a + b >= 1000 ? ` = ${Math.floor((a + b) / 1000)} kg ${(a + b) % 1000} g` : ""}.`], (k) => `${c(a + b + 10 * (k + 1))} g`);
    },
  ],
  "17|Multiplying weights by whole numbers": [
    (rng) => {
      const g = rng.int(15, 45) * 10;
      const n = rng.int(3, 8);
      return mk(`One tin of milk weighs ${g} g. What do ${n} tins weigh?`, `${c(g * n)} g`, [`${g + n} g`, `${c(g * (n - 1))} g`, `${c(g * n + 100)} g`], [`${g} × ${n} = ${c(g * n)} g.`], (k) => `${c(g * n + 10 * (k + 1))} g`);
    },
    (rng) => {
      const kg = rng.int(2, 9);
      const g = rng.int(1, 4) * 100;
      const n = rng.int(2, 5);
      const tot = (kg * 1000 + g) * n;
      const f = (x: number) => `${Math.floor(x / 1000)} kg ${x % 1000} g`;
      return mk(`Work out: ${kg} kg ${g} g × ${n}`, f(tot), [`${kg * n} kg ${g} g`, f(tot + 1000), `${kg + n} kg ${g * n} g`].map((x, i, a) => (a.indexOf(x) !== i || x === f(tot) ? f(tot - 100) : x)), [`${kg} kg ${g} g = ${c(kg * 1000 + g)} g.`, `${c(kg * 1000 + g)} × ${n} = ${c(tot)} g = ${f(tot)}.`], (k) => f(tot + 10 * (k + 1)));
    },
  ],
  "17|Dividing weights by whole numbers": [
    (rng) => {
      const each = rng.int(2, 9) * 100;
      const n = rng.int(2, 6);
      return mk(`${c(each * n)} g of sugar is put equally into ${n} bags. How much goes into each bag?`, `${each} g`, [`${c(each * n - n)} g`, `${each + 100} g`, `${each / 10} g`], [`${c(each * n)} ÷ ${n} = ${each} g.`], (k) => `${each + 10 * (k + 2)} g`);
    },
    (rng) => {
      const n = rng.pick([2, 4, 5]);
      const kg = n * rng.int(1, 4);
      return mk(`${kg} kg of meat is shared equally among ${n} families. How many grams does each family get?`, `${c((kg * 1000) / n)} g`, [`${kg / n} g`, `${c((kg * 1000) / n + 100)} g`, `${c(kg * 100)} g`].map((x, i, a) => (a.indexOf(x) !== i || x === `${c((kg * 1000) / n)} g` ? `${c((kg * 1000) / n - 50)} g` : x)), [`${kg} kg = ${c(kg * 1000)} g.`, `${c(kg * 1000)} ÷ ${n} = ${c((kg * 1000) / n)} g.`], (k) => `${c((kg * 1000) / n + 10 * (k + 1))} g`);
    },
  ],
};

const ch18to23: ExtraMakers = {
  "18|Perimeter of squares and rectangles": [
    (rng) => {
      const l = rng.int(6, 20);
      const w = rng.int(3, l - 1);
      return mk(`Find the perimeter of a rectangle ${l} m long and ${w} m wide.`, `${2 * (l + w)} m`, [`${l + w} m`, `${l * w} m`, `${2 * l + w} m`], [`Perimeter = 2 × (length + width).`, `2 × (${l} + ${w}) = ${2 * (l + w)} m.`], (k) => `${2 * (l + w) + k + 1} m`);
    },
    (rng) => {
      const s = rng.int(5, 25);
      return mk(`A square has a perimeter of ${4 * s} cm. How long is each side?`, `${s} cm`, [`${2 * s} cm`, `${4 * s - 4} cm`, `${s * s} cm`], [`A square has 4 equal sides.`, `${4 * s} ÷ 4 = ${s} cm.`], (k) => `${s + k + 1} cm`);
    },
  ],
  "18|Area of squares and rectangles": [
    (rng) => {
      const l = rng.int(5, 15);
      const w = rng.int(2, l - 1);
      return mk(`Find the area of a rectangle ${l} cm long and ${w} cm wide.`, `${l * w} cm²`, [`${2 * (l + w)} cm²`, `${l + w} cm²`, `${l * w + l} cm²`], [`Area = length × width.`, `${l} × ${w} = ${l * w} cm².`], (k) => `${l * w + k + 1} cm²`);
    },
    (rng) => {
      const w = rng.int(3, 9);
      const l = rng.int(w + 1, 15);
      return mk(`A room is ${w} m wide and has a floor area of ${l * w} m². How long is it?`, `${l} m`, [`${l * w - w} m`, `${w} m`, `${l + 1} m`], [`Length = area ÷ width.`, `${l * w} ÷ ${w} = ${l} m.`], (k) => `${l + k + 2} m`);
    },
  ],
  "19|The calendar": [
    (rng) => {
      const d = rng.int(0, 6);
      const n = rng.int(8, 30);
      return mk(`Today is ${DAYS[d]}. What day was it ${n} days ago?`, DAYS[(((d - n) % 7) + 7) % 7], [DAYS[(d + n) % 7], DAYS[(((d - n + 1) % 7) + 7) % 7], DAYS[(((d - n - 1) % 7) + 7) % 7]], [`${n} = ${Math.floor(n / 7)} weeks and ${n % 7} days.`, `Count back ${n % 7} days from ${DAYS[d]}.`], (k) => DAYS[(((d - n + k + 2) % 7) + 7) % 7]);
    },
  ],
  "20|Litres and millilitres": [
    (rng) => {
      const ml = rng.int(2, 9) * 1000 + rng.pick([250, 500, 750]);
      return mk(`Change ${c(ml)} ml to litres and millilitres.`, `${Math.floor(ml / 1000)} litres ${ml % 1000} ml`, [`${Math.floor(ml / 100)} litres ${ml % 100} ml`, `${ml % 1000} litres ${Math.floor(ml / 1000)} ml`, `${Math.floor(ml / 1000) + 1} litres ${ml % 1000} ml`], [`1,000 ml = 1 litre.`, `${c(ml)} ml = ${Math.floor(ml / 1000)} litres ${ml % 1000} ml.`], (k) => `${Math.floor(ml / 1000) + k + 2} litres ${ml % 1000} ml`);
    },
  ],
  "20|Adding and subtracting in litres": [
    (rng) => {
      const total = rng.int(10, 25);
      const used = rng.int(2, total - 3);
      return mk(`A tank holds ${total} litres of water. ${used} litres are used for cooking. How much is left?`, `${total - used} litres`, [`${total + used} litres`, `${total - used + 1} litres`, `${used} litres`], [`${total} − ${used} = ${total - used} litres.`], (k) => `${total - used + k + 2} litres`);
    },
    (rng) => {
      const a = rng.int(2, 6) * 100 + 50;
      const b = rng.int(3, 7) * 100;
      return mk(`Ada drinks ${a} ml of water in the morning and ${b} ml in the afternoon. How much does she drink?`, `${c(a + b)} ml`, [`${Math.abs(a - b)} ml`, `${c(a + b + 100)} ml`, `${c(a + b - 50)} ml`], [`${a} + ${b} = ${a + b} ml.`], (k) => `${c(a + b + 10 * (k + 1))} ml`);
    },
  ],
  "20|Multiplication and division in litres": [
    (rng) => {
      const l = rng.int(2, 9);
      const n = rng.int(3, 9);
      return mk(`One jerrycan holds ${l} litres. How much do ${n} jerrycans hold?`, `${l * n} litres`, [`${l + n} litres`, `${l * (n - 1)} litres`, `${l * n + 10} litres`], [`${l} × ${n} = ${l * n} litres.`], (k) => `${l * n + k + 1} litres`);
    },
    (rng) => {
      const cups = rng.pick([4, 5, 8, 10]);
      const ml = 1000 / cups;
      const L = rng.int(2, 5);
      return mk(`A cup holds ${ml} ml. How many cups can be filled from ${L} litres?`, String(cups * L), [String(cups), String(L * 10), String(cups * L + cups)], [`1 litre fills ${1000} ÷ ${ml} = ${cups} cups.`, `${L} × ${cups} = ${cups * L} cups.`], (k) => String(cups * L + k + 1));
    },
  ],
  "21|Symmetry of plane shapes": [
    facts([
      { q: "How many lines of symmetry does a rectangle (not a square) have?", a: "2", w: ["4", "1", "0"] },
      { q: "How many lines of symmetry does an equilateral triangle have?", a: "3", w: ["1", "2", "0"] },
      { q: "How many lines of symmetry does a regular hexagon have?", a: "6", w: ["3", "4", "2"] },
    ]),
    facts([
      { q: "Which capital letter has NO line of symmetry?", a: "F", w: ["A", "H", "T"] },
      { q: "Which capital letter has two lines of symmetry?", a: "H", w: ["A", "B", "M"] },
      { q: "A line of symmetry divides a shape into two parts that are:", a: "mirror images", w: ["different sizes", "always triangles", "always squares"] },
    ]),
  ],
  "21|Horizontal and vertical lines": [
    facts([
      { q: "A line that goes straight up and down, like a flag pole, is called:", a: "Vertical", w: ["Horizontal", "Curved", "Slanting"] },
      { q: "The top of a table is:", a: "Horizontal", w: ["Vertical", "Curved", "Slanting"] },
      { q: "A vertical line and a horizontal line meet at:", a: "a right angle", w: ["no angle", "a curve", "a circle"] },
    ]),
    facts([
      { q: "How many vertical lines are in the capital letter H?", a: "2", w: ["1", "3", "0"] },
      { q: "How many horizontal lines are in the capital letter E?", a: "3", w: ["1", "2", "4"] },
      { q: "Which capital letter has one vertical and one horizontal line?", a: "L", w: ["O", "V", "N"] },
    ]),
  ],
  "21|Cardinal points": [
    (rng) => {
      const P = ["North", "East", "South", "West"];
      const s = rng.int(0, 3);
      const t = rng.pick([1, 2, 3]);
      const dir = rng.pick(["clockwise", "anticlockwise"]);
      const end = dir === "clockwise" ? (s + t) % 4 : (s - t + 4) % 4;
      const turn = t === 1 ? "a quarter turn" : t === 2 ? "a half turn" : "three quarter turns";
      return mk(`A pupil faces ${P[s]} and makes ${turn} ${dir}. Which way is the pupil facing now?`, P[end], P.filter((x) => x !== P[end]), [`A quarter turn moves one point: N → E → S → W clockwise.`, `${P[s]} → ${P[end]}.`], () => "North-East");
    },
  ],
  "22|Faces, edges and vertices of solids": [
    facts([
      { q: "How many edges does a cube have?", a: "12", w: ["6", "8", "4"] },
      { q: "How many vertices (corners) does a cuboid have?", a: "8", w: ["6", "12", "4"] },
      { q: "How many flat faces does a cylinder have?", a: "2", w: ["1", "3", "0"] },
    ]),
    facts([
      { q: "How many faces does a square-based pyramid have?", a: "5", w: ["4", "6", "8"] },
      { q: "How many vertices does a triangular prism have?", a: "6", w: ["5", "9", "3"] },
      { q: "Which solid has one curved face and no edges?", a: "Sphere", w: ["Cube", "Cone", "Cylinder"] },
    ]),
  ],
  "22|Solids in our environment": [
    facts([
      { q: "A football is shaped like a:", a: "Sphere", w: ["Cylinder", "Cube", "Cone"] },
      { q: "A box of chalk is shaped like a:", a: "Cuboid", w: ["Sphere", "Cone", "Cylinder"] },
      { q: "A funnel or a party hat is shaped like a:", a: "Cone", w: ["Cube", "Cylinder", "Sphere"] },
    ]),
    facts([
      { q: "A sugar cube is shaped like a:", a: "Cube", w: ["Sphere", "Cone", "Cylinder"] },
      { q: "Which solid can roll and also stand flat?", a: "Cylinder", w: ["Cube", "Cuboid", "Sphere"] },
      { q: "Which solid has 6 square faces?", a: "Cube", w: ["Cuboid", "Pyramid", "Cylinder"] },
    ]),
  ],
  "23|Pictograms": [
    (rng) => {
      const per = rng.pick([2, 4, 5, 10]);
      const n = rng.int(2, 7);
      return mk(`In a pictogram, 🍊 = ${per} oranges. A row shows ${row("🍊", n)}. How many oranges is that?`, String(per * n), [String(n), String(per + n), String(per * (n + 1))], [`${n} pictures × ${per} = ${per * n}.`], (k) => String(per * n + k + 1));
    },
  ],
  "23|Bar charts": [
    (rng) => {
      const items = ["Rice", "Beans", "Yam", "Bread"];
      const v = items.map(() => rng.int(3, 15));
      while (new Set(v).size < 4) v[rng.int(0, 3)] = rng.int(3, 15);
      const top = v.indexOf(Math.max(...v));
      return mk(`A bar chart shows favourite food: ${items.map((x, i) => `${x} ${v[i]}`).join(", ")}. Which food is the most popular?`, items[top], items.filter((_, i) => i !== top), [`The tallest bar shows the most pupils: ${items[top]} (${v[top]}).`], () => "Garri");
    },
    (rng) => {
      const items = ["Mon", "Tue", "Wed", "Thu"];
      const v = items.map(() => rng.int(10, 40));
      const total = v.reduce((a, b) => a + b, 0);
      return mk(`A bar chart shows pupils present: ${items.map((x, i) => `${x} ${v[i]}`).join(", ")}. How many attendances in all?`, String(total), [String(total + 10), String(total - 1), String(Math.max(...v) * 4)].map((x, i, a) => (a.indexOf(x) !== i || x === String(total) ? String(total + 5) : x)), [`Add the bars: ${v.join(" + ")} = ${total}.`], (k) => String(total + 20 + k));
    },
  ],
  "23|The mode": [
    (rng) => {
      const m = rng.int(2, 9);
      const others = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== m)).slice(0, 4);
      const data = rng.shuffle([m, m, m, ...others]);
      return mk(`Pupils' scores: ${data.join(", ")}. What is the mode?`, String(m), others.slice(0, 3).map(String), [`The mode appears most often.`, `${m} appears 3 times.`], (k) => String(10 + k));
    },
    facts([
      { q: "The mode of a set of data is the value that:", a: "appears most often", w: ["is the biggest", "is in the middle", "is the total"] },
      { q: "Shoe sizes: 4, 5, 5, 6, 5, 4. What is the mode?", a: "5", w: ["4", "6", "29"] },
      { q: "In a class, 12 like red, 15 like blue and 9 like green. What is the modal colour?", a: "Blue", w: ["Red", "Green", "15"] },
    ]),
  ],
  "23|Simple probability": [
    (rng) => {
      const r = rng.int(1, 6);
      const b = rng.int(1, 6);
      const t = r + b;
      return mk(`A bag has ${r} red and ${b} blue balls. One ball is picked without looking. What is the probability it is red?`, frac(r, t), [frac(b, t) === frac(r, t) ? `${r}/${t + 1}` : frac(b, t), `${r}/${t - 1}`, `1/${t}`].map((x, i, a) => (a.indexOf(x) !== i || x === frac(r, t) ? `${t}/${r}` : x)), [`Total balls = ${t}.`, `Probability of red = ${r}/${t}${frac(r, t) !== `${r}/${t}` ? ` = ${frac(r, t)}` : ""}.`], (k) => `${r}/${t + k + 2}`);
    },
    facts([
      { q: "A coin is tossed. What is the probability of a head?", a: "1/2", w: ["1", "0", "1/4"] },
      { q: "The probability of something that is certain to happen is:", a: "1", w: ["0", "1/2", "10"] },
      { q: "The probability of something that cannot happen is:", a: "0", w: ["1", "1/2", "−1"] },
      { q: "A die is thrown. What is the probability of an even number?", a: "1/2", w: ["1/6", "1/3", "2/3"] },
    ]),
  ],
};

export const P4_EXTRA: ExtraMakers = { ...ch1to4, ...ch5to9, ...ch10to13, ...ch14to17, ...ch18to23 };
