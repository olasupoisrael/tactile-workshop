// src/lib/class-practice/syllabus/ss2-reasoning.ts
// SSS 2 Chapters 7–9 (New Concept Mathematics SS 2): logical reasoning,
// linear inequalities and algebraic fractions.
import type { Rng } from "@/lib/curriculum/types";
import { frac, lead, lin, nonZero, options, quad, signed, term } from "./helpers";
import type { MadeQuestion, SyllabusChapter } from "./types";

// ---------- Logic ----------

const STATEMENTS = [
  "Lagos is in Nigeria.",
  "7 is an even number.",
  "Every square is a rectangle.",
  "Abuja is the capital of Ghana.",
  "2 + 5 = 7.",
  "The sun rises in the west.",
] as const;
const NOT_STATEMENTS = [
  "Close the door.",
  "Is it raining?",
  "What a lovely day!",
  "Please sit down.",
  "Where is the market?",
  "x + 2 = 5",
] as const;

const PAIRS = [
  { p: "it rains", q: "the ground is wet" },
  { p: "Ada studies hard", q: "she passes the exam" },
  { p: "a number is divisible by 4", q: "it is even" },
  { p: "the bus is full", q: "Tunde will walk" },
  { p: "a shape is a square", q: "it has four sides" },
  { p: "NEPA takes the light", q: "we use the generator" },
] as const;

type Expr = { text: string; value: (p: boolean, q: boolean) => boolean };
const EXPRS: readonly Expr[] = [
  { text: "p ∧ q", value: (p, q) => p && q },
  { text: "p ∨ q", value: (p, q) => p || q },
  { text: "~p ∧ q", value: (p, q) => !p && q },
  { text: "p ∧ ~q", value: (p, q) => p && !q },
  { text: "~p ∨ q", value: (p, q) => !p || q },
  { text: "p ⇒ q", value: (p, q) => !p || q },
  { text: "q ⇒ p", value: (p, q) => !q || p },
  { text: "p ⇔ q", value: (p, q) => p === q },
  { text: "~(p ∨ q)", value: (p, q) => !(p || q) },
  { text: "~(p ∧ q)", value: (p, q) => !(p && q) },
  { text: "~p ∨ ~q", value: (p, q) => !p || !q },
  { text: "~p ∧ ~q", value: (p, q) => !p && !q },
];
const TF = (b: boolean) => (b ? "T" : "F");

function oneOf(rng: Rng, want: boolean, p: boolean, q: boolean): MadeQuestion {
  const good = rng.shuffle(EXPRS.filter((e) => e.value(p, q) === want));
  const bad = rng.shuffle(EXPRS.filter((e) => e.value(p, q) !== want));
  const ans = good[0];
  return {
    prompt: `p is ${p ? "true" : "false"} and q is ${q ? "true" : "false"}. Which statement is ${want ? "TRUE" : "FALSE"}?`,
    options: [ans.text, bad[0].text, bad[1].text, bad[2].text],
    steps: [
      `Put p = ${TF(p)} and q = ${TF(q)} into each statement.`,
      `${ans.text} is ${TF(ans.value(p, q))}; ${bad
        .slice(0, 3)
        .map((e) => `${e.text} is ${TF(e.value(p, q))}`)
        .join(", ")}.`,
    ],
    tip: "∧ (and) needs both true. ∨ (or) needs at least one true. p ⇒ q is false only when p is true and q is false.",
  };
}

export const SS2_LOGIC: SyllabusChapter = {
  n: 7,
  title: "Logical reasoning",
  term: 2,
  world: "solar-lab",
  sections: [
    {
      title: "Statements and propositions",
      makers: [
        (rng) => {
          const yes = rng.pick(STATEMENTS);
          const no = rng.shuffle(NOT_STATEMENTS).slice(0, 3);
          return {
            prompt: "Which of these is a statement (proposition)?",
            options: [yes, no[0], no[1], no[2]],
            steps: [
              "A statement is a sentence that is either true or false, but not both.",
              `“${yes}” can be judged true or false. Questions, commands, exclamations and open sentences like x + 2 = 5 cannot.`,
            ],
            tip: "A false sentence is still a statement: what matters is that it has a truth value.",
          };
        },
      ],
    },
    {
      title: "Truth tables: conjunction, disjunction, negation and bi-implication",
      makers: [
        (rng) => oneOf(rng, true, rng.next() < 0.5, rng.next() < 0.5),
        (rng) => oneOf(rng, false, rng.next() < 0.5, rng.next() < 0.5),
      ],
    },
    {
      title: "Conditional statements: converse, inverse and contrapositive",
      makers: [
        (rng) => {
          const { p, q } = rng.pick(PAIRS);
          const kind = rng.pick(["converse", "inverse", "contrapositive"] as const);
          const forms = {
            converse: `If ${q}, then ${p}.`,
            inverse: `If it is not true that ${p}, then it is not true that ${q}.`,
            contrapositive: `If it is not true that ${q}, then it is not true that ${p}.`,
            original: `If ${p}, then ${q}.`,
          };
          const others = (["converse", "inverse", "contrapositive", "original"] as const).filter((k) => k !== kind);
          return {
            prompt: `Statement: “If ${p}, then ${q}.” Which is its ${kind}?`,
            options: [forms[kind], forms[others[0]], forms[others[1]], forms[others[2]]],
            steps: [
              "For p ⇒ q: converse is q ⇒ p, inverse is ~p ⇒ ~q, contrapositive is ~q ⇒ ~p.",
              `So the ${kind} is: ${forms[kind]}`,
            ],
            tip: "Only the contrapositive always has the same truth value as the original statement.",
          };
        },
      ],
    },
    {
      title: "Tautology and contradiction",
      makers: [
        (rng) => {
          const taut = rng.next() < 0.5;
          const want = taut
            ? rng.pick(["p ∨ ~p", "p ⇒ p", "(p ∧ q) ⇒ p", "~(p ∧ ~p)", "p ⇒ (p ∨ q)"])
            : rng.pick(["p ∧ ~p", "~(p ∨ ~p)", "(p ∧ q) ∧ ~q", "~p ∧ p"]);
          const contingent = rng.shuffle(["p ∧ q", "p ∨ q", "p ⇒ q", "~p ∨ q", "p ⇔ q", "~q"]).slice(0, 3);
          return {
            prompt: `Which of these is a ${taut ? "tautology" : "contradiction"}?`,
            options: [want, contingent[0], contingent[1], contingent[2]],
            steps: [
              taut
                ? "A tautology is true in every row of its truth table."
                : "A contradiction is false in every row of its truth table.",
              `${want} is ${taut ? "true" : "false"} whatever p and q are; each of the others changes with p and q.`,
            ],
          };
        },
      ],
    },
    {
      title: "Laws of the algebra of logical statements",
      makers: [
        (rng) => {
          const laws = [
            {
              q: "~(p ∧ q)",
              a: "~p ∨ ~q",
              w: ["~p ∧ ~q", "p ∨ q", "~p ∧ q"],
              why: "De Morgan's law: negating ∧ turns it into ∨ and negates each part.",
            },
            {
              q: "~(p ∨ q)",
              a: "~p ∧ ~q",
              w: ["~p ∨ ~q", "p ∧ q", "~p ∨ q"],
              why: "De Morgan's law: negating ∨ turns it into ∧ and negates each part.",
            },
            { q: "~(~p)", a: "p", w: ["~p", "p ∧ ~p", "p ∨ ~p"], why: "Double negation: two NOTs cancel." },
            {
              q: "p ⇒ q",
              a: "~p ∨ q",
              w: ["p ∨ ~q", "~p ∧ q", "q ⇒ p"],
              why: "p ⇒ q is false only when p is true and q is false, exactly like ~p ∨ q.",
            },
            {
              q: "p ∧ (q ∨ r)",
              a: "(p ∧ q) ∨ (p ∧ r)",
              w: ["(p ∨ q) ∧ (p ∨ r)", "(p ∧ q) ∨ r", "p ∨ (q ∧ r)"],
              why: "Distributive law: ∧ spreads over ∨.",
            },
          ];
          const l = rng.pick(laws);
          return {
            prompt: `Which statement is equivalent to ${l.q}?`,
            options: [l.a, l.w[0], l.w[1], l.w[2]],
            steps: [l.why, `${l.q} ≡ ${l.a}.`],
          };
        },
      ],
    },
  ],
};

// ---------- Linear inequalities ----------

const rel = (strict: boolean, gt: boolean) => (gt ? (strict ? ">" : "≥") : strict ? "<" : "≤");

export const SS2_INEQUALITIES: SyllabusChapter = {
  n: 8,
  title: "Linear inequalities",
  term: 2,
  world: "football",
  sections: [
    {
      title: "Linear inequalities in one variable",
      makers: [
        (rng) => {
          const k = rng.int(-6, 8);
          const a = nonZero(rng, -5, 6);
          let c = nonZero(rng, -5, 6);
          if (a === c) c = a + 1 === 0 ? 2 : a + 1;
          if (c === 0) c = 3;
          if (a === c) c = a + 2;
          const b = rng.int(-9, 9);
          const d = (a - c) * k + b; // ax + b ? cx + d has boundary x = k
          const strict = rng.next() < 0.5;
          const gt = rng.next() < 0.5; // ax + b > cx + d
          const coef = a - c;
          const flips = coef < 0;
          const ansGt = gt !== flips;
          return {
            prompt: `Solve ${lin(a, b)} ${rel(strict, gt)} ${lin(c, d)}.`,
            options: options(
              `x ${rel(strict, ansGt)} ${signed(k)}`,
              [
                `x ${rel(strict, !ansGt)} ${signed(k)}`,
                `x ${rel(strict, ansGt)} ${signed(-k)}`,
                `x ${rel(!strict, ansGt)} ${signed(k)}`,
              ],
              (j) => `x ${rel(strict, ansGt)} ${signed(k + j)}`,
            ),
            steps: [
              `Collect x-terms on the left: ${lead(coef, "x")} ${rel(strict, gt)} ${signed(d - b)}.`,
              flips
                ? `Divide by ${signed(coef)}, a negative number, so REVERSE the sign: x ${rel(strict, ansGt)} ${signed(k)}.`
                : coef === 1
                  ? `So x ${rel(strict, ansGt)} ${signed(k)}.`
                  : `Divide by ${coef}: x ${rel(strict, ansGt)} ${signed(k)}.`,
            ],
            tip: "Multiplying or dividing by a negative number reverses the inequality sign.",
          };
        },
      ],
    },
    {
      title: "Combining inequalities (range of values)",
      makers: [
        (rng) => {
          const lo = rng.int(-6, 2);
          const hi = lo + rng.int(2, 7);
          const a = rng.int(2, 4);
          const b = rng.int(-5, 5);
          return {
            prompt: `Find the range of values of x for which ${signed(a * lo + b)} < ${lin(a, b)} ≤ ${signed(a * hi + b)}.`,
            options: options(
              `${signed(lo)} < x ≤ ${signed(hi)}`,
              [
                `${signed(lo)} ≤ x < ${signed(hi)}`,
                `${signed(a * lo)} < x ≤ ${signed(a * hi)}`,
                `${signed(lo - b)} < x ≤ ${signed(hi - b)}`,
              ],
              (j) => `${signed(lo + j)} < x ≤ ${signed(hi + j)}`,
            ),
            steps: [
              b === 0
                ? `Start with ${signed(a * lo)} < ${a}x ≤ ${signed(a * hi)}.`
                : `Subtract ${signed(b)} from all three parts: ${signed(a * lo)} < ${a}x ≤ ${signed(a * hi)}.`,
              `Divide all parts by ${a}: ${signed(lo)} < x ≤ ${signed(hi)}.`,
            ],
            tip: "Do the same thing to all three parts of a double inequality.",
          };
        },
        (rng) => {
          const lo = rng.int(-5, 3);
          const hi = lo + rng.int(3, 8);
          const count = hi - lo; // lo < x ≤ hi integers
          return {
            prompt: `How many whole numbers (integers) x satisfy ${signed(lo)} < x ≤ ${signed(hi)}?`,
            options: options(String(count), [String(count + 1), String(count - 1), String(hi - lo + 2)], (j) =>
              String(count + 2 + j),
            ),
            steps: [
              `x can be ${signed(lo + 1)}, …, ${signed(hi)} (${signed(lo)} is left out because of <).`,
              `That is ${count} integers.`,
            ],
          };
        },
      ],
    },
    {
      title: "Inequalities in two variables (the Cartesian plane)",
      makers: [
        (rng) => {
          const m = nonZero(rng, -3, 3);
          const c = nonZero(rng, -4, 4);
          const above = rng.next() < 0.5;
          const strict = rng.next() < 0.5;
          const pts: [number, number][] = [];
          while (pts.length < 12) pts.push([rng.int(-4, 4), rng.int(-6, 6)]);
          const sat = (p: [number, number]) =>
            above
              ? strict
                ? p[1] > m * p[0] + c
                : p[1] >= m * p[0] + c
              : strict
                ? p[1] < m * p[0] + c
                : p[1] <= m * p[0] + c;
          const good = pts.find(sat) ?? [0, above ? c + 5 : c - 5];
          const bad = pts.filter((p) => !sat(p) && (p[0] !== good[0] || p[1] !== good[1]));
          const text = (p: readonly number[]) => `(${signed(p[0])}, ${signed(p[1])})`;
          const fill = (k: number) =>
            text([good[0] + k, above ? m * (good[0] + k) + c - 3 : m * (good[0] + k) + c + 3]);
          return {
            prompt: `Which point lies in the region y ${rel(strict, above)} ${lin(m, c)}?`,
            options: options(text(good), bad.slice(0, 3).map(text), fill),
            steps: [
              `Test each point by putting its x into ${lin(m, c)} and comparing with its y.`,
              `For ${text(good)}: ${lin(m, c)} = ${signed(m * good[0] + c)}, and ${signed(good[1])} ${rel(strict, above)} ${signed(m * good[0] + c)} ✓.`,
            ],
            tip: "y > (line) is the region ABOVE the line; y < (line) is BELOW. A strict sign means a broken line.",
          };
        },
      ],
    },
    {
      title: "Simultaneous inequalities",
      makers: [
        (rng) => {
          const k = rng.int(4, 9);
          const m = rng.pick([1, 2, 3]);
          // Region: x ≥ 0, y ≥ 0, x + y ≤ k, y ≤ mx
          const inR = (x: number, y: number) => x >= 0 && y >= 0 && x + y <= k && y <= m * x;
          const cand: [number, number][] = [];
          for (let x = -1; x <= k + 1; x++) for (let y = -1; y <= k + 1; y++) cand.push([x, y]);
          const good = rng.pick(cand.filter(([x, y]) => inR(x, y) && x > 0 && y > 0));
          const bad = rng.shuffle(cand.filter(([x, y]) => !inR(x, y) && x >= 0 && y >= 0)).slice(0, 3);
          const text = (p: readonly number[]) => `(${p[0]}, ${p[1]})`;
          return {
            prompt: `Which point satisfies all of x ≥ 0, y ≥ 0, x + y ≤ ${k} and y ≤ ${m === 1 ? "" : m}x?`,
            options: options(text(good), bad.map(text), (j) => text([k + j, k])),
            steps: [
              `Check ${text(good)}: ${good[0]} + ${good[1]} = ${good[0] + good[1]} ≤ ${k} ✓ and ${good[1]} ≤ ${m * good[0]} ✓.`,
              "Each other point breaks at least one of the inequalities.",
            ],
            tip: "The solution region is where ALL the shaded conditions overlap.",
          };
        },
      ],
    },
    {
      title: "Application of inequalities (linear programming)",
      makers: [
        (rng) => {
          const a = rng.int(6, 12);
          const b = rng.int(2, a - 2);
          const p = rng.int(2, 9);
          const q = rng.int(2, 9);
          const verts: [number, number][] = [
            [0, 0],
            [b, 0],
            [b, a - b],
            [0, a],
          ];
          const vals = verts.map(([x, y]) => p * x + q * y);
          const best = Math.max(...vals);
          const at = verts[vals.indexOf(best)];
          return {
            prompt: `Find the maximum value of P = ${p}x + ${q}y subject to x + y ≤ ${a}, x ≤ ${b}, x ≥ 0, y ≥ 0.`,
            options: options(String(best), vals.filter((v) => v !== best).map(String), (j) => String(best + j * p)),
            steps: [
              `The corners of the region are ${verts.map((v) => `(${v[0]}, ${v[1]})`).join(", ")}.`,
              `P at each corner: ${vals.join(", ")}. The greatest is ${best}, at (${at[0]}, ${at[1]}).`,
            ],
            tip: "The best value of a linear objective is always at a corner of the feasible region.",
          };
        },
      ],
    },
  ],
};

// ---------- Algebraic fractions ----------

export const SS2_ALGEBRAIC_FRACTIONS: SyllabusChapter = {
  n: 9,
  title: "Algebraic fractions",
  term: 2,
  world: "football",
  sections: [
    {
      title: "Simplification of algebraic fractions",
      makers: [
        (rng) => {
          const a = nonZero(rng, -7, 7);
          const b = nonZero(rng, -7, 7);
          const num = quad(1, a + b, a * b);
          return {
            prompt: `Simplify (${num}) ÷ (${lin(1, a)}).`,
            options: options(lin(1, b), [lin(1, -b), lin(1, a), lin(1, a + b)], (j) => lin(1, b + j)),
            steps: [
              `Factorise the top: ${num} = (${lin(1, a)})(${lin(1, b)}).`,
              `Cancel the common factor (${lin(1, a)}): ${lin(1, b)}.`,
            ],
            tip: "Factorise first. You can only cancel FACTORS, never terms joined by + or −.",
          };
        },
        (rng) => {
          const k = rng.int(2, 9);
          return {
            prompt: `Simplify (x² − ${k * k}) ÷ (x − ${k}).`,
            options: options(lin(1, k), [lin(1, -k), `x − ${k * k}`, "x"], (j) => lin(1, k + j)),
            steps: [
              `x² − ${k * k} is a difference of two squares: (x − ${k})(x + ${k}).`,
              `Cancel (x − ${k}): x + ${k}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Operations on algebraic fractions",
      makers: [
        (rng) => {
          const p = rng.int(1, 9);
          const q = rng.int(1, 9);
          const k = rng.int(2, 5);
          return {
            prompt: `Simplify ${p}/x + ${q}/(${k}x).`,
            options: options(
              `${p * k + q}/(${k}x)`,
              [`${p + q}/(${k}x)`, `${p + q}/(${k + 1}x)`, `${p * k + q}/x`],
              (j) => `${p * k + q + j}/(${k}x)`,
            ),
            steps: [
              `L.C.M. of x and ${k}x is ${k}x.`,
              `${p}/x = ${p * k}/(${k}x), so the sum is (${p * k} + ${q})/(${k}x) = ${p * k + q}/(${k}x).`,
            ],
            tip: "Change every fraction to the L.C.M. denominator before adding.",
          };
        },
        (rng) => {
          const a = nonZero(rng, -6, 6);
          const b = nonZero(rng, -6, 6);
          return b === a
            ? {
                prompt: "Simplify 1/(x + 1) − 1/(x + 2).",
                options: ["1/[(x + 1)(x + 2)]", "−1/[(x + 1)(x + 2)]", "1", "2x + 3"],
                steps: ["L.C.M.: (x + 1)(x + 2).", "Top: (x + 2) − (x + 1) = 1."],
              }
            : {
                prompt: `Simplify 1/(${lin(1, a)}) − 1/(${lin(1, b)}).`,
                options: options(
                  `${signed(b - a)}/[(${lin(1, a)})(${lin(1, b)})]`,
                  [
                    `${signed(a - b)}/[(${lin(1, a)})(${lin(1, b)})]`,
                    `0`,
                    `(${lin(2, a + b)})/[(${lin(1, a)})(${lin(1, b)})]`,
                  ],
                  (j) => `${signed(b - a + j)}/[(${lin(1, a)})(${lin(1, b)})]`,
                ),
                steps: [
                  `L.C.M. is (${lin(1, a)})(${lin(1, b)}).`,
                  `Top: (${lin(1, b)}) − (${lin(1, a)}) = ${signed(b - a)}.`,
                ],
                tip: "Put brackets round the second numerator before subtracting: the minus applies to every term.",
              };
        },
        (rng) => {
          const a = rng.int(2, 7);
          const b = rng.int(2, 9);
          return {
            prompt: `Simplify (x/${a}) ÷ (x²/${b}).`,
            options: options(
              `${frac(b, a)}x⁻¹ = ${b}/(${a}x)`,
              [`x³/${a * b}`, `${a}/(${b}x)`, `${b}x/${a}`],
              (j) => `${b + j}/(${a}x)`,
            ),
            steps: [
              `Dividing by a fraction: multiply by its reciprocal: x/${a} × ${b}/x².`,
              `= ${b}x/(${a}x²) = ${b}/(${a}x).`,
            ],
          };
        },
      ],
    },
    {
      title: "Equations involving fractions",
      makers: [
        (rng) => {
          const p = rng.pick([2, 3, 4, 5]);
          let q = rng.pick([2, 3, 4, 5, 6]);
          if (q === p) q = p + 1;
          const x = rng.int(-6, 12);
          const a = rng.int(-4, 6);
          const b = rng.int(-4, 6);
          return fracEq(p, q, x, a, b);
        },
      ],
    },
    {
      title: "Substitution in fractions",
      makers: [
        (rng) => {
          const x = nonZero(rng, -5, 6);
          let y = nonZero(rng, -5, 6);
          if (y === x) y = x + 1 || 2;
          const a = rng.int(1, 4);
          const top = a * x + y;
          const bottom = x - y;
          return {
            prompt: `If x = ${signed(x)} and y = ${signed(y)}, evaluate (${lin(a, 0)} + y) ÷ (x − y).`,
            options: options(
              frac(top, bottom),
              [frac(top, x + y || 1), frac(a * x - y, bottom), frac(-top, bottom === 0 ? 1 : bottom * 2)],
              (j) => frac(top + j, bottom),
            ),
            steps: [
              `Top: ${a} × (${signed(x)}) + (${signed(y)}) = ${signed(top)}.`,
              `Bottom: ${signed(x)} − (${signed(y)}) = ${signed(bottom)}. Answer ${frac(top, bottom)}.`,
            ],
            tip: "Put negative values in brackets when you substitute.",
          };
        },
      ],
    },
    {
      title: "Simultaneous equations involving fractions",
      makers: [
        (rng) => {
          const a = rng.pick([2, 3, 4]);
          const b = rng.pick([2, 3, 5]);
          const x = a * rng.int(1, 4);
          const y = b * rng.int(-3, 4);
          const c = x / a + y / b;
          const d = x - y;
          return {
            prompt: `Solve: x/${a} + y/${b} = ${signed(c)} and x − y = ${signed(d)}.`,
            options: options(
              `x = ${signed(x)}, y = ${signed(y)}`,
              [
                `x = ${signed(y)}, y = ${signed(x)}`,
                `x = ${signed(x)}, y = ${signed(-y)}`,
                `x = ${signed(x + a)}, y = ${signed(y + a)}`,
              ],
              (j) => `x = ${signed(x + j)}, y = ${signed(y + j)}`,
            ),
            steps: [
              `Clear fractions: multiply the first equation by ${a * b}: ${b}x + ${a}y = ${a * b * c}.`,
              `From x − y = ${signed(d)}, x = y ${d >= 0 ? "+" : "−"} ${Math.abs(d)}. Substitute: ${b}(y ${d >= 0 ? "+" : "−"} ${Math.abs(d)}) + ${a}y = ${a * b * c}, so y = ${signed(y)} and x = ${signed(x)}.`,
            ],
            tip: "Multiply through by the L.C.M. of the denominators first.",
          };
        },
      ],
    },
    {
      title: "Undefined algebraic fractions",
      makers: [
        (rng) => {
          const a = rng.int(2, 6);
          const b = nonZero(rng, -12, 12);
          const top = lin(1, rng.int(-5, 5));
          const ans = frac(b, a);
          return {
            prompt: `For what value of x is (${top}) ÷ (${lin(a, -b)}) undefined?`,
            options: options(ans, [frac(-b, a), frac(a, b), "0"], (j) => frac(b + j, a)),
            steps: ["A fraction is undefined when its denominator is 0.", `${lin(a, -b)} = 0 gives x = ${ans}.`],
            tip: "Undefined ⇔ denominator = 0. The numerator does not matter.",
          };
        },
        (rng) => {
          const k = rng.int(2, 9);
          return {
            prompt: `For what values of x is (x + 1) ÷ (x² − ${k * k}) undefined?`,
            options: options(
              `x = ${k} or x = −${k}`,
              [`x = ${k} only`, `x = −1`, `x = ${k * k}`],
              (j) => `x = ${k + j} or x = −${k + j}`,
            ),
            steps: [`x² − ${k * k} = 0 gives x² = ${k * k}.`, `x = ${k} or x = −${k}.`],
          };
        },
      ],
    },
  ],
};

function fracEq(p: number, q: number, x: number, a: number, b: number): MadeQuestion {
  const top = q * (x + a) - p * (x - b); // right-hand side × pq
  const c = frac(top, p * q);
  const coef = q - p;
  return {
    prompt: `Solve ${a === 0 ? "x" : `(${lin(1, a)})`}/${p} − ${b === 0 ? "x" : `(${lin(1, -b)})`}/${q} = ${c}.`,
    options: options(
      `x = ${signed(x)}`,
      [`x = ${signed(-x)}`, `x = ${signed(x + 1)}`, `x = ${signed(x - 2)}`],
      (j) => `x = ${signed(x + j + 2)}`,
    ),
    steps: [
      `Multiply every term by ${p * q}: ${q}(${lin(1, a)}) − ${p}(${lin(1, -b)}) = ${signed(top)}.`,
      `${lin(q, q * a)}${term(-p, "x")}${term(p * b)} = ${signed(top)}, so ${lead(coef, "x")} = ${signed(top - q * a - p * b)}.`,
      `x = ${signed(x)}.`,
    ],
    tip: "When clearing fractions, bracket each numerator: −p(x − b) = −px + pb.",
  };
}
