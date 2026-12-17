// src/lib/class-practice/syllabus/jss2-extra-shapes.ts
// More kinds of question for JSS 2 Chapters 12–22 (inequalities, graphs,
// plane shapes, scale drawing, angles, elevation and depression, bearings,
// Pythagoras, constructions, data and probability), so every section has
// at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, frac, num, options, signed } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const pad3 = (b: number) => String(((b % 360) + 360) % 360).padStart(3, "0") + "°";

// ---------- Chapter 12: Linear inequalities ----------

const ch12: ExtraMakers = {
  "12|Inequality symbols": [
    (rng) => {
      const n = rng.int(10, 60);
      const kind = rng.pick(["at least", "at most", "more than", "less than"] as const);
      const sym = { "at least": "≥", "at most": "≤", "more than": ">", "less than": "<" }[kind];
      const others = ["≥", "≤", ">", "<"].filter((s) => s !== sym);
      return {
        prompt: `A bus can carry ${kind} ${n} passengers. If p is the number of passengers, which statement is correct?`,
        options: [`p ${sym} ${n}`, ...others.map((s) => `p ${s} ${n}`)] as [string, string, string, string],
        steps: [`"${kind}" is written ${sym}.`, `So p ${sym} ${n}.`],
      };
    },
    (rng) => {
      const a = rng.int(-9, 9);
      let b = rng.int(-9, 9);
      if (b === a) b = a + rng.pick([-3, 2, 5]);
      const sym = a < b ? "<" : ">";
      return {
        prompt: `Which symbol makes this true? ${signed(a)} ___ ${signed(b)}`,
        options: options(sym, [sym === "<" ? ">" : "<", "=", "≥"], () => "≤"),
        steps: [`On the number line, ${signed(Math.min(a, b))} is to the left of ${signed(Math.max(a, b))}, so it is smaller.`, `${signed(a)} ${sym} ${signed(b)}.`],
      };
    },
  ],
  "12|Graphs of inequalities on the number line": [
    (rng) => {
      const n = rng.int(-5, 8);
      const sym = rng.pick(["<", ">", "≤", "≥"] as const);
      const circle = sym === "<" || sym === ">" ? "an open (empty) circle" : "a closed (shaded) circle";
      const dir = sym === "<" || sym === "≤" ? "left" : "right";
      return {
        prompt: `How is x ${sym} ${signed(n)} shown on a number line?`,
        options: options(
          `${circle[0].toUpperCase()}${circle.slice(1)} at ${signed(n)}, arrow to the ${dir}`,
          [
            `${circle[0].toUpperCase()}${circle.slice(1)} at ${signed(n)}, arrow to the ${dir === "left" ? "right" : "left"}`,
            `${circle.includes("open") ? "A closed (shaded) circle" : "An open (empty) circle"} at ${signed(n)}, arrow to the ${dir}`,
            `${circle.includes("open") ? "A closed (shaded) circle" : "An open (empty) circle"} at ${signed(n)}, arrow to the ${dir === "left" ? "right" : "left"}`,
          ],
          (k) => `A line from 0 to ${signed(n + k)}`,
        ),
        steps: [sym === "<" || sym === ">" ? `${sym} does not include ${signed(n)}, so the circle is open.` : `${sym} includes ${signed(n)}, so the circle is shaded.`, `x is ${dir === "left" ? "smaller" : "bigger"}, so the arrow points ${dir}.`],
      };
    },
    (rng) => {
      const a = rng.int(-4, 2);
      const b = a + rng.int(3, 6);
      const ints = [];
      for (let i = a; i <= b; i++) if (i > a) ints.push(i);
      return {
        prompt: `A number line shows an open circle at ${signed(a)} and a shaded circle at ${signed(b)}, joined by a line. Which inequality is shown?`,
        options: options(`${signed(a)} < x ≤ ${signed(b)}`, [`${signed(a)} ≤ x < ${signed(b)}`, `${signed(a)} ≤ x ≤ ${signed(b)}`, `${signed(a)} < x < ${signed(b)}`], (k) => `x > ${signed(b + k)}`),
        steps: [`Open circle at ${signed(a)}: ${signed(a)} is NOT included, so ${signed(a)} < x.`, `Shaded circle at ${signed(b)}: ${signed(b)} IS included, so x ≤ ${signed(b)}.`, `Whole numbers in it: ${ints.map(signed).join(", ")}.`],
      };
    },
  ],
  "12|Multiplying or dividing an inequality by a negative number": [
    (rng) => {
      const a = rng.int(2, 6);
      const x = rng.int(1, 6);
      return {
        prompt: `Solve −${a}x > ${a * x}.`,
        options: options(`x < −${x}`, [`x > −${x}`, `x < ${x}`, `x > ${x}`], (k) => `x < −${x + k}`),
        steps: [`Divide both sides by −${a}.`, "Dividing by a negative number reverses the sign: > becomes <.", `x < −${x}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 9);
      const b = a + rng.int(1, 6);
      return {
        prompt: `It is true that ${a} < ${b}. Multiply both sides by −1. Which statement is true?`,
        options: options(`−${a} > −${b}`, [`−${a} < −${b}`, `−${a} = −${b}`, `${a} > ${b}`], () => `−${a} ≤ −${b}`),
        steps: [`−1 × ${a} = −${a} and −1 × ${b} = −${b}.`, `On the number line −${a} is to the right of −${b}, so −${a} > −${b}: the sign turned round.`],
      };
    },
  ],
  "12|Solving linear inequalities": [
    (rng) => {
      const a = rng.int(2, 5);
      const x = rng.int(1, 6);
      const b = rng.int(1, 9);
      const c = a * x + b;
      return {
        prompt: `Solve ${a}x + ${b} ≤ ${c}.`,
        options: options(`x ≤ ${x}`, [`x ≥ ${x}`, `x ≤ ${num((c + b) / a, 2)}`, `x < ${x}`], (k) => `x ≤ ${x + k}`),
        steps: [`Subtract ${b}: ${a}x ≤ ${c - b}.`, `Divide by ${a}: x ≤ ${x}.`],
      };
    },
    (rng) => {
      const x = rng.int(1, 5);
      const a = rng.int(2, 4);
      const b = rng.int(1, 6);
      const left = a + 2;
      const c = a * x - b;
      return {
        prompt: `Solve ${left}x − ${b} > 2x ${c >= 0 ? "+" : "−"} ${Math.abs(c)}, and give the smallest whole number that fits.`,
        options: options(`x > ${x}; smallest is ${x + 1}`, [`x > ${x}; smallest is ${x}`, `x < ${x}; smallest is ${x - 1}`, `x > ${x + 1}; smallest is ${x + 2}`], (k) => `x > ${x}; smallest is ${x + k + 2}`),
        steps: [`Collect x terms: ${left}x − 2x > ${c} + ${b}.`, `${a}x > ${a * x}, so x > ${x}.`, `${x} itself does not fit (it is not greater than ${x}), so the smallest whole number is ${x + 1}.`],
      };
    },
  ],
  "12|Word problems on inequalities": [
    (rng) => {
      const price = rng.pick([150, 200, 250, 300, 350]);
      const money = price * rng.int(5, 15) + rng.int(1, price - 1);
      const most = Math.floor(money / price);
      return {
        prompt: `Ada has ₦${commas(money)}. Exercise books cost ₦${price} each. What is the greatest number she can buy?`,
        options: options(String(most), [String(most + 1), String(most - 1), String(Math.round(money / 100))], (k) => String(most + k + 1)),
        steps: [`${price}n ≤ ${commas(money)}, so n ≤ ${num(money / price, 2)}.`, `n must be a whole number: n = ${most}.`],
      };
    },
    (rng) => {
      const lift = rng.pick([500, 600, 800]);
      const man = rng.pick([70, 75, 80]);
      const most = Math.floor(lift / man);
      return {
        prompt: `A lift can carry at most ${lift} kg. Each person weighs about ${man} kg. Write the inequality for n people and find the most that can ride.`,
        options: options(`${man}n ≤ ${lift}; ${most} people`, [`${man}n ≥ ${lift}; ${most + 1} people`, `${man}n ≤ ${lift}; ${most + 1} people`, `n ≤ ${lift}; ${lift} people`], (k) => `${man}n < ${lift}; ${most - k} people`),
        steps: [`"At most" means ≤: ${man}n ≤ ${lift}.`, `n ≤ ${num(lift / man, 2)}, so at most ${most} people.`],
      };
    },
  ],
};

// ---------- Chapter 13: Graphs ----------

const ch13: ExtraMakers = {
  "13|Cartesian plane and coordinates": [
    (rng) => {
      const x = rng.int(1, 9) * rng.pick([1, -1]);
      const y = rng.int(1, 9) * rng.pick([1, -1]);
      const q = x > 0 ? (y > 0 ? "first" : "fourth") : y > 0 ? "second" : "third";
      return {
        prompt: `In which quadrant is the point (${signed(x)}, ${signed(y)})?`,
        options: options(`The ${q} quadrant`, ["first", "second", "third", "fourth"].filter((w) => w !== q).map((w) => `The ${w} quadrant`), () => "On the x-axis"),
        steps: [`x is ${x > 0 ? "positive (right)" : "negative (left)"}, y is ${y > 0 ? "positive (up)" : "negative (down)"}.`, `That is the ${q} quadrant.`],
      };
    },
    (rng) => {
      const x = rng.int(-6, 6);
      const y = rng.int(1, 8);
      const flip = rng.pick(["x-axis", "y-axis"] as const);
      const ans = flip === "x-axis" ? [x, -y] : [-x, y];
      return {
        prompt: `Point A is (${signed(x)}, ${y}). Where is its mirror image in the ${flip}?`,
        options: options(`(${signed(ans[0])}, ${signed(ans[1])})`, [`(${signed(-ans[0])}, ${signed(-ans[1])})`, `(${y}, ${signed(x)})`, `(${signed(x)}, ${y})`], (k) => `(${signed(ans[0] + k)}, ${signed(ans[1])})`),
        steps: [flip === "x-axis" ? "Reflecting in the x-axis keeps x and changes the sign of y." : "Reflecting in the y-axis keeps y and changes the sign of x.", `(${signed(ans[0])}, ${signed(ans[1])}).`],
      };
    },
  ],
  "13|Tables of values and linear graphs": [
    (rng) => {
      const m = rng.int(2, 4);
      const c = rng.int(-5, 5);
      const x = rng.int(-3, 4);
      const y = m * x + c;
      return {
        prompt: `Complete the table of values for y = ${m}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)}: when x = ${signed(x)}, y = ?`,
        options: options(signed(y), [signed(m * x - c), signed(m + x + c), signed(m * (x + c))], (k) => signed(y + k)),
        steps: [`y = ${m} × ${signed(x)} ${c >= 0 ? "+" : "−"} ${Math.abs(c)}.`, `= ${signed(m * x)} ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = ${signed(y)}.`],
      };
    },
  ],
  "13|Distance-time graphs": [
    (rng) => {
      const d = rng.int(3, 12) * 10;
      const t = rng.pick([1, 2, 4]);
      const rest = rng.pick([30, 45, 60]);
      return {
        prompt: `A distance-time graph rises in a straight line from (0 h, 0 km) to (${t} h, ${d} km), stays flat for ${rest} minutes, then rises again. What was the speed in the first part?`,
        options: options(`${num(d / t)} km/h`, [`${d * t} km/h`, `${num(d / (t + rest / 60), 2)} km/h`, `${d} km/h`], (k) => `${num(d / t) + 5 * k} km/h`),
        steps: [`Speed = gradient = distance ÷ time.`, `${d} ÷ ${t} = ${num(d / t)} km/h.`, `The flat part (${rest} min) is a stop, not part of this speed.`],
      };
    },
  ],
  "13|Conversion graphs": [
    (rng) => {
      const rate = rng.pick([1500, 1600, 1550, 1450]);
      const usd = rng.int(2, 9) * 10;
      return {
        prompt: `A conversion graph is a straight line through (0, 0) and ($10, ₦${commas(rate * 10)}). Use it to change $${usd} into naira.`,
        options: options(`₦${commas(rate * usd)}`, [`₦${commas(rate * 10 + usd)}`, `₦${commas(rate * usd / 10)}`, `₦${commas(rate * (usd + 10))}`], (k) => `₦${commas(rate * usd + 1000 * k)}`),
        steps: [`$10 → ₦${commas(rate * 10)}, so $1 → ₦${commas(rate)}.`, `$${usd} → ${usd} × ${commas(rate)} = ₦${commas(rate * usd)}.`],
      };
    },
    (rng) => {
      const km = rng.int(2, 9) * 8;
      return {
        prompt: `A conversion graph joins (0, 0) to (80 km, 50 miles). About how many miles is ${km} km?`,
        options: options(`${num((km * 5) / 8)} miles`, [`${num((km * 8) / 5)} miles`, `${km - 30} miles`, `${num(km / 2)} miles`], (k) => `${num((km * 5) / 8) + 5 * k} miles`),
        steps: ["80 km = 50 miles, so 8 km = 5 miles.", `${km} km = ${km / 8} × 5 = ${num((km * 5) / 8)} miles.`],
      };
    },
  ],
};

// ---------- Chapter 14: Plane shapes ----------

const ch14: ExtraMakers = {
  "14|Triangles: types and properties": [
    fact([
      { q: "A triangle with all three sides of different lengths is called:", a: "scalene", w: ["isosceles", "equilateral", "right-angled"] },
      { q: "A triangle has angles 50°, 65° and 65°. What type of triangle is it?", a: "isosceles", w: ["equilateral", "scalene", "right-angled"], why: "Two equal angles, so two equal sides: isosceles." },
      { q: "A triangle has one angle bigger than 90°. It is called:", a: "obtuse-angled", w: ["acute-angled", "right-angled", "equilateral"] },
      { q: "Each angle of an equilateral triangle is:", a: "60°", w: ["90°", "45°", "180°"], why: "180° ÷ 3 = 60°." },
    ]),
    (rng) => {
      const base = rng.int(30, 80);
      const apex = 180 - 2 * base;
      return {
        prompt: `An isosceles triangle has two base angles of ${base}° each. Find the third angle.`,
        options: options(`${apex}°`, [`${180 - base}°`, `${base}°`, `${90 - base > 0 ? 90 - base : 360 - 2 * base}°`], (k) => `${apex + 5 * k}°`),
        steps: [`Angles add up to 180°.`, `180° − ${base}° − ${base}° = ${apex}°.`],
      };
    },
  ],
  "14|Quadrilaterals: properties": [
    (rng) => {
      const a = rng.int(55, 125);
      return {
        prompt: `One angle of a parallelogram is ${a}°. Find the angle next to it.`,
        options: options(`${180 - a}°`, [`${a}°`, `${360 - a}°`, `${90 - (a % 90)}°`], (k) => `${180 - a + 10 * k}°`),
        steps: ["Next-door (adjacent) angles of a parallelogram add up to 180°.", `180° − ${a}° = ${180 - a}°.`],
      };
    },
    fact([
      { q: "Which quadrilateral has diagonals that are equal and cut each other at right angles?", a: "square", w: ["rectangle", "rhombus", "trapezium"] },
      { q: "Which quadrilateral has equal diagonals but they do NOT meet at right angles?", a: "rectangle", w: ["square", "rhombus", "kite"] },
      { q: "A kite has how many lines of symmetry?", a: "1", w: ["2", "0", "4"] },
      { q: "How many lines of symmetry does a rectangle (not a square) have?", a: "2", w: ["4", "1", "0"] },
    ]),
  ],
  "14|Similarities, differences and connections between shapes": [
    fact([
      { q: "Every square is a rectangle, but:", a: "not every rectangle is a square", w: ["every rectangle is a square", "no rectangle has right angles", "a square has no parallel sides"] },
      { q: "A rhombus and a kite both have:", a: "diagonals that cross at right angles", w: ["four equal angles", "two pairs of parallel sides each", "equal diagonals"] },
      { q: "Which of these is a parallelogram?", a: "a rhombus", w: ["a kite", "a trapezium", "a triangle"], why: "A rhombus has two pairs of parallel sides." },
      { q: "What do a square and a rhombus have in common?", a: "four equal sides", w: ["four right angles", "equal diagonals", "only one pair of parallel sides"] },
    ]),
    (rng) => {
      const sides = rng.pick([3, 4, 5, 6, 8]);
      const name = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 8: "octagon" }[sides]!;
      const diag = (sides * (sides - 3)) / 2;
      return {
        prompt: `How many diagonals does a ${name} have?`,
        options: options(String(diag), [String(sides), String(sides - 3), String(sides * (sides - 3))], (k) => String(diag + k)),
        steps: [`From each corner you can draw ${sides - 3} diagonal${sides - 3 === 1 ? "" : "s"}.`, `${sides} × ${sides - 3} ÷ 2 = ${diag} (each diagonal was counted twice).`],
      };
    },
  ],
  "14|Patterns with plane shapes": [
    (rng) => {
      const shape = rng.pick([
        { n: "equilateral triangles", a: 60, k: 6 },
        { n: "squares", a: 90, k: 4 },
        { n: "regular hexagons", a: 120, k: 3 },
      ]);
      return {
        prompt: `${shape.n[0].toUpperCase()}${shape.n.slice(1)} tile a floor with no gaps. How many meet at each corner point?`,
        options: options(String(shape.k), [String(shape.k + 1), String(shape.k - 1 || 5), String(shape.a / 10)], (k) => String(shape.k + k + 1)),
        steps: [`Each angle is ${shape.a}°.`, `360° ÷ ${shape.a}° = ${shape.k}.`],
      };
    },
    (rng) => {
      const n = rng.int(4, 12);
      return {
        prompt: `A pattern uses matchsticks: 1 square needs 4 sticks, 2 squares in a row need 7, 3 squares need 10. How many sticks for ${n} squares in a row?`,
        options: options(String(3 * n + 1), [String(4 * n), String(3 * n), String(3 * n + 4)], (k) => String(3 * n + 1 + 2 * k)),
        steps: ["Each new square adds 3 sticks.", `Sticks = 3n + 1 = 3 × ${n} + 1 = ${3 * n + 1}.`],
      };
    },
  ],
};

// ---------- Chapter 15: Scale drawing ----------

const ch15: ExtraMakers = {
  "15|Scales and scale factors": [
    (rng) => {
      const n = rng.pick([50, 100, 200, 500]);
      const cm = rng.int(2, 12);
      const real = (cm * n) / 100;
      return {
        prompt: `A plan has scale 1 : ${n}. A wall is ${cm} cm long on the plan. How long is the real wall?`,
        options: options(`${num(real)} m`, [`${cm * n} m`, `${num(real * 10)} m`, `${num(cm / n, 3)} m`], (k) => `${num(real + k)} m`),
        steps: [`Real length = ${cm} × ${n} = ${cm * n} cm.`, `${cm * n} cm ÷ 100 = ${num(real)} m.`],
      };
    },
    (rng) => {
      const km = rng.pick([1, 2, 5]);
      const n = km * 100000;
      return {
        prompt: `Write the scale "1 cm represents ${km} km" as a ratio 1 : n.`,
        options: options(`1 : ${commas(n)}`, [`1 : ${commas(n / 100)}`, `1 : ${commas(n * 10)}`, `1 : ${km}`], (k) => `1 : ${commas(n * (k + 2))}`),
        steps: [`1 km = 100,000 cm, so ${km} km = ${commas(n)} cm.`, `Scale is 1 : ${commas(n)}.`],
      };
    },
  ],
  "15|Making and reading scale drawings": [
    (rng) => {
      const s = rng.pick([2, 4, 5]);
      const l = rng.int(3, 9) * s;
      const w = rng.int(2, 6) * s;
      return {
        prompt: `A room is ${l} m by ${w} m. Draw it with scale 1 cm to ${s} m. What size is the drawing?`,
        options: options(`${l / s} cm by ${w / s} cm`, [`${l * s} cm by ${w * s} cm`, `${l} cm by ${w} cm`, `${l / s} cm by ${w} cm`], (k) => `${l / s + k} cm by ${w / s} cm`),
        steps: [`${l} ÷ ${s} = ${l / s} cm.`, `${w} ÷ ${s} = ${w / s} cm.`],
      };
    },
    (rng) => {
      const s = rng.pick([2, 5, 10]);
      const a = rng.int(3, 8);
      const b = rng.int(2, 6);
      return {
        prompt: `On a scale drawing (1 cm to ${s} m) a field measures ${a} cm by ${b} cm. Find the real area of the field.`,
        options: options(`${a * b * s * s} m²`, [`${a * b * s} m²`, `${a * b} m²`, `${(a + b) * 2 * s} m²`], (k) => `${a * b * s * s + 10 * k} m²`),
        steps: [`Real sides: ${a * s} m and ${b * s} m.`, `Area = ${a * s} × ${b * s} = ${a * b * s * s} m².`],
      };
    },
  ],
  "15|Maps and real-life applications": [
    (rng) => {
      const n = rng.pick([25000, 50000, 100000, 200000]);
      const cm = rng.int(2, 12);
      const km = (cm * n) / 100000;
      return {
        prompt: `On a map of scale 1 : ${commas(n)}, two villages are ${cm} cm apart. How far apart are they really?`,
        options: options(`${num(km)} km`, [`${num(km * 10)} km`, `${num(km / 10)} km`, `${commas(cm * n)} km`], (k) => `${num(km + k)} km`),
        steps: [`${cm} × ${commas(n)} = ${commas(cm * n)} cm.`, `÷ 100,000 cm per km = ${num(km)} km.`],
      };
    },
    (rng) => {
      const n = rng.pick([50000, 100000, 250000]);
      const km = rng.int(2, 10) * (n / 50000);
      const cm = (km * 100000) / n;
      return {
        prompt: `Two towns are ${km} km apart. How far apart will they be on a map of scale 1 : ${commas(n)}?`,
        options: options(`${num(cm)} cm`, [`${num(cm * 10)} cm`, `${num(cm / 10)} cm`, `${km} cm`], (k) => `${num(cm + k)} cm`),
        steps: [`${km} km = ${commas(km * 100000)} cm.`, `${commas(km * 100000)} ÷ ${commas(n)} = ${num(cm)} cm.`],
      };
    },
  ],
};

// ---------- Chapter 16: Angles in a polygon ----------

const ch16: ExtraMakers = {
  "16|Angles on a line, at a point and vertically opposite": [
    (rng) => {
      const a = rng.int(60, 130);
      const b = rng.int(40, 300 - a - 20);
      const c = 360 - a - b;
      return {
        prompt: `Three angles meet at a point. Two of them are ${a}° and ${b}°. Find the third.`,
        options: options(`${c}°`, [`${180 - ((a + b) % 180)}°`, `${360 - a}°`, `${c + 20}°`], (k) => `${c - 5 * k}°`),
        steps: ["Angles at a point add up to 360°.", `360° − ${a}° − ${b}° = ${c}°.`],
      };
    },
  ],
  "16|Angle sum of a triangle": [
    (rng) => {
      const total = rng.pick([4, 5, 6, 9, 10, 12]);
      const A = rng.int(1, total - 2);
      const B = total - 1 - A;
      const xx = 180 / total;
      const t = (k: number) => (k === 1 ? "x" : `${k}x`);
      return {
        prompt: `The angles of a triangle are ${t(A)}, x and ${t(B)}. Find x.`,
        options: options(`${num(xx, 2)}°`, [`${num(180 / (A + B), 2)}°`, `${num(90 / total, 2)}°`, `${num(360 / total, 2)}°`], (k) => `${num(xx + k, 2)}°`),
        steps: [`${t(A)} + x + ${t(B)} = 180°.`, `${total}x = 180°, so x = ${num(xx, 2)}°.`],
      };
    },
  ],
  "16|Angle sum of a quadrilateral": [
    (rng) => {
      const a = rng.int(60, 120);
      const b = rng.int(60, 120);
      const c = rng.int(60, 110);
      const d = 360 - a - b - c;
      return {
        prompt: `Three angles of a quadrilateral are ${a}°, ${b}° and ${c}°. Find the fourth angle.`,
        options: options(`${d}°`, [`${180 - ((a + b + c) % 180)}°`, `${d + 10}°`, `${540 - a - b - c}°`], (k) => `${d - 5 * k}°`),
        steps: ["The angles of a quadrilateral add up to 360°.", `360° − ${a}° − ${b}° − ${c}° = ${d}°.`],
      };
    },
    (rng) => {
      const x = rng.pick([20, 24, 30, 36, 40]);
      const parts = 360 / x;
      const k1 = rng.int(1, Math.max(1, Math.floor(parts / 4)));
      const rest = parts - k1;
      const k2 = Math.floor(rest / 3);
      const k3 = Math.floor((rest - k2) / 2);
      const k4 = rest - k2 - k3;
      const t = (k: number) => (k === 1 ? "x" : `${k}x`);
      return {
        prompt: `The angles of a quadrilateral are ${t(k1)}, ${t(k2)}, ${t(k3)} and ${t(k4)}. Find x.`,
        options: options(`${x}°`, [`${num(180 / parts, 2)}°`, `${x * 2}°`, `${num(360 / (parts + 1), 2)}°`], (k) => `${x + 2 * k}°`),
        steps: [`${t(k1)} + ${t(k2)} + ${t(k3)} + ${t(k4)} = 360°.`, `${parts}x = 360°, so x = ${x}°.`],
      };
    },
  ],
  "16|Interior and exterior angles of polygons": [
    (rng) => {
      const ext = rng.pick([20, 24, 30, 36, 40, 45, 60, 72]);
      const n = 360 / ext;
      return {
        prompt: `Each exterior angle of a regular polygon is ${ext}°. How many sides has it?`,
        options: options(String(n), [String(180 / ext), String(n + 2), String((180 - ext) / 10)], (k) => String(n + k)),
        steps: ["Exterior angles of any polygon add up to 360°.", `360° ÷ ${ext}° = ${n} sides.`],
      };
    },
  ],
};

// ---------- Chapter 17: Angles of elevation and depression ----------

const ch17: ExtraMakers = {
  "17|Horizontal and vertical planes": [
    fact([
      { q: "Which of these is a vertical surface?", a: "the wall of a classroom", w: ["the floor of a classroom", "the top of a table", "the surface of a pond"] },
      { q: "A spirit level is used to check that a surface is:", a: "horizontal", w: ["vertical", "curved", "sloping at 45°"] },
      { q: "A flag pole standing straight up is:", a: "vertical", w: ["horizontal", "inclined", "parallel to the ground"] },
      { q: "A ladder leaning against a wall is:", a: "neither horizontal nor vertical (inclined)", w: ["horizontal", "vertical", "parallel to the wall"] },
    ]),
    fact([
      { q: "The ceiling of a room and the floor are:", a: "parallel horizontal planes", w: ["perpendicular planes", "vertical planes", "inclined planes"] },
      { q: "The corner line where two walls meet is:", a: "vertical", w: ["horizontal", "curved", "sloping"] },
      { q: "The line where a wall meets the floor is:", a: "horizontal", w: ["vertical", "inclined", "curved"] },
    ]),
  ],
  "17|Angles of elevation and depression": [
    (rng) => {
      const h = rng.int(5, 40);
      return {
        prompt: `A boy stands ${h} m from the foot of a pole and sees the top at an angle of elevation of 45°. How tall is the pole (ignore the boy's height)?`,
        options: options(`${h} m`, [`${h * 2} m`, `${num(h / 2)} m`, `${h + 45} m`], (k) => `${h + k} m`),
        steps: ["At 45° the triangle is isosceles: height = distance from the pole.", `Height = ${h} m.`],
      };
    },
    fact([
      { q: "When you look straight ahead along the horizontal, the angle of elevation is:", a: "0°", w: ["90°", "45°", "180°"] },
      { q: "When you look straight up, the angle of elevation is:", a: "90°", w: ["0°", "180°", "45°"] },
      { q: "As you walk towards a tall building, the angle of elevation of its top:", a: "increases", w: ["decreases", "stays the same", "becomes 0°"] },
      { q: "A pilot looking down at an airport sees it at an angle of:", a: "depression", w: ["elevation", "reflex", "incidence"] },
    ]),
  ],
  "17|Relationship between elevation and depression": [
    (rng) => {
      const a = rng.int(15, 70);
      return {
        prompt: `From a boat, the angle of elevation of the top of a cliff is ${a}°. What is the angle of depression of the boat from the top of the cliff?`,
        options: options(`${a}°`, [`${90 - a}°`, `${180 - a}°`, `${2 * a}°`], (k) => `${a + 5 * k}°`),
        steps: ["The two horizontal lines are parallel.", `Angle of depression = angle of elevation (alternate angles) = ${a}°.`],
      };
    },
    (rng) => {
      const a = rng.int(20, 70);
      return {
        prompt: `From a window, the angle of depression of a car is ${a}°. What angle does the line of sight make with the vertical wall?`,
        options: options(`${90 - a}°`, [`${a}°`, `${180 - a}°`, `${90 + a}°`], (k) => `${90 - a + 5 * k}°`),
        steps: ["The horizontal and the wall meet at 90°.", `90° − ${a}° = ${90 - a}°.`],
      };
    },
  ],
  "17|Heights and distances by scale drawing": [
    (rng) => {
      const s = rng.pick([5, 10]);
      const d = rng.int(4, 10) * s;
      const hcm = rng.int(3, 9);
      const eye = rng.pick([1.5, 1.6, 1.7]);
      return {
        prompt: `In a scale drawing (1 cm to ${s} m) a girl ${d} m from a tower draws the height above her eye as ${hcm} cm. Her eye is ${eye} m above the ground. How tall is the tower?`,
        options: options(`${num(hcm * s + eye)} m`, [`${hcm * s} m`, `${num(hcm + eye)} m`, `${num(hcm * s - eye)} m`], (k) => `${num(hcm * s + eye + k)} m`),
        steps: [`${hcm} cm × ${s} = ${hcm * s} m above her eye.`, `Add her eye height: ${hcm * s} + ${eye} = ${num(hcm * s + eye)} m.`],
      };
    },
  ],
};

// ---------- Chapter 18: Bearings and distances ----------

const ch18: ExtraMakers = {
  "18|Cardinal points": [
    (rng) => {
      const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
      const i = rng.int(0, 7);
      const turns = rng.pick([1, 2, 3, -1, -2]);
      const to = dirs[(((i + turns) % 8) + 8) % 8];
      const deg = Math.abs(turns) * 45;
      return {
        prompt: `A girl faces ${dirs[i]} and turns ${deg}° ${turns > 0 ? "clockwise" : "anticlockwise"}. Which way does she now face?`,
        options: options(to, [dirs[(((i - turns) % 8) + 8) % 8], dirs[(i + 4) % 8], dirs[(i + turns * 2 + 8) % 8]], (k) => dirs[(i + k + 8) % 8]),
        steps: ["Each step on the 8-point compass is 45°.", `${deg}° = ${Math.abs(turns)} step${Math.abs(turns) === 1 ? "" : "s"} ${turns > 0 ? "clockwise" : "anticlockwise"} from ${dirs[i]}: ${to}.`],
      };
    },
    fact([
      { q: "The angle between North and East is:", a: "90°", w: ["45°", "180°", "360°"] },
      { q: "The direction exactly opposite South-West is:", a: "North-East", w: ["North-West", "South-East", "East"] },
      { q: "The angle between North and South-East, turning clockwise, is:", a: "135°", w: ["45°", "225°", "90°"] },
    ]),
  ],
  "18|Bearings (three-figure bearings)": [
    (rng) => {
      const b = rng.int(10, 350);
      const back = (b + 180) % 360;
      return {
        prompt: `The bearing of Q from P is ${pad3(b)}. What is the bearing of P from Q?`,
        options: options(pad3(back), [pad3(360 - b), pad3(b), pad3(Math.abs(180 - b))], (k) => pad3(back + 10 * k)),
        steps: [b < 180 ? `${b}° is less than 180°, so add 180°.` : `${b}° is 180° or more, so subtract 180°.`, `Back bearing = ${pad3(back)}.`],
      };
    },
  ],
  "18|Bearings and distances by scale drawing": [
    (rng) => {
      const s = rng.pick([2, 5, 10]);
      const a = rng.int(3, 8);
      const b = rng.int(3, 8);
      const hyp = Math.sqrt(a * a + b * b);
      return {
        prompt: `A man walks ${a * s} km due North, then ${b * s} km due East. Using a scale of 1 cm to ${s} km, the line from start to finish measures about ${num(hyp, 1)} cm. How far is he from the start?`,
        options: options(`${num(hyp * s, 1)} km`, [`${(a + b) * s} km`, `${num(hyp, 1)} km`, `${num(hyp * s * 2, 1)} km`], (k) => `${num(hyp * s + k, 1)} km`),
        steps: [`${num(hyp, 1)} cm × ${s} km = ${num(hyp * s, 1)} km.`],
      };
    },
    fact([
      { q: "When drawing bearings to scale, the North line is drawn:", a: "at every point you measure from", w: ["only at the starting point", "only at the end", "along the bottom of the page"] },
      { q: "To draw a bearing of 070° at P, you place the protractor's zero line on:", a: "the North line at P and measure 70° clockwise", w: ["the East line and measure 70° anticlockwise", "the North line and measure 70° anticlockwise", "the South line and measure 70° clockwise"] },
    ]),
  ],
  "18|Surveying": [
    (rng) => {
      const offs = [rng.int(5, 15), rng.int(10, 25), rng.int(5, 15)];
      const gaps = [rng.int(10, 30), rng.int(10, 30)];
      const area = ((offs[0] + offs[1]) / 2) * gaps[0] + ((offs[1] + offs[2]) / 2) * gaps[1];
      return {
        prompt: `In a field book, offsets of ${offs[0]} m, ${offs[1]} m and ${offs[2]} m are taken at chainages 0 m, ${gaps[0]} m and ${gaps[0] + gaps[1]} m. Find the area between the chain line and the boundary (use trapezia).`,
        options: options(`${num(area)} m²`, [`${num(area * 2)} m²`, `${(offs[0] + offs[1] + offs[2]) * (gaps[0] + gaps[1])} m²`, `${num(area - gaps[0])} m²`], (k) => `${num(area + 10 * k)} m²`),
        steps: [`First trapezium: ½(${offs[0]} + ${offs[1]}) × ${gaps[0]} = ${num(((offs[0] + offs[1]) / 2) * gaps[0])} m².`, `Second: ½(${offs[1]} + ${offs[2]}) × ${gaps[1]} = ${num(((offs[1] + offs[2]) / 2) * gaps[1])} m².`, `Total = ${num(area)} m².`],
      };
    },
    fact([
      { q: "In chain surveying, the short distances measured at right angles from the chain line to the boundary are called:", a: "offsets", w: ["bearings", "chainages", "contours"] },
      { q: "A surveyor's ranging pole is used to:", a: "mark points so a straight line can be seen", w: ["measure angles of depression", "weigh soil", "find North"] },
    ]),
  ],
};

// ---------- Chapter 19: Pythagoras ----------

const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]];

const ch19: ExtraMakers = {
  "19|The right-angled triangle: hypotenuse and other sides": [
    (rng) => {
      const [p, q, r] = rng.pick(TRIPLES);
      const names = rng.pick([["PQ", "QR", "PR", "Q"], ["AB", "BC", "AC", "B"], ["XY", "YZ", "XZ", "Y"]]);
      return {
        prompt: `In triangle ${names[2][0]}${names[3]}${names[2][1]}, the right angle is at ${names[3]}. ${names[0]} = ${p} cm, ${names[1]} = ${q} cm and ${names[2]} = ${r} cm. Which side is the hypotenuse?`,
        options: options(names[2], [names[0], names[1], "none of them"], () => "all of them"),
        steps: [`The hypotenuse is opposite the right angle at ${names[3]}.`, `That is ${names[2]}, which is also the longest (${r} cm).`],
      };
    },
    (rng) => {
      const [p, q, r] = rng.pick(TRIPLES);
      const k = rng.pick([1, 2, 3]);
      const sides = rng.shuffle([p * k, q * k, r * k]);
      const longest = r * k;
      return {
        prompt: `A right-angled triangle has sides ${sides.join(" cm, ")} cm. How long is the hypotenuse?`,
        options: options(`${longest} cm`, sides.filter((s) => s !== longest).map((s) => `${s} cm`).concat([`${sides.reduce((a, b) => a + b, 0)} cm`]), (k) => `${longest + k} cm`),
        steps: ["The hypotenuse is always the longest side.", `${longest} cm.`],
      };
    },
  ],
  "19|The Pythagoras' rule": [
    (rng) => {
      const [p, q, r] = rng.pick(TRIPLES);
      const k = rng.pick([1, 2]);
      return {
        prompt: `A right-angled triangle has hypotenuse ${r * k} cm and one side ${q * k} cm. Find the third side.`,
        options: options(`${p * k} cm`, [`${num(Math.sqrt((r * k) ** 2 + (q * k) ** 2), 1)} cm`, `${(r - q) * k} cm`, `${(r + q) * k} cm`], (j) => `${p * k + j} cm`),
        steps: [`${r * k}² − ${q * k}² = ${(r * k) ** 2} − ${(q * k) ** 2} = ${(p * k) ** 2}.`, `√${(p * k) ** 2} = ${p * k} cm.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 8);
      const b = a + rng.int(1, 4);
      const c2 = a * a + b * b;
      return {
        prompt: `The two shorter sides of a right-angled triangle are ${a} cm and ${b} cm. Find the hypotenuse to 1 decimal place.`,
        options: options(`${num(Math.sqrt(c2), 1)} cm`, [`${a + b} cm`, `${num(Math.sqrt(Math.abs(a * a - b * b)), 1)} cm`, `${c2} cm`], (k) => `${num(Math.sqrt(c2) + k / 10 + 0.3, 1)} cm`),
        steps: [`c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c2}.`, `c = √${c2} ≈ ${num(Math.sqrt(c2), 1)} cm.`],
      };
    },
  ],
  "19|Pythagorean triples": [
    (rng) => {
      const [p, q, r] = rng.pick(TRIPLES);
      const k = rng.int(2, 5);
      return {
        prompt: `${p}, ${q}, ${r} is a Pythagorean triple. Which of these is also a triple?`,
        options: options(`${p * k}, ${q * k}, ${r * k}`, [`${p + k}, ${q + k}, ${r + k}`, `${p * k}, ${q * k}, ${r * k + 1}`, `${p}, ${q * k}, ${r * k}`], (j) => `${p + j}, ${q}, ${r}`),
        steps: [`Multiplying every number of a triple by the same number (${k}) gives another triple.`, `${p * k}² + ${q * k}² = ${(p * k) ** 2 + (q * k) ** 2} = ${r * k}².`],
      };
    },
    (rng) => {
      const good = rng.pick(TRIPLES);
      const bad = [[4, 5, 6], [5, 6, 8], [6, 7, 9], [2, 3, 4], [7, 8, 11], [9, 10, 13]];
      const others = rng.shuffle(bad).slice(0, 3).map((t) => t.join(", "));
      return {
        prompt: "Which set of numbers could be the sides of a right-angled triangle?",
        options: [good.join(", "), ...others] as [string, string, string, string],
        steps: [`${good[0]}² + ${good[1]}² = ${good[0] ** 2 + good[1] ** 2} = ${good[2]}².`, "The others fail a² + b² = c²."],
      };
    },
  ],
  "19|Pythagoras' rule in real life": [
    (rng) => {
      const [p, q, r] = rng.pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]);
      return {
        prompt: `A ladder ${r} m long leans against a wall. Its foot is ${p} m from the wall. How high up the wall does it reach?`,
        options: options(`${q} m`, [`${r - p} m`, `${num(Math.sqrt(r * r + p * p), 1)} m`, `${r + p} m`], (k) => `${q + k} m`),
        steps: [`h² = ${r}² − ${p}² = ${r * r} − ${p * p} = ${q * q}.`, `h = ${q} m.`],
      };
    },
    (rng) => {
      const [p, q, r] = rng.pick([[30, 40, 50], [60, 80, 100], [50, 120, 130], [40, 30, 50]]);
      return {
        prompt: `A rectangular field is ${p} m by ${q} m. How much shorter is it to walk along the diagonal than along two sides?`,
        options: options(`${p + q - r} m`, [`${r} m`, `${p + q} m`, `${r - p} m`], (k) => `${p + q - r + 5 * k} m`),
        steps: [`Diagonal = √(${p}² + ${q}²) = ${r} m.`, `Two sides = ${p + q} m.`, `Saving = ${p + q} − ${r} = ${p + q - r} m.`],
      };
    },
  ],
};

// ---------- Chapter 20: Geometrical constructions ----------

const ch20: ExtraMakers = {
  "20|Constructing triangles (SSS, SAS, ASA)": [
    (rng) => {
      const a = rng.int(3, 9);
      const b = rng.int(3, 9);
      const sum = a + b;
      const c = rng.pick([sum + 1, sum, sum - 1]);
      const ok = c < sum;
      return {
        prompt: `Can a triangle be constructed with sides ${a} cm, ${b} cm and ${c} cm?`,
        options: options(ok ? "Yes" : "No", [ok ? "No" : "Yes", "Only if it is right-angled", "Only if two sides are equal"], () => "Only with a set square"),
        steps: [`The two shorter sides must add up to MORE than the longest.`, `${a} + ${b} = ${sum}, which is ${ok ? "more than" : sum === c ? "equal to" : "less than"} ${c}, so ${ok ? "yes" : "no"}.`],
      };
    },
  ],
  "20|Constructing common triangles": [
    fact([
      { q: "To construct a 60° angle with ruler and compasses, you draw:", a: "an arc, then an equal arc from where it cuts the line", w: ["a perpendicular, then bisect it", "a circle of any radius", "three arcs of different radii"] },
      { q: "To construct a 30° angle you can:", a: "construct 60° and bisect it", w: ["construct 90° and bisect it", "construct 45° and double it", "bisect a 120° angle twice"] },
      { q: "To construct a 45° angle you can:", a: "construct 90° and bisect it", w: ["construct 60° and bisect it", "bisect 120°", "construct 30° and add 10°"] },
    ]),
    (rng) => {
      const b = rng.int(4, 8);
      const h = rng.int(3, 7);
      return {
        prompt: `Triangle ABC has AB = ${b} cm, angle A = 90° and AC = ${h} cm. After constructing it, which side should measure about ${num(Math.sqrt(b * b + h * h), 1)} cm?`,
        options: options("BC", ["AB", "AC", "None of them"], () => "The height"),
        steps: ["BC is opposite the right angle at A: it is the hypotenuse.", `BC = √(${b}² + ${h}²) ≈ ${num(Math.sqrt(b * b + h * h), 1)} cm.`],
      };
    },
  ],
};

// ---------- Chapter 21: Data presentation ----------

const ch21: ExtraMakers = {
  "21|Frequency tables": [
    (rng) => {
      const vals = Array.from({ length: 12 }, () => rng.int(1, 5));
      const v = rng.int(1, 5);
      const f = vals.filter((x) => x === v).length;
      return {
        prompt: `The number of children in 12 families: ${vals.join(", ")}. In a frequency table, what is the frequency of ${v}?`,
        options: options(String(f), [String(f + 1), String(v), String(Math.max(0, f - 1))], (k) => String(f + k + 1)),
        steps: [`Tally every ${v}: there ${f === 1 ? "is" : "are"} ${f}.`],
      };
    },
  ],
  "21|Pictograms": [
    (rng) => {
      const key = rng.pick([2, 4, 5, 10]);
      const full = rng.int(2, 7);
      const half = rng.pick([0, 1]);
      const total = full * key + (half * key) / 2;
      return {
        prompt: `In a pictogram, one picture of a ball stands for ${key} balls. A row shows ${full} whole picture${full === 1 ? "" : "s"}${half ? " and a half picture" : ""}. How many balls is that?`,
        options: options(String(total), [String(full + half), String(full * key), String(total + key)], (k) => String(total + k)),
        steps: [`${full} × ${key} = ${full * key}.`, ...(half ? [`Half a picture = ${key / 2}. Total = ${total}.`] : [])],
      };
    },
    (rng) => {
      const key = rng.pick([5, 10, 20]);
      const n = rng.int(3, 9) * key + (rng.pick([0, 1]) * key) / 2;
      return {
        prompt: `In a pictogram with key "1 picture = ${key} pupils", how many pictures show ${n} pupils?`,
        options: options(num(n / key), [String(n), num(n / key + 1), num(key / 2)], (k) => num(n / key + k + 1)),
        steps: [`${n} ÷ ${key} = ${num(n / key)} pictures.`],
      };
    },
  ],
  "21|Bar charts and line graphs": [
    (rng) => {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
      const vals = days.map(() => rng.int(2, 15) * 2);
      const i = rng.int(1, 4);
      const change = vals[i] - vals[i - 1];
      return {
        prompt: `A line graph of temperature at noon shows ${days.map((d, j) => `${d} ${vals[j]}°C`).join(", ")}. By how much did it change from ${days[i - 1]} to ${days[i]}?`,
        options: options(`${change > 0 ? "rose" : change < 0 ? "fell" : "stayed the same"} ${Math.abs(change)}°C`, [`${change > 0 ? "fell" : "rose"} ${Math.abs(change)}°C`, `${change > 0 ? "rose" : "fell"} ${vals[i]}°C`, `${change > 0 ? "rose" : "fell"} ${Math.abs(change) + 2}°C`], (k) => `rose ${Math.abs(change) + 2 * k + 2}°C`),
        steps: [`${vals[i]} − ${vals[i - 1]} = ${signed(change)}.`],
      };
    },
  ],
};

// ---------- Chapter 22: Probability ----------

const ch22: ExtraMakers = {
  "22|Chance: likely, unlikely, certain and impossible": [
    (rng) => {
      const red = rng.int(1, 9);
      const blue = rng.int(1, 9);
      const pickRed = rng.pick([true, false]);
      const want = pickRed ? red : blue;
      const other = pickRed ? blue : red;
      const word = want > other ? "likely" : want < other ? "unlikely" : "an even chance";
      return {
        prompt: `A bag has ${red} red and ${blue} blue sweets. Picking a ${pickRed ? "red" : "blue"} sweet without looking is:`,
        options: options(word, ["likely", "unlikely", "an even chance", "impossible", "certain"].filter((w) => w !== word), () => "certain"),
        steps: [`${want} out of ${red + blue} are ${pickRed ? "red" : "blue"}.`, want > other ? "More than half, so likely." : want < other ? "Less than half, so unlikely." : "Exactly half: an even chance."],
      };
    },
    fact([
      { q: "Which probability shows an event that is very unlikely?", a: "0.05", w: ["0.95", "0.5", "1"] },
      { q: "Which probability shows an event that is very likely?", a: "0.9", w: ["0.1", "0.5", "0"] },
      { q: "Which of these can NOT be a probability?", a: "1.2", w: ["0", "0.75", "1"], why: "Probabilities are from 0 to 1." },
      { q: "A probability of ½ means the event is:", a: "as likely to happen as not", w: ["certain", "impossible", "very unlikely"] },
    ]),
  ],
  "22|Outcomes and sample space": [
    (rng) => {
      const kind = rng.pick([
        { q: "two coins are tossed", n: 4, why: "HH, HT, TH, TT" },
        { q: "a coin is tossed and a die is thrown", n: 12, why: "2 × 6 = 12" },
        { q: "two dice are thrown", n: 36, why: "6 × 6 = 36" },
        { q: "three coins are tossed", n: 8, why: "2 × 2 × 2 = 8" },
      ]);
      return {
        prompt: `How many outcomes are in the sample space when ${kind.q}?`,
        options: options(String(kind.n), [String(kind.n / 2), String(kind.n + 2), String(kind.n * 2)], (k) => String(kind.n + k)),
        steps: [`${kind.why}.`],
      };
    },
    (rng) => {
      const n = rng.int(5, 12);
      return {
        prompt: `A spinner has ${n} equal parts numbered 1 to ${n}. How many outcomes are even numbers?`,
        options: options(String(Math.floor(n / 2)), [String(Math.ceil(n / 2) + (n % 2 === 0 ? 1 : 0)), String(n), String(Math.floor(n / 2) - 1)], (k) => String(Math.floor(n / 2) + k + 1)),
        steps: [`Even numbers from 1 to ${n}: ${Array.from({ length: Math.floor(n / 2) }, (_, i) => 2 * (i + 1)).join(", ")}.`, `That is ${Math.floor(n / 2)} outcomes.`],
      };
    },
  ],
  "22|Experimental probability": [
    (rng) => {
      const tries = rng.pick([20, 40, 50, 100]);
      const heads = rng.int(Math.round(tries * 0.3), Math.round(tries * 0.7));
      return {
        prompt: `A coin was tossed ${tries} times and showed heads ${heads} times. What is the experimental probability of a head?`,
        options: options(frac(heads, tries), [frac(tries - heads, tries), "1/2", frac(heads, tries + heads)], (k) => frac(heads + k, tries)),
        steps: [`Experimental probability = ${heads}/${tries}.`, `= ${frac(heads, tries)}.`],
      };
    },
  ],
  "22|Probability of an event": [
    (rng) => {
      const r = rng.int(2, 8);
      const g = rng.int(2, 8);
      const y = rng.int(1, 6);
      const t = r + g + y;
      return {
        prompt: `A box has ${r} red, ${g} green and ${y} yellow pens. A pen is picked at random. Find the probability that it is NOT green.`,
        options: options(frac(r + y, t), [frac(g, t), frac(r, t), frac(r + y, g)], (k) => frac(r + y + k, t + k)),
        steps: [`Not green = ${r} + ${y} = ${r + y} pens out of ${t}.`, `P = ${frac(r + y, t)}.`],
      };
    },
  ],
};

export const JSS2_EXTRA_SHAPES: ExtraMakers = { ...ch12, ...ch13, ...ch14, ...ch15, ...ch16, ...ch17, ...ch18, ...ch19, ...ch20, ...ch21, ...ch22 };
