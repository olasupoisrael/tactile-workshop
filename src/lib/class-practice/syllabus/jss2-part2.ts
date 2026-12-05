// src/lib/class-practice/syllabus/jss2-part2.ts
// JSS 2 chapters 12 to 22 (New Concept Mathematics JSS 2, Learn Africa guide order).
import { lin, nonZero, num, signed } from "./helpers";
import { facts, JSS1_DATA, mk, pick } from "./jss1";
import { SS1_CONSTRUCTIONS, SS1_TRIANGLES_POLYGONS } from "./ss1-logic-geometry";
import { SS1_STATISTICS_1, SS1_STATISTICS_2 } from "./ss1-trig-mensuration";
import { SS2_PROBABILITY } from "./ss2-statistics";
import { SS3_COORDINATES } from "./ss3-part2";
import type { SyllabusChapter } from "./types";

const flip = (s: string) => ({ "<": ">", ">": "<", "≤": "≥", "≥": "≤" })[s] ?? s;
const loosen = (s: string) => ({ "<": "≤", ">": "≥", "≤": "<", "≥": ">" })[s] ?? s;

// ---------- Chapter 12 ----------
export const J2C12: SyllabusChapter = {
  n: 12,
  title: "Linear inequalities",
  term: 2,
  world: "exam-hall",
  sections: [
    {
      title: "Inequality symbols",
      makers: [
        (rng) => {
          const n = rng.int(-9, 20);
          const s = rng.pick([
            ["is greater than", ">"],
            ["is less than", "<"],
            ["is at least", "≥"],
            ["is at most", "≤"],
            ["is not more than", "≤"],
            ["is not less than", "≥"],
          ] as const);
          return mk(
            `Write in symbols: "x ${s[0]} ${signed(n)}".`,
            `x ${s[1]} ${signed(n)}`,
            [`x ${flip(s[1])} ${signed(n)}`, `x = ${signed(n)}`, `x ${loosen(s[1])} ${signed(n)}`],
            [`"${s[0]}" means ${s[1]}.`],
            (k) => `x ${s[1]} ${signed(n + k)}`,
            "'At least' means ≥; 'at most' means ≤.",
          );
        },
      ],
    },
    {
      title: "Graphs of inequalities on the number line",
      makers: [
        (rng) => {
          const n = rng.int(-6, 9);
          const s = rng.pick(["<", ">", "≤", "≥"] as const);
          const open = s === "<" || s === ">";
          const dir = s === "<" || s === "≤" ? "left" : "right";
          return mk(
            `On a number line, x ${s} ${signed(n)} is shown by:`,
            `${open ? "an open (empty) circle" : "a shaded (filled) circle"} at ${signed(n)} with an arrow to the ${dir}`,
            [
              `${open ? "a shaded (filled) circle" : "an open (empty) circle"} at ${signed(n)} with an arrow to the ${dir}`,
              `${open ? "an open (empty) circle" : "a shaded (filled) circle"} at ${signed(n)} with an arrow to the ${dir === "left" ? "right" : "left"}`,
              `${open ? "a shaded (filled) circle" : "an open (empty) circle"} at ${signed(n)} with an arrow to the ${dir === "left" ? "right" : "left"}`,
            ],
            [
              "< and > use an open circle (the number itself is not included); ≤ and ≥ use a filled circle.",
              `x ${s} ${signed(n)}: arrow to the ${dir}.`,
            ],
            (k) => `a circle at ${signed(n + k)}`,
          );
        },
      ],
    },
    {
      title: "Multiplying or dividing an inequality by a negative number",
      makers: [
        (rng) => {
          const a = rng.int(2, 7);
          const x = rng.int(-5, 6);
          const s = rng.pick(["<", ">", "≤", "≥"] as const);
          return mk(
            `Solve −${a}x ${s} ${signed(-a * x)}.`,
            `x ${flip(s)} ${signed(x)}`,
            [`x ${s} ${signed(x)}`, `x ${flip(s)} ${signed(-x)}`, `x ${s} ${signed(-x)}`],
            [
              `Divide both sides by −${a}.`,
              `Dividing by a negative number REVERSES the sign: x ${flip(s)} ${signed(x)}.`,
            ],
            (k) => `x ${flip(s)} ${signed(x + k)}`,
            "Multiply or divide by a negative → turn the inequality sign round.",
          );
        },
      ],
    },
    {
      title: "Solving linear inequalities",
      makers: [
        (rng) => {
          const x = rng.int(-4, 9);
          const a = rng.int(2, 6);
          const b = nonZero(rng, -9, 9);
          const s = rng.pick(["<", ">", "≤", "≥"] as const);
          return mk(
            `Solve ${lin(a, b)} ${s} ${signed(a * x + b)}.`,
            `x ${s} ${signed(x)}`,
            [
              `x ${flip(s)} ${signed(x)}`,
              `x ${s} ${signed(x + 1)}`,
              `x ${s} ${num((a * x + 2 * b) / a, 2)}`.replace("-", "−"),
            ],
            [
              `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)}: ${a}x ${s} ${signed(a * x)}.`,
              `Divide by ${a}: x ${s} ${signed(x)}.`,
            ],
            (k) => `x ${s} ${signed(x + k + 1)}`,
          );
        },
      ],
    },
    {
      title: "Word problems on inequalities",
      makers: [
        (rng) => {
          const price = rng.pick([150, 200, 250, 300, 400]);
          const money = price * rng.int(5, 20) + rng.int(1, price - 1);
          const n = Math.floor(money / price);
          return mk(
            `Biscuits cost ₦${price} each. Funmi has ₦${money}. What is the greatest number of biscuits she can buy?`,
            String(n),
            [String(n + 1), String(n - 1), String(Math.round(money / 100))],
            [
              `${price}n ≤ ${money}, so n ≤ ${num(money / price, 2)}.`,
              `n must be a whole number: the greatest is ${n}.`,
            ],
            (k) => String(n + k + 1),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 13 ----------
export const J2C13: SyllabusChapter = {
  n: 13,
  title: "Graphs",
  term: 2,
  world: "motor-park",
  sections: [
    { title: "Cartesian plane and coordinates", makers: pick(SS3_COORDINATES, 0) },
    { title: "Tables of values and linear graphs", makers: pick(SS3_COORDINATES, 1) },
    {
      title: "Distance-time graphs",
      makers: [
        (rng) => {
          const d = rng.int(3, 30) * 10;
          const t = rng.pick([2, 3, 4, 5]);
          return mk(
            `On a distance-time graph, a car's line goes from (0 h, 0 km) to (${t} h, ${d} km). What is its speed?`,
            `${num(d / t, 1)} km/h`,
            [`${d * t} km/h`, `${num(t / d, 3)} km/h`, `${d} km/h`],
            ["Speed = gradient of the distance-time graph = distance ÷ time.", `${d} ÷ ${t} = ${num(d / t, 1)} km/h.`],
            (k) => `${num(d / t + 5 * k, 1)} km/h`,
          );
        },
        facts([
          {
            q: "On a distance-time graph, a horizontal (flat) line means the object is:",
            a: "not moving (at rest)",
            w: ["moving at a constant speed", "speeding up", "moving backwards"],
          },
          {
            q: "On a distance-time graph, a steeper straight line means:",
            a: "a greater speed",
            w: ["a smaller speed", "the object has stopped", "a shorter time"],
          },
        ]),
      ],
    },
    {
      title: "Conversion graphs",
      makers: [
        (rng) => {
          const c = rng.pick([0, 10, 20, 25, 30, 35, 40, 50, 100]);
          return mk(
            `A conversion graph for temperature follows F = 9C/5 + 32. What is ${c}°C in °F?`,
            `${(9 * c) / 5 + 32}°F`,
            [`${(9 * c) / 5}°F`, `${c + 32}°F`, `${num(((c - 32) * 5) / 9, 1)}°F`],
            [`F = 9 × ${c} ÷ 5 + 32 = ${(9 * c) / 5} + 32 = ${(9 * c) / 5 + 32}.`],
            (k) => `${(9 * c) / 5 + 32 + 2 * k}°F`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 14 ----------
export const J2C14: SyllabusChapter = {
  n: 14,
  title: "Plane shapes",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Triangles: types and properties",
      makers: [
        (rng) => {
          const t = rng.pick([
            [60, 60, 60],
            [70, 70, 40],
            [50, 50, 80],
            [90, 45, 45],
            [90, 30, 60],
            [100, 40, 40],
            [30, 70, 80],
            [20, 50, 110],
          ]);
          const right = t.includes(90);
          const eq = t[0] === t[1] && t[1] === t[2];
          const iso = new Set(t).size === 2;
          const kind = eq
            ? "equilateral"
            : right && iso
              ? "right-angled isosceles"
              : right
                ? "right-angled"
                : iso
                  ? "isosceles"
                  : t.some((x) => x > 90)
                    ? "obtuse-angled scalene"
                    : "acute-angled scalene";
          const all = [
            "equilateral",
            "right-angled isosceles",
            "right-angled",
            "isosceles",
            "obtuse-angled scalene",
            "acute-angled scalene",
          ];
          return mk(
            `A triangle has angles ${t.join("°, ")}°. What type of triangle is it?`,
            kind,
            all.filter((x) => x !== kind).slice(0, 3),
            [
              "Equal angles face equal sides. Equilateral: all 60°. Isosceles: two equal angles. Right-angled: one 90°.",
              `So it is ${kind}.`,
            ],
            (k) => all[k % all.length],
          );
        },
      ],
    },
    {
      title: "Quadrilaterals: properties",
      makers: [
        facts([
          {
            q: "Which quadrilateral has exactly one pair of parallel sides?",
            a: "Trapezium",
            w: ["Parallelogram", "Rhombus", "Rectangle"],
          },
          {
            q: "Which quadrilateral has four equal sides but its angles are not right angles?",
            a: "Rhombus",
            w: ["Square", "Rectangle", "Kite"],
          },
          {
            q: "Which quadrilateral has two pairs of equal adjacent sides?",
            a: "Kite",
            w: ["Parallelogram", "Rectangle", "Trapezium"],
          },
          {
            q: "The diagonals of a rhombus:",
            a: "bisect each other at right angles",
            w: ["are always equal", "never meet", "are parallel"],
          },
          { q: "The angles of any quadrilateral add up to:", a: "360°", w: ["180°", "540°", "90°"] },
          { q: "In a parallelogram, opposite angles are:", a: "equal", w: ["supplementary", "always 90°", "unequal"] },
        ]),
      ],
    },
    {
      title: "Similarities, differences and connections between shapes",
      makers: [
        facts([
          {
            q: "A square is a special type of:",
            a: "rectangle (and rhombus)",
            w: ["trapezium only", "kite only", "triangle"],
            why: "A square has all the properties of a rectangle and of a rhombus.",
          },
          {
            q: "What do a rectangle and a parallelogram have in common?",
            a: "Opposite sides are equal and parallel",
            w: ["All angles are 90°", "All sides are equal", "Diagonals are perpendicular"],
          },
          {
            q: "How does a rhombus differ from a square?",
            a: "A rhombus need not have right angles",
            w: ["A rhombus has unequal sides", "A rhombus has no parallel sides", "A rhombus has 5 sides"],
          },
          {
            q: "Which statement is TRUE?",
            a: "Every square is a rectangle",
            w: ["Every rectangle is a square", "Every trapezium is a parallelogram", "Every kite is a rhombus"],
          },
        ]),
      ],
    },
    {
      title: "Patterns with plane shapes",
      makers: [
        (rng) => {
          const sides = rng.pick([3, 4, 5, 6]);
          const name = { 3: "triangles", 4: "squares", 5: "pentagons", 6: "hexagons" }[sides]!;
          const n = rng.int(4, 15);
          const sticks = sides + (sides - 1) * (n - 1);
          return mk(
            `Matchsticks make a row of ${name} joined side by side (each new shape shares one side). 1 shape uses ${sides} sticks, 2 shapes use ${2 * sides - 1}. How many sticks make ${n} shapes?`,
            String(sticks),
            [String(sides * n), String(sticks + 1), String((sides - 1) * n)],
            [`Each extra shape adds ${sides - 1} sticks.`, `${sides} + ${sides - 1} × ${n - 1} = ${sticks}.`],
            (k) => String(sticks + k + 1),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 15 ----------
export const J2C15: SyllabusChapter = {
  n: 15,
  title: "Scale drawing",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Scales and scale factors",
      makers: [
        (rng) => {
          const m = rng.pick([2, 5, 10, 20, 50]);
          return mk(
            `Write the scale "1 cm represents ${m} m" as a ratio.`,
            `1 : ${m * 100}`,
            [`1 : ${m}`, `1 : ${m * 10}`, `1 : ${m * 1000}`],
            [`${m} m = ${m * 100} cm.`, `So the scale is 1 : ${m * 100}.`],
            (k) => `1 : ${m * 100 * (k + 2)}`,
          );
        },
      ],
    },
    {
      title: "Making and reading scale drawings",
      makers: [
        (rng) => {
          const m = rng.pick([2, 4, 5, 10]);
          const real = m * rng.int(3, 15) + (rng.next() < 0.5 ? m / 2 : 0);
          return mk(
            `A scale drawing of a classroom uses 1 cm to ${m} m. The real room is ${num(real)} m long. How long is it on the drawing?`,
            `${num(real / m, 2)} cm`,
            [`${num(real * m)} cm`, `${num(real)} cm`, `${num(real / m + 1, 2)} cm`],
            [`Drawing length = real length ÷ ${m}.`, `${num(real)} ÷ ${m} = ${num(real / m, 2)} cm.`],
            (k) => `${num(real / m + k * 0.5, 2)} cm`,
          );
        },
      ],
    },
    {
      title: "Maps and real-life applications",
      makers: [
        (rng) => {
          const sc = rng.pick([50000, 100000, 200000, 250000, 500000]);
          const cm = rng.int(2, 20) + rng.pick([0, 0.5]);
          const km = (cm * sc) / 100000;
          return mk(
            `On a map of scale 1 : ${sc.toLocaleString("en-GB")}, two towns are ${num(cm)} cm apart. What is the real distance?`,
            `${num(km)} km`,
            [`${num(km * 10)} km`, `${num(km / 10)} km`, `${(cm * sc).toLocaleString("en-GB")} km`],
            [
              `Real distance = ${num(cm)} × ${sc.toLocaleString("en-GB")} cm = ${(cm * sc).toLocaleString("en-GB")} cm.`,
              `÷ 100,000 (cm in a km) = ${num(km)} km.`,
            ],
            (k) => `${num(km + k)} km`,
            "1 km = 100,000 cm: divide by 100,000 to change cm to km.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 16 ----------
export const J2C16: SyllabusChapter = {
  n: 16,
  title: "Angles in a polygon",
  term: 3,
  world: "workshop",
  sections: [
    { title: "Angles on a line, at a point and vertically opposite", makers: pick(SS1_TRIANGLES_POLYGONS, 0) },
    { title: "Angle sum of a triangle", makers: pick(SS1_TRIANGLES_POLYGONS, 1) },
    {
      title: "Angle sum of a quadrilateral",
      makers: [
        (rng) => {
          const a = rng.int(60, 120);
          const b = rng.int(60, 120);
          const c = rng.int(50, 110);
          const d = 360 - a - b - c;
          if (d <= 20 || d >= 180)
            return mk(
              `Three angles of a quadrilateral are 90°, 85° and 105°. Find the fourth angle.`,
              "80°",
              ["100°", "70°", "260°"],
              ["The angles of a quadrilateral add up to 360°.", "360 − 90 − 85 − 105 = 80°."],
              (k) => `${80 + 5 * k}°`,
            );
          return mk(
            `Three angles of a quadrilateral are ${a}°, ${b}° and ${c}°. Find the fourth angle.`,
            `${d}°`,
            [`${d + 20}°`, `${d + 10}°`, `${360 - d}°`],
            ["The angles of a quadrilateral add up to 360°.", `360 − ${a} − ${b} − ${c} = ${d}°.`],
            (k) => `${d + 5 * k + 5}°`,
          );
        },
      ],
    },
    { title: "Interior and exterior angles of polygons", makers: pick(SS1_TRIANGLES_POLYGONS, 4) },
  ],
};

// ---------- Chapter 17 ----------
export const J2C17: SyllabusChapter = {
  n: 17,
  title: "Angles of elevation and depression",
  term: 3,
  world: "solar-lab",
  sections: [
    {
      title: "Horizontal and vertical planes",
      makers: [
        facts([
          {
            q: "The surface of still water in a bowl lies in a:",
            a: "horizontal plane",
            w: ["vertical plane", "slanting plane", "curved plane"],
          },
          {
            q: "A plumb line (a weight hanging on a string) shows the:",
            a: "vertical direction",
            w: ["horizontal direction", "north direction", "angle of elevation"],
          },
          { q: "The angle between a vertical line and a horizontal line is:", a: "90°", w: ["180°", "45°", "0°"] },
        ]),
      ],
    },
    {
      title: "Angles of elevation and depression",
      makers: [
        facts([
          {
            q: "A girl looks UP from the ground at the top of a tree. The angle between her line of sight and the horizontal is the angle of:",
            a: "elevation",
            w: ["depression", "bearing", "reflection"],
          },
          {
            q: "A man on a cliff looks DOWN at a boat. The angle between his line of sight and the horizontal is the angle of:",
            a: "depression",
            w: ["elevation", "inclination of the cliff", "bearing"],
          },
          {
            q: "Angles of elevation and depression are always measured from the:",
            a: "horizontal",
            w: ["vertical", "north line", "ground slope"],
          },
        ]),
      ],
    },
    {
      title: "Relationship between elevation and depression",
      makers: [
        (rng) => {
          const e = rng.int(15, 75);
          return mk(
            `From a boat, the angle of elevation of the top of a lighthouse is ${e}°. What is the angle of depression of the boat from the top of the lighthouse?`,
            `${e}°`,
            [`${90 - e}°`, `${180 - e}°`, `${e + 10}°`],
            [
              "The two horizontal lines are parallel.",
              `The angle of depression and the angle of elevation are alternate angles, so they are equal: ${e}°.`,
            ],
            (k) => `${e + 5 * k + 5}°`,
            "Angle of elevation from A to B = angle of depression from B to A.",
          );
        },
      ],
    },
    {
      title: "Heights and distances by scale drawing",
      makers: [
        (rng) => {
          const sc = rng.pick([2, 5, 10]);
          const cm = rng.int(20, 90) / 10;
          return mk(
            `In a scale drawing (1 cm to ${sc} m) of a tree and its angle of elevation, the tree's height measures ${num(cm)} cm. How tall is the real tree?`,
            `${num(cm * sc)} m`,
            [`${num(cm / sc, 2)} m`, `${num(cm)} m`, `${num(cm * sc * 10)} m`],
            [`Real height = ${num(cm)} × ${sc} = ${num(cm * sc)} m.`],
            (k) => `${num(cm * sc + k)} m`,
          );
        },
        (rng) => {
          const d = rng.int(10, 40);
          return mk(
            `A pupil stands ${d} m from a flagpole on level ground. The angle of elevation of the top is 45°. How tall is the flagpole above the pupil's eye level?`,
            `${d} m`,
            [`${d * 2} m`, `${d / 2} m`, `${num(d * 1.4, 1)} m`],
            [
              "With 45°, the right-angled triangle is isosceles (the other angle is also 45°).",
              `So the height equals the distance: ${d} m.`,
            ],
            (k) => `${d + k} m`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 18 ----------
const POINTS: [string, number][] = [
  ["north", 0],
  ["north-east", 45],
  ["east", 90],
  ["south-east", 135],
  ["south", 180],
  ["south-west", 225],
  ["west", 270],
  ["north-west", 315],
];
const brg = (b: number) => `${String(((b % 360) + 360) % 360).padStart(3, "0")}°`;
export const J2C18: SyllabusChapter = {
  n: 18,
  title: "Bearings and distances",
  term: 3,
  world: "motor-park",
  sections: [
    {
      title: "Cardinal points",
      makers: [
        (rng) => {
          const [name, b] = rng.pick(POINTS);
          const turn = rng.pick([90, 180, 45, 135]);
          const cw = rng.next() < 0.5;
          const end = POINTS.find((p) => p[1] === (((b + (cw ? turn : -turn)) % 360) + 360) % 360)![0];
          return mk(
            `Ola faces ${name} and turns ${turn}° ${cw ? "clockwise" : "anticlockwise"}. Which direction does she now face?`,
            end,
            POINTS.map((p) => p[0])
              .filter((p) => p !== end && p !== name)
              .slice(0, 3),
            [
              `${name.charAt(0).toUpperCase()}${name.slice(1)} is ${b}° from north. ${cw ? "Add" : "Subtract"} ${turn}°: ${brg(b + (cw ? turn : -turn))}.`,
              `That is ${end}.`,
            ],
            (k) => POINTS[k % 8][0],
          );
        },
      ],
    },
    {
      title: "Bearings (three-figure bearings)",
      makers: [
        (rng) => {
          const [name, b] = rng.pick(POINTS.slice(1));
          return mk(
            `What is the three-figure bearing of ${name}?`,
            brg(b),
            [String(b) + "°", brg(360 - b), brg(b + 90)],
            [
              "Bearings are measured clockwise from north and written with three figures.",
              `${name.charAt(0).toUpperCase()}${name.slice(1)} = ${brg(b)}.`,
            ],
            (k) => brg(b + 10 * k),
          );
        },
        (rng) => {
          const b = rng.int(10, 350);
          const back = (b + 180) % 360;
          return mk(
            `The bearing of B from A is ${brg(b)}. Find the bearing of A from B.`,
            brg(back),
            [brg(b), brg(360 - b), brg(180 - b)],
            ["The back bearing differs by 180°.", `${brg(b)} ${b < 180 ? "+" : "−"} 180° = ${brg(back)}.`],
            (k) => brg(back + 10 * k),
            "Back bearing: add 180° if the bearing is under 180°, otherwise subtract 180°.",
          );
        },
      ],
    },
    {
      title: "Bearings and distances by scale drawing",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick([
            [6, 8, 10],
            [9, 12, 15],
            [5, 12, 13],
            [8, 15, 17],
          ]);
          return mk(
            `A hunter walks ${a} km due north, then ${b} km due east. How far is he from his starting point? (A scale drawing gives the same answer.)`,
            `${c} km`,
            [`${a + b} km`, `${Math.abs(b - a)} km`, `${c + 1} km`],
            ["North and east are at right angles.", `Distance = √(${a}² + ${b}²) = √${a * a + b * b} = ${c} km.`],
            (k) => `${c + k + 1} km`,
          );
        },
      ],
    },
    {
      title: "Surveying",
      makers: [
        (rng) => {
          const sc = rng.pick([100, 200, 500, 1000]);
          const cm = rng.int(3, 15);
          return mk(
            `A surveyor's plan of a plot uses 1 : ${sc}. One boundary measures ${cm} cm on the plan. How long is the real boundary?`,
            `${num((cm * sc) / 100)} m`,
            [`${cm * sc} m`, `${num((cm * sc) / 1000)} m`, `${num((cm * sc) / 10)} m`],
            [`Real length = ${cm} × ${sc} = ${cm * sc} cm.`, `÷ 100 = ${num((cm * sc) / 100)} m.`],
            (k) => `${num((cm * sc) / 100 + k)} m`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 19 ----------
export const J2C19: SyllabusChapter = {
  n: 19,
  title: "The Pythagoras' rule",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "The right-angled triangle: hypotenuse and other sides",
      makers: [
        facts([
          {
            q: "In a right-angled triangle, the hypotenuse is:",
            a: "the side opposite the right angle",
            w: ["the shortest side", "the side next to the right angle", "the base"],
            why: "The hypotenuse is opposite the 90° angle and is always the longest side.",
          },
          {
            q: "Which side of a right-angled triangle is always the longest?",
            a: "the hypotenuse",
            w: ["the base", "the height", "they are all equal"],
          },
        ]),
      ],
    },
    { title: "The Pythagoras' rule", makers: pick(SS1_TRIANGLES_POLYGONS, 2) },
    {
      title: "Pythagorean triples",
      makers: [
        (rng) => {
          const k = rng.int(1, 5);
          const t = rng
            .pick([
              [3, 4, 5],
              [5, 12, 13],
              [8, 15, 17],
              [7, 24, 25],
            ])
            .map((v) => v * k);
          const fake = [t[0], t[1], t[2] + 1];
          return mk(
            `Which of these sets is a Pythagorean triple?`,
            `${t[0]}, ${t[1]}, ${t[2]}`,
            [`${fake.join(", ")}`, `${t[0] + 1}, ${t[1]}, ${t[2]}`, `${t[0]}, ${t[1] + 2}, ${t[2] + 2}`],
            [`${t[0]}² + ${t[1]}² = ${t[0] ** 2} + ${t[1] ** 2} = ${t[0] ** 2 + t[1] ** 2} = ${t[2]}².`],
            (j) => `${t[0] + j}, ${t[1]}, ${t[2] + j}`,
          );
        },
      ],
    },
    {
      title: "Pythagoras' rule in real life",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick([
            [6, 8, 10],
            [5, 12, 13],
            [9, 12, 15],
            [7, 24, 25],
          ]);
          return mk(
            `A ladder ${c} m long leans against a wall. Its foot is ${a} m from the wall. How high up the wall does it reach?`,
            `${b} m`,
            [`${c - a} m`, `${num(Math.sqrt(c * c + a * a), 1)} m`, `${b + 1} m`],
            ["The ladder is the hypotenuse.", `Height = √(${c}² − ${a}²) = √${c * c - a * a} = ${b} m.`],
            (k) => `${b + k + 1} m`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 20 ----------
export const J2C20: SyllabusChapter = {
  n: 20,
  title: "Geometrical constructions",
  term: 3,
  world: "workshop",
  sections: [
    { title: "Bisecting and copying angles", makers: pick(SS1_CONSTRUCTIONS, 4) },
    { title: "Constructing triangles (SSS, SAS, ASA)", makers: pick(SS1_CONSTRUCTIONS, 5) },
    {
      title: "Constructing common triangles",
      makers: [
        facts([
          {
            q: "To construct an equilateral triangle of side 6 cm, after drawing AB = 6 cm you:",
            a: "draw arcs of radius 6 cm from A and from B",
            w: ["draw a 90° angle at A", "bisect AB", "draw arcs of radius 3 cm from A and B"],
          },
          {
            q: "To construct a right-angled triangle, you first construct:",
            a: "a 90° angle (a perpendicular)",
            w: ["a 60° angle", "a 45° angle", "two parallel lines"],
          },
          {
            q: "To construct an isosceles triangle with base 5 cm and equal sides 7 cm, you draw arcs from both ends of the base with radius:",
            a: "7 cm",
            w: ["5 cm", "2.5 cm", "12 cm"],
          },
        ]),
      ],
    },
  ],
};

// ---------- Chapter 21 ----------
export const J2C21: SyllabusChapter = {
  n: 21,
  title: "Data presentation",
  term: 3,
  world: "clinic",
  sections: [
    { title: "Frequency tables", makers: pick(SS1_STATISTICS_1, 1) },
    { title: "Pictograms", makers: pick(JSS1_DATA, 2) },
    { title: "Bar charts and line graphs", makers: pick(SS1_STATISTICS_1, 2) },
    { title: "Pie charts", makers: pick(SS1_STATISTICS_2, 0, 1) },
  ],
};

// ---------- Chapter 22 ----------
export const J2C22: SyllabusChapter = {
  n: 22,
  title: "Probability",
  term: 3,
  world: "exam-hall",
  sections: [
    {
      title: "Chance: likely, unlikely, certain and impossible",
      makers: [
        facts([
          {
            q: "The chance that the sun rises tomorrow is best described as:",
            a: "certain",
            w: ["impossible", "unlikely", "an even chance"],
          },
          {
            q: "Getting a 7 when you throw an ordinary die is:",
            a: "impossible",
            w: ["certain", "likely", "an even chance"],
          },
          {
            q: "Getting a head when you toss a fair coin is:",
            a: "an even chance",
            w: ["certain", "impossible", "very unlikely"],
          },
          { q: "The probability of an impossible event is:", a: "0", w: ["1", "½", "−1"] },
          { q: "The probability of a certain event is:", a: "1", w: ["0", "100", "½"] },
        ]),
      ],
    },
    {
      title: "Outcomes and sample space",
      makers: [
        (rng) => {
          const e = rng.pick([
            ["tossing two coins", 4],
            ["throwing one die", 6],
            ["tossing a coin and throwing a die", 12],
            ["throwing two dice", 36],
            ["tossing three coins", 8],
          ] as const);
          return mk(
            `How many outcomes are in the sample space for ${e[0]}?`,
            String(e[1]),
            [String(e[1] / 2), String(e[1] + 2), String(e[1] * 2)],
            ["Multiply the number of outcomes of each part.", `There are ${e[1]} equally likely outcomes.`],
            (k) => String(e[1] + k + 3),
          );
        },
      ],
    },
    { title: "Experimental probability", makers: pick(SS2_PROBABILITY, 0) },
    { title: "Probability of an event", makers: pick(SS2_PROBABILITY, 1) },
  ],
};
