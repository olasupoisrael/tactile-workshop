// src/lib/class-practice/syllabus/p4.ts
// Primary 4 Mathematics in the order of the NERDC scheme of work, term by
// term and week by week (revision, test and examination weeks left out).
import { facts, mk } from "./jss1";
import { withExtras } from "./extras";
import { P4_EXTRA } from "./p4-extra";
import {
  addSubFractions,
  areaMaker,
  averages,
  barChartMaker,
  calendarMaker,
  clockMaker,
  columnAdd,
  columnSub,
  compareSign,
  convertFDP,
  convertUnits,
  decimalOp,
  divide,
  durationMaker,
  equivalentFraction,
  estimate,
  fractionKinds,
  hcfMaker,
  lcmMaker,
  longMultiply,
  lowestTerms,
  measureAddSub,
  moneyMulDiv,
  naira,
  nairaKobo,
  openSentence,
  orderList,
  perimeterMaker,
  pictogramMaker,
  placeValue,
  probabilityMaker,
  profitLoss,
  readWrite,
  romanMaker,
  rounding,
  skipCount,
  squareMaker,
  weeksDays,
} from "./primary-kit";
import type { Maker, Syllabus, SyllabusChapter } from "./types";

/** Multiply or divide a measure (kg or litres) by a whole number. */
export const measureMulDiv =
  (unit: string, thing: string, mode: "×" | "÷" | "both" = "both"): Maker =>
  (rng) => {
    const each = rng.int(2, 25);
    const n = rng.int(2, 9);
    if (mode === "×" || (mode === "both" && rng.next() < 0.5))
      return mk(
        `One ${thing} holds ${each} ${unit}. How much do ${n} of them hold altogether?`,
        `${each * n} ${unit}`,
        [`${each + n} ${unit}`, `${each * (n + 1)} ${unit}`, `${each} ${unit}`],
        [`${each} × ${n} = ${each * n} ${unit}.`],
        (k) => `${each * n + k} ${unit}`,
      );
    return mk(
      `${each * n} ${unit} is shared equally into ${n} ${thing}s. How much goes into each?`,
      `${each} ${unit}`,
      [`${each * n - n} ${unit}`, `${each + 1} ${unit}`, `${n} ${unit}`],
      [`${each * n} ÷ ${n} = ${each} ${unit}.`],
      (k) => `${each + k + 1} ${unit}`,
    );
  };

// ---------------- First term ----------------

const C1: SyllabusChapter = {
  n: 1,
  title: "Whole numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Counting and reading numbers from 1,000 to 9,999", makers: [readWrite(1000, 9999)] },
    { title: "Place value of numbers up to 9,999", makers: [placeValue(1000, 9999)] },
    { title: "Writing numbers up to one million", makers: [readWrite(10000, 1000000)] },
    { title: "Place value of numbers up to one million", makers: [placeValue(10000, 999999)] },
  ],
};

const C2: SyllabusChapter = {
  n: 2,
  title: "Skip counting",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Counting in 5s and 7s", makers: [skipCount([5, 7], 0, 2000)] },
    { title: "Counting in 60s", makers: [skipCount([60], 0, 1200, "up")] },
    { title: "Counting in 100s and 1,000s up to 10,000", makers: [skipCount([100, 1000], 0, 10000)] },
  ],
};

const C3: SyllabusChapter = {
  n: 3,
  title: "Ordering and comparing whole numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Ordering numbers up to 1,000,000", makers: [orderList(1000, 1000000)] },
    { title: "Using <, > and =", makers: [compareSign(1000, 999999)] },
  ],
};

const C4: SyllabusChapter = {
  n: 4,
  title: "Roman numerals",
  term: 1,
  world: "exam-hall",
  sections: [
    {
      title: "Counting Roman numerals up to M (1,000)",
      makers: [
        facts([
          {
            q: "What is the value of the Roman numeral M?",
            a: "1,000",
            w: ["100", "500", "50"],
            why: "I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1,000.",
          },
          { q: "What is the value of D?", a: "500", w: ["50", "1,000", "100"], why: "D = 500." },
          { q: "What is the value of L?", a: "50", w: ["5", "500", "100"], why: "L = 50." },
          { q: "Which Roman numeral stands for 100?", a: "C", w: ["L", "D", "M"], why: "C = 100." },
        ]),
      ],
    },
    {
      title: "Reading clock faces with Roman numerals",
      makers: [
        (rng) => {
          const h = rng.int(1, 12);
          const r = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
          return mk(
            `On a clock with Roman numerals, the short hand points to ${r[h - 1]} and the long hand to XII. What time is it?`,
            `${h} o'clock`,
            [`${(h % 12) + 1} o'clock`, `${h === 12 ? 1 : 12} o'clock`, `half past ${h}`],
            [`${r[h - 1]} = ${h}.`, `Long hand on XII means o'clock: ${h} o'clock.`],
            (k) => `${((h + k) % 12) + 1} o'clock`,
          );
        },
      ],
    },
    { title: "Changing Arabic numbers to Roman numerals and back", makers: [romanMaker(1000)] },
  ],
};

const C5: SyllabusChapter = {
  n: 5,
  title: "Addition and subtraction",
  term: 1,
  world: "market",
  sections: [
    { title: "Addition of whole numbers", makers: [columnAdd([4, 4], "any"), columnAdd([4, 3, 3], "any")] },
    { title: "Subtraction of whole numbers", makers: [columnSub(4, 4, "any"), columnSub(4, 3, true)] },
  ],
};

const C6: SyllabusChapter = {
  n: 6,
  title: "Multiplication",
  term: 1,
  world: "market",
  sections: [
    { title: "Multiplying whole numbers", makers: [longMultiply(3, 1), longMultiply(2, 2), longMultiply(3, 2)] },
  ],
};

const C7: SyllabusChapter = {
  n: 7,
  title: "Division",
  term: 1,
  world: "market",
  sections: [{ title: "Dividing whole numbers", makers: [divide(999, 9, false), divide(999, 9, true)] }],
};

const C8: SyllabusChapter = {
  n: 8,
  title: "L.C.M.",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Multiples of numbers",
      makers: [
        (rng) => {
          const n = rng.int(3, 12);
          const k = rng.int(3, 5);
          const list = Array.from({ length: k }, (_, i) => n * (i + 1)).join(", ");
          return mk(
            `What are the first ${k} multiples of ${n}?`,
            list,
            [
              Array.from({ length: k }, (_, i) => n + i).join(", "),
              Array.from({ length: k }, (_, i) => n * (i + 2)).join(", "),
              Array.from({ length: k }, (_, i) => n * (i + 1) + 1).join(", "),
            ],
            [`Multiply ${n} by 1, 2, 3, …: ${list}.`],
            (x) => Array.from({ length: k }, (_, i) => n * (i + 1) + x).join(", "),
          );
        },
      ],
    },
    { title: "Lowest common multiple", makers: [lcmMaker(12), lcmMaker(10, true)] },
  ],
};

const C9: SyllabusChapter = {
  n: 9,
  title: "H.C.F.",
  term: 1,
  world: "solar-lab",
  sections: [{ title: "Highest common factor", makers: [hcfMaker(60), hcfMaker(60, true)] }],
};

// ---------------- Second term ----------------

const C10: SyllabusChapter = {
  n: 10,
  title: "Fractions",
  term: 2,
  world: "market",
  sections: [
    { title: "Proper, improper and mixed fractions", makers: [fractionKinds] },
    { title: "Equivalent fractions", makers: [equivalentFraction(10)] },
    { title: "Reducing to lowest terms", makers: [lowestTerms] },
    { title: "Adding and subtracting like fractions", makers: [addSubFractions(true, false, 12)] },
    { title: "Adding and subtracting unlike fractions", makers: [addSubFractions(false, false, 10)] },
  ],
};

const C11: SyllabusChapter = {
  n: 11,
  title: "Decimals",
  term: 2,
  world: "market",
  sections: [
    { title: "Fractions with 10, 100 and 1,000 as denominator", makers: [convertFDP(["t2d"])] },
    { title: "Adding and subtracting decimals", makers: [decimalOp("+"), decimalOp("−")] },
    { title: "Multiplying decimals", makers: [decimalOp("×")] },
    { title: "Dividing decimals", makers: [decimalOp("÷")] },
  ],
};

const C12: SyllabusChapter = {
  n: 12,
  title: "Squares and square roots",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Squares of whole numbers", makers: [squareMaker(15, "square")] },
    { title: "Square roots of whole numbers", makers: [squareMaker(20, "root")] },
  ],
};

const C13: SyllabusChapter = {
  n: 13,
  title: "Estimation",
  term: 2,
  world: "market",
  sections: [
    { title: "Rounding numbers", makers: [rounding([10, 100, 1000], 11, 9999)] },
    { title: "Estimating sums and differences", makers: [estimate("+"), estimate("−")] },
  ],
};

const C14: SyllabusChapter = {
  n: 14,
  title: "Money",
  term: 2,
  world: "market",
  sections: [
    { title: "Conversion of money (naira and kobo)", makers: [nairaKobo(50)] },
    {
      title: "Adding and subtracting money",
      makers: [
        (rng) => {
          const a = rng.int(100, 2000);
          const b = rng.int(50, 1500);
          const plus = rng.next() < 0.5 || b > a;
          const r = plus ? a + b : a - b;
          return mk(
            plus
              ? `Tunde spent ${naira(a)} on books and ${naira(b)} on shoes. How much did he spend?`
              : `Tunde had ${naira(a)}. He spent ${naira(b)}. How much is left?`,
            naira(r),
            [naira(plus ? Math.abs(a - b) : a + b), naira(r + 100), naira(r - 10)],
            [`${naira(a)} ${plus ? "+" : "−"} ${naira(b)} = ${naira(r)}.`],
            (k) => naira(r + k * 50),
          );
        },
      ],
    },
    { title: "Profit and loss", makers: [profitLoss(400)] },
    { title: "Multiplication and division of money", makers: [moneyMulDiv(500, 12)] },
  ],
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Open sentences",
  term: 2,
  world: "football",
  sections: [
    { title: "Addition and subtraction", makers: [openSentence(["+", "−"], 999)] },
    { title: "Multiplication", makers: [openSentence(["×"], 144)] },
    { title: "Division", makers: [openSentence(["÷"], 144)] },
  ],
};

// ---------------- Third term ----------------

const C16: SyllabusChapter = {
  n: 16,
  title: "Length",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Estimating length",
      makers: [
        facts([
          {
            q: "About how long is a classroom door?",
            a: "2 m",
            w: ["2 cm", "20 m", "2 km"],
            why: "A door is a little taller than a grown-up: about 2 metres.",
          },
          {
            q: "About how long is a new pencil?",
            a: "18 cm",
            w: ["18 m", "1.8 cm", "18 km"],
            why: "A pencil fits in your hand: about 18 cm.",
          },
          {
            q: "About how far is it from Lagos to Ibadan?",
            a: "130 km",
            w: ["130 m", "13 cm", "1,300 km"],
            why: "Towns are far apart, so we use kilometres.",
          },
        ]),
      ],
    },
    {
      title: "Comparing measurements",
      makers: [
        convertUnits(
          [
            ["metres", "centimetres", 100],
            ["kilometres", "metres", 1000],
          ],
          9,
        ),
      ],
    },
    {
      title: "Adding and subtracting lengths",
      makers: [measureAddSub("m", "cm", 100, 20), measureAddSub("km", "m", 1000, 9)],
    },
  ],
};

const C17: SyllabusChapter = {
  n: 17,
  title: "Weight",
  term: 3,
  world: "market",
  sections: [
    { title: "Adding and subtracting weights", makers: [measureAddSub("kg", "g", 1000, 9)] },
    { title: "Multiplying weights by whole numbers", makers: [measureMulDiv("kg", "bag", "×")] },
    { title: "Dividing weights by whole numbers", makers: [measureMulDiv("kg", "bag", "÷")] },
  ],
};

const C18: SyllabusChapter = {
  n: 18,
  title: "Squares and rectangles",
  term: 3,
  world: "workshop",
  sections: [
    { title: "Perimeter of squares and rectangles", makers: [perimeterMaker(["square", "rectangle"], 30, "m")] },
    { title: "Area of squares and rectangles", makers: [areaMaker(["square", "rectangle"], 20, "m")] },
  ],
};

const C19: SyllabusChapter = {
  n: 19,
  title: "Time",
  term: 3,
  world: "motor-park",
  sections: [
    { title: "The calendar", makers: [calendarMaker, weeksDays] },
    {
      title: "Dates and duration",
      makers: [
        durationMaker,
        clockMaker("minutes"),
        (rng) => {
          const h = rng.int(1, 4);
          const m = rng.pick([10, 15, 20, 30, 45]);
          return mk(
            `Change ${h} hours ${m} minutes to minutes.`,
            `${h * 60 + m} minutes`,
            [`${h * 100 + m} minutes`, `${h + m} minutes`, `${h * 60} minutes`],
            [`1 hour = 60 minutes, so ${h} hours = ${h * 60} minutes.`, `${h * 60} + ${m} = ${h * 60 + m} minutes.`],
            (k) => `${h * 60 + m + k * 5} minutes`,
          );
        },
      ],
    },
  ],
};

const C20: SyllabusChapter = {
  n: 20,
  title: "Capacity",
  term: 3,
  world: "solar-lab",
  sections: [
    {
      title: "Litres and millilitres",
      makers: [
        convertUnits([["litres", "millilitres", 1000]], 5),
        facts([
          {
            q: "How many 250 ml cups fill a 1 litre bottle?",
            a: "4",
            w: ["2", "250", "5"],
            why: "1 litre = 1,000 ml; 1,000 ÷ 250 = 4.",
          },
          { q: "How many 500 ml bottles make 3 litres?", a: "6", w: ["3", "5", "15"], why: "3,000 ÷ 500 = 6." },
        ]),
      ],
    },
    { title: "Adding and subtracting in litres", makers: [measureAddSub("litres", "ml", 1000, 9)] },
    { title: "Multiplication and division in litres", makers: [measureMulDiv("litres", "jerrycan")] },
  ],
};

const C21: SyllabusChapter = {
  n: 21,
  title: "Plane shapes",
  term: 3,
  world: "tailor",
  sections: [
    {
      title: "Symmetry of plane shapes",
      makers: [
        facts([
          { q: "How many lines of symmetry does a square have?", a: "4", w: ["2", "1", "0"] },
          {
            q: "How many lines of symmetry does a circle have?",
            a: "Very many (any line through the centre)",
            w: ["1", "2", "4"],
          },
          { q: "How many lines of symmetry does a regular hexagon have?", a: "6", w: ["3", "2", "12"] },
          {
            q: "Which shape has no line of symmetry?",
            a: "A scalene triangle",
            w: ["A square", "A rectangle", "A circle"],
          },
        ]),
      ],
    },
    {
      title: "Horizontal and vertical lines",
      makers: [
        facts([
          {
            q: "A line that goes straight across, like the horizon, is called:",
            a: "Horizontal",
            w: ["Vertical", "Slanting", "Curved"],
          },
          {
            q: "A line that goes straight up and down, like a flagpole, is called:",
            a: "Vertical",
            w: ["Horizontal", "Slanting", "Curved"],
          },
          {
            q: "What angle do a horizontal and a vertical line make where they meet?",
            a: "A right angle (90°)",
            w: ["180°", "45°", "No angle"],
          },
        ]),
      ],
    },
    {
      title: "Cardinal points",
      makers: [
        (rng) => {
          const pts = ["North", "East", "South", "West"];
          const i = rng.int(0, 3);
          const turn = rng.pick<[string, number]>([
            ["a quarter turn clockwise", 1],
            ["a half turn", 2],
            ["a quarter turn anticlockwise", 3],
          ]);
          const ans = pts[(i + turn[1]) % 4];
          return mk(
            `Ada faces ${pts[i]}. She makes ${turn[0]}. Which way does she face now?`,
            ans,
            pts.filter((p) => p !== ans),
            [
              `Clockwise order: North, East, South, West.`,
              `${turn[0].charAt(0).toUpperCase() + turn[0].slice(1)} from ${pts[i]} gives ${ans}.`,
            ],
            () => "Up",
          );
        },
        facts([
          { q: "In which direction does the sun rise?", a: "East", w: ["West", "North", "South"] },
          { q: "Which direction is opposite to North?", a: "South", w: ["East", "West", "North-east"] },
        ]),
      ],
    },
  ],
};

const C22: SyllabusChapter = {
  n: 22,
  title: "Three-dimensional shapes",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Faces, edges and vertices of solids",
      makers: [
        (rng) => {
          const s = rng.pick<[string, number, number, number]>([
            ["cube", 6, 12, 8],
            ["cuboid", 6, 12, 8],
            ["triangular prism", 5, 9, 6],
            ["square-based pyramid", 5, 8, 5],
            ["cylinder", 3, 2, 0],
          ]);
          const what = rng.int(0, 2);
          const names = ["faces", "edges", "vertices (corners)"];
          const v = s[1 + what] as number;
          return mk(
            `How many ${names[what]} does a ${s[0]} have?`,
            String(v),
            [String(s[1 + ((what + 1) % 3)]), String(v + 2), String(Math.abs(v - 1))].filter((x) => x !== String(v)),
            [`A ${s[0]} has ${s[1]} faces, ${s[2]} edges and ${s[3]} vertices.`],
            (k) => String(v + k + 3),
          );
        },
      ],
    },
    {
      title: "Solids in our environment",
      makers: [
        facts([
          { q: "A tin of tomato paste is shaped like a:", a: "Cylinder", w: ["Cube", "Cone", "Pyramid"] },
          {
            q: "A tent with two sloping sides and triangle ends is shaped like a:",
            a: "Triangular prism",
            w: ["Cube", "Cylinder", "Sphere"],
          },
          { q: "A football is shaped like a:", a: "Sphere", w: ["Cylinder", "Cuboid", "Cone"] },
          { q: "A funnel is shaped like a:", a: "Cone", w: ["Cube", "Sphere", "Cuboid"] },
        ]),
      ],
    },
  ],
};

const C23: SyllabusChapter = {
  n: 23,
  title: "Everyday statistics",
  term: 3,
  world: "clinic",
  sections: [
    { title: "Pictograms", makers: [pictogramMaker(2), pictogramMaker(5)] },
    { title: "Bar charts", makers: [barChartMaker] },
    { title: "The mode", makers: [averages(["mode"])] },
    { title: "Simple probability", makers: [probabilityMaker] },
  ],
};

export const P4_SYLLABUS: Syllabus = {
  level: "p4",
  track: "core",
  source: "NERDC Primary 4 Mathematics scheme of work",
  chapters: withExtras([C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21, C22, C23], P4_EXTRA),
};
