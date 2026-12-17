// src/lib/class-practice/syllabus/ss1-extra-reasoning.ts
// More kinds of question for SSS 1 Chapters 9–10 (logical reasoning) and
// 19–20 (statistics), so every section there has at least three.
import type { ExtraMakers } from "./extras";
import { num, options } from "./helpers";

const FOODS = ["Rice", "Beans", "Yam", "Garri", "Plantain", "Bread"];
const SUBJECTS = ["Maths", "English", "Biology", "Physics", "Chemistry", "Economics"];

const pickFour = <T>(answer: T, others: readonly T[]): [T, T, T, T] => [answer, ...others.slice(0, 3)] as [T, T, T, T];

// ---------- Chapter 9: Logical reasoning (1) ----------

const SYLLOGISMS = [
  { p1: "All doctors are graduates.", p2: "Ngozi is a doctor.", ok: "Ngozi is a graduate.", bad: ["Ngozi is not a graduate.", "All graduates are doctors.", "Ngozi is a teacher."] },
  { p1: "All birds have feathers.", p2: "A parrot is a bird.", ok: "A parrot has feathers.", bad: ["All animals with feathers are parrots.", "A parrot has no feathers.", "Some birds are not parrots, so they have no feathers."] },
  { p1: "No fish can live out of water for long.", p2: "A tilapia is a fish.", ok: "A tilapia cannot live out of water for long.", bad: ["A tilapia can live out of water for long.", "All animals in water are tilapia.", "No animal can live in water."] },
  { p1: "All prefects wear a badge.", p2: "Tunde does not wear a badge.", ok: "Tunde is not a prefect.", bad: ["Tunde is a prefect.", "All students wear a badge.", "Tunde is a class captain."] },
  { p1: "No square has five sides.", p2: "Shape K has five sides.", ok: "Shape K is not a square.", bad: ["Shape K is a square.", "All shapes have five sides.", "Shape K has four sides."] },
];

const INVALID = [
  { p1: "All footballers are fit.", p2: "Emeka is fit.", c: "Emeka is a footballer." },
  { p1: "All mangoes are fruits.", p2: "An orange is a fruit.", c: "An orange is a mango." },
  { p1: "All engineers can use a calculator.", p2: "Halima can use a calculator.", c: "Halima is an engineer." },
  { p1: "All goats eat grass.", p2: "A cow eats grass.", c: "A cow is a goat." },
];

const NOT_STATEMENTS = ["Close the door.", "Are you coming to school today?", "What a beautiful day!", "Please pass the chalk.", "Who is the class captain?"];
const STATEMENTS = ["Lagos is in Nigeria.", "7 is an even number.", "A triangle has three sides.", "Water boils at 100 °C at sea level.", "2 + 3 = 6.", "The sun rises in the east."];

const TRUTHS = [
  { s: "Abuja is the capital of Nigeria.", v: "True" },
  { s: "A square has five sides.", v: "False" },
  { s: "Every prime number is odd.", v: "False" },
  { s: "The sum of the angles of a triangle is 180°.", v: "True" },
  { s: "√49 = 7.", v: "True" },
  { s: "0.5 is greater than 0.45.", v: "True" },
  { s: "A week has 8 days.", v: "False" },
  { s: "Every rectangle is a square.", v: "False" },
];

const NEG_ALL = [
  { s: "All students passed the test.", why: "It is false as soon as one student did not pass.", n: "Some students did not pass the test.", bad: ["No student passed the test.", "All students failed the test.", "Some students passed the test."] },
  { s: "All the buses are full.", why: "It is false as soon as one bus is not full.", n: "Some of the buses are not full.", bad: ["None of the buses is full.", "All the buses are empty.", "Some of the buses are full."] },
  { s: "Some boys play football.", why: "It is false only when no boy at all plays football.", n: "No boy plays football.", bad: ["Some boys do not play football.", "All boys play football.", "All boys do not like football."] },
  { s: "Every member came to the meeting.", why: "It is false as soon as one member stayed away.", n: "At least one member did not come to the meeting.", bad: ["No member came to the meeting.", "Every member missed the meeting.", "Some members came to the meeting."] },
];

const ch9: ExtraMakers = {
  "9|Meaning of logic and logical conclusions": [
    (rng) => {
      const s = rng.pick(SYLLOGISMS);
      return {
        prompt: `Premise 1: ${s.p1}\nPremise 2: ${s.p2}\nWhich conclusion follows?`,
        options: pickFour(s.ok, s.bad),
        steps: ["A valid conclusion must follow from both premises together.", `So: ${s.ok}`],
      };
    },
    (rng) => {
      const s = rng.pick(INVALID);
      return {
        prompt: `Premise 1: ${s.p1}\nPremise 2: ${s.p2}\nConclusion: ${s.c}\nIs the conclusion valid?`,
        options: ["No: the premises do not force it", "Yes: it follows from the premises", "Yes, because premise 2 is true", "No, because premise 1 is false"],
        steps: [`Premise 1 says every one in the first group is in the second group. It does not say only they are.`, `So being in the second group does not prove "${s.c.replace(/\.$/, "")}". The conclusion is not valid.`],
        tip: "\"All A are B\" does NOT mean \"All B are A\".",
      };
    },
  ],
  "9|Simple statements": [
    (rng) => {
      const answer = rng.pick(NOT_STATEMENTS);
      const others = rng.shuffle(STATEMENTS).slice(0, 3);
      return {
        prompt: "Which of these is NOT a statement in logic?",
        options: pickFour(answer, others),
        steps: ["A statement is a sentence that is either true or false, but not both.", `"${answer}" is a command, question or exclamation, so it cannot be true or false.`],
      };
    },
  ],
  "9|True and false statements (truth values)": [
    (rng) => {
      const t = rng.pick(TRUTHS);
      return {
        prompt: `What is the truth value of the statement: "${t.s}"?`,
        options: [t.v, t.v === "True" ? "False" : "True", "Both true and false", "It has no truth value"],
        steps: ["Every statement has exactly one truth value: true (T) or false (F).", `"${t.s}" is ${t.v.toLowerCase()}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(10, 30);
      return {
        prompt: `"x + ${a} = ${b}" is called an open sentence. For which value of x is it a true statement?`,
        options: options(String(b - a), [String(b + a), String(b), String(a)], (k) => String(b - a + k)),
        steps: ["An open sentence has an unknown, so it is neither true nor false until the unknown is replaced.", `x = ${b - a} makes it true: ${b - a} + ${a} = ${b}.`],
      };
    },
  ],
  "9|Negation of statements": [
    (rng) => {
      const s = rng.pick(NEG_ALL);
      return {
        prompt: `What is the negation of: "${s.s}"?`,
        options: pickFour(s.n, s.bad),
        steps: ["The negation must be true exactly when the statement is false.", `${s.why} So the negation is: "${s.n}"`],
        tip: "The negation of \"All … are …\" is \"Some … are not …\", not \"None …\".",
      };
    },
  ],
  "9|Truth tables": [
    (rng) => {
      const op = rng.pick([
        { s: "p ∨ q", n: 3, why: "p ∨ q is false only when both are false" },
        { s: "p ∧ q", n: 1, why: "p ∧ q is true only when both are true" },
        { s: "p → q", n: 3, why: "p → q is false only when p is true and q is false" },
        { s: "p ↔ q", n: 2, why: "p ↔ q is true when p and q have the same truth value" },
        { s: "~p ∧ q", n: 1, why: "~p ∧ q is true only when p is false and q is true" },
      ]);
      return {
        prompt: `In a truth table for two statements p and q there are 4 rows. In how many rows is ${op.s} true?`,
        options: options(String(op.n), ["4", "0", String(4 - op.n)], (k) => String((op.n + k) % 5)),
        steps: [`Remember: ${op.why}.`, `So ${op.s} is true in ${op.n} of the 4 rows.`],
      };
    },
  ],
  "9|Logical reasoning in real-life situations": [
    (rng) => {
      const c = rng.pick([
        { r: "If it rains, the match is cancelled.", f: "The match was not cancelled.", ok: "It did not rain.", no: "It rained." },
        { r: "If Bola studies hard, she passes the exam.", f: "Bola did not pass the exam.", ok: "Bola did not study hard.", no: "Bola studied hard." },
        { r: "If the light is red, the cars stop.", f: "The cars did not stop.", ok: "The light was not red.", no: "The light was red." },
      ]);
      return {
        prompt: `${c.r} ${c.f} What can you conclude?`,
        options: [c.ok, c.no, "Nothing at all can be concluded.", "The rule is false."],
        steps: ["The rule is p → q. We are told q is false.", "If p were true, q would be true. So p must be false.", `Conclusion: ${c.ok}`],
        tip: "p → q and ~q give ~p.",
      };
    },
    (rng) => {
      const c = rng.pick([
        { r: "If a shape is a square, it has four sides.", f: "Shape T has four sides.", bad: "Shape T is a square." },
        { r: "If Musa is in Kano, he is in Nigeria.", f: "Musa is in Nigeria.", bad: "Musa is in Kano." },
        { r: "If a number ends in 0, it is even.", f: "The number 14 is even.", bad: "The number 14 ends in 0." },
      ]);
      return {
        prompt: `${c.r} ${c.f} Is it right to conclude: "${c.bad}"?`,
        options: ["No: q being true does not make p true", "Yes: it follows from the rule", "Yes, because the rule is true", "No, because the rule is false"],
        steps: ["The rule is p → q. Knowing q is true tells us nothing certain about p.", `So "${c.bad}" does not follow.`],
      };
    },
  ],
};

// ---------- Chapter 10: Logical reasoning (2) ----------

const ch10: ExtraMakers = {
  "10|Compound statements and logical connectives": [
    (rng) => {
      const c = rng.pick([
        { s: "Ade is tall and Ade is strong.", sym: "p ∧ q", name: "conjunction (and)" },
        { s: "I will eat rice or I will eat beans.", sym: "p ∨ q", name: "disjunction (or)" },
        { s: "If you work hard, then you will succeed.", sym: "p → q", name: "implication (if … then)" },
        { s: "A triangle is equilateral if and only if all its sides are equal.", sym: "p ↔ q", name: "bi-implication (if and only if)" },
      ]);
      const all = ["conjunction (and)", "disjunction (or)", "implication (if … then)", "bi-implication (if and only if)"];
      return {
        prompt: `Which connective joins the compound statement: "${c.s}"?`,
        options: pickFour(c.name, all.filter((x) => x !== c.name)),
        steps: [`The key words show the connective: ${c.name}.`, `In symbols: ${c.sym}.`],
      };
    },
  ],
  "10|Tautology and contradiction": [
    (rng) => {
      const c = rng.pick([
        { s: "p ∧ ~p", a: "A contradiction", why: "p and ~p are never both true, so every row is F" },
        { s: "p ∨ ~p", a: "A tautology", why: "one of p and ~p is always true, so every row is T" },
        { s: "(p ∧ q) → p", a: "A tautology", why: "whenever p ∧ q is true, p is true; so no row is T → F" },
        { s: "p → (p ∨ q)", a: "A tautology", why: "whenever p is true, p ∨ q is true; so no row is T → F" },
        { s: "~(p ∨ ~p)", a: "A contradiction", why: "p ∨ ~p is always true, so its negation is always false" },
      ]);
      const all = ["A tautology", "A contradiction", "Neither", "A simple statement"];
      return {
        prompt: `Is ${c.s} a tautology, a contradiction or neither?`,
        options: pickFour(c.a, all.filter((x) => x !== c.a)),
        steps: [`Make its truth table: ${c.why}.`, `So ${c.s} is ${c.a.toLowerCase()}.`],
        tip: "Tautology: T in every row. Contradiction: F in every row.",
      };
    },
    (rng) => {
      const c = rng.pick([
        { s: "p ∧ q", t: 1 },
        { s: "p ∨ q", t: 3 },
        { s: "p → q", t: 3 },
      ]);
      return {
        prompt: `Why is ${c.s} neither a tautology nor a contradiction?`,
        options: [
          `It is true in ${c.t} row${c.t === 1 ? "" : "s"} and false in ${4 - c.t}`,
          "It is true in every row",
          "It is false in every row",
          "It has no truth table",
        ],
        steps: ["A tautology is true in all 4 rows; a contradiction is false in all 4.", `${c.s} is true in ${c.t} and false in ${4 - c.t}, so it is neither.`],
      };
    },
  ],
};

// ---------- Chapters 19 and 20: Statistics ----------

const ch19: ExtraMakers = {
  "19|Data: types and collection": [
    (rng) => {
      const c = rng.pick([
        { d: "the colours of cars in a car park", a: "Qualitative" },
        { d: "the blood groups of students", a: "Qualitative" },
        { d: "the states of origin of a class", a: "Qualitative" },
        { d: "the ages of teachers in a school", a: "Quantitative" },
        { d: "the scores in a mathematics test", a: "Quantitative" },
        { d: "the prices of phones in a shop", a: "Quantitative" },
      ]);
      return {
        prompt: `What kind of data is this: ${c.d}?`,
        options: [c.a, c.a === "Qualitative" ? "Quantitative" : "Qualitative", "Both", "Neither"],
        steps: ["Quantitative data is numbers you count or measure. Qualitative data is a quality or category.", `${c.d.charAt(0).toUpperCase()}${c.d.slice(1)}: ${c.a.toLowerCase()}.`],
      };
    },
  ],
  "19|Frequency distribution tables": [
    (rng) => {
      const xs = [1, 2, 3, 4, 5];
      const fs = xs.map(() => rng.int(2, 12));
      const total = fs.reduce((a, b) => a + b, 0);
      return {
        prompt: `A frequency table shows the number of books read by students. Books: ${xs.join(", ")}; frequencies: ${fs.join(", ")}. How many students were asked?`,
        options: options(String(total), [String(xs.reduce((a, b) => a + b, 0)), String(Math.max(...fs)), String(fs.reduce((a, f, i) => a + f * xs[i], 0))], (k) => String(total + k)),
        steps: ["Each frequency counts students, so add the frequencies.", `${fs.join(" + ")} = ${total}.`],
        tip: "Σf counts the people. Σfx counts the books.",
      };
    },
  ],
  "19|Line graphs and bar charts": [
    (rng) => {
      const subs = rng.shuffle(SUBJECTS).slice(0, 4);
      const vals = subs.map(() => rng.int(2, 12) * 5);
      const total = vals.reduce((a, b) => a + b, 0);
      const i = rng.int(0, 3);
      const pct = (vals[i] / total) * 100;
      return {
        prompt: `A bar chart shows how many students chose each subject: ${subs.map((s, k) => `${s} ${vals[k]}`).join(", ")}. What percentage chose ${subs[i]}, to 1 decimal place?`,
        options: options(`${num(pct, 1)}%`, [`${vals[i]}%`, `${num(100 / 4, 1)}%`, `${num((vals[i] / Math.max(...vals)) * 100, 1)}%`], (k) => `${num(pct + k, 1)}%`),
        steps: [`Total = ${vals.join(" + ")} = ${total}.`, `${subs[i]}: ${vals[i]} ÷ ${total} × 100 = ${num(pct, 1)}%.`],
      };
    },
  ],
};

const ch20: ExtraMakers = {
  "20|Pie charts: finding the angles": [
    (rng) => {
      const x = 40;
      const [f1, f2, f3] = rng.shuffle(FOODS).slice(0, 3);
      return {
        prompt: `In a pie chart, the angles for ${f1}, ${f2} and ${f3} are 2x, 3x and 4x, and they fill the whole circle. Find the angle for ${f3}.`,
        options: options(`${4 * x}°`, [`${x}°`, `${3 * x}°`, `${(4 * 360) / 100}°`], (k) => `${4 * x + 10 * k}°`),
        steps: ["The angles of a pie chart add up to 360°.", `2x + 3x + 4x = 9x = 360°, so x = ${x}°.`, `${f3}: 4x = ${4 * x}°.`],
      };
    },
    (rng) => {
      const total = rng.pick([40, 60, 72, 90, 120]);
      const step = 360 / total;
      const f = rng.int(2, Math.floor(total / 4));
      const ang = f * step;
      return {
        prompt: `In a survey of ${total} people, ${f} chose Garri. What angle should Garri have in a pie chart?`,
        options: options(`${num(ang, 1)}°`, [`${f}°`, `${num((f / 100) * 360, 1)}°`, `${num(ang / 2, 1)}°`], (k) => `${num(ang + 6 * k, 1)}°`),
        steps: ["Angle = frequency ÷ total × 360°.", `${f} ÷ ${total} × 360° = ${num(ang, 1)}°.`],
      };
    },
  ],
  "20|Pie charts: reading and interpreting": [
    (rng) => {
      const total = rng.pick([180, 240, 360, 480, 720]);
      const angle = rng.pick([30, 45, 60, 90, 120]);
      const n = (angle / 360) * total;
      return {
        prompt: `A pie chart shows how ${total} students travel to school. The sector for "Walk" has an angle of ${angle}°. How many students walk?`,
        options: options(String(n), [String(angle), String(total - n), String((angle / 100) * total)], (k) => String(n + 10 * k)),
        steps: [`Students = angle ÷ 360° × total.`, `${angle} ÷ 360 × ${total} = ${n}.`],
      };
    },
    (rng) => {
      const angle = rng.pick([36, 54, 72, 90, 108, 144, 180]);
      const n = rng.pick([6, 9, 12, 15, 18, 24]);
      const total = (n * 360) / angle;
      return {
        prompt: `In a pie chart, ${n} pupils are shown by a sector of ${angle}°. How many pupils does the whole pie chart show?`,
        options: options(num(total), [num(angle / n), num(360 / n), num(n * 4)], (k) => num(total + 5 * k)),
        steps: [`${angle}° stands for ${n} pupils, so 1° stands for ${n}/${angle} pupils.`, `360° stands for ${n} × 360 ÷ ${angle} = ${num(total)} pupils.`],
      };
    },
  ],
  "20|Frequency polygon": [
    (rng) => {
      const lo = rng.pick([10, 20, 30, 40]);
      const w = rng.pick([5, 10]);
      const k = 5;
      const mids = Array.from({ length: k }, (_, i) => lo + w * i + (w - 1) / 2);
      return {
        prompt: `Classes of a frequency table are ${lo}–${lo + w - 1}, ${lo + w}–${lo + 2 * w - 1}, … up to ${lo + (k - 1) * w}–${lo + k * w - 1}. A frequency polygon is closed at the axis at the mid-point of an empty class each end. What are those two end mid-points?`,
        options: options(`${num(mids[0] - w)} and ${num(mids[k - 1] + w)}`, [`${num(mids[0])} and ${num(mids[k - 1])}`, `${lo} and ${lo + k * w - 1}`, `${lo - w} and ${lo + k * w}`], (j) => `${num(mids[0] - w - j)} and ${num(mids[k - 1] + w + j)}`),
        steps: [`The first class mid-point is ${num(mids[0])}; the class before it has mid-point ${num(mids[0])} − ${w} = ${num(mids[0] - w)}.`, `The last mid-point is ${num(mids[k - 1])}; the class after has ${num(mids[k - 1] + w)}.`, "The polygon starts and ends on the axis (frequency 0) at these points."],
      };
    },
  ],
};

export const SS1_EXTRA_REASONING: ExtraMakers = { ...ch9, ...ch10, ...ch19, ...ch20 };
