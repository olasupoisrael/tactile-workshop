// src/lib/class-practice/syllabus/ss2-extra-reasoning.ts
// More kinds of question for SSS 2 Chapters 7–9 (logical reasoning, linear
// inequalities, algebraic fractions), so every section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { frac, lin, num, options, signed, term } from "./helpers";
import type { MadeQuestion } from "./types";

const four = (answer: string, others: readonly string[]): [string, string, string, string] =>
  [answer, ...others.filter((o) => o !== answer).slice(0, 3)] as [string, string, string, string];

function bank(items: readonly { q: string; a: string; bad: readonly string[]; why: string }[]) {
  return (rng: Rng): MadeQuestion => {
    const it = rng.pick(items);
    return { prompt: it.q, options: four(it.a, it.bad), steps: [it.why] };
  };
}

const T = (b: boolean) => (b ? "True" : "False");

// ---------- Chapter 7: Logical reasoning ----------

const ch7: ExtraMakers = {
  "7|Statements and propositions": [
    bank([
      { q: "Which of these is a compound statement?", a: "It is raining and the road is wet.", bad: ["It is raining.", "The road is wet.", "Is it raining?"], why: "A compound statement joins simple statements with a connective such as and, or, if … then." },
      { q: "Which of these is NOT a proposition?", a: "Shut the window.", bad: ["Kano is in Nigeria.", "5 is an even number.", "A square has four equal sides."], why: "A proposition must be either true or false. A command is neither." },
      { q: "Which of these is an open sentence (neither true nor false until a value is given)?", a: "x + 3 = 10", bad: ["4 + 3 = 7", "4 + 3 = 10", "Lagos is a state."], why: "x + 3 = 10 is true only when x = 7, so on its own it has no truth value." },
    ]),
    (rng) => {
      const n = rng.int(2, 5);
      return {
        prompt: `A compound statement is built from ${n} simple statements. How many rows does its truth table need?`,
        options: options(String(2 ** n), [String(2 * n), String(n * n), String(n + 1)], (k) => String(2 ** n + k)),
        steps: ["Each simple statement can be T or F: 2 choices each.", `Rows = 2${n === 2 ? "²" : n === 3 ? "³" : n === 4 ? "⁴" : "⁵"} = ${2 ** n}.`],
      };
    },
  ],
  "7|Truth tables: conjunction, disjunction, negation and bi-implication": [
    (rng) => {
      const p = rng.next() < 0.5;
      const q = rng.next() < 0.5;
      const f = rng.pick([
        { s: "~p ∨ q", v: !p || q },
        { s: "p ∧ ~q", v: p && !q },
        { s: "~(p ∧ q)", v: !(p && q) },
        { s: "~p ↔ q", v: !p === q },
        { s: "~(p ∨ q)", v: !(p || q) },
      ]);
      return {
        prompt: `p is ${T(p).toLowerCase()} and q is ${T(q).toLowerCase()}. What is the truth value of ${f.s}?`,
        options: four(T(f.v), [T(!f.v), "It cannot be found", "Both true and false"]),
        steps: [`~p is ${T(!p).toLowerCase()} and ~q is ${T(!q).toLowerCase()}.`, `Work out ${f.s} step by step: it is ${T(f.v).toLowerCase()}.`],
      };
    },
  ],
  "7|Conditional statements: converse, inverse and contrapositive": [
    bank([
      { q: "Which of these always has the same truth value as p → q?", a: "Its contrapositive ~q → ~p", bad: ["Its converse q → p", "Its inverse ~p → ~q", "p ∧ q"], why: "A conditional and its contrapositive are logically equivalent." },
      { q: "The converse and the inverse of p → q are …", a: "equivalent to each other", bad: ["equivalent to p → q", "always false", "always true"], why: "The inverse ~p → ~q is the contrapositive of the converse q → p, so they match each other." },
      { q: "When is p → q false?", a: "Only when p is true and q is false", bad: ["Only when p is false and q is true", "When both are false", "When both are true"], why: "A promise is broken only when the condition happens and the result does not." },
    ]),
    (rng) => {
      const c = rng.pick([
        { p: "a number is divisible by 4", q: "it is even", conv: false },
        { p: "a triangle is equilateral", q: "it is isosceles", conv: false },
        { p: "x = 3", q: "x² = 9", conv: false },
        { p: "a shape is a square", q: "it has four right angles", conv: false },
      ]);
      return {
        prompt: `“If ${c.p}, then ${c.q}” is true. Is its converse true?`,
        options: [`No: “If ${c.q}, then ${c.p}” has counter-examples`, "Yes: the converse of a true statement is always true", `Yes: “If ${c.q}, then ${c.p}” is always true`, "It cannot be decided"],
        steps: [`The converse is “If ${c.q}, then ${c.p}”.`, "One counter-example is enough to make it false, so a true statement can have a false converse."],
      };
    },
  ],
  "7|Tautology and contradiction": [
    (rng) => {
      const c = rng.pick([
        { s: "(p → q) ↔ (~q → ~p)", a: "A tautology", why: "a conditional always has the same truth value as its contrapositive" },
        { s: "(p ∧ q) ∧ ~p", a: "A contradiction", why: "p ∧ q needs p true, but ~p needs p false" },
        { s: "~(p ∧ ~p)", a: "A tautology", why: "p ∧ ~p is always false, so its negation is always true" },
        { s: "p ∨ q", a: "Neither", why: "it is false when both p and q are false, and true otherwise" },
      ]);
      return {
        prompt: `Is ${c.s} a tautology, a contradiction or neither?`,
        options: four(c.a, ["A tautology", "A contradiction", "Neither", "A simple statement"]),
        steps: [`Check every row of the truth table: ${c.why}.`, `So it is ${c.a.toLowerCase()}.`],
      };
    },
    (rng) => {
      const n = rng.pick([4, 8]);
      const vars = n === 4 ? "p and q" : "p, q and r";
      return {
        prompt: `The last column of a truth table in ${vars} has F in every one of its ${n} rows. What is the statement called?`,
        options: four("A contradiction", ["A tautology", "A conditional", "A contrapositive"]),
        steps: ["A statement that is false in every row is a contradiction. True in every row would be a tautology."],
      };
    },
  ],
  "7|Laws of the algebra of logical statements": [
    bank([
      { q: "By De Morgan's law, ~(p ∨ q) is equivalent to …", a: "~p ∧ ~q", bad: ["~p ∨ ~q", "p ∧ q", "~p ∨ q"], why: "Negating an 'or' gives 'and' with both parts negated." },
      { q: "By De Morgan's law, ~(p ∧ q) is equivalent to …", a: "~p ∨ ~q", bad: ["~p ∧ ~q", "p ∨ q", "p ∧ ~q"], why: "Negating an 'and' gives 'or' with both parts negated." },
      { q: "Which law says p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)?", a: "The distributive law", bad: ["The commutative law", "The associative law", "De Morgan's law"], why: "Like a(b + c) = ab + ac, ∧ is spread over ∨." },
      { q: "What is ~(~p) equivalent to?", a: "p", bad: ["~p", "p ∧ ~p", "p ∨ ~p"], why: "Double negation: not (not p) is p." },
    ]),
    bank([
      { q: "Which law says p ∨ q ≡ q ∨ p?", a: "The commutative law", bad: ["The associative law", "The distributive law", "The idempotent law"], why: "Swapping the order of an 'or' (or an 'and') does not change it." },
      { q: "Which law says (p ∧ q) ∧ r ≡ p ∧ (q ∧ r)?", a: "The associative law", bad: ["The commutative law", "The distributive law", "De Morgan's law"], why: "Moving brackets in a chain of 'and' (or 'or') does not change it." },
      { q: "Which law says p ∧ p ≡ p?", a: "The idempotent law", bad: ["The identity law", "The commutative law", "The complement law"], why: "Repeating the same statement adds nothing." },
      { q: "p → q is equivalent to which of these?", a: "~p ∨ q", bad: ["p ∨ ~q", "~p ∧ q", "p ∧ ~q"], why: "p → q is false only when p is T and q is F, which is exactly when ~p ∨ q is false." },
    ]),
  ],
};

// ---------- Chapter 8: Linear inequalities ----------

const ch8: ExtraMakers = {
  "8|Linear inequalities in one variable": [
    (rng) => {
      const a = rng.int(2, 5);
      const x = rng.int(-4, 6);
      const b = rng.int(1, 12);
      const rhs = -a * x + b;
      return {
        prompt: `Solve ${b} − ${a}x > ${signed(rhs)}.`,
        options: four(`x < ${signed(x)}`, [`x > ${signed(x)}`, `x < ${signed(-x === x ? x + 1 : -x)}`, `x ≤ ${signed(x)}`]),
        steps: [`Subtract ${b}: −${a}x > ${signed(rhs - b)}.`, `Divide by −${a} and turn the sign round: x < ${signed(x)}.`],
        tip: "Multiplying or dividing by a negative number reverses the inequality.",
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const c = rng.int(b + 2 * a, 45);
      const max = Math.floor((c - b) / a);
      return {
        prompt: `A taxi charges ₦${b * 100} plus ₦${a * 100} per km. Musa has ₦${c * 100}. What is the greatest whole number of km he can travel?`,
        options: options(`${max} km`, [`${max + 1} km`, `${Math.floor(c / a)} km`, `${max - 1} km`], (k) => `${max + k + 1} km`),
        steps: [`${b * 100} + ${a * 100}d ≤ ${c * 100}, so ${a}d ≤ ${c - b}.`, `d ≤ ${num((c - b) / a, 2)}, so the greatest whole number is ${max}.`],
      };
    },
  ],
  "8|Combining inequalities (range of values)": [
    (rng) => {
      const lo = rng.int(-4, 2);
      const hi = lo + rng.int(3, 6);
      return {
        prompt: `x > ${signed(lo)} and x ≤ ${signed(hi)}. Combine them into one statement.`,
        options: four(`${signed(lo)} < x ≤ ${signed(hi)}`, [`${signed(lo)} ≤ x < ${signed(hi)}`, `${signed(hi)} < x ≤ ${signed(lo)}`, `x < ${signed(lo)} or x ≥ ${signed(hi)}`]),
        steps: ["Write the smaller limit on the left and the larger on the right, keeping each sign.", `${signed(lo)} < x ≤ ${signed(hi)}.`],
      };
    },
  ],
  "8|Inequalities in two variables (the Cartesian plane)": [
    (rng) => {
      const c = rng.pick([
        { r: "the region below the line y = 3, line drawn broken", a: "y < 3" },
        { r: "the region above the line y = 3, line drawn solid", a: "y ≥ 3" },
        { r: "the region to the left of the line x = 2, line drawn broken", a: "x < 2" },
        { r: "the region to the right of the line x = 2, line drawn solid", a: "x ≥ 2" },
      ]);
      return {
        prompt: `Which inequality describes ${c.r}?`,
        options: four(c.a, ["y < 3", "y ≥ 3", "x < 2", "x ≥ 2", "y ≤ 3"].filter((o) => o !== c.a)),
        steps: ["A broken line means the line itself is not included (< or >); a solid line means it is (≤ or ≥).", `So the region is ${c.a}.`],
      };
    },
    (rng) => {
      const m = rng.int(1, 3);
      const c = rng.int(-2, 3);
      const x = rng.int(-2, 3);
      const y = m * x + c + rng.pick([-2, -1, 1, 2]);
      const above = y > m * x + c;
      return {
        prompt: `Does the point (${signed(x)}, ${signed(y)}) lie in the region y > ${lin(m, c)}?`,
        options: [above ? "Yes" : "No", above ? "No" : "Yes", "Only if the line is solid", "It lies on the line"],
        steps: [`At x = ${signed(x)}, the line gives y = ${signed(m * x + c)}.`, `${signed(y)} is ${above ? "greater" : "less"} than ${signed(m * x + c)}, so ${above ? "yes" : "no"}.`],
      };
    },
  ],
  "8|Simultaneous inequalities": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = a + rng.int(2, 5);
      const ints = b - a - 1;
      return {
        prompt: `How many whole numbers satisfy both x > ${a} and x < ${b}?`,
        options: options(String(ints), [String(b - a), String(b - a + 1), String(b + a)], (k) => String(ints + k + 2)),
        steps: [`The whole numbers are ${Array.from({ length: ints }, (_, i) => a + 1 + i).join(", ")}.`, `That is ${ints}.`],
      };
    },
    (rng) => {
      const k = rng.int(4, 8);
      return {
        prompt: `The region x ≥ 0, y ≥ 0 and x + y ≤ ${k} is a triangle. What are its corner points?`,
        options: four(`(0, 0), (${k}, 0) and (0, ${k})`, [`(0, 0), (${k}, ${k}) and (0, ${k})`, `(${k}, 0), (0, ${k}) and (${k}, ${k})`, `(0, 0), (1, ${k - 1}) and (${k}, 0)`]),
        steps: ["x ≥ 0 and y ≥ 0 give the axes; x + y = k cuts them at (k, 0) and (0, k).", `Corners: (0, 0), (${k}, 0), (0, ${k}).`],
      };
    },
  ],
  "8|Application of inequalities (linear programming)": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.pick([2, 3, 4, 5, 6].filter((v) => v !== a));
      const tot = rng.int(20, 50);
      return {
        prompt: `A trader has ₦${tot * 100} to buy x bags of rice at ₦${a * 100} each and y bags of beans at ₦${b * 100} each. Which inequality shows this?`,
        options: four(`${lin(a, 0)}${term(b, "y")} ≤ ${tot}`, [`${lin(a, 0)}${term(b, "y")} ≥ ${tot}`, `x + y ≤ ${tot}`, `${lin(b, 0)}${term(a, "y")} ≤ ${tot}`]),
        steps: [`Cost = ${a * 100}x + ${b * 100}y, which must not be more than ${tot * 100}.`, `Divide by 100: ${lin(a, 0)}${term(b, "y")} ≤ ${tot}.`],
      };
    },
    (rng) => {
      const [p, q] = [rng.int(2, 6), rng.int(2, 6)];
      let corners: [number, number][] = [];
      let vals: number[] = [];
      do {
        corners = [[0, 0], [rng.int(3, 8), 0], [0, rng.int(3, 8)], [rng.int(2, 5), rng.int(2, 5)]];
        vals = corners.map(([x, y]) => p * x + q * y);
      } while (vals.filter((v) => v === Math.max(...vals)).length > 1);
      const best = Math.max(...vals);
      const at = corners[vals.indexOf(best)];
      return {
        prompt: `The corners of a feasible region are ${corners.map(([x, y]) => `(${x}, ${y})`).join(", ")}. Find the maximum of P = ${p}x + ${q}y.`,
        options: options(String(best), vals.filter((v) => v !== best).map(String), (k) => String(best + k)),
        steps: [`Check every corner: ${corners.map(([x, y], i) => `(${x}, ${y}) → ${vals[i]}`).join("; ")}.`, `The greatest is ${best}, at (${at[0]}, ${at[1]}).`],
        tip: "The maximum or minimum of a linear programme is always at a corner of the region.",
      };
    },
  ],
};

// ---------- Chapter 9: Algebraic fractions ----------

const ch9: ExtraMakers = {
  "9|Simplification of algebraic fractions": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 7);
      return {
        prompt: `Simplify (${a}x + ${a * b}) ÷ (x² + ${b}x).`,
        options: four(`${a}/x`, [`${a}`, `${a}/(x + ${b})`, `${a}x/${b}`]),
        steps: [`Factorise: top ${a}(x + ${b}), bottom x(x + ${b}).`, `Cancel (x + ${b}): ${a}/x.`],
      };
    },
  ],
  "9|Equations involving fractions": [
    (rng) => {
      // a/(x + p) = b/(x + q) with x + p = a·t and x + q = b·t.
      const a = rng.int(2, 5);
      const b = rng.pick([2, 3, 4, 5, 6].filter((v) => v !== a));
      const t = rng.int(1, 3);
      const x = rng.pick([-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8].filter((v) => v !== a * t && v !== b * t));
      const p = a * t - x;
      const q = b * t - x;
      return {
        prompt: `Solve ${a}/(x${term(p)}) = ${b}/(x${term(q)}).`,
        options: options(`x = ${signed(x)}`, [`x = ${signed(-x === x ? x + 2 : -x)}`, `x = ${signed(x + 1)}`, `x = ${signed(p - q)}`], (k) => `x = ${signed(x + k + 2)}`),
        steps: [`Cross-multiply: ${a}(x${term(q)}) = ${b}(x${term(p)}).`, `${lin(a, a * q)} = ${lin(b, b * p)}, so ${a - b}x = ${b * p - a * q}.`, `x = ${signed(x)}.`],
      };
    },
    (rng) => {
      const [a, b] = rng.pick([[2, 3], [3, 4], [2, 5], [3, 6], [4, 6]] as const);
      const k = rng.int(1, 4);
      const x = k * a * b;
      const c = x / a + x / b;
      return {
        prompt: `Solve x/${a} + x/${b} = ${c}.`,
        options: options(String(x), [String(c * (a + b)), String((c * a * b) / (a * b)), String(x + a * b)], (j) => String(x + j)),
        steps: [`Multiply every term by ${a * b}: ${b}x + ${a}x = ${c * a * b}.`, `${a + b}x = ${c * a * b}, so x = ${x}.`],
      };
    },
  ],
  "9|Substitution in fractions": [
    (rng) => {
      const [p, q] = rng.pick([[3, 4], [2, 5], [5, 3], [4, 7], [1, 2]] as const);
      return {
        prompt: `If a/b = ${p}/${q}, find the value of (2a + b)/(a + b).`,
        options: options(frac(2 * p + q, p + q), [frac(2 * p + q, q), frac(p + q, 2 * p + q), frac(2 * p, p + q)], (k) => frac(2 * p + q + k, p + q)),
        steps: [`Put a = ${p}k and b = ${q}k.`, `(2a + b)/(a + b) = ${2 * p + q}k/${p + q}k = ${frac(2 * p + q, p + q)}.`],
      };
    },
    (rng) => {
      const x = rng.int(2, 6);
      const y = rng.pick([2, 3, 4, 5, 6, 7].filter((v) => v !== x));
      return {
        prompt: `Evaluate 1/x + 1/y when x = ${x} and y = ${y}.`,
        options: options(frac(x + y, x * y), [frac(2, x + y), frac(1, x + y), frac(x * y, x + y)], (k) => frac(x + y + k, x * y)),
        steps: [`1/${x} + 1/${y} = ${y}/${x * y} + ${x}/${x * y}.`, `= ${frac(x + y, x * y)}.`],
      };
    },
  ],
  "9|Simultaneous equations involving fractions": [
    (rng) => {
      const x = rng.int(1, 5);
      const y = rng.pick([1, 2, 3, 4, 5, 6].filter((v) => v !== x));
      return {
        prompt: `Solve: 1/x + 1/y = ${frac(x + y, x * y)} and 1/x − 1/y = ${frac(y - x, x * y)}.`,
        options: four(`x = ${x}, y = ${y}`, [`x = ${y}, y = ${x}`, `x = ${x + 1}, y = ${y}`, `x = ${frac(1, x)}, y = ${frac(1, y)}`]),
        steps: ["Let u = 1/x and v = 1/y. Add the equations: 2u = " + frac(2 * y, x * y) + `, so u = ${frac(1, x)}.`, `So x = ${x}. Then v = ${frac(1, y)}, so y = ${y}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.pick([2, 3, 4, 5, 6, 7].filter((v) => v !== a));
      const k = rng.int(2, 5);
      return {
        prompt: `Solve: x/${a} = y/${b} and x + y = ${k * (a + b)}.`,
        options: four(`x = ${k * a}, y = ${k * b}`, [`x = ${k * b}, y = ${k * a}`, `x = ${a}, y = ${b}`, `x = ${k * a + 1}, y = ${k * b - 1}`]),
        steps: [`Let x/${a} = y/${b} = k, so x = ${a}k and y = ${b}k.`, `${a + b}k = ${k * (a + b)}, so k = ${k}: x = ${k * a}, y = ${k * b}.`],
      };
    },
  ],
  "9|Undefined algebraic fractions": [
    (rng) => {
      const r1 = rng.int(1, 5);
      const r2 = rng.pick([1, 2, 3, 4, 5, 6].filter((v) => v !== r1));
      return {
        prompt: `For what values of x is (x + 7)/(x² − ${r1 + r2}x + ${r1 * r2}) undefined?`,
        options: four(`x = ${Math.min(r1, r2)} or x = ${Math.max(r1, r2)}`, [`x = ${-Math.min(r1, r2)} or x = ${-Math.max(r1, r2)}`, "x = −7", `x = ${r1 * r2}`]),
        steps: ["A fraction is undefined when its denominator is 0.", `x² − ${r1 + r2}x + ${r1 * r2} = (x − ${Math.min(r1, r2)})(x − ${Math.max(r1, r2)}) = 0.`],
      };
    },
  ],
};

export const SS2_EXTRA_REASONING: ExtraMakers = { ...ch7, ...ch8, ...ch9 };
