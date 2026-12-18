// src/lib/class-practice/syllabus/p2-extra.ts
// More kinds of question for Primary 2 (NERDC scheme, 21 chapters), so every
// unit has at least three. SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { facts, mk, words } from "./jss1";
import { NAMES, PEOPLE, THINGS, row } from "./primary-kit";

const who = (rng: Rng) => rng.pick(PEOPLE);
const pair = (rng: Rng) => {
  const a = rng.pick(PEOPLE);
  let b = rng.pick(PEOPLE);
  while (b === a) b = rng.pick(PEOPLE);
  return [a, b] as const;
};
const S = String;
/** Four different numbers in lo..hi, including n, in random order. */
function spread(rng: Rng, n: number, lo: number, hi: number): number[] {
  const out = [n];
  while (out.length < 4) {
    const v = rng.int(lo, hi);
    if (!out.includes(v)) out.push(v);
  }
  return rng.shuffle(out);
}

const ch1to3: ExtraMakers = {
  "1|Counting numbers 1–300": [
    (rng) => {
      const n = rng.int(20, 299);
      const after = rng.int(0, 1) === 0;
      const ans = after ? n + 1 : n - 1;
      return mk(`What number comes just ${after ? "after" : "before"} ${n}?`, S(ans), [S(after ? n - 1 : n + 1), S(n), S(after ? n + 10 : n - 10)], [`Count ${after ? "on" : "back"} one from ${n}.`, `${ans}.`], (k) => S(ans + k + 2));
    },
  ],
  "1|Reading and writing numbers in figures and words": [
    (rng) => {
      const n = rng.int(101, 300);
      return mk(`Write ${n} in words.`, words(n), [words(n + 10), words(n - 1), words(Number(String(n).split("").reverse().join("")) || n + 2)], [`${n} = ${Math.floor(n / 100)} hundred and ${n % 100}.`, `In words: ${words(n)}.`], (k) => words(n + k + 2));
    },
    (rng) => {
      const n = rng.int(101, 300);
      const h = Math.floor(n / 100);
      const t = Math.floor((n % 100) / 10);
      const u = n % 10;
      return mk(`Write "${words(n)}" in figures.`, S(n), [`${h}0${t}${u}`, S(h * 100 + u * 10 + t === n ? n + 1 : h * 100 + u * 10 + t), S(n + 100 > 300 ? n - 100 : n + 100)], [`${words(n)} = ${h} hundreds, ${t} tens, ${u} units.`, `= ${n}.`], (k) => S(n + k));
    },
  ],
  "1|Skip counting in 2s, 3s and 10s": [
    (rng) => {
      const by = rng.pick([2, 3, 10]);
      const n = rng.int(2, 8);
      return mk(`Count in ${by}s from 0. What is the ${n}th number after 0?`, S(by * n), [S(by * n + by), S(by * (n - 1)), S(by + n)], [`${Array.from({ length: n }, (_, i) => by * (i + 1)).join(", ")}.`, `The ${n}th is ${by * n}.`], (k) => S(by * n + k));
    },
    (rng) => {
      const by = rng.pick([2, 3, 10]);
      const start = by * rng.int(1, 20);
      const seq = [start, start + by, start + 2 * by, start + 3 * by];
      const gap = rng.int(1, 2);
      const shown = seq.map((v, i) => (i === gap ? "□" : S(v))).join(", ");
      return mk(`Fill the gap: ${shown}`, S(seq[gap]), [S(seq[gap] + 1), S(seq[gap] - 1), S(seq[gap] + by)], [`The numbers go up in ${by}s.`, `□ = ${seq[gap]}.`], (k) => S(seq[gap] + k + 2));
    },
  ],
  "1|Reverse counting": [
    (rng) => {
      const by = rng.pick([1, 2, 10]);
      const n = rng.int(30, 300);
      return mk(`Count back in ${by}s: ${n}, ${n - by}, ${n - 2 * by}, □`, S(n - 3 * by), [S(n - 3 * by + 1), S(n - 4 * by), S(n + by)], [`Take away ${by} each time.`, `${n - 2 * by} − ${by} = ${n - 3 * by}.`], (k) => S(n - 3 * by - k - 1));
    },
    (rng) => {
      const n = rng.int(5, 12);
      const from = rng.int(50, 300);
      return mk(`Count back ${n} from ${from}. Where do you stop?`, S(from - n), [S(from + n), S(from - n + 1), S(from - n - 1)], [`${from} − ${n} = ${from - n}.`], (k) => S(from - n + k + 2));
    },
  ],
  "1|Sorting and classifying objects": [
    (rng) => {
      const e1 = rng.pick(THINGS);
      let e2 = rng.pick(THINGS);
      while (e2 === e1) e2 = rng.pick(THINGS);
      const a = rng.int(2, 7);
      const b = rng.int(2, 7);
      const mix = rng.shuffle([...Array(a).fill(e1), ...Array(b).fill(e2)]).join(" ");
      return mk(`Sort these. How many more ${a >= b ? NAMES[e1] : NAMES[e2]} than ${a >= b ? NAMES[e2] : NAMES[e1]}? ${mix}`, S(Math.abs(a - b)), [S(a + b), S(Math.max(a, b)), S(Math.abs(a - b) + 1)], [`${NAMES[e1]}: ${a}; ${NAMES[e2]}: ${b}.`, `Difference = ${Math.abs(a - b)}.`], (k) => S(Math.abs(a - b) + k + 2));
    },
    facts([
      { q: "Which one does not belong? 2, 4, 7, 8", a: "7", w: ["2", "4", "8"], why: "The others are even numbers." },
      { q: "Which one does not belong? square, rectangle, circle, triangle", a: "circle", w: ["square", "rectangle", "triangle"], why: "A circle has no straight sides." },
      { q: "Which one does not belong? goat, cow, hen, mango", a: "mango", w: ["goat", "cow", "hen"], why: "The others are animals." },
      { q: "Which one does not belong? 10, 20, 35, 40", a: "35", w: ["10", "20", "40"], why: "The others are tens." },
    ]),
  ],
  "2|Hundreds, tens and units": [
    (rng) => {
      const h = rng.int(1, 4);
      const t = rng.int(0, 9);
      const u = rng.int(0, 9);
      return mk(`What number is ${h} hundreds, ${t} tens and ${u} units?`, S(100 * h + 10 * t + u), [S(100 * u + 10 * t + h), S(h + t + u), `${h}${t}0${u}`], [`${100 * h} + ${10 * t} + ${u}.`, `= ${100 * h + 10 * t + u}.`], (k) => S(100 * h + 10 * t + u + k));
    },
    (rng) => {
      const n = rng.int(100, 499);
      const h = Math.floor(n / 100);
      const t = Math.floor((n % 100) / 10);
      const u = n % 10;
      return mk(`Write ${n} in expanded form.`, `${h * 100} + ${t * 10} + ${u}`, [`${h} + ${t} + ${u}`, `${h * 100} + ${t} + ${u}`, `${h * 10} + ${t * 10} + ${u}`], [`${h} hundreds = ${h * 100}, ${t} tens = ${t * 10}, ${u} units = ${u}.`], (k) => `${h * 100} + ${t * 10} + ${u + k}`);
    },
  ],
  "2|Value of each digit (up to 500)": [
    (rng) => {
      const n = rng.int(100, 500);
      return mk(`In ${n}, what is the place of the middle digit?`, "tens", ["hundreds", "units", "thousands"], [`${n}: hundreds | tens | units.`, `The middle digit is in the tens place.`], (k) => `place ${k}`);
    },
    (rng) => {
      const n = rng.int(100, 499);
      const add = rng.pick([1, 10, 100]);
      return mk(`What is ${add} more than ${n}?`, S(n + add), [S(n + 1 === n + add ? n + 10 : n + 1), S(n + 100 === n + add ? n + 10 : n + 100), S(n + add + 1)], [`${add} more changes the ${add === 1 ? "units" : add === 10 ? "tens" : "hundreds"} digit.`, `${n} + ${add} = ${n + add}.`], (k) => S(n + add + k + 1));
    },
  ],
  "2|Grouping into tens and hundreds": [
    (rng) => {
      const n = rng.int(3, 49) * 10;
      return mk(`How many groups of ten are in ${n}?`, S(n / 10), [S(n), S(n / 10 + 1), S(Math.floor(n / 100))], [`${n} ÷ 10 = ${n / 10}.`], (k) => S(n / 10 + k + 1));
    },
    (rng) => {
      const n = rng.int(10, 49);
      return mk(`${n} bundles of ten sticks. How many sticks?`, S(10 * n), [S(n), S(n + 10), S(100 * n)], [`${n} tens = ${n} × 10.`, `= ${10 * n}.`], (k) => S(10 * n + k));
    },
  ],
  "3|Using <, > and =": [
    (rng) => {
      const a = rng.int(10, 300);
      const b = rng.int(10, 300);
      const c = a + b > 350 ? 0 : rng.int(0, 1);
      const left = c ? `${a} + ${b}` : `${a}`;
      const lv = c ? a + b : a;
      const r = rng.int(10, 350);
      const sign = lv > r ? ">" : lv < r ? "<" : "=";
      return mk(`Which sign goes in the box? ${left} □ ${r}`, sign, [">", "<", "="].filter((x) => x !== sign).concat(["+"]), [`${left} = ${lv}.`, `${lv} ${sign} ${r}.`], (k) => `sign ${k}`);
    },
    facts([
      { q: "The sign > means:", a: "is greater than", w: ["is less than", "is equal to", "plus"] },
      { q: "The sign < means:", a: "is less than", w: ["is greater than", "is equal to", "minus"] },
      { q: "Which is true?", a: "205 > 199", w: ["205 < 199", "205 = 199", "199 > 205"] },
      { q: "Which is true?", a: "130 = 100 + 30", w: ["130 < 100 + 30", "130 > 100 + 30", "130 = 103"] },
    ]),
  ],
  "3|Arranging numbers in order": [
    (rng) => {
      const set = spread(rng, rng.int(100, 350), 100, 350);
      const big = rng.int(0, 1) === 0;
      const ans = big ? Math.max(...set) : Math.min(...set);
      return mk(`Which is the ${big ? "greatest" : "smallest"}: ${set.join(", ")}?`, S(ans), set.filter((v) => v !== ans).map(S), [`Compare hundreds first, then tens, then units.`, `The ${big ? "greatest" : "smallest"} is ${ans}.`], (k) => S(ans + k));
    },
    (rng) => {
      const set = spread(rng, rng.int(100, 350), 100, 350).slice(0, 3);
      const down = [...set].sort((x, y) => y - x);
      return mk(`Arrange from greatest to smallest: ${set.join(", ")}.`, down.join(", "), [[...down].reverse().join(", "), [down[1], down[0], down[2]].join(", "), [down[0], down[2], down[1]].join(", ")], [`Greatest first: ${down.join(", ")}.`], (k) => down.map((v) => v + k).join(", "));
    },
  ],
  "4|Meaning of half and quarter": [
    facts([
      { q: "A cake is cut into 4 equal pieces. One piece is:", a: "one-quarter", w: ["one-half", "three-quarters", "a whole"] },
      { q: "An orange is cut into 2 equal parts. One part is:", a: "one-half", w: ["one-quarter", "a whole", "two-halves"] },
      { q: "Which shows one-half? A: ◐  B: ◔  C: ●", a: "A", w: ["B", "C", "none"] },
    ]),
  ],
  "4|Half and quarter of a collection": [
    (rng) => {
      const n = rng.int(2, 10) * 4;
      const [p] = pair(rng);
      return mk(`${p} has ${n} sweets and gives away a quarter. How many are given away?`, S(n / 4), [S(n / 2), S((3 * n) / 4), S(n - 4)], [`A quarter of ${n} = ${n} ÷ 4.`, `= ${n / 4}.`], (k) => S(n / 4 + k));
    },
    (rng) => {
      const n = rng.int(2, 12) * 2;
      const e = rng.pick(THINGS);
      return mk(`How many are in half of this group? ${row(e, n)}`, S(n / 2), [S(n), S(n / 2 + 1), S(n / 4 === Math.floor(n / 4) ? n / 4 : n / 2 - 1)], [`Count: ${n}. Share into 2 equal groups.`, `Half of ${n} is ${n / 2}.`], (k) => S(n / 2 + k + 1));
    },
  ],
  "4|Three-quarters": [
    (rng) => {
      const n = rng.int(2, 10) * 4;
      return mk(`What is three-quarters of ${n}?`, S((3 * n) / 4), [S(n / 4), S(n / 2), S(n - 3)], [`One quarter of ${n} is ${n / 4}.`, `Three quarters = 3 × ${n / 4} = ${(3 * n) / 4}.`], (k) => S((3 * n) / 4 + k));
    },
  ],
};

const story = (rng: Rng, op: "+" | "−", maxA: number, maxB: number) => {
  const p = who(rng);
  const e = rng.pick(THINGS);
  const a = rng.int(10, maxA);
  const b = rng.int(1, Math.min(maxB, op === "−" ? a - 1 : maxB));
  return { p, e, a, b, ans: op === "+" ? a + b : a - b };
};

const ch5to9: ExtraMakers = {
  "5|Words for addition: sum, total, altogether, plus": [
    (rng) => {
      const a = rng.int(10, 60);
      const b = rng.int(10, 39);
      const w = rng.pick(["the sum of", "the total of", `${a} plus`]);
      const q = w.endsWith("plus") ? `What is ${a} plus ${b}?` : `What is ${w} ${a} and ${b}?`;
      return mk(q, S(a + b), [S(a - b < 0 ? b - a : a - b), S(a + b + 10), S(a * 10 + b)], [`"${w.replace(`${a} `, "")}" means add.`, `${a} + ${b} = ${a + b}.`], (k) => S(a + b + k));
    },
    facts([
      { q: "Which word tells us to add?", a: "altogether", w: ["take away", "difference", "left"] },
      { q: "Which word tells us to add?", a: "total", w: ["remain", "less", "minus"] },
      { q: "\"Find the sum\" means:", a: "add the numbers", w: ["take away", "share", "count back"] },
    ]),
  ],
  "5|Adding 2-digit numbers without exchanging": [
    (rng) => {
      const a = rng.int(1, 5) * 10;
      const b = rng.int(1, 4) * 10;
      return mk(`${a} + ${b} = ?`, S(a + b), [S(a + b + 10), S(a + b - 10), S(a / 10 + b / 10)], [`${a / 10} tens + ${b / 10} tens = ${(a + b) / 10} tens.`, `= ${a + b}.`], (k) => S(a + b + k));
    },
    (rng) => {
      const t1 = rng.int(1, 4);
      const u1 = rng.int(0, 4);
      const t2 = rng.int(1, 4);
      const u2 = rng.int(0, 9 - u1);
      const a = 10 * t1 + u1;
      const b = 10 * t2 + u2;
      return mk(`Add the units first, then the tens: ${a} + ${b}`, S(a + b), [S(a + b + 10), S(a + b - 1), S(t1 + t2 + u1 + u2)], [`Units: ${u1} + ${u2} = ${u1 + u2}. Tens: ${t1} + ${t2} = ${t1 + t2}.`, `Answer: ${a + b}.`], (k) => S(a + b + k));
    },
  ],
  "5|Addition stories": [
    (rng) => {
      const s = story(rng, "+", 50, 40);
      return mk(`${s.p} picked ${s.a} ${NAMES[s.e]} in the morning and ${s.b} in the evening. How many altogether?`, S(s.ans), [S(Math.abs(s.a - s.b)), S(s.ans + 10), S(s.ans - 1)], [`Altogether means add.`, `${s.a} + ${s.b} = ${s.ans}.`], (k) => S(s.ans + k));
    },
    (rng) => {
      const a = rng.int(10, 40);
      const b = rng.int(10, 40);
      return mk(`A class has ${a} boys and ${b} girls. How many pupils are there?`, S(a + b), [S(Math.abs(a - b)), S(a + b + 1), S(a + b - 10)], [`Pupils = boys + girls.`, `${a} + ${b} = ${a + b}.`], (k) => S(a + b + k));
    },
  ],
  "6|Words for subtraction: take away, difference, left": [
    (rng) => {
      const a = rng.int(30, 99);
      const b = rng.int(10, a - 5);
      return mk(`Find the difference between ${a} and ${b}.`, S(a - b), [S(a + b), S(a - b + 10), S(a - b - 1)], [`"Difference" means subtract the smaller from the bigger.`, `${a} − ${b} = ${a - b}.`], (k) => S(a - b + k + 1));
    },
    facts([
      { q: "Which word tells us to subtract?", a: "take away", w: ["altogether", "sum", "total"] },
      { q: "\"How many are left?\" means we should:", a: "subtract", w: ["add", "multiply", "count on"] },
      { q: "Which word tells us to subtract?", a: "less", w: ["plus", "more", "sum"] },
    ]),
  ],
  "6|Subtracting 2-digit numbers without exchanging": [
    (rng) => {
      const a = rng.int(3, 9) * 10;
      const b = rng.int(1, a / 10 - 1) * 10;
      return mk(`${a} − ${b} = ?`, S(a - b), [S(a + b), S(a - b + 10), S(a / 10 - b / 10)], [`${a / 10} tens − ${b / 10} tens = ${(a - b) / 10} tens.`, `= ${a - b}.`], (k) => S(a - b + k));
    },
    (rng) => {
      const t1 = rng.int(3, 9);
      const u1 = rng.int(3, 9);
      const t2 = rng.int(1, t1 - 1);
      const u2 = rng.int(0, u1);
      const a = 10 * t1 + u1;
      const b = 10 * t2 + u2;
      return mk(`Subtract the units first, then the tens: ${a} − ${b}`, S(a - b), [S(a + b), S(a - b + 10), S(a - b + 1)], [`Units: ${u1} − ${u2} = ${u1 - u2}. Tens: ${t1} − ${t2} = ${t1 - t2}.`, `Answer: ${a - b}.`], (k) => S(a - b + k + 2));
    },
  ],
  "6|Subtraction stories": [
    (rng) => {
      const s = story(rng, "−", 60, 30);
      return mk(`${s.p} had ${s.a} ${NAMES[s.e]} and sold ${s.b}. How many are left?`, S(s.ans), [S(s.a + s.b), S(s.ans + 1), S(s.b)], [`Left means subtract.`, `${s.a} − ${s.b} = ${s.ans}.`], (k) => S(s.ans + k + 2));
    },
    (rng) => {
      const [p, q] = pair(rng);
      const a = rng.int(30, 80);
      const b = rng.int(10, a - 5);
      return mk(`${p} has ${a} marbles and ${q} has ${b}. How many more does ${p} have?`, S(a - b), [S(a + b), S(a), S(a - b + 1)], [`"How many more" means find the difference.`, `${a} − ${b} = ${a - b}.`], (k) => S(a - b + k + 2));
    },
  ],
  "7|Adding and subtracting with hundreds, tens and units": [
    (rng) => {
      const a = rng.int(1, 4) * 100 + rng.int(0, 4) * 10 + rng.int(0, 4);
      const b = rng.int(1, 4) * 100 + rng.int(0, 4) * 10 + rng.int(0, 4);
      return mk(`${a} + ${b} = ?`, S(a + b), [S(a + b + 100), S(Math.abs(a - b)), S(a + b - 10)], [`Add units, then tens, then hundreds.`, `= ${a + b}.`], (k) => S(a + b + k));
    },
  ],
  "7|Mixed problems": [
    (rng) => {
      const a = rng.int(20, 60);
      const b = rng.int(10, 30);
      const c = rng.int(5, Math.min(a + b - 1, 40));
      return mk(`A bus had ${a} people. ${b} got on and then ${c} got off. How many are on the bus now?`, S(a + b - c), [S(a + b + c), S(a - b - c < 0 ? a + c : a - b - c), S(a + b)], [`${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`], (k) => S(a + b - c + k));
    },
    (rng) => {
      const a = rng.int(30, 90);
      const b = rng.int(10, 40);
      const c = rng.int(1, a + b - 1);
      return mk(`Work out: ${a} + ${b} − ${c}`, S(a + b - c), [S(a + b + c), S(a - b + c), S(a + b - c + 10)], [`Work from left to right: ${a} + ${b} = ${a + b}.`, `${a + b} − ${c} = ${a + b - c}.`], (k) => S(a + b - c + k + 1));
    },
  ],
  "8|Expanded form (tens and units)": [
    (rng) => {
      const n = rng.int(11, 99);
      return mk(`Write ${n} in expanded form.`, `${Math.floor(n / 10) * 10} + ${n % 10}`, [`${Math.floor(n / 10)} + ${n % 10}`, `${n % 10 * 10} + ${Math.floor(n / 10)}`, `${n} + 0`], [`${n} = ${Math.floor(n / 10)} tens and ${n % 10} units.`], (k) => `${Math.floor(n / 10) * 10} + ${(n % 10) + k}`);
    },
    (rng) => {
      const t = rng.int(1, 9);
      const u = rng.int(0, 9);
      return mk(`${t * 10} + ${u} = ?`, S(10 * t + u), [S(t + u), S(10 * u + t), `${t * 10}${u}`], [`${t} tens and ${u} units make ${10 * t + u}.`], (k) => S(10 * t + u + k));
    },
  ],
  "8|Adding two 2-digit numbers": [
    (rng) => {
      const a = rng.int(15, 59);
      const b = rng.int(15, 99 - a);
      const u = (a % 10) + (b % 10);
      return mk(`Add: ${a} + ${b}${u >= 10 ? " (carry one ten)" : ""}`, S(a + b), [S(a + b - 10), S(a + b + 1), S(a + b + 10)], [`Units: ${a % 10} + ${b % 10} = ${u}${u >= 10 ? `; write ${u - 10}, carry 1` : ""}.`, `Answer: ${a + b}.`], (k) => S(a + b + k + 1));
    },
    (rng) => {
      const [p] = pair(rng);
      const a = rng.int(15, 50);
      const b = rng.int(15, 49);
      return mk(`${p} read ${a} pages on Monday and ${b} pages on Tuesday. How many pages in all?`, S(a + b), [S(Math.abs(a - b)), S(a + b - 10), S(a + b + 1)], [`${a} + ${b} = ${a + b}.`], (k) => S(a + b + k + 1));
    },
  ],
  "8|Adding three numbers": [
    (rng) => {
      const a = rng.int(5, 30);
      const b = rng.int(5, 30);
      const c = rng.int(5, 30);
      return mk(`Three baskets hold ${a}, ${b} and ${c} oranges. How many oranges in all?`, S(a + b + c), [S(a + b), S(a + b + c + 10), S(a + b + c - 1)], [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`], (k) => S(a + b + c + k + 1));
    },
  ],
  "8|Adding two 3-digit numbers without exchanging": [
    (rng) => {
      const a = rng.int(1, 5) * 100;
      const b = rng.int(1, 4) * 100;
      return mk(`${a} + ${b} = ?`, S(a + b), [S(a + b + 100), S(a / 100 + b / 100), S(a + b - 100)], [`${a / 100} hundreds + ${b / 100} hundreds = ${(a + b) / 100} hundreds.`], (k) => S(a + b + 10 * k));
    },
    (rng) => {
      const a = rng.int(1, 4) * 100 + rng.int(0, 4) * 10 + rng.int(0, 4);
      const b = rng.int(1, 4) * 100 + rng.int(0, 5) * 10 + rng.int(0, 5);
      return mk(`A school has ${a} pupils in the morning section and ${b} in the afternoon section. How many pupils in all?`, S(a + b), [S(Math.abs(a - b)), S(a + b + 100), S(a + b - 1)], [`Add H, T, U: ${a} + ${b} = ${a + b}.`], (k) => S(a + b + k + 1));
    },
  ],
  "8|Real-life addition (shopping)": [
    (rng) => {
      const a = rng.int(2, 9) * 10;
      const b = rng.int(2, 9) * 10;
      const c = rng.int(1, 9) * 5;
      return mk(`Bread costs ₦${a}, milk ₦${b} and a sweet ₦${c}. What is the total cost?`, `₦${a + b + c}`, [`₦${a + b}`, `₦${a + b + c + 10}`, `₦${a + c}`], [`₦${a} + ₦${b} + ₦${c} = ₦${a + b + c}.`], (k) => `₦${a + b + c + 5 * k}`);
    },
    (rng) => {
      const price = rng.int(15, 60);
      const n = rng.int(2, 3);
      return mk(`A pen costs ₦${price}. How much do ${n} pens cost? (Add)`, `₦${price * n}`, [`₦${price + n}`, `₦${price * n + 10}`, `₦${price}`], [`${Array(n).fill(price).join(" + ")} = ${price * n}.`], (k) => `₦${price * n + k}`);
    },
  ],
  "9|Subtracting 2-digit numbers with regrouping": [
    (rng) => {
      const t1 = rng.int(3, 9);
      const u1 = rng.int(0, 7);
      const t2 = rng.int(1, t1 - 1);
      const u2 = rng.int(u1 + 1, 9);
      const a = 10 * t1 + u1;
      const b = 10 * t2 + u2;
      return mk(`${a} − ${b} (exchange one ten for 10 units)`, S(a - b), [S(10 * (t1 - t2) + (u2 - u1)), S(a - b + 10), S(a + b)], [`Units: ${u1} is less than ${u2}, so exchange: ${u1 + 10} − ${u2} = ${u1 + 10 - u2}.`, `Tens: ${t1 - 1} − ${t2} = ${t1 - 1 - t2}. Answer ${a - b}.`], (k) => S(a - b + k + 1));
    },
    (rng) => {
      const [p] = pair(rng);
      const a = rng.int(40, 95);
      const b = rng.int(15, a - 10);
      return mk(`${p} had ₦${a} and spent ₦${b}. How much is left?`, `₦${a - b}`, [`₦${a + b}`, `₦${a - b + 10}`, `₦${b}`], [`${a} − ${b} = ${a - b}.`], (k) => `₦${a - b + k + 1}`);
    },
  ],
  "9|Subtracting 3-digit numbers without regrouping": [
    (rng) => {
      const a = rng.int(3, 9) * 100 + rng.int(5, 9) * 10 + rng.int(5, 9);
      const b = rng.int(1, 2) * 100 + rng.int(0, 5) * 10 + rng.int(0, 5);
      return mk(`A farmer had ${a} yams and sold ${b}. How many are left?`, S(a - b), [S(a + b), S(a - b + 100), S(a - b - 10)], [`Subtract U, T, H: ${a} − ${b} = ${a - b}.`], (k) => S(a - b + k + 1));
    },
    (rng) => {
      const a = rng.int(4, 9) * 100;
      const b = rng.int(1, a / 100 - 1) * 100;
      return mk(`${a} − ${b} = ?`, S(a - b), [S(a + b), S(a - b + 100), S(a / 100 - b / 100)], [`${a / 100} hundreds − ${b / 100} hundreds = ${(a - b) / 100} hundreds.`], (k) => S(a - b + 10 * k));
    },
  ],
  "9|Paying in a shop and collecting change": [
    (rng) => {
      const a = rng.int(10, 40);
      const b = rng.int(10, 100 - a - 5);
      return mk(`You buy a book for ₦${a} and a ruler for ₦${b}. You pay ₦100. What is your change?`, `₦${100 - a - b}`, [`₦${a + b}`, `₦${100 - a}`, `₦${100 - a - b + 10}`], [`Cost = ₦${a + b}.`, `Change = ₦100 − ₦${a + b} = ₦${100 - a - b}.`], (k) => `₦${100 - a - b + k + 1}`);
    },
    (rng) => {
      const price = rng.int(15, 45);
      return mk(`An item costs ₦${price}. You pay with a ₦50 note. What is your change?`, `₦${50 - price}`, [`₦${price}`, `₦${50 - price + 5}`, `₦${50 + price}`], [`Count on from ₦${price} to ₦50.`, `Change = ₦${50 - price}.`], (k) => `₦${50 - price + k + 1}`);
    },
  ],
};

const ch10to14: ExtraMakers = {
  "10|Identifying odd and even numbers (1–100)": [
    (rng) => {
      const n = rng.int(2, 49) * 2;
      const set = [n, n - 1, n + 1, n + 3];
      return mk(`Which is an even number: ${rng.shuffle(set).join(", ")}?`, S(n), [S(n - 1), S(n + 1), S(n + 3)], [`Even numbers end in 0, 2, 4, 6 or 8.`, `${n} is even.`], (k) => S(n + 2 * k + 3));
    },
    (rng) => {
      const n = rng.int(1, 49) * 2 + 1;
      return mk(`Is ${n} an odd or an even number?`, "odd", ["even", "both", "neither"], [`${n} ends in ${n % 10}.`, `Numbers ending in 1, 3, 5, 7 or 9 are odd.`], (k) => `type ${k}`);
    },
  ],
  "11|What is an open sentence?": [
    facts([
      { q: "Which is an open sentence?", a: "5 + □ = 9", w: ["5 + 4 = 9", "9 − 5 = 4", "4 + 5 = 9"], why: "An open sentence has a missing number." },
      { q: "In 7 + □ = 12, the box stands for:", a: "a missing number", w: ["zero always", "the answer 12", "a plus sign"] },
      { q: "Which is NOT an open sentence?", a: "6 + 3 = 9", w: ["6 + □ = 9", "□ − 3 = 6", "9 − □ = 3"] },
    ]),
    (rng) => {
      const a = rng.int(2, 20);
      const b = rng.int(2, 20);
      return mk(`Which number makes ${a} + □ = ${a + b} true?`, S(b), [S(a), S(a + b), S(b + 1)], [`${a + b} − ${a} = ${b}.`, `Check: ${a} + ${b} = ${a + b}.`], (k) => S(b + k + 2));
    },
  ],
  "11|Deciding to add or subtract": [
    facts([
      { q: "□ − 8 = 5. To find □ we should:", a: "add 5 and 8", w: ["subtract 5 from 8", "subtract 8 from 5", "multiply"] },
      { q: "12 + □ = 20. To find □ we should:", a: "subtract 12 from 20", w: ["add 12 and 20", "add 20 and 12 then halve", "multiply 12 by 20"] },
      { q: "□ + 6 = 15. To find □ we should:", a: "subtract 6 from 15", w: ["add 6 and 15", "subtract 15 from 6", "divide 15 by 6"] },
    ]),
    (rng) => {
      const b = rng.int(2, 20);
      const c = rng.int(2, 30);
      return mk(`□ − ${b} = ${c}. Find □.`, S(b + c), [S(Math.abs(c - b) || c + 1), S(c), S(b + c + 1)], [`Add back: ${c} + ${b}.`, `□ = ${b + c}.`], (k) => S(b + c + k + 2));
    },
  ],
  "11|Solving open sentences": [
    (rng) => {
      const a = rng.int(20, 60);
      const b = rng.int(5, a - 5);
      return mk(`${a} − □ = ${a - b}`, S(b), [S(a), S(a - b), S(2 * a - b)], [`□ = ${a} − ${a - b}.`, `= ${b}.`], (k) => S(b + k + 1));
    },
    (rng) => {
      const [p] = pair(rng);
      const a = rng.int(10, 40);
      const b = rng.int(5, 30);
      return mk(`${p} thinks of a number and adds ${b}. The answer is ${a + b}. What was the number?`, S(a), [S(a + b + b), S(b), S(a + 1)], [`□ + ${b} = ${a + b}.`, `□ = ${a}.`], (k) => S(a + k + 2));
    },
  ],
  "12|Multiplication as repeated addition": [
    (rng) => {
      const a = rng.int(2, 5);
      const n = rng.int(2, 5);
      return mk(`Write ${Array(n).fill(a).join(" + ")} as a multiplication.`, `${n} × ${a}`, [`${n} + ${a}`, `${a} × ${a}`, `${n} × ${n}`], [`${a} is added ${n} times: ${n} × ${a}.`, `= ${a * n}.`], (k) => `${n + k} × ${a}`);
    },
    (rng) => {
      const e = rng.pick(THINGS);
      const g = rng.int(2, 4);
      const each = rng.int(2, 5);
      const groups = Array.from({ length: g }, () => `[${row(e, each)}]`).join("  ");
      return mk(`${groups} — How many ${NAMES[e]} altogether?`, S(g * each), [S(g + each), S(g * each + each), S(each)], [`${g} groups of ${each}.`, `${g} × ${each} = ${g * each}.`], (k) => S(g * each + k));
    },
  ],
  "12|The multiplication sign": [
    facts([
      { q: "The sign × means:", a: "times (multiply)", w: ["add", "take away", "share"] },
      { q: "3 × 4 can be read as:", a: "3 times 4", w: ["3 plus 4", "3 take away 4", "3 shared by 4"] },
      { q: "Which is the same as 2 + 2 + 2?", a: "3 × 2", w: ["2 × 2", "3 + 2", "6 × 2"] },
    ]),
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(3, 5);
      return mk(`Which sign makes it true? ${a} □ ${b} = ${a * b}`, "×", ["+", "−", "÷"], [`${a} × ${b} = ${a * b}.`, `${a} + ${b} = ${a + b}, which is not ${a * b}.`], (k) => `sign ${k}`);
    },
  ],
  "12|Tables of 2 and 3": [
    (rng) => {
      const t = rng.pick([2, 3]);
      const n = rng.int(2, 10);
      return mk(`□ × ${t} = ${n * t}`, S(n), [S(n * t - t), S(n + t), S(n + 1)], [`Count in ${t}s to ${n * t}.`, `${n} × ${t} = ${n * t}.`], (k) => S(n + k + 1));
    },
    (rng) => {
      const n = rng.int(2, 10);
      return mk(`A tricycle has 3 wheels. How many wheels do ${n} tricycles have?`, S(3 * n), [S(n + 3), S(2 * n), S(3 * n + 3)], [`${n} × 3 = ${3 * n}.`], (k) => S(3 * n + k));
    },
  ],
  "12|Multiplying 2-digit numbers by 2 or 3": [
    (rng) => {
      const a = rng.int(11, 33);
      const m = rng.pick([2, 3]);
      return mk(`${a} × ${m} = ?`, S(a * m), [S(a + m), S(a * m + 10), S(a * m - m)], [`${Math.floor(a / 10) * 10} × ${m} = ${Math.floor(a / 10) * 10 * m}; ${a % 10} × ${m} = ${(a % 10) * m}.`, `Add: ${a * m}.`], (k) => S(a * m + k));
    },
    (rng) => {
      const a = rng.int(11, 30);
      return mk(`A crate holds ${a} bottles. How many bottles are in 3 crates?`, S(3 * a), [S(a + 3), S(2 * a), S(3 * a + 10)], [`${a} × 3 = ${3 * a}.`], (k) => S(3 * a + k));
    },
  ],
  "13|Nigerian coins and notes": [
    (rng) => {
      const notes = rng.shuffle([5, 10, 20, 50, 100, 200]).slice(0, 4);
      const big = Math.max(...notes);
      return mk(`Which note is worth the most: ${notes.map((n) => `₦${n}`).join(", ")}?`, `₦${big}`, notes.filter((n) => n !== big).map((n) => `₦${n}`), [`Compare the numbers on the notes.`, `₦${big} is the biggest.`], (k) => `₦${big + k}`);
    },
    facts([
      { q: "How many ₦50 notes make ₦100?", a: "2", w: ["5", "50", "10"] },
      { q: "How many ₦20 notes make ₦100?", a: "5", w: ["2", "4", "20"] },
      { q: "100 kobo make:", a: "₦1", w: ["₦10", "₦100", "₦50"] },
    ]),
  ],
  "13|Changing naira to kobo and kobo to naira": [
    (rng) => {
      const n = rng.int(2, 9);
      const k50 = rng.int(0, 1) === 0;
      const kobo = n * 100 + (k50 ? 50 : 0);
      return mk(`Change ${kobo} kobo to naira.`, k50 ? `₦${n}.50` : `₦${n}`, [`₦${kobo}`, k50 ? `₦${n}.05` : `₦${n * 10}`, `₦${n + 1}`], [`100 kobo = ₦1.`, `${kobo} ÷ 100 = ${k50 ? `${n}.50` : n}.`], (k) => `₦${n + k + 1}`);
    },
    (rng) => {
      const n = rng.int(2, 9);
      return mk(`How many 50 kobo coins make ₦${n}?`, S(2 * n), [S(n), S(50 * n), S(2 * n + 1)], [`Two 50k make ₦1.`, `${n} × 2 = ${2 * n}.`], (k) => S(2 * n + k + 1));
    },
  ],
  "13|Changing money into smaller units": [
    (rng) => {
      const big = rng.pick([20, 50, 100]);
      const small = rng.pick([5, 10].filter((s) => big % s === 0));
      return mk(`Change ₦${big} into ₦${small} notes. How many notes?`, S(big / small), [S(big * small), S(big / small + 1), S(small)], [`₦${big} ÷ ₦${small} = ${big / small}.`], (k) => S(big / small + k + 1));
    },
    (rng) => {
      const n = rng.int(1, 4);
      return mk(`₦${n * 50} is the same as how many ₦10 notes?`, S(n * 5), [S(n * 50), S(n * 10), S(n * 5 + 1)], [`₦50 = five ₦10 notes.`, `${n} × 5 = ${n * 5}.`], (k) => S(n * 5 + k + 1));
    },
  ],
  "13|Shopping with up to ₦100": [
    (rng) => {
      const items = [
        { n: "pencil", p: rng.int(5, 15) },
        { n: "eraser", p: rng.int(5, 15) },
        { n: "exercise book", p: rng.int(20, 40) },
      ];
      const total = items.reduce((s, i) => s + i.p, 0);
      return mk(`A pencil costs ₦${items[0].p}, an eraser ₦${items[1].p} and an exercise book ₦${items[2].p}. What is the total cost?`, `₦${total}`, [`₦${total - items[2].p}`, `₦${100 - total}`, `₦${total + 10}`], [`Add the three prices.`, `= ₦${total}.`], (k) => `₦${total + k}`);
    },
    (rng) => {
      const p = rng.int(15, 30);
      const max = Math.floor(100 / p);
      return mk(`Biscuits cost ₦${p} each. What is the greatest number you can buy with ₦100?`, S(max), [S(max + 1), S(max - 1), S(100 - p)], [`${max} × ₦${p} = ₦${max * p}, which is not more than ₦100.`, `${max + 1} × ₦${p} = ₦${(max + 1) * p} is too much.`], (k) => S(max + k + 1));
    },
  ],
  "14|Hands of the clock": [
    facts([
      { q: "The short hand of a clock shows the:", a: "hour", w: ["minutes", "seconds", "day"] },
      { q: "The long hand of a clock shows the:", a: "minutes", w: ["hour", "day", "month"] },
      { q: "When the long hand points to 12, the time is:", a: "exactly o'clock", w: ["half past", "quarter past", "midnight only"] },
      { q: "When the long hand points to 6, the time is:", a: "half past", w: ["o'clock", "quarter to", "6 o'clock"] },
    ]),
    (rng) => {
      const h = rng.int(1, 12);
      const half = rng.int(0, 1) === 0;
      return mk(`The short hand is ${half ? `between ${h} and ${h === 12 ? 1 : h + 1}` : `on ${h}`} and the long hand is on ${half ? "6" : "12"}. What time is it?`, half ? `half past ${h}` : `${h} o'clock`, half ? [`${h} o'clock`, `half past ${h === 12 ? 1 : h + 1}`, `6 o'clock`] : [`half past ${h}`, `12 o'clock`, `${h === 12 ? 1 : h + 1} o'clock`], [`The short hand gives the hour: ${h}.`, `The long hand on ${half ? "6 means half past" : "12 means o'clock"}.`], (k) => `${k} o'clock`);
    },
  ],
  "14|Telling the time to the hour and half hour": [
    (rng) => {
      const h = rng.int(1, 10);
      const n = rng.int(1, 2);
      return mk(`School starts at ${h} o'clock and break is ${n} hour${n === 1 ? "" : "s"} later. When is break?`, `${h + n} o'clock`, [`${h} o'clock`, `half past ${h}`, `${h + n + 1} o'clock`], [`${h} + ${n} = ${h + n}.`], (k) => `${h + n + k + 1} o'clock`);
    },
    (rng) => {
      const h = rng.int(1, 11);
      return mk(`What time is 30 minutes after ${h} o'clock?`, `half past ${h}`, [`${h + 1} o'clock`, `half past ${h + 1}`, `${h} o'clock`], [`30 minutes is half an hour.`, `Half past ${h}.`], (k) => `${h + k + 1} o'clock`);
    },
  ],
  "14|Days of the week": [
    (rng) => {
      const D = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const i = rng.int(0, 6);
      const n = rng.int(2, 4);
      const ans = D[(i + n) % 7];
      return mk(`Today is ${D[i]}. What day will it be in ${n} days?`, ans, [D[(i + n + 1) % 7], D[(i + n + 6) % 7], D[i]], [`Count on ${n} days from ${D[i]}.`, `It will be ${ans}.`], (k) => D[(i + n + 2 + k) % 7]);
    },
    facts([
      { q: "Which day comes just before Monday?", a: "Sunday", w: ["Tuesday", "Saturday", "Friday"] },
      { q: "How many school days are in a week?", a: "5", w: ["7", "6", "4"] },
      { q: "Which are the weekend days?", a: "Saturday and Sunday", w: ["Monday and Tuesday", "Friday and Saturday", "Sunday and Monday"] },
    ]),
  ],
  "14|Months and the calendar": [
    facts([
      { q: "How many months are in a year?", a: "12", w: ["10", "7", "52"] },
      { q: "Which is the first month of the year?", a: "January", w: ["December", "March", "June"] },
      { q: "Which month comes after June?", a: "July", w: ["May", "August", "January"] },
      { q: "Which is the last month of the year?", a: "December", w: ["January", "November", "October"] },
    ]),
    (rng) => {
      const M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const i = rng.int(0, 11);
      const n = rng.int(2, 4);
      const ans = M[(i + n) % 12];
      return mk(`It is ${M[i]}. Which month will it be ${n} months from now?`, ans, [M[(i + n + 1) % 12], M[(i + n + 11) % 12], M[i]], [`Count on ${n} months from ${M[i]}.`, `${ans}.`], (k) => M[(i + n + 2 + k) % 12]);
    },
  ],
};

const ch15to21: ExtraMakers = {
  "15|Natural (non-standard) units": [
    (rng) => {
      const [p, q] = pair(rng);
      const a = rng.int(5, 12);
      const b = a + rng.int(1, 4);
      return mk(`${p} and ${q} measure the same table. ${p} gets ${a} hand spans and ${q} gets ${b}. Whose hand span is bigger?`, p, [q, "They are the same", "Nobody's"], [`A bigger span fits fewer times.`, `${p} needed fewer spans, so ${p}'s span is bigger.`], (k) => `Child ${k}`);
    },
  ],
  "15|Standard units: metres and centimetres": [
    (rng) => {
      const m = rng.int(1, 5);
      const cm = rng.int(1, 9) * 10;
      return mk(`Change ${m} m ${cm} cm to centimetres.`, `${m * 100 + cm} cm`, [`${m + cm} cm`, `${m * 10 + cm} cm`, `${m * 1000 + cm} cm`], [`1 m = 100 cm, so ${m} m = ${m * 100} cm.`, `${m * 100} + ${cm} = ${m * 100 + cm} cm.`], (k) => `${m * 100 + cm + k} cm`);
    },
  ],
  "16|Heavier and lighter": [
    (rng) => {
      const a = rng.int(2, 20);
      let b = rng.int(2, 20);
      if (b === a) b += 1;
      const [x, y] = rng.pick([["bag of beans", "bag of garri"], ["tuber of yam", "pineapple"], ["school bag", "lunch box"]]);
      const heavier = a > b ? x : y;
      return mk(`A ${x} weighs ${a} kg and a ${y} weighs ${b} kg. Which is heavier?`, `the ${heavier}`, [`the ${heavier === x ? y : x}`, "they weigh the same", "we cannot tell"], [`${Math.max(a, b)} kg is more than ${Math.min(a, b)} kg.`], (k) => `item ${k}`);
    },
    (rng) => {
      const a = rng.int(5, 30);
      const b = rng.int(2, a - 1);
      return mk(`A bag of rice weighs ${a} kg. A bag of sugar weighs ${b} kg. How much heavier is the rice?`, `${a - b} kg`, [`${a + b} kg`, `${a} kg`, `${a - b + 1} kg`], [`${a} − ${b} = ${a - b} kg.`], (k) => `${a - b + k + 1} kg`);
    },
  ],
  "16|Arranging objects by weight": [
    (rng) => {
      const names = ["yam", "orange", "watermelon"];
      const w = [rng.int(2, 4), 1, rng.int(5, 8)];
      const order = [0, 1, 2].sort((i, j) => w[i] - w[j]).map((i) => names[i]);
      return mk(`Weights: yam ${w[0]} kg, orange ${w[1]} kg, watermelon ${w[2]} kg. Arrange from lightest.`, order.join(", "), [[...order].reverse().join(", "), names.join(", "), [order[1], order[0], order[2]].join(", ")], [`Lightest first: ${order.join(", ")}.`], (k) => `${order.join(", ")} (${k})`);
    },
  ],
  "17|Meaning of capacity and measuring containers": [
    facts([
      { q: "Capacity tells us how much a container can:", a: "hold", w: ["weigh", "measure in length", "cost"] },
      { q: "Which can we use to measure water at home?", a: "a cup or a bottle", w: ["a ruler", "a clock", "a scale for weight"] },
      { q: "We measure liquids in:", a: "litres", w: ["metres", "kilograms", "hours"] },
    ]),
    (rng) => {
      const cups = rng.int(4, 12);
      const n = rng.int(2, 4);
      return mk(`A jug holds ${cups} cups of water. How many cups do ${n} jugs hold?`, S(cups * n), [S(cups + n), S(cups * n + cups), S(cups)], [`${cups} × ${n} = ${cups * n}.`], (k) => S(cups * n + k));
    },
  ],
  "17|Comparing and ordering containers": [
    (rng) => {
      const a = rng.int(3, 12);
      let b = rng.int(3, 12);
      if (b === a) b += 1;
      const more = a > b ? "the bucket" : "the basin";
      return mk(`The bucket holds ${a} cups and the basin holds ${b} cups. Which holds more?`, more, [more === "the bucket" ? "the basin" : "the bucket", "they hold the same", "neither"], [`${Math.max(a, b)} cups is more than ${Math.min(a, b)}.`], (k) => `container ${k}`);
    },
  ],
  "18|Squares, rectangles, circles and triangles": [
    facts([
      { q: "Which shape has 3 sides and 3 corners?", a: "triangle", w: ["square", "circle", "rectangle"] },
      { q: "A football pitch is shaped like a:", a: "rectangle", w: ["circle", "triangle", "square"] },
      { q: "A wheel is shaped like a:", a: "circle", w: ["triangle", "square", "rectangle"] },
    ]),
    (rng) => {
      const sq = rng.int(1, 4);
      const tr = rng.int(1, 4);
      const ci = rng.int(1, 4);
      const mix = rng.shuffle([...Array(sq).fill("⬛"), ...Array(tr).fill("🔺"), ...Array(ci).fill("⚪")]).join(" ");
      return mk(`How many shapes have straight sides? ${mix}`, S(sq + tr), [S(sq + tr + ci), S(ci), S(sq)], [`Squares and triangles have straight sides; circles do not.`, `${sq} + ${tr} = ${sq + tr}.`], (k) => S(sq + tr + k + 1));
    },
  ],
  "18|Counting sides and corners": [
    (rng) => {
      const s = rng.pick([{ n: "triangles", s: 3 }, { n: "squares", s: 4 }, { n: "rectangles", s: 4 }]);
      const k = rng.int(2, 5);
      return mk(`How many corners do ${k} ${s.n} have altogether?`, S(k * s.s), [S(k + s.s), S(k * s.s + s.s), S(k * (s.s === 3 ? 4 : 3))], [`Each has ${s.s} corners.`, `${k} × ${s.s} = ${k * s.s}.`], (j) => S(k * s.s + j));
    },
    facts([
      { q: "How many sides does a circle have?", a: "none (no straight sides)", w: ["1", "4", "2"] },
      { q: "Which shape has more corners: a triangle or a square?", a: "a square", w: ["a triangle", "the same", "neither"] },
      { q: "A shape has 4 sides and 4 corners, with 2 long sides and 2 short sides. It is a:", a: "rectangle", w: ["square", "triangle", "circle"] },
    ]),
  ],
  "19|Area by counting squares": [
    (rng) => {
      const w = rng.int(2, 6);
      const h = rng.int(2, 5);
      const grid = Array.from({ length: h }, () => "⬜".repeat(w)).join(" / ");
      return mk(`How many squares cover this shape? ${grid}`, S(w * h), [S(w + h), S(2 * (w + h)), S(w * h + w)], [`${h} rows of ${w} squares.`, `${h} × ${w} = ${w * h}.`], (k) => S(w * h + k));
    },
    (rng) => {
      const full = rng.int(4, 10);
      const halves = rng.int(1, 3) * 2;
      return mk(`A shape covers ${full} full squares and ${halves} half squares. What is its area in squares?`, S(full + halves / 2), [S(full + halves), S(full), S(full + halves / 2 + 1)], [`Two halves make one whole square: ${halves} halves = ${halves / 2}.`, `${full} + ${halves / 2} = ${full + halves / 2}.`], (k) => S(full + halves / 2 + k + 1));
    },
  ],
  "19|Comparing areas": [
    (rng) => {
      const a = rng.int(6, 20);
      let b = rng.int(6, 20);
      if (b === a) b += 1;
      return mk(`Mat A covers ${a} squares. Mat B covers ${b} squares. How many more squares does the bigger mat cover?`, S(Math.abs(a - b)), [S(a + b), S(Math.max(a, b)), S(Math.abs(a - b) + 1)], [`${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}.`], (k) => S(Math.abs(a - b) + k + 2));
    },
    facts([
      { q: "A shape covering more squares has a ______ area.", a: "bigger", w: ["smaller", "same", "shorter"] },
      { q: "Which covers more of the table: an exercise book or a textbook?", a: "the textbook (usually bigger)", w: ["the exercise book", "they cover nothing", "a pencil"] },
      { q: "To compare areas fairly, we use squares that are:", a: "all the same size", w: ["all different sizes", "round", "very small and very big"] },
    ]),
  ],
  "20|Cubes, cuboids and cylinders": [
    facts([
      { q: "Which can roll: a cube, a cuboid or a cylinder?", a: "a cylinder", w: ["a cube", "a cuboid", "none of them"] },
      { q: "A tin of milk is a:", a: "cylinder", w: ["cube", "cuboid", "sphere"] },
      { q: "A chalk box is a:", a: "cuboid", w: ["cylinder", "sphere", "cone"] },
    ]),
    facts([
      { q: "A Rubik's cube or a dice is a:", a: "cube", w: ["cuboid", "cylinder", "cone"] },
      { q: "Which solid has 2 flat circle faces and a curved face?", a: "cylinder", w: ["cube", "cuboid", "sphere"] },
      { q: "Which solid has 6 square faces?", a: "cube", w: ["cuboid", "cylinder", "cone"] },
    ]),
  ],
  "20|Faces and edges": [
    facts([
      { q: "How many edges does a cube have?", a: "12", w: ["6", "8", "4"] },
      { q: "How many faces does a cylinder have (flat and curved)?", a: "3", w: ["2", "6", "1"] },
      { q: "How many corners (vertices) does a cuboid have?", a: "8", w: ["6", "12", "4"] },
    ]),
    (rng) => {
      const n = rng.int(2, 5);
      return mk(`How many faces do ${n} boxes (cuboids) have altogether?`, S(6 * n), [S(4 * n), S(8 * n), S(n + 6)], [`Each cuboid has 6 faces.`, `${n} × 6 = ${6 * n}.`], (k) => S(6 * n + k));
    },
  ],
  "21|Collecting and sorting data": [
    (rng) => {
      const fav = ["rice", "beans", "yam"];
      const n = fav.map(() => rng.int(2, 9));
      if (n[0] === n[1] && n[1] === n[2]) n[0] += 1;
      const total = n[0] + n[1] + n[2];
      return mk(`Pupils chose their favourite food: rice ${n[0]}, beans ${n[1]}, yam ${n[2]}. How many pupils were asked?`, S(total), [S(Math.max(...n)), S(total - 1), S(total + 1)], [`Add the groups: ${n.join(" + ")}.`, `= ${total}.`], (k) => S(total + k + 1));
    },
  ],
};

export const P2_EXTRA: ExtraMakers = { ...ch1to3, ...ch5to9, ...ch10to14, ...ch15to21 };
