// src/lib/class-practice/syllabus/p3-extra.ts
// More kinds of question for Primary 3 (NERDC scheme, 19 chapters), so every
// unit has at least three. SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { facts, mk, words } from "./jss1";
import { PEOPLE, row } from "./primary-kit";

const S = String;
const who = (rng: Rng) => rng.pick(PEOPLE);
function spread(rng: Rng, n: number, lo: number, hi: number): number[] {
  const out = [n];
  while (out.length < 4) {
    const v = rng.int(lo, hi);
    if (!out.includes(v)) out.push(v);
  }
  return rng.shuffle(out);
}

const ch1to3: ExtraMakers = {
  "1|Reading and writing numbers up to 1,000 in figures and words": [
    (rng) => {
      const n = rng.int(401, 999);
      return mk(`Write ${n} in words.`, words(n), [words(n + 100 > 999 ? n - 100 : n + 100), words(n + 1), words(n - 10)], [`${n} = ${Math.floor(n / 100)} hundred and ${n % 100}.`, `${words(n)}.`], (k) => words(n + k + 2));
    },
    (rng) => {
      const n = rng.int(401, 999);
      const h = Math.floor(n / 100);
      const rest = n % 100;
      return mk(`Write "${words(n)}" in figures.`, S(n), [`${h}0${rest}`, S(n + 10 > 999 ? n - 10 : n + 10), S(h * 100 + (rest % 10) * 10 + Math.floor(rest / 10))], [`${h} hundreds and ${rest}.`, `= ${n}.`], (k) => S(n + k));
    },
  ],
  "1|Skip counting in 5s, 6s, 7s and 9s": [
    (rng) => {
      const by = rng.pick([5, 6, 7, 9]);
      const n = rng.int(3, 10);
      return mk(`Count in ${by}s from 0. What is the ${n}th number?`, S(by * n), [S(by * (n - 1)), S(by * n + by), S(by + n)], [`${Array.from({ length: n }, (_, i) => by * (i + 1)).join(", ")}.`], (k) => S(by * n + k));
    },
    (rng) => {
      const by = rng.pick([5, 6, 7, 9]);
      const start = by * rng.int(2, 40);
      const seq = [start, start + by, start + 2 * by, start + 3 * by];
      return mk(`Fill the gap: ${seq[0]}, ${seq[1]}, □, ${seq[3]}`, S(seq[2]), [S(seq[2] + 1), S(seq[2] - 1), S(seq[3] + by)], [`The numbers go up in ${by}s.`, `${seq[1]} + ${by} = ${seq[2]}.`], (k) => S(seq[2] + k + 2));
    },
  ],
  "1|Reverse counting": [
    (rng) => {
      const by = rng.pick([5, 10, 100]);
      const start = by === 100 ? 100 * rng.int(4, 9) : by * rng.int(10, 99);
      return mk(`Count back in ${by}s: ${start}, ${start - by}, ${start - 2 * by}, □`, S(start - 3 * by), [S(start - 3 * by + 1), S(start - 4 * by), S(start + by)], [`Take away ${by} each time.`, `${start - 2 * by} − ${by} = ${start - 3 * by}.`], (k) => S(start - 3 * by - k - 1));
    },
    (rng) => {
      const n = rng.int(401, 999);
      const b = rng.int(3, 9);
      return mk(`What number is ${b} less than ${n}?`, S(n - b), [S(n + b), S(n - b + 1), S(n - b - 10)], [`Count back ${b} from ${n}.`, `= ${n - b}.`], (k) => S(n - b + k + 2));
    },
  ],
  "1|Counting in units, tens, hundreds and thousands": [
    (rng) => {
      const n = rng.int(100, 999);
      const by = rng.pick([1, 10, 100]);
      return mk(`What is ${by} more than ${n}?`, S(n + by), [S(n + (by === 1 ? 10 : 1)), S(n + (by === 100 ? 10 : 100)), S(n + by + 1)], [`${n} + ${by} = ${n + by}.`], (k) => S(n + by + k + 1));
    },
  ],
  "2|Grouping numbers into hundreds, tens and units": [
    (rng) => {
      const n = rng.int(100, 999);
      const h = Math.floor(n / 100);
      const t = Math.floor((n % 100) / 10);
      const u = n % 10;
      return mk(`Write ${n} in expanded form.`, `${h * 100} + ${t * 10} + ${u}`, [`${h} + ${t} + ${u}`, `${h * 100} + ${t} + ${u}`, `${h * 10} + ${t * 10} + ${u}`], [`${h} hundreds, ${t} tens, ${u} units.`], (k) => `${h * 100} + ${t * 10} + ${u + k}`);
    },
    (rng) => {
      const h = rng.int(1, 9);
      const t = rng.int(10, 19);
      const u = rng.int(0, 9);
      const n = 100 * h + 10 * t + u;
      return mk(`What number is ${h} hundreds, ${t} tens and ${u} units?`, S(n), [`${h}${t}${u}`, S(100 * h + t + u), S(n - 100)], [`${t} tens = ${10 * t}.`, `${100 * h} + ${10 * t} + ${u} = ${n}.`], (k) => S(n + k));
    },
  ],
  "2|Place value and value of digits": [
    (rng) => {
      const n = rng.int(100, 999);
      const d = String(n).split("").map(Number);
      const i = rng.int(0, 2);
      const val = d[i] * [100, 10, 1][i];
      return mk(`What is the value of the ${["first", "second", "third"][i]} digit in ${n}?`, S(val), [S(d[i]), S(d[i] * [10, 100, 10][i]), S(n)].filter((x) => x !== S(val)), [`The ${["first", "second", "third"][i]} digit is in the ${["hundreds", "tens", "units"][i]} place.`, `Value = ${val}.`], (k) => S(val + k));
    },
    (rng) => {
      const d = rng.shuffle([rng.int(1, 3), rng.int(4, 6), rng.int(7, 9)]);
      const big = [...d].sort((a, b) => b - a).join("");
      const small = [...d].sort((a, b) => a - b).join("");
      return mk(`Use the digits ${d.join(", ")} once each. What is the largest number you can make?`, big, [small, d.join(""), [big[1], big[0], big[2]].join("")], [`Put the largest digit in the hundreds place, then the next.`, `= ${big}.`], (k) => S(Number(big) - k));
    },
  ],
  "3|Using <, > and =": [
    (rng) => {
      const a = rng.int(200, 500);
      const b = rng.int(100, 400);
      const r = rng.int(300, 900);
      const v = a + b;
      const sign = v > r ? ">" : v < r ? "<" : "=";
      return mk(`${a} + ${b} □ ${r}. Which sign goes in the box?`, sign, [">", "<", "="].filter((x) => x !== sign).concat(["×"]), [`${a} + ${b} = ${v}.`, `${v} ${sign} ${r}.`], (k) => `sign ${k}`);
    },
    facts([
      { q: "Which is true?", a: "709 > 690", w: ["709 < 690", "709 = 690", "690 > 709"] },
      { q: "Which is true?", a: "450 < 504", w: ["450 > 504", "450 = 504", "504 < 450"] },
      { q: "Which number makes 6□5 > 680 true?", a: "9", w: ["5", "7", "0"], why: "695 > 680; 6_5 with 5, 7 or 0 gives 655, 675, 605, all less than 680." },
    ]),
  ],
  "3|Arranging numbers in order": [
    (rng) => {
      const set = spread(rng, rng.int(400, 750), 400, 750);
      const big = rng.int(0, 1) === 0;
      const ans = big ? Math.max(...set) : Math.min(...set);
      return mk(`Which is the ${big ? "greatest" : "least"}: ${set.join(", ")}?`, S(ans), set.filter((v) => v !== ans).map(S), [`Compare hundreds, then tens, then units.`, `${ans}.`], (k) => S(ans + k));
    },
    (rng) => {
      const set = spread(rng, rng.int(400, 750), 400, 750).slice(0, 3);
      const down = [...set].sort((x, y) => y - x);
      return mk(`Arrange in descending order: ${set.join(", ")}.`, down.join(", "), [[...down].reverse().join(", "), [down[1], down[0], down[2]].join(", "), [down[0], down[2], down[1]].join(", ")], [`Descending means greatest first.`, `${down.join(", ")}.`], (k) => down.map((v) => v + k).join(", "));
    },
  ],
};

const ch4to7: ExtraMakers = {
  "4|Fractions of shapes": [
    (rng) => {
      const n = rng.pick([3, 4, 5, 6, 8]);
      const s = rng.int(1, n - 1);
      const bar = "🟦".repeat(s) + "⬜".repeat(n - s);
      return mk(`What fraction of the strip is shaded? ${bar}`, `${s}/${n}`, [`${n - s}/${n}`, `${s}/${n - s}`, `${n}/${s}`], [`${n} equal parts, ${s} shaded.`, `Fraction shaded = ${s}/${n}.`], (k) => `${s}/${n + k}`);
    },
    (rng) => {
      const n = rng.pick([3, 4, 5, 6, 8]);
      const s = rng.int(1, n - 1);
      return mk(`A shape has ${n} equal parts and ${s} are shaded. What fraction is NOT shaded?`, `${n - s}/${n}`, [`${s}/${n}`, `${n}/${n - s}`, `${n - s}/${s}`], [`${n} − ${s} = ${n - s} parts are not shaded.`, `${n - s}/${n}.`], (k) => `${n - s}/${n + k}`);
    },
  ],
  "4|Fractions of a collection of objects": [
    (rng) => {
      const d = rng.pick([2, 3, 4, 5]);
      const k = rng.int(2, 6);
      const n = d * k;
      const p = who(rng);
      return mk(`${p} has ${n} sweets and eats 1/${d} of them. How many sweets are eaten?`, S(k), [S(n - k), S(n / 2 === k ? k + 1 : n / 2), S(d)], [`1/${d} of ${n} = ${n} ÷ ${d}.`, `= ${k}.`], (j) => S(k + j));
    },
    (rng) => {
      const d = rng.pick([3, 4, 5]);
      const num = rng.int(2, d - 1);
      const k = rng.int(2, 6);
      const n = d * k;
      return mk(`Find ${num}/${d} of ${n}.`, S(num * k), [S(k), S(n - k), S(num * n)], [`1/${d} of ${n} = ${k}.`, `${num}/${d} = ${num} × ${k} = ${num * k}.`], (j) => S(num * k + j));
    },
  ],
  "4|Comparing fractions with the same denominator": [
    (rng) => {
      const d = rng.int(5, 12);
      const a = rng.int(1, d - 1);
      let b = rng.int(1, d - 1);
      if (b === a) b = a === 1 ? 2 : a - 1;
      const bigger = a > b ? `${a}/${d}` : `${b}/${d}`;
      return mk(`Which is bigger: ${a}/${d} or ${b}/${d}?`, bigger, [bigger === `${a}/${d}` ? `${b}/${d}` : `${a}/${d}`, "They are equal", `${d}/${d}`], [`Same denominator: compare the numerators.`, `${Math.max(a, b)} > ${Math.min(a, b)}, so ${bigger} is bigger.`], (k) => `${k}/${d + 1}`);
    },
    (rng) => {
      const [p, q] = rng.shuffle([...PEOPLE]).slice(0, 2);
      const d = rng.pick([6, 8, 10]);
      const a = rng.int(1, d - 2);
      const b = a + rng.int(1, d - 1 - a);
      return mk(`${p} ate ${a}/${d} of a cake and ${q} ate ${b}/${d} of the same size cake. Who ate more?`, q, [p, "Both the same", "Nobody"], [`${b}/${d} is more than ${a}/${d}.`], (k) => `Child ${k}`);
    },
  ],
  "4|Equivalent fractions": [
    (rng) => {
      const a = rng.int(1, 3);
      const b = a + rng.int(1, 4);
      const m = rng.int(2, 5);
      return mk(`${a}/${b} = □/${b * m}. What is □?`, S(a * m), [S(a + m), S(b * m - a), S(a * m + 1)], [`${b} × ${m} = ${b * m}, so multiply the top by ${m} too.`, `${a} × ${m} = ${a * m}.`], (k) => S(a * m + k + 1));
    },
    (rng) => {
      const a = rng.int(1, 3);
      const b = a + rng.int(1, 3);
      const m = rng.int(2, 4);
      return mk(`Which fraction is equal to ${a}/${b}?`, `${a * m}/${b * m}`, [`${a + m}/${b + m}`, `${a * m}/${b}`, `${b}/${a}`], [`Multiply top and bottom by the same number (${m}).`, `${a}/${b} = ${a * m}/${b * m}.`], (k) => `${a * m}/${b * m + k}`);
    },
  ],
  "4|Ordering fractions": [
    (rng) => {
      const d = rng.int(7, 12);
      const nums = rng.shuffle([rng.int(1, 2), rng.int(3, 4), rng.int(5, 6)]);
      const up = [...nums].sort((x, y) => x - y).map((n) => `${n}/${d}`);
      return mk(`Arrange from smallest: ${nums.map((n) => `${n}/${d}`).join(", ")}.`, up.join(", "), [[up[2], up[1], up[0]].join(", "), [up[1], up[0], up[2]].join(", "), [up[0], up[2], up[1]].join(", ")], [`Same denominator: order the numerators.`, `${up.join(" < ")}.`], () => [up[2], up[0], up[1]].join(", "));
    },
    facts([
      { q: "Which is the smallest: 1/2, 1/3, 1/4, 1/5?", a: "1/5", w: ["1/2", "1/3", "1/4"], why: "With 1 on top, the bigger the bottom number the smaller the piece." },
      { q: "Which is the biggest: 1/3, 1/6, 1/8, 1/10?", a: "1/3", w: ["1/6", "1/8", "1/10"] },
      { q: "Order from smallest: 1/2, 1/8, 1/4", a: "1/8, 1/4, 1/2", w: ["1/2, 1/4, 1/8", "1/4, 1/8, 1/2", "1/8, 1/2, 1/4"] },
    ]),
  ],
  "4|Adding fractions with the same denominator": [
    (rng) => {
      const d = rng.int(5, 12);
      const a = rng.int(1, d - 2);
      const b = rng.int(1, d - 1 - a);
      return mk(`${a}/${d} + ${b}/${d} = ?`, `${a + b}/${d}`, [`${a + b}/${2 * d}`, `${a * b}/${d}`, `${a + b + 1}/${d}`], [`Same denominator: add the numerators.`, `${a} + ${b} = ${a + b}, so ${a + b}/${d}.`], (k) => `${a + b}/${d + k}`);
    },
    (rng) => {
      const d = rng.pick([4, 6, 8]);
      const a = rng.int(1, d - 2);
      const b = rng.int(1, d - 1 - a);
      return mk(`A pizza has ${d} equal slices. Ada eats ${a} slices and Bala eats ${b}. What fraction of the pizza did they eat together?`, `${a + b}/${d}`, [`${a}/${d}`, `${a + b}/${2 * d}`, `${d - a - b}/${d}`], [`${a}/${d} + ${b}/${d} = ${a + b}/${d}.`], (k) => `${a + b}/${d + k}`);
    },
  ],
  "5|Adding 2- and 3-digit numbers without exchanging": [
    (rng) => {
      const a = rng.int(1, 6) * 100 + rng.int(0, 4) * 10 + rng.int(0, 4);
      const b = rng.int(1, 5) * 10 + rng.int(1, 5);
      return mk(`${a} + ${b} = ?`, S(a + b), [S(a + b + 10), S(a + b * 10), S(a + b - 1)], [`Add units, then tens; the hundreds stay.`, `= ${a + b}.`], (k) => S(a + b + k + 1));
    },
    (rng) => {
      const a = rng.int(1, 4) * 100 + rng.int(0, 4) * 10 + rng.int(0, 4);
      const b = rng.int(1, 4) * 100 + rng.int(0, 5) * 10 + rng.int(0, 5);
      return mk(`A school has ${a} pupils in the primary section and ${b} in the nursery section. How many pupils in all?`, S(a + b), [S(Math.abs(a - b)), S(a + b + 100), S(a + b - 10)], [`${a} + ${b} = ${a + b}.`], (k) => S(a + b + k + 1));
    },
  ],
  "5|Adding with exchanging (carrying)": [
    (rng) => {
      const a = rng.int(1, 4) * 100 + rng.int(1, 8) * 10 + rng.int(5, 9);
      const b = rng.int(1, 4) * 100 + rng.int(0, 8) * 10 + rng.int(5, 9);
      return mk(`A trader sold ${a} oranges on Monday and ${b} on Tuesday. How many oranges altogether?`, S(a + b), [S(a + b - 10), S(a + b + 100), S(Math.abs(a - b))], [`Add with carrying: ${a} + ${b} = ${a + b}.`], (k) => S(a + b + k + 1));
    },
  ],
  "5|Adding three 2-digit numbers": [
    (rng) => {
      const [a, b, d] = [rng.int(10, 60), rng.int(10, 60), rng.int(10, 60)];
      return mk(`Three classes have ${a}, ${b} and ${d} pupils. How many pupils in all?`, S(a + b + d), [S(a + b), S(a + b + d + 10), S(a + b + d - 1)], [`${a} + ${b} = ${a + b}; + ${d} = ${a + b + d}.`], (k) => S(a + b + d + k + 1));
    },
    (rng) => {
      const a = rng.int(11, 40);
      const b = 50 - a;
      const d = rng.int(11, 49);
      return mk(`Add smartly: ${a} + ${d} + ${b}`, S(50 + d), [S(a + b), S(50 + d + 10), S(a + d)], [`${a} + ${b} = 50 first.`, `50 + ${d} = ${50 + d}.`], (k) => S(50 + d + k + 1));
    },
  ],
  "5|Partial sum method": [
    (rng) => {
      const a = rng.int(21, 89);
      const b = rng.int(11, 89);
      const t = Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10;
      const u = (a % 10) + (b % 10);
      return mk(`Partial sums: ${a} + ${b}. Tens: ${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${t}. Units: ${a % 10} + ${b % 10} = ${u}. Total = ?`, S(t + u), [S(t), S(t + u + 10), `${t}${u}`], [`${t} + ${u} = ${t + u}.`], (k) => S(t + u + k + 1));
    },
    (rng) => {
      const a = rng.int(120, 480);
      const b = rng.int(110, 480);
      const h = Math.floor(a / 100) * 100 + Math.floor(b / 100) * 100;
      return mk(`In the partial sum method for ${a} + ${b}, what is the hundreds part?`, S(h), [S(h / 100), S(a + b), S(h + 100)], [`${Math.floor(a / 100) * 100} + ${Math.floor(b / 100) * 100} = ${h}.`], (k) => S(h + 10 * k));
    },
  ],
  "5|Real-life addition": [
    (rng) => {
      const a = rng.int(100, 400);
      const b = rng.int(100, 400);
      return mk(`A shop sold ₦${a} of bread and ₦${b} of milk. How much money did the shop get?`, `₦${a + b}`, [`₦${Math.abs(a - b)}`, `₦${a + b + 100}`, `₦${a + b - 1}`], [`₦${a} + ₦${b} = ₦${a + b}.`], (k) => `₦${a + b + k + 1}`);
    },
    (rng) => {
      const a = rng.int(150, 450);
      const b = rng.int(10, 99);
      return mk(`A bus travelled ${a} km on the first day and ${b} km more on the second day than on the first. How far did it travel on the second day?`, `${a + b} km`, [`${a} km`, `${2 * a + b} km`, `${a - b} km`], [`Second day = ${a} + ${b}.`, `= ${a + b} km.`], (k) => `${a + b + k} km`);
    },
  ],
  "6|Subtracting without regrouping": [
    (rng) => {
      const a = rng.int(5, 9) * 100 + rng.int(5, 9) * 10 + rng.int(5, 9);
      const b = rng.int(1, 4) * 100 + rng.int(0, 5) * 10 + rng.int(0, 5);
      return mk(`What is the difference between ${a} and ${b}?`, S(a - b), [S(a + b), S(a - b + 100), S(a - b - 10)], [`${a} − ${b}: units, tens, hundreds.`, `= ${a - b}.`], (k) => S(a - b + k + 1));
    },
  ],
  "6|Subtracting with regrouping": [
    (rng) => {
      const a = rng.int(5, 9) * 100 + rng.int(0, 3) * 10 + rng.int(0, 3);
      const b = rng.int(1, 3) * 100 + rng.int(4, 9) * 10 + rng.int(4, 9);
      return mk(`A farmer had ${a} eggs and sold ${b}. How many are left?`, S(a - b), [S(a + b), S(a - b + 100), S(a - b + 10)], [`Regroup where the top digit is smaller.`, `${a} − ${b} = ${a - b}.`], (k) => S(a - b + k + 1));
    },
  ],
  "6|Real-life subtraction": [
    (rng) => {
      const a = rng.int(5, 10) * 100;
      const b = rng.int(110, a - 50);
      return mk(`${who(rng)} had ₦${a} and spent ₦${b}. How much is left?`, `₦${a - b}`, [`₦${a + b}`, `₦${a - b + 100}`, `₦${b}`], [`₦${a} − ₦${b} = ₦${a - b}.`], (k) => `₦${a - b + k + 1}`);
    },
    (rng) => {
      const a = rng.int(300, 900);
      const b = rng.int(100, a - 50);
      return mk(`A school needs ${a} chairs. It has ${b}. How many more chairs are needed?`, S(a - b), [S(a + b), S(b), S(a - b + 10)], [`More needed = ${a} − ${b}.`, `= ${a - b}.`], (k) => S(a - b + k + 1));
    },
  ],
  "7|Adding fractions with the same denominator": [
    (rng) => {
      const d = rng.int(6, 12);
      const a = rng.int(1, 2);
      const b = rng.int(1, 2);
      const e = rng.int(1, d - a - b - 1);
      return mk(`${a}/${d} + ${b}/${d} + ${e}/${d} = ?`, `${a + b + e}/${d}`, [`${a + b + e}/${3 * d}`, `${a + b}/${d}`, `${a + b + e + 1}/${d}`], [`Add the numerators: ${a} + ${b} + ${e} = ${a + b + e}.`, `${a + b + e}/${d}.`], (k) => `${a + b + e}/${d + k}`);
    },
    (rng) => {
      const d = rng.pick([4, 6, 8, 10]);
      const a = rng.int(1, d / 2 - 1);
      return mk(`${a}/${d} + ${d - a}/${d} = ?`, "1 (a whole)", [`${d}/${2 * d}`, `${a}/${d}`, "0"], [`${a} + ${d - a} = ${d}, so ${d}/${d} = 1.`], (k) => `${k + 1}/${d}`);
    },
  ],
  "7|Subtracting fractions with the same denominator": [
    (rng) => {
      const d = rng.int(5, 12);
      const a = rng.int(3, d - 1);
      const b = rng.int(1, a - 1);
      return mk(`${a}/${d} − ${b}/${d} = ?`, `${a - b}/${d}`, [`${a - b}/${2 * d}`, `${a + b}/${d}`, `${a - b + 1}/${d}`], [`Same denominator: subtract the numerators.`, `${a} − ${b} = ${a - b}.`], (k) => `${a - b}/${d + k}`);
    },
    (rng) => {
      const d = rng.pick([4, 5, 6, 8]);
      const a = rng.int(1, d - 1);
      return mk(`1 − ${a}/${d} = ?`, `${d - a}/${d}`, [`${a}/${d}`, `${1 - a}/${d}`, `${d - a}/${2 * d}`], [`1 whole = ${d}/${d}.`, `${d}/${d} − ${a}/${d} = ${d - a}/${d}.`], (k) => `${d - a}/${d + k}`);
    },
  ],
  "7|Real-life problems on fractions": [
    (rng) => {
      const d = rng.pick([4, 5, 6, 8]);
      const a = rng.int(1, d - 1);
      return mk(`Mother cut a yam into ${d} equal pieces and cooked ${a}. What fraction is left?`, `${d - a}/${d}`, [`${a}/${d}`, `${d}/${d - a}`, `${d - a}/${a}`], [`Whole = ${d}/${d}.`, `${d}/${d} − ${a}/${d} = ${d - a}/${d}.`], (k) => `${d - a}/${d + k}`);
    },
    (rng) => {
      const d = rng.pick([3, 4, 5]);
      const k = rng.int(2, 8);
      const n = d * k;
      return mk(`A class of ${n} pupils: 1/${d} wear glasses. How many do NOT wear glasses?`, S(n - k), [S(k), S(n), S(n - d)], [`1/${d} of ${n} = ${k}.`, `${n} − ${k} = ${n - k}.`], (j) => S(n - k + j));
    },
  ],
};

const ch8to11: ExtraMakers = {
  "8|Multiplication tables 2 to 9": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      return mk(`□ × ${a} = ${a * b}`, S(b), [S(a), S(a * b - a), S(b + 1)], [`Which number times ${a} gives ${a * b}?`, `${b} × ${a} = ${a * b}.`], (k) => S(b + k + 1));
    },
    (rng) => {
      const n = rng.int(2, 9);
      const [thing, each, part] = rng.pick([["spider", 8, "legs"], ["chair", 4, "legs"], ["tricycle", 3, "wheels"], ["hand", 5, "fingers"]] as const);
      return mk(`One ${thing} has ${each} ${part}. How many ${part} do ${n} ${thing}s have?`, S(each * n), [S(each + n), S(each * (n - 1)), S(each * (n + 1))], [`${n} × ${each} = ${each * n}.`], (k) => S(each * n + k + 1));
    },
  ],
  "8|Multiplying a 2-digit number by a 1-digit number": [
    (rng) => {
      const a = rng.int(12, 49);
      const b = rng.int(2, 9);
      return mk(`A crate holds ${a} bottles. How many bottles are in ${b} crates?`, S(a * b), [S(a + b), S(a * b + 10), S(a * b - b)], [`${a} × ${b} = ${a * b}.`], (k) => S(a * b + k));
    },
    (rng) => {
      const t = rng.int(1, 4);
      const u = rng.int(1, 9);
      const b = rng.int(2, 9);
      const a = 10 * t + u;
      return mk(`Work out ${a} × ${b} by splitting: ${10 * t} × ${b} + ${u} × ${b}.`, S(a * b), [S(10 * t * b + u), S(t * b + u * b), S(a * b + b)], [`${10 * t} × ${b} = ${10 * t * b}; ${u} × ${b} = ${u * b}.`, `${10 * t * b} + ${u * b} = ${a * b}.`], (k) => S(a * b + k));
    },
  ],
  "8|Multiplying three 1-digit numbers": [
    (rng) => {
      const [a, b, d] = [rng.int(2, 6), rng.int(2, 5), rng.int(2, 5)];
      return mk(`${a} × ${b} × ${d} = ?`, S(a * b * d), [S(a + b + d), S(a * b + d), S(a * b * d + a)], [`${a} × ${b} = ${a * b}.`, `${a * b} × ${d} = ${a * b * d}.`], (k) => S(a * b * d + k));
    },
    (rng) => {
      const boxes = rng.int(2, 5);
      const packs = rng.int(2, 5);
      const each = rng.int(2, 6);
      return mk(`There are ${boxes} boxes. Each box has ${packs} packets, and each packet has ${each} biscuits. How many biscuits?`, S(boxes * packs * each), [S(boxes + packs + each), S(boxes * packs), S(packs * each)], [`${boxes} × ${packs} = ${boxes * packs} packets.`, `${boxes * packs} × ${each} = ${boxes * packs * each}.`], (k) => S(boxes * packs * each + k));
    },
  ],
  "8|The distributive rule": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const d = rng.int(2, 9);
      return mk(`${a} × (${b} + ${d}) = ${a} × ${b} + ${a} × □. What is □?`, S(d), [S(b), S(a), S(b + d)], [`The distributive rule: a × (b + c) = a × b + a × c.`, `□ = ${d}.`], (k) => S(d + k + 1));
    },
    (rng) => {
      const a = rng.int(3, 9);
      const n = rng.int(11, 19);
      return mk(`Use 10 + ${n - 10} to work out ${a} × ${n}.`, S(a * n), [S(a * 10 + (n - 10)), S(a + n), S(a * n + a)], [`${a} × 10 = ${a * 10}; ${a} × ${n - 10} = ${a * (n - 10)}.`, `${a * 10} + ${a * (n - 10)} = ${a * n}.`], (k) => S(a * n + k));
    },
  ],
  "9|Dividing a 2-digit number by a 1-digit number (no remainder)": [
    (rng) => {
      const b = rng.int(2, 9);
      const q = rng.int(2, 11);
      const n = b * q;
      return mk(`Share ${n} oranges equally among ${b} children. How many does each get?`, S(q), [S(n - b), S(q + 1), S(b)], [`${n} ÷ ${b} = ${q}.`, `Check: ${q} × ${b} = ${n}.`], (k) => S(q + k + 1));
    },
    (rng) => {
      const b = rng.int(2, 9);
      const q = rng.int(2, 11);
      const n = b * q;
      return mk(`How many groups of ${b} can be made from ${n}?`, S(q), [S(n + b), S(q - 1), S(n)], [`${n} ÷ ${b} = ${q} groups.`], (k) => S(q + k + 1));
    },
  ],
  "9|Factors of whole numbers up to 48": [
    (rng) => {
      const n = rng.pick([12, 18, 20, 24, 30, 36, 40, 48]);
      const fs = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0);
      const not = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x !== 0 && x > 1);
      const pickNot = rng.pick(not);
      return mk(`Which is NOT a factor of ${n}?`, S(pickNot), rng.shuffle(fs.filter((x) => x > 1 && x < n)).slice(0, 3).map(S), [`Factors of ${n}: ${fs.join(", ")}.`, `${pickNot} does not divide ${n} exactly.`], (k) => S(pickNot + n * k));
    },
    (rng) => {
      const n = rng.pick([6, 8, 10, 12, 15, 16, 18, 20]);
      const fs = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0);
      return mk(`How many factors does ${n} have?`, S(fs.length), [S(fs.length - 1), S(fs.length + 1), S(n / 2)], [`Factors: ${fs.join(", ")}.`, `That is ${fs.length} factors.`], (k) => S(fs.length + k + 1));
    },
  ],
  "10|Finding missing numbers": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      return mk(`${a} × □ = ${a * b}`, S(b), [S(a * b - a), S(a), S(b + 1)], [`□ = ${a * b} ÷ ${a}.`, `= ${b}.`], (k) => S(b + k + 1));
    },
    (rng) => {
      const b = rng.int(100, 400);
      const d = rng.int(100, 400);
      return mk(`□ − ${b} = ${d}`, S(b + d), [S(Math.abs(d - b)), S(d), S(b + d + 10)], [`Add back: ${d} + ${b}.`, `□ = ${b + d}.`], (k) => S(b + d + k + 1));
    },
  ],
  "10|Open sentences in real life": [
    (rng) => {
      const each = rng.int(3, 9);
      const n = rng.int(3, 9);
      return mk(`${who(rng)} shared some pencils equally among ${n} friends. Each got ${each}. How many pencils were there?`, S(each * n), [S(each + n), S(each), S(each * n - n)], [`□ ÷ ${n} = ${each}.`, `□ = ${each} × ${n} = ${each * n}.`], (k) => S(each * n + k));
    },
    (rng) => {
      const a = rng.int(120, 300);
      const b = rng.int(50, 200);
      return mk(`A trader had some bags of rice. She sold ${b} and has ${a} left. How many did she have at first?`, S(a + b), [S(a - b < 0 ? b - a : a - b), S(a), S(a + b + 10)], [`□ − ${b} = ${a}.`, `□ = ${a + b}.`], (k) => S(a + b + k + 1));
    },
  ],
  "11|Changing naira to kobo and kobo to naira": [
    (rng) => {
      const n = rng.int(2, 20);
      return mk(`How many kobo are in ₦${n}?`, `${n * 100}k`, [`${n * 10}k`, `${n}k`, `${n * 1000}k`], [`₦1 = 100k.`, `${n} × 100 = ${n * 100}k.`], (k) => `${n * 100 + k}k`);
    },
    (rng) => {
      const n = rng.int(2, 15);
      const k = rng.pick([25, 50, 75]);
      return mk(`Write ₦${n} and ${k}k in kobo.`, `${n * 100 + k}k`, [`${n + k}k`, `${n * 10 + k}k`, `${n}${k}0k`], [`₦${n} = ${n * 100}k.`, `${n * 100} + ${k} = ${n * 100 + k}k.`], (j) => `${n * 100 + k + j}k`);
    },
  ],
  "11|Adding and subtracting money": [
    (rng) => {
      const a = rng.int(20, 150);
      const b = rng.int(20, 150);
      const d = rng.int(10, 100);
      return mk(`Add: ₦${a} + ₦${b} + ₦${d}`, `₦${a + b + d}`, [`₦${a + b}`, `₦${a + b + d + 10}`, `₦${a + d}`], [`₦${a} + ₦${b} = ₦${a + b}; + ₦${d} = ₦${a + b + d}.`], (k) => `₦${a + b + d + k}`);
    },
    (rng) => {
      const a = rng.int(150, 500);
      const b = rng.int(50, a - 20);
      return mk(`₦${a} − ₦${b} = ?`, `₦${a - b}`, [`₦${a + b}`, `₦${a - b + 10}`, `₦${a - b - 1}`], [`= ₦${a - b}.`], (k) => `₦${a - b + k + 1}`);
    },
  ],
  "11|Multiplying money (up to ₦200)": [
    (rng) => {
      const p = rng.int(5, 40);
      const n = rng.int(2, Math.max(2, Math.floor(200 / p)));
      return mk(`One mango costs ₦${p}. How much do ${n} mangoes cost?`, `₦${p * n}`, [`₦${p + n}`, `₦${p * n + p}`, `₦${p * (n - 1)}`], [`₦${p} × ${n} = ₦${p * n}.`], (k) => `₦${p * n + k}`);
    },
    (rng) => {
      const p = rng.int(10, 50);
      return mk(`A pen costs ₦${p}. What do 4 pens cost?`, `₦${4 * p}`, [`₦${p + 4}`, `₦${3 * p}`, `₦${2 * p}`], [`₦${p} × 4 = ₦${4 * p}.`], (k) => `₦${4 * p + k}`);
    },
  ],
  "11|Shopping": [
    (rng) => {
      const a = rng.int(20, 60);
      const n = rng.int(2, 3);
      const paid = 200;
      const cost = a * n;
      return mk(`${who(rng)} buys ${n} exercise books at ₦${a} each and pays with ₦${paid}. What is the change?`, `₦${paid - cost}`, [`₦${cost}`, `₦${paid - a}`, `₦${paid - cost + 10}`], [`Cost = ${n} × ₦${a} = ₦${cost}.`, `Change = ₦${paid} − ₦${cost} = ₦${paid - cost}.`], (k) => `₦${paid - cost + k + 1}`);
    },
    (rng) => {
      const items = [rng.int(20, 50), rng.int(20, 50), rng.int(10, 40)];
      const total = items[0] + items[1] + items[2];
      return mk(`A bill: rice ₦${items[0]}, beans ₦${items[1]}, oil ₦${items[2]}. What is the total?`, `₦${total}`, [`₦${items[0] + items[1]}`, `₦${total + 10}`, `₦${total - 1}`], [`Add the three prices: ₦${total}.`], (k) => `₦${total + k + 1}`);
    },
  ],
};

const ch12to19: ExtraMakers = {
  "12|Measuring with non-standard units": [
    facts([
      { q: "Why do two pupils get different answers when they measure a desk in hand spans?", a: "Their hand spans are different sizes", w: ["The desk changes length", "One of them cannot count", "Hand spans are always equal"] },
      { q: "Which is a non-standard unit of length?", a: "a footstep", w: ["a metre", "a centimetre", "a kilometre"] },
      { q: "Why do we use standard units like the metre?", a: "So everybody gets the same answer", w: ["Because hands are too small", "To make measuring slower", "Because footsteps are illegal"] },
    ]),
    (rng) => {
      const a = rng.int(6, 15);
      const b = rng.int(2, a - 2);
      return mk(`A table is ${a} hand spans long and a stool is ${b} hand spans long. How much longer is the table?`, `${a - b} hand spans`, [`${a + b} hand spans`, `${a} hand spans`, `${a - b + 1} hand spans`], [`${a} − ${b} = ${a - b}.`], (k) => `${a - b + k + 1} hand spans`);
    },
  ],
  "12|Metres and centimetres": [
    (rng) => {
      const cm = rng.int(1, 9) * 100 + rng.pick([0, 50]);
      return mk(`Change ${cm} cm to metres and centimetres.`, `${Math.floor(cm / 100)} m ${cm % 100} cm`, [`${cm / 10} m`, `${Math.floor(cm / 100) + 1} m ${cm % 100} cm`, `${cm} m`], [`100 cm = 1 m.`, `${cm} cm = ${Math.floor(cm / 100)} m ${cm % 100} cm.`], (k) => `${Math.floor(cm / 100)} m ${(cm % 100) + k} cm`);
    },
    facts([
      { q: "Which is longer: 1 m or 90 cm?", a: "1 m", w: ["90 cm", "They are equal", "Cannot tell"], why: "1 m = 100 cm." },
      { q: "Which unit is best for the length of a pencil?", a: "centimetres", w: ["metres", "kilometres", "litres"] },
      { q: "Which unit is best for the length of a football field?", a: "metres", w: ["centimetres", "grams", "litres"] },
    ]),
  ],
  "12|Adding and subtracting lengths": [
    (rng) => {
      const a = rng.int(20, 80);
      const b = rng.int(20, 80);
      return mk(`A ribbon ${a} cm long is joined to one ${b} cm long. How long is it now in m and cm?`, `${Math.floor((a + b) / 100)} m ${(a + b) % 100} cm`, [`${a + b} m`, `${Math.floor((a + b) / 100) + 1} m ${(a + b) % 100} cm`, `0 m ${Math.abs(a - b)} cm`], [`${a} + ${b} = ${a + b} cm.`, `= ${Math.floor((a + b) / 100)} m ${(a + b) % 100} cm.`], (k) => `${Math.floor((a + b) / 100)} m ${((a + b) % 100) + k} cm`);
    },
    (rng) => {
      const m = rng.int(3, 9);
      const cut = rng.int(30, 90);
      const left = m * 100 - cut;
      return mk(`${cut} cm is cut from a ${m} m rope. How much rope is left?`, `${Math.floor(left / 100)} m ${left % 100} cm`, [`${m - 1} m ${cut} cm`, `${m} m ${cut} cm`, `${left} m`], [`${m} m = ${m * 100} cm.`, `${m * 100} − ${cut} = ${left} cm = ${Math.floor(left / 100)} m ${left % 100} cm.`], (k) => `${Math.floor(left / 100)} m ${(left % 100) + k} cm`);
    },
  ],
  "13|Perimeter of squares and rectangles": [
    (rng) => {
      const p = rng.int(3, 15) * 4;
      return mk(`A square has a perimeter of ${p} cm. How long is one side?`, `${p / 4} cm`, [`${p / 2} cm`, `${p} cm`, `${p - 4} cm`], [`A square has 4 equal sides.`, `${p} ÷ 4 = ${p / 4} cm.`], (k) => `${p / 4 + k} cm`);
    },
    (rng) => {
      const l = rng.int(5, 15);
      const w = rng.int(2, l - 1);
      const p = 2 * (l + w);
      return mk(`A rectangle has perimeter ${p} cm and length ${l} cm. Find its width.`, `${w} cm`, [`${p - l} cm`, `${p / 2} cm`, `${w + 1} cm`], [`Length + width = ${p} ÷ 2 = ${l + w}.`, `Width = ${l + w} − ${l} = ${w} cm.`], (k) => `${w + k + 1} cm`);
    },
  ],
  "13|Perimeter of triangles and regular shapes": [
    (rng) => {
      const [a, b, d] = [rng.int(3, 12), rng.int(3, 12), rng.int(3, 12)];
      const sides = [a, b, Math.min(d, a + b - 1)];
      const p = sides[0] + sides[1] + sides[2];
      return mk(`A triangle has sides ${sides.join(" cm, ")} cm. Find its perimeter.`, `${p} cm`, [`${sides[0] * sides[1]} cm`, `${p - sides[2]} cm`, `${p + 1} cm`], [`Add the three sides: ${sides.join(" + ")} = ${p} cm.`], (k) => `${p + k + 1} cm`);
    },
    (rng) => {
      const s = rng.int(3, 12);
      const shape = rng.pick([["pentagon", 5], ["hexagon", 6], ["octagon", 8]] as const);
      return mk(`A regular ${shape[0]} has sides of ${s} cm. Find its perimeter.`, `${s * shape[1]} cm`, [`${s * 4} cm`, `${s + shape[1]} cm`, `${s * (shape[1] - 1)} cm`], [`${shape[0] === "octagon" ? "An" : "A"} ${shape[0]} has ${shape[1]} equal sides.`, `${shape[1]} × ${s} = ${s * shape[1]} cm.`], (k) => `${s * shape[1] + k} cm`);
    },
  ],
  "13|Real-life problems on perimeter": [
    (rng) => {
      const l = rng.int(10, 30);
      const w = rng.int(5, 20);
      return mk(`A garden is ${l} m long and ${w} m wide. How much fencing goes round it?`, `${2 * (l + w)} m`, [`${l * w} m`, `${l + w} m`, `${2 * l + w} m`], [`Perimeter = 2 × (${l} + ${w}).`, `= ${2 * (l + w)} m.`], (k) => `${2 * (l + w) + k} m`);
    },
    (rng) => {
      const s = rng.int(5, 20);
      const laps = rng.int(2, 4);
      return mk(`${who(rng)} runs ${laps} times round a square field of side ${s} m. How far is that?`, `${4 * s * laps} m`, [`${4 * s} m`, `${s * laps} m`, `${s * s * laps} m`], [`One lap = 4 × ${s} = ${4 * s} m.`, `${laps} laps = ${4 * s * laps} m.`], (k) => `${4 * s * laps + k} m`);
    },
  ],
  "14|Area by counting unit squares": [
    (rng) => {
      const w = rng.int(2, 6);
      const h = rng.int(2, 5);
      return mk(`A floor has ${h} rows of tiles with ${w} square tiles in each row. How many tiles cover it?`, S(w * h), [S(w + h), S(2 * (w + h)), S(w * h + w)], [`${h} × ${w} = ${w * h} tiles.`], (k) => S(w * h + k));
    },
    (rng) => {
      const full = rng.int(5, 12);
      const halves = rng.int(1, 4) * 2;
      return mk(`A shape covers ${full} full squares and ${halves} half squares. Find its area in squares.`, S(full + halves / 2), [S(full + halves), S(full), S(full + halves / 2 + 1)], [`${halves} halves = ${halves / 2} wholes.`, `${full} + ${halves / 2} = ${full + halves / 2}.`], (k) => S(full + halves / 2 + k + 1));
    },
  ],
  "14|Area of squares and rectangles by formula": [
    (rng) => {
      const s = rng.int(2, 12);
      return mk(`A square has sides of ${s} cm. Find its area.`, `${s * s} cm²`, [`${4 * s} cm²`, `${2 * s} cm²`, `${s * s + s} cm²`], [`Area = side × side.`, `${s} × ${s} = ${s * s} cm².`], (k) => `${s * s + k} cm²`);
    },
    (rng) => {
      const l = rng.int(4, 12);
      const w = rng.int(2, 9);
      return mk(`A rectangle has area ${l * w} cm² and length ${l} cm. Find its width.`, `${w} cm`, [`${l * w - l} cm`, `${l} cm`, `${w + 1} cm`], [`Width = area ÷ length.`, `${l * w} ÷ ${l} = ${w} cm.`], (k) => `${w + k + 1} cm`);
    },
  ],
  "15|Reading the time on a clock": [
    (rng) => {
      const h = rng.int(1, 11);
      const m = rng.pick([15, 30, 45]);
      const name = m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : `quarter to ${h + 1}`;
      return mk(`How do we write ${name} in figures?`, `${h}:${m}`, [`${h}:${m === 15 ? 45 : m === 45 ? 15 : "00"}`, `${h + 1}:${m}`, `${m}:${h < 10 ? "0" + h : h}`], [`${name} = ${m} minutes after ${h}.`, `${h}:${m}.`], (k) => `${h}:${m + k}`);
    },
  ],
  "15|Days, weeks, months and the calendar": [
    (rng) => {
      const w = rng.int(2, 8);
      const d = rng.int(1, 6);
      return mk(`How many days are in ${w} weeks and ${d} days?`, S(7 * w + d), [S(w * d), S(5 * w + d), S(7 * w)], [`${w} × 7 = ${7 * w}.`, `${7 * w} + ${d} = ${7 * w + d} days.`], (k) => S(7 * w + d + k + 1));
    },
  ],
  "15|Reading dates and planning events": [
    (rng) => {
      const start = rng.int(1, 18);
      const n = rng.int(3, 10);
      const M = rng.pick(["March", "June", "October"]);
      return mk(`A school trip starts on ${start} ${M} and lasts ${n} days. On what date does it end?`, `${start + n - 1} ${M}`, [`${start + n} ${M}`, `${start + n + 1} ${M}`, `${n} ${M}`], [`Day 1 is ${start} ${M}.`, `Day ${n} is ${start + n - 1} ${M}.`], (k) => `${start + n + k + 1} ${M}`);
    },
    facts([
      { q: "Which month has 28 days (29 in a leap year)?", a: "February", w: ["January", "April", "June"] },
      { q: "How many days are in September?", a: "30", w: ["31", "28", "29"] },
      { q: "If today is Friday 5th, what date is next Friday?", a: "12th", w: ["11th", "13th", "6th"] },
    ]),
  ],
  "16|Grams and kilograms": [
    (rng) => {
      const kg = rng.int(1, 9);
      const g = rng.pick([0, 250, 500, 750]);
      return mk(`Change ${kg} kg ${g} g to grams.`, `${kg * 1000 + g} g`, [`${kg * 100 + g} g`, `${kg + g} g`, `${kg * 1000 + g + 1000} g`], [`1 kg = 1,000 g.`, `${kg * 1000} + ${g} = ${kg * 1000 + g} g.`], (k) => `${kg * 1000 + g + 10 * k} g`);
    },
  ],
  "16|Comparing and calculating weights": [
    (rng) => {
      const a = rng.int(2, 9) * 100;
      const b = rng.int(1, 9) * 100;
      return mk(`A bag of sugar weighs ${a} g and a bag of salt weighs ${b} g. What is their total weight?`, `${a + b} g`, [`${Math.abs(a - b)} g`, `${a + b} kg`, `${a + b + 100} g`], [`${a} + ${b} = ${a + b} g.`], (k) => `${a + b + 10 * k} g`);
    },
    (rng) => {
      const each = rng.int(2, 9) * 50;
      const n = rng.int(2, 6);
      return mk(`One tin of tomato weighs ${each} g. How much do ${n} tins weigh?`, `${each * n} g`, [`${each + n} g`, `${each * (n - 1)} g`, `${each * n} kg`], [`${each} × ${n} = ${each * n} g.`], (k) => `${each * n + 10 * k} g`);
    },
  ],
  "17|The litre": [
    (rng) => {
      const l = rng.int(2, 10);
      const n = rng.int(2, 6);
      return mk(`A bucket holds ${l} litres. How many litres do ${n} buckets hold?`, `${l * n} litres`, [`${l + n} litres`, `${l * (n - 1)} litres`, `${l} litres`], [`${l} × ${n} = ${l * n} litres.`], (k) => `${l * n + k} litres`);
    },
  ],
  "17|Measuring with a graduated cylinder": [
    (rng) => {
      const a = rng.int(2, 8) * 50;
      const b = rng.int(1, 5) * 50;
      return mk(`A measuring cylinder shows ${a} ml. ${b} ml more water is added. What does it show now?`, `${a + b} ml`, [`${Math.abs(a - b)} ml`, `${a} ml`, `${a + b + 50} ml`], [`${a} + ${b} = ${a + b} ml.`], (k) => `${a + b + 10 * k} ml`);
    },
  ],
  "18|Lines of symmetry": [
    facts([
      { q: "How many lines of symmetry does a square have?", a: "4", w: ["2", "1", "0"] },
      { q: "How many lines of symmetry does a rectangle (not a square) have?", a: "2", w: ["4", "1", "0"] },
      { q: "Which letter has a line of symmetry?", a: "A", w: ["F", "G", "R"] },
      { q: "How many lines of symmetry does an equilateral triangle have?", a: "3", w: ["1", "2", "0"] },
    ]),
    facts([
      { q: "A line of symmetry divides a shape into two halves that:", a: "match exactly when folded", w: ["are different sizes", "are always triangles", "do not touch"] },
      { q: "Which has no line of symmetry?", a: "the letter F", w: ["the letter H", "a circle", "a square"] },
      { q: "How many lines of symmetry does a circle have?", a: "very many (endless)", w: ["1", "2", "4"] },
    ]),
  ],
  "18|Properties of squares, rectangles and triangles": [
    facts([
      { q: "Which shape has 4 equal sides and 4 right angles?", a: "square", w: ["rectangle", "triangle", "kite"] },
      { q: "In a rectangle, the opposite sides are:", a: "equal", w: ["all different", "curved", "joined at one point"] },
      { q: "How many angles does a triangle have?", a: "3", w: ["4", "2", "5"] },
    ]),
    facts([
      { q: "A triangle with all 3 sides equal is called:", a: "equilateral", w: ["isosceles", "scalene", "right-angled"] },
      { q: "A triangle with 2 equal sides is called:", a: "isosceles", w: ["equilateral", "scalene", "square"] },
      { q: "How many right angles does a rectangle have?", a: "4", w: ["2", "1", "0"] },
    ]),
  ],
  "18|Curves and straight lines": [
    facts([
      { q: "Which shape is made of only curved lines?", a: "circle", w: ["square", "triangle", "rectangle"] },
      { q: "Which letter is made of only straight lines?", a: "E", w: ["S", "C", "O"] },
      { q: "Which has both curved and straight lines?", a: "the letter D", w: ["the letter L", "the letter O", "a square"] },
    ]),
    facts([
      { q: "The edge of a ruler is a:", a: "straight line", w: ["curve", "circle", "zigzag curve"] },
      { q: "The rim of a cup is a:", a: "curve", w: ["straight line", "square", "triangle"] },
      { q: "Which number is made of only straight lines?", a: "4", w: ["3", "8", "0"] },
    ]),
  ],
  "19|Reading pictograms": [
    (rng) => {
      const key = rng.pick([2, 5, 10]);
      const n = rng.int(2, 6);
      return mk(`In a pictogram, ⭐ = ${key} pupils. Ada's row has ${row("⭐", n)}. How many pupils?`, S(key * n), [S(n), S(key + n), S(key * (n + 1))], [`${n} stars × ${key} = ${key * n}.`], (k) => S(key * n + k));
    },
  ],
  "19|The mode": [
    (rng) => {
      const base = rng.int(2, 9);
      const others = [base + 1, base + 2, base - 1].filter((v) => v > 0);
      const data = rng.shuffle([base, base, base, ...others]);
      return mk(`Find the mode of: ${data.join(", ")}`, S(base), others.map(S), [`The mode is the number that appears most often.`, `${base} appears 3 times.`], (k) => S(base + k + 3));
    },
    facts([
      { q: "The mode of a set of data is the value that:", a: "occurs most often", w: ["is the biggest", "is in the middle", "is the smallest"] },
      { q: "Shoe sizes in a class: 3, 4, 4, 5, 4, 3. The mode is:", a: "4", w: ["3", "5", "6"] },
      { q: "Favourite colours: red 5, blue 8, green 3. The modal colour is:", a: "blue", w: ["red", "green", "none"] },
    ]),
  ],
};

export const P3_EXTRA: ExtraMakers = { ...ch1to3, ...ch4to7, ...ch8to11, ...ch12to19 };
