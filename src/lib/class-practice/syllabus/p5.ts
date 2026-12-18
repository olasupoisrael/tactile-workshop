// src/lib/class-practice/syllabus/p5.ts
// Primary 5 Mathematics in the order of the NERDC scheme of work, term by
// term and week by week (revision, test and examination weeks left out).
import { facts, mk, roman } from "./jss1";
import { withExtras } from "./extras";
import { P5_EXTRA } from "./p5-extra";
import {
  addSubFractions,
  angleMaker,
  areaMaker,
  averages,
  barChartMaker,
  balanceEquation,
  binaryMaker,
  c,
  columnAdd,
  columnSub,
  compareFractions,
  convertFDP,
  convertUnits,
  decimalOp,
  discountCommission,
  durationMaker,
  equationStory,
  estimate,
  hcfMaker,
  lcmMaker,
  longMultiply,
  mulDivFractions,
  naira,
  oddEven,
  percentOf,
  perimeterMaker,
  pl,
  pictogramMaker,
  pieChartMaker,
  placeValue,
  primeMaker,
  probabilityMaker,
  profitLoss,
  ratioMaker,
  readWrite,
  romanMaker,
  rounding,
  simpleInterest,
  speedMaker,
  squareMaker,
  tallyMaker,
  temperatureMaker,
  volumeMaker,
  decimalPlace,
  divide,
} from "./primary-kit";
import type { BoardRow, BoardWorking } from "@/lib/past-questions/types";
import type { Maker, Syllabus, SyllabusChapter } from "./types";

const abacus: Maker = (rng) => {
  const ds = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9), rng.int(0, 9), rng.int(0, 9)];
  const n = Number(ds.join(""));
  const cols = ["TTh", "Th", "H", "T", "U"];
  const beads = ds.map((d, i) => `${cols[i]}: ${d} bead${d === 1 ? "" : "s"}`).join(", ");
  return mk(
    `An abacus shows ${beads}. What number is it?`,
    c(n),
    [c(Number([...ds].reverse().join(""))), String(ds.reduce((a, b) => a + b, 0)), c(n + 1000)].filter(
      (v) => v !== c(n),
    ),
    [`Each spike is a place: ten thousands, thousands, hundreds, tens, units.`, `${ds.join(" | ")} = ${c(n)}.`],
    (k) => c(n + k * 10),
  );
};

const romanSum: Maker = (rng) => {
  const a = rng.int(10, 400);
  const b = rng.int(5, 300);
  const plus = rng.next() < 0.5 || b > a;
  const r = plus ? a + b : a - b;
  return mk(
    `Work out ${roman(a)} ${plus ? "+" : "−"} ${roman(b)}. Give your answer in Roman numerals.`,
    roman(r),
    [roman(r + 10), roman(Math.max(1, r - 1)), roman(plus ? Math.abs(a - b) || 1 : a + b)],
    [`${roman(a)} = ${a} and ${roman(b)} = ${b}.`, `${a} ${plus ? "+" : "−"} ${b} = ${r} = ${roman(r)}.`],
    (k) => roman(r + k + 2),
    "Change to ordinary numbers, work it out, then change back.",
  );
};

const byZeroOne: Maker = (rng) => {
  const n = rng.int(12, 999);
  const z = rng.next() < 0.5;
  return mk(
    `What is ${c(n)} × ${z ? 0 : 1}?`,
    z ? "0" : c(n),
    z ? [c(n), "1", c(n * 10)] : ["1", "0", c(n + 1)],
    [z ? "Any number times 0 is 0." : "Any number times 1 stays the same."],
    () => "10",
  );
};

const byPowers: Maker = (rng) => {
  const p = rng.pick([10, 20, 30, 50, 100, 200, 1000, 2000]);
  const q = rng.int(2, 60);
  const n = p * q;
  return mk(
    `Divide ${c(n)} by ${c(p)}.`,
    c(q),
    [c(q * 10), c(Math.round(q / 10)) === "0" ? c(q + 1) : c(Math.round(q / 10) || q + 1), c(q + 1)].filter(
      (v) => v !== c(q),
    ),
    [
      `Cross off the same number of zeros from both: ${c(n)} ÷ ${c(p)} = ${c(n / 10 ** (String(p).length - 1))} ÷ ${String(p)[0]}.`,
      `= ${c(q)}.`,
    ],
    (k) => c(q + k + 1),
  );
};

const numberLine: Maker = (rng) => {
  const a = rng.int(-10, 10);
  const b = rng.int(2, 12);
  const fwd = rng.next() < 0.6;
  const r = fwd ? a + b : a - b;
  return mk(
    `On a number line, start at ${a} and move ${b} steps to the ${fwd ? "right" : "left"}. Where do you land?`,
    String(r),
    [String(fwd ? a - b : a + b), String(r + 1), String(-r || 1)].filter((v) => v !== String(r)),
    [`Moving right adds, moving left subtracts.`, `${a} ${fwd ? "+" : "−"} ${b} = ${r}.`],
    (k) => String(r + k + 2),
  );
};

const POINTS = ["North", "North-east", "East", "South-east", "South", "South-west", "West", "North-west"];

/** Turning on the eight-point compass, and simple three-figure bearings. */
export const compassTurn: Maker = (rng) => {
  const s = rng.int(0, 7);
  if (rng.next() < 0.35) {
    const b3 = (v: number) => String(((v % 360) + 360) % 360).padStart(3, "0") + "°";
    const ans = b3(s * 45);
    return mk(
      `Give the bearing of ${POINTS[s]} as a three-figure bearing.`,
      ans,
      [b3(360 - s * 45), b3(s * 45 + 90), b3(s * 45 + 180)].filter((v) => v !== ans),
      [`Bearings are measured clockwise from North, using three figures.`, `${POINTS[s]} is ${s} × 45° = ${ans}.`],
      (k) => b3((s + k + 3) * 45),
      "Bearings start at North and turn clockwise; always write three figures, e.g. 045°.",
    );
  }
  const k = rng.int(1, 6);
  const cw = rng.next() < 0.6;
  const e = (s + (cw ? k : 8 - k)) % 8;
  return mk(
    `A scout faces ${POINTS[s]} and turns ${cw ? "clockwise" : "anticlockwise"} through ${k * 45}°. Which direction is the scout facing now?`,
    POINTS[e],
    [POINTS[(s + (cw ? 8 - k : k)) % 8], POINTS[(e + 1) % 8], POINTS[(e + 7) % 8]],
    [
      `Each step on the 8-point compass is 45°, so ${k * 45}° is ${pl(k, "steps", "step")}.`,
      `${pl(k, "steps", "step")} ${cw ? "clockwise" : "anticlockwise"} from ${POINTS[s]} is ${POINTS[e]}.`,
    ],
    (j) => POINTS[(e + j + 2) % 8],
    "A right angle (90°) is two steps; a half turn (180°) faces the opposite way.",
  );
};

const currency: Maker = (rng) => {
  const rate = rng.pick([1500, 1600, 1550, 1450]);
  const usd = rng.int(2, 40);
  if (rng.next() < 0.5)
    return mk(
      `If $1 = ${naira(rate)}, change $${usd} to naira.`,
      naira(usd * rate),
      [naira(rate), naira(usd + rate), naira(usd * rate * 10)],
      [`${usd} × ${naira(rate)} = ${naira(usd * rate)}.`],
      (k) => naira(usd * rate + k * 100),
      "These rates are examples for practice, not today's rate.",
    );
  return mk(
    `If $1 = ${naira(rate)}, how many dollars do you get for ${naira(usd * rate)}?`,
    `$${usd}`,
    [`$${usd * 10}`, `$${usd + 1}`, `$${c(rate)}`],
    [`${naira(usd * rate)} ÷ ${naira(rate)} = $${usd}.`],
    (k) => `$${usd + k + 1}`,
    "These rates are examples for practice, not today's rate.",
  );
};

export const compositeArea: Maker = (rng) => {
  const L = rng.int(8, 16);
  const W = rng.int(6, 12);
  const cl = rng.int(2, L - 3);
  const cw = rng.int(2, W - 3);
  const A = L * W - cl * cw;
  return mk(
    `An L-shaped floor is a ${L} m by ${W} m rectangle with a ${cl} m by ${cw} m corner cut out. Find its area.`,
    `${A} m²`,
    [`${L * W} m²`, `${L * W + cl * cw} m²`, `${2 * (L + W)} m²`],
    [
      `Big rectangle: ${L} × ${W} = ${L * W} m².`,
      `Cut-out: ${cl} × ${cw} = ${cl * cw} m².`,
      `Area = ${L * W} − ${cl * cw} = ${A} m².`,
    ],
    (k) => `${A + k} m²`,
    "Split an odd shape into rectangles, or take away the missing piece.",
  );
};

export const irregularPerimeter: Maker = (rng) => {
  const sides = Array.from({ length: rng.int(5, 6) }, () => rng.int(3, 15));
  const p = sides.reduce((a, b) => a + b, 0);
  return mk(
    `A field has ${sides.length} straight sides of ${sides.join(" m, ")} m. Find its perimeter.`,
    `${p} m`,
    [`${p - sides[0]} m`, `${p + 10} m`, `${sides.length * Math.max(...sides)} m`],
    [`Perimeter = sum of all the sides.`, `${sides.join(" + ")} = ${p} m.`],
    (k) => `${p + k} m`,
  );
};

// ---------------- First term ----------------

const C1: SyllabusChapter = {
  n: 1,
  title: "Whole numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Counting and writing numbers in thousands and millions", makers: [readWrite(1000, 9999999)] },
    { title: "Using the abacus to read numbers", makers: [abacus] },
    { title: "Place value of digits in whole numbers", makers: [placeValue(10000, 9999999)] },
    { title: "Place value of digits in decimal numbers", makers: [decimalPlace] },
  ],
};

const C2: SyllabusChapter = {
  n: 2,
  title: "Roman numerals",
  term: 1,
  world: "exam-hall",
  sections: [
    { title: "Changing numbers to Roman numerals and back", makers: [romanMaker(2000)] },
    { title: "Adding and subtracting Roman numerals", makers: [romanSum] },
  ],
};

const C3: SyllabusChapter = {
  n: 3,
  title: "Addition and subtraction of numbers",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Adding numbers in thousands and millions",
      makers: [columnAdd([6, 6], "any", false), columnAdd([7, 6], "any", false)],
    },
    {
      title: "Subtracting numbers in thousands and millions",
      makers: [columnSub(6, 6, "any", false), columnSub(7, 6, true, false)],
    },
    { title: "Real-life problems", makers: [columnAdd([5, 5], "any", "always"), columnSub(5, 5, "any", "always")] },
  ],
};

const C4: SyllabusChapter = {
  n: 4,
  title: "Multiplication and division of whole numbers",
  term: 1,
  world: "market",
  sections: [
    { title: "Multiplying 3-digit numbers by 3-digit numbers", makers: [longMultiply(3, 3, { story: false })] },
    { title: "Dividing 3-digit numbers", makers: [divide(999, 25, false, false), divide(999, 25, true, false)] },
    { title: "Multiplying by zero and one", makers: [byZeroOne] },
    { title: "Dividing by 10s, 100s and 1,000s", makers: [byPowers] },
    {
      title: "Real-life problems",
      makers: [longMultiply(3, 2, { story: "always" }), divide(999, 12, "any", "always")],
    },
  ],
};

const C5: SyllabusChapter = {
  n: 5,
  title: "Prime numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Odd and even numbers", makers: [oddEven(999)] },
    { title: "Prime numbers less than 200", makers: [primeMaker(199)] },
    { title: "Lowest common multiple", makers: [lcmMaker(15), lcmMaker(12, true)] },
    { title: "Highest common factor", makers: [hcfMaker(90), hcfMaker(90, true)] },
  ],
};

const C6: SyllabusChapter = {
  n: 6,
  title: "Fractions",
  term: 1,
  world: "market",
  sections: [
    { title: "Ordering fractions", makers: [compareFractions("any", 12)] },
    { title: "Changing fractions to decimals", makers: [convertFDP(["f2d"])] },
    { title: "Changing decimals to fractions", makers: [convertFDP(["d2f"])] },
    { title: "Changing fractions and decimals to percentages", makers: [convertFDP(["f2p", "d2p"])] },
  ],
};

const C7: SyllabusChapter = {
  n: 7,
  title: "Ratio",
  term: 1,
  world: "market",
  sections: [
    { title: "Ratio and fractions", makers: [ratioMaker(["simplify", "fraction"])] },
    { title: "Real-life problems on ratio", makers: [ratioMaker(["share"])] },
  ],
};

const C8: SyllabusChapter = {
  n: 8,
  title: "Addition and subtraction of fractions",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Adding fractions and mixed numbers",
      makers: [addSubFractions(false, false, 10, "+"), addSubFractions(false, true, 8, "+")],
    },
    {
      title: "Subtracting fractions and mixed numbers",
      makers: [addSubFractions(false, false, 10, "−"), addSubFractions(false, true, 8, "−")],
    },
    { title: "Adding decimals", makers: [decimalOp("+")] },
    { title: "Subtracting decimals", makers: [subtractDecimals] },
  ],
};

const C9: SyllabusChapter = {
  n: 9,
  title: "Division of fractions",
  term: 1,
  world: "market",
  sections: [
    { title: "Dividing decimals by whole numbers", makers: [decimalOp("÷")] },
    { title: "Dividing fractions", makers: [mulDivFractions(true)] },
    {
      title: "Real-life problems on division of fractions and decimals",
      makers: [
        (rng) => {
          const n = rng.int(2, 9);
          const d = rng.pick([2, 3, 4]);
          return mk(
            `How many 1/${d} kg packets can be filled from ${n} kg of sugar?`,
            String(n * d),
            [String(n), String(n + d), String(Math.round(n / d) || 1)].filter((v) => v !== String(n * d)),
            [`${n} ÷ 1/${d} = ${n} × ${d}.`, `= ${n * d} packets.`],
            (k) => String(n * d + k),
          );
        },
      ],
    },
  ],
};

const C10: SyllabusChapter = {
  n: 10,
  title: "Squares and square roots",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Squares of whole numbers up to 50", makers: [squareMaker(50, "square")] },
    { title: "Square roots of whole numbers up to 900", makers: [squareMaker(30, "root")] },
    {
      title: "Real-life problems on squares and square roots",
      makers: [
        (rng) => {
          const s = rng.int(5, 30);
          return mk(
            `A square garden has an area of ${c(s * s)} m². How long is one side?`,
            `${s} m`,
            [`${(s * s) / 4} m`, `${s * 2} m`, `${s + 1} m`],
            [`Side = √area.`, `√${c(s * s)} = ${s} m.`],
            (k) => `${s + k + 1} m`,
          );
        },
      ],
    },
  ],
};

// ---------------- Second term ----------------

const C11: SyllabusChapter = {
  n: 11,
  title: "Number line",
  term: 2,
  world: "football",
  sections: [{ title: "Addition and subtraction on the number line", makers: [numberLine] }],
};

const C12: SyllabusChapter = {
  n: 12,
  title: "Estimation",
  term: 2,
  world: "market",
  sections: [
    { title: "Rounding numbers", makers: [rounding([10, 100, 1000], 101, 99999)] },
    { title: "Estimating sums, differences and products", makers: [estimate("+"), estimate("−"), estimate("×")] },
  ],
};

const C13: SyllabusChapter = {
  n: 13,
  title: "Percentages",
  term: 2,
  world: "market",
  sections: [
    {
      title: "Meaning of percentage",
      makers: [
        facts([
          {
            q: "What does 'per cent' mean?",
            a: "Out of 100",
            w: ["Out of 10", "Out of 1,000", "Times 100"],
            why: "Per cent means per hundred: 7% = 7/100.",
          },
          {
            q: "What percentage of a whole is the whole?",
            a: "100%",
            w: ["10%", "1%", "50%"],
            why: "The whole is 100/100 = 100%.",
          },
        ]),
        percentOf(["of"]),
      ],
    },
    { title: "Changing percentages to fractions and decimals", makers: [convertFDP(["p2f", "p2d"])] },
    { title: "One number as a percentage of another", makers: [percentOf(["as"])] },
  ],
};

const C14: SyllabusChapter = {
  n: 14,
  title: "Algebraic processes",
  term: 2,
  world: "football",
  sections: [
    { title: "Simple equations", makers: [balanceEquation(false)] },
    { title: "Solving equations by the balance method", makers: [balanceEquation(true)] },
    { title: "Word problems leading to equations", makers: [equationStory] },
  ],
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Money",
  term: 2,
  world: "market",
  sections: [
    { title: "Changing one currency to another", makers: [currency] },
    { title: "Profit and loss", makers: [profitLoss(5000)] },
    { title: "Simple interest", makers: [simpleInterest] },
    { title: "Discount and commission", makers: [discountCommission] },
  ],
};

const C16: SyllabusChapter = {
  n: 16,
  title: "Perimeter",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Perimeter of regular plane shapes",
      makers: [perimeterMaker(["square", "rectangle", "regular"], 25, "m")],
    },
    {
      title: "Perimeter of irregular plane shapes",
      makers: [irregularPerimeter, perimeterMaker(["triangle"], 20, "m")],
    },
  ],
};

const C17: SyllabusChapter = {
  n: 17,
  title: "Area",
  term: 2,
  world: "workshop",
  sections: [
    { title: "Area of regular shapes", makers: [areaMaker(["square", "rectangle"], 25, "m")] },
    { title: "Area of irregular shapes", makers: [compositeArea] },
    { title: "Area of a right-angled triangle", makers: [areaMaker(["triangle"], 15, "cm")] },
  ],
};

const C18: SyllabusChapter = {
  n: 18,
  title: "Volume and capacity",
  term: 2,
  world: "workshop",
  sections: [
    { title: "Volume using unit cubes", makers: [volumeMaker(["cubes"])] },
    { title: "Volume of cubes and cuboids by formula", makers: [volumeMaker(["cube", "cuboid"])] },
    { title: "Litres and cubic centimetres", makers: [volumeMaker(["litres"])] },
  ],
};

const C19: SyllabusChapter = {
  n: 19,
  title: "Time",
  term: 2,
  world: "motor-park",
  sections: [
    { title: "Average speed, distance and time", makers: [speedMaker] },
    { title: "Duration", makers: [durationMaker] },
  ],
};

// ---------------- Third term ----------------

const C20: SyllabusChapter = {
  n: 20,
  title: "Temperature",
  term: 3,
  world: "clinic",
  sections: [{ title: "Degrees Celsius and Fahrenheit", makers: [temperatureMaker] }],
};

const C21: SyllabusChapter = {
  n: 21,
  title: "Lines, angles and bearings",
  term: 3,
  world: "tailor",
  sections: [
    {
      title: "Parallel and perpendicular lines",
      makers: [
        facts([
          {
            q: "Lines that never meet, like railway tracks, are called:",
            a: "Parallel lines",
            w: ["Perpendicular lines", "Curved lines", "Crossing lines"],
          },
          {
            q: "Two lines that meet at a right angle are called:",
            a: "Perpendicular lines",
            w: ["Parallel lines", "Slanting lines", "Curved lines"],
          },
          { q: "Which letter has a pair of parallel lines?", a: "H", w: ["V", "O", "C"] },
        ]),
      ],
    },
    { title: "Complementary and supplementary angles", makers: [angleMaker(["comp", "supp"])] },
    { title: "Compass directions and bearings", makers: [compassTurn] },
  ],
};

const C22: SyllabusChapter = {
  n: 22,
  title: "Plane shapes",
  term: 3,
  world: "tailor",
  sections: [
    {
      title: "Properties of rhombus, square and rectangle",
      makers: [
        facts([
          {
            q: "Which shape has 4 equal sides but its angles need not be right angles?",
            a: "Rhombus",
            w: ["Rectangle", "Square", "Kite"],
          },
          {
            q: "The diagonals of a rectangle are:",
            a: "Equal in length",
            w: ["Always perpendicular", "Of different lengths", "Parallel"],
          },
          { q: "The diagonals of a rhombus cross at:", a: "Right angles", w: ["45°", "60°", "They never cross"] },
        ]),
      ],
    },
    { title: "Quadrilaterals", makers: [angleMaker(["quad"])] },
    {
      title: "Parts of a circle",
      makers: [
        facts([
          {
            q: "The distance from the centre of a circle to its edge is the:",
            a: "Radius",
            w: ["Diameter", "Chord", "Arc"],
          },
          { q: "A line through the centre from edge to edge is the:", a: "Diameter", w: ["Radius", "Arc", "Sector"] },
          {
            q: "The diameter of a circle is 14 cm. What is its radius?",
            a: "7 cm",
            w: ["28 cm", "14 cm", "3.5 cm"],
            why: "Radius = diameter ÷ 2 = 7 cm.",
          },
          { q: "The distance all round a circle is the:", a: "Circumference", w: ["Radius", "Diameter", "Area"] },
        ]),
      ],
    },
  ],
};

const C23: SyllabusChapter = {
  n: 23,
  title: "Angles",
  term: 3,
  world: "tailor",
  sections: [
    { title: "Types of angles", makers: [angleMaker(["type"])] },
    {
      title: "Transversal and measuring angles",
      makers: [
        (rng) => {
          const a = rng.int(35, 145);
          const kind = rng.pick(["corresponding", "alternate", "co-interior"]);
          const ans = kind === "co-interior" ? 180 - a : a;
          return mk(
            `A transversal cuts two parallel lines. One angle is ${a}°. Find its ${kind} angle.`,
            `${ans}°`,
            [`${kind === "co-interior" ? a : 180 - a}°`, `${90 - (a % 90)}°`, `${360 - a}°`],
            [
              kind === "co-interior"
                ? `Co-interior (allied) angles add up to 180°: 180 − ${a} = ${ans}°.`
                : `${kind[0].toUpperCase() + kind.slice(1)} angles are equal: ${a}°.`,
            ],
            (k) => `${ans + k}°`,
            "Corresponding (F) and alternate (Z) angles are equal; co-interior (C) angles add to 180°.",
          );
        },
      ],
    },
    { title: "Angles on a straight line and in shapes", makers: [angleMaker(["line", "point", "triangle"])] },
  ],
};

const C24: SyllabusChapter = {
  n: 24,
  title: "Three-dimensional shapes",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Cube, cuboid and pyramid",
      makers: [
        facts([
          {
            q: "How many faces does a square-based pyramid have?",
            a: "5",
            w: ["4", "6", "8"],
            why: "1 square base + 4 triangles.",
          },
          { q: "How many vertices does a cube have?", a: "8", w: ["6", "12", "4"] },
          { q: "How many edges does a cuboid have?", a: "12", w: ["6", "8", "10"] },
        ]),
      ],
    },
    {
      title: "Square-based and triangular prisms",
      makers: [
        facts([
          {
            q: "How many faces does a triangular prism have?",
            a: "5",
            w: ["6", "3", "9"],
            why: "2 triangles + 3 rectangles.",
          },
          { q: "How many edges does a triangular prism have?", a: "9", w: ["6", "12", "5"] },
          { q: "The two ends of a triangular prism are:", a: "Triangles", w: ["Squares", "Circles", "Pentagons"] },
        ]),
      ],
    },
  ],
};

const C25: SyllabusChapter = {
  n: 25,
  title: "Measurement",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Measuring height",
      makers: [
        (rng) => {
          const a = rng.int(120, 160);
          const b = rng.int(100, a - 5);
          return mk(
            `Tobi is ${a} cm tall and his sister is ${b} cm tall. How much taller is Tobi?`,
            `${a - b} cm`,
            [`${a + b} cm`, `${a - b + 10} cm`, `${(a - b) / 100} m`],
            [`${a} − ${b} = ${a - b} cm.`],
            (k) => `${a - b + k} cm`,
          );
        },
      ],
    },
    {
      title: "Changing units of height and distance",
      makers: [
        convertUnits(
          [
            ["metres", "centimetres", 100],
            ["kilometres", "metres", 1000],
            ["centimetres", "millimetres", 10],
          ],
          12,
        ),
      ],
    },
    {
      title: "Measuring distances",
      makers: [
        (rng) => {
          const s = rng.pick([100, 200, 500, 1000]);
          const cm = rng.int(2, 15);
          const m = s * cm;
          return mk(
            `On a map 1 cm stands for ${c(s)} m. Two towns are ${cm} cm apart on the map. How far apart are they really?`,
            m >= 1000 ? `${m / 1000} km` : `${m} m`,
            [`${c(cm * 100 === m ? cm * 10 : cm * 100)} m`, `${c(m * 10)} m`, `${c(s + cm)} m`],
            [`${cm} × ${c(s)} m = ${c(m)} m${m >= 1000 ? ` = ${m / 1000} km` : ""}.`],
            (k) => `${c(m + k * s)} m`,
          );
        },
      ],
    },
  ],
};

const C26: SyllabusChapter = {
  n: 26,
  title: "Binary numbers",
  term: 3,
  world: "solar-lab",
  sections: [
    { title: "Numbers in base two", makers: [binaryMaker(["toDen"])] },
    { title: "Changing base ten to base two", makers: [binaryMaker(["toBin"])] },
    { title: "Adding binary numbers", makers: [binaryMaker(["add"])] },
    { title: "Subtracting binary numbers", makers: [binaryMaker(["sub"])] },
  ],
};

const C27: SyllabusChapter = {
  n: 27,
  title: "Data presentation",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "What statistics is",
      makers: [
        facts([
          {
            q: "Statistics is about:",
            a: "Collecting, presenting and using data",
            w: ["Measuring angles", "Drawing shapes", "Telling the time"],
          },
          {
            q: "Which of these is a way of showing data?",
            a: "A bar graph",
            w: ["A protractor", "A ruler", "An abacus"],
          },
        ]),
      ],
    },
    { title: "Tally and pictograms", makers: [tallyMaker, pictogramMaker(5)] },
    { title: "Bar graphs", makers: [barChartMaker] },
    { title: "Pie charts", makers: [pieChartMaker] },
  ],
};

const C28: SyllabusChapter = {
  n: 28,
  title: "Measures of central tendency",
  term: 3,
  world: "clinic",
  sections: [
    { title: "Median", makers: [averages(["median"])] },
    { title: "Mean", makers: [averages(["mean"])] },
    { title: "Probability", makers: [probabilityMaker] },
  ],
};

/**
 * Decimal subtraction set out in columns (T | U . t | h), with the points
 * lined up, empty places filled with 0 and every borrow shown.
 */
export function subtractDecimals(rng: Parameters<Maker>[0]): ReturnType<Maker> {
  // Work in hundredths so the column digits are exact.
  let top = rng.int(1001, 9899);
  const bot = rng.int(101, top - 50);
  if (rng.next() < 0.4) top = Math.round(top / 10) * 10; // e.g. 45.6 − 12.37: fill the gap with 0
  const ans = top - bot;
  const show = (h: number, fill = false) => {
    const t = (h / 100).toFixed(2);
    return fill ? t : String(Number(t));
  };
  const cells = (h: number) => {
    const t = String(h).padStart(4, " ");
    return [t[0].trim(), t[1] === " " ? "0" : t[1], ".", t[2], t[3]];
  };
  // Borrow marks: for each column (h, t, U, T) whether it borrowed from the left.
  const td = String(top).padStart(4, "0").split("").map(Number);
  const bd = String(bot).padStart(4, "0").split("").map(Number);
  const padded = [top, bot].filter((h) => show(h) !== show(h, true)).map((h) => `${show(h)} as ${show(h, true)}`);
  const steps: string[] = [
    `Line up the decimal points${padded.length ? ` and write ${padded.join(" and ")}, so both numbers have two decimal places` : ""}.`,
  ];
  const names = ["tens", "units", "tenths", "hundredths"];
  let lent = 0;
  for (let i = 3; i >= 0; i--) {
    if (i === 0 && td[0] === 0 && bd[0] === 0) break;
    const x = td[i] - lent;
    const need = x < bd[i];
    const r = x + (need ? 10 : 0) - bd[i];
    steps.push(
      `${names[i][0].toUpperCase()}${names[i].slice(1)}: ${td[i]}${lent ? " − 1 (lent)" : ""}${need ? " + 10 (borrowed)" : ""} − ${bd[i]} = ${r}.`,
    );
    lent = need ? 1 : 0;
  }
  steps.push(`${show(top)} − ${show(bot)} = ${show(ans)}. Check: ${show(ans)} + ${show(bot)} = ${show(top)}.`);
  const rows: BoardRow[] = [
    { c: ["", ...cells(top)] },
    { c: ["−", ...cells(bot)] },
    { c: ["", ...cells(ans)], line: true, answer: true },
  ];
  const board: BoardWorking = {
    kind: "table",
    layout: "place",
    headers: ["", "T", "U", ".", "t", "h"],
    rows,
    note: "Keep the points in one column. Start from the hundredths and borrow from the next column when the top digit is smaller.",
  };
  const ctx = rng.int(0, 2);
  const prompt =
    ctx === 0
      ? `Work out: ${show(top)} − ${show(bot)}`
      : ctx === 1
        ? `Ada had ₦${show(top, true)} and spent ₦${show(bot, true)}. How much is left?`
        : `A rope is ${show(top)} m long. ${show(bot)} m is cut off. How much rope is left?`;
  const fmt = (h: number) => (ctx === 1 ? `₦${show(h, true)}` : ctx === 2 ? `${show(h)} m` : show(h));
  return {
    ...mk(
      prompt,
      fmt(ans),
      [fmt(ans + 100), fmt(Math.abs(ans - 10)), fmt(top + bot)].filter((v) => v !== fmt(ans)),
      steps,
      (k) => fmt(ans + k),
      "Line up the decimal points before you subtract.",
    ),
    board,
  };
}

export const P5_SYLLABUS: Syllabus = {
  level: "p5",
  track: "core",
  source: "NERDC Primary 5 Mathematics scheme of work",
  chapters: withExtras([
    C1,
    C2,
    C3,
    C4,
    C5,
    C6,
    C7,
    C8,
    C9,
    C10,
    C11,
    C12,
    C13,
    C14,
    C15,
    C16,
    C17,
    C18,
    C19,
    C20,
    C21,
    C22,
    C23,
    C24,
    C25,
    C26,
    C27,
    C28,
  ], P5_EXTRA),
};
