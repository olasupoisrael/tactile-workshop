// src/lib/class-practice/syllabus/p1.ts
// Primary 1 Mathematics, in the chapter and unit order of Learn Africa's New
// Method Mathematics for Primary Schools 1 teacher's guide (16 chapters).
// The guide has no term split; chapters 1–6 are taught in the first term,
// 7–9 in the second and 10–16 in the third, as in the existing class topics.
import type { Rng } from "@/lib/curriculum/types";
import { facts, mk, words } from "./jss1";
import { withExtras } from "./extras";
import { P1_EXTRA } from "./p1-extra";
import type { MadeQuestion, Syllabus, SyllabusChapter } from "./types";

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
const row = (e: string, n: number) => Array.from({ length: n }, () => e).join(" ");
const near = (n: number, lo: number, hi: number) =>
  [n + 1, n - 1, n + 2, n - 2, n + 3].filter((v) => v >= lo && v <= hi && v !== n).map(String);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Count the pictures: n between lo and hi. */
const countMaker =
  (lo: number, hi: number) =>
  (rng: Rng): MadeQuestion => {
    const n = rng.int(lo, hi);
    const e = rng.pick(THINGS);
    return mk(
      `How many are there? ${row(e, n)}`,
      String(n),
      near(n, 0, 99),
      [
        `Touch each one as you count: ${Array.from({ length: n }, (_, i) => i + 1).join(", ")}.`,
        `There ${n === 1 ? "is" : "are"} ${n} ${n === 1 ? "of them" : NAMES[e]}.`,
      ],
      (k) => String(n + k + 3),
      "Point to each picture once as you count.",
    );
  };

/** Number word → numeral, or numeral → word. */
const readMaker =
  (lo: number, hi: number) =>
  (rng: Rng): MadeQuestion => {
    const n = rng.int(lo, hi);
    const others = near(n, lo, hi).slice(0, 3);
    while (others.length < 3) others.push(String(hi + others.length + 1));
    return rng.next() < 0.5
      ? mk(`Which number is "${words(n)}"?`, String(n), others, [`"${words(n)}" is written ${n}.`], (k) =>
          String(n + k + 4),
        )
      : mk(
          `How do we write ${n} in words?`,
          words(n),
          others.map((o) => words(Number(o))),
          [`${n} is read "${words(n)}".`],
          (k) => words(n + k + 4),
        );
  };

/** Which number comes next / before / between, or the biggest. */
const orderMaker =
  (lo: number, hi: number) =>
  (rng: Rng): MadeQuestion => {
    const kind = rng.int(0, 3);
    if (kind === 0) {
      const n = rng.int(lo, hi - 1);
      return mk(
        `What number comes just after ${n}?`,
        String(n + 1),
        [String(n - 1), String(n + 2), String(n)].filter((v) => Number(v) >= 0),
        [`Count on from ${n}: ${n}, ${n + 1}.`, `${n + 1} comes after ${n}.`],
        (k) => String(n + k + 3),
      );
    }
    if (kind === 1) {
      const n = rng.int(lo + 1, hi);
      return mk(
        `What number comes just before ${n}?`,
        String(n - 1),
        [String(n + 1), String(n), String(n - 2)].filter((v) => Number(v) >= 0),
        [`Count back from ${n}: ${n}, ${n - 1}.`, `${n - 1} comes before ${n}.`],
        (k) => String(n + k + 2),
      );
    }
    if (kind === 2) {
      const n = rng.int(lo + 1, hi - 1);
      return mk(
        `What number comes between ${n - 1} and ${n + 1}?`,
        String(n),
        [String(n - 1), String(n + 1), String(n + 2)],
        [`Count: ${n - 1}, ${n}, ${n + 1}.`, `${n} is in the middle.`],
        (k) => String(n + k + 3),
      );
    }
    const set = new Set<number>();
    while (set.size < 4) set.add(rng.int(lo, hi));
    const xs = [...set];
    const big = rng.next() < 0.5;
    const ans = big ? Math.max(...xs) : Math.min(...xs);
    return mk(
      `Which number is the ${big ? "biggest" : "smallest"}: ${xs.join(", ")}?`,
      String(ans),
      xs.filter((x) => x !== ans).map(String),
      [
        `In order from smallest: ${[...xs].sort((a, b) => a - b).join(", ")}.`,
        `The ${big ? "biggest" : "smallest"} is ${ans}.`,
      ],
      (k) => String(ans + k + 1),
      hi > 9 ? "Compare the tens first. If the tens are the same, compare the units." : undefined,
    );
  };

/** Fill the missing number in a counting row. */
const missingInRow =
  (lo: number, hi: number) =>
  (rng: Rng): MadeQuestion => {
    const start = rng.int(lo, Math.max(lo, hi - 4));
    const seq = [0, 1, 2, 3, 4].map((i) => start + i);
    const gap = rng.int(1, 3);
    const shown = seq.map((v, i) => (i === gap ? "__" : String(v))).join(", ");
    return mk(
      `Write the missing number: ${shown}`,
      String(seq[gap]),
      [String(seq[gap] + 1), String(seq[gap] - 1), String(seq[gap] + 2)],
      [`Count on by one: ${seq.join(", ")}.`, `The missing number is ${seq[gap]}.`],
      (k) => String(seq[gap] + k + 3),
    );
  };

const sortFacts = facts([
  {
    q: "Which one is NOT a fruit? 🍊 🥭 🍌 ⚽",
    a: "⚽",
    w: ["🍊", "🥭", "🍌"],
    why: "The orange, mango and banana are fruits. The ball is not.",
  },
  {
    q: "Which one is NOT an animal? 🐔 🐐 🐟 ✏️",
    a: "✏️",
    w: ["🐔", "🐐", "🐟"],
    why: "The chicken, goat and fish are animals. The pencil is not.",
  },
  {
    q: "Which one does NOT belong with the others? 🔵 🟦 🔺 ⚽",
    a: "⚽",
    w: ["🔵", "🟦", "🔺"],
    why: "The circle, square and triangle are flat shapes; the ball is a toy you can hold and roll.",
  },
  {
    q: "Which shape is different? 🔵 🔵 🔺 🔵",
    a: "🔺",
    w: ["🔵", "⚽", "🟦"],
    why: "Three are circles; the triangle is a different shape.",
  },
  {
    q: "Ada sorts things into a group of things we can eat. Which one goes in the group?",
    a: "🍌",
    w: ["🪑", "✏️", "👟"],
    why: "We can eat a banana. A chair, a pencil and a shoe are not food.",
  },
  {
    q: "Which group has the same number of things as ✋ (the fingers on one hand)?",
    a: "🍊 🍊 🍊 🍊 🍊",
    w: ["🍊 🍊 🍊", "🍊 🍊 🍊 🍊", "🍊 🍊"],
    why: "One hand has 5 fingers. The group of 5 oranges matches.",
  },
]);

// ---------- Chapter 1 ----------
const C1: SyllabusChapter = {
  n: 1,
  title: "Whole numbers 1–5",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Sorting and classifying objects", makers: [sortFacts] },
    { title: "Identifying numbers of objects 1–5", makers: [countMaker(1, 5)] },
    { title: "Reading numbers 1–5", makers: [readMaker(1, 5)] },
    { title: "Writing numbers 1–5", makers: [missingInRow(1, 5)] },
    { title: "Ordering numbers 1–5", makers: [orderMaker(1, 5)] },
  ],
};

// ---------- Chapter 2 ----------
const C2: SyllabusChapter = {
  n: 2,
  title: "Whole number 0 (zero)",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Recognising 0 (zero)",
      makers: [
        (rng) => {
          const n = rng.int(2, 5);
          const e = rng.pick(THINGS);
          return mk(
            `A basket had ${n} ${NAMES[e]}: ${row(e, n)}. ${n === 2 ? "Both" : `All ${n}`} were taken away. How many are left?`,
            "0",
            [String(n), "1", String(n + 1)],
            ["Nothing is left in the basket.", "We write nothing as 0 (zero)."],
            (k) => String(k + 2),
          );
        },
      ],
    },
    {
      title: "Writing 0 (zero)",
      makers: [
        facts([
          {
            q: "How do we write 'nothing' as a number?",
            a: "0",
            w: ["1", "10", "O"],
            why: "Zero (0) means nothing at all.",
          },
          {
            q: "An empty plate has how many oranges on it?",
            a: "0",
            w: ["1", "2", "5"],
            why: "There are none, so we write 0.",
          },
          { q: "Which number is smaller than 1?", a: "0", w: ["2", "5", "3"], why: "0 comes just before 1." },
        ]),
      ],
    },
    { title: "Writing 0–5", makers: [missingInRow(0, 5), orderMaker(0, 5)] },
  ],
};

// ---------- Chapter 3 ----------
const C3: SyllabusChapter = {
  n: 3,
  title: "Whole numbers 6–9",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Sorting and classifying", makers: [sortFacts] },
    { title: "Identifying numbers 6–9", makers: [countMaker(6, 9)] },
    { title: "Counting and reading numbers 1–9", makers: [readMaker(1, 9), countMaker(1, 9)] },
    { title: "Writing 6–9", makers: [missingInRow(5, 9)] },
    { title: "Ordering numbers 6–9", makers: [orderMaker(6, 9)] },
  ],
};

// ---------- Chapter 4 ----------
const C4: SyllabusChapter = {
  n: 4,
  title: "Whole number 10 (tens and units)",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Recognising 10 as a group",
      makers: [
        (rng) => {
          const b = rng.int(1, 9);
          const s = rng.int(0, 9);
          return mk(
            `Ten sticks are tied into one bundle. Musa has ${b} bundle${b > 1 ? "s" : ""} and ${s} loose stick${s === 1 ? "" : "s"}. How many sticks is that?`,
            String(10 * b + s),
            [String(b + s), String(10 * s + b), String(10 * b + s + 10)].filter((v) => v !== String(10 * b + s)),
            [`${b} bundle${b > 1 ? "s" : ""} of ten = ${10 * b} sticks.`, `${10 * b} + ${s} = ${10 * b + s} sticks.`],
            (k) => String(10 * b + s + k + 1),
            "Each bundle is a TEN; each loose stick is a UNIT.",
          );
        },
        countMaker(10, 10),
      ],
    },
    {
      title: "Place value: tens and units",
      makers: [
        (rng) => {
          const n = rng.int(11, 99);
          const t = Math.floor(n / 10);
          const u = n % 10;
          const askT = rng.next() < 0.5;
          const ans = askT ? t : u;
          return mk(
            `How many ${askT ? "tens" : "units"} are in ${n}?`,
            String(ans),
            [String(askT ? u : t), String(n), String(ans + 1)],
            [
              `${n} = ${t} tens and ${u} units.`,
              `So there ${ans === 1 ? "is" : "are"} ${ans} ${askT ? "ten" : "unit"}${ans === 1 ? "" : "s"}.`,
            ],
            (k) => String(ans + k + 2),
          );
        },
        (rng) => {
          const t = rng.int(1, 9);
          const u = rng.int(0, 9);
          return mk(
            `What number has ${t} tens and ${u} units?`,
            String(10 * t + u),
            [String(10 * u + t), String(t + u), String(10 * t + u + 10)].filter((v) => v !== String(10 * t + u)),
            [`${t} tens = ${10 * t}.`, `${10 * t} + ${u} = ${10 * t + u}.`],
            (k) => String(10 * t + u + k + 1),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 5 ----------
const C5: SyllabusChapter = {
  n: 5,
  title: "Whole numbers 1–99",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Identifying and reading numbers 1–99", makers: [readMaker(10, 99)] },
    { title: "Writing numbers 1–99", makers: [missingInRow(10, 99)] },
    { title: "Ordering numbers 1–99", makers: [orderMaker(10, 99)] },
  ],
};

// ---------- Chapter 6 ----------
const C6: SyllabusChapter = {
  n: 6,
  title: "Fractions",
  term: 1,
  world: "market",
  sections: [
    {
      title: "One-half of a whole",
      makers: [
        (rng) => {
          const n = 2 * rng.int(1, 10);
          const e = rng.pick(THINGS);
          return mk(
            `Half of ${n} ${NAMES[e]} is how many ${NAMES[e]}?`,
            String(n / 2),
            [String(n), String(n * 2), String(n / 2 + 1)],
            ["Half means 2 equal shares.", `${n} shared into 2 equal groups is ${n / 2} in each group.`],
            (k) => String(n / 2 + k + 2),
          );
        },
        facts([
          {
            q: "A bread is cut into 2 equal parts. What is one part called?",
            a: "One half",
            w: ["One quarter", "One whole", "Two"],
          },
          {
            q: "Which picture shows one half shaded? (⬛ = shaded, ⬜ = not shaded)",
            a: "⬛⬜",
            w: ["⬛⬛", "⬛⬜⬜⬜", "⬜⬜"],
          },
        ]),
      ],
    },
    {
      title: "One-quarter of a whole",
      makers: [
        (rng) => {
          const n = 4 * rng.int(1, 5);
          const e = rng.pick(THINGS);
          return mk(
            `A quarter of ${n} ${NAMES[e]} is how many ${NAMES[e]}?`,
            String(n / 4),
            [String(n / 2), String(n), String(n / 4 + 1)],
            ["A quarter means 4 equal shares.", `${n} shared into 4 equal groups is ${n / 4} in each group.`],
            (k) => String(n / 4 + k + 2),
          );
        },
        facts([
          {
            q: "An orange is cut into 4 equal parts. What is one part called?",
            a: "One quarter",
            w: ["One half", "One whole", "Four"],
          },
          {
            q: "Which picture shows one quarter shaded? (⬛ = shaded, ⬜ = not shaded)",
            a: "⬛⬜⬜⬜",
            w: ["⬛⬜", "⬛⬛⬜⬜", "⬛⬛⬛⬛"],
          },
        ]),
      ],
    },
    {
      title: "Relationship between one-half and one-quarter",
      makers: [
        facts([
          {
            q: "How many quarters make one half?",
            a: "2",
            w: ["4", "1", "3"],
            why: "Two quarters are the same as one half.",
          },
          {
            q: "How many quarters make one whole?",
            a: "4",
            w: ["2", "1", "3"],
            why: "A whole cut into 4 equal parts gives 4 quarters.",
          },
          {
            q: "How many halves make one whole?",
            a: "2",
            w: ["4", "1", "3"],
            why: "A whole cut into 2 equal parts gives 2 halves.",
          },
          {
            q: "Which is bigger: one half or one quarter of the same cake?",
            a: "One half",
            w: ["One quarter", "They are the same", "You cannot tell"],
            why: "Cutting into 2 parts gives bigger pieces than cutting into 4 parts.",
          },
        ]),
      ],
    },
  ],
};

// ---------- Chapter 7 ----------
const addMaker =
  (maxSum: number, minA = 0, twoDigit = false) =>
  (rng: Rng): MadeQuestion => {
    let a = rng.int(minA, maxSum - 1);
    let b = rng.int(1, Math.max(1, maxSum - a));
    if (twoDigit) {
      a = rng.int(10, 29);
      b = rng.int(1, maxSum - a);
    }
    const s = a + b;
    const story = rng.next() < 0.4;
    const e = rng.pick(THINGS);
    return mk(
      story
        ? `Ada has ${a} ${NAMES[e]}. Emeka gives her ${b} more. How many ${NAMES[e]} does she have now?`
        : `${a} + ${b} = ?`,
      String(s),
      [String(s + 1), String(Math.abs(a - b)), String(s - 1)].filter((v) => v !== String(s) && Number(v) >= 0),
      [
        twoDigit
          ? `Add the units: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Add the tens: ${Math.floor(a / 10)} + ${Math.floor(b / 10)}${(a % 10) + (b % 10) > 9 ? " + 1 carried" : ""} = ${Math.floor(a / 10) + Math.floor(b / 10) + ((a % 10) + (b % 10) > 9 ? 1 : 0)}.`
          : `Start at ${a} and count on ${b}.`,
        `${a} + ${b} = ${s}.`,
      ],
      (k) => String(s + k + 2),
      story ? "'Gives her more' means add." : undefined,
    );
  };
const C7: SyllabusChapter = {
  n: 7,
  title: "Addition of whole numbers",
  term: 2,
  world: "market",
  sections: [
    { title: "Addition with sum less than 5", makers: [addMaker(4)] },
    { title: "Addition with sum less than 10", makers: [addMaker(9, 2)] },
    { title: "Addition with sum less than 18", makers: [addMaker(17, 5)] },
    { title: "Addition of 2-digit numbers (sum not more than 40)", makers: [addMaker(40, 10, true)] },
  ],
};

// ---------- Chapter 8 ----------
const subMaker =
  (max: number, minA = 2) =>
  (rng: Rng): MadeQuestion => {
    const a = rng.int(minA, max);
    const b = rng.int(1, a);
    const d = a - b;
    const story = rng.next() < 0.4;
    return mk(
      story
        ? `There are ${a} birds on a tree. ${b} ${b === 1 ? "flies" : "fly"} away. How many birds are left?`
        : `${a} − ${b} = ?`,
      String(d),
      [String(a + b), String(d + 1), String(Math.max(0, d - 1)), String(b)].filter((v) => v !== String(d)),
      [
        a > 20
          ? a % 10 >= b % 10
            ? `Units: ${a % 10} − ${b % 10} = ${(a % 10) - (b % 10)}. Tens: ${Math.floor(a / 10)} − ${Math.floor(b / 10)} = ${Math.floor(a / 10) - Math.floor(b / 10)}.`
            : `Units: ${a % 10} is less than ${b % 10}, so borrow 1 ten: ${(a % 10) + 10} − ${b % 10} = ${(a % 10) + 10 - (b % 10)}. Tens: ${Math.floor(a / 10) - 1} − ${Math.floor(b / 10)} = ${Math.floor(a / 10) - 1 - Math.floor(b / 10)}.`
          : `Start at ${a} and count back ${b}.`,
        `${a} − ${b} = ${d}.`,
      ],
      (k) => String(d + k + 2),
      story ? "'Fly away' or 'take away' means subtract." : undefined,
    );
  };
const C8: SyllabusChapter = {
  n: 8,
  title: "Subtraction of whole numbers",
  term: 2,
  world: "market",
  sections: [
    { title: "Subtraction of numbers not greater than 9", makers: [subMaker(9)] },
    { title: "Subtraction of numbers not greater than 18", makers: [subMaker(18, 10)] },
    { title: "Subtraction of numbers not greater than 40", makers: [subMaker(40, 19)] },
  ],
};

// ---------- Chapter 9 ----------
const C9: SyllabusChapter = {
  n: 9,
  title: "Open sentences",
  term: 2,
  world: "football",
  sections: [
    {
      title: "Missing number in addition: a + □ = c",
      makers: [
        (rng) => {
          const a = rng.int(1, 10);
          const b = rng.int(1, 9);
          return mk(
            `Find the missing number: ${a} + □ = ${a + b}.`,
            String(b),
            [String(a + b), String(2 * a + b), String(b + 1)].filter((v) => v !== String(b)),
            [`Count on from ${a} to ${a + b}: that is ${b} step${b === 1 ? "" : "s"}.`, `□ = ${b}.`],
            (k) => String(b + k + 2),
            "Check: put your answer in the box and add.",
          );
        },
      ],
    },
    {
      title: "Missing numbers in addition sentences: □ + b = c",
      makers: [
        (rng) => {
          const a = rng.int(1, 12);
          const b = rng.int(1, 9);
          return mk(
            `Find the missing number: □ + ${b} = ${a + b}.`,
            String(a),
            [String(a + 2 * b), String(a + 1), String(b)].filter((v) => v !== String(a)),
            [`Which number, add ${b}, makes ${a + b}?`, `${a + b} − ${b} = ${a}, so □ = ${a}.`],
            (k) => String(a + k + 2),
          );
        },
      ],
    },
    {
      title: "Using the number line",
      makers: [
        (rng) => {
          const a = rng.int(0, 12);
          const b = rng.int(1, 8);
          const back = rng.next() < 0.4 && a >= b;
          const end = back ? a - b : a + b;
          return mk(
            `On a number line, Tolu starts at ${a} and jumps ${b} steps ${back ? "back (to the left)" : "forward (to the right)"}. Where does she land?`,
            String(end),
            [String(back ? a + b : Math.max(0, a - b)), String(end + 1), String(b)].filter((v) => v !== String(end)),
            [`Count ${b} jumps ${back ? "back" : "on"} from ${a}.`, `${a} ${back ? "−" : "+"} ${b} = ${end}.`],
            (k) => String(end + k + 2),
          );
        },
      ],
    },
    {
      title: "Missing number in subtraction: a − □ = c",
      makers: [
        (rng) => {
          const a = rng.int(4, 18);
          const b = rng.int(1, a - 1);
          return mk(
            `Find the missing number: ${a} − □ = ${a - b}.`,
            String(b),
            [String(a + a - b), String(a), String(b + 1)].filter((v) => v !== String(b)),
            [`Count back from ${a} to ${a - b}: that is ${b} step${b === 1 ? "" : "s"}.`, `□ = ${b}.`],
            (k) => String(b + k + 2),
          );
        },
      ],
    },
    {
      title: "Missing numbers in subtraction sentences: □ − b = c",
      makers: [
        (rng) => {
          const c = rng.int(1, 12);
          const b = rng.int(1, 8);
          return mk(
            `Find the missing number: □ − ${b} = ${c}.`,
            String(b + c),
            [
              String(Math.abs(c - b)) === String(b + c) ? String(c + 1) : String(Math.abs(c - b)),
              String(c),
              String(b + c + 1),
            ],
            [`Which number, take away ${b}, leaves ${c}?`, `${c} + ${b} = ${b + c}, so □ = ${b + c}.`],
            (k) => String(b + c + k + 2),
          );
        },
      ],
    },
    {
      title: "Word problems",
      makers: [
        (rng) => {
          const a = rng.int(2, 12);
          const b = rng.int(1, 9);
          return mk(
            `Kemi had some sweets. Her mother gave her ${b} more. Now she has ${a + b}. How many sweets did she have at first?`,
            String(a),
            [String(a + 2 * b), String(b), String(a + 1)].filter((v) => v !== String(a)),
            [`□ + ${b} = ${a + b}.`, `${a + b} − ${b} = ${a}.`],
            (k) => String(a + k + 2),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 10 ----------
const C10: SyllabusChapter = {
  n: 10,
  title: "Money",
  term: 3,
  world: "market",
  sections: [
    {
      title: "Nigerian coins and notes",
      makers: [
        facts([
          {
            q: "What is the name of Nigerian money?",
            a: "Naira and kobo",
            w: ["Dollars and cents", "Pounds and pence", "Cedis and pesewas"],
          },
          { q: "How many kobo make ₦1 (one naira)?", a: "100", w: ["10", "50", "1,000"] },
          {
            q: "Which is worth more: a ₦20 note or a ₦10 note?",
            a: "₦20",
            w: ["₦10", "They are the same", "You cannot tell"],
          },
          { q: "Which is worth the most?", a: "₦50", w: ["₦5", "₦10", "₦20"] },
          { q: "What does the sign ₦ stand for?", a: "Naira", w: ["Kobo", "Number", "Nothing"] },
        ]),
      ],
    },
    {
      title: "Sum of two or three coins or notes",
      makers: [
        (rng) => {
          const pool = [1, 2, 5, 10, 20];
          const k = rng.int(2, 3);
          const xs = Array.from({ length: k }, () => rng.pick(pool));
          const s = xs.reduce((a, b) => a + b, 0);
          return mk(
            `Mama gives you ${xs.map((x) => `₦${x}`).join(" and ")}. How much money is that?`,
            `₦${s}`,
            [`₦${s + 1}`, `₦${s - 1}`, `₦${s + 10}`].filter((v) => v !== `₦${s}`),
            [`Add the money: ${xs.map((x) => `₦${x}`).join(" + ")}.`, `= ₦${s}.`],
            (j) => `₦${s + 5 * j}`,
          );
        },
      ],
    },
    {
      title: "Shopping with ₦50 and receiving change",
      makers: [
        (rng) => {
          const p = rng.int(5, 45);
          return mk(
            `Bayo buys a biscuit for ₦${p}. He pays with a ₦50 note. How much change does he get?`,
            `₦${50 - p}`,
            [`₦${50 + p}`, `₦${p}`, `₦${50 - p + 1}`].filter((v) => v !== `₦${50 - p}`),
            [`Change = ₦50 − ₦${p}.`, `= ₦${50 - p}.`],
            (j) => `₦${50 - p + 2 * j}`,
            "Change = money paid − price.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 11 ----------
const C11: SyllabusChapter = {
  n: 11,
  title: "Length",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Idea of length",
      makers: [
        facts([
          { q: "Which word tells us how long something is?", a: "Length", w: ["Weight", "Time", "Money"] },
          { q: "Which of these is long?", a: "A road", w: ["A button", "A bead", "A grain of rice"] },
          { q: "Which of these is short?", a: "A pencil", w: ["A river", "A road", "A football field"] },
        ]),
      ],
    },
    {
      title: "Comparing length",
      makers: [
        (rng) => {
          const pair = rng.pick([
            ["The classroom door", "A pencil"],
            ["A bed", "A spoon"],
            ["A bus", "A bicycle"],
            ["A broom", "A biro"],
            ["A table", "A book"],
          ]);
          const longer = rng.next() < 0.5;
          return {
            prompt: `Which is ${longer ? "longer" : "shorter"}?`,
            options: [longer ? pair[0] : pair[1], longer ? pair[1] : pair[0], "They are the same", "You cannot tell"],
            steps: [`${pair[0]} is longer than ${pair[1].toLowerCase()}.`],
          };
        },
      ],
    },
    {
      title: "Ordering length",
      makers: [
        (rng) => {
          const kids = ["Ada", "Bala", "Chidi", "Dupe"];
          const h = rng.shuffle([4, 5, 6, 7]);
          const long = rng.next() < 0.5;
          const target = long ? 7 : 4;
          const who = kids[h.indexOf(target)];
          return mk(
            `Four pupils measured ribbons with their handspans: ${kids.map((k, i) => `${k} ${h[i]}`).join(", ")}. Whose ribbon is the ${long ? "longest" : "shortest"}?`,
            who,
            kids.filter((k) => k !== who),
            [
              `In order from shortest: ${[...kids].sort((a, b) => h[kids.indexOf(a)] - h[kids.indexOf(b)]).join(", ")}.`,
              `${who}'s ribbon is the ${long ? "longest" : "shortest"}.`,
            ],
            (k) => kids[k % 4],
          );
        },
      ],
    },
    {
      title: "Natural units of measuring length",
      makers: [
        (rng) => {
          const a = rng.int(5, 15);
          const b = rng.int(2, a - 1);
          const unit = rng.pick(["handspans", "foot lengths", "paces", "arm lengths"]);
          return mk(
            `A table is ${a} ${unit} long. A stool is ${b} ${unit} long. How much longer is the table?`,
            `${a - b} ${unit}`,
            [`${a + b} ${unit}`, `${a} ${unit}`, `${a - b + 1} ${unit}`],
            [`${a} − ${b} = ${a - b}.`, `The table is ${a - b} ${unit} longer.`],
            (k) => `${a - b + k + 1} ${unit}`,
          );
        },
        facts([
          {
            q: "Which part of the body can we use to measure the length of a desk?",
            a: "A handspan",
            w: ["An eye", "An ear", "A tooth"],
          },
          {
            q: "Why can two children get different answers when they measure the same table in handspans?",
            a: "Their hands are not the same size",
            w: ["The table moves", "Tables have no length", "Handspans are always the same"],
          },
        ]),
      ],
    },
    {
      title: "Things that can be measured in our environment",
      makers: [
        facts([
          {
            q: "Which of these can we measure the length of?",
            a: "The school fence",
            w: ["The sound of a bell", "A smell", "A happy feeling"],
          },
          {
            q: "What can we use paces (steps) to measure?",
            a: "The length of the classroom",
            w: ["The weight of a bag", "The time of day", "The price of bread"],
          },
        ]),
      ],
    },
  ],
};

// ---------- Chapter 12 ----------
const C12: SyllabusChapter = {
  n: 12,
  title: "Time",
  term: 3,
  world: "motor-park",
  sections: [
    {
      title: "The idea of time",
      makers: [
        facts([
          {
            q: "When do we usually go to bed?",
            a: "At night",
            w: ["In the morning", "At midday", "During break time"],
          },
          { q: "When does the sun rise?", a: "In the morning", w: ["At night", "At midnight", "In the evening"] },
          { q: "What do we use to tell the time?", a: "A clock", w: ["A ruler", "A scale", "A cup"] },
          { q: "Which comes first in the day?", a: "Morning", w: ["Afternoon", "Evening", "Night"] },
        ]),
      ],
    },
    {
      title: "Telling the time to the hour",
      makers: [
        (rng) => {
          const h = rng.int(1, 12);
          return mk(
            `The long hand is on 12 and the short hand is on ${h}. What time is it?`,
            `${h} o'clock`,
            [`12 o'clock`, `Half past ${h}`, `${(h % 12) + 1} o'clock`].filter((v) => v !== `${h} o'clock`),
            ["The long hand on 12 means 'o'clock'.", `The short hand shows the hour: ${h} o'clock.`],
            (k) => `${((h + k + 2) % 12) + 1} o'clock`,
            "Short hand = hour. Long hand on 12 = o'clock.",
          );
        },
        (rng) => {
          const h = rng.int(1, 12);
          return mk(
            `At ${h} o'clock, where is the short hand of the clock?`,
            `On ${h}`,
            ["On 12", `On ${(h % 12) + 1}`, `On ${((h + 5) % 12) + 1}`].filter((v) => v !== `On ${h}`),
            [`At ${h} o'clock the short hand points to ${h} and the long hand points to 12.`],
            (k) => `On ${((h + k + 6) % 12) + 1}`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 13 ----------
const HEAVY: [string, string][] = [
  ["A bag of rice", "A feather"],
  ["A big stone", "A leaf"],
  ["A yam", "A sheet of paper"],
  ["A bucket of water", "An empty cup"],
  ["A goat", "A chick"],
];
const C13: SyllabusChapter = {
  n: 13,
  title: "Weight",
  term: 3,
  world: "market",
  sections: [
    {
      title: "Heavy and light objects",
      makers: [
        (rng) => {
          const [h, l] = rng.pick(HEAVY);
          const heavy = rng.next() < 0.5;
          return {
            prompt: `Which is ${heavy ? "heavier" : "lighter"}?`,
            options: [heavy ? h : l, heavy ? l : h, "They weigh the same", "You cannot tell"],
            steps: [
              `${h} is hard to lift; ${l.toLowerCase()} is easy to lift.`,
              `So ${(heavy ? h : l).toLowerCase()} is ${heavy ? "heavier" : "lighter"}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Comparing weights of objects",
      makers: [
        (rng) => {
          const [h, l] = rng.pick(HEAVY);
          return {
            prompt: `${h} is put on one side of a see-saw balance and ${l.toLowerCase()} on the other. Which side goes down?`,
            options: [
              `The side with ${h.toLowerCase()}`,
              `The side with ${l.toLowerCase()}`,
              "Both sides stay level",
              "Both sides go up",
            ],
            steps: ["The heavier object pulls its side down.", `${h} is heavier, so its side goes down.`],
          };
        },
        (rng) => {
          const a = rng.int(3, 9);
          const b = rng.int(1, a - 1);
          return mk(
            `A bag balances ${a} tins of milk. A box balances ${b} tins. Which is heavier?`,
            "The bag",
            ["The box", "They weigh the same", "You cannot tell"],
            [`${a} tins is more than ${b} tins.`, "So the bag is heavier."],
            () => "Neither",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 14 ----------
const SOLIDS: [string, string][] = [
  ["A matchbox", "cuboid"],
  ["A ball", "sphere"],
  ["A tin of milk", "cylinder"],
  ["An ice-cream cone", "cone"],
  ["A dice", "cube"],
  ["An orange", "sphere"],
  ["A brick", "cuboid"],
  ["A drum", "cylinder"],
  ["A sugar cube", "cube"],
  ["A party hat", "cone"],
];
const SOLID_NAMES = ["cube", "cuboid", "cylinder", "sphere", "cone"];
const C14: SyllabusChapter = {
  n: 14,
  title: "Three-dimensional shapes",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Sorting three-dimensional shapes",
      makers: [
        facts([
          { q: "Which shape can roll and has NO flat face?", a: "Sphere", w: ["Cube", "Cuboid", "Cylinder"] },
          {
            q: "Which shapes can be stacked neatly on top of each other?",
            a: "Cubes",
            w: ["Spheres", "Cones (point up)", "Balls"],
          },
          { q: "Which shape has a flat round face and a pointed top?", a: "Cone", w: ["Cube", "Sphere", "Cuboid"] },
        ]),
      ],
    },
    {
      title: "Identifying and naming solids",
      makers: [
        (rng) => {
          const [obj, s] = rng.pick(SOLIDS);
          return mk(
            `${obj} has the shape of a:`,
            s,
            SOLID_NAMES.filter((x) => x !== s),
            [`${obj} is shaped like a ${s}.`],
            (k) => SOLID_NAMES[k % 5],
          );
        },
      ],
    },
    {
      title: "Three-dimensional shapes in our environment",
      makers: [
        (rng) => {
          const s = rng.pick(SOLID_NAMES);
          const obj = rng.pick(SOLIDS.filter((x) => x[1] === s))[0];
          const wrong = rng
            .shuffle(SOLIDS.filter((x) => x[1] !== s))
            .slice(0, 3)
            .map((x) => x[0]);
          return mk(
            `Which of these has the shape of a ${s}?`,
            obj,
            wrong,
            [`${obj} is shaped like a ${s}.`],
            (k) => SOLIDS[k % SOLIDS.length][0],
          );
        },
      ],
    },
    {
      title: "Cubes and cuboids",
      makers: [
        facts([
          { q: "A cube has faces that are all:", a: "equal squares", w: ["circles", "triangles", "different sizes"] },
          {
            q: "How is a cuboid different from a cube?",
            a: "A cuboid's faces are not all the same size",
            w: ["A cuboid is round", "A cuboid has no corners", "A cuboid has 2 faces"],
          },
          { q: "How many faces does a cube have?", a: "6", w: ["4", "8", "12"] },
          { q: "Which is a cuboid, not a cube?", a: "A matchbox", w: ["A dice", "A sugar cube", "A ball"] },
        ]),
      ],
    },
  ],
};

// ---------- Chapter 15 ----------
const FLAT: [string, string][] = [
  ["A coin", "circle"],
  ["A plate (seen from the top)", "circle"],
  ["A chalkboard", "rectangle"],
  ["A door", "rectangle"],
  ["A floor tile", "square"],
  ["A page of an exercise book", "rectangle"],
  ["A clock face", "circle"],
  ["One face of a dice", "square"],
];
const C15: SyllabusChapter = {
  n: 15,
  title: "Two-dimensional shapes",
  term: 3,
  world: "tailor",
  sections: [
    {
      title: "Sorting two-dimensional shapes",
      makers: [
        facts([
          { q: "Which shape has no corners?", a: "Circle", w: ["Square", "Rectangle", "Triangle"] },
          { q: "Which shape has 3 sides?", a: "Triangle", w: ["Square", "Circle", "Rectangle"] },
          {
            q: "Which shapes have 4 sides?",
            a: "Squares and rectangles",
            w: ["Circles", "Triangles", "Circles and triangles"],
          },
        ]),
      ],
    },
    {
      title: "Naming squares, rectangles and circles",
      makers: [
        facts([
          { q: "Which shape is round like a coin?", a: "Circle", w: ["Square", "Triangle", "Rectangle"] },
          {
            q: "A shape has 4 equal sides and 4 square corners. What is it?",
            a: "A square",
            w: ["A rectangle", "A circle", "A triangle"],
          },
          {
            q: "A shape has 2 long sides, 2 short sides and 4 square corners. What is it?",
            a: "A rectangle",
            w: ["A square", "A circle", "A triangle"],
          },
          { q: "What shape is this? 🔵", a: "Circle", w: ["Square", "Rectangle", "Triangle"] },
          { q: "What shape is this? 🟥", a: "Square", w: ["Circle", "Triangle", "Rectangle"] },
        ]),
      ],
    },
    {
      title: "Squares and rectangles",
      makers: [
        facts([
          {
            q: "How is a square different from a rectangle?",
            a: "All 4 sides of a square are equal",
            w: ["A square has 3 sides", "A square is round", "A square has no corners"],
          },
          {
            q: "What is the same about a square and a rectangle?",
            a: "Both have 4 sides and 4 square corners",
            w: ["Both are round", "Both have 3 sides", "Both have no corners"],
          },
          { q: "How many corners does a rectangle have?", a: "4", w: ["3", "0", "6"] },
        ]),
      ],
    },
    {
      title: "Squares, rectangles and circles in our environment",
      makers: [
        (rng) => {
          const [obj, s] = rng.pick(FLAT);
          return mk(
            `${obj} has the shape of a:`,
            s,
            ["circle", "square", "rectangle", "triangle"].filter((x) => x !== s),
            [`${cap(obj)} is a ${s}.`],
            () => "star",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 16 ----------
const C16: SyllabusChapter = {
  n: 16,
  title: "Data (pictograms)",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Answering questions from pictures",
      makers: [
        (rng) => {
          const foods: [string, string][] = [
            ["rice", "🍚"],
            ["beans", "🥣"],
            ["yam", "🍠"],
            ["bread", "🍞"],
          ];
          const counts = foods.map(() => rng.int(1, 8));
          const kind = rng.int(0, 2);
          const chart = foods.map(([f, e], i) => `${f}: ${row(e, counts[i])}`).join("; ");
          const [i, j] = rng.shuffle([0, 1, 2, 3]).slice(0, 2);
          if (kind === 0)
            return mk(
              `A pictogram shows the food pupils like (each picture is 1 pupil). ${chart}. How many pupils like ${foods[i][0]}?`,
              String(counts[i]),
              near(counts[i], 0, 10),
              [`Count the ${foods[i][1]} pictures: ${counts[i]}.`],
              (k) => String(counts[i] + k + 3),
            );
          if (kind === 1) {
            const best = counts.indexOf(Math.max(...counts));
            const ties = counts.filter((c) => c === counts[best]).length > 1;
            if (!ties)
              return mk(
                `A pictogram shows the food pupils like (each picture is 1 pupil). ${chart}. Which food do the most pupils like?`,
                foods[best][0],
                foods.filter((_, k) => k !== best).map((f) => f[0]),
                [`The longest row is ${foods[best][0]}, with ${counts[best]} pictures.`],
                () => "none",
              );
          }
          const d = Math.abs(counts[i] - counts[j]);
          const [m, l] = counts[i] >= counts[j] ? [i, j] : [j, i];
          return mk(
            `A pictogram shows the food pupils like (each picture is 1 pupil). ${chart}. How many more pupils like ${foods[m][0]} than ${foods[l][0]}?`,
            String(d),
            [String(counts[i] + counts[j]), String(d + 1), String(counts[m])].filter((v) => v !== String(d)),
            [`${foods[m][0]}: ${counts[m]}; ${foods[l][0]}: ${counts[l]}.`, `${counts[m]} − ${counts[l]} = ${d}.`],
            (k) => String(d + k + 2),
          );
        },
      ],
    },
  ],
};

export const P1_SYLLABUS: Syllabus = {
  level: "p1",
  track: "core",
  source: "New Method Mathematics for Primary Schools 1 (Learn Africa)",
  chapters: withExtras([C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16], P1_EXTRA),
};
