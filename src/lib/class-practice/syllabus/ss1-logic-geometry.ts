// src/lib/class-practice/syllabus/ss1-logic-geometry.ts
// SSS 1 Chapters 9–14 (New Concept Mathematics SS 1, second term): logical
// reasoning (1) and (2), basic constructions, quadrilaterals and loci, and
// the basic theorems on triangles, polygons, parallelograms and intercepts.
import type { Rng } from "@/lib/curriculum/types";
import {
  crossingLinesFigure,
  divideLineFigure,
  interceptFigure,
  isoscelesFigure,
  lineAnglesFigure,
  midpointFigure,
  parallelogramFigure,
  polygonCornerFigure,
  regularPolygonFigure,
  rightTriangleFigure,
  sasPairFigure,
  triangleAnglesFigure,
} from "@/lib/geometry/theorem-figures";
import {
  ANGLE_135_STAGES,
  angle135Figure,
  bisectorPointFigure,
  perpendicularFigure,
  quadAnglesFigure,
  rectangleFigure,
  rhombusFigure,
  singleAngleFigure,
  transversalFigure,
  twoPointsFigure,
  twoSidesFigure,
} from "@/lib/geometry/construction-figures";
import { circleRadiusFigure } from "@/lib/geometry/mensuration-figures";
import { frac, num, options } from "./helpers";
import { SS2_LOGIC } from "./ss2-reasoning";
import type { BoardWorking } from "@/lib/past-questions/types";
import type { MadeQuestion, SyllabusChapter } from "./types";

const TF = (b: boolean) => (b ? "True" : "False");

/** Short facts with a known truth value, built from fresh numbers. */
function fact(rng: Rng): { text: string; value: boolean; why: string } {
  const kind = rng.int(0, 4);
  if (kind === 0) {
    const n = rng.int(11, 60);
    const prime = n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
    return {
      text: `${n} is a prime number`,
      value: prime,
      why: prime
        ? `${n} has no factors other than 1 and itself.`
        : `${n} has a factor other than 1 and itself, so it is not prime.`,
    };
  }
  if (kind === 1) {
    const n = rng.int(10, 99);
    return {
      text: `${n} is an even number`,
      value: n % 2 === 0,
      why: `${n} ${n % 2 === 0 ? "is" : "is not"} divisible by 2.`,
    };
  }
  if (kind === 2) {
    const a = rng.int(3, 12);
    const b = rng.int(3, 12);
    const shown = a * b + (rng.next() < 0.5 ? 0 : rng.pick([-2, -1, 1, 2]));
    return { text: `${a} × ${b} = ${shown}`, value: shown === a * b, why: `${a} × ${b} is actually ${a * b}.` };
  }
  if (kind === 3) {
    const n = rng.int(2, 15);
    const shown = n * n + (rng.next() < 0.5 ? 0 : 1);
    return {
      text: `${shown} is a perfect square`,
      value: shown === n * n,
      why: shown === n * n ? `${shown} = ${n}².` : `${shown} lies between ${n}² and ${n + 1}².`,
    };
  }
  const n = rng.int(12, 90);
  const d = rng.pick([3, 4, 5, 6, 9]);
  return { text: `${n} is divisible by ${d}`, value: n % d === 0, why: `${n} ÷ ${d} = ${num(n / d, 2)}.` };
}

const SYLLOGISMS = [
  {
    a: "All traders in the market sell food",
    b: "Musa is a trader in the market",
    c: "Musa sells food",
    wrong: ["All food sellers are traders", "Musa does not sell food", "Only Musa sells food"],
  },
  {
    a: "Every square is a rectangle",
    b: "ABCD is a square",
    c: "ABCD is a rectangle",
    wrong: ["Every rectangle is a square", "ABCD is not a rectangle", "ABCD is a triangle"],
  },
  {
    a: "All prime numbers greater than 2 are odd",
    b: "29 is a prime number greater than 2",
    c: "29 is odd",
    wrong: ["All odd numbers are prime", "29 is even", "29 is not prime"],
  },
  {
    a: "No student who is absent can write the test",
    b: "Chidi is absent",
    c: "Chidi cannot write the test",
    wrong: ["Chidi will write the test", "All students are absent", "Chidi is not a student"],
  },
  {
    a: "All metals conduct electricity",
    b: "Copper is a metal",
    c: "Copper conducts electricity",
    wrong: [
      "Everything that conducts electricity is a metal",
      "Copper does not conduct electricity",
      "Only copper conducts electricity",
    ],
  },
  {
    a: "Every pupil in JSS 3 writes BECE",
    b: "Funmi is in JSS 3",
    c: "Funmi writes BECE",
    wrong: ["Everyone who writes BECE is Funmi", "Funmi does not write BECE", "BECE is written only in JSS 1"],
  },
] as const;

const NEGATIONS = [
  {
    s: "The door is open.",
    n: "The door is not open.",
    w: ["The door is closed and locked.", "The window is open.", "The door is open."],
  },
  {
    s: "All the students passed.",
    n: "Not all the students passed.",
    w: ["All the students failed.", "No student passed.", "Some students passed."],
  },
  {
    s: "Some boys play football.",
    n: "No boy plays football.",
    w: ["Some boys do not play football.", "All boys play football.", "Some girls play football."],
  },
  {
    s: "Bisi is taller than Ada.",
    n: "Bisi is not taller than Ada.",
    w: ["Ada is taller than Bisi.", "Bisi is shorter than Ada.", "Bisi is as tall as Ada."],
  },
  {
    s: "Every triangle has three sides.",
    n: "Not every triangle has three sides.",
    w: ["No triangle has three sides.", "Every triangle has four sides.", "Some triangles have three sides."],
  },
  {
    s: "x is greater than 5.",
    n: "x is not greater than 5 (x ≤ 5).",
    w: ["x is less than 5 (x < 5).", "x is greater than 6.", "x is equal to 5 only."],
  },
] as const;

const COMPOUNDS = [
  { p: "Kemi is a doctor", q: "Kemi lives in Ibadan" },
  { p: "it is raining", q: "the match is postponed" },
  { p: "the number x is even", q: "x is greater than 10" },
  { p: "Obi plays chess", q: "Obi plays draughts" },
  { p: "the light is on", q: "the fan is working" },
] as const;

const FORMS: readonly { sym: string; words: (p: string, q: string) => string; name: string }[] = [
  { sym: "p ∧ q", words: (p, q) => `${p} and ${q}`, name: "conjunction" },
  { sym: "p ∨ q", words: (p, q) => `${p} or ${q}`, name: "disjunction" },
  { sym: "p ⇒ q", words: (p, q) => `if ${p}, then ${q}`, name: "implication" },
  { sym: "p ⇔ q", words: (p, q) => `${p} if and only if ${q}`, name: "bi-implication" },
  { sym: "~p ∧ q", words: (p, q) => `it is not true that ${p}, and ${q}`, name: "conjunction" },
  { sym: "p ∧ ~q", words: (p, q) => `${p} and it is not true that ${q}`, name: "conjunction" },
];

function compoundTruth(rng: Rng, op: "∧" | "∨" | "⇒" | "⇔"): MadeQuestion {
  const a = fact(rng);
  let b = fact(rng);
  while (b.text === a.text) b = fact(rng);
  const v =
    op === "∧"
      ? a.value && b.value
      : op === "∨"
        ? a.value || b.value
        : op === "⇒"
          ? !a.value || b.value
          : a.value === b.value;
  const word = { "∧": "and", "∨": "or", "⇒": "if … then", "⇔": "if and only if" }[op];
  const text =
    op === "⇒"
      ? `If ${a.text}, then ${b.text}`
      : op === "⇔"
        ? `${a.text} if and only if ${b.text}`
        : `${a.text} ${word} ${b.text}`;
  const rule = {
    "∧": "p ∧ q is true only when both parts are true.",
    "∨": "p ∨ q is false only when both parts are false.",
    "⇒": "p ⇒ q is false only when p is true and q is false.",
    "⇔": "p ⇔ q is true when both parts have the same truth value.",
  }[op];
  return {
    prompt: `Find the truth value of the compound statement: "${text}."`,
    options: [TF(v), TF(!v), "It is not a statement", "It cannot be decided"],
    steps: [
      `p: ${a.text}. ${a.why} So p is ${TF(a.value)}.`,
      `q: ${b.text}. ${b.why} So q is ${TF(b.value)}.`,
      rule,
      `So the statement is ${TF(v)}.`,
    ],
  };
}

export const SS1_LOGIC_1: SyllabusChapter = {
  n: 9,
  title: "Logical reasoning (1)",
  term: 2,
  world: "solar-lab",
  sections: [
    {
      title: "Meaning of logic and logical conclusions",
      makers: [
        (rng) => {
          const s = rng.pick(SYLLOGISMS);
          return {
            prompt: `Premise 1: ${s.a}. Premise 2: ${s.b}. Which conclusion follows logically?`,
            options: [s.c, s.wrong[0], s.wrong[1], s.wrong[2]],
            steps: [
              "Logic draws a conclusion that must be true whenever the premises are true.",
              `${s.b}, and ${s.a.charAt(0).toLowerCase()}${s.a.slice(1)}.`,
              `So: ${s.c}.`,
            ],
            tip: "Do not turn 'All A are B' round into 'All B are A'. That is the commonest trap.",
          };
        },
      ],
    },
    {
      title: "Simple statements",
      makers: [
        (rng) => {
          const f = fact(rng);
          const not = rng.shuffle([
            "Close the window.",
            "Is the shop open?",
            "What a sweet song!",
            "Please come early.",
            "x + 4 = 9",
            "Where is the bus stop?",
          ]);
          return {
            prompt: "Which of these is a simple statement (a sentence that is either true or false)?",
            options: [`${f.text.charAt(0).toUpperCase()}${f.text.slice(1)}.`, not[0], not[1], not[2]],
            steps: [
              "A statement is a sentence that is either true or false, but not both.",
              "Commands, questions and exclamations are neither true nor false.",
              "An open sentence like x + 4 = 9 depends on x, so it is not a statement until x is known.",
            ],
          };
        },
        (rng) => {
          const c = rng.pick(COMPOUNDS);
          const simple = `${c.p.charAt(0).toUpperCase()}${c.p.slice(1)}.`;
          return {
            prompt: "Which of these is a simple (not compound) statement?",
            options: [
              simple,
              `${c.p.charAt(0).toUpperCase()}${c.p.slice(1)} and ${c.q}.`,
              `If ${c.p}, then ${c.q}.`,
              `${c.p.charAt(0).toUpperCase()}${c.p.slice(1)} or ${c.q}.`,
            ],
            steps: [
              "A simple statement makes one claim.",
              "Joining claims with and, or, if … then makes a compound statement.",
            ],
          };
        },
      ],
    },
    {
      title: "True and false statements (truth values)",
      makers: [
        (rng) => {
          const f = fact(rng);
          return {
            prompt: `What is the truth value of the statement "${f.text}"?`,
            options: [TF(f.value), TF(!f.value), "Both true and false", "It is not a statement"],
            steps: [f.why, `So the statement is ${TF(f.value)}.`],
          };
        },
      ],
    },
    {
      title: "Negation of statements",
      makers: [
        (rng) => {
          const n = rng.pick(NEGATIONS);
          return {
            prompt: `What is the negation of "${n.s}"?`,
            options: [n.n, n.w[0], n.w[1], n.w[2]],
            steps: ["The negation ~p must be true exactly when p is false.", `So ~p: ${n.n}`],
            tip: "The negation of 'all' is 'not all' (some are not), and the negation of 'some' is 'none'.",
          };
        },
        (rng) => {
          const f = fact(rng);
          return {
            prompt: `p: ${f.text}. What is the truth value of ~p?`,
            options: [TF(!f.value), TF(f.value), "~p has no truth value", "Same as p"],
            steps: [`${f.why} So p is ${TF(f.value)}.`, `~p has the opposite truth value, so ~p is ${TF(!f.value)}.`],
          };
        },
      ],
    },
    {
      title: "Truth tables",
      makers: [
        (rng) => {
          const n = rng.int(1, 5);
          return {
            prompt: `How many rows does a truth table for ${n} simple statement${n > 1 ? "s" : ""} need?`,
            options: options(String(2 ** n), [String(2 * n), String(n * n), String(2 ** n + 1)], (k) =>
              String(2 ** n + 2 * k),
            ),
            steps: [
              "Each simple statement can be T or F, so each one doubles the number of rows.",
              `Rows = 2${n > 1 ? `^${n}` : ""} = ${2 ** n}.`,
            ],
          };
        },
        (rng) => {
          const e = rng.pick([
            { t: "~p", f: (p: boolean) => !p },
            { t: "~(~p)", f: (p: boolean) => p },
            { t: "p ∧ ~p", f: () => false },
            { t: "p ∨ ~p", f: () => true },
          ]);
          const col = [true, false].map((p) => (e.f(p) ? "T" : "F")).join(", ");
          const all = ["F, T", "T, F", "T, T", "F, F"];
          return {
            prompt: `In a truth table with p = T, F (in that order), what is the column for ${e.t}?`,
            options: [col, ...all.filter((x) => x !== col)] as [string, string, string, string],
            steps: [
              `p = T gives ${e.t} = ${e.f(true) ? "T" : "F"}.`,
              `p = F gives ${e.t} = ${e.f(false) ? "T" : "F"}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Logical reasoning in real-life situations",
      makers: [
        (rng) => {
          const rows = rng.shuffle([
            {
              r: "If it rains, the football match is cancelled. It rains.",
              c: "The match is cancelled.",
              w: ["The match is played.", "It did not rain.", "Nothing can be said."],
            },
            {
              r: "If NEPA takes the light, we use the generator. NEPA has taken the light.",
              c: "We use the generator.",
              w: ["We do not use the generator.", "NEPA did not take the light.", "The generator is faulty."],
            },
            {
              r: "If a student scores 50 or more, the student passes. Ngozi scored 64.",
              c: "Ngozi passes.",
              w: ["Ngozi fails.", "Ngozi scored below 50.", "Nothing can be said."],
            },
            {
              r: "If a number ends in 0, it is divisible by 10. The number 730 ends in 0.",
              c: "730 is divisible by 10.",
              w: ["730 is not divisible by 10.", "730 is odd.", "Nothing can be said."],
            },
          ]);
          const x = rows[0];
          return {
            prompt: `${x.r} What can we conclude?`,
            options: [x.c, x.w[0], x.w[1], x.w[2]],
            steps: ["The rule has the form 'if p, then q', and p has happened.", `So q follows: ${x.c}`],
            tip: "If p ⇒ q and p is true, then q must be true.",
          };
        },
      ],
    },
  ],
};

export const SS1_LOGIC_2: SyllabusChapter = {
  n: 10,
  title: "Logical reasoning (2)",
  term: 2,
  world: "solar-lab",
  sections: [
    {
      title: "Compound statements and logical connectives",
      makers: [
        (rng) => {
          const c = rng.pick(COMPOUNDS);
          const f = rng.pick(FORMS);
          const others = rng.shuffle(FORMS.filter((x) => x.sym !== f.sym)).slice(0, 3);
          return {
            prompt: `p: ${c.p}. q: ${c.q}. Write "${f.words(c.p, c.q)}" in symbols.`,
            options: [f.sym, others[0].sym, others[1].sym, others[2].sym],
            steps: [
              "Connectives: 'and' is ∧, 'or' is ∨, 'not' is ~, 'if … then' is ⇒, 'if and only if' is ⇔.",
              `So the statement is ${f.sym}, a ${f.name}.`,
            ],
          };
        },
        (rng) => {
          const c = rng.pick(COMPOUNDS);
          const f = rng.pick(FORMS.slice(0, 4));
          const others = FORMS.slice(0, 4).filter((x) => x.sym !== f.sym);
          return {
            prompt: `p: ${c.p}. q: ${c.q}. Write ${f.sym} in words.`,
            options: [f.words(c.p, c.q), ...others.map((o) => o.words(c.p, c.q))] as [string, string, string, string],
            steps: [`${f.sym} is a ${f.name}.`, `In words: ${f.words(c.p, c.q)}.`],
          };
        },
      ],
    },
    {
      title: "Conjunction and disjunction",
      makers: [(rng) => compoundTruth(rng, "∧"), (rng) => compoundTruth(rng, "∨"), ...SS2_LOGIC.sections[1].makers],
    },
    {
      title: "Implication and bi-implication",
      makers: [(rng) => compoundTruth(rng, "⇒"), (rng) => compoundTruth(rng, "⇔"), ...SS2_LOGIC.sections[2].makers],
    },
    {
      title: "Tautology and contradiction",
      makers: [...SS2_LOGIC.sections[3].makers],
    },
  ],
};

// ---------- Constructions ----------

const CONSTRUCTIBLE = [15, 22.5, 30, 45, 60, 67.5, 75, 90, 105, 120, 135, 150];
const NOT_CONSTRUCTIBLE = [20, 25, 35, 40, 50, 55, 70, 80, 100, 110, 130, 140];

/** The 135° construction in short, one line per compass move (same order as ANGLE_135_STAGES). */
const STEPS_135 = [
  "Draw the line AB and mark O on it.",
  "With centre O, draw arcs to cut OA at P and OB at Q.",
  "With centres P and Q, draw wider arcs to meet at Y.",
  "Join OY, making ∠AOY = 90°.",
  "With centre O, draw an arc from Q to cut OY at R.",
  "With centres Q and R, draw equal arcs to meet at Z.",
  "Join OZ, making ∠AOZ = 135°.",
] as const;

/** The 135° construction laid out the way it is written in the exercise book. */
export const BOARD_135: BoardWorking = {
  kind: "table",
  headers: ["Construction", "Angle"],
  rows: [
    { c: ["1. Draw AB, mark O", ""] },
    { c: ["2. Arc, centre O → P, Q", ""] },
    { c: ["3. Arcs from P, Q → Y", ""] },
    { c: ["4. Join OY", "∠AOY = 90°"] },
    { c: ["5. Arc, centre O → R", "∠YOB = 90°"] },
    { c: ["6. Arcs from Q, R → Z", ""] },
    { c: ["7. Join OZ", "∠YOZ = 45°"] },
    { c: ["∠AOZ = 90° + 45°", "135°"], line: true, answer: true },
  ],
  note: "Leave every arc showing. 135° = 90° + 45°: a right angle, plus half of the right angle on the other side of OY.",
};

/** "What is the next step?" while constructing 135° = 90° + 45°. */
function next135Step(rng: Rng): MadeQuestion {
  const done = rng.int(0, 5);
  const answer = STEPS_135[done + 1];
  const mistakes = [
    "Bisect ∠AOY, the right angle on the side of A.",
    "Construct 60° at O on OB and add it to 90°.",
    "Measure 135° from OA with a protractor.",
  ];
  const others = rng.shuffle([...STEPS_135.filter((x, i) => i !== done + 1 && i !== done), ...mistakes]).slice(0, 3);
  return {
    prompt:
      "An angle AOZ of 135° is being constructed at O on the straight line AB (135° = 90° + 45°). The figure shows the work so far. What is the next step?",
    figure: angle135Figure(done),
    options: [answer, others[0], others[1], others[2]],
    steps: [
      `Done so far: ${STEPS_135.slice(0, done + 1).join(" ")}`,
      `Next: ${ANGLE_135_STAGES[done + 1].say}`,
      "The order is: perpendicular OY first (90°), then bisect ∠YOB on the far side of OY (45°), then join OZ.",
    ],
    board: BOARD_135,
    tip: "Bisect the right angle on the OTHER side of OY (∠YOB). Bisecting ∠AOY gives 45°, not 135°.",
  };
}

/** Angles in the finished 135° construction. */
function find135Angle(rng: Rng): MadeQuestion {
  const ask = rng.pick(["AOZ", "YOZ", "BOZ"] as const);
  const ans = ask === "AOZ" ? 135 : 45;
  const wrongs = ask === "AOZ" ? ["45°", "90°", "120°"] : ["90°", "135°", "22.5°"];
  return {
    prompt: `AOB is a straight line. OY is constructed perpendicular to AB at O, and OZ bisects ∠YOB. Find ∠${ask}.`,
    figure: angle135Figure(6, ask),
    options: options(`${ans}°`, wrongs, (k) => `${ans + 15 * k}°`),
    steps: [
      "∠AOY = 90°, because OY ⊥ AB.",
      "∠YOB = 180° − 90° = 90° (angles on a straight line).",
      "OZ bisects ∠YOB, so ∠YOZ = ∠ZOB = 90° ÷ 2 = 45°.",
      ask === "AOZ" ? "∠AOZ = ∠AOY + ∠YOZ = 90° + 45° = 135°." : `So ∠${ask} = 45°.`,
    ],
    board: BOARD_135,
    tip: "This is how 135° is constructed with ruler and compasses: 90° + 45°.",
  };
}

export const SS1_CONSTRUCTIONS: SyllabusChapter = {
  n: 11,
  title: "Basic geometrical constructions",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Revision: construction instruments",
      makers: [
        (rng) => {
          const items = [
            { job: "draw an arc or a circle", tool: "a pair of compasses" },
            { job: "measure an angle", tool: "a protractor" },
            { job: "draw a straight line and measure its length", tool: "a ruler" },
            {
              job: "draw a line parallel to another quickly (in drawing, not in a construction)",
              tool: "a set square",
            },
            { job: "transfer a length from one line to another", tool: "a pair of dividers" },
          ];
          const i = rng.pick(items);
          const wrong = items.filter((x) => x.tool !== i.tool).map((x) => x.tool);
          return {
            prompt: `Which instrument is used to ${i.job}?`,
            options: [i.tool, ...rng.shuffle(wrong).slice(0, 3)] as [string, string, string, string],
            steps: [
              `To ${i.job}, use ${i.tool}.`,
              "In a true construction only a ruler (straight edge) and a pair of compasses are used.",
            ],
          };
        },
      ],
    },
    {
      title: "Construction of parallel lines",
      makers: [
        (rng) => {
          const a = rng.int(35, 145);
          const kind = rng.pick(["corresponding", "alternate", "co-interior"] as const);
          const ans = kind === "co-interior" ? 180 - a : a;
          return {
            prompt: `A transversal cuts two parallel lines and makes an angle of ${a}° with the first line. What is the ${kind} angle on the second line?`,
            figure: transversalFigure(a, kind, `${a}°`),
            options: options(
              `${ans}°`,
              [`${180 - ans}°`, `${90 - (a % 90)}°`, `${360 - a}°`],
              (k) => `${ans + 5 * k}°`,
            ),
            steps: [
              kind === "co-interior"
                ? "Co-interior angles between parallel lines add up to 180°."
                : `${kind[0].toUpperCase()}${kind.slice(1)} angles between parallel lines are equal.`,
              kind === "co-interior" ? `180° − ${a}° = ${ans}°.` : `So the angle is ${ans}°.`,
            ],
            tip: "To construct a parallel line, copy the angle the transversal makes: equal corresponding angles give parallel lines.",
          };
        },
      ],
    },
    {
      title: "Construction of perpendicular lines",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick([
            [3, 4, 5],
            [5, 12, 13],
            [6, 8, 10],
            [8, 15, 17],
            [9, 12, 15],
          ] as const);
          return {
            prompt: `A perpendicular is drawn from P to the line AB, meeting it at N. PA = ${c} cm and AN = ${a} cm. Find PN, the distance of P from the line.`,
            figure: perpendicularFigure(a, b, { pa: `${c} cm`, an: `${a} cm`, pn: "?" }),
            options: options(
              `${b} cm`,
              [`${c - a} cm`, `${c + a} cm`, `${num(Math.sqrt(c * c + a * a), 1)} cm`],
              (k) => `${b + k} cm`,
            ),
            steps: [
              "The perpendicular PN makes a right angle at N.",
              `PN² = PA² − AN² = ${c * c} − ${a * a} = ${b * b}.`,
              `PN = ${b} cm.`,
            ],
            tip: "The perpendicular from a point to a line is the shortest distance from the point to the line.",
          };
        },
      ],
    },
    {
      title: "Bisecting a line segment (the perpendicular bisector)",
      makers: [
        (rng) => {
          const ab = 2 * rng.int(3, 12);
          const [h, , d] = rng.pick([
            [4, 3, 5],
            [12, 5, 13],
            [8, 6, 10],
            [15, 8, 17],
          ] as const);
          const half = ab / 2;
          const pa = Math.sqrt(half * half + h * h);
          return {
            prompt: `AB = ${ab} cm. P lies on the perpendicular bisector of AB, ${h} cm from AB. Find PA${Number.isInteger(pa) ? "" : " to 1 decimal place"}.`,
            figure: bisectorPointFigure(ab, h, { ab: `${ab} cm`, h: `${h} cm`, pa: "?" }),
            options: options(
              `${num(pa, 1)} cm`,
              [
                `${num(h + half, 1)} cm`,
                `${num(Math.abs(h - half) || d, 1)} cm`,
                `${num(Math.sqrt(ab * ab + h * h), 1)} cm`,
              ],
              (k) => `${num(pa + k, 1)} cm`,
            ),
            steps: [
              "The perpendicular bisector cuts AB at its midpoint M at right angles.",
              `AM = ${ab} ÷ 2 = ${half} cm.`,
              `PA = √(${half}² + ${h}²) = √${half * half + h * h} = ${num(pa, 1)} cm.`,
              "Every point on the perpendicular bisector is the same distance from A and from B, so PB is the same.",
            ],
          };
        },
      ],
    },
    {
      title: "Bisecting and constructing angles",
      makers: [
        (rng) => {
          const good = rng.pick(CONSTRUCTIBLE);
          const bad = rng.shuffle(NOT_CONSTRUCTIBLE).slice(0, 3);
          return {
            prompt: "Which of these angles can be constructed with a ruler and a pair of compasses only?",
            options: [`${good}°`, `${bad[0]}°`, `${bad[1]}°`, `${bad[2]}°`],
            steps: [
              "Start from 60° (equilateral triangle) and 90° (perpendicular), then bisect or add.",
              `${good}° can be made this way; ${bad.join("°, ")}° cannot.`,
            ],
            tip: "Constructible angles here are multiples of 7.5°: 60°, 30°, 15°, 90°, 45°, 22.5° and their sums.",
          };
        },
        (rng) => {
          const target = rng.pick([
            { a: 75, how: "Construct 90° and 60° at the same point, then bisect the 30° between them (60° + 15°)." },
            { a: 45, how: "Construct 90°, then bisect it." },
            { a: 105, how: "Construct 90°, then add half of the next 30° (90° + 15°)." },
            { a: 135, how: "Construct 90° on a straight line, then bisect the other 90° beside it (90° + 45°)." },
            { a: 150, how: "Construct 120°, then bisect the 60° beside it (120° + 30°)." },
            { a: 30, how: "Construct 60°, then bisect it." },
          ]);
          const others = [
            "Bisect 60° twice.",
            "Construct 120° and bisect it twice.",
            "Construct 90° and bisect it three times.",
            "Construct 60° and 90° and add them.",
          ].filter((x) => !target.how.startsWith(x));
          return {
            prompt: `How can an angle of ${target.a}° be constructed?`,
            figure: singleAngleFigure(target.a, `${target.a}°`),
            options: [target.how, ...rng.shuffle(others).slice(0, 3)] as [string, string, string, string],
            steps: target.a === 135 ? [target.how, ...ANGLE_135_STAGES.map((m) => m.say)] : [target.how],
            ...(target.a === 135 ? { board: BOARD_135 } : {}),
          };
        },
        // One maker for both 135° questions: a chapter set takes the first three makers of a section.
        (rng) => (rng.int(0, 1) === 0 ? next135Step(rng) : find135Angle(rng)),
      ],
    },
    {
      title: "Construction of triangles",
      makers: [
        (rng) => {
          const a = rng.int(3, 9);
          const b = rng.int(3, 9);
          const good = rng.int(Math.abs(a - b) + 1, a + b - 1);
          const bad = [a + b, a + b + rng.int(1, 3), a + b + 4];
          return {
            prompt: `Two sides of a triangle are ${a} cm and ${b} cm. Which length can be the third side?`,
            figure: twoSidesFigure(a, b, { a: `${a} cm`, b: `${b} cm` }),
            options: [`${good} cm`, ...bad.map((x) => `${x} cm`)] as [string, string, string, string],
            steps: [
              "Any two sides of a triangle must add up to more than the third side.",
              `So the third side must be between ${Math.abs(a - b)} cm and ${a + b} cm.`,
              `${good} cm works.`,
            ],
            tip: "If the two shorter sides only just equal the longest, the arcs meet on the line and no triangle forms.",
          };
        },
        (rng) => {
          const data = rng.pick([
            { given: "three sides", rule: "SSS" },
            { given: "two sides and the angle between them", rule: "SAS" },
            { given: "two angles and the side between them", rule: "ASA" },
            { given: "the hypotenuse and one other side of a right-angled triangle", rule: "RHS" },
          ]);
          const wrong = ["SSS", "SAS", "ASA", "RHS", "AAA"].filter((r) => r !== data.rule);
          return {
            prompt: `A triangle is constructed from ${data.given}. Which case is this?`,
            options: [data.rule, ...rng.shuffle(wrong).slice(0, 3)] as [string, string, string, string],
            steps: [`Being given ${data.given} is the ${data.rule} case, which fixes exactly one triangle.`],
          };
        },
      ],
    },
  ],
};

// ---------- Quadrilaterals and loci ----------

const QUAD_FACTS = [
  {
    q: "Which quadrilateral has all sides equal but its angles need not be right angles?",
    a: "Rhombus",
    w: ["Rectangle", "Trapezium", "Kite"],
  },
  {
    q: "Which quadrilateral has only one pair of parallel sides?",
    a: "Trapezium",
    w: ["Parallelogram", "Rhombus", "Rectangle"],
  },
  {
    q: "Which quadrilateral has diagonals that are equal and bisect each other at right angles?",
    a: "Square",
    w: ["Rhombus", "Kite", "Trapezium"],
  },
  {
    q: "Which quadrilateral has two pairs of equal adjacent sides?",
    a: "Kite",
    w: ["Parallelogram", "Rectangle", "Trapezium"],
  },
  {
    q: "Which quadrilateral has equal diagonals and four right angles, but its sides need not all be equal?",
    a: "Rectangle",
    w: ["Rhombus", "Kite", "Square only"],
  },
  {
    q: "In which quadrilateral do the diagonals bisect each other but are not necessarily equal or perpendicular?",
    a: "Parallelogram",
    w: ["Square", "Kite", "Rectangle"],
  },
] as const;

const LOCI = [
  { c: "a fixed distance r from a fixed point O", a: "A circle with centre O and radius r" },
  { c: "equidistant from two fixed points A and B", a: "The perpendicular bisector of AB" },
  { c: "equidistant from two intersecting lines", a: "The pair of lines bisecting the angles between them" },
  { c: "a fixed distance d from a straight line", a: "A pair of lines parallel to the line, d on each side" },
  { c: "a fixed distance from a line segment AB", a: "Two parallel lines joined by semicircles at A and B" },
] as const;

export const SS1_QUADS_LOCI: SyllabusChapter = {
  n: 12,
  title: "Constructions: quadrilaterals and loci",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Properties of quadrilaterals",
      makers: [
        (rng) => {
          const f = rng.pick(QUAD_FACTS);
          return {
            prompt: f.q,
            options: [f.a, f.w[0], f.w[1], f.w[2]],
            steps: [`${f.a}: ${f.q.replace(/^Which quadrilateral |^In which quadrilateral /, "").replace(/\?$/, "")}.`],
          };
        },
        (rng) => {
          const a = rng.int(60, 120);
          const b = rng.int(60, 120);
          const c = rng.int(60, 120);
          const d = 360 - a - b - c;
          if (d <= 20 || d >= 170) return SS1_QUADS_LOCI.sections[0].makers[1](rng);
          return {
            prompt: `Three angles of a quadrilateral are ${a}°, ${b}° and ${c}°. Find the fourth angle.`,
            figure: quadAnglesFigure(a, b, c, [`${a}°`, `${b}°`, `${c}°`, "?"]),
            options: options(`${d}°`, [`${d + 180}°`, `${Math.abs(180 - d)}°`, `${d + 20}°`], (k) => `${d + 5 * k}°`),
            steps: ["The angles of a quadrilateral add up to 360°.", `360° − (${a}° + ${b}° + ${c}°) = ${d}°.`],
          };
        },
        (rng) => {
          const a = rng.int(40, 80);
          return {
            prompt: `One angle of a parallelogram is ${a}°. Find the other three angles.`,
            figure: quadAnglesFigure(a, 180 - a, a, [`${a}°`, "?", "", ""]),
            options: options(
              `${180 - a}°, ${a}°, ${180 - a}°`,
              [`${a}°, ${a}°, ${a}°`, `${90 - a / 2}°, ${a}°, ${90 - a / 2}°`, `${360 - 3 * a}°, ${a}°, ${a}°`],
              (k) => `${180 - a + k}°, ${a}°, ${180 - a - k}°`,
            ),
            steps: [
              "Adjacent angles of a parallelogram add up to 180°, and opposite angles are equal.",
              `Next angle = 180° − ${a}° = ${180 - a}°; the angles go ${a}°, ${180 - a}°, ${a}°, ${180 - a}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Construction of quadrilaterals",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick([
            [6, 8, 10],
            [5, 12, 13],
            [9, 12, 15],
            [8, 15, 17],
            [12, 16, 20],
          ] as const);
          return {
            prompt: `A rectangle ABCD is constructed with AB = ${b} cm and BC = ${a} cm. How long is the diagonal AC?`,
            figure: rectangleFigure(b, a, { ab: `${b} cm`, bc: `${a} cm`, ac: "?" }),
            options: options(`${c} cm`, [`${a + b} cm`, `${b - a} cm`, `${2 * (a + b)} cm`], (k) => `${c + k} cm`),
            steps: [
              "Each angle of a rectangle is 90°, so triangle ABC is right-angled at B.",
              `AC = √(${b}² + ${a}²) = √${a * a + b * b} = ${c} cm.`,
            ],
          };
        },
        (rng) => {
          const s = rng.int(4, 12);
          const ang = rng.pick([60, 120]);
          return {
            prompt: `A rhombus has side ${s} cm and one angle of ${ang}°. Find the length of its shorter diagonal.`,
            figure: rhombusFigure(ang, { side: `${s} cm`, angle: `${ang}°`, diag: "?" }),
            options: options(
              `${s} cm`,
              [`${2 * s} cm`, `${s / 2} cm`, `${num(s * Math.sqrt(3), 1)} cm`],
              (k) => `${s + k} cm`,
            ),
            steps: [
              `The rhombus angles are 60° and 120°. The shorter diagonal joins the ends of the two sides that meet at 60°.`,
              "That makes an isosceles triangle with a 60° angle, which is equilateral.",
              `So the shorter diagonal = ${s} cm.`,
            ],
          };
        },
      ],
    },
    {
      title: "Loci: meaning and types of locus",
      makers: [
        (rng) => {
          const l = rng.pick(LOCI);
          const others = LOCI.filter((x) => x.a !== l.a).map((x) => x.a);
          return {
            prompt: `What is the locus of a point that moves so that it is always ${l.c}?`,
            options: [l.a, ...rng.shuffle(others).slice(0, 3)] as [string, string, string, string],
            steps: [`The points ${l.c} form this locus: ${l.a}.`],
          };
        },
        (rng) => {
          const r = 7 * rng.int(1, 5);
          return {
            prompt: `A goat is tied to a peg by a rope ${r} m long and walks with the rope tight. How far does it walk in one full round? (Take π = 22/7)`,
            figure: circleRadiusFigure(`${r} m`),
            options: options(
              `${2 * r * (22 / 7)} m`,
              [`${r * (22 / 7)} m`, `${r * r * (22 / 7)} m`, `${4 * r} m`],
              (k) => `${2 * r * (22 / 7) + 11 * k} m`,
            ),
            steps: [
              "The locus of the goat is a circle with the peg as centre and radius = rope length.",
              `Distance = 2πr = 2 × 22/7 × ${r} = ${2 * r * (22 / 7)} m.`,
            ],
          };
        },
      ],
    },
    {
      title: "Intersection of loci",
      makers: [
        (rng) => {
          const r = rng.int(3, 6);
          const ab = rng.pick([r, 2 * r, 2 * r + rng.int(1, 3)]);
          const n = ab < 2 * r ? 2 : ab === 2 * r ? 1 : 0;
          return {
            prompt: `A and B are ${ab} cm apart. How many points are exactly ${r} cm from A and also ${r} cm from B?`,
            figure: twoPointsFigure(ab, r, { ab: `${ab} cm`, r: `${r} cm` }),
            options: [String(n), ...["0", "1", "2", "4"].filter((x) => x !== String(n)).slice(0, 3)] as [
              string,
              string,
              string,
              string,
            ],
            steps: [
              `Draw a circle of radius ${r} cm about A and another about B.`,
              `The circles ${n === 2 ? `overlap because ${ab} < 2 × ${r}` : n === 1 ? `just touch because ${ab} = 2 × ${r}` : `do not meet because ${ab} > 2 × ${r}`}.`,
              `So there ${n === 1 ? "is 1 point" : `are ${n} points`}.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Triangles and polygons ----------

const POLY_NAMES: Record<number, string> = {
  5: "pentagon",
  6: "hexagon",
  7: "heptagon",
  8: "octagon",
  9: "nonagon",
  10: "decagon",
  12: "dodecagon",
};

export const SS1_TRIANGLES_POLYGONS: SyllabusChapter = {
  n: 13,
  title: "Basic geometrical theorems: triangles and polygons",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Angles on a straight line, at a point and vertically opposite angles",
      makers: [
        (rng) => {
          const k = rng.int(2, 4);
          const c = rng.int(10, 40);
          // x + kx + c = 180
          const xRaw = (180 - c) / (k + 1);
          if (!Number.isInteger(xRaw)) return SS1_TRIANGLES_POLYGONS.sections[0].makers[0](rng);
          return {
            figure: lineAnglesFigure([c, k * xRaw, xRaw], [`${c}°`, `${k}x`, "x"]),
            prompt: `Angles x, ${k}x and ${c}° lie together on a straight line. Find x.`,
            options: options(
              `${xRaw}°`,
              [`${(360 - c) / (k + 1)}°`, `${180 - c}°`, `${num((180 - c) / k, 1)}°`],
              (j) => `${xRaw + j}°`,
            ),
            steps: [
              "Angles on a straight line add up to 180°.",
              `x + ${k}x + ${c} = 180, so ${k + 1}x = ${180 - c}.`,
              `x = ${xRaw}°.`,
            ],
          };
        },
        (rng) => {
          const a = rng.int(25, 85);
          return {
            figure: crossingLinesFigure(a, { aoc: `${a}°`, bod: "x", cob: "y" }),
            prompt: `Two straight lines cross. One of the angles formed is ${a}°. Find the angle vertically opposite it and the angle next to it.`,
            options: options(
              `${a}° and ${180 - a}°`,
              [`${180 - a}° and ${a}°`, `${a}° and ${90 - a > 0 ? 90 - a : 360 - a}°`, `${360 - a}° and ${a}°`],
              (k) => `${a}° and ${180 - a + k}°`,
            ),
            steps: [
              "Vertically opposite angles are equal.",
              "Adjacent angles on a straight line add up to 180°.",
              `So ${a}° and 180° − ${a}° = ${180 - a}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Angle sum of a triangle and the exterior angle theorem",
      makers: [
        (rng) => {
          const a = rng.int(30, 80);
          const b = rng.int(30, 80);
          return {
            figure: triangleAnglesFigure(a, b, { A: `${a}°`, B: `${b}°`, ext: "?" }),
            prompt: `Two interior angles of a triangle are ${a}° and ${b}°. Find the exterior angle at the third vertex.`,
            options: options(
              `${a + b}°`,
              [`${180 - a - b}°`, `${360 - a - b}°`, `${a + b + 10}°`],
              (k) => `${a + b + 5 * k}°`,
            ),
            steps: [
              "An exterior angle of a triangle equals the sum of the two interior opposite angles.",
              `${a}° + ${b}° = ${a + b}°.`,
            ],
          };
        },
        (rng) => {
          const x = rng.int(10, 30);
          const k = rng.int(2, 3);
          const c = 180 - x - k * x;
          return {
            figure: triangleAnglesFigure(x, k * x, { A: "x", B: `${k}x`, C: `${c}°` }),
            prompt: `The angles of a triangle are x, ${k}x and ${c}°. Find x.`,
            options: options(
              `${x}°`,
              [`${num(c / (k + 1), 1)}°`, `${num((180 - c) / k, 1)}°`, `${180 - c}°`],
              (j) => `${x + j}°`,
            ),
            steps: [
              "The angles of a triangle add up to 180°.",
              `${k + 1}x + ${c} = 180, so ${k + 1}x = ${180 - c}.`,
              `x = ${x}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Pythagoras' theorem",
      makers: [
        (rng) => {
          const [a, b, c] = rng.pick([
            [3, 4, 5],
            [5, 12, 13],
            [8, 15, 17],
            [7, 24, 25],
            [20, 21, 29],
          ] as const);
          const m = rng.int(1, 3);
          const findHyp = rng.next() < 0.5;
          return findHyp
            ? {
                figure: rightTriangleFigure(a * m, b * m, { ab: `${a * m} cm`, bc: `${b * m} cm`, ac: "?" }),
                prompt: `The two shorter sides of a right-angled triangle are ${a * m} cm and ${b * m} cm. Find the hypotenuse.`,
                options: options(
                  `${c * m} cm`,
                  [`${(a + b) * m} cm`, `${num(Math.sqrt(b * b - a * a) * m, 1)} cm`, `${c * m + 1} cm`],
                  (k) => `${c * m + 2 * k} cm`,
                ),
                steps: [
                  "Hypotenuse² = sum of the squares of the other two sides.",
                  `= ${a * m}² + ${b * m}² = ${(a * m) ** 2 + (b * m) ** 2}.`,
                  `Hypotenuse = ${c * m} cm.`,
                ],
              }
            : {
                figure: rightTriangleFigure(a * m, b * m, { ab: `${a * m} cm`, bc: "?", ac: `${c * m} cm` }),
                prompt: `The hypotenuse of a right-angled triangle is ${c * m} cm and one side is ${a * m} cm. Find the third side.`,
                options: options(
                  `${b * m} cm`,
                  [`${(c - a) * m} cm`, `${num(Math.sqrt(c * c + a * a) * m, 1)} cm`, `${(c + a) * m} cm`],
                  (k) => `${b * m + k} cm`,
                ),
                steps: [
                  `Third side² = ${c * m}² − ${a * m}² = ${(c * m) ** 2 - (a * m) ** 2}.`,
                  `Third side = ${b * m} cm.`,
                ],
              };
        },
      ],
    },
    {
      title: "Isosceles and equilateral triangles",
      makers: [
        (rng) => {
          const apex = 2 * rng.int(10, 60);
          const base = (180 - apex) / 2;
          return {
            figure: isoscelesFigure(apex, ["P", "Q", "R"], { apex: `${apex}°`, base: "?" }),
            prompt: `In triangle PQR, PQ = PR and ∠QPR = ${apex}°. Find ∠PQR.`,
            options: options(
              `${base}°`,
              [`${apex}°`, `${180 - apex}°`, `${90 - apex / 2 + 10}°`],
              (k) => `${base + 5 * k}°`,
            ),
            steps: ["Base angles of an isosceles triangle are equal.", `∠PQR = (180° − ${apex}°) ÷ 2 = ${base}°.`],
          };
        },
        (rng) => {
          const apex = 2 * rng.int(10, 60);
          const ext = 180 - (180 - apex) / 2;
          return {
            figure: isoscelesFigure(apex, ["A", "B", "C"], { apex: `${apex}°`, ext: "?" }),
            prompt: `In triangle ABC, AB = AC and ∠BAC = ${apex}°. BC is produced to D. Find ∠ACD.`,
            options: options(
              `${ext}°`,
              [`${(180 - apex) / 2}°`, `${180 - apex}°`, `${apex + 90}°`],
              (k) => `${ext + 5 * k}°`,
            ),
            steps: [
              `Base angles: ∠ABC = ∠ACB = (180° − ${apex}°) ÷ 2 = ${(180 - apex) / 2}°.`,
              `∠ACD = 180° − ${(180 - apex) / 2}° = ${ext}° (angles on a straight line).`,
              `Check: ∠ACD = ∠BAC + ∠ABC = ${apex}° + ${(180 - apex) / 2}° = ${ext}°.`,
            ],
            tip: "Riders like this are solved by marking every angle you know on the diagram, one theorem at a time.",
          };
        },
      ],
    },
    {
      title: "Interior and exterior angles of polygons",
      makers: [
        (rng) => {
          const n = rng.pick([5, 6, 7, 8, 9, 10, 12]);
          const s = (n - 2) * 180;
          return {
            figure: regularPolygonFigure(n),
            prompt: `Find the sum of the interior angles of ${/^[aeiou]/.test(POLY_NAMES[n]) ? "an" : "a"} ${POLY_NAMES[n]}.`,
            options: options(`${s}°`, [`${n * 180}°`, `${(n - 1) * 180}°`, "360°"], (k) => `${s + 180 * k}°`),
            steps: ["Sum of interior angles = (n − 2) × 180°.", `(${n} − 2) × 180° = ${s}°.`],
          };
        },
        (rng) => {
          const n = rng.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
          const ext = 360 / n;
          const askSides = rng.next() < 0.5;
          return askSides
            ? {
                figure: polygonCornerFigure(n, `${ext}°`, "exterior"),
                prompt: `Each exterior angle of a regular polygon is ${ext}°. How many sides has the polygon?`,
                options: options(String(n), [String(180 / ext), String(n + 2), String(n - 2)], (k) => String(n + k)),
                steps: ["The exterior angles of any polygon add up to 360°.", `n = 360° ÷ ${ext}° = ${n}.`],
              }
            : {
                figure: polygonCornerFigure(n, `${180 - ext}°`, "interior"),
                prompt: `Each interior angle of a regular polygon is ${180 - ext}°. How many sides has it?`,
                options: options(
                  String(n),
                  [String(Math.round(360 / (180 - ext))), String(n + 2), String(n - 1)],
                  (k) => String(n + k),
                ),
                steps: [`Each exterior angle = 180° − ${180 - ext}° = ${ext}°.`, `n = 360° ÷ ${ext}° = ${n}.`],
                tip: "Always go through the exterior angle: 360 ÷ exterior angle gives the number of sides.",
              };
        },
      ],
    },
    {
      title: "Congruent triangles",
      makers: [
        (rng) => {
          const right = rng.pick(["SSS", "SAS", "ASA", "RHS"]);
          const wrongs = rng.shuffle(["AAA", "SSA (two sides and a non-included angle)", "Equal perimeters only"]);
          return {
            prompt: "Which of these is a condition that proves two triangles congruent?",
            options: [right, wrongs[0], wrongs[1], wrongs[2]],
            steps: [
              "The conditions for congruency are SSS, SAS, ASA (or AAS) and RHS.",
              "AAA only proves the triangles are similar (same shape), not the same size.",
            ],
          };
        },
        (rng) => {
          const a = rng.int(4, 12);
          const b = rng.int(4, 12);
          const ang = rng.int(30, 110);
          return {
            figure: sasPairFigure(`${a} cm`, `${b} cm`, `${ang}°`),
            prompt: `In triangles ABC and PQR, AB = PQ = ${a} cm, AC = PR = ${b} cm and ∠BAC = ∠QPR = ${ang}°. Which statement is correct?`,
            options: [
              "△ABC ≡ △PQR (SAS)",
              "△ABC ≡ △PQR (SSS)",
              "The triangles are similar but not congruent",
              "Nothing can be said",
            ],
            steps: [
              "Two sides and the angle between them are equal in both triangles.",
              "That is the SAS condition, so the triangles are congruent and BC = QR.",
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Parallelograms and equal intercepts ----------

export const SS1_PARALLELOGRAMS: SyllabusChapter = {
  n: 14,
  title: "Basic geometrical theorems: parallelograms and equal intercepts",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Properties of a parallelogram",
      makers: [
        (rng) => {
          const x = rng.int(2, 12);
          const a = rng.int(2, 4);
          const b = rng.int(1, 9);
          const c = a - 1;
          const d = a * x + b - c * x;
          return {
            figure: parallelogramFigure(["A", "B", "C", "D"], {
              diagonals: { ao: `${a}x + ${b}`, oc: `${c === 1 ? "" : c}x + ${d}` },
            }),
            prompt: `The diagonals of parallelogram ABCD meet at O. AO = ${a}x + ${b} and OC = ${c === 1 ? "" : c}x + ${d}. Find the length of AC.`,
            options: options(String(2 * (a * x + b)), [String(a * x + b), String(x), String(2 * x + b)], (k) =>
              String(2 * (a * x + b) + 2 * k),
            ),
            steps: [
              "The diagonals of a parallelogram bisect each other, so AO = OC.",
              `${a}x + ${b} = ${c === 1 ? "" : c}x + ${d} gives x = ${x}.`,
              `AO = ${a * x + b}, so AC = 2 × ${a * x + b} = ${2 * (a * x + b)}.`,
            ],
          };
        },
        (rng) => {
          const x = rng.int(15, 30);
          const c = 170 - 5 * x;
          return {
            figure: parallelogramFigure(["P", "Q", "R", "S"], { angles: ["(3x + 10)°", `(2x + ${c})°`] }),
            prompt: `In parallelogram PQRS, ∠P = (3x + 10)° and ∠Q = (2x + ${c})°. Find ∠P.`,
            options: options(
              `${3 * x + 10}°`,
              [`${x}°`, `${180 - (3 * x + 10)}°`, `${3 * x}°`],
              (k) => `${3 * x + 10 + 5 * k}°`,
            ),
            steps: [
              "Adjacent angles of a parallelogram add up to 180°.",
              `(3x + 10) + (2x + ${c}) = 180, so 5x = ${180 - 10 - c} and x = ${x}.`,
              `∠P = 3(${x}) + 10 = ${3 * x + 10}°.`,
            ],
          };
        },
      ],
    },
    {
      title: "Opposite sides and angles of a parallelogram",
      makers: [
        (rng) => {
          const x = rng.int(3, 10);
          const ab = 3 * x - 2;
          const bc = rng.int(4, 15);
          return {
            figure: parallelogramFigure(["A", "B", "C", "D"], {
              sides: ["(3x − 2) cm", `${bc} cm`, `(x + ${2 * x - 2}) cm`],
            }),
            prompt: `In parallelogram ABCD, AB = (3x − 2) cm, DC = (x + ${2 * x - 2}) cm and BC = ${bc} cm. Find the perimeter.`,
            options: options(
              `${2 * (ab + bc)} cm`,
              [`${ab + bc} cm`, `${4 * ab} cm`, `${2 * ab + bc} cm`],
              (k) => `${2 * (ab + bc) + 2 * k} cm`,
            ),
            steps: [
              "Opposite sides of a parallelogram are equal: AB = DC and AD = BC.",
              `3x − 2 = x + ${2 * x - 2}, so 2x = ${2 * x} and x = ${x}.`,
              `AB = 3(${x}) − 2 = ${ab} cm.`,
              `Perimeter = 2(${ab} + ${bc}) = ${2 * (ab + bc)} cm.`,
            ],
          };
        },
        (rng) => {
          const x = rng.int(4, 15);
          const a = rng.int(2, 5);
          const b = rng.int(1, 8);
          const c = a + rng.int(1, 3);
          const d = a * x + b - c * x;
          const second = d === 0 ? `${c}x` : `${c}x ${d > 0 ? "+" : "−"} ${Math.abs(d)}`;
          return {
            figure: parallelogramFigure(["A", "B", "C", "D"], {
              sides: [`(${a}x + ${b}) cm`, undefined, `(${second}) cm`],
            }),
            prompt: `Opposite sides of a parallelogram are (${a}x + ${b}) cm and (${second}) cm. Find x.`,
            options: options(String(x), [String(x + 1), String(Math.abs(b - d) + 1), String(2 * x)], (k) =>
              String(x + k + 1),
            ),
            steps: [
              "Opposite sides of a parallelogram are equal.",
              ...(c - a === 1
                ? [`${a}x + ${b} = ${second}, so x = ${x}.`]
                : [`${a}x + ${b} = ${second}, so ${c - a}x = ${b - d}.`, `x = ${x}.`]),
            ],
          };
        },
      ],
    },
    {
      title: "The mid-point theorem",
      makers: [
        (rng) => {
          const bc = 2 * rng.int(4, 20);
          return {
            figure: midpointFigure({ bc: `${bc} cm`, mn: "?" }),
            prompt: `In triangle ABC, M and N are the mid-points of AB and AC. BC = ${bc} cm. Find MN.`,
            options: options(`${bc / 2} cm`, [`${bc} cm`, `${2 * bc} cm`, `${bc / 4} cm`], (k) => `${bc / 2 + k} cm`),
            steps: [
              "The line joining the mid-points of two sides of a triangle is parallel to the third side and half its length.",
              `MN = ½ × ${bc} = ${bc / 2} cm.`,
            ],
          };
        },
        (rng) => {
          const [a, b, c] = [rng.int(6, 16), rng.int(6, 16), rng.int(6, 16)];
          if (a + b <= c || a + c <= b || b + c <= a) return SS1_PARALLELOGRAMS.sections[2].makers[1](rng);
          const p = (a + b + c) / 2;
          return {
            figure: midpointFigure({ ab: `${a} cm`, ac: `${b} cm`, bc: `${c} cm` }),
            prompt: `A triangle has sides ${a} cm, ${b} cm and ${c} cm. The mid-points of its sides are joined to form a smaller triangle. Find the perimeter of the smaller triangle.`,
            options: options(
              `${num(p)} cm`,
              [`${a + b + c} cm`, `${num(p / 2)} cm`, `${2 * (a + b + c)} cm`],
              (k) => `${num(p + k)} cm`,
            ),
            steps: [
              "Each side of the inner triangle is half of the side of the big triangle it is parallel to.",
              `Perimeter = ½(${a} + ${b} + ${c}) = ${num(p)} cm.`,
            ],
          };
        },
      ],
    },
    {
      title: "The equal intercept theorem",
      makers: [
        (rng) => {
          const p = rng.int(2, 6);
          const q = rng.int(2, 7);
          const scale = rng.pick([1.5, 2, 2.5, 3]);
          return {
            figure: interceptFigure([`${p} cm`, `${q} cm`], [`${num(p * scale)} cm`, "?"], scale),
            prompt: `Three parallel lines cut one transversal in intercepts of ${p} cm and ${q} cm. They cut a second transversal and the first intercept there is ${num(p * scale)} cm. Find the second intercept.`,
            options: options(
              `${num(q * scale)} cm`,
              [`${q} cm`, `${num(q + p * scale - p)} cm`, `${num(p * scale)} cm`],
              (k) => `${num(q * scale + k)} cm`,
            ),
            steps: [
              "Parallel lines cut transversals in the same ratio.",
              `${p} : ${q} = ${num(p * scale)} : x.`,
              `x = ${q} × ${num(p * scale)} ÷ ${p} = ${num(q * scale)} cm.`,
            ],
            tip: "If the intercepts on one transversal are equal, the intercepts on every transversal are equal.",
          };
        },
        (rng) => {
          const n = rng.int(3, 8);
          const len = n * rng.int(2, 4) + (rng.next() < 0.5 ? 0 : n / 2);
          return {
            figure: divideLineFigure(n, `${num(len)} cm`),
            prompt: `A line ${num(len)} cm long is divided into ${n} equal parts using the equal intercept construction. How long is each part?`,
            options: options(
              `${num(len / n, 2)} cm`,
              [`${num(len / (n - 1), 2)} cm`, `${num(len / (n + 1), 2)} cm`, `${n} cm`],
              (k) => `${num(len / n + k, 2)} cm`,
            ),
            steps: [
              `Mark ${n} equal steps along a slanting line, join the last mark to the end of the line, and draw parallels through the other marks.`,
              `Each part = ${num(len)} ÷ ${n} = ${num(len / n, 2)} cm.`,
            ],
          };
        },
        (rng) => {
          const ab = rng.int(6, 20);
          const [m, n] = rng.pick([
            [1, 2],
            [2, 3],
            [1, 3],
            [3, 2],
            [2, 1],
            [3, 4],
          ] as const);
          const ap = (ab * m) / (m + n);
          return {
            figure: divideLineFigure(m + n, `${ab} cm`, { at: m, label: "?" }),
            prompt: `A point P divides a line AB of length ${ab} cm internally in the ratio ${m} : ${n}. Find AP.`,
            options: options(
              `${frac(ab * m, m + n)} cm`,
              [`${frac(ab * n, m + n)} cm`, `${frac(ab * m, n)} cm`, `${frac(ab, m + n)} cm`],
              (k) => `${frac(ab * m + k * (m + n), m + n)} cm`,
            ),
            steps: [
              `Split AB into ${m} + ${n} = ${m + n} equal parts using equal intercepts.`,
              `AP = ${m}/${m + n} × ${ab} = ${frac(ab * m, m + n)} cm${Number.isInteger(ap) ? "" : ` (≈ ${num(ap, 2)} cm)`}.`,
            ],
          };
        },
      ],
    },
  ],
};
