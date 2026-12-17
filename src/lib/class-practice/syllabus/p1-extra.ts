// src/lib/class-practice/syllabus/p1-extra.ts
// More kinds of question for Primary 1 (all 16 New Method chapters), so every
// unit has at least three. Picture questions use emoji, as in p1.ts.
// SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { facts, mk, words } from "./jss1";
import type { Maker } from "./types";

const THINGS = ["🍊", "⚽", "🐟", "🌽", "🥭", "✏️", "🐔", "🍌"];
const NAMES: Record<string, string> = {
  "🍊": "oranges",
  "⚽": "balls",
  "🐟": "fish",
  "🌽": "maize cobs",
  "🥭": "mangoes",
  "✏️": "pencils",
  "🐔": "chickens",
  "🍌": "bananas",
};
const KIDS = ["Ada", "Tunde", "Ngozi", "Musa", "Bisi", "Emeka", "Halima", "Kemi"];
const row = (e: string, n: number) => (n === 0 ? "(none)" : Array.from({ length: n }, () => e).join(" "));
const two = (rng: Rng) => {
  const a = rng.pick(KIDS);
  let b = rng.pick(KIDS);
  while (b === a) b = rng.pick(KIDS);
  return [a, b] as const;
};
/** Four different numbers from lo to hi, including n. */
function spread(rng: Rng, n: number, lo: number, hi: number): number[] {
  const out = [n];
  while (out.length < 4) {
    const v = rng.int(lo, hi);
    if (!out.includes(v)) out.push(v);
  }
  return rng.shuffle(out);
}

// ---------- Reusable kinds ----------

/** Which group has more (or fewer) pictures? */
const moreOrFewer =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const e = rng.pick(THINGS);
    const a = rng.int(lo, hi);
    let b = rng.int(lo, hi);
    if (b === a) b = a === hi ? a - 1 : a + 1;
    const more = rng.int(0, 1) === 0;
    const winner = (more ? a > b : a < b) ? "Group A" : "Group B";
    return mk(
      `Which group has ${more ? "more" : "fewer"}? Group A: ${row(e, a)}   Group B: ${row(e, b)}`,
      winner,
      [winner === "Group A" ? "Group B" : "Group A", "They are the same", "Neither group"],
      [`Group A has ${a}. Group B has ${b}.`, `${Math.max(a, b)} is more than ${Math.min(a, b)}, so ${winner} has ${more ? "more" : "fewer"}.`],
      (k) => `Group ${k}`,
    );
  };

/** Which row shows exactly n pictures? */
const pickTheRow =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const e = rng.pick(THINGS);
    const n = rng.int(lo, hi);
    const wrong = [n + 1, n - 1, n + 2].filter((v) => v >= 0 && v !== n);
    return mk(
      `Which row shows ${n} ${NAMES[e]}?`,
      row(e, n),
      wrong.map((v) => row(e, v)),
      [`Count each row. Only one row has exactly ${n}.`],
      (k) => row(e, n + k + 2),
    );
  };

/** One more / one less than a group of pictures. */
const oneMoreLess =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const e = rng.pick(THINGS);
    const n = rng.int(lo + 1, hi - 1);
    const more = rng.int(0, 1) === 0;
    const ans = more ? n + 1 : n - 1;
    return mk(
      `${row(e, n)} — ${more ? "one more is added" : "one is taken away"}. How many now?`,
      String(ans),
      [String(n), String(more ? n - 1 : n + 1), String(more ? n + 2 : n - 2)].filter((v) => Number(v) >= 0),
      [`There were ${n}.`, `${more ? "One more" : "One less"} is ${ans}.`],
      (k) => String(ans + k + 2),
    );
  };

/** The biggest / smallest of four numbers. */
const biggestSmallest =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const big = rng.int(0, 1) === 0;
    const set = spread(rng, rng.int(lo, hi), lo, hi);
    const ans = big ? Math.max(...set) : Math.min(...set);
    return mk(
      `Which is the ${big ? "biggest" : "smallest"} number: ${set.join(", ")}?`,
      String(ans),
      set.filter((v) => v !== ans).map(String),
      [`Count up from the smallest: ${[...set].sort((x, y) => x - y).join(", ")}.`, `The ${big ? "biggest" : "smallest"} is ${ans}.`],
      (k) => String(ans + k + 10),
    );
  };

/** Put numbers in order from smallest. */
const putInOrder =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const set = spread(rng, rng.int(lo, hi), lo, hi).slice(0, 3);
    const up = [...set].sort((x, y) => x - y);
    return mk(
      `Arrange from smallest to biggest: ${set.join(", ")}.`,
      up.join(", "),
      [[...up].reverse().join(", "), [up[1], up[0], up[2]].join(", "), [up[0], up[2], up[1]].join(", ")],
      [`The smallest is ${up[0]}, then ${up[1]}, then ${up[2]}.`],
      (k) => up.map((v) => v + k).join(", "),
    );
  };

/** Count back: n, n − 1, □. */
const countBack =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const n = rng.int(lo + 2, hi);
    return mk(
      `Count back: ${n}, ${n - 1}, □. What is □?`,
      String(n - 2),
      [String(n + 1), String(n - 1), String(n - 3)].filter((v) => Number(v) >= 0),
      [`Counting back, each number is one less.`, `${n - 1} − 1 = ${n - 2}.`],
      (k) => String(n + k + 1),
    );
  };

/** Number word ↔ picture count. */
const wordToCount =
  (lo: number, hi: number): Maker =>
  (rng) => {
    const e = rng.pick(THINGS);
    const n = rng.int(lo, hi);
    return mk(
      `How many ${NAMES[e]}? Choose the word. ${row(e, n)}`,
      words(n),
      [n + 1, n - 1, n + 2].filter((v) => v >= 0).map(words),
      [`Count them: there are ${n}.`, `${n} in words is "${words(n)}".`],
      (k) => words(n + k + 2),
    );
  };

/** Odd one out in a sorting set. */
const oddOneOut: Maker = facts([
  { q: "Which one does not belong? 🍊 🍌 🥭 ⚽", a: "⚽", w: ["🍊", "🍌", "🥭"], why: "The others are fruits; a ball is not a fruit." },
  { q: "Which one does not belong? 🐔 🐟 🐐 ✏️", a: "✏️", w: ["🐔", "🐟", "🐐"], why: "The others are animals." },
  { q: "Which one does not belong? 🚗 🚌 🚲 🍌", a: "🍌", w: ["🚗", "🚌", "🚲"], why: "The others are things we ride in." },
  { q: "Which one does not belong? 🔴 🔴 🔵 🔴", a: "🔵", w: ["🔴", "the first 🔴", "the last 🔴"], why: "It is the only blue one." },
  { q: "Which one does not belong? ✏️ 📏 📘 🐟", a: "🐟", w: ["✏️", "📏", "📘"], why: "The others are school things." },
]);

// ---------- Chapters 1–3: whole numbers to 9 ----------

const ch1to3: ExtraMakers = {
  "1|Sorting and classifying objects": [
    oddOneOut,
    (rng) => {
      const e1 = rng.pick(THINGS);
      let e2 = rng.pick(THINGS);
      while (e2 === e1) e2 = rng.pick(THINGS);
      const a = rng.int(1, 4);
      const b = rng.int(1, 4);
      const mix = rng.shuffle([...Array(a).fill(e1), ...Array(b).fill(e2)]).join(" ");
      return mk(`Sort them into groups. How many ${NAMES[e1]}? ${mix}`, String(a), [String(b), String(a + b), String(a + 1)], [`Pick out only the ${NAMES[e1]}.`, `There are ${a}.`], (k) => String(a + k + 2));
    },
  ],
  "1|Identifying numbers of objects 1–5": [pickTheRow(1, 5), moreOrFewer(1, 5)],
  "1|Reading numbers 1–5": [wordToCount(1, 5), facts([
    { q: 'Which number is "three"?', a: "3", w: ["2", "5", "4"] },
    { q: 'Which number is "five"?', a: "5", w: ["4", "3", "1"] },
    { q: "Which word is 4?", a: "four", w: ["five", "two", "three"] },
    { q: "Which word is 1?", a: "one", w: ["two", "four", "zero"] },
  ])],
  "1|Writing numbers 1–5": [
    oneMoreLess(1, 5),
    facts([
      { q: "Which number has one straight line going down?", a: "1", w: ["2", "3", "5"] },
      { q: "Which number looks like a swan's neck and a flat bottom?", a: "2", w: ["5", "3", "4"] },
      { q: "Which number is made of two bumps one on top of the other?", a: "3", w: ["2", "5", "1"] },
      { q: "Ada writes the number of fingers on one hand. What does she write?", a: "5", w: ["4", "10", "3"] },
    ]),
  ],
  "1|Ordering numbers 1–5": [putInOrder(1, 5), countBack(1, 5)],
  "2|Recognising 0 (zero)": [
    (rng) => {
      const e = rng.pick(THINGS);
      const n = rng.int(1, 5);
      return mk(`A basket has ${row(e, n)}. All ${n} are eaten. How many are left?`, "0", ["1", String(n), String(n - 1 === 0 ? 2 : n - 1)], [`When all are taken away, nothing is left.`, "Nothing is zero, 0."], (k) => String(k + 5));
    },
    facts([
      { q: "Which plate has zero oranges? A: 🍊  B: (none)  C: 🍊🍊", a: "B", w: ["A", "C", "All of them"], why: "Zero means none." },
      { q: "How many legs does a fish have?", a: "0", w: ["1", "2", "4"], why: "A fish has no legs." },
      { q: "Zero means:", a: "none / nothing", w: ["one", "many", "five"] },
    ]),
  ],
  "2|Writing 0 (zero)": [
    facts([
      { q: "Which is the numeral for zero?", a: "0", w: ["O (the letter)", "1", "6"] },
      { q: 'Which word is the number 0?', a: "zero", w: ["one", "ten", "none of these"] },
      { q: "Which number comes just before 1?", a: "0", w: ["2", "5", "10"] },
    ]),
    (rng) => {
      const n = rng.int(1, 5);
      return mk(`${n} − ${n} = ?`, "0", [String(n), "1", String(2 * n)], [`Take all ${n} away and none is left.`, `${n} − ${n} = 0.`], (k) => String(k + 6));
    },
  ],
  "2|Writing 0–5": [countBack(0, 5)],
  "3|Sorting and classifying": [
    oddOneOut,
    facts([
      { q: "Which group is sorted by colour? A: 🔴🔴🔴  B: 🔴🔵🟢", a: "A", w: ["B", "Both", "Neither"] },
      { q: "We put 🐔 🐐 🐄 together because they are all:", a: "animals", w: ["fruits", "shapes", "colours"] },
      { q: "We put 🍊 🍌 🥭 together because they are all:", a: "fruits", w: ["animals", "balls", "pencils"] },
    ]),
  ],
  "3|Identifying numbers 6–9": [pickTheRow(6, 9), moreOrFewer(6, 9)],
  "3|Counting and reading numbers 1–9": [wordToCount(1, 9)],
  "3|Writing 6–9": [
    oneMoreLess(5, 9),
    (rng) => {
      const n = rng.int(6, 9);
      return mk(`How do we write "${words(n)}" as a number?`, String(n), [String(n - 1), String(n + 1 > 9 ? 5 : n + 1), String(n === 6 ? 9 : 6)], [`"${words(n)}" is ${n}.`], (k) => String(k + 10));
    },
  ],
  "3|Ordering numbers 6–9": [putInOrder(1, 9), biggestSmallest(1, 9)],
};

// ---------- Chapters 4–6: tens, numbers to 99, fractions ----------

const ch4to6: ExtraMakers = {
  "4|Recognising 10 as a group": [
    (rng) => {
      const n = rng.int(1, 9);
      return mk(`${n} + □ = 10. What is □?`, String(10 - n), [String(n), String(10 - n + 1), String(10 - n - 1)].filter((v) => Number(v) >= 0), [`Count on from ${n} to 10.`, `${10 - n} more makes 10.`], (k) => String(10 + k));
    },
  ],
  "4|Place value: tens and units": [
    (rng) => {
      const t = rng.int(1, 9);
      const u = rng.int(0, 9);
      return mk(`What number is ${t} ten${t === 1 ? "" : "s"} and ${u} unit${u === 1 ? "" : "s"}?`, String(10 * t + u), [String(10 * u + t), String(t + u), `${t}${u === 0 ? "" : u}0`], [`${t} tens = ${10 * t}.`, `${10 * t} + ${u} = ${10 * t + u}.`], (k) => String(10 * t + u + k));
    },
  ],
  "5|Identifying and reading numbers 1–99": [
    (rng) => {
      const n = rng.int(11, 99);
      return mk(`How do we write ${words(n)} as a number?`, String(n), [String(Number(String(n).split("").reverse().join("")) || n + 1), String(n + 10 > 99 ? n - 10 : n + 10), String(n + 1)], [`"${words(n)}" is ${n}.`], (k) => String(n + k + 1));
    },
    (rng) => {
      const n = rng.int(11, 99);
      const t = Math.floor(n / 10);
      const u = n % 10;
      return mk(`In ${n}, how many tens are there?`, String(t), [String(u === t ? t + 1 : u), String(n), String(t * 10)], [`${n} = ${t} tens and ${u} units.`], (k) => String(t + k + 1));
    },
  ],
  "5|Writing numbers 1–99": [
    (rng) => {
      const n = rng.int(10, 98);
      const by = rng.pick([1, 2, 10]);
      const start = Math.max(0, n - 2 * by);
      const seq = [start, start + by, start + 2 * by];
      return mk(`Fill the gap: ${seq.join(", ")}, □`, String(start + 3 * by), [String(start + 3 * by + 1), String(start + 2 * by + 1), String(start + 4 * by)], [`The numbers go up by ${by} each time.`, `${start + 2 * by} + ${by} = ${start + 3 * by}.`], (k) => String(start + 3 * by + k + 2));
    },
    (rng) => {
      const t = rng.int(1, 9);
      const u = rng.int(1, 9);
      return mk(`Which number has ${t} in the tens place and ${u} in the units place?`, String(10 * t + u), [String(10 * u + t === 10 * t + u ? t + u : 10 * u + t), String(t + u), String(10 * t)], [`Tens digit first, then units: ${t}${u}.`], (k) => String(10 * t + u + k));
    },
  ],
  "5|Ordering numbers 1–99": [putInOrder(10, 99), biggestSmallest(10, 99)],
  "6|One-half of a whole": [
    (rng) => {
      const n = rng.int(1, 9) * 2;
      const e = rng.pick(THINGS);
      return mk(`Share ${row(e, n)} into two equal halves. How many in one half?`, String(n / 2), [String(n), String(n / 2 + 1), String(n - 1)], [`Two equal groups of ${n / 2}.`, `Half of ${n} is ${n / 2}.`], (k) => String(n / 2 + k + 1));
    },
  ],
  "6|One-quarter of a whole": [
    (rng) => {
      const n = rng.int(1, 5) * 4;
      return mk(`What is one-quarter of ${n}?`, String(n / 4), [String(n / 2), String(n - 4), String(n / 4 + 1)], [`Share ${n} into 4 equal groups.`, `Each group has ${n / 4}.`], (k) => String(n / 4 + k + 2));
    },
  ],
  "6|Relationship between one-half and one-quarter": [
    facts([
      { q: "How many quarters make one half?", a: "2", w: ["1", "4", "3"] },
      { q: "How many quarters make a whole?", a: "4", w: ["2", "1", "3"] },
      { q: "Which is bigger: one-half or one-quarter of the same orange?", a: "one-half", w: ["one-quarter", "they are the same", "neither"] },
      { q: "How many halves make a whole?", a: "2", w: ["4", "1", "3"] },
    ]),
    (rng) => {
      const n = rng.int(1, 5) * 4;
      return mk(`Half of ${n} is ${n / 2}. What is half of that?`, String(n / 4), [String(n / 2), String(n), String(n / 4 + 1)], [`Half of ${n / 2} is ${n / 4}.`, `So half of a half is a quarter: ${n / 4} is one-quarter of ${n}.`], (k) => String(n / 4 + k + 2));
    },
  ],
};

// ---------- Chapters 7–9: addition, subtraction, open sentences ----------

const picAdd =
  (max: number): Maker =>
  (rng) => {
    const e = rng.pick(THINGS);
    const a = rng.int(1, max - 1);
    const b = rng.int(1, max - a);
    return mk(`${row(e, a)}  +  ${row(e, b)}  = ?`, String(a + b), [String(a + b + 1), String(a + b - 1), String(Math.abs(a - b))], [`Count all of them together.`, `${a} + ${b} = ${a + b}.`], (k) => String(a + b + k + 1));
  };
const storyAdd =
  (lo: number, max: number): Maker =>
  (rng) => {
    const [p] = two(rng);
    const e = rng.pick(THINGS);
    const a = rng.int(lo, max - 1);
    const b = rng.int(1, Math.max(1, max - a));
    return mk(`${p} has ${a} ${NAMES[e]} and gets ${b} more. How many now?`, String(a + b), [String(a + b + 1), String(Math.abs(a - b)), String(a + b - 1)], [`Add: ${a} + ${b}.`, `= ${a + b}.`], (k) => String(a + b + k + 1));
  };
const picSub =
  (max: number): Maker =>
  (rng) => {
    const e = rng.pick(THINGS);
    const a = rng.int(2, max);
    const b = rng.int(1, a - 1);
    return mk(`There are ${row(e, a)}. ${b} ${b === 1 ? "is" : "are"} taken away. How many are left?`, String(a - b), [String(a + b), String(a - b + 1), String(a - b - 1 < 0 ? a : a - b - 1)], [`Cover ${b} and count the rest.`, `${a} − ${b} = ${a - b}.`], (k) => String(a - b + k + 2));
  };
const storySub =
  (lo: number, max: number): Maker =>
  (rng) => {
    const [p] = two(rng);
    const e = rng.pick(THINGS);
    const a = rng.int(lo, max);
    const b = rng.int(1, a - 1);
    return mk(`${p} had ${a} ${NAMES[e]} and gave away ${b}. How many are left?`, String(a - b), [String(a + b), String(a - b + 1), String(a - b - 1 < 0 ? a : a - b - 1)], [`Subtract: ${a} − ${b}.`, `= ${a - b}.`], (k) => String(a - b + k + 2));
  };
const columnAdd: Maker = (rng) => {
  const a = rng.int(10, 25);
  const b = rng.int(10, 40 - a);
  const s = a + b;
  return mk(`Add in columns: ${a} + ${b}`, String(s), [String(s + 10), String(s - 1), String(Math.floor(a / 10) + Math.floor(b / 10) + (a % 10) + (b % 10))], [`Units: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Tens: ${Math.floor(a / 10)} + ${Math.floor(b / 10)}.`, `Answer: ${s}.`], (k) => String(s + k + 1));
};
const columnSub: Maker = (rng) => {
  const a = rng.int(20, 40);
  const b = rng.int(10, a - 5);
  return mk(`Subtract: ${a} − ${b}`, String(a - b), [String(a + b), String(a - b + 10), String(a - b - 1)], [`Count back ${b} from ${a}, or subtract tens then units.`, `${a} − ${b} = ${a - b}.`], (k) => String(a - b + k + 2));
};

const ch7to9: ExtraMakers = {
  "7|Addition with sum less than 5": [picAdd(4), storyAdd(1, 4)],
  "7|Addition with sum less than 10": [picAdd(9), storyAdd(2, 9)],
  "7|Addition with sum less than 18": [
    storyAdd(5, 17),
    (rng) => {
      const a = rng.int(5, 9);
      const b = rng.int(10 - a, Math.min(9, 17 - a));
      return mk(`Make 10 first: ${a} + ${b} = ?`, String(a + b), [String(a + b + 1), String(a + b - 1), `1${a + b}`], [`${a} + ${10 - a} = 10, and ${b - (10 - a)} more.`, `10 + ${b - (10 - a)} = ${a + b}.`], (k) => String(a + b + k + 1));
    },
  ],
  "7|Addition of 2-digit numbers (sum not more than 40)": [columnAdd, storyAdd(10, 40)],
  "8|Subtraction of numbers not greater than 9": [picSub(9), storySub(2, 9)],
  "8|Subtraction of numbers not greater than 18": [
    storySub(10, 18),
    (rng) => {
      const a = rng.int(10, 18);
      const b = rng.int(2, 9);
      return mk(`What is ${b} less than ${a}?`, String(a - b), [String(a + b), String(a - b + 1), String(b)], [`"${b} less than ${a}" means ${a} − ${b}.`, `= ${a - b}.`], (k) => String(a - b + k + 2));
    },
  ],
  "8|Subtraction of numbers not greater than 40": [columnSub, storySub(20, 40)],
  "9|Missing number in addition: a + □ = c": [
    (rng) => {
      const e = rng.pick(THINGS);
      const a = rng.int(1, 6);
      const b = rng.int(1, 6);
      return mk(`${row(e, a)} + □ = ${a + b}. How many go in the box?`, String(b), [String(a), String(a + b), String(b + 1)], [`Count on from ${a} to ${a + b}.`, `□ = ${b}.`], (k) => String(b + k + 2));
    },
    (rng) => {
      const a = rng.int(10, 20);
      const b = rng.int(2, 15);
      return mk(`${a} + □ = ${a + b}`, String(b), [String(a + b), String(a), String(b + 1)], [`□ = ${a + b} − ${a}.`, `= ${b}.`], (k) => String(b + k + 2));
    },
  ],
  "9|Missing numbers in addition sentences: □ + b = c": [
    (rng) => {
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      return mk(`□ + ${b} = ${a + b}`, String(a), [String(b), String(a + b), String(a + 1)], [`What number and ${b} make ${a + b}?`, `□ = ${a + b} − ${b} = ${a}.`], (k) => String(a + k + 2));
    },
    (rng) => {
      const [p] = two(rng);
      const a = rng.int(2, 15);
      const b = rng.int(2, 15);
      return mk(`${p} had some sweets. Mum gave ${b} more. Now there are ${a + b}. How many were there at first?`, String(a), [String(a + b + b), String(b), String(a + 1)], [`□ + ${b} = ${a + b}.`, `□ = ${a}.`], (k) => String(a + k + 2));
    },
  ],
  "9|Using the number line": [
    (rng) => {
      const a = rng.int(0, 10);
      const b = rng.int(1, 8);
      return mk(`Start at ${a} on the number line and jump forward ${b}. Where do you land?`, String(a + b), [String(a + b + 1), String(Math.abs(a - b)), String(a + b - 1)], [`Count ${b} jumps: ${Array.from({ length: b }, (_, i) => a + i + 1).join(", ")}.`, `You land on ${a + b}.`], (k) => String(a + b + k + 1));
    },
    (rng) => {
      const a = rng.int(6, 18);
      const b = rng.int(1, 5);
      return mk(`Start at ${a} on the number line and jump back ${b}. Where do you land?`, String(a - b), [String(a + b), String(a - b + 1), String(a - b - 1)], [`Count back ${b}: ${Array.from({ length: b }, (_, i) => a - i - 1).join(", ")}.`, `You land on ${a - b}.`], (k) => String(a - b + k + 2));
    },
  ],
  "9|Missing number in subtraction: a − □ = c": [
    (rng) => {
      const a = rng.int(5, 18);
      const b = rng.int(1, a - 1);
      return mk(`${a} − □ = ${a - b}`, String(b), [String(a), String(a - b), String(b + 1)], [`How many were taken from ${a} to leave ${a - b}?`, `□ = ${a} − ${a - b} = ${b}.`], (k) => String(b + k + 2));
    },
    (rng) => {
      const [p] = two(rng);
      const a = rng.int(8, 20);
      const b = rng.int(2, a - 2);
      return mk(`${p} had ${a} biscuits and ate some. ${a - b} are left. How many were eaten?`, String(b), [String(a), String(a - b), String(a + a - b)], [`${a} − □ = ${a - b}.`, `□ = ${b}.`], (k) => String(b + k + 2));
    },
  ],
  "9|Missing numbers in subtraction sentences: □ − b = c": [
    (rng) => {
      const b = rng.int(1, 9);
      const c = rng.int(1, 9);
      return mk(`□ − ${b} = ${c}`, String(b + c), [String(Math.abs(c - b) || c + 2), String(b), String(c)], [`Add back what was taken: ${c} + ${b}.`, `□ = ${b + c}.`], (k) => String(b + c + k + 1));
    },
    (rng) => {
      const [p] = two(rng);
      const b = rng.int(2, 9);
      const c = rng.int(2, 12);
      return mk(`${p} gave away ${b} pencils and has ${c} left. How many did ${p} have at first?`, String(b + c), [String(Math.abs(c - b) || 1), String(c), String(b + c + 1)], [`□ − ${b} = ${c}.`, `□ = ${c} + ${b} = ${b + c}.`], (k) => String(b + c + k + 2));
    },
  ],
  "9|Word problems": [storyAdd(3, 20), storySub(5, 20)],
};

// ---------- Chapters 10–13: money, length, time, weight ----------

const COINS = [1, 2, 5, 10, 20, 50];
const ch10to13: ExtraMakers = {
  "10|Nigerian coins and notes": [
    facts([
      { q: "Which is worth more: a ₦50 note or a ₦20 note?", a: "₦50", w: ["₦20", "They are the same", "Neither"] },
      { q: "Which is the smallest of these: ₦5, ₦10, ₦1, ₦20?", a: "₦1", w: ["₦5", "₦10", "₦20"] },
      { q: "The sign ₦ stands for:", a: "naira", w: ["kobo", "dollar", "pound"] },
      { q: "How many ₦10 notes make ₦20?", a: "2", w: ["1", "10", "20"] },
    ]),
    (rng) => {
      const n = rng.pick([5, 10, 20, 50]);
      const parts = n === 50 ? 5 : n === 20 ? 2 : n === 10 ? 2 : 5;
      const each = n / parts;
      return mk(`How many ₦${each} make ₦${n}?`, String(parts), [String(n), String(each), String(parts + 1)], [`Count in ${each}s up to ${n}.`, `${parts} × ₦${each} = ₦${n}.`], (k) => String(parts + k + 2));
    },
  ],
  "10|Sum of two or three coins or notes": [
    (rng) => {
      const a = rng.pick(COINS);
      const b = rng.pick(COINS.filter((c) => c + a <= 70));
      return mk(`Bisi has ₦${a} and ₦${b}. How much is that altogether?`, `₦${a + b}`, [`₦${Math.abs(a - b) || a + b + 5}`, `₦${a + b + 1}`, `₦${a + b + 10}`], [`₦${a} + ₦${b} = ₦${a + b}.`], (k) => `₦${a + b + k + 2}`);
    },
    (rng) => {
      const a = rng.pick([1, 2, 5, 10]);
      const b = rng.pick([1, 2, 5, 10]);
      const c = rng.pick([5, 10, 20]);
      return mk(`Add: ₦${a} + ₦${b} + ₦${c}`, `₦${a + b + c}`, [`₦${a + b}`, `₦${a + b + c + 1}`, `₦${a + c}`], [`₦${a} + ₦${b} = ₦${a + b}; then + ₦${c}.`, `= ₦${a + b + c}.`], (k) => `₦${a + b + c + k + 2}`);
    },
  ],
  "10|Shopping with ₦50 and receiving change": [
    (rng) => {
      const a = rng.int(2, 20);
      const b = rng.int(2, 25);
      return mk(`A biscuit costs ₦${a} and a sweet costs ₦${b}. You pay with ₦50. What is your change?`, `₦${50 - a - b}`, [`₦${a + b}`, `₦${50 - a}`, `₦${50 - a - b + 1}`], [`Cost = ₦${a} + ₦${b} = ₦${a + b}.`, `Change = ₦50 − ₦${a + b} = ₦${50 - a - b}.`], (k) => `₦${50 - a - b + k + 2}`);
    },
    (rng) => {
      const price = rng.int(3, 12);
      const n = rng.int(2, Math.floor(50 / price));
      return mk(`Pencils cost ₦${price} each. Can you buy ${n} pencils with ₦50, and how much is left?`, `Yes, ₦${50 - price * n} is left`, [`No, it is not enough`, `Yes, ₦${50 - price} is left`, `Yes, ₦${price * n} is left`], [`${n} pencils cost ₦${price * n}.`, `₦50 − ₦${price * n} = ₦${50 - price * n}.`], (k) => `Yes, ₦${50 - price * n + k} is left`);
    },
  ],
  "11|Idea of length": [
    facts([
      { q: "Length tells us how ______ something is.", a: "long", w: ["heavy", "hot", "old"] },
      { q: "Which word describes length?", a: "long", w: ["heavy", "sweet", "loud"] },
      { q: "Which is the longest?", a: "a bus 🚌", w: ["a pencil ✏️", "a book 📘", "a spoon 🥄"] },
    ]),
    facts([
      { q: "Which is the shortest?", a: "an ant 🐜", w: ["a goat 🐐", "a car 🚗", "a tree 🌳"] },
      { q: "A snake is long. A worm is:", a: "short", w: ["heavy", "tall", "longer than a snake"] },
      { q: "Which is taller?", a: "a palm tree 🌴", w: ["a chair 🪑", "a cup ☕", "a ball ⚽"] },
    ]),
  ],
  "11|Comparing length": [
    (rng) => {
      const [p, q] = two(rng);
      const a = rng.int(3, 9);
      let b = rng.int(3, 9);
      if (b === a) b += 1;
      const longer = a > b ? p : q;
      return mk(`${p}'s ribbon is ${a} hand spans. ${q}'s ribbon is ${b} hand spans. Whose ribbon is longer?`, longer, [longer === p ? q : p, "They are the same", "Nobody's"], [`${Math.max(a, b)} spans is more than ${Math.min(a, b)} spans.`, `${longer}'s ribbon is longer.`], (k) => `Ribbon ${k}`);
    },
    (rng) => {
      const a = rng.int(5, 12);
      const b = rng.int(2, a - 1);
      return mk(`A stick is ${a} handspans long. Another is ${b} handspans. How much longer is the first?`, `${a - b} handspans`, [`${a + b} handspans`, `${a} handspans`, `${a - b + 1} handspans`], [`${a} − ${b} = ${a - b}.`], (k) => `${a - b + k + 1} handspans`);
    },
  ],
  "11|Ordering length": [
    facts([
      { q: "Order from shortest to longest: bus, pencil, table", a: "pencil, table, bus", w: ["bus, table, pencil", "table, pencil, bus", "pencil, bus, table"] },
      { q: "Order from longest to shortest: ruler, chalk, broom", a: "broom, ruler, chalk", w: ["chalk, ruler, broom", "ruler, broom, chalk", "broom, chalk, ruler"] },
      { q: "Order from shortest to tallest: baby, mother, house", a: "baby, mother, house", w: ["house, mother, baby", "mother, baby, house", "baby, house, mother"] },
    ]),
    (rng) => {
      const names = rng.shuffle(["red", "blue", "green"]);
      const lens = rng.shuffle([rng.int(2, 4), rng.int(5, 7), rng.int(8, 10)]);
      const order = [0, 1, 2].sort((i, j) => lens[i] - lens[j]).map((i) => names[i]);
      return mk(`Ropes: ${names.map((n, i) => `${n} ${lens[i]} steps`).join(", ")}. Order them from shortest.`, order.join(", "), [[...order].reverse().join(", "), names.join(", "), [order[1], order[0], order[2]].join(", ")], [`Shortest has fewest steps: ${order[0]}.`, `Then ${order[1]}, then ${order[2]}.`], (k) => `${order.join(", ")} (${k})`);
    },
  ],
  "11|Natural units of measuring length": [
    facts([
      { q: "Which can we use to measure the length of a table?", a: "hand spans", w: ["a cup", "a clock", "a scale"] },
      { q: "We can measure the length of the classroom with our:", a: "footsteps (paces)", w: ["ears", "eyes", "a cup"] },
    ]),
  ],
  "11|Things that can be measured in our environment": [
    facts([
      { q: "Which can we measure with hand spans?", a: "the length of a desk", w: ["how sweet a mango is", "how loud a bell is", "the colour of a bag"] },
      { q: "Which can we measure with footsteps?", a: "the length of the football field", w: ["the weight of a goat", "the time of day", "the taste of rice"] },
      { q: "Which is a length we can measure at home?", a: "the length of a bed", w: ["the smell of soup", "the sound of a radio", "the colour of a wall"] },
    ]),
    (rng) => {
      const a = rng.int(4, 12);
      return mk(`Tunde measures the door with his hand spans and gets ${a}. His father's hand span is bigger. Will his father get more or fewer spans?`, "fewer", ["more", "the same", `exactly ${a * 2}`], ["A bigger hand span covers more length each time.", "So fewer spans are needed."], (k) => `${k} more`);
    },
  ],
  "12|The idea of time": [
    facts([
      { q: "Which do we do in the morning?", a: "brush our teeth and go to school", w: ["go to bed at night", "eat supper", "watch the stars"] },
      { q: "Which comes first in a day?", a: "morning", w: ["afternoon", "evening", "night"] },
      { q: "Which comes after afternoon?", a: "evening", w: ["morning", "dawn", "noon"] },
      { q: "We sleep at:", a: "night", w: ["morning", "afternoon", "breakfast time"] },
    ]),
    facts([
      { q: "Which day comes after Monday?", a: "Tuesday", w: ["Sunday", "Wednesday", "Friday"] },
      { q: "Which day comes before Friday?", a: "Thursday", w: ["Saturday", "Wednesday", "Monday"] },
      { q: "How many days are in a week?", a: "7", w: ["5", "6", "10"] },
      { q: "Which day do we not go to school?", a: "Sunday", w: ["Monday", "Wednesday", "Thursday"] },
    ]),
  ],
  "12|Telling the time to the hour": [
    (rng) => {
      const h = rng.int(1, 11);
      return mk(`It is ${h} o'clock. What time will it be 1 hour later?`, `${h + 1} o'clock`, [`${h - 1 || 12} o'clock`, `${h} o'clock`, `${h + 2} o'clock`], [`One hour after ${h} o'clock is ${h + 1} o'clock.`], (k) => `${h + k + 2} o'clock`);
    },
  ],
  "13|Heavy and light objects": [
    facts([
      { q: "Which is heavier?", a: "a bag of rice", w: ["a feather", "a leaf", "a sheet of paper"] },
      { q: "Which is lighter?", a: "a balloon 🎈", w: ["a big stone", "a bag of cement", "a goat"] },
      { q: "Which is the heaviest?", a: "a car 🚗", w: ["a bicycle 🚲", "a ball ⚽", "a pencil ✏️"] },
    ]),
    facts([
      { q: "Which is the lightest?", a: "a feather 🪶", w: ["a yam", "a brick", "a bucket of water"] },
      { q: "A full bucket of water is ______ than an empty bucket.", a: "heavier", w: ["lighter", "shorter", "the same weight"] },
      { q: "When we lift a heavy load we feel it:", a: "pulling our arms down", w: ["floating up", "getting longer", "getting hot"] },
    ]),
  ],
  "13|Comparing weights of objects": [
    (rng) => {
      const a = rng.int(3, 10);
      let b = rng.int(3, 10);
      if (b === a) b += 1;
      const heavier = a > b ? "the yam" : "the pawpaw";
      return mk(`On a see-saw scale, the yam balances ${a} stones and the pawpaw balances ${b} stones. Which is heavier?`, heavier, [heavier === "the yam" ? "the pawpaw" : "the yam", "they weigh the same", "neither"], [`More stones means heavier.`, `${heavier === "the yam" ? a : b} is more than ${heavier === "the yam" ? b : a}, so ${heavier} is heavier.`], (k) => `stone ${k}`);
    },
  ],
};

// ---------- Chapters 14–16: shapes and pictograms ----------

const ch14to16: ExtraMakers = {
  "14|Sorting three-dimensional shapes": [
    facts([
      { q: "Which of these can roll?", a: "a ball", w: ["a box", "a brick", "a book"] },
      { q: "Which shape can stack flat on top of another?", a: "a box (cuboid)", w: ["a ball (sphere)", "an orange", "a marble"] },
      { q: "A tin of milk is shaped like a:", a: "cylinder", w: ["cube", "sphere", "cone"] },
    ]),
    facts([
      { q: "Which two are the same shape? ball, orange, box, brick", a: "ball and orange", w: ["ball and box", "orange and brick", "box and ball"] },
      { q: "Which group can all roll? A: ball, tin, orange  B: box, brick, book", a: "A", w: ["B", "both", "neither"] },
      { q: "Which group has flat faces only? A: dice, box, brick  B: ball, egg, orange", a: "A", w: ["B", "both", "neither"] },
    ]),
  ],
  "14|Identifying and naming solids": [
    facts([
      { q: "A football is shaped like a:", a: "sphere", w: ["cube", "cylinder", "cuboid"] },
      { q: "A dice is shaped like a:", a: "cube", w: ["sphere", "cone", "cylinder"] },
      { q: "An ice-cream cone is shaped like a:", a: "cone", w: ["cube", "cylinder", "sphere"] },
    ]),
    facts([
      { q: "A matchbox is shaped like a:", a: "cuboid", w: ["cone", "sphere", "cylinder"] },
      { q: "A drum is shaped like a:", a: "cylinder", w: ["cube", "cone", "cuboid"] },
      { q: "An orange is shaped like a:", a: "sphere", w: ["cuboid", "cube", "cone"] },
    ]),
  ],
  "14|Three-dimensional shapes in our environment": [
    facts([
      { q: "Which object at home is shaped like a cylinder?", a: "a tin of tomatoes", w: ["a book", "an orange", "a dice"] },
      { q: "Which object in class is shaped like a cuboid?", a: "the chalk box", w: ["the football", "the clock face", "a marble"] },
      { q: "Which fruit is shaped like a sphere?", a: "an orange", w: ["a banana", "a pawpaw", "a pineapple"] },
    ]),
    facts([
      { q: "A water tank on a house is often shaped like a:", a: "cylinder", w: ["cone", "sphere", "cube"] },
      { q: "A carton of juice is shaped like a:", a: "cuboid", w: ["sphere", "cone", "cylinder"] },
      { q: "A party hat is shaped like a:", a: "cone", w: ["cube", "cylinder", "sphere"] },
    ]),
  ],
  "14|Cubes and cuboids": [
    facts([
      { q: "How many faces does a cube have?", a: "6", w: ["4", "8", "12"] },
      { q: "All the faces of a cube are:", a: "squares of the same size", w: ["circles", "triangles", "different sizes"] },
      { q: "How many corners does a cube have?", a: "8", w: ["6", "4", "12"] },
    ]),
    facts([
      { q: "How is a cuboid different from a cube?", a: "Its faces are not all the same size", w: ["It can roll", "It has no corners", "It has 3 faces"] },
      { q: "How many faces does a cuboid have?", a: "6", w: ["5", "8", "4"] },
      { q: "Which is a cube?", a: "a dice", w: ["a matchbox", "a brick", "a ball"] },
    ]),
  ],
  "15|Sorting two-dimensional shapes": [
    facts([
      { q: "Which shape has no corners?", a: "circle", w: ["square", "rectangle", "triangle"] },
      { q: "Which shape has 3 sides?", a: "triangle", w: ["square", "circle", "rectangle"] },
      { q: "Which shape has 4 equal sides?", a: "square", w: ["rectangle", "triangle", "circle"] },
    ]),
    (rng) => {
      const sq = rng.int(1, 4);
      const ci = rng.int(1, 4);
      const tr = rng.int(1, 4);
      const ask = rng.pick(["⬛ squares", "⚪ circles", "🔺 triangles"]);
      const n = ask.includes("squares") ? sq : ask.includes("circles") ? ci : tr;
      const mix = rng.shuffle([...Array(sq).fill("⬛"), ...Array(ci).fill("⚪"), ...Array(tr).fill("🔺")]).join(" ");
      return mk(`Sort the shapes. How many ${ask}? ${mix}`, String(n), [String(sq + ci + tr), String(n + 1), String(n === 1 ? 2 : n - 1)], [`Count only the ${ask.split(" ")[1]}.`, `There are ${n}.`], (k) => String(n + k + 2));
    },
  ],
  "15|Naming squares, rectangles and circles": [
    facts([
      { q: "What shape is ⚪?", a: "circle", w: ["square", "rectangle", "triangle"] },
      { q: "What shape is ⬛?", a: "square", w: ["circle", "rectangle", "triangle"] },
      { q: "What shape is ▬ (long and flat with 4 corners)?", a: "rectangle", w: ["square", "circle", "triangle"] },
    ]),
    facts([
      { q: "A shape with 4 sides, 2 long and 2 short, is a:", a: "rectangle", w: ["square", "circle", "triangle"] },
      { q: "A round shape with no sides is a:", a: "circle", w: ["square", "rectangle", "triangle"] },
      { q: "A shape with 4 equal sides and 4 corners is a:", a: "square", w: ["rectangle", "circle", "triangle"] },
    ]),
  ],
  "15|Squares and rectangles": [
    facts([
      { q: "How many corners does a rectangle have?", a: "4", w: ["3", "0", "5"] },
      { q: "How many sides does a square have?", a: "4", w: ["3", "5", "6"] },
      { q: "Which has all sides equal?", a: "square", w: ["rectangle", "both", "neither"] },
    ]),
    (rng) => {
      const n = rng.int(2, 6);
      return mk(`How many sides do ${n} squares have altogether?`, String(4 * n), [String(n), String(4 * n + 4), String(3 * n)], [`Each square has 4 sides.`, `${n} × 4 = ${4 * n}.`], (k) => String(4 * n + k));
    },
  ],
  "15|Squares, rectangles and circles in our environment": [
    facts([
      { q: "The face of a wall clock is shaped like a:", a: "circle", w: ["square", "rectangle", "triangle"] },
      { q: "A classroom door is shaped like a:", a: "rectangle", w: ["circle", "triangle", "square"] },
      { q: "A plate is shaped like a:", a: "circle", w: ["rectangle", "square", "triangle"] },
    ]),
    facts([
      { q: "A chalkboard is shaped like a:", a: "rectangle", w: ["circle", "triangle", "sphere"] },
      { q: "A biscuit cracker with 4 equal sides is a:", a: "square", w: ["circle", "triangle", "cone"] },
      { q: "A coin is shaped like a:", a: "circle", w: ["square", "rectangle", "triangle"] },
    ]),
  ],
  "16|Answering questions from pictures": [
    (rng) => {
      const fruits = ["🍊", "🍌", "🥭"];
      const n = fruits.map(() => rng.int(1, 6));
      if (n[0] === n[1] && n[1] === n[2]) n[2] = n[2] === 6 ? 5 : n[2] + 1;
      const most = Math.max(...n);
      const idx = n.indexOf(most);
      const tie = n.filter((v) => v === most).length > 1;
      const lines = fruits.map((f, i) => `${NAMES[f]}: ${row(f, n[i])}`).join("   ");
      if (tie) {
        const total = n[0] + n[1] + n[2];
        return mk(`Pictogram of fruits sold. ${lines}. How many fruits were sold altogether?`, String(total), [String(total + 1), String(most), String(total - 1)], [`${n.join(" + ")} = ${total}.`], (k) => String(total + k + 2));
      }
      return mk(`Pictogram of fruits sold. ${lines}. Which fruit was sold the most?`, NAMES[fruits[idx]], fruits.filter((_, i) => i !== idx).map((f) => NAMES[f]).concat(["they are the same"]), [`Count each row: ${n.join(", ")}.`, `The longest row is ${NAMES[fruits[idx]]} with ${most}.`], (k) => `fruit ${k}`);
    },
    (rng) => {
      const a = rng.int(2, 7);
      let b = rng.int(2, 7);
      if (b === a) b += 1;
      return mk(`Pictogram of pets: 🐐 goats: ${row("🐐", a)}   🐔 chickens: ${row("🐔", b)}. How many more ${a > b ? "goats than chickens" : "chickens than goats"}?`, String(Math.abs(a - b)), [String(a + b), String(Math.max(a, b)), String(Math.abs(a - b) + 1)], [`Goats ${a}, chickens ${b}.`, `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}.`], (k) => String(Math.abs(a - b) + k + 2));
    },
  ],
};

export const P1_EXTRA: ExtraMakers = { ...ch1to3, ...ch4to6, ...ch7to9, ...ch10to13, ...ch14to16 };
