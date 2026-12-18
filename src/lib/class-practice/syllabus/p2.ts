// src/lib/class-practice/syllabus/p2.ts
// Primary 2 Mathematics in the order of the NERDC scheme of work, term by
// term and week by week (revision, test and examination weeks left out).
import { withExtras } from "./extras";
import { facts, mk } from "./jss1";
import { P2_EXTRA } from "./p2-extra";
import {
  NAMES,
  THINGS,
  areaMaker,
  bundles,
  calendarMaker,
  clockMaker,
  columnAdd,
  columnSub,
  compareSign,
  fractionOfSet,
  fractionOfShape,
  htuMaker,
  nairaKobo,
  oddEven,
  pl,
  openSentence,
  opWords,
  orderList,
  placeValue,
  readWrite,
  repeatedAdd,
  row,
  shopping,
  skipCount,
  timesTable,
  longMultiply,
} from "./primary-kit";
import type { Maker, Syllabus, SyllabusChapter } from "./types";

/** Count objects grouped in tens, 1–300. */
const countGroups: Maker = (rng) => {
  const t = rng.int(1, 4);
  const u = rng.int(0, 9);
  const e = rng.pick(THINGS);
  const n = 10 * t + u;
  return mk(
    `Count: ${Array.from({ length: t }, () => `[${row(e, 10)}]`).join(" ")} ${row(e, u)}`,
    String(n),
    [String(t + u), String(10 * u + t), String(n + 10)].filter((v) => v !== String(n)),
    [`Each bracket holds 10. ${pl(t, "tens")} = ${10 * t}.`, `${10 * t} + ${u} = ${n} ${NAMES[e]}.`],
    (k) => String(n + k),
    "Count in tens first, then count on the units.",
  );
};

const sortGroups = facts([
  {
    q: "Ada sorts 12 pupils into boys and girls. 5 are boys. How many are girls?",
    a: "7",
    w: ["5", "12", "17"],
    why: "12 − 5 = 7 girls.",
  },
  {
    q: "Which group does 🥭 belong to?",
    a: "Fruits",
    w: ["Animals", "Shapes", "Clothes"],
    why: "A mango is a fruit.",
  },
  {
    q: "Which number does NOT belong: 20, 40, 60, 75, 80?",
    a: "75",
    w: ["20", "60", "80"],
    why: "20, 40, 60 and 80 are all counted in tens. 75 is not.",
  },
  {
    q: "Musa puts 🔺 🔺 🔵 🔺 🔵 into two groups by shape. How many are in the triangle group?",
    a: "3",
    w: ["2", "5", "1"],
    why: "There are 3 triangles and 2 circles.",
  },
]);

// ---------------- First term ----------------

const C1: SyllabusChapter = {
  n: 1,
  title: "Whole numbers 1–300",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Counting numbers 1–300", makers: [countGroups, bundles(2)] },
    { title: "Reading and writing numbers in figures and words", makers: [readWrite(1, 300)] },
    { title: "Skip counting in 2s, 3s and 10s", makers: [skipCount([2, 3, 10], 0, 300, "up")] },
    { title: "Reverse counting", makers: [skipCount([1, 2, 10], 1, 300, "down")] },
    { title: "Sorting and classifying objects", makers: [sortGroups] },
  ],
};

const C2: SyllabusChapter = {
  n: 2,
  title: "Place value",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Hundreds, tens and units", makers: [htuMaker] },
    { title: "Value of each digit (up to 500)", makers: [placeValue(100, 500)] },
    { title: "Grouping into tens and hundreds", makers: [bundles(4)] },
  ],
};

const C3: SyllabusChapter = {
  n: 3,
  title: "Ordering of numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Using <, > and =", makers: [compareSign(0, 350)] },
    { title: "Arranging numbers in order", makers: [orderList(0, 350)] },
  ],
};

const C4: SyllabusChapter = {
  n: 4,
  title: "Fractions (halves and quarters)",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Meaning of half and quarter",
      makers: [
        fractionOfShape([2, 4]),
        facts([
          { q: "How many halves make one whole?", a: "2", w: ["4", "1", "3"], why: "Two equal halves make a whole." },
          {
            q: "How many quarters make one whole?",
            a: "4",
            w: ["2", "3", "8"],
            why: "Four equal quarters make a whole.",
          },
          { q: "How many quarters make one half?", a: "2", w: ["4", "1", "3"], why: "2 quarters = 1 half." },
          {
            q: "A bread is cut into 2 parts, one big and one small. Is each part a half?",
            a: "No, the parts must be equal",
            w: ["Yes", "Only the big part", "Only the small part"],
            why: "Halves must be equal parts.",
          },
        ]),
      ],
    },
    {
      title: "Half and quarter of a collection",
      makers: [
        fractionOfSet(
          [
            [1, 2],
            [1, 4],
          ],
          6,
        ),
      ],
    },
    {
      title: "Three-quarters",
      makers: [
        fractionOfSet([[3, 4]], 5),
        facts([
          { q: "How many quarters make three-quarters?", a: "3", w: ["4", "1", "2"], why: "3/4 is three quarters." },
          {
            q: "Three-quarters of a cake is eaten. What fraction is left?",
            a: "1/4",
            w: ["3/4", "1/2", "1"],
            why: "4/4 − 3/4 = 1/4.",
          },
        ]),
      ],
    },
  ],
};

const C5: SyllabusChapter = {
  n: 5,
  title: "Addition of numbers",
  term: 1,
  world: "market",
  sections: [
    { title: "Words for addition: sum, total, altogether, plus", makers: [opWords(["+", "−"])] },
    { title: "Adding 2-digit numbers without exchanging", makers: [columnAdd([2, 2], false, false)] },
    { title: "Addition stories", makers: [columnAdd([2, 2], false, "always")] },
  ],
};

const C6: SyllabusChapter = {
  n: 6,
  title: "Subtraction of numbers",
  term: 1,
  world: "market",
  sections: [
    { title: "Words for subtraction: take away, difference, left", makers: [opWords(["−", "+"])] },
    { title: "Subtracting 2-digit numbers without exchanging", makers: [columnSub(2, 2, false, false)] },
    { title: "Subtraction stories", makers: [columnSub(2, 1, false, "always")] },
  ],
};

const C7: SyllabusChapter = {
  n: 7,
  title: "Mixed addition and subtraction",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Adding and subtracting with hundreds, tens and units",
      makers: [columnAdd([3, 2], false, false), columnSub(3, 2, false, false)],
    },
    {
      title: "Mixed problems",
      makers: [
        (rng) => {
          const a = rng.int(20, 60);
          const b = rng.int(5, 30);
          const cc = rng.int(5, Math.min(a + b - 1, 40));
          const r = a + b - cc;
          return mk(
            `A bus had ${a} passengers. ${b} more got on, then ${cc} got off. How many are on the bus now?`,
            String(r),
            [String(a + b + cc), String(a + b), String(a - b + cc)].filter((v) => v !== String(r)),
            [`Got on means add: ${a} + ${b} = ${a + b}.`, `Got off means subtract: ${a + b} − ${cc} = ${r}.`],
            (k) => String(r + k),
          );
        },
      ],
    },
  ],
};

// ---------------- Second term ----------------

const C8: SyllabusChapter = {
  n: 8,
  title: "Addition of 2- and 3-digit numbers",
  term: 2,
  world: "market",
  sections: [
    {
      title: "Expanded form (tens and units)",
      makers: [
        (rng) => {
          const t = rng.int(1, 9);
          const u = rng.int(0, 9);
          const n = 10 * t + u;
          return mk(
            `${n} = □ tens + ${u} units. What goes in the box?`,
            String(t),
            [String(u), String(n), String(t * 10)].filter((v) => v !== String(t)),
            [`${n} = ${t * 10} + ${u}.`, `${t * 10} is ${pl(t, "tens")}.`],
            (k) => String(t + k),
          );
        },
      ],
    },
    { title: "Adding two 2-digit numbers", makers: [columnAdd([2, 2], "any", false)] },
    { title: "Adding three numbers", makers: [columnAdd([2, 2, 1], false, false), columnAdd([1, 1, 1], "any", false)] },
    { title: "Adding two 3-digit numbers without exchanging", makers: [columnAdd([3, 3], false, false)] },
    { title: "Real-life addition (shopping)", makers: [columnAdd([3, 2], false, "always")] },
  ],
};

const C9: SyllabusChapter = {
  n: 9,
  title: "Subtraction of 2- and 3-digit numbers",
  term: 2,
  world: "market",
  sections: [
    { title: "Subtracting 2-digit numbers with regrouping", makers: [columnSub(2, 2, true, false)] },
    { title: "Subtracting 3-digit numbers without regrouping", makers: [columnSub(3, 3, false, false)] },
    { title: "Paying in a shop and collecting change", makers: [shopping(90, [50, 100])] },
  ],
};

const C10: SyllabusChapter = {
  n: 10,
  title: "Odd and even numbers",
  term: 2,
  world: "football",
  sections: [{ title: "Identifying odd and even numbers (1–100)", makers: [oddEven(100)] }],
};

const C11: SyllabusChapter = {
  n: 11,
  title: "Open sentences",
  term: 2,
  world: "football",
  sections: [
    {
      title: "What is an open sentence?",
      makers: [
        facts([
          {
            q: "Which of these is an open sentence?",
            a: "7 + □ = 12",
            w: ["7 + 5 = 12", "12 = 12", "7 is a number"],
            why: "An open sentence has a missing number (a box) to find.",
          },
          {
            q: "In 15 − □ = 9, what do we call □?",
            a: "The missing number",
            w: ["The answer sign", "The sum", "A shape to colour"],
            why: "The box stands for a number we must find.",
          },
        ]),
      ],
    },
    { title: "Deciding to add or subtract", makers: [openSentence(["+", "−"], 50)] },
    { title: "Solving open sentences", makers: [openSentence(["+", "−"], 99)] },
  ],
};

const C12: SyllabusChapter = {
  n: 12,
  title: "Multiplication",
  term: 2,
  world: "market",
  sections: [
    { title: "Multiplication as repeated addition", makers: [repeatedAdd(5, 5)] },
    {
      title: "The multiplication sign",
      makers: [
        facts([
          {
            q: "Which sign means 'times' or 'groups of'?",
            a: "×",
            w: ["+", "−", "="],
            why: "× is the multiplication sign.",
          },
          { q: "3 groups of 4 is written as:", a: "3 × 4", w: ["3 + 4", "4 − 3", "34"], why: "'Groups of' means ×." },
        ]),
      ],
    },
    { title: "Tables of 2 and 3", makers: [timesTable([2, 3], 10)] },
    { title: "Multiplying 2-digit numbers by 2 or 3", makers: [longMultiply(2, 1, { maxB: 3, story: true })] },
  ],
};

// ---------------- Third term ----------------

const C13: SyllabusChapter = {
  n: 13,
  title: "Money",
  term: 3,
  world: "market",
  sections: [
    {
      title: "Nigerian coins and notes",
      makers: [
        facts([
          {
            q: "Which of these is a Nigerian coin?",
            a: "₦1",
            w: ["₦100", "₦500", "₦1,000"],
            why: "₦1 and ₦2 are coins; ₦5 and above are notes.",
          },
          {
            q: "Which of these is the biggest note?",
            a: "₦1,000",
            w: ["₦500", "₦200", "₦100"],
            why: "₦1,000 is worth the most.",
          },
          {
            q: "Why do we need money?",
            a: "To buy and sell things",
            w: ["To play football", "To tell the time", "To measure length"],
            why: "We use money to pay for goods.",
          },
        ]),
      ],
    },
    { title: "Changing naira to kobo and kobo to naira", makers: [nairaKobo(10)] },
    {
      title: "Changing money into smaller units",
      makers: [
        (rng) => {
          const big = rng.pick([20, 50, 100]);
          const small = rng.pick([5, 10].filter((x) => x < big));
          const n = big / small;
          return mk(
            `How many ₦${small} notes make ₦${big}?`,
            String(n),
            [String(n + 1), String(big - small), String(small)],
            [`₦${big} ÷ ₦${small} = ${n}.`],
            (k) => String(n + k + 1),
          );
        },
      ],
    },
    { title: "Shopping with up to ₦100", makers: [shopping(60, [100])] },
  ],
};

const C14: SyllabusChapter = {
  n: 14,
  title: "Time",
  term: 3,
  world: "motor-park",
  sections: [
    {
      title: "Hands of the clock",
      makers: [
        facts([
          {
            q: "Which hand of the clock shows the hour?",
            a: "The short hand",
            w: ["The long hand", "The thin second hand", "None"],
            why: "The short hand points to the hour.",
          },
          {
            q: "Which hand of the clock moves fastest?",
            a: "The second hand",
            w: ["The hour hand", "The minute hand", "They move at the same speed"],
            why: "The thin second hand goes round every minute.",
          },
          { q: "How many minutes are in one hour?", a: "60", w: ["100", "30", "12"], why: "1 hour = 60 minutes." },
        ]),
      ],
    },
    { title: "Telling the time to the hour and half hour", makers: [clockMaker("half")] },
    {
      title: "Days of the week",
      makers: [
        facts([
          {
            q: "Which day comes after Wednesday?",
            a: "Thursday",
            w: ["Tuesday", "Friday", "Monday"],
            why: "… Tuesday, Wednesday, Thursday …",
          },
          {
            q: "Which days are the weekend?",
            a: "Saturday and Sunday",
            w: ["Monday and Tuesday", "Friday and Monday", "Wednesday and Thursday"],
            why: "Weekdays are Monday to Friday.",
          },
          {
            q: "How many weekdays (school days) are there in a week?",
            a: "5",
            w: ["7", "2", "6"],
            why: "Monday to Friday is 5 days.",
          },
          {
            q: "Which day comes before Monday?",
            a: "Sunday",
            w: ["Tuesday", "Saturday", "Friday"],
            why: "… Saturday, Sunday, Monday …",
          },
        ]),
      ],
    },
    { title: "Months and the calendar", makers: [calendarMaker] },
  ],
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Length",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Natural (non-standard) units",
      makers: [
        (rng) => {
          const a = rng.int(6, 20);
          const b = rng.int(2, a - 2);
          const unit = rng.pick(["handspans", "foot lengths", "arm lengths", "paces"]);
          return mk(
            `A table is ${a} ${unit} long and a bench is ${b} ${unit} long. How much longer is the table?`,
            `${a - b} ${unit}`,
            [`${a + b} ${unit}`, `${a} ${unit}`, `${a - b + 1} ${unit}`],
            [`${a} − ${b} = ${a - b}.`],
            (k) => `${a - b + k + 1} ${unit}`,
          );
        },
        facts([
          {
            q: "Why do two pupils get different answers measuring a desk with handspans?",
            a: "Their hands are different sizes",
            w: ["The desk grows", "One counts in tens", "Desks have no length"],
            why: "Body measures are not the same for everyone.",
          },
        ]),
      ],
    },
    {
      title: "Standard units: metres and centimetres",
      makers: [
        facts([
          { q: "How many centimetres make 1 metre?", a: "100", w: ["10", "1,000", "60"], why: "1 m = 100 cm." },
          {
            q: "Which unit would you use to measure a pencil?",
            a: "Centimetres",
            w: ["Metres", "Kilometres", "Litres"],
            why: "A pencil is short, so we use cm.",
          },
          {
            q: "Which unit would you use to measure a football field?",
            a: "Metres",
            w: ["Centimetres", "Kilograms", "Litres"],
            why: "A field is long, so we use m.",
          },
        ]),
        (rng) => {
          const a = rng.int(10, 60);
          const b = rng.int(5, 40);
          return mk(
            `A ribbon is ${a} cm long. Another is ${b} cm long. What is their total length?`,
            `${a + b} cm`,
            [`${Math.abs(a - b)} cm`, `${a + b} m`, `${a + b + 10} cm`],
            [`${a} + ${b} = ${a + b} cm.`],
            (k) => `${a + b + k} cm`,
          );
        },
      ],
    },
  ],
};

const HEAVY: [string, string][] = [
  ["A bag of cement", "A pencil"],
  ["A bucket of water", "An empty cup"],
  ["A yam", "A leaf"],
  ["A school bag full of books", "An exercise book"],
  ["A brick", "A feather"],
];
const C16: SyllabusChapter = {
  n: 16,
  title: "Weight",
  term: 3,
  world: "market",
  sections: [
    {
      title: "Heavier and lighter",
      makers: [
        (rng) => {
          const [h, l] = rng.pick(HEAVY);
          const heavy = rng.next() < 0.5;
          return mk(
            `Which is ${heavy ? "heavier" : "lighter"}: ${h.toLowerCase()} or ${l.toLowerCase()}?`,
            heavy ? h : l,
            [heavy ? l : h, "They weigh the same", "You cannot tell"],
            [`${h} is harder to lift than ${l.toLowerCase()}.`],
            () => "Neither",
          );
        },
      ],
    },
    {
      title: "Arranging objects by weight",
      makers: [
        (rng) => {
          const items = ["a feather", "an orange", "a yam", "a bag of rice"];
          const heavy = rng.next() < 0.5;
          const ans = heavy ? "a bag of rice" : "a feather";
          return mk(
            `Which is the ${heavy ? "heaviest" : "lightest"}: ${rng.shuffle(items).join(", ")}?`,
            ans,
            items.filter((x) => x !== ans),
            [`From lightest to heaviest: ${items.join(", ")}.`],
            () => "a stone",
          );
        },
        (rng) => {
          const a = rng.int(3, 9);
          const b = rng.int(1, a - 1);
          return mk(
            `A bag balances ${a} tins of milk. A box balances ${b} tins. Which is heavier?`,
            "The bag",
            ["The box", "They weigh the same", "You cannot tell"],
            [`${a} tins is more than ${b} tins.`, `So the bag is heavier.`],
            () => "The tins",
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
      title: "Meaning of capacity and measuring containers",
      makers: [
        facts([
          {
            q: "Capacity tells us:",
            a: "How much a container can hold",
            w: ["How heavy a thing is", "How long a thing is", "What time it is"],
            why: "Capacity is the amount a container holds.",
          },
          {
            q: "Which of these holds the most water?",
            a: "A bucket",
            w: ["A cup", "A spoon", "A bottle cap"],
            why: "A bucket is the biggest container.",
          },
          {
            q: "Which of these holds the least water?",
            a: "A spoon",
            w: ["A cup", "A bucket", "A drum"],
            why: "A spoon is the smallest container.",
          },
        ]),
      ],
    },
    {
      title: "Comparing and ordering containers",
      makers: [
        (rng) => {
          const a = rng.int(4, 12);
          const b = rng.int(2, a - 1);
          return mk(
            `A jug fills ${a} cups. A bottle fills ${b} cups. How many more cups does the jug hold?`,
            String(a - b),
            [String(a + b), String(a), String(b)],
            [`${a} − ${b} = ${a - b} cups.`],
            (k) => String(a - b + k + 1),
          );
        },
        (rng) => {
          const k = rng.int(2, 5);
          const cups = rng.int(2, 6);
          return mk(
            `A bottle fills ${cups} cups. How many cups will ${k} bottles fill?`,
            String(k * cups),
            [String(k + cups), String(cups), String(k * cups + 1)],
            [`${k} × ${cups} = ${k * cups} cups.`],
            (x) => String(k * cups + x + 1),
          );
        },
      ],
    },
  ],
};

const C18: SyllabusChapter = {
  n: 18,
  title: "Two-dimensional shapes",
  term: 3,
  world: "tailor",
  sections: [
    {
      title: "Squares, rectangles, circles and triangles",
      makers: [
        facts([
          { q: "What shape is 🔺?", a: "Triangle", w: ["Square", "Circle", "Rectangle"] },
          { q: "What shape is a ₦10 coin?", a: "Circle", w: ["Square", "Triangle", "Rectangle"] },
          { q: "What shape is the face of a door?", a: "Rectangle", w: ["Circle", "Triangle", "Square"] },
          { q: "Which shape has 4 equal sides?", a: "Square", w: ["Rectangle", "Triangle", "Circle"] },
        ]),
      ],
    },
    {
      title: "Counting sides and corners",
      makers: [
        (rng) => {
          const s = rng.pick<[string, number]>([
            ["triangle", 3],
            ["square", 4],
            ["rectangle", 4],
            ["circle", 0],
          ]);
          const what = rng.pick(["sides", "corners"]);
          const ans = s[0] === "circle" && what === "sides" ? "1 curved side, no straight sides" : String(s[1]);
          return mk(
            `How many ${what} does a ${s[0]} have?`,
            ans,
            ["3", "4", "0", "5", "1 curved side, no straight sides"].filter((x) => x !== ans).slice(0, 3),
            [
              s[0] === "circle"
                ? "A circle is round: no corners and no straight sides."
                : `A ${s[0]} has ${s[1]} sides and ${s[1]} corners.`,
            ],
            () => "6",
          );
        },
      ],
    },
  ],
};

const C19: SyllabusChapter = {
  n: 19,
  title: "Area",
  term: 3,
  world: "tailor",
  sections: [
    { title: "Area by counting squares", makers: [areaMaker(["grid"], 5)] },
    {
      title: "Comparing areas",
      makers: [
        (rng) => {
          const a = [rng.int(2, 4), rng.int(2, 5)];
          const b = [rng.int(2, 4), rng.int(2, 5)];
          if (a[0] * a[1] === b[0] * b[1]) b[1] += 1;
          const A = a[0] * a[1];
          const B = b[0] * b[1];
          const ans = A > B ? "Mat A" : "Mat B";
          return mk(
            `Mat A covers ${a[0]} rows of ${a[1]} tiles. Mat B covers ${b[0]} rows of ${b[1]} tiles. Which mat has the bigger area?`,
            ans,
            [A > B ? "Mat B" : "Mat A", "They are the same", "You cannot tell"],
            [
              `Mat A: ${a[0]} × ${a[1]} = ${A} tiles. Mat B: ${b[0]} × ${b[1]} = ${B} tiles.`,
              `${ans} covers more tiles.`,
            ],
            () => "Neither",
          );
        },
      ],
    },
  ],
};

const C20: SyllabusChapter = {
  n: 20,
  title: "Three-dimensional shapes",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Cubes, cuboids and cylinders",
      makers: [
        facts([
          { q: "A tin of milk has the shape of a:", a: "Cylinder", w: ["Cube", "Cuboid", "Sphere"] },
          { q: "A dice has the shape of a:", a: "Cube", w: ["Cuboid", "Cylinder", "Cone"] },
          { q: "A matchbox has the shape of a:", a: "Cuboid", w: ["Cube", "Cylinder", "Sphere"] },
          {
            q: "Which household object is shaped like a cuboid?",
            a: "A carton of milk",
            w: ["A ball", "A drum", "An orange"],
          },
        ]),
      ],
    },
    {
      title: "Faces and edges",
      makers: [
        facts([
          {
            q: "How many faces does a cube have?",
            a: "6",
            w: ["4", "8", "12"],
            why: "Top, bottom and 4 sides: 6 faces.",
          },
          {
            q: "How many edges does a cube have?",
            a: "12",
            w: ["6", "8", "4"],
            why: "4 on top, 4 at the bottom and 4 upright: 12 edges.",
          },
          {
            q: "How many flat faces does a cylinder have?",
            a: "2",
            w: ["0", "1", "3"],
            why: "A top and a bottom circle; the side is curved.",
          },
          { q: "How many faces does a cuboid have?", a: "6", w: ["4", "8", "12"], why: "Like a box: 6 faces." },
        ]),
      ],
    },
  ],
};

const C21: SyllabusChapter = {
  n: 21,
  title: "Data collection",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Collecting and sorting data",
      makers: [
        (rng) => {
          const boys = rng.int(5, 20);
          const girls = rng.int(5, 20);
          const kind = rng.int(0, 2);
          if (kind === 0)
            return mk(
              `A class has ${boys} boys and ${girls} girls. How many pupils are there?`,
              String(boys + girls),
              [String(Math.abs(boys - girls)), String(boys + girls + 1), String(boys)],
              [`${boys} + ${girls} = ${boys + girls}.`],
              (k) => String(boys + girls + k + 1),
            );
          if (boys === girls)
            return mk(
              `A class has ${boys} boys and ${girls} girls. Are there more boys or girls?`,
              "The same number",
              ["More boys", "More girls", "You cannot tell"],
              [`${boys} = ${girls}.`],
              () => "None",
            );
          const more = boys > girls ? "boys" : "girls";
          const less = more === "boys" ? "girls" : "boys";
          const d = Math.abs(boys - girls);
          return mk(
            `A class has ${boys} boys and ${girls} girls. Are there more boys or more girls, and by how many?`,
            `${pl(d, more)} more`,
            [`${pl(d, less)} more`, `${pl(boys + girls, more)} more`, "The same number"],
            [`${Math.max(boys, girls)} − ${Math.min(boys, girls)} = ${d}.`, `There are more ${more}, by ${d}.`],
            (k) => `${pl(d + k, more)} more`,
          );
        },
        sortGroups,
      ],
    },
  ],
};

export const P2_SYLLABUS: Syllabus = {
  level: "p2",
  track: "core",
  source: "NERDC Primary 2 Mathematics scheme of work",
  chapters: withExtras([C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21], P2_EXTRA),
};
