// src/lib/class-practice/syllabus/p3.ts
// Primary 3 Mathematics in the order of the NERDC scheme of work, term by
// term and week by week (revision, test and examination weeks left out).
import { facts, mk } from "./jss1";
import { withExtras } from "./extras";
import { P3_EXTRA } from "./p3-extra";
import {
  addSubFractions,
  areaMaker,
  averages,
  calendarMaker,
  clockMaker,
  columnAdd,
  columnSub,
  compareFractions,
  compareSign,
  convertUnits,
  divide,
  durationMaker,
  equivalentFraction,
  factorsMaker,
  fractionOfSet,
  fractionOfShape,
  htuMaker,
  longMultiply,
  measureAddSub,
  moneyMulDiv,
  naira,
  nairaKobo,
  openSentence,
  orderList,
  perimeterMaker,
  pictogramMaker,
  placeValue,
  readWrite,
  shopping,
  skipCount,
  timesTable,
  weeksDays,
} from "./primary-kit";
import type { Maker, Syllabus, SyllabusChapter } from "./types";

/** Partial sums: add hundreds, tens and units separately. */
const partialSum: Maker = (rng) => {
  const a = rng.int(120, 480);
  const b = rng.int(110, 470);
  const [ah, at, au] = [Math.floor(a / 100) * 100, Math.floor((a % 100) / 10) * 10, a % 10];
  const [bh, bt, bu] = [Math.floor(b / 100) * 100, Math.floor((b % 100) / 10) * 10, b % 10];
  const s = a + b;
  return mk(
    `Use partial sums to add ${a} + ${b}.`,
    String(s),
    [String(ah + bh + at + bt), String(s + 10), String(s - 10)],
    [
      `Hundreds: ${ah} + ${bh} = ${ah + bh}.`,
      `Tens: ${at} + ${bt} = ${at + bt}.`,
      `Units: ${au} + ${bu} = ${au + bu}.`,
      `Add the partial sums: ${ah + bh} + ${at + bt} + ${au + bu} = ${s}.`,
    ],
    (k) => String(s + k),
    "Split each number into hundreds, tens and units, add each part, then add the parts.",
  );
};

/** Three 1-digit numbers multiplied two at a time. */
const threeFactors: Maker = (rng) => {
  const [a, b, d] = [rng.int(2, 5), rng.int(2, 5), rng.int(2, 4)];
  const p = a * b * d;
  return mk(
    `Work out ${a} × ${b} × ${d}.`,
    String(p),
    [String(a + b + d), String(a * b + d), String(p + a)],
    [`Multiply two at a time: ${a} × ${b} = ${a * b}.`, `Then ${a * b} × ${d} = ${p}.`],
    (k) => String(p + k),
    "You can multiply in any order; the answer stays the same.",
  );
};

/** Distributive rule: a × (b + c) = a × b + a × c. */
const distributive: Maker = (rng) => {
  const a = rng.int(2, 9);
  const b = rng.pick([10, 20, 30]);
  const d = rng.int(1, 9);
  const minus = rng.next() < 0.35;
  const n = minus ? b - d : b + d;
  const p = a * n;
  return mk(
    `Use the distributive rule: ${a} × ${n} = ${a} × (${b} ${minus ? "−" : "+"} ${d}) = ?`,
    String(p),
    [String(a * b + d), String(a * b), String(minus ? a * b + a * d : a * b - a * d)],
    [`${a} × ${b} = ${a * b} and ${a} × ${d} = ${a * d}.`, `${a * b} ${minus ? "−" : "+"} ${a * d} = ${p}.`],
    (k) => String(p + k),
    "Multiply each part inside the bracket, then add (or subtract) the answers.",
  );
};

// ---------------- First term ----------------

const C1: SyllabusChapter = {
  n: 1,
  title: "Counting and writing numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Reading and writing numbers up to 1,000 in figures and words", makers: [readWrite(400, 1000)] },
    { title: "Skip counting in 5s, 6s, 7s and 9s", makers: [skipCount([5, 6, 7, 9], 0, 750, "up")] },
    { title: "Reverse counting", makers: [skipCount([1, 5, 10], 400, 750, "down")] },
    {
      title: "Counting in units, tens, hundreds and thousands",
      makers: [skipCount([10, 100], 100, 1000, "up"), skipCount([1000], 1000, 9000, "up")],
    },
  ],
};

const C2: SyllabusChapter = {
  n: 2,
  title: "Place value",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Grouping numbers into hundreds, tens and units", makers: [htuMaker] },
    { title: "Place value and value of digits", makers: [placeValue(100, 999)] },
  ],
};

const C3: SyllabusChapter = {
  n: 3,
  title: "Ordering of whole numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Using <, > and =", makers: [compareSign(500, 750)] },
    { title: "Arranging numbers in order", makers: [orderList(400, 750)] },
  ],
};

const C4: SyllabusChapter = {
  n: 4,
  title: "Fractions",
  term: 1,
  world: "market",
  sections: [
    { title: "Fractions of shapes", makers: [fractionOfShape([2, 3, 4, 5, 6, 8])] },
    {
      title: "Fractions of a collection of objects",
      makers: [
        fractionOfSet(
          [
            [1, 2],
            [1, 3],
            [1, 4],
            [2, 3],
            [3, 4],
          ],
          6,
        ),
      ],
    },
    { title: "Comparing fractions with the same denominator", makers: [compareFractions("same", 10)] },
    { title: "Equivalent fractions", makers: [equivalentFraction(6)] },
    { title: "Ordering fractions", makers: [compareFractions("unit", 10)] },
    { title: "Adding fractions with the same denominator", makers: [addSubFractions(true, false, 10, "+")] },
  ],
};

const C5: SyllabusChapter = {
  n: 5,
  title: "Addition",
  term: 1,
  world: "market",
  sections: [
    { title: "Adding 2- and 3-digit numbers without exchanging", makers: [columnAdd([3, 3], false, false)] },
    {
      title: "Adding with exchanging (carrying)",
      makers: [columnAdd([3, 3], true, false), columnAdd([3, 2], true, false)],
    },
    { title: "Adding three 2-digit numbers", makers: [columnAdd([2, 2, 2], "any", false)] },
    { title: "Partial sum method", makers: [partialSum] },
    { title: "Real-life addition", makers: [columnAdd([3, 3], "any", "always")] },
  ],
};

const C6: SyllabusChapter = {
  n: 6,
  title: "Subtraction",
  term: 1,
  world: "market",
  sections: [
    { title: "Subtracting without regrouping", makers: [columnSub(3, 3, false, false), columnSub(3, 2, false, false)] },
    { title: "Subtracting with regrouping", makers: [columnSub(3, 3, true, false), columnSub(3, 2, true, false)] },
    { title: "Real-life subtraction", makers: [columnSub(3, 3, "any", "always")] },
  ],
};

// ---------------- Second term ----------------

const C7: SyllabusChapter = {
  n: 7,
  title: "Addition and subtraction of fractions",
  term: 2,
  world: "market",
  sections: [
    { title: "Adding fractions with the same denominator", makers: [addSubFractions(true, false, 12, "+")] },
    {
      title: "Subtracting fractions with the same denominator",
      makers: [
        (rng) => {
          const d = rng.int(4, 12);
          const a = rng.int(2, d - 1);
          const b = rng.int(1, a - 1);
          return mk(
            `Work out: ${a}/${d} − ${b}/${d}`,
            `${a - b}/${d}`,
            [`${a}/${d}`, `${a + b}/${d}`, `${a - b}/${2 * d}`],
            [
              `The bottom numbers are the same, so subtract the top numbers: ${a} − ${b} = ${a - b}.`,
              `= ${a - b}/${d}.`,
            ],
            (k) => `${a - b + k}/${d}`,
            "Never subtract the bottom numbers; they name the size of the pieces.",
          );
        },
      ],
    },
    {
      title: "Real-life problems on fractions",
      makers: [
        (rng) => {
          const d = rng.pick([4, 5, 6, 8]);
          const a = rng.int(1, d - 2);
          const b = rng.int(1, d - a - 1);
          return mk(
            `Mama cut a cake into ${d} equal pieces. Tolu ate ${a}/${d} and Bayo ate ${b}/${d}. What fraction of the cake did they eat together?`,
            `${a + b}/${d}`,
            [`${a + b}/${2 * d}`, `${d - a - b}/${d}`, `${a * b}/${d}`],
            [`${a}/${d} + ${b}/${d} = ${a + b}/${d}.`],
            (k) => `${a + b + k}/${d}`,
          );
        },
      ],
    },
  ],
};

const C8: SyllabusChapter = {
  n: 8,
  title: "Multiplication",
  term: 2,
  world: "market",
  sections: [
    { title: "Multiplication tables 2 to 9", makers: [timesTable([2, 3, 4, 5, 6, 7, 8, 9], 10)] },
    { title: "Multiplying a 2-digit number by a 1-digit number", makers: [longMultiply(2, 1, { maxB: 9 })] },
    { title: "Multiplying three 1-digit numbers", makers: [threeFactors] },
    { title: "The distributive rule", makers: [distributive] },
  ],
};

const C9: SyllabusChapter = {
  n: 9,
  title: "Division",
  term: 2,
  world: "market",
  sections: [
    { title: "Dividing a 2-digit number by a 1-digit number (no remainder)", makers: [divide(99, 9, false)] },
    { title: "Factors of whole numbers up to 48", makers: [factorsMaker(48)] },
  ],
};

const C10: SyllabusChapter = {
  n: 10,
  title: "Open sentences",
  term: 2,
  world: "football",
  sections: [
    { title: "Finding missing numbers", makers: [openSentence(["+", "−"], 400)] },
    {
      title: "Open sentences in real life",
      makers: [
        (rng) => {
          const a = rng.int(20, 300);
          const b = rng.int(10, 200);
          return mk(
            `Ngozi had some oranges. She bought ${b} more and now has ${a + b}. How many did she have at first? (□ + ${b} = ${a + b})`,
            String(a),
            [String(a + 2 * b), String(a + 1), String(b)],
            [`□ = ${a + b} − ${b}.`, `□ = ${a}.`],
            (k) => String(a + k + 1),
          );
        },
      ],
    },
  ],
};

const C11: SyllabusChapter = {
  n: 11,
  title: "Money",
  term: 2,
  world: "market",
  sections: [
    { title: "Changing naira to kobo and kobo to naira", makers: [nairaKobo(20)] },
    {
      title: "Adding and subtracting money",
      makers: [
        (rng) => {
          const a = rng.int(10, 120);
          const b = rng.int(5, 80);
          const plus = rng.next() < 0.5 || b > a;
          const r = plus ? a + b : a - b;
          return mk(
            plus ? `Add: ${naira(a)} + ${naira(b)}` : `Subtract: ${naira(a)} − ${naira(b)}`,
            naira(r),
            [naira(plus ? Math.abs(a - b) : a + b), naira(r + 10), naira(r + 1)],
            [
              `${plus ? "Add" : "Subtract"} as with whole numbers: ${a} ${plus ? "+" : "−"} ${b} = ${r}.`,
              `= ${naira(r)}.`,
            ],
            (k) => naira(r + k * 5),
          );
        },
      ],
    },
    { title: "Multiplying money (up to ₦200)", makers: [moneyMulDiv(40, 5)] },
    { title: "Shopping", makers: [shopping(150, [100, 200])] },
  ],
};

// ---------------- Third term ----------------

const C12: SyllabusChapter = {
  n: 12,
  title: "Length",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Measuring with non-standard units",
      makers: [
        facts([
          {
            q: "Which of these is a non-standard unit of length?",
            a: "Arm length",
            w: ["Metre", "Centimetre", "Kilometre"],
            why: "Body measures change from person to person.",
          },
          {
            q: "Why are standard units like the metre better than handspans?",
            a: "They are the same for everybody",
            w: ["They are longer", "They are shorter", "They are free"],
            why: "Everyone gets the same answer with a ruler or tape.",
          },
        ]),
      ],
    },
    { title: "Metres and centimetres", makers: [convertUnits([["metres", "centimetres", 100]], 9)] },
    { title: "Adding and subtracting lengths", makers: [measureAddSub("m", "cm", 100, 9)] },
  ],
};

const C13: SyllabusChapter = {
  n: 13,
  title: "Perimeter",
  term: 3,
  world: "workshop",
  sections: [
    { title: "Perimeter of squares and rectangles", makers: [perimeterMaker(["square", "rectangle"], 15)] },
    { title: "Perimeter of triangles and regular shapes", makers: [perimeterMaker(["triangle", "regular"], 12)] },
    {
      title: "Real-life problems on perimeter",
      makers: [
        (rng) => {
          const l = rng.int(10, 30);
          const b = rng.int(5, l - 1);
          return mk(
            `A school garden is ${l} m long and ${b} m wide. How much fencing goes all round it?`,
            `${2 * (l + b)} m`,
            [`${l * b} m`, `${l + b} m`, `${2 * l + b} m`],
            [`Fencing goes round the edge, so find the perimeter.`, `2 × (${l} + ${b}) = ${2 * (l + b)} m.`],
            (k) => `${2 * (l + b) + k} m`,
          );
        },
      ],
    },
  ],
};

const C14: SyllabusChapter = {
  n: 14,
  title: "Area",
  term: 3,
  world: "tailor",
  sections: [
    { title: "Area by counting unit squares", makers: [areaMaker(["grid"], 6)] },
    { title: "Area of squares and rectangles by formula", makers: [areaMaker(["square", "rectangle"], 12)] },
  ],
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Time",
  term: 3,
  world: "motor-park",
  sections: [
    { title: "Reading the time on a clock", makers: [clockMaker("quarter"), clockMaker("minutes")] },
    { title: "Days, weeks, months and the calendar", makers: [calendarMaker, weeksDays] },
    { title: "Reading dates and planning events", makers: [durationMaker] },
  ],
};

const C16: SyllabusChapter = {
  n: 16,
  title: "Weight",
  term: 3,
  world: "market",
  sections: [
    {
      title: "Grams and kilograms",
      makers: [
        convertUnits([["kilograms", "grams", 1000]], 5),
        facts([
          {
            q: "Which unit would you use to weigh a bag of rice?",
            a: "Kilograms",
            w: ["Grams", "Litres", "Metres"],
            why: "Heavy things are weighed in kg.",
          },
          {
            q: "Which unit would you use to weigh a pencil?",
            a: "Grams",
            w: ["Kilograms", "Litres", "Metres"],
            why: "Light things are weighed in g.",
          },
        ]),
      ],
    },
    {
      title: "Comparing and calculating weights",
      makers: [
        (rng) => {
          const a = rng.int(2, 20);
          const b = rng.int(1, a - 1);
          const plus = rng.next() < 0.5;
          return mk(
            plus
              ? `A bag of beans weighs ${a} kg and a bag of garri weighs ${b} kg. What is their total weight?`
              : `A bag of beans weighs ${a} kg and a bag of garri weighs ${b} kg. How much heavier is the beans?`,
            `${plus ? a + b : a - b} kg`,
            [`${plus ? a - b : a + b} kg`, `${plus ? a + b + 1 : a - b + 1} kg`, `${a * b} kg`],
            [`${a} ${plus ? "+" : "−"} ${b} = ${plus ? a + b : a - b} kg.`],
            (k) => `${(plus ? a + b : a - b) + k + 1} kg`,
          );
        },
      ],
    },
  ],
};

const C17: SyllabusChapter = {
  n: 17,
  title: "Capacity",
  term: 3,
  world: "solar-lab",
  sections: [
    {
      title: "The litre",
      makers: [
        facts([
          {
            q: "Which unit do we use to measure liquids like water or oil?",
            a: "Litres",
            w: ["Kilograms", "Metres", "Hours"],
            why: "Capacity is measured in litres.",
          },
          {
            q: "How many half-litre cups fill a 1 litre jug?",
            a: "2",
            w: ["1", "4", "10"],
            why: "Two halves make a whole litre.",
          },
        ]),
        (rng) => {
          const n = rng.int(2, 9);
          const l = rng.int(2, 5);
          return mk(
            `A jerrycan holds ${l} litres. How many litres do ${n} jerrycans hold?`,
            `${n * l} litres`,
            [`${n + l} litres`, `${n * l + l} litres`, `${n} litres`],
            [`${n} × ${l} = ${n * l} litres.`],
            (k) => `${n * l + k} litres`,
          );
        },
      ],
    },
    {
      title: "Measuring with a graduated cylinder",
      makers: [
        (rng) => {
          const step = rng.pick([5, 10]);
          const marks = rng.int(3, 9);
          const v = step * marks;
          return mk(
            `A measuring cylinder is marked every ${step} ml. The water reaches the ${marks}th mark. How much water is in it?`,
            `${v} ml`,
            [`${marks} ml`, `${v + step} ml`, `${step} ml`],
            [`Each mark is ${step} ml.`, `${marks} × ${step} = ${v} ml.`],
            (k) => `${v + k * step} ml`,
            "Read the mark at the flat bottom of the water's curve, with your eye level with it.",
          );
        },
        facts([
          {
            q: "Why must we read a measuring cylinder with our eye level with the water?",
            a: "To get an accurate reading",
            w: ["To make the water hot", "To make it heavier", "It does not matter"],
            why: "Looking from above or below gives a wrong reading.",
          },
        ]),
      ],
    },
  ],
};

const C18: SyllabusChapter = {
  n: 18,
  title: "Symmetry and shapes",
  term: 3,
  world: "tailor",
  sections: [
    {
      title: "Lines of symmetry",
      makers: [
        (rng) => {
          const s = rng.pick<[string, string, string[]]>([
            ["a square", "4", ["2", "1", "0"]],
            ["a rectangle", "2", ["4", "1", "0"]],
            ["an equilateral triangle", "3", ["1", "2", "0"]],
            ["an isosceles triangle", "1", ["3", "2", "0"]],
            ["the letter A", "1", ["2", "0", "4"]],
            ["the letter H", "2", ["1", "4", "0"]],
            ["the letter F", "0", ["1", "2", "4"]],
          ]);
          return mk(
            `How many lines of symmetry does ${s[0]} have?`,
            s[1],
            s[2],
            [
              `A line of symmetry folds a shape into two matching halves. ${s[0].charAt(0).toUpperCase() + s[0].slice(1)} has ${s[1]}.`,
            ],
            () => "5",
          );
        },
      ],
    },
    {
      title: "Properties of squares, rectangles and triangles",
      makers: [
        facts([
          { q: "Which shape has 4 equal sides and 4 right angles?", a: "Square", w: ["Rectangle", "Triangle", "Kite"] },
          {
            q: "A rectangle has:",
            a: "Opposite sides equal and 4 right angles",
            w: ["All sides equal", "3 sides", "No corners"],
          },
          { q: "How many sides does a triangle have?", a: "3", w: ["4", "2", "5"] },
        ]),
      ],
    },
    {
      title: "Curves and straight lines",
      makers: [
        facts([
          { q: "Which of these has only a curved line?", a: "A circle", w: ["A square", "A triangle", "A rectangle"] },
          { q: "Which letter is made of straight lines only?", a: "E", w: ["S", "O", "C"] },
          { q: "Which letter is made of a curve only?", a: "O", w: ["L", "T", "E"] },
        ]),
      ],
    },
  ],
};

const C19: SyllabusChapter = {
  n: 19,
  title: "Everyday statistics",
  term: 3,
  world: "clinic",
  sections: [
    { title: "Reading pictograms", makers: [pictogramMaker(1), pictogramMaker(2)] },
    { title: "The mode", makers: [averages(["mode"])] },
  ],
};

export const P3_SYLLABUS: Syllabus = {
  level: "p3",
  track: "core",
  source: "NERDC Primary 3 Mathematics scheme of work",
  chapters: withExtras([C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19], P3_EXTRA),
};
