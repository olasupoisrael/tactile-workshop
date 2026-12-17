// src/lib/class-practice/syllabus/fm1-extra-a.ts
// More kinds of question for SSS 1 Further Mathematics Chapters 1–7 (sets,
// binary operations, surds, sequences, inequalities, mappings), so every
// section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { gcd, lin, nonZero, num, options, quad, signed } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const set = (xs: readonly number[]) => (xs.length ? `{${[...xs].sort((a, b) => a - b).join(", ")}}` : "∅");
const pickSet = (rng: Rng, from: readonly number[], lo: number, hi: number) => rng.shuffle([...from]).slice(0, rng.int(lo, hi)).sort((a, b) => a - b);
const U10 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// ---------- Chapter 1: Sets ----------

const ch1: ExtraMakers = {
  "1|Finite and infinite sets": [
    fact([
      { q: "Which of these sets is infinite?", a: "{x : x is an even number}", w: ["{x : x is a day of the week}", "{x : x is a letter of the alphabet}", "{x : x is a state in Nigeria}"] },
      { q: "Which of these sets is finite?", a: "{x : x is a factor of 36}", w: ["{x : x is a multiple of 3}", "{x : x is a prime number}", "{x : x is a whole number greater than 5}"] },
      { q: "{x : x is a real number between 0 and 1} is:", a: "infinite", w: ["finite with 1 member", "empty", "finite with 2 members"] },
    ]),
    (rng) => {
      const a = rng.int(2, 9);
      const b = a + rng.int(5, 20);
      const n = b - a - 1;
      return {
        prompt: `How many members has {x : x is an integer, ${a} < x < ${b}}?`,
        options: options(String(n), [String(b - a), String(b - a + 1), String(n - 1)], (k) => String(n + k + 1)),
        steps: [`The members are ${a + 1}, ${a + 2}, …, ${b - 1}.`, `Count = ${b - 1} − ${a + 1} + 1 = ${n}.`],
      };
    },
  ],
  "1|Equality of sets": [
    (rng) => {
      const xs = pickSet(rng, U10, 3, 5);
      const shuffled = rng.shuffle([...xs, xs[0]]);
      const other = [...xs.slice(1), xs[0] + 10];
      return {
        prompt: `A = {${shuffled.join(", ")}}. Which set is equal to A?`,
        options: options(set(xs), [set(other), set(xs.slice(1)), set([...xs, 11])], (k) => set([...xs.slice(0, -1), xs[xs.length - 1] + k + 20])),
        steps: ["Order and repeated members do not matter.", `A = ${set(xs)}.`],
      };
    },
    (rng) => {
      const x = rng.int(2, 9);
      const y = rng.int(2, 9);
      return {
        prompt: `If {x + ${x}, 7} = {${2 * x}, y − ${y}}, find x and y.`,
        options: options(`x = ${x}, y = ${7 + y}`, [`x = ${2 * x}, y = ${7 + y}`, `x = ${x}, y = ${7 - y}`, `x = ${x}, y = ${y}`], (k) => `x = ${x + k}, y = ${7 + y}`),
        steps: [`Equal sets have the same members: x + ${x} = ${2 * x} and y − ${y} = 7.`, `x = ${x}, y = ${7 + y}.`],
      };
    },
  ],
  "1|The universal set, the unit set and the empty set": [
    fact([
      { q: "A set with exactly one member is called:", a: "a unit (singleton) set", w: ["an empty set", "a universal set", "an infinite set"] },
      { q: "{x : x is a whole number, x + 3 = 2} is:", a: "the empty set ∅", w: ["{−1}", "{1}", "{0}"], why: "x = −1 is not a whole number, so no member fits." },
      { q: "{x : x is an even prime number} is:", a: "a unit set {2}", w: ["the empty set", "an infinite set", "{2, 4}"] },
      { q: "The complement of the universal set is:", a: "the empty set", w: ["the universal set", "a unit set", "the power set"] },
    ]),
    (rng) => {
      const A = pickSet(rng, U10, 3, 6);
      const comp = U10.filter((x) => !A.includes(x));
      return {
        prompt: `U = {1, 2, …, 10} and A = ${set(A)}. How many members has A'?`,
        options: options(String(comp.length), [String(A.length), String(10), String(comp.length + 1)], (k) => String(comp.length + k + 1)),
        steps: [`A' = ${set(comp)}.`, `n(A') = 10 − ${A.length} = ${comp.length}.`],
      };
    },
  ],
  "1|The cardinality of a set": [
    (rng) => {
      const n = rng.int(10, 40);
      const evens = Math.floor(n / 2);
      return {
        prompt: `Find n(P), where P = {x : x is an even number, 1 ≤ x ≤ ${n}}.`,
        options: options(String(evens), [String(n), String(evens + 1), String(n - evens + 1)], (k) => String(evens + k + 1)),
        steps: [`P = {2, 4, …, ${2 * evens}}.`, `n(P) = ${evens}.`],
      };
    },
  ],
  "1|The intersection of sets": [
    (rng) => {
      const a = rng.pick([2, 3]);
      const b = rng.pick([3, 4, 5].filter((x) => x !== a));
      const n = rng.int(20, 40);
      const both = Math.floor(n / ((a * b) / gcd(a, b)));
      return {
        prompt: `A = multiples of ${a} up to ${n}, B = multiples of ${b} up to ${n}. Find n(A ∩ B).`,
        options: options(String(both), [String(Math.floor(n / a) + Math.floor(n / b)), String(Math.floor(n / (a * b)) + 1), String(both + 2)], (k) => String(both + k)),
        steps: [`A ∩ B = multiples of ${(a * b) / gcd(a, b)} (the LCM).`, `${n} ÷ ${(a * b) / gcd(a, b)} → ${both} members.`],
      };
    },
    (rng) => {
      const A = pickSet(rng, U10, 4, 6);
      const B = pickSet(rng, U10, 4, 6);
      const I = A.filter((x) => B.includes(x));
      return {
        prompt: `A = ${set(A)} and B = ${set(B)}. Find A ∩ B.`,
        options: options(set(I), [set([...new Set([...A, ...B])]), set(A.filter((x) => !B.includes(x))), set(I.length ? I.slice(1) : [A[0]])], (k) => set([...I, 10 + k])),
        steps: ["A ∩ B holds the members in BOTH sets.", `A ∩ B = ${set(I)}.`],
      };
    },
  ],
  "1|The union of sets": [
    (rng) => {
      const na = rng.int(10, 30);
      const nb = rng.int(10, 30);
      const both = rng.int(2, Math.min(na, nb) - 2);
      return {
        prompt: `n(A) = ${na}, n(B) = ${nb} and n(A ∩ B) = ${both}. Find n(A ∪ B).`,
        options: options(String(na + nb - both), [String(na + nb), String(na + nb + both), String(na + nb - 2 * both)], (k) => String(na + nb - both + k)),
        steps: ["n(A ∪ B) = n(A) + n(B) − n(A ∩ B).", `= ${na} + ${nb} − ${both} = ${na + nb - both}.`],
      };
    },
  ],
  "1|Venn diagrams": [
    (rng) => {
      const total = rng.int(40, 60);
      const f = rng.int(15, 30);
      const h = rng.int(10, 25);
      const both = rng.int(3, 9);
      const neither = total - (f + h - both);
      return {
        prompt: `In a class of ${total}, ${f} play football, ${h} play hockey and ${both} play both. How many play neither?`,
        options: options(String(neither), [String(total - f - h), String(total - f - h + 2 * both), String(neither + both)], (k) => String(neither + k + 1)),
        steps: [`Play at least one = ${f} + ${h} − ${both} = ${f + h - both}.`, `Neither = ${total} − ${f + h - both} = ${neither}.`],
      };
    },
  ],
  "1|Disjoint sets": [
    fact([
      { q: "Two sets are disjoint if:", a: "they have no members in common", w: ["they have the same members", "one is a subset of the other", "they have the same number of members"] },
      { q: "If A and B are disjoint, A ∩ B is:", a: "∅", w: ["A", "B", "A ∪ B"] },
      { q: "Which pair of sets is disjoint?", a: "{odd numbers} and {even numbers}", w: ["{prime numbers} and {odd numbers}", "{factors of 12} and {factors of 18}", "{multiples of 2} and {multiples of 3}"] },
    ]),
    (rng) => {
      const na = rng.int(5, 20);
      const nb = rng.int(5, 20);
      return {
        prompt: `A and B are disjoint sets with n(A) = ${na} and n(B) = ${nb}. Find n(A ∪ B).`,
        options: options(String(na + nb), [String(Math.abs(na - nb)), String(na * nb), String(na + nb - 1)], (k) => String(na + nb + k)),
        steps: ["Disjoint: n(A ∩ B) = 0.", `n(A ∪ B) = ${na} + ${nb} = ${na + nb}.`],
      };
    },
  ],
  "1|Power set": [
    (rng) => {
      const n = rng.int(2, 6);
      return {
        prompt: `A set has ${n} members. How many members has its power set?`,
        options: options(String(2 ** n), [String(n * n), String(2 * n), String(2 ** n - 1)], (k) => String(2 ** n + k)),
        steps: [`A set with n members has 2ⁿ subsets.`, `2${"⁰¹²³⁴⁵⁶"[n]} = ${2 ** n}.`],
      };
    },
    (rng) => {
      const [a, b] = rng.shuffle(["p", "q", "r", "s"]).slice(0, 2).sort();
      return {
        prompt: `List the power set of {${a}, ${b}}.`,
        options: options(`{∅, {${a}}, {${b}}, {${a}, ${b}}}`, [`{{${a}}, {${b}}}`, `{∅, {${a}}, {${b}}}`, `{{${a}}, {${b}}, {${a}, ${b}}}`], () => `{${a}, ${b}}`),
        steps: ["The power set is the set of ALL subsets, including ∅ and the set itself.", "2² = 4 subsets."],
      };
    },
  ],
  "1|Classification involving three sets": [
    (rng) => {
      const abc = rng.int(2, 5);
      const ab = rng.int(2, 6);
      const bc = rng.int(2, 6);
      const ac = rng.int(2, 6);
      const a = rng.int(5, 12);
      const b = rng.int(5, 12);
      const c = rng.int(5, 12);
      const total = abc + ab + bc + ac + a + b + c;
      return {
        prompt: `In a Venn diagram of three sets, the regions hold: only A ${a}, only B ${b}, only C ${c}, A and B only ${ab}, B and C only ${bc}, A and C only ${ac}, all three ${abc}. How many are in at least one set?`,
        options: options(String(total), [String(total - abc), String(a + b + c), String(total + 2 * abc)], (k) => String(total + k)),
        steps: ["Add every region once.", `${a} + ${b} + ${c} + ${ab} + ${bc} + ${ac} + ${abc} = ${total}.`],
      };
    },
    (rng) => {
      const abc = rng.int(2, 5);
      const ab = rng.int(abc + 2, abc + 8);
      const nA = rng.int(ab + 8, ab + 20);
      const ac = rng.int(abc + 1, abc + 5);
      const onlyA = nA - ab - ac + abc;
      return {
        prompt: `n(A) = ${nA}, n(A ∩ B) = ${ab}, n(A ∩ C) = ${ac} and n(A ∩ B ∩ C) = ${abc}. How many are in A only?`,
        options: options(String(onlyA), [String(nA - ab - ac), String(nA - ab), String(onlyA + abc)], (k) => String(onlyA + k + 1)),
        steps: [`A only = n(A) − n(A ∩ B) − n(A ∩ C) + n(A ∩ B ∩ C).`, `= ${nA} − ${ab} − ${ac} + ${abc} = ${onlyA}.`],
      };
    },
  ],
  "1|Laws of algebra of sets": [
    fact([
      { q: "A ∪ (B ∩ C) = ?", a: "(A ∪ B) ∩ (A ∪ C)", w: ["(A ∩ B) ∪ (A ∩ C)", "(A ∪ B) ∪ C", "A ∩ B ∩ C"], why: "Distributive law: ∪ distributes over ∩." },
      { q: "(A ∪ B)' = ?", a: "A' ∩ B'", w: ["A' ∪ B'", "A ∩ B", "A' ∪ B"], why: "De Morgan's law." },
      { q: "(A ∩ B)' = ?", a: "A' ∪ B'", w: ["A' ∩ B'", "A ∪ B", "A ∩ B'"], why: "De Morgan's law." },
      { q: "A ∩ A' = ?", a: "∅", w: ["U", "A", "A'"] },
    ]),
    fact([
      { q: "A ∪ ∅ = ?", a: "A", w: ["∅", "U", "A'"] },
      { q: "A ∩ U = ?", a: "A", w: ["U", "∅", "A'"] },
      { q: "A ∪ A' = ?", a: "U", w: ["∅", "A", "A'"] },
      { q: "(A')' = ?", a: "A", w: ["A'", "U", "∅"] },
    ]),
  ],
};

// ---------- Chapter 2: Binary operations ----------

const ops = [
  { s: "a * b = a + b + ab", f: (a: number, b: number) => a + b + a * b, comm: true, assoc: true },
  { s: "a * b = a − b", f: (a: number, b: number) => a - b, comm: false, assoc: false },
  { s: "a * b = 2a + b", f: (a: number, b: number) => 2 * a + b, comm: false, assoc: false },
  { s: "a * b = ab + 1", f: (a: number, b: number) => a * b + 1, comm: true, assoc: false },
];

const ch2: ExtraMakers = {
  "2|Closure property": [
    fact([
      { q: "Is subtraction closed on the set of natural numbers {1, 2, 3, …}?", a: "No, e.g. 2 − 5 is not a natural number", w: ["Yes, always", "Yes, because 5 − 2 = 3", "No, because 2 − 2 = 0 is natural"] },
      { q: "Is division closed on the set of integers?", a: "No, e.g. 1 ÷ 2 is not an integer", w: ["Yes, always", "Yes, except for 0 ÷ 0", "No, because 4 ÷ 2 = 2"] },
      { q: "Is multiplication closed on the set of odd numbers?", a: "Yes: odd × odd is always odd", w: ["No: 3 × 5 = 15", "No: odd × odd is even", "Only for primes"] },
      { q: "Is addition closed on the set of odd numbers?", a: "No: 3 + 5 = 8 is even", w: ["Yes, always", "Yes: 3 + 5 = 8", "Only for primes"] },
    ]),
    (rng) => {
      const S = [0, 1];
      const op = rng.pick([
        { s: "a * b = ab", ok: true },
        { s: "a * b = a + b", ok: false },
        { s: "a * b = |a − b|", ok: true },
        { s: "a * b = a + b + 1", ok: false },
      ]);
      return {
        prompt: `Is the operation ${op.s} closed on the set {${S.join(", ")}}?`,
        options: options(op.ok ? "Yes" : "No", [op.ok ? "No" : "Yes", "Only for a = b", "It cannot be decided"], () => "Only for 0"),
        steps: ["Work out a * b for every pair from {0, 1}.", op.ok ? "Every answer is 0 or 1, so it is closed." : "1 * 1 gives a number outside {0, 1}, so it is not closed."],
      };
    },
  ],
  "2|Associative property": [
    (rng) => {
      const op = rng.pick(ops);
      const a = rng.int(1, 4);
      const b = rng.int(1, 4);
      const c = rng.int(1, 4);
      const left = op.f(op.f(a, b), c);
      return {
        prompt: `Given ${op.s}, evaluate (${a} * ${b}) * ${c}.`,
        options: options(String(left), [String(op.f(a, op.f(b, c))), String(op.f(a, b)), String(left + 1)], (k) => String(left + k + 1)),
        steps: [`${a} * ${b} = ${op.f(a, b)}.`, `${op.f(a, b)} * ${c} = ${left}.`],
      };
    },
    fact([
      { q: "Is a * b = a + b + ab associative on real numbers?", a: "Yes", w: ["No", "Only for positive numbers", "Only when a = b"], why: "(a * b) * c and a * (b * c) both equal a + b + c + ab + bc + ca + abc." },
      { q: "Is subtraction associative on real numbers?", a: "No: (5 − 3) − 1 ≠ 5 − (3 − 1)", w: ["Yes, always", "Only for whole numbers", "Yes: 5 − 3 − 1 = 1"] },
      { q: "Which operation on real numbers is associative?", a: "multiplication", w: ["subtraction", "division", "a * b = a − 2b"] },
    ]),
  ],
  "2|Distributive property": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      const c = rng.int(2, 6);
      return {
        prompt: `Multiplication distributes over addition. Use this to write ${a} × (${b} + ${c}) another way.`,
        options: options(`${a} × ${b} + ${a} × ${c}`, [`${a} × ${b} + ${c}`, `(${a} + ${b}) × (${a} + ${c})`, `${a} + ${b} × ${c}`], (k) => `${a + k} × ${b} + ${a} × ${c}`),
        steps: ["a × (b + c) = a × b + a × c.", `Both sides equal ${a * (b + c)}.`],
      };
    },
    fact([
      { q: "Does addition distribute over multiplication on real numbers? (Is a + bc = (a + b)(a + c)?)", a: "No: 1 + 2 × 3 = 7 but (1 + 2)(1 + 3) = 12", w: ["Yes, always", "Only for positive numbers", "Yes: both give 7"] },
      { q: "On sets, ∩ distributes over ∪ means:", a: "A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)", w: ["A ∩ (B ∪ C) = (A ∪ B) ∩ (A ∪ C)", "A ∩ B = B ∩ A", "(A ∩ B) ∩ C = A ∩ (B ∩ C)"] },
    ]),
  ],
  "2|The identity element": [
    (rng) => {
      const k = rng.int(2, 9);
      return {
        prompt: `The operation a * b = a + b − ${k} is defined on real numbers. Find the identity element e.`,
        options: options(String(k), [String(-k), "0", "1"], (j) => String(k + j)),
        steps: [`a * e = a means a + e − ${k} = a.`, `So e = ${k}.`],
      };
    },
  ],
  "2|The inverse element": [
    (rng) => {
      const k = rng.int(2, 6);
      const a = rng.int(1, 12);
      const inv = 2 * k - a;
      return {
        prompt: `Under a * b = a + b − ${k} the identity is ${k}. Find the inverse of ${a}.`,
        options: options(signed(inv), [signed(-a), signed(k - a), signed(a - k)], (j) => signed(inv + j)),
        steps: [`${a} * x = ${k} means ${a} + x − ${k} = ${k}.`, `x = ${2 * k} − ${a} = ${signed(inv)}.`],
      };
    },
  ],
};

// ---------- Chapter 4: Surds ----------

const SQF = [2, 3, 5, 6, 7];

const ch4: ExtraMakers = {
  "4|Surds": [
    (rng) => {
      const sq = [4, 9, 16, 25, 36, 49, 64];
      const non = rng.pick([2, 3, 5, 6, 7, 8, 10, 12]);
      const rats = rng.shuffle(sq).slice(0, 3).map((n) => `√${n}`);
      return {
        prompt: "Which of these is a surd?",
        options: [`√${non}`, ...rats] as [string, string, string, string],
        steps: [`√${non} cannot be written exactly as a fraction: it is a surd.`, "The others are perfect squares."],
      };
    },
    fact([
      { q: "A surd is:", a: "an irrational root of a rational number", w: ["any square root", "a recurring decimal", "a negative number"] },
      { q: "Which is NOT a surd?", a: "√(9/4)", w: ["√2", "√(2/3)", "∛5"], why: "√(9/4) = 3/2, a rational number." },
      { q: "∛8 is:", a: "not a surd, it equals 2", w: ["a surd", "irrational", "equal to 2√2"] },
    ]),
  ],
  "4|Rules of surds": [
    (rng) => {
      const a = rng.pick(SQF);
      const b = rng.pick(SQF.filter((x) => x !== a));
      return {
        prompt: `Simplify √${a} × √${b}.`,
        options: options(`√${a * b}`, [`√${a + b}`, `${a * b}`, `${a}√${b}`], (k) => `√${a * b + k}`),
        steps: ["√a × √b = √(ab).", `= √${a * b}.`],
      };
    },
  ],
  "4|Basic forms": [
    (rng) => {
      const k = rng.int(2, 7);
      const s = rng.pick(SQF);
      return {
        prompt: `Express √${k * k * s} in its basic (simplest) form.`,
        options: options(`${k}√${s}`, [`${s}√${k}`, `${k * k}√${s}`, `√${k}√${s}`], (j) => `${k + j}√${s}`),
        steps: [`${k * k * s} = ${k * k} × ${s}.`, `√${k * k * s} = √${k * k} × √${s} = ${k}√${s}.`],
      };
    },
    (rng) => {
      const k = rng.int(2, 6);
      const s = rng.pick(SQF);
      return {
        prompt: `Write ${k}√${s} as the square root of a single number.`,
        options: options(`√${k * k * s}`, [`√${k * s}`, `√${k + s}`, `√${k * s * s}`], (j) => `√${k * k * s + j}`),
        steps: [`${k} = √${k * k}.`, `${k}√${s} = √(${k * k} × ${s}) = √${k * k * s}.`],
      };
    },
  ],
  "4|Similar surds": [
    (rng) => {
      const s = rng.pick([2, 3, 5]);
      const a = rng.int(2, 5);
      const b = rng.int(2, 5);
      const res = a + b;
      return {
        prompt: `Simplify √${a * a * s} + √${b * b * s}.`,
        options: options(`${res}√${s}`, [`√${(a * a + b * b) * s}`, `${a * b}√${s}`, `${res}√${2 * s}`], (k) => `${res + k}√${s}`),
        steps: [`√${a * a * s} = ${a}√${s} and √${b * b * s} = ${b}√${s}: similar surds.`, `${a}√${s} + ${b}√${s} = ${res}√${s}.`],
      };
    },
    fact([
      { q: "Which pair are similar surds?", a: "√8 and √18", w: ["√8 and √12", "√3 and √6", "√5 and √10"], why: "√8 = 2√2 and √18 = 3√2." },
      { q: "Which pair are similar surds?", a: "√12 and √27", w: ["√12 and √18", "√2 and √3", "√20 and √8"], why: "√12 = 2√3 and √27 = 3√3." },
    ]),
  ],
  "4|Conjugate surds": [
    (rng) => {
      const a = rng.int(2, 6);
      const s = rng.pick(SQF);
      return {
        prompt: `Multiply (${a} + √${s})(${a} − √${s}).`,
        options: options(String(a * a - s), [String(a * a + s), `${a * a} − √${s}`, String(a * a - s * s)], (k) => String(a * a - s + k)),
        steps: ["(a + √b)(a − √b) = a² − b.", `${a * a} − ${s} = ${a * a - s}.`],
      };
    },
  ],
  "4|Equality of surds": [
    (rng) => {
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const s = rng.pick(SQF);
      return {
        prompt: `If x + y√${s} = ${a} + ${b}√${s}, where x and y are rational, find x and y.`,
        options: options(`x = ${a}, y = ${b}`, [`x = ${b}, y = ${a}`, `x = ${a}, y = ${b * s}`, `x = ${a + b}, y = 0`], (k) => `x = ${a + k}, y = ${b}`),
        steps: ["Rational parts are equal and surd parts are equal.", `x = ${a}, y = ${b}.`],
      };
    },
    (rng) => {
      const p = rng.int(1, 5);
      const s = rng.pick([2, 3, 5]);
      return {
        prompt: `Find rational a and b if (${p} + √${s})² = a + b√${s}.`,
        options: options(`a = ${p * p + s}, b = ${2 * p}`, [`a = ${p * p}, b = ${2 * p}`, `a = ${p * p + s}, b = ${p}`, `a = ${p * p + s * s}, b = ${2 * p}`], (k) => `a = ${p * p + s + k}, b = ${2 * p}`),
        steps: [`(${p} + √${s})² = ${p * p} + ${2 * p}√${s} + ${s}.`, `So a = ${p * p + s}, b = ${2 * p}.`],
      };
    },
  ],
  "4|Equations in irrational forms": [
    (rng) => {
      const a = rng.int(1, 9);
      const root = rng.int(2, 6);
      const xx = root * root - a;
      return {
        prompt: `Solve √(x + ${a}) = ${root}.`,
        options: options(`x = ${xx}`, [`x = ${root * root + a}`, `x = ${root - a}`, `x = ${root * root}`], (k) => `x = ${xx + k}`),
        steps: [`Square both sides: x + ${a} = ${root * root}.`, `x = ${xx}.`],
      };
    },
    (rng) => {
      const R = rng.int(3, 9);
      const k = R % 2 === 0 ? 2 : rng.pick([1, 3]);
      const X = (R * R - k) / 2;
      return {
        prompt: `Solve √(2x + ${k}) = ${R}.`,
        options: options(`x = ${X}`, [`x = ${num((R - k) / 2, 2)}`, `x = ${num((R * R + k) / 2, 2)}`, `x = ${R * R}`], (j) => `x = ${X + j}`),
        steps: [`Square: 2x + ${k} = ${R * R}.`, `2x = ${R * R - k}, so x = ${X}.`, `Check: √${2 * X + k} = ${R} ✓.`],
      };
    },
  ],
};

// ---------- Chapter 5: Sequences and series ----------

const ch5: ExtraMakers = {
  "5|Sequences": [
    (rng) => {
      const a = rng.int(1, 5);
      const b = rng.int(-4, 6);
      const n = rng.int(5, 12);
      const t = (k: number) => a * k * k + b;
      return {
        prompt: `The nth term of a sequence is Tₙ = ${a === 1 ? "" : a}n² ${b < 0 ? "−" : "+"} ${Math.abs(b)}. Find T${String(n).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("")}.`,
        options: options(String(t(n)), [String(a * 2 * n + b), String(t(n - 1)), String((a * n) ** 2 + b)], (k) => String(t(n) + k)),
        steps: [`Substitute n = ${n}: ${a} × ${n * n} ${b < 0 ? "−" : "+"} ${Math.abs(b)}.`, `= ${t(n)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(-3, 5);
      const terms = [1, 2, 3, 4].map((n) => a * n + b);
      return {
        prompt: `Find the nth term of the sequence ${terms.join(", ")}, …`,
        options: options(`${lin(a, b, "n")}`, [`${lin(b === 0 ? 1 : b, a, "n")}`, `${lin(a, 0, "n")}`, `${lin(a + 1, b - 1, "n")}`], (k) => lin(a, b + k, "n")),
        steps: [`The terms go up by ${a}, so Tₙ = ${a}n + c.`, `T₁ = ${a} + c = ${terms[0]}, so c = ${signed(b)}: Tₙ = ${lin(a, b, "n")}.`],
      };
    },
  ],
  "5|Series": [
    (rng) => {
      const n = rng.int(5, 30);
      return {
        prompt: `Find the sum of the first ${n} whole numbers 1 + 2 + 3 + … + ${n}.`,
        options: options(String((n * (n + 1)) / 2), [String(n * n), String((n * (n - 1)) / 2), String(n * (n + 1))], (k) => String((n * (n + 1)) / 2 + k)),
        steps: ["Sum = n(n + 1)/2.", `${n} × ${n + 1} ÷ 2 = ${(n * (n + 1)) / 2}.`],
      };
    },
  ],
  "5|Other progressions": [
    fact([
      { q: "1, 1, 2, 3, 5, 8, … Each term after the second is:", a: "the sum of the two terms before it", w: ["double the term before it", "the term before it plus 2", "the square of its position"] },
      { q: "The sequence 1, 4, 9, 16, 25, … is the sequence of:", a: "square numbers", w: ["triangular numbers", "prime numbers", "even numbers"] },
      { q: "The sequence 1, 3, 6, 10, 15, … is the sequence of:", a: "triangular numbers", w: ["square numbers", "odd numbers", "cube numbers"] },
      { q: "1/2, 1/3, 1/4, 1/5, … is a harmonic progression because:", a: "the reciprocals 2, 3, 4, 5, … form an AP", w: ["the terms form a GP", "the differences are equal", "each term is double the next"] },
    ]),
    (rng) => {
      const n = rng.int(6, 15);
      return {
        prompt: `Find the ${n}th triangular number (1, 3, 6, 10, …).`,
        options: options(String((n * (n + 1)) / 2), [String(n * n), String((n * (n - 1)) / 2), String(2 * n + 1)], (k) => String((n * (n + 1)) / 2 + k)),
        steps: [`The nth triangular number is n(n + 1)/2.`, `${n} × ${n + 1} ÷ 2 = ${(n * (n + 1)) / 2}.`],
      };
    },
  ],
};

// ---------- Chapter 6: Inequalities ----------

const ch6: ExtraMakers = {
  "6|Notation": [
    fact([
      { q: "The interval −2 ≤ x < 5 is written:", a: "[−2, 5)", w: ["(−2, 5]", "[−2, 5]", "(−2, 5)"] },
      { q: "The interval (1, 4] means:", a: "1 < x ≤ 4", w: ["1 ≤ x < 4", "1 ≤ x ≤ 4", "1 < x < 4"] },
      { q: "x ≥ 3 in interval notation is:", a: "[3, ∞)", w: ["(3, ∞)", "(−∞, 3]", "[3, ∞]"] },
      { q: "x < −1 in interval notation is:", a: "(−∞, −1)", w: ["(−∞, −1]", "(−1, ∞)", "[−1, ∞)"] },
    ]),
    (rng) => {
      const a = rng.int(-5, 3);
      const b = a + rng.int(3, 8);
      return {
        prompt: `How many integers are in the interval [${signed(a)}, ${signed(b)})?`,
        options: options(String(b - a), [String(b - a + 1), String(b - a - 1), String(b + a)], (k) => String(b - a + k + 1)),
        steps: [`[ includes ${signed(a)}; ) leaves out ${signed(b)}.`, `Integers ${signed(a)} to ${signed(b - 1)}: ${b - a} of them.`],
      };
    },
  ],
  "6|Basic rules of inequalities": [
    fact([
      { q: "If a > b and c < 0, then:", a: "ac < bc", w: ["ac > bc", "ac = bc", "a + c < b + c"] },
      { q: "If a > b, then for any c:", a: "a + c > b + c", w: ["a + c < b + c", "ac > bc", "a/c > b/c"] },
      { q: "If a > b > 0, then:", a: "1/a < 1/b", w: ["1/a > 1/b", "1/a = 1/b", "−a > −b"] },
      { q: "If a > b and b > c, then:", a: "a > c", w: ["a < c", "a = c", "c > b"] },
    ]),
    (rng) => {
      const a = rng.int(2, 6);
      const x = rng.int(-4, 6);
      const b = rng.int(1, 9);
      const c = b - a * x;
      return {
        prompt: `Solve ${b} − ${a}x > ${c}.`,
        options: options(`x < ${signed(x)}`, [`x > ${signed(x)}`, `x < ${signed(-x)}`, `x > ${signed(-x)}`].filter((o) => o !== `x < ${signed(x)}`), (k) => `x < ${signed(x + k)}`),
        steps: [`−${a}x > ${c - b}.`, `Divide by −${a} and turn the sign round: x < ${signed(x)}.`],
      };
    },
  ],
  "6|Quadratic inequalities in one variable": [
    (rng) => {
      const p = rng.int(-6, 2);
      const q = p + rng.int(2, 7);
      return {
        prompt: `Solve ${[p, q].map((r) => (r === 0 ? "x" : `(x ${r < 0 ? "+" : "−"} ${Math.abs(r)})`)).join("")} < 0.`,
        options: options(`${signed(p)} < x < ${signed(q)}`, [`x < ${signed(p)} or x > ${signed(q)}`, `${signed(-q)} < x < ${signed(-p)}`, `x > ${signed(q)}`], (k) => `${signed(p)} < x < ${signed(q + k)}`),
        steps: [`The roots are ${signed(p)} and ${signed(q)}.`, "The product is negative between the roots.", `${signed(p)} < x < ${signed(q)}.`],
      };
    },
    (rng) => {
      const r = rng.int(2, 9);
      return {
        prompt: `Solve x² ≥ ${r * r}.`,
        options: options(`x ≤ −${r} or x ≥ ${r}`, [`−${r} ≤ x ≤ ${r}`, `x ≥ ${r}`, `x ≥ ±${r}`], (k) => `x ≤ −${r + k} or x ≥ ${r + k}`),
        steps: [`x² − ${r * r} = (x − ${r})(x + ${r}) ≥ 0.`, `The product is positive outside the roots: x ≤ −${r} or x ≥ ${r}.`],
      };
    },
  ],
  "6|Absolute values": [
    (rng) => {
      const a = rng.int(-5, 5);
      const r = rng.int(2, 7);
      const L = a - r;
      const R = a + r;
      return {
        prompt: `Solve |x ${a < 0 ? "+" : "−"} ${Math.abs(a)}| < ${r}.`.replace("x − 0", "x"),
        options: options(`${signed(L)} < x < ${signed(R)}`, [`x < ${signed(L)} or x > ${signed(R)}`, `${signed(-R)} < x < ${signed(-L)}`, `x < ${signed(R)}`], (k) => `${signed(L)} < x < ${signed(R + k)}`),
        steps: [`|x − (${signed(a)})| < ${r} means −${r} < x − (${signed(a)}) < ${r}.`, `${signed(L)} < x < ${signed(R)}.`],
      };
    },
    (rng) => {
      const r = rng.int(2, 9);
      return {
        prompt: `Solve |2x| > ${2 * r}.`,
        options: options(`x < −${r} or x > ${r}`, [`−${r} < x < ${r}`, `x > ${r}`, `x > ${2 * r}`], (k) => `x < −${r + k} or x > ${r + k}`),
        steps: [`2x > ${2 * r} or 2x < −${2 * r}.`, `x > ${r} or x < −${r}.`],
      };
    },
  ],
  "6|Inequalities in two variables": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(1, 4);
      const c = rng.int(4, 12);
      const pts: [number, number][] = [[0, 0], [c, c], [1, 1], [Math.ceil(c / a) + 1, 1]];
      const inside = pts.filter(([x, y]) => a * x + b * y <= c);
      const pt = inside[0];
      const outs = pts.filter(([x, y]) => a * x + b * y > c).map(([x, y]) => `(${x}, ${y})`);
      return {
        prompt: `Which point lies in the region ${a === 1 ? "" : a}x + ${b === 1 ? "" : b}y ≤ ${c}?`,
        options: options(`(${pt[0]}, ${pt[1]})`, outs, (k) => `(${c + k}, ${c})`),
        steps: [`At (${pt[0]}, ${pt[1]}): ${a * pt[0] + b * pt[1]} ≤ ${c} ✓.`, "The other points give more than " + c + "."],
      };
    },
  ],
};

// ---------- Chapter 7: Mapping and functions ----------

const ch7: ExtraMakers = {
  "7|Mapping": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(-5, 5);
      const dom = [1, 2, 3, 4];
      const img = dom.map((x) => a * x + b);
      return {
        prompt: `Under the mapping x → ${lin(a, b)}, find the range when the domain is {1, 2, 3, 4}.`,
        options: options(set(img), [set(dom.map((x) => a * x)), set(dom.map((x) => x + b)), set(img.map((y) => y + a))], (k) => set(img.map((y) => y + k + a))),
        steps: dom.map((x, i) => `${x} → ${img[i]}`),
      };
    },
    fact([
      { q: "In a mapping, the set of inputs is called the:", a: "domain", w: ["range", "image", "co-ordinate"] },
      { q: "In a mapping, the set of outputs actually reached is called the:", a: "range", w: ["domain", "pre-image", "identity"] },
    ]),
  ],
  "7|Function": [
    fact([
      { q: "A mapping is a function if:", a: "each member of the domain has exactly one image", w: ["each member of the range has one pre-image", "it is a straight line", "the domain equals the range"] },
      { q: "Which mapping is NOT a function?", a: "x → ±√x", w: ["x → x²", "x → 2x + 1", "x → |x|"], why: "x → ±√x sends 4 to both 2 and −2." },
      { q: "Which relation is a function?", a: "{(1, 2), (2, 4), (3, 6)}", w: ["{(1, 2), (1, 3), (2, 4)}", "{(2, 1), (2, 5), (3, 6)}", "{(0, 0), (0, 1), (1, 1)}"] },
    ]),
  ],
  "7|One-one mapping": [
    fact([
      { q: "Which function is one-one on the real numbers?", a: "f(x) = 3x − 2", w: ["f(x) = x²", "f(x) = |x|", "f(x) = x² + 1"], why: "Different x always give different 3x − 2." },
      { q: "f(x) = x² is not one-one on the real numbers because:", a: "f(2) = f(−2)", w: ["f(0) = 0", "it has no inverse at 1", "f(1) = 1"] },
      { q: "A one-one mapping is one in which:", a: "no two members of the domain have the same image", w: ["every image is used", "the domain has one member", "every member maps to 1"] },
    ]),
    (rng) => {
      const n = rng.int(-4, -1);
      return {
        prompt: `f(x) = x² is defined on {${n}, ${n + 1}, …, ${-n}}. Is it one-one?`,
        options: options(`No: f(${n}) = f(${-n}) = ${n * n}`, ["Yes", `No: f(0) = 0`, `Yes: every image is different`], () => "Only for x ≥ 0"),
        steps: [`f(${n}) = ${n * n} and f(${-n}) = ${n * n}.`, "Two inputs share an image, so it is not one-one."],
      };
    },
  ],
  "7|Onto mapping": [
    fact([
      { q: "f : ℝ → ℝ, f(x) = x² is not onto because:", a: "no x gives a negative image", w: ["f(2) = f(−2)", "f(0) = 0", "it is a curve"] },
      { q: "A mapping f : A → B is onto if:", a: "every member of B is an image", w: ["every member of A has two images", "A and B are disjoint", "it is one-one"] },
      { q: "f : ℝ → ℝ, f(x) = 2x + 1 is:", a: "both one-one and onto", w: ["one-one but not onto", "onto but not one-one", "neither"] },
    ]),
  ],
  "7|Graphical representation of mappings": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(-4, 4);
      const x = rng.int(-3, 3);
      return {
        prompt: `On the graph of f(x) = ${lin(a, b)}, which point lies on the line?`,
        options: options(`(${signed(x)}, ${signed(a * x + b)})`, [`(${signed(a * x + b)}, ${signed(x)})`, `(${signed(x)}, ${signed(a * x - b)})`, `(${signed(x)}, ${signed(a * x + b + 1)})`], (k) => `(${signed(x + k)}, ${signed(a * x + b)})`),
        steps: [`f(${signed(x)}) = ${a} × ${signed(x)} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${signed(a * x + b)}.`],
      };
    },
    fact([
      { q: "The vertical line test checks whether a graph shows:", a: "a function", w: ["an onto mapping", "a straight line", "a quadratic"], why: "If a vertical line meets the graph twice, one x has two images." },
      { q: "The horizontal line test checks whether a function is:", a: "one-one", w: ["onto", "linear", "defined for all x"] },
    ]),
  ],
  "7|Special mappings": [
    fact([
      { q: "f(x) = x for every x is called the:", a: "identity mapping", w: ["constant mapping", "inverse mapping", "zero mapping"] },
      { q: "f(x) = 5 for every x is called a:", a: "constant mapping", w: ["identity mapping", "one-one mapping", "onto mapping"] },
      { q: "f(x) = |x| is called the:", a: "modulus (absolute value) function", w: ["identity function", "constant function", "inverse function"] },
    ]),
    (rng) => {
      const x = rng.int(-9, 9) + 0.5 * rng.pick([0, 1]);
      return {
        prompt: `The modulus function is f(x) = |x|. Find f(${signed(num(x))}).`,
        options: options(num(Math.abs(x)), [signed(num(-Math.abs(x))), "0", num(x * x)], (k) => num(Math.abs(x) + k)),
        steps: ["|x| is the distance from 0, never negative.", `|${signed(num(x))}| = ${num(Math.abs(x))}.`],
      };
    },
  ],
  "7|Composite mapping": [
    (rng) => {
      const a = rng.int(2, 4);
      const b = rng.int(-3, 4);
      const c = rng.int(1, 3);
      return {
        prompt: `f(x) = ${lin(a, b)} and g(x) = x² + ${c}. Find f(g(x)).`,
        options: options(quad(a, 0, a * c + b), [quad(a * a, 2 * a * b, b * b + c), quad(a, 0, c + b), quad(1, a, c + b)], (k) => quad(a, 0, a * c + b + k)),
        steps: [`f(g(x)) = ${a}(x² + ${c}) ${b < 0 ? "−" : "+"} ${Math.abs(b)}.`, `= ${quad(a, 0, a * c + b)}.`],
      };
    },
  ],
  "7|Inverse functions": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = nonZero(rng, -6, 6);
      return {
        prompt: `f(x) = ${lin(a, b)}. Find f⁻¹(x).`,
        options: options(`(x ${b < 0 ? "+" : "−"} ${Math.abs(b)})/${a}`, [`(x ${b < 0 ? "−" : "+"} ${Math.abs(b)})/${a}`, `${a}x ${b < 0 ? "+" : "−"} ${Math.abs(b)}`, `x/${a} ${b < 0 ? "−" : "+"} ${Math.abs(b)}`], (k) => `(x ${b < 0 ? "+" : "−"} ${Math.abs(b) + k})/${a}`),
        steps: [`Let y = ${lin(a, b)}. Then x = (y ${b < 0 ? "+" : "−"} ${Math.abs(b)})/${a}.`, `f⁻¹(x) = (x ${b < 0 ? "+" : "−"} ${Math.abs(b)})/${a}.`],
      };
    },
  ],
};

export const FM1_EXTRA_A: ExtraMakers = { ...ch1, ...ch2, ...ch4, ...ch5, ...ch6, ...ch7 };
