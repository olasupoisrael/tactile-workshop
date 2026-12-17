// src/lib/class-practice/syllabus/jss1-extra-shapes.ts
// More kinds of question for JSS 1 Chapters 11–23 (algebra, equations, plane
// shapes, perimeter, area, solids, volume, constructions, angles, statistics),
// so every section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, lin, nonZero, num, options, signed, term } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const PI = 22 / 7;

// ---------- Chapter 11: Algebraic symbols ----------

const ch11: ExtraMakers = {
  "11|Open and closed sentences": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const truth = rng.next() < 0.5;
      const c = truth ? a + b : a + b + rng.int(1, 3);
      return {
        prompt: `"${a} + ${b} = ${c}" is a closed sentence. Is it true or false?`,
        options: truth ? ["True", "False", "It is an open sentence", "It cannot be decided"] : ["False", "True", "It is an open sentence", "It cannot be decided"],
        steps: ["A closed sentence has no unknown, so it is either true or false.", `${a} + ${b} = ${a + b}, so it is ${truth ? "true" : "false"}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 9);
      const x = rng.int(2, 12);
      return {
        prompt: `Which value of the box makes the open sentence □ × ${a} = ${a * x} true?`,
        options: options(String(x), [String(a * x - a), String(x + a), String(a)], (k) => String(x + k)),
        steps: [`□ = ${a * x} ÷ ${a} = ${x}.`, "Putting a number in the box turns the open sentence into a closed (true) one."],
      };
    },
  ],
  "11|Use of letters to represent numbers": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const x = rng.int(2, 9);
      return {
        prompt: `If x = ${x}, find the value of ${a}x + ${b}.`,
        options: options(String(a * x + b), [String(a + x + b), `${a}${x + b}`, String(a * (x + b))], (k) => String(a * x + b + k)),
        steps: [`${a}x means ${a} × x.`, `${a} × ${x} + ${b} = ${a * x + b}.`],
        tip: "3x means 3 × x, not 3 followed by x.",
      };
    },
    (rng) => {
      const n = rng.int(3, 9);
      return {
        prompt: `A boy is n years old. His sister is ${n} years older. Which expression gives the sister's age in 2 years' time?`,
        options: [`n + ${n + 2}`, `n + ${n}`, `${n}n + 2`, `n − ${n} + 2`],
        steps: [`Sister now: n + ${n}.`, `In 2 years: n + ${n} + 2 = n + ${n + 2}.`],
      };
    },
  ],
  "11|Word problems involving symbols": [
    (rng) => {
      const p = rng.int(5, 20) * 10;
      const k = rng.int(2, 6);
      return {
        prompt: `A notebook costs ₦x and a pen costs ₦${p} more than a notebook. Write the cost of ${k} pens.`,
        options: [`₦${k}(x + ${p})`, `₦(${k}x + ${p})`, `₦${k}x + ${p}`, `₦(x + ${k * p})`],
        steps: [`One pen: x + ${p}.`, `${k} pens: ${k}(x + ${p}) = ${k}x + ${k * p}.`],
      };
    },
    (rng) => {
      const w = rng.int(2, 9);
      return {
        prompt: `A rectangle is ${w} cm longer than it is wide. Its width is w cm. Write its perimeter.`,
        options: [`(4w + ${2 * w}) cm`, `(2w + ${w}) cm`, `(4w + ${w}) cm`, `(w² + ${w}w) cm`],
        steps: [`Length = w + ${w}.`, `Perimeter = 2(w + w + ${w}) = 4w + ${2 * w}.`],
      };
    },
  ],
};

// ---------- Chapter 12: Simplification of algebraic expressions ----------

const ch12: ExtraMakers = {
  "12|Like terms and coefficients": [
    (rng) => {
      const a = nonZero(rng, -9, 9);
      const b = rng.int(2, 9);
      return {
        prompt: `What is the coefficient of x in ${b}y ${a > 0 ? "+" : "−"} ${Math.abs(a)}x?`,
        options: options(signed(a), [signed(b), signed(-a), `${Math.abs(a)}x`], (k) => signed(a + k)),
        steps: ["The coefficient is the number multiplying the letter, with its sign.", `In ${a > 0 ? "+" : "−"}${Math.abs(a)}x it is ${signed(a)}.`],
      };
    },
    fact([
      { q: "Which pair are like terms?", a: "3ab and −5ba", w: ["3a and 3b", "2x² and 2x", "4p and 4pq"], why: "Like terms have exactly the same letters with the same powers; ab = ba." },
      { q: "Which pair are like terms?", a: "7x²y and −2yx²", w: ["7xy² and 7x²y", "x and x²", "5y and 5"], why: "x²y and yx² are the same letters and powers, so they are like terms." },
      { q: "Which pair are UNLIKE terms?", a: "4m and 4m²", w: ["4m and −m", "mn and 3nm", "−2k and 9k"], why: "m and m² have different powers, so they are unlike." },
    ]),
  ],
  "12|Multiplication and division of algebraic terms": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      return {
        prompt: `Simplify ${a}x² × ${b}x.`,
        options: options(`${a * b}x³`, [`${a * b}x²`, `${a + b}x³`, `${a * b}x⁴`], (k) => `${a * b + k}x³`),
        steps: [`Numbers: ${a} × ${b} = ${a * b}.`, "Letters: x² × x = x³ (add the powers).", `Answer: ${a * b}x³.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      return {
        prompt: `Simplify ${a * b}m²n ÷ ${b}mn.`,
        options: options(`${a}m`, [`${a}mn`, `${a}m²`, `${a * b * b}m`], (k) => `${a + k}m`),
        steps: [`${a * b} ÷ ${b} = ${a}.`, "m² ÷ m = m; n ÷ n = 1.", `Answer: ${a}m.`],
      };
    },
  ],
  "12|Simplifying expressions with brackets": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const c = rng.int(1, 9);
      return {
        prompt: `Simplify ${a}x − (${b}x − ${c}).`,
        options: options(lin(a - b, c), [lin(a - b, -c), lin(a + b, c), lin(a - b, 0)], (k) => lin(a - b, c + k)),
        steps: ["A minus in front of a bracket changes every sign inside.", `${a}x − ${b}x + ${c} = ${lin(a - b, c)}.`],
        tip: "−(b − c) = −b + c.",
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(1, 6);
      return {
        prompt: `Expand x(${a}x + ${b}).`,
        options: options(`${a}x² + ${b}x`, [`${a}x + ${b}`, `${a}x² + ${b}`, `${a + b}x²`], (k) => `${a}x² + ${b + k}x`),
        steps: [`x × ${a}x = ${a}x²; x × ${b} = ${b}x.`, `Answer: ${a}x² + ${b}x.`],
      };
    },
  ],
  "12|Word problems on simplification": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      return {
        prompt: `The sides of a triangle are x cm, (x + ${a}) cm and (2x − ${b}) cm. Write its perimeter in its simplest form.`,
        options: options(a === b ? "4x cm" : `(4x${term(a - b)}) cm`, [`(3x${term(a - b)}) cm`, `(4x${term(a + b)}) cm`, `(2x${term(a - b)}) cm`], (k) => `(4x${term(a - b + k)}) cm`),
        steps: [`x + x + ${a} + 2x − ${b}.`, `Collect x terms: 4x. Numbers: ${a} − ${b} = ${a - b}.`],
      };
    },
    (rng) => {
      const n = rng.int(2, 5);
      const p = rng.int(2, 9) * 10;
      return {
        prompt: `Ada has ₦y. She buys ${n} rulers at ₦${p} each. How much has she left?`,
        options: [`₦(y − ${n * p})`, `₦(y + ${n * p})`, `₦(${n}y − ${p})`, `₦(y − ${p})`],
        steps: [`Cost: ${n} × ₦${p} = ₦${n * p}.`, `Left: ₦(y − ${n * p}).`],
      };
    },
  ],
};

// ---------- Chapter 13: Simple equations ----------

const ch13: ExtraMakers = {
  "13|Meaning of an equation": [
    (rng) => {
      const x = rng.int(2, 9);
      const a = rng.int(2, 5);
      return {
        prompt: `Is x = ${x} a solution of ${a}x − 1 = ${a * x + 1}?`,
        options: [`No: ${a}(${x}) − 1 = ${a * x - 1}, not ${a * x + 1}`, "Yes: it balances", `No: x must be ${a}`, "Yes: any x works"],
        steps: ["Substitute and see if both sides are equal.", `${a} × ${x} − 1 = ${a * x - 1} ≠ ${a * x + 1}.`],
      };
    },
    fact([
      { q: "An equation is like a balance. If you add 5 to one side, you must:", a: "add 5 to the other side", w: ["take 5 from the other side", "do nothing to the other side", "multiply the other side by 5"] },
      { q: "In the equation 3x + 2 = 11, the unknown is:", a: "x", w: ["3", "11", "2"] },
    ]),
  ],
  "13|Translating word problems into equations": [
    (rng) => {
      const k = rng.int(2, 5);
      const s = rng.int(3, 20);
      const x = rng.int(2, 15);
      return {
        prompt: `"${k} times a number, minus ${s}, gives ${k * x - s}." Which equation is this?`,
        options: [`${k}x − ${s} = ${k * x - s}`, `${k}(x − ${s}) = ${k * x - s}`, `x − ${k * s} = ${k * x - s}`, `${s} − ${k}x = ${k * x - s}`],
        steps: [`Let the number be x. ${k} times it: ${k}x. Minus ${s}: ${k}x − ${s}.`],
      };
    },
    (rng) => {
      const a = rng.int(10, 30);
      const d = rng.int(2, 9);
      return {
        prompt: `Tola is ${d} years older than Kemi. Their ages add up to ${a + a + d}. If Kemi is k years old, which equation fits?`,
        options: [`2k + ${d} = ${2 * a + d}`, `k + ${d} = ${2 * a + d}`, `2k − ${d} = ${2 * a + d}`, `k + k = ${d}`],
        steps: [`Tola = k + ${d}.`, `k + k + ${d} = ${2 * a + d}, so 2k + ${d} = ${2 * a + d}.`],
      };
    },
  ],
  "13|Solving simple equations by balancing": [
    (rng) => {
      const x = rng.int(2, 12);
      const d = rng.int(2, 6);
      const b = rng.int(1, 9);
      return {
        prompt: `Solve x/${d} + ${b} = ${x + b}.`,
        options: options(`x = ${x * d}`, [`x = ${x}`, `x = ${(x + b) * d}`, `x = ${x * d - b}`], (k) => `x = ${x * d + k}`),
        steps: [`Take ${b} from both sides: x/${d} = ${x}.`, `Multiply both sides by ${d}: x = ${x * d}.`],
      };
    },
    (rng) => {
      const x = rng.int(2, 12);
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      return {
        prompt: `Solve ${b + a * x} = ${a}x + ${b}.`,
        options: options(`x = ${x}`, [`x = ${a * x + 2 * b}`, `x = ${a * x}`, `x = ${x + b}`], (k) => `x = ${x + k}`),
        steps: [`Take ${b} from both sides: ${a * x} = ${a}x.`, `Divide by ${a}: x = ${x}.`],
      };
    },
  ],
  "13|Solving equations by collecting like terms": [
    (rng) => {
      const x = nonZero(rng, -5, 9);
      const a = rng.int(3, 8);
      const b = rng.int(1, a - 1);
      const c = rng.int(1, 9);
      const d = (a - b) * x + c;
      return {
        prompt: `Solve ${a}x + ${c} = ${lin(b, d)}.`,
        options: options(`x = ${signed(x)}`, [`x = ${signed(-x)}`, `x = ${signed(x + 1)}`, `x = ${signed(x - 1)}`], (k) => `x = ${signed(x + k + 1)}`),
        steps: [`Collect x on the left: ${a}x − ${b}x = ${signed(d)} − ${c}.`, `${a - b}x = ${signed(d - c)}, so x = ${signed(x)}.`],
      };
    },
    (rng) => {
      const x = rng.int(1, 9);
      const a = rng.int(2, 5);
      const b = rng.int(2, 5);
      const r = a * (x + 1) + b * x;
      return {
        prompt: `Solve ${a}(x + 1) + ${b}x = ${r}.`,
        options: options(`x = ${x}`, [`x = ${num((r - 1) / (a + b), 2)}`, `x = ${x + 1}`, `x = ${num(r / (a + b), 2)}`], (k) => `x = ${x + k + 1}`),
        steps: [`Expand: ${a}x + ${a} + ${b}x = ${r}.`, `${a + b}x = ${r - a}, so x = ${x}.`],
      };
    },
  ],
  "13|Word problems involving simple equations": [
    (rng) => {
      const w = rng.int(3, 15);
      const extra = rng.int(2, 10);
      const P = 2 * (2 * w + extra);
      return {
        prompt: `A rectangle's length is ${extra} cm more than its width, and its perimeter is ${P} cm. Find the width.`,
        options: options(`${w} cm`, [`${w + extra} cm`, `${P / 4} cm`, `${(P - extra) / 2} cm`], (k) => `${w + k} cm`),
        steps: [`2(w + w + ${extra}) = ${P}.`, `4w + ${2 * extra} = ${P}, so 4w = ${P - 2 * extra} and w = ${w} cm.`],
      };
    },
    (rng) => {
      const x = rng.int(10, 40);
      const k = rng.int(2, 4);
      return {
        prompt: `Bayo has ${k} times as many marbles as Musa. Together they have ${x * (k + 1)}. How many does Musa have?`,
        options: options(String(x), [String(x * k), String(Math.round((x * (k + 1)) / k)), String(x * (k + 1) - k)], (j) => String(x + j)),
        steps: [`Let Musa have m: m + ${k}m = ${x * (k + 1)}.`, `${k + 1}m = ${x * (k + 1)}, so m = ${x}.`],
      };
    },
  ],
};

// ---------- Chapter 14: Plane shapes ----------

const ch14: ExtraMakers = {
  "14|Lines and angles: parallel and perpendicular lines": [
    fact([
      { q: "Two lines that meet at a right angle are called:", a: "perpendicular", w: ["parallel", "horizontal", "intersecting at 45°"] },
      { q: "Railway tracks are an everyday example of:", a: "parallel lines", w: ["perpendicular lines", "curved lines", "intersecting lines"] },
      { q: "The symbol ⊥ between two lines means they are:", a: "perpendicular", w: ["parallel", "equal", "similar"] },
    ]),
    fact([
      { q: "In a rectangle ABCD, side AB is to side DC as:", a: "parallel", w: ["perpendicular", "equal and perpendicular", "neither"] },
      { q: "In a rectangle ABCD, side AB is to side BC as:", a: "perpendicular", w: ["parallel", "equal in every rectangle", "neither"] },
      { q: "How many pairs of parallel sides does a trapezium have?", a: "1", w: ["2", "0", "4"] },
    ]),
  ],
  "14|Identifying plane shapes": [
    fact([
      { q: "A shape with 4 equal sides but no right angles is a:", a: "rhombus", w: ["square", "rectangle", "trapezium"] },
      { q: "A 3-sided plane shape is a:", a: "triangle", w: ["quadrilateral", "pentagon", "cone"] },
      { q: "A shape with 5 straight sides is a:", a: "pentagon", w: ["hexagon", "quadrilateral", "octagon"] },
      { q: "A plane shape whose every point is the same distance from its centre is a:", a: "circle", w: ["square", "rhombus", "oval"] },
    ]),
    fact([
      { q: "Which of these is NOT a plane (flat) shape?", a: "Cube", w: ["Square", "Triangle", "Circle"] },
      { q: "Which of these is NOT a quadrilateral?", a: "Pentagon", w: ["Kite", "Trapezium", "Rhombus"] },
      { q: "Which object has the shape of a circle?", a: "The face of a wall clock", w: ["A door", "A textbook cover", "A roof truss"] },
    ]),
  ],
  "14|Properties of the rectangle, square, triangles, parallelogram, trapezium and circle": [
    (rng) => {
      const r = rng.int(2, 15);
      return {
        prompt: `A circle has radius ${r} cm. What is its diameter?`,
        options: options(`${2 * r} cm`, [`${r} cm`, `${num(r / 2)} cm`, `${r * r} cm`], (k) => `${2 * r + k} cm`),
        steps: ["The diameter is twice the radius.", `${r} × 2 = ${2 * r} cm.`],
      };
    },
  ],
  "14|Polygons: regular and irregular": [
    (rng) => {
      const n = rng.pick([5, 6, 8, 10]);
      return {
        prompt: `How many diagonals can be drawn from ONE corner of a ${n}-sided polygon?`,
        options: options(String(n - 3), [String(n), String(n - 2), String((n * (n - 3)) / 2)], (k) => String(n - 3 + k)),
        steps: [`A corner can't join itself or its two neighbours.`, `${n} − 3 = ${n - 3} diagonals.`],
      };
    },
  ],
};

// ---------- Chapter 15: Perimeter ----------

const ch15: ExtraMakers = {
  "15|Units of length": [
    (rng) => {
      const km = rng.int(2, 9);
      const m = rng.int(50, 950);
      return {
        prompt: `A road is ${km} km ${m} m long. Write its length in metres.`,
        options: options(`${commas(km * 1000 + m)} m`, [`${km}.${m} m`, `${commas(km * 100 + m)} m`, `${commas(km * 1000 - m)} m`], (k) => `${commas(km * 1000 + m + k * 10)} m`),
        steps: [`${km} km = ${commas(km * 1000)} m.`, `${commas(km * 1000)} + ${m} = ${commas(km * 1000 + m)} m.`],
      };
    },
    fact([
      { q: "Which unit is best for measuring the distance from Lagos to Abuja?", a: "kilometres", w: ["centimetres", "millimetres", "metres"] },
      { q: "Which unit is best for measuring the thickness of a coin?", a: "millimetres", w: ["kilometres", "metres", "centimetres"] },
      { q: "How many millimetres are in 1 metre?", a: "1000", w: ["100", "10", "10,000"] },
    ]),
  ],
  "15|Perimeters of regular and irregular shapes": [
    (rng) => {
      const P = rng.int(5, 30) * 4;
      return {
        prompt: `A square has perimeter ${P} cm. Find the length of one side.`,
        options: options(`${P / 4} cm`, [`${P / 2} cm`, `${P - 4} cm`, `${num(Math.sqrt(P), 1)} cm`], (k) => `${P / 4 + k} cm`),
        steps: ["A square has 4 equal sides.", `${P} ÷ 4 = ${P / 4} cm.`],
      };
    },
  ],
  "15|Circumference of a circle": [
    (rng) => {
      const r = rng.pick([7, 14, 21, 28, 35]);
      const C = 2 * PI * r;
      return {
        prompt: `The circumference of a circle is ${C} cm. Find its radius. (Take π = 22/7)`,
        options: options(`${r} cm`, [`${2 * r} cm`, `${num(r / 2)} cm`, `${num(C / PI, 1)} cm`], (k) => `${r + 7 * k} cm`),
        steps: ["C = 2πr, so r = C ÷ (2π).", `r = ${C} ÷ (2 × 22/7) = ${C} × 7/44 = ${r} cm.`],
      };
    },
    (rng) => {
      const r = rng.pick([7, 14, 21, 35]) / 100;
      const turns = rng.int(10, 100);
      const d = 2 * PI * r * turns;
      return {
        prompt: `A bicycle wheel has radius ${num(r * 100)} cm. How far does the bicycle move when the wheel turns ${turns} times? (Take π = 22/7)`,
        options: options(`${num(d, 2)} m`, [`${num(d / 2, 2)} m`, `${num(PI * r * r * turns, 2)} m`, `${num(d * 10, 2)} m`], (k) => `${num(d + k, 2)} m`),
        steps: [`One turn = circumference = 2 × 22/7 × ${num(r * 100)} = ${num(2 * PI * r * 100, 2)} cm.`, `${turns} turns = ${num(2 * PI * r * 100 * turns, 2)} cm = ${num(d, 2)} m.`],
      };
    },
  ],
  "15|Word problems involving perimeters": [
    (rng) => {
      const l = rng.int(10, 40);
      const w = rng.int(5, l - 2);
      const gate = rng.int(2, 4);
      const posts = 2 * (l + w) - gate;
      return {
        prompt: `A school field ${l} m by ${w} m is fenced all round except for a gate ${gate} m wide. What length of fencing is needed?`,
        options: options(`${posts} m`, [`${2 * (l + w)} m`, `${l * w - gate} m`, `${l + w - gate} m`], (k) => `${posts + k} m`),
        steps: [`Perimeter = 2(${l} + ${w}) = ${2 * (l + w)} m.`, `Leave out the gate: ${2 * (l + w)} − ${gate} = ${posts} m.`],
      };
    },
    (rng) => {
      const s = rng.int(4, 12);
      const laps = rng.int(2, 6);
      return {
        prompt: `A boy runs ${laps} times round a square field of side ${s * 10} m. How far does he run?`,
        options: options(`${commas(4 * s * 10 * laps)} m`, [`${commas(s * 10 * laps)} m`, `${commas(4 * s * 10)} m`, `${commas((s * 10) ** 2 * laps)} m`], (k) => `${commas(4 * s * 10 * laps + k * 10)} m`),
        steps: [`One lap = 4 × ${s * 10} = ${40 * s} m.`, `${laps} laps = ${commas(40 * s * laps)} m.`],
      };
    },
  ],
};

// ---------- Chapter 16: Area ----------

const ch16: ExtraMakers = {
  "16|Area of a circle": [
    (rng) => {
      const d = rng.pick([14, 28, 42]);
      const A = PI * (d / 2) ** 2;
      return {
        prompt: `A round table top has diameter ${d} cm. Find its area. (Take π = 22/7)`,
        options: options(`${commas(A)} cm²`, [`${commas(PI * d * d)} cm²`, `${commas(PI * d)} cm²`, `${commas(2 * PI * (d / 2))} cm²`], (k) => `${commas(A + 11 * k)} cm²`),
        steps: [`Radius = ${d} ÷ 2 = ${d / 2} cm.`, `A = πr² = 22/7 × ${d / 2} × ${d / 2} = ${commas(A)} cm².`],
        tip: "Halve the diameter first: the formula uses the radius.",
      };
    },
    (rng) => {
      const r = rng.pick([7, 14]);
      const A = PI * r * r;
      return {
        prompt: `Find the area of a semicircle of radius ${r} cm. (Take π = 22/7)`,
        options: options(`${commas(A / 2)} cm²`, [`${commas(A)} cm²`, `${commas(PI * r)} cm²`, `${commas(A / 4)} cm²`], (k) => `${commas(A / 2 + 11 * k)} cm²`),
        steps: [`Whole circle: 22/7 × ${r}² = ${commas(A)} cm².`, `Half of it: ${commas(A / 2)} cm².`],
      };
    },
  ],
  "16|Areas of composite shapes and real-life problems": [
    (rng) => {
      const l = rng.int(4, 12);
      const w = rng.int(3, 8);
      const rate = rng.int(2, 9) * 500;
      return {
        prompt: `A floor ${l} m by ${w} m is to be covered with carpet costing ₦${commas(rate)} per square metre. Find the cost.`,
        options: options(`₦${commas(l * w * rate)}`, [`₦${commas(2 * (l + w) * rate)}`, `₦${commas(l * w)}`, `₦${commas((l + w) * rate)}`], (k) => `₦${commas(l * w * rate + k * rate)}`),
        steps: [`Area = ${l} × ${w} = ${l * w} m².`, `Cost = ${l * w} × ₦${commas(rate)} = ₦${commas(l * w * rate)}.`],
      };
    },
  ],
};

// ---------- Chapter 17: Solids ----------

const ch17: ExtraMakers = {
  "17|Properties of solids: faces, edges and vertices": [
    (rng) => {
      const s = rng.pick([
        { n: "cube", F: 6, E: 12, V: 8 },
        { n: "cuboid", F: 6, E: 12, V: 8 },
        { n: "triangular prism", F: 5, E: 9, V: 6 },
        { n: "square-based pyramid", F: 5, E: 8, V: 5 },
      ]);
      return {
        prompt: `A ${s.n} has ${s.F} faces and ${s.V} vertices. Use F + V − E = 2 to find its number of edges.`,
        options: options(String(s.E), [String(s.F + s.V), String(s.F + s.V + 2), String(s.V)], (k) => String(s.E + k)),
        steps: [`${s.F} + ${s.V} − E = 2.`, `E = ${s.F + s.V} − 2 = ${s.E}.`],
        tip: "Euler's rule: Faces + Vertices − Edges = 2.",
      };
    },
  ],
  "17|Nets of solids": [
    fact([
      { q: "A net of 2 circles and 1 rectangle folds up into a:", a: "cylinder", w: ["cone", "sphere", "cuboid"] },
      { q: "A net of 2 triangles and 3 rectangles folds up into a:", a: "triangular prism", w: ["pyramid", "cuboid", "tetrahedron"] },
      { q: "A net of 1 circle and 1 sector of a circle folds up into a:", a: "cone", w: ["cylinder", "sphere", "hemisphere"] },
    ]),
  ],
};

// ---------- Chapter 18: Volume ----------

const ch18: ExtraMakers = {
  "18|Units of volume": [
    (rng) => {
      const l = rng.int(2, 9);
      return {
        prompt: `How many cm³ are in ${l} litres?`,
        options: options(`${commas(l * 1000)} cm³`, [`${l * 100} cm³`, `${commas(l * 10000)} cm³`, `${l * 10} cm³`], (k) => `${commas(l * 1000 + k * 100)} cm³`),
        steps: ["1 litre = 1000 cm³.", `${l} × 1000 = ${commas(l * 1000)} cm³.`],
      };
    },
    (rng) => {
      const v = rng.int(2, 9) * 1000000;
      return {
        prompt: `Express ${commas(v)} cm³ in m³.`,
        options: options(`${v / 1000000} m³`, [`${v / 1000} m³`, `${v / 100} m³`, `${v / 10000} m³`], (k) => `${v / 1000000 + k} m³`),
        steps: ["1 m = 100 cm, so 1 m³ = 100 × 100 × 100 = 1,000,000 cm³.", `${commas(v)} ÷ 1,000,000 = ${v / 1000000} m³.`],
        tip: "Cube the conversion factor for volume: 100³, not 100.",
      };
    },
  ],
  "18|Volume of cubes and cuboids": [
    (rng) => {
      const a = rng.int(2, 9);
      return {
        prompt: `A cube has volume ${a ** 3} cm³. Find the length of one edge.`,
        options: options(`${a} cm`, [`${a * a} cm`, `${num((a ** 3) / 3, 1)} cm`, `${a + 1} cm`], (k) => `${a + k + 1} cm`),
        steps: [`Edge³ = ${a ** 3}.`, `${a} × ${a} × ${a} = ${a ** 3}, so the edge is ${a} cm.`],
      };
    },
    (rng) => {
      const l = rng.int(4, 12);
      const b = rng.int(3, 8);
      const h = rng.int(2, 9);
      return {
        prompt: `A cuboid has volume ${l * b * h} cm³, length ${l} cm and breadth ${b} cm. Find its height.`,
        options: options(`${h} cm`, [`${l * b} cm`, `${l * b * h - l - b} cm`, `${h + 1} cm`], (k) => `${h + k + 1} cm`),
        steps: [`V = l × b × h, so h = V ÷ (l × b).`, `h = ${l * b * h} ÷ ${l * b} = ${h} cm.`],
      };
    },
  ],
  "18|Capacity": [
    (rng) => {
      const tank = rng.int(20, 200);
      const cup = rng.pick([250, 500]);
      return {
        prompt: `How many ${cup} ml cups can be filled from ${tank} litres of zobo?`,
        options: options(commas((tank * 1000) / cup), [commas(tank / cup), commas((tank * 100) / cup), commas(tank * cup)], (k) => commas((tank * 1000) / cup + k)),
        steps: [`${tank} litres = ${commas(tank * 1000)} ml.`, `${commas(tank * 1000)} ÷ ${cup} = ${commas((tank * 1000) / cup)} cups.`],
      };
    },
    (rng) => {
      const l = rng.int(3, 10) * 10;
      const b = rng.int(2, 6) * 10;
      const h = rng.int(2, 6) * 10;
      return {
        prompt: `A fish tank is ${l} cm long, ${b} cm wide and ${h} cm deep. How many litres does it hold when full?`,
        options: options(`${num((l * b * h) / 1000)} litres`, [`${commas(l * b * h)} litres`, `${num((l * b * h) / 100)} litres`, `${num((l * b * h) / 10000, 1)} litres`], (k) => `${num((l * b * h) / 1000 + k)} litres`),
        steps: [`Volume = ${l} × ${b} × ${h} = ${commas(l * b * h)} cm³.`, `÷ 1000 = ${num((l * b * h) / 1000)} litres.`],
      };
    },
  ],
  "18|Volume of a right-angled triangular prism": [
    (rng) => {
      const a = rng.int(3, 10);
      const b = rng.int(2, 8) * 2;
      const len = rng.int(5, 20);
      const V = (a * b * len) / 2;
      return {
        prompt: `A tent is a triangular prism. Its triangular end has base ${b} m and height ${a} m, and it is ${len} m long. Find the volume of air inside.`,
        options: options(`${V} m³`, [`${a * b * len} m³`, `${(a * b) / 2} m³`, `${a + b + len} m³`], (k) => `${V + k * len} m³`),
        steps: [`Area of the end = ½ × ${b} × ${a} = ${(a * b) / 2} m².`, `Volume = ${(a * b) / 2} × ${len} = ${V} m³.`],
      };
    },
    (rng) => {
      const a = rng.int(3, 8);
      const b = rng.int(2, 6) * 2;
      const len = rng.int(4, 12);
      const V = (a * b * len) / 2;
      return {
        prompt: `A triangular prism has volume ${V} cm³. Its triangular end has area ${(a * b) / 2} cm². How long is the prism?`,
        options: options(`${len} cm`, [`${V - (a * b) / 2} cm`, `${len * 2} cm`, `${num(V / (a * b), 1)} cm`], (k) => `${len + k} cm`),
        steps: ["Volume = area of the end × length.", `Length = ${V} ÷ ${(a * b) / 2} = ${len} cm.`],
      };
    },
  ],
};

// ---------- Chapter 19: Constructions ----------

const ch19: ExtraMakers = {
  "19|Mathematical instruments": [
    fact([
      { q: "Which instrument is used to draw a circle?", a: "Pair of compasses", w: ["Protractor", "Set square", "Divider"] },
      { q: "Which instrument is used to measure an angle?", a: "Protractor", w: ["Ruler", "Pair of compasses", "Divider"] },
      { q: "Which instrument is used to step off equal lengths on a line?", a: "Divider", w: ["Protractor", "Set square", "Eraser"] },
      { q: "Which instrument helps draw a right angle quickly?", a: "Set square", w: ["Divider", "Pair of compasses", "Protractor only"] },
    ]),
    fact([
      { q: "A pencil for geometry constructions should be:", a: "sharp, with a fine point", w: ["blunt", "coloured", "a biro"] },
      { q: "The two set squares in a mathematical set have angles of:", a: "45°, 45°, 90° and 30°, 60°, 90°", w: ["50°, 40°, 90° and 20°, 70°, 90°", "60°, 60°, 60° and 45°, 45°, 90°", "30°, 30°, 120° and 45°, 45°, 90°"] },
    ]),
  ],
  "19|Construction of parallel and perpendicular lines": [
    fact([
      { q: "To draw a line parallel to AB with a set square, you slide the set square along:", a: "a ruler held firmly", w: ["the line AB itself", "a pair of compasses", "a protractor"] },
      { q: "Parallel lines drawn with a set square and ruler work because:", a: "the angle made with the ruler stays the same", w: ["the ruler bends", "the lines get closer", "the set square is a right angle only"] },
    ]),
  ],
  "19|Bisecting a line segment": [
    (rng) => {
      const L = rng.int(6, 15);
      return {
        prompt: `A line AB is ${L} cm long. After bisecting it at M, how long is AM?`,
        options: options(`${num(L / 2)} cm`, [`${L} cm`, `${L * 2} cm`, `${num(L / 4)} cm`], (k) => `${num(L / 2 + k)} cm`),
        steps: ["Bisecting cuts the line into two equal halves.", `AM = ${L} ÷ 2 = ${num(L / 2)} cm.`],
      };
    },
    fact([
      { q: "When bisecting a line AB, the compass radius must be:", a: "more than half of AB", w: ["less than half of AB", "exactly a quarter of AB", "any size at all"], why: "Arcs from A and B only cross if the radius is more than half of AB." },
      { q: "The line joining the two crossing points of the arcs is the:", a: "perpendicular bisector of AB", w: ["parallel to AB", "tangent to AB", "diagonal of AB"] },
    ]),
  ],
  "19|Perpendicular from a point to a line": [
    fact([
      { q: "The perpendicular from a point to a line gives:", a: "the shortest distance from the point to the line", w: ["the longest distance", "a line parallel to it", "a 60° angle"] },
    ]),
  ],
  "19|Construction of angles 90° and 60°": [
    fact([
      { q: "To construct 30°, you first construct:", a: "60° and then bisect it", w: ["90° and then bisect it", "45° and add 15°", "120° and halve it twice"] },
      { q: "To construct 45°, you first construct:", a: "90° and then bisect it", w: ["60° and then bisect it", "30° and add 15°", "180° and halve it"] },
      { q: "An angle of 60° is constructed using:", a: "arcs of the same radius, making an equilateral triangle", w: ["a protractor only", "a set square", "a ruler only"] },
    ]),
    (rng) => {
      const a = rng.pick([120, 150, 75]);
      const how: Record<number, string> = { 120: "60° + 60°", 150: "90° + 60°", 75: "60° + 15° (half of 30°)" };
      return {
        prompt: `Which pair of constructions gives an angle of ${a}° with ruler and compasses?`,
        options: [how[a], ...Object.entries(how).filter(([k]) => Number(k) !== a).map(([, v]) => v), "90° + 45°"] as [string, string, string, string],
        steps: [`${a}° = ${how[a]}.`, "Every angle built with ruler and compasses comes from 60° and 90° and bisecting."],
      };
    },
  ],
};

// ---------- Chapter 20: Angles ----------

const ch20: ExtraMakers = {
  "20|Meaning of an angle": [
    (rng) => {
      const t = rng.pick([
        { f: "a quarter turn", d: 90 },
        { f: "a half turn", d: 180 },
        { f: "three-quarters of a turn", d: 270 },
        { f: "one-sixth of a turn", d: 60 },
      ]);
      return {
        prompt: `How many degrees is ${t.f}?`,
        options: options(`${t.d}°`, [`${t.d / 2}°`, `${t.d * 2 === 360 ? 120 : t.d * 2}°`, `${360 - t.d === t.d ? 45 : 360 - t.d}°`], (k) => `${t.d + 10 * k}°`),
        steps: ["One full turn is 360°.", `${t.f} = ${t.d}°.`],
      };
    },
    fact([
      { q: "An angle is formed where:", a: "two lines meet at a point", w: ["two lines never meet", "a line is very long", "a circle is drawn"] },
      { q: "The point where the two arms of an angle meet is the:", a: "vertex", w: ["edge", "face", "radius"] },
    ]),
  ],
  "20|Units of angle and measuring with a protractor": [
    fact([
      { q: "A protractor measures angles in:", a: "degrees", w: ["centimetres", "radians only", "square units"] },
      { q: "The centre of the protractor must be placed on:", a: "the vertex of the angle", w: ["the end of an arm", "anywhere on the page", "the middle of an arm"] },
    ]),
  ],
  "20|Classification of angles": [
    (rng) => {
      const a = rng.pick([35, 72, 90, 128, 180, 215, 300]);
      const name = a < 90 ? "Acute" : a === 90 ? "Right" : a < 180 ? "Obtuse" : a === 180 ? "Straight" : "Reflex";
      const others = ["Acute", "Right", "Obtuse", "Straight", "Reflex"].filter((n) => n !== name);
      return {
        prompt: `An angle of ${a}° is:`,
        options: [name, ...rng.shuffle(others).slice(0, 3)] as [string, string, string, string],
        steps: ["Acute < 90°; right = 90°; obtuse 90°–180°; straight = 180°; reflex 180°–360°.", `${a}° is ${name.toLowerCase()}.`],
      };
    },
    (rng) => {
      const a = rng.int(20, 160);
      return {
        prompt: `An angle is ${a}°. What is the reflex angle on the other side of it?`,
        options: options(`${360 - a}°`, [`${180 - a}°`, `${180 + a}°`, `${90 + a}°`], (k) => `${360 - a + 5 * k}°`),
        steps: ["The two angles make a full turn, 360°.", `360° − ${a}° = ${360 - a}°.`],
      };
    },
  ],
  "20|Angles on a clock face": [
    (rng) => {
      const h = rng.int(1, 5);
      return {
        prompt: `Through how many degrees does the hour hand of a clock turn in ${h} hour${h > 1 ? "s" : ""}?`,
        options: options(`${30 * h}°`, [`${6 * h}°`, `${60 * h}°`, `${360 * h}°`], (k) => `${30 * h + 15 * k}°`),
        steps: ["The hour hand turns 360° in 12 hours, so 30° each hour.", `${h} × 30° = ${30 * h}°.`],
      };
    },
    (rng) => {
      const m = rng.pick([5, 10, 15, 20, 25, 40]);
      return {
        prompt: `Through how many degrees does the minute hand turn in ${m} minutes?`,
        options: options(`${6 * m}°`, [`${m}°`, `${30 * m}°`, `${m * 2}°`], (k) => `${6 * m + 6 * k}°`),
        steps: ["The minute hand turns 360° in 60 minutes: 6° each minute.", `${m} × 6° = ${6 * m}°.`],
      };
    },
  ],
  "20|Angles at intersecting lines": [
    (rng) => {
      const a = rng.int(25, 155);
      return {
        prompt: `Two straight lines cross. One angle is ${a}°. Find the other three angles.`,
        options: options(`${180 - a}°, ${a}°, ${180 - a}°`, [`${a}°, ${a}°, ${a}°`, `${90 - (a % 90)}°, ${a}°, ${90 - (a % 90)}°`, `${360 - a}°, ${a}°, ${360 - a}°`], (k) => `${180 - a + k}°, ${a}°, ${180 - a + k}°`),
        steps: [`Angles on a straight line add to 180°: neighbour = ${180 - a}°.`, `Vertically opposite angles are equal: ${a}° and ${180 - a}° again.`],
      };
    },
  ],
  "20|Angles and parallel lines": [
    (rng) => {
      const a = rng.int(35, 145);
      const kind = rng.pick(["alternate", "corresponding", "co-interior (allied)"] as const);
      const ans = kind === "co-interior (allied)" ? 180 - a : a;
      return {
        prompt: `A transversal cuts two parallel lines. One angle is ${a}°. What is the ${kind} angle to it?`,
        options: options(`${ans}°`, [`${kind === "co-interior (allied)" ? a : 180 - a}°`, `${90 - (a % 90) || 45}°`, `${360 - a}°`], (k) => `${ans + 5 * k}°`),
        steps: [kind === "co-interior (allied)" ? "Co-interior angles add up to 180°." : `${kind[0].toUpperCase()}${kind.slice(1)} angles are equal.`, `Answer: ${ans}°.`],
      };
    },
    fact([
      { q: "Alternate angles between parallel lines make a shape like the letter:", a: "Z", w: ["F", "C", "X"] },
      { q: "Corresponding angles between parallel lines make a shape like the letter:", a: "F", w: ["Z", "C", "L"] },
      { q: "Co-interior (allied) angles between parallel lines make a shape like the letter:", a: "C (or U)", w: ["Z", "F", "X"] },
    ]),
  ],
  "20|Angles in a triangle": [
    (rng) => {
      const b = rng.int(30, 80);
      return {
        prompt: `An isosceles triangle has a vertex angle of ${180 - 2 * b}°. Find each base angle.`,
        options: options(`${b}°`, [`${180 - 2 * b}°`, `${90 - b}°`, `${2 * b}°`], (k) => `${b + 5 * k}°`),
        steps: [`The base angles are equal: 2b + ${180 - 2 * b}° = 180°.`, `2b = ${2 * b}°, so b = ${b}°.`],
      };
    },
  ],
};

// ---------- Chapters 21–23: Statistics ----------

const ch21: ExtraMakers = {
  "21|Meaning and purpose of statistics; reasons for collecting data": [
    fact([
      { q: "Statistics is the study of:", a: "collecting, presenting and interpreting data", w: ["shapes and angles only", "solving equations", "number bases"] },
      { q: "A school counts pupils' ages to plan class sizes. This data is used for:", a: "planning", w: ["entertainment only", "drawing shapes", "nothing"] },
      { q: "Which of these is a set of data?", a: "The heights of the pupils in a class", w: ["A circle of radius 3 cm", "The equation x + 2 = 5", "A ruler"] },
    ]),
    fact([
      { q: "Data collected by the person who will use it (e.g. by asking questions) is called:", a: "primary data", w: ["secondary data", "false data", "grouped data"] },
      { q: "Data taken from books, records or the internet collected by someone else is called:", a: "secondary data", w: ["primary data", "raw shapes", "a frequency"] },
    ]),
  ],
  "22|Rank order list": [
    (rng) => {
      const xs = rng.shuffle([rng.int(30, 45), rng.int(46, 60), rng.int(61, 75), rng.int(76, 95)]);
      const sorted = [...xs].sort((a, b) => b - a);
      return {
        prompt: `Arrange these test scores in rank order (highest first): ${xs.join(", ")}.`,
        options: options(sorted.join(", "), [[...sorted].reverse().join(", "), xs.join(", ") === sorted.join(", ") ? [sorted[1], sorted[0], sorted[2], sorted[3]].join(", ") : xs.join(", "), [sorted[0], sorted[2], sorted[1], sorted[3]].join(", ")], () => [sorted[1], sorted[0], sorted[3], sorted[2]].join(", ")),
        steps: ["Rank order: from the highest to the lowest.", sorted.join(" > ") + "."],
      };
    },
    (rng) => {
      const xs = rng.shuffle([12, 15, 18, 20, 25, 30, 33]).slice(0, 5);
      const sorted = [...xs].sort((a, b) => b - a);
      const pos = rng.int(2, 4);
      return {
        prompt: `Marks: ${xs.join(", ")}. In rank order (highest first), which mark is in position ${pos}?`,
        options: options(String(sorted[pos - 1]), [String(xs[pos - 1]), String(sorted[5 - pos]), String(sorted[pos])], (k) => String(sorted[pos - 1] + k)),
        steps: [`Rank order: ${sorted.join(", ")}.`, `Position ${pos}: ${sorted[pos - 1]}.`],
      };
    },
  ],
  "22|Frequency distribution table": [
    (rng) => {
      const vals = [1, 2, 3, 4, 5];
      const f = vals.map(() => rng.int(1, 6));
      return {
        prompt: `A table shows shoe sizes 1–5 with frequencies ${f.join(", ")}. How many pupils were asked?`,
        options: options(String(f.reduce((a, b) => a + b, 0)), [String(5), String(vals.reduce((s, v, i) => s + v * f[i], 0)), String(Math.max(...f))], (k) => String(f.reduce((a, b) => a + b, 0) + k)),
        steps: ["The total number is the sum of the frequencies.", `${f.join(" + ")} = ${f.reduce((a, b) => a + b, 0)}.`],
      };
    },
  ],
  "22|Pictographs": [
    (rng) => {
      const k = rng.pick([2, 4, 5, 10]);
      const n = rng.int(12, 40) * k;
      return {
        prompt: `In a pictograph, one book symbol stands for ${k} books. How many symbols show ${n} books?`,
        options: options(String(n / k), [String(n), String(n * k), String(n / k + 1)], (j) => String(n / k + j + 1)),
        steps: [`${n} ÷ ${k} = ${n / k} symbols.`],
      };
    },
    fact([
      { q: "Every pictograph must have a:", a: "key showing what one picture stands for", w: ["pie chart", "frequency polygon", "line of best fit"] },
      { q: "In a pictograph, half a picture shows:", a: "half of the number one picture stands for", w: ["nothing", "double the number", "the same as one picture"] },
    ]),
  ],
  "22|Bar charts and line graphs": [
    fact([
      { q: "In a bar chart, the height of each bar shows the:", a: "frequency", w: ["colour", "width", "name of the item"] },
      { q: "In a bar chart, the bars should be:", a: "equal in width, with equal gaps", w: ["of different widths", "touching each other always", "drawn in any order of width"] },
      { q: "A line graph is best for showing:", a: "how something changes over time", w: ["parts of a whole", "shapes of solids", "a list of names"] },
    ]),
  ],
  "23|Median and mode": [
    (rng) => {
      const n = rng.pick([4, 6]);
      const xs = Array.from({ length: n }, () => rng.int(2, 20));
      const s = [...xs].sort((a, b) => a - b);
      const med = (s[n / 2 - 1] + s[n / 2]) / 2;
      return {
        prompt: `Find the median of ${xs.join(", ")}.`,
        options: options(num(med), [num(s[n / 2 - 1]), num(xs.reduce((a, b) => a + b, 0) / n, 1), num(xs[n / 2])], (k) => num(med + k)),
        steps: [`Arrange: ${s.join(", ")}.`, `There are ${n} numbers (even), so take the mean of the middle two: (${s[n / 2 - 1]} + ${s[n / 2]}) ÷ 2 = ${num(med)}.`],
        tip: "Even number of values: the median is halfway between the two middle ones.",
      };
    },
  ],
};

export const JSS1_EXTRA_SHAPES: ExtraMakers = { ...ch11, ...ch12, ...ch13, ...ch14, ...ch15, ...ch16, ...ch17, ...ch18, ...ch19, ...ch20, ...ch21 };
