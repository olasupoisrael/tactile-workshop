// src/lib/class-practice/syllabus/fm1-extra-b.ts
// More kinds of question for SSS 1 Further Mathematics Chapters 8–14
// (logic, calculating devices, trigonometry of the general angle, number
// systems, the straight line, flowcharts, vectors), so every section has at
// least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { lin, nonZero, num, options, signed } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const pt = (x: number | string, y: number | string) => `(${signed(x)}, ${signed(y)})`;
const vec = (x: number, y: number) => `${x === 0 ? "" : `${x === 1 ? "" : x === -1 ? "−" : signed(x)}i`}${y === 0 ? "" : `${x === 0 ? (y < 0 ? "−" : "") : y < 0 ? " − " : " + "}${Math.abs(y) === 1 ? "" : Math.abs(y)}j`}` || "0";
const ijk = (x: number, y: number, z: number) => {
  const parts = ([[x, "i"], [y, "j"], [z, "k"]] as const).filter(([c]) => c !== 0);
  if (!parts.length) return "0";
  return parts
    .map(([c, u], i) => `${i === 0 ? (c < 0 ? "−" : "") : c < 0 ? " − " : " + "}${Math.abs(c) === 1 ? "" : Math.abs(c)}${u}`)
    .join("");
};

// ---------- Chapter 8: Logic ----------

const ch8: ExtraMakers = {
  "8|Negation": [
    fact([
      { q: "The negation of \"All students passed\" is:", a: "Some students did not pass", w: ["No student passed", "All students failed", "Some students passed"] },
      { q: "The negation of \"It is raining and cold\" is:", a: "It is not raining or it is not cold", w: ["It is not raining and not cold", "It is raining or cold", "It is cold"], why: "~(p ∧ q) ≡ ~p ∨ ~q." },
      { q: "The negation of \"Some fish can fly\" is:", a: "No fish can fly", w: ["All fish can fly", "Some fish cannot fly", "Fish can swim"] },
    ]),
  ],
  "8|Conditional statement": [
    fact([
      { q: "p ⇒ q is false only when:", a: "p is true and q is false", w: ["p is false and q is true", "both are false", "both are true"] },
      { q: "The converse of p ⇒ q is:", a: "q ⇒ p", w: ["~p ⇒ ~q", "~q ⇒ ~p", "p ∧ q"] },
      { q: "The contrapositive of p ⇒ q is:", a: "~q ⇒ ~p", w: ["q ⇒ p", "~p ⇒ ~q", "p ⇒ ~q"], why: "The contrapositive always has the same truth value as p ⇒ q." },
    ]),
    fact([
      { q: "\"If a number ends in 0, it is divisible by 5.\" Its contrapositive is:", a: "If a number is not divisible by 5, it does not end in 0", w: ["If a number is divisible by 5, it ends in 0", "If a number does not end in 0, it is not divisible by 5", "A number ends in 0 and is divisible by 5"] },
      { q: "\"If it rains, the ground is wet.\" Its converse is:", a: "If the ground is wet, it rains", w: ["If it does not rain, the ground is not wet", "If the ground is not wet, it does not rain", "It rains and the ground is wet"] },
      { q: "In p ⇒ q, p is called the:", a: "antecedent (hypothesis)", w: ["consequent", "conclusion", "negation"] },
    ]),
  ],
};

// ---------- Chapter 9: Calculating and processing devices I ----------

const ch9: ExtraMakers = {
  "9|Calculating devices": [
    fact([
      { q: "Which of these is the oldest calculating device?", a: "the abacus", w: ["the slide rule", "the pocket calculator", "the computer"] },
      { q: "Napier's bones were used mainly to:", a: "multiply numbers", w: ["store files", "draw graphs", "measure angles"] },
      { q: "Which device uses logarithmic scales to multiply?", a: "the slide rule", w: ["the abacus", "the tally stick", "the ruler"] },
    ]),
    fact([
      { q: "Charles Babbage is famous for designing the:", a: "Analytical Engine", w: ["abacus", "slide rule", "pocket calculator"] },
      { q: "Blaise Pascal built an early mechanical machine that could:", a: "add and subtract", w: ["send emails", "draw maps", "store photos"] },
    ]),
  ],
  "9|The abacus": [
    (rng) => {
      const digits = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9), rng.int(1, 9)];
      const n = Number(digits.join(""));
      return {
        prompt: `An abacus has ${digits[0]} beads on the thousands rod, ${digits[1]} on the hundreds, ${digits[2]} on the tens and ${digits[3]} on the units. What number is shown?`,
        options: options(String(n), [digits.slice().reverse().join(""), String(digits.reduce((a, b) => a + b, 0)), String(n + 10)], (k) => String(n + k)),
        steps: ["Each rod is one place value.", `${digits.join(" | ")} → ${n}.`],
      };
    },
    (rng) => {
      const a = rng.int(10, 60);
      const b = rng.int(10, 60);
      return {
        prompt: `On an abacus showing ${a}, you add ${b} beads' worth. After carrying correctly, how many beads are on the tens rod?`,
        options: options(String(Math.floor((a + b) / 10) % 10), [String(Math.floor(b / 10)), String((a + b) % 10), String(Math.floor(a / 10))].filter((x) => x !== String(Math.floor((a + b) / 10) % 10)), (k) => String((Math.floor((a + b) / 10) + k) % 10)),
        steps: [`${a} + ${b} = ${a + b}.`, `The tens rod ends with ${Math.floor((a + b) / 10) % 10} beads${a + b >= 100 ? " (and 1 on the hundreds rod)" : ""}.`],
      };
    },
  ],
  "9|The slide rule": [
    fact([
      { q: "A slide rule multiplies by:", a: "adding lengths that stand for logarithms", w: ["multiplying lengths", "counting beads", "using electricity"] },
      { q: "On a slide rule, division is done by:", a: "subtracting lengths (logarithms)", w: ["adding lengths", "doubling a length", "counting marks"] },
      { q: "The C and D scales of a slide rule are:", a: "logarithmic scales", w: ["ordinary centimetre scales", "angle scales in degrees", "scales of squares only"] },
    ]),
    (rng) => {
      const a = rng.pick([2, 3, 4, 5]);
      const b = rng.pick([2, 3, 4]);
      return {
        prompt: `On a slide rule the distance for ${a} is log ${a} and for ${b} is log ${b}. Adding the two distances gives the distance for:`,
        options: options(String(a * b), [String(a + b), String(a ** b), String(Math.abs(a - b) || 1)], (k) => String(a * b + k)),
        steps: [`log ${a} + log ${b} = log(${a} × ${b}).`, `= log ${a * b}.`],
      };
    },
  ],
  "9|Pocket calculator": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const c = rng.int(2, 9);
      return {
        prompt: `A scientific calculator follows BODMAS. What does it show for ${a} + ${b} × ${c} =?`,
        options: options(String(a + b * c), [String((a + b) * c), String(a * b + c), String(a + b + c)], (k) => String(a + b * c + k)),
        steps: [`Multiply first: ${b} × ${c} = ${b * c}.`, `${a} + ${b * c} = ${a + b * c}.`],
      };
    },
  ],
  "9|The computer": [
    fact([
      { q: "The part of a computer that carries out instructions is the:", a: "Central Processing Unit (CPU)", w: ["monitor", "keyboard", "printer"] },
      { q: "Which of these is an input device?", a: "keyboard", w: ["printer", "monitor", "speaker"] },
      { q: "Which of these is an output device?", a: "printer", w: ["mouse", "scanner", "keyboard"] },
      { q: "RAM is a computer's:", a: "main (temporary) memory", w: ["printer", "permanent hard disk", "input device"] },
    ]),
    fact([
      { q: "Software is:", a: "the programs that run on a computer", w: ["the screen and keyboard", "the computer's case", "the power cable"] },
      { q: "Hardware is:", a: "the physical parts of a computer", w: ["the programs", "the data", "the internet"] },
      { q: "1 kilobyte (KB) is about:", a: "1000 bytes", w: ["100 bytes", "8 bytes", "1,000,000 bytes"], why: "Strictly 1024 bytes." },
    ]),
  ],
};

// ---------- Chapter 10: Trigonometric ratios of the general angle ----------

const ch10: ExtraMakers = {
  "10|Quadrants and angles": [
    (rng) => {
      const d = rng.int(1, 359);
      const D = d % 90 === 0 ? d + 7 : d;
      const q = D < 90 ? "first" : D < 180 ? "second" : D < 270 ? "third" : "fourth";
      return {
        prompt: `In which quadrant does an angle of ${D}° lie?`,
        options: options(q, ["first", "second", "third", "fourth"].filter((w) => w !== q), () => "on an axis"),
        steps: ["0°–90° first, 90°–180° second, 180°–270° third, 270°–360° fourth.", `${D}° is in the ${q} quadrant.`],
      };
    },
    (rng) => {
      const d = rng.int(10, 80);
      const q = rng.pick([2, 3, 4]);
      const D = q === 2 ? 180 - d : q === 3 ? 180 + d : 360 - d;
      return {
        prompt: `Find the acute (reference) angle for ${D}°.`,
        options: options(`${d}°`, [`${90 - d}°`, `${D - 90}°`, `${360 - D === d ? 180 - d : 360 - D}°`], (k) => `${d + k}°`),
        steps: [q === 2 ? `Second quadrant: 180° − ${D}°.` : q === 3 ? `Third quadrant: ${D}° − 180°.` : `Fourth quadrant: 360° − ${D}°.`, `= ${d}°.`],
      };
    },
  ],
  "10|Basic trigonometric ratios": [
    (rng) => {
      const d = rng.int(10, 80);
      const q = rng.pick([2, 3, 4]);
      const D = q === 2 ? 180 - d : q === 3 ? 180 + d : 360 - d;
      const f = rng.pick(["sin", "cos", "tan"] as const);
      const pos = { 2: "sin", 3: "tan", 4: "cos" }[q];
      const sign = f === pos ? "+" : "−";
      return {
        prompt: `Write ${f} ${D}° in terms of the acute angle.`,
        options: options(`${sign === "−" ? "−" : ""}${f} ${d}°`, [`${sign === "−" ? "" : "−"}${f} ${d}°`, `${sign === "−" ? "−" : ""}${f} ${90 - d}°`, `${f} ${D - 180 > 0 ? D - 180 : 180 - D}°`].filter((o) => o !== `${sign === "−" ? "−" : ""}${f} ${d}°`), (k) => `${f} ${d + k}°`),
        steps: [`${D}° is in quadrant ${q}, reference angle ${d}°.`, `Only ${pos} is positive there, so ${f} ${D}° = ${sign === "−" ? "−" : ""}${f} ${d}°.`],
        tip: "All, Sine, Tan, Cos: which ratios are positive in quadrants 1, 2, 3, 4.",
      };
    },
  ],
  "10|Ratios for special angles": [
    (rng) => {
      const c = rng.pick([
        { q: "sin 150°", a: "1/2", w: ["−1/2", "√3/2", "−√3/2"] },
        { q: "cos 120°", a: "−1/2", w: ["1/2", "√3/2", "−√3/2"] },
        { q: "tan 225°", a: "1", w: ["−1", "√3", "1/√3"] },
        { q: "sin 240°", a: "−√3/2", w: ["√3/2", "−1/2", "1/2"] },
        { q: "cos 330°", a: "√3/2", w: ["−√3/2", "1/2", "−1/2"] },
        { q: "tan 300°", a: "−√3", w: ["√3", "−1/√3", "1/√3"] },
      ]);
      return {
        prompt: `Find the exact value of ${c.q}.`,
        options: [c.a, ...c.w] as [string, string, string, string],
        steps: ["Find the reference angle and the sign from the quadrant (All, Sin, Tan, Cos).", `${c.q} = ${c.a}.`],
      };
    },
  ],
  "10|Trigonometric identities": [
    (rng) => {
      const [o, a, h] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
      return {
        prompt: `θ is acute and sin θ = ${o}/${h}. Find cos θ using sin²θ + cos²θ = 1.`,
        options: options(`${a}/${h}`, [`${o}/${a}`, `${h - o}/${h}`, `${a}/${o}`], (k) => `${a + k}/${h}`),
        steps: [`cos²θ = 1 − ${o * o}/${h * h} = ${a * a}/${h * h}.`, `cos θ = ${a}/${h} (positive, θ acute).`],
      };
    },
    fact([
      { q: "tan θ is equal to:", a: "sin θ / cos θ", w: ["cos θ / sin θ", "sin θ × cos θ", "1 − sin θ"] },
      { q: "1 + tan²θ = ?", a: "sec²θ", w: ["cosec²θ", "cos²θ", "tan θ"] },
      { q: "sin²θ + cos²θ = ?", a: "1", w: ["0", "2", "tan²θ"] },
      { q: "sin(90° − θ) = ?", a: "cos θ", w: ["sin θ", "−cos θ", "tan θ"] },
    ]),
  ],
};

// ---------- Chapter 11: Number systems ----------

const toBase = (n: number, b: number) => n.toString(b).toUpperCase();

const ch11: ExtraMakers = {
  "11|Number systems": [
    fact([
      { q: "How many different digits does base 8 use?", a: "8 (0 to 7)", w: ["9 (0 to 8)", "7 (1 to 7)", "10 (0 to 9)"] },
      { q: "Which digit can NOT appear in a base 6 number?", a: "6", w: ["0", "5", "1"] },
      { q: "Hexadecimal is base:", a: "16", w: ["6", "8", "12"] },
    ]),
    (rng) => {
      const b = rng.pick([3, 4, 5, 6, 7]);
      const bad = rng.int(b, 9);
      const good = Array.from({ length: 3 }, () => rng.int(1, b - 1)).join("");
      return {
        prompt: `Which number could NOT be written in base ${b}?`,
        options: options(`${good.slice(0, 2)}${bad}`, [good, `${b - 1}0${b - 1}`, "101"], (k) => `${k}0${b - 1}`),
        steps: [`Base ${b} uses only the digits 0 to ${b - 1}.`, `${good.slice(0, 2)}${bad} contains the digit ${bad}.`],
      };
    },
  ],
  "11|Decimal system": [
    (rng) => {
      const n = rng.int(1000, 9999);
      const pos = rng.pick([["thousands", 1000], ["hundreds", 100], ["tens", 10]] as const);
      const d = Math.floor(n / pos[1]) % 10;
      return {
        prompt: `What is the value of the digit in the ${pos[0]} place of ${n}?`,
        options: options(String(d * pos[1]), [String(d), String(d * pos[1] * 10), String(d * (pos[1] / 10 || 1))], (k) => String((d + k) * pos[1])),
        steps: [`The ${pos[0]} digit is ${d}.`, `Its value is ${d} × ${pos[1]} = ${d * pos[1]}.`],
      };
    },
    (rng) => {
      const ds = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9)];
      const n = ds[0] * 100 + ds[1] * 10 + ds[2];
      return {
        prompt: `Write ${n} in expanded form using powers of 10.`,
        options: options(`${ds[0]} × 10² + ${ds[1]} × 10¹ + ${ds[2]} × 10⁰`, [`${ds[0]} × 10³ + ${ds[1]} × 10² + ${ds[2]} × 10¹`, `${ds[2]} × 10² + ${ds[1]} × 10¹ + ${ds[0]} × 10⁰`, `${ds[0]} + ${ds[1]} + ${ds[2]}`], (k) => `${ds[0] + k} × 10² + ${ds[1]} × 10¹ + ${ds[2]} × 10⁰`),
        steps: ["Each place is a power of 10.", `${n} = ${ds[0] * 100} + ${ds[1] * 10} + ${ds[2]}.`],
      };
    },
  ],
  "11|Binary system": [
    (rng) => {
      const n = rng.int(10, 60);
      return {
        prompt: `Convert ${n} to binary.`,
        options: options(`${toBase(n, 2)}₂`, [`${toBase(n + 1, 2)}₂`, `${toBase(n, 2).split("").reverse().join("")}₂`, `${toBase(n * 2, 2)}₂`].filter((o) => o !== `${toBase(n, 2)}₂`), (k) => `${toBase(n + k + 1, 2)}₂`),
        steps: ["Divide by 2 repeatedly and read the remainders upwards.", `${n} = ${toBase(n, 2)}₂.`],
      };
    },
  ],
  "11|The octal system": [
    (rng) => {
      const n = rng.int(70, 500);
      return {
        prompt: `Convert ${n} to base 8.`,
        options: options(`${toBase(n, 8)}₈`, [`${toBase(n + 8, 8)}₈`, `${toBase(n, 8).split("").reverse().join("")}₈`, `${toBase(n - 1, 8)}₈`].filter((o) => o !== `${toBase(n, 8)}₈`), (k) => `${toBase(n + k + 2, 8)}₈`),
        steps: ["Divide by 8 repeatedly and read the remainders upwards.", `${n} = ${toBase(n, 8)}₈.`],
      };
    },
  ],
  "11|Hexadecimal system": [
    (rng) => {
      const n = rng.int(170, 999);
      return {
        prompt: `Convert ${toBase(n, 16)}₁₆ to base 10.`,
        options: options(String(n), [String(n + 16), String(n - 10), String(Number.parseInt(toBase(n, 16).replace(/[A-F]/g, "1"), 10))], (k) => String(n + k)),
        steps: ["A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.", `${toBase(n, 16).split("").map((d, i, arr) => `${Number.parseInt(d, 16)} × 16${"⁰¹²"[arr.length - 1 - i]}`).join(" + ")} = ${n}.`],
      };
    },
  ],
  "11|Relationship between binary, octal and hexadecimal numbers": [
    (rng) => {
      const n = rng.int(20, 250);
      return {
        prompt: `Convert ${toBase(n, 2)}₂ to octal by grouping the bits in threes.`,
        options: options(`${toBase(n, 8)}₈`, [`${toBase(n, 16)}₈`, `${toBase(n + 1, 8)}₈`, `${n}₈`].filter((o) => o !== `${toBase(n, 8)}₈`), (k) => `${toBase(n + k + 2, 8)}₈`),
        steps: ["Group the bits in threes from the right; each group is one octal digit.", `${toBase(n, 2)}₂ = ${toBase(n, 8)}₈.`],
      };
    },
    (rng) => {
      const n = rng.int(20, 250);
      return {
        prompt: `Convert ${toBase(n, 16)}₁₆ to binary.`,
        options: options(`${toBase(n, 2)}₂`, [`${toBase(n + 1, 2)}₂`, `${toBase(n, 8)}₂`, `${toBase(n ^ 1, 2)}₂`].filter((o) => o !== `${toBase(n, 2)}₂`), (k) => `${toBase(n + k + 2, 2)}₂`),
        steps: ["Each hex digit becomes 4 bits.", `${toBase(n, 16)}₁₆ = ${toBase(n, 2)}₂.`],
      };
    },
  ],
};

// ---------- Chapter 12: The straight line ----------

const ch12: ExtraMakers = {
  "12|Distance between two points": [
    (rng) => {
      const [p, q, r] = rng.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]);
      const x = rng.int(-4, 4);
      const y = rng.int(-4, 4);
      const sx = rng.pick([1, -1]);
      const sy = rng.pick([1, -1]);
      return {
        prompt: `Find the distance between ${pt(x, y)} and ${pt(x + sx * p, y + sy * q)}.`,
        options: options(String(r), [String(p + q), String(Math.abs(p - q)), String(r * r)], (k) => String(r + k)),
        steps: [`√(${p}² + ${q}²) = √${r * r}.`, `= ${r}.`],
      };
    },
    (rng) => {
      const x = rng.int(-5, 5);
      const y = rng.int(-5, 5);
      const dx = rng.int(1, 5);
      const dy = rng.int(1, 5);
      const d2 = dx * dx + dy * dy;
      return {
        prompt: `Find the distance between ${pt(x, y)} and ${pt(x + dx, y - dy)}, leaving the answer as a surd if needed.`,
        options: options(Number.isInteger(Math.sqrt(d2)) ? String(Math.sqrt(d2)) : `√${d2}`, [`√${dx + dy}`, String(dx + dy), `√${Math.abs(dx * dx - dy * dy) || 2}`], (k) => `√${d2 + k}`),
        steps: [`d² = ${dx}² + ${dy}² = ${d2}.`, `d = √${d2}.`],
      };
    },
  ],
  "12|The mid-point of a line segment": [
    (rng) => {
      const a = [rng.int(-6, 6) * 2, rng.int(-6, 6) * 2];
      const m = [rng.int(-5, 5), rng.int(-5, 5)];
      const b = [2 * m[0] - a[0], 2 * m[1] - a[1]];
      return {
        prompt: `M${pt(m[0], m[1])} is the mid-point of AB, and A is ${pt(a[0], a[1])}. Find B.`,
        options: options(pt(b[0], b[1]), [pt((a[0] + m[0]) / 2, (a[1] + m[1]) / 2), pt(m[0] - a[0], m[1] - a[1]), pt(-b[0], -b[1])], (k) => pt(b[0] + k, b[1])),
        steps: ["B = 2M − A.", `(${2 * m[0]} − (${signed(a[0])}), ${2 * m[1]} − (${signed(a[1])})) = ${pt(b[0], b[1])}.`],
      };
    },
    (rng) => {
      const a = [rng.int(-8, 8), rng.int(-8, 8)];
      const b = [rng.int(-8, 8), rng.int(-8, 8)];
      return {
        prompt: `Find the mid-point of ${pt(a[0], a[1])} and ${pt(b[0], b[1])}.`,
        options: options(pt(num((a[0] + b[0]) / 2), num((a[1] + b[1]) / 2)), [pt(num((b[0] - a[0]) / 2), num((b[1] - a[1]) / 2)), pt(a[0] + b[0], a[1] + b[1]), pt(num((a[0] + b[1]) / 2), num((a[1] + b[0]) / 2))], (k) => pt(num((a[0] + b[0]) / 2 + k), num((a[1] + b[1]) / 2))),
        steps: ["Mid-point = ((x₁ + x₂)/2, (y₁ + y₂)/2).", `= ${pt(num((a[0] + b[0]) / 2), num((a[1] + b[1]) / 2))}.`],
      };
    },
  ],
  "12|Division of a line in a given ratio": [
    (rng) => {
      const m = rng.int(1, 3);
      const n = m === 3 ? rng.int(1, 2) : m + 1;
      const k = m + n;
      const a = [rng.int(-4, 4), rng.int(-4, 4)];
      const d = [rng.int(-3, 3) * k, rng.int(-3, 3) * k];
      const b = [a[0] + d[0], a[1] + d[1]];
      const p = [a[0] + (d[0] * m) / k, a[1] + (d[1] * m) / k];
      return {
        prompt: `P divides the line from A${pt(a[0], a[1])} to B${pt(b[0], b[1])} internally in the ratio ${m} : ${n}. Find P.`,
        options: options(pt(p[0], p[1]), [pt(a[0] + (d[0] * n) / k, a[1] + (d[1] * n) / k), pt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), pt(b[0] - (d[0] * m) / k + 1, b[1])], (j) => pt(p[0] + j, p[1])),
        steps: [`P = A + ${m}/${k} of AB.`, `AB = (${d[0]}, ${d[1]}); ${m}/${k} of it = (${(d[0] * m) / k}, ${(d[1] * m) / k}).`, `P = ${pt(p[0], p[1])}.`],
      };
    },
    (rng) => {
      const m = rng.int(1, 4);
      const n = m === 4 ? rng.int(1, 3) : m + 1;
      const ax = rng.int(-5, 5);
      const bx = ax + (m + n) * rng.int(1, 3);
      const px = ax + ((bx - ax) * m) / (m + n);
      return {
        prompt: `On a number line, A = ${signed(ax)} and B = ${signed(bx)}. Find the point P that divides AB in the ratio ${m} : ${n}.`,
        options: options(signed(px), [signed(ax + ((bx - ax) * n) / (m + n)), signed((ax + bx) / 2 === px ? px + 1 : (ax + bx) / 2), signed(bx - m)], (k) => signed(px + k)),
        steps: [`AB = ${bx - ax}. ${m}/${m + n} of it = ${((bx - ax) * m) / (m + n)}.`, `P = ${signed(ax)} + ${((bx - ax) * m) / (m + n)} = ${signed(px)}.`],
      };
    },
  ],
  "12|Intersecting lines": [
    (rng) => {
      const x = rng.int(-4, 4);
      const y = rng.int(-4, 4);
      const m1 = nonZero(rng, -3, 3);
      let m2 = nonZero(rng, -3, 3);
      if (m2 === m1) m2 = -m1 || 2;
      const c1 = y - m1 * x;
      const c2 = y - m2 * x;
      return {
        prompt: `Find where y = ${lin(m1, c1)} and y = ${lin(m2, c2)} intersect.`,
        options: options(pt(x, y), [pt(y, x), pt(-x, y), pt(x, -y)], (k) => pt(x + k, y)),
        steps: [`${lin(m1, c1)} = ${lin(m2, c2)} gives x = ${signed(x)}.`, `y = ${signed(y)}.`],
      };
    },
    fact([
      { q: "Two lines are perpendicular if their gradients m₁ and m₂ satisfy:", a: "m₁m₂ = −1", w: ["m₁ = m₂", "m₁ + m₂ = 0", "m₁m₂ = 1"] },
      { q: "Two different lines with the same gradient are:", a: "parallel and never meet", w: ["perpendicular", "the same line", "meeting at the origin"] },
      { q: "A line perpendicular to y = 2x + 1 has gradient:", a: "−1/2", w: ["2", "−2", "1/2"] },
    ]),
  ],
  "12|Locus of points": [
    (rng) => {
      const r = rng.int(2, 9);
      return {
        prompt: `A point P(x, y) moves so that it is always ${r} units from the origin. Find the equation of its locus.`,
        options: options(`x² + y² = ${r * r}`, [`x² + y² = ${r}`, `x + y = ${r}`, `x² − y² = ${r * r}`], (k) => `x² + y² = ${(r + k) ** 2}`),
        steps: [`OP = ${r}, so √(x² + y²) = ${r}.`, `x² + y² = ${r * r} (a circle).`],
      };
    },
    (rng) => {
      const a = rng.int(1, 6);
      return {
        prompt: `P(x, y) is equidistant from A(${a}, 0) and B(−${a}, 0). Find its locus.`,
        options: options("x = 0", ["y = 0", `x = ${a}`, "y = x"], (k) => `x = ${k}`),
        steps: [`(x − ${a})² + y² = (x + ${a})² + y².`, `−${2 * a}x = ${2 * a}x, so x = 0 (the y-axis).`],
      };
    },
  ],
  "12|Determination of law": [
    (rng) => {
      const m = nonZero(rng, -4, 5);
      const c = rng.int(-5, 8);
      const xs = [1, 2, 3];
      return {
        prompt: `The table gives x = 1, 2, 3 and y = ${xs.map((x) => m * x + c).join(", ")}. Find the law connecting y and x.`,
        options: options(`y = ${lin(m, c)}`, [`y = ${lin(c || 1, m)}`, `y = ${lin(m, c + m)}`, `y = ${lin(m + 1, c - 1)}`], (k) => `y = ${lin(m, c + k + 1)}`),
        steps: [`Gradient = change in y ÷ change in x = ${signed(m)}.`, `When x = 1, y = ${m + c}, so c = ${signed(c)}: y = ${lin(m, c)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(1, 6);
      return {
        prompt: `When y is plotted against x², a straight line of gradient ${a} cutting the y-axis at ${b} is obtained. Find the law.`,
        options: options(`y = ${a}x² + ${b}`, [`y = ${a}x + ${b}`, `y = ${b}x² + ${a}`, `y² = ${a}x + ${b}`], (k) => `y = ${a + k}x² + ${b}`),
        steps: [`Y = mX + c with Y = y and X = x².`, `y = ${a}x² + ${b}.`],
      };
    },
  ],
};

// ---------- Chapter 13: Flowcharts and programming ----------

const ch13: ExtraMakers = {
  "13|The flowchart": [
    fact([
      { q: "In a flowchart, a diamond shape shows a:", a: "decision (question)", w: ["start or stop", "calculation", "input or output"] },
      { q: "In a flowchart, an oval box shows:", a: "start or stop", w: ["a decision", "a calculation", "a loop counter"] },
      { q: "In a flowchart, a parallelogram shows:", a: "input or output", w: ["a decision", "start or stop", "a connector"] },
      { q: "In a flowchart, a rectangle shows:", a: "a process (calculation)", w: ["a decision", "start or stop", "input only"] },
    ]),
    (rng) => {
      const x = rng.int(2, 9);
      const a = rng.int(2, 5);
      const b = rng.int(1, 9);
      return {
        prompt: `A flowchart says: INPUT x → y = ${a}x + ${b} → IS y > 20? YES: PRINT "big"; NO: PRINT y. What is printed when x = ${x}?`,
        options: options(a * x + b > 20 ? "big" : String(a * x + b), [a * x + b > 20 ? String(a * x + b) : "big", String(x), String(a * x)], (k) => String(a * x + b + k)),
        steps: [`y = ${a} × ${x} + ${b} = ${a * x + b}.`, a * x + b > 20 ? `${a * x + b} > 20, so it prints "big".` : `${a * x + b} is not more than 20, so it prints ${a * x + b}.`],
      };
    },
  ],
  "13|The computer language": [
    fact([
      { q: "BASIC, FORTRAN and Python are examples of:", a: "high-level languages", w: ["machine code", "input devices", "operating systems"] },
      { q: "Machine language is written in:", a: "binary (0s and 1s)", w: ["English sentences", "hexadecimal only", "flowchart symbols"] },
      { q: "A program that turns a high-level program into machine code all at once is a:", a: "compiler", w: ["printer", "flowchart", "monitor"] },
    ]),
    fact([
      { q: "A translator that runs a program one line at a time is called an:", a: "interpreter", w: ["compiler", "assembler", "editor"] },
      { q: "Assembly language uses:", a: "short codes (mnemonics) like ADD and MOV", w: ["full English sentences", "only diagrams", "only decimal numbers"] },
    ]),
  ],
  "13|Computer programming statements": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      return {
        prompt: `What does this BASIC program print?\n10 LET A = ${a}\n20 LET B = ${b}\n30 LET C = A * B + A\n40 PRINT C`,
        options: options(String(a * b + a), [String(a * (b + a)), String(a + b), String(a * b)], (k) => String(a * b + a + k)),
        steps: [`C = ${a} × ${b} + ${a} = ${a * b + a}.`],
      };
    },
    fact([
      { q: "In BASIC, the statement that gives a value to a variable is:", a: "LET", w: ["PRINT", "GOTO", "END"] },
      { q: "In BASIC, which statement shows a result on the screen?", a: "PRINT", w: ["INPUT", "LET", "REM"] },
      { q: "In BASIC, REM is used for:", a: "remarks (comments) that the computer ignores", w: ["repeating a line", "removing a variable", "reading data"] },
    ]),
  ],
  "13|Flowchart language": [
    (rng) => {
      const n = rng.int(3, 7);
      let s = 0;
      for (let i = 1; i <= n; i++) s += i * i;
      return {
        prompt: `A flowchart sets S = 0 and I = 1, then repeats: S = S + I², I = I + 1, until I > ${n}. What is S at the end?`,
        options: options(String(s), [String((n * (n + 1)) / 2), String(s - n * n), String(n * n)], (k) => String(s + k)),
        steps: [`S = 1² + 2² + … + ${n}².`, `= ${s}.`],
      };
    },
    fact([
      { q: "In a flowchart, an arrow (flow line) shows:", a: "the order in which steps happen", w: ["a decision", "a calculation", "the answer"] },
      { q: "A small circle with a letter in a flowchart is a:", a: "connector", w: ["decision", "start box", "print box"] },
    ]),
  ],
  "13|Loops and counters": [
    (rng) => {
      const start = rng.int(1, 5);
      const step = rng.int(2, 4);
      const end = start + step * rng.int(3, 8);
      const times = Math.floor((end - start) / step) + 1;
      return {
        prompt: `A loop runs FOR K = ${start} TO ${end} STEP ${step}. How many times does it run?`,
        options: options(String(times), [String(times - 1), String(end - start), String(Math.floor(end / step))], (k) => String(times + k)),
        steps: [`K takes the values ${start}, ${start + step}, …, ${end}.`, `(${end} − ${start}) ÷ ${step} + 1 = ${times} times.`],
      };
    },
    (rng) => {
      const n = rng.int(4, 9);
      return {
        prompt: `P = 1; FOR K = 1 TO ${n}: P = P * 2; NEXT K. What is P after the loop?`,
        options: options(String(2 ** n), [String(2 * n), String(2 ** (n - 1)), String(n * n)], (k) => String(2 ** n + k)),
        steps: [`P is doubled ${n} times.`, `P = 2${"⁰¹²³⁴⁵⁶⁷⁸⁹"[n]} = ${2 ** n}.`],
      };
    },
  ],
};

// ---------- Chapter 14: Vectors I ----------

const ch14: ExtraMakers = {
  "14|Scalars and vectors": [
    fact([
      { q: "Which of these is a vector quantity?", a: "velocity", w: ["mass", "time", "temperature"] },
      { q: "Which of these is a scalar quantity?", a: "speed", w: ["displacement", "force", "acceleration"] },
      { q: "A vector has:", a: "both size (magnitude) and direction", w: ["size only", "direction only", "neither size nor direction"] },
      { q: "Which is a vector?", a: "a force of 10 N acting due east", w: ["a mass of 10 kg", "a time of 10 s", "a length of 10 m"] },
    ]),
    fact([
      { q: "Two vectors are equal if they have:", a: "the same magnitude and the same direction", w: ["the same magnitude only", "the same starting point", "the same direction only"] },
      { q: "The vector −a has:", a: "the same magnitude as a, opposite direction", w: ["magnitude 0", "twice the magnitude of a", "the same direction as a"] },
    ]),
  ],
  "14|Addition and subtraction of vectors": [
    (rng) => {
      const a = [rng.int(-6, 6), rng.int(-6, 6)];
      const b = [rng.int(-6, 6), rng.int(-6, 6)];
      const op = rng.pick(["+", "−"] as const);
      const r = op === "+" ? [a[0] + b[0], a[1] + b[1]] : [a[0] - b[0], a[1] - b[1]];
      return {
        prompt: `a = ${vec(a[0], a[1])} and b = ${vec(b[0], b[1])}. Find a ${op} b.`,
        options: options(vec(r[0], r[1]), [op === "+" ? vec(a[0] - b[0], a[1] - b[1]) : vec(a[0] + b[0], a[1] + b[1]), vec(b[0] - a[0], b[1] - a[1]), vec(r[1], r[0])], (k) => vec(r[0] + k, r[1])),
        steps: [`Work on i and j separately.`, `a ${op} b = ${vec(r[0], r[1])}.`],
      };
    },
    (rng) => {
      const a = [rng.int(-5, 5), rng.int(-5, 5)];
      const b = [rng.int(-5, 5), rng.int(-5, 5)];
      return {
        prompt: `A is ${pt(a[0], a[1])} and B is ${pt(b[0], b[1])}. Find the vector AB.`,
        options: options(vec(b[0] - a[0], b[1] - a[1]), [vec(a[0] - b[0], a[1] - b[1]), vec(a[0] + b[0], a[1] + b[1]), vec(b[1] - a[1], b[0] - a[0])], (k) => vec(b[0] - a[0] + k, b[1] - a[1])),
        steps: ["AB = OB − OA.", `= ${vec(b[0] - a[0], b[1] - a[1])}.`],
      };
    },
  ],
  "14|Multiplication of a vector by a scalar": [
    (rng) => {
      const a = [nonZero(rng, -5, 5), nonZero(rng, -5, 5)];
      const k = nonZero(rng, -4, 4);
      return {
        prompt: `a = ${vec(a[0], a[1])}. Find ${k === -1 ? "−" : k}a.`,
        options: options(vec(k * a[0], k * a[1]), [vec(k * a[0], a[1]), vec(a[0] + k, a[1] + k), vec(-k * a[0], -k * a[1])], (j) => vec(k * a[0] + j, k * a[1])),
        steps: [`Multiply each component by ${k}.`, `= ${vec(k * a[0], k * a[1])}.`],
      };
    },
    (rng) => {
      const a = [rng.int(1, 4), rng.int(1, 4)];
      const b = [rng.int(-4, 4), rng.int(-4, 4)];
      const m = rng.int(2, 3);
      const n = rng.int(2, 3);
      const r = [m * a[0] - n * b[0], m * a[1] - n * b[1]];
      return {
        prompt: `a = ${vec(a[0], a[1])} and b = ${vec(b[0], b[1])}. Find ${m}a − ${n}b.`,
        options: options(vec(r[0], r[1]), [vec(m * a[0] + n * b[0], m * a[1] + n * b[1]), vec(m * a[0] - b[0], m * a[1] - b[1]), vec(a[0] - n * b[0], a[1] - n * b[1])], (k) => vec(r[0] + k, r[1])),
        steps: [`${m}a = ${vec(m * a[0], m * a[1])}; ${n}b = ${vec(n * b[0], n * b[1])}.`, `${m}a − ${n}b = ${vec(r[0], r[1])}.`],
      };
    },
  ],
  "14|Position vectors": [
    (rng) => {
      const x = rng.int(-6, 6);
      const y = rng.int(-6, 6);
      return {
        prompt: `Write the position vector of P${pt(x, y)}.`,
        options: options(vec(x, y), [vec(y, x), vec(-x, -y), vec(x, -y)], (k) => vec(x + k, y)),
        steps: ["The position vector OP goes from the origin to P.", `OP = ${vec(x, y)}.`],
      };
    },
    (rng) => {
      const a = [rng.int(-6, 6) * 2, rng.int(-6, 6) * 2];
      const b = [rng.int(-6, 6) * 2, rng.int(-6, 6) * 2];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      return {
        prompt: `A and B have position vectors a = ${vec(a[0], a[1])} and b = ${vec(b[0], b[1])}. Find the position vector of the mid-point of AB.`,
        options: options(vec(m[0], m[1]), [vec(b[0] - a[0], b[1] - a[1]), vec((b[0] - a[0]) / 2, (b[1] - a[1]) / 2), vec(a[0] + b[0], a[1] + b[1])], (k) => vec(m[0] + k, m[1])),
        steps: ["Mid-point = ½(a + b).", `= ${vec(m[0], m[1])}.`],
      };
    },
  ],
  "14|Components of a vector in two dimensions": [
    (rng) => {
      const [x, y, r] = rng.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]);
      const sx = rng.pick([1, -1]);
      const sy = rng.pick([1, -1]);
      return {
        prompt: `Find the magnitude of ${vec(sx * x, sy * y)}.`,
        options: options(String(r), [String(x + y), String(r * r), String(Math.abs(x - y))], (k) => String(r + k)),
        steps: [`|v| = √(${x}² + ${y}²) = √${r * r}.`, `= ${r}.`],
      };
    },
    (rng) => {
      const F = rng.int(5, 20) * 2;
      const d = rng.pick([30, 60]);
      const cx = F * Math.cos((d * Math.PI) / 180);
      const cy = F * Math.sin((d * Math.PI) / 180);
      return {
        prompt: `A force of ${F} N acts at ${d}° to the positive x-axis. Find its x-component (to 2 d.p. where needed).`,
        options: options(`${num(cx, 2)} N`, [`${num(cy, 2)} N`, `${F} N`, `${num(F / 2 === cx ? F : F / 2, 2)} N`], (k) => `${num(cx + k, 2)} N`),
        steps: [`x-component = F cos θ = ${F} × cos ${d}°.`, `= ${num(cx, 2)} N.`],
      };
    },
  ],
  "14|Components of a vector in three dimensions": [
    (rng) => {
      const [x, y, z, r] = rng.pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9]]);
      return {
        prompt: `Find the magnitude of ${ijk(x, -y, z)}.`,
        options: options(String(r), [String(x + y + z), String(r * r), String(x + z - y)], (k) => String(r + k)),
        steps: [`√(${x}² + ${y}² + ${z}²) = √${r * r}.`, `= ${r}.`],
      };
    },
    (rng) => {
      const a = [rng.int(-4, 4), rng.int(-4, 4), rng.int(-4, 4)];
      const b = [rng.int(-4, 4), rng.int(-4, 4), rng.int(-4, 4)];
      return {
        prompt: `Find (${ijk(a[0], a[1], a[2])}) + (${ijk(b[0], b[1], b[2])}).`,
        options: options(ijk(a[0] + b[0], a[1] + b[1], a[2] + b[2]), [ijk(a[0] - b[0], a[1] - b[1], a[2] - b[2]), ijk(a[0] * b[0], a[1] * b[1], a[2] * b[2]), ijk(a[0] + b[0], a[1] + b[1], a[2] - b[2])], (k) => ijk(a[0] + b[0] + k, a[1] + b[1], a[2] + b[2])),
        steps: ["Add the i, j and k parts separately.", `= ${ijk(a[0] + b[0], a[1] + b[1], a[2] + b[2])}.`],
      };
    },
  ],
};

export const FM1_EXTRA_B: ExtraMakers = { ...ch8, ...ch9, ...ch10, ...ch11, ...ch12, ...ch13, ...ch14 };
