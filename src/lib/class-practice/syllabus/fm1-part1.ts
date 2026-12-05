// src/lib/class-practice/syllabus/fm1-part1.ts
// SSS 1 Further Mathematics, chapters 1–10, in the section order of New
// Further Mathematics Project 1 (contents page only). Every question is a
// SabiMaths original. Where Core Maths already has a sound maker for the same
// skill it is reused; Further-Maths-only skills get makers of their own.
import type { Rng } from "@/lib/curriculum/types";
import { frac, lin, signed } from "./helpers";
import { facts, mk, pick } from "./jss1";
import { SS1_INDICES, SS1_LOGARITHMS, SS1_SETS_1, SS1_SETS_2 } from "./ss1-number";
import { SS1_LOGIC_1 } from "./ss1-logic-geometry";
import { SS1_TRIG_GRAPHS, SS1_TRIG_RATIOS } from "./ss1-trig-mensuration";
import { SS2_SEQUENCES } from "./ss2-algebra";
import { SS2_LOGIC } from "./ss2-reasoning";
import { SS3_LOGARITHMS, SS3_SURDS, SS3_TRIG_GRAPHS } from "./ss3-part1";
import { SS3_BINARY_OPS, SS3_INEQUALITIES } from "./ss3-part2";
import { SS3_FUNCTIONS } from "./ss3-part3";
import type { Maker, SyllabusChapter } from "./types";

const setText = (xs: readonly number[]) => (xs.length ? `{${[...xs].sort((a, b) => a - b).join(", ")}}` : "∅");

function randomSet(rng: Rng, u: readonly number[], lo: number, hi: number): number[] {
  return rng
    .shuffle(u)
    .slice(0, rng.int(lo, hi))
    .sort((a, b) => a - b);
}

// ---------------- Chapter 1: Sets ----------------

/** Intersection, union, complement and difference of listed sets. */
const setOps =
  (kinds: readonly ("∩" | "∪" | "'" | "−")[]): Maker =>
  (rng) => {
    const U = Array.from({ length: 12 }, (_, i) => i + 1);
    const A = randomSet(rng, U, 4, 6);
    let B = randomSet(rng, U, 4, 6);
    if (B.every((x) => A.includes(x))) B = U.filter((x) => !A.includes(x)).slice(0, 4);
    const kind = rng.pick(kinds);
    const inter = A.filter((x) => B.includes(x));
    const uni = U.filter((x) => A.includes(x) || B.includes(x));
    const comp = U.filter((x) => !A.includes(x));
    const diff = A.filter((x) => !B.includes(x));
    const res = kind === "∩" ? inter : kind === "∪" ? uni : kind === "'" ? comp : diff;
    const ask = kind === "'" ? "A′" : kind === "−" ? "A − B (elements of A that are not in B)" : `A ${kind} B`;
    const why =
      kind === "∩"
        ? "A ∩ B holds the elements found in both A and B."
        : kind === "∪"
          ? "A ∪ B holds every element found in A or B (or both), each written once."
          : kind === "'"
            ? "A′ holds the elements of U that are not in A."
            : "A − B keeps the elements of A that are not in B.";
    return mk(
      `U = {1, 2, …, 12}, A = ${setText(A)} and B = ${setText(B)}. Find ${ask}.`,
      setText(res),
      [setText(inter), setText(uni), setText(comp), setText(diff), setText(B.filter((x) => !A.includes(x)))].filter(
        (s) => s !== setText(res),
      ),
      [why, `${ask.split(" (")[0]} = ${setText(res)}.`],
      (k) => setText(res.slice(0, Math.max(0, res.length - k - 1))),
      "Work element by element: tick each one that meets the rule, then list the ticked ones.",
    );
  };

/** Number of subsets, proper subsets and elements of a power set. */
const subsetCount: Maker = (rng) => {
  const n = rng.int(2, 7);
  const letters = "abcdefg".slice(0, n).split("").join(", ");
  const kind = rng.int(0, 2);
  const v = kind === 1 ? 2 ** n - 1 : 2 ** n;
  const what = kind === 0 ? "subsets" : kind === 1 ? "proper subsets" : "elements";
  return mk(
    kind === 2
      ? `How many elements does the power set of {${letters}} have?`
      : `How many ${what} does {${letters}} have?`,
    String(v),
    [String(2 * n), String(n * n), String(kind === 1 ? 2 ** n : 2 ** n - 1)].filter((x) => x !== String(v)),
    [
      `A set with n elements has 2ⁿ subsets; here n = ${n}, so 2^${n} = ${2 ** n}.`,
      kind === 1
        ? `Proper subsets leave out the set itself: ${2 ** n} − 1 = ${v}.`
        : kind === 2
          ? `The power set is the set of all subsets, so it has ${v} elements.`
          : `So there are ${v} subsets (including ∅ and the set itself).`,
    ],
    (k) => String(v + k + 2),
    "Each element is either in or out of a subset: 2 choices each, so 2ⁿ subsets.",
  );
};

/** Two-set and three-set counting with n(A ∪ B) = n(A) + n(B) − n(A ∩ B). */
const twoSetCount: Maker = (rng) => {
  const both = rng.int(2, 12);
  const onlyA = rng.int(3, 20);
  const onlyB = rng.int(3, 20);
  const neither = rng.int(0, 8);
  const total = both + onlyA + onlyB + neither;
  const [a, b] = rng.pick([
    ["Mathematics", "Physics"],
    ["football", "table tennis"],
    ["Yoruba", "French"],
  ]);
  const kind = rng.int(0, 1);
  if (kind === 0)
    return mk(
      `In a class of ${total} students, ${onlyA + both} offer ${a} and ${onlyB + both} offer ${b}. ${neither} offer neither. How many offer both?`,
      String(both),
      [String(both + neither), String(total - neither), String(onlyA + onlyB)].filter((x) => x !== String(both)),
      [
        `n(A ∪ B) = ${total} − ${neither} = ${total - neither}.`,
        `n(A ∩ B) = n(A) + n(B) − n(A ∪ B) = ${onlyA + both} + ${onlyB + both} − ${total - neither} = ${both}.`,
      ],
      (k) => String(both + k + 2),
      "n(A ∪ B) = n(A) + n(B) − n(A ∩ B): the overlap is counted twice, so take it away once.",
    );
  return mk(
    `${onlyA + both} students offer ${a}, ${onlyB + both} offer ${b} and ${both} offer both. How many offer ${a} only?`,
    String(onlyA),
    [String(onlyA + both), String(onlyB), String(onlyA + onlyB)].filter((x) => x !== String(onlyA)),
    [`${a} only = n(A) − n(A ∩ B).`, `${onlyA + both} − ${both} = ${onlyA}.`],
    (k) => String(onlyA + k + 1),
  );
};

const C1: SyllabusChapter = {
  n: 1,
  title: "Sets",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Finite and infinite sets",
      makers: [
        facts([
          {
            q: "Which of these sets is infinite?",
            a: "{x : x is an even number}",
            w: ["{days of the week}", "{x : x is a prime less than 50}", "{letters of the alphabet}"],
          },
          {
            q: "Which of these sets is finite?",
            a: "{x : x is a factor of 360}",
            w: ["{x : x is a multiple of 7}", "{x : x is a whole number}", "{x : x is an odd number}"],
          },
          {
            q: "Is {x : x is a real number and 0 < x < 1} finite or infinite?",
            a: "Infinite",
            w: ["Finite, with 0 elements", "Finite, with 1 element", "Finite, with 2 elements"],
            why: "Between 0 and 1 there are endless numbers (0.1, 0.01, 0.001, …), so the set is infinite.",
          },
        ]),
      ],
    },
    { title: "Subsets and supersets", makers: [subsetCount, ...pick(SS1_SETS_1, 2)] },
    {
      title: "Equality of sets",
      makers: [
        facts([
          {
            q: "A = {x : x² = 9} and B = {−3, 3}. Which statement is true?",
            a: "A = B",
            w: ["A ⊂ B but A ≠ B", "A and B are disjoint", "n(A) = 1"],
            why: "x² = 9 gives x = −3 or 3, so A = {−3, 3} = B.",
          },
          {
            q: "Are {1, 2, 3} and {3, 1, 2, 2} equal sets?",
            a: "Yes, they have exactly the same elements",
            w: ["No, the order is different", "No, the second has 4 elements", "Only if 2 is removed"],
            why: "Order and repeats do not matter in a set; both contain exactly 1, 2 and 3.",
          },
          {
            q: "Two sets are equal when:",
            a: "each is a subset of the other",
            w: ["they have the same number of elements", "they share at least one element", "their union is empty"],
          },
        ]),
      ],
    },
    {
      title: "The universal set, the unit set and the empty set",
      makers: [
        facts([
          {
            q: "Which of these is an empty set?",
            a: "{x : x is a whole number and 3 < x < 4}",
            w: ["{0}", "{x : x² = 4}", "{∅, 1}"],
            why: "There is no whole number between 3 and 4.",
          },
          {
            q: "A set with exactly one element is called:",
            a: "a unit (singleton) set",
            w: ["an empty set", "a universal set", "a power set"],
          },
          {
            q: "The set that contains all the elements under discussion is the:",
            a: "universal set",
            w: ["power set", "null set", "unit set"],
          },
          {
            q: "Which is NOT the same as the empty set?",
            a: "{0}",
            w: ["∅", "{ }", "{x : x ≠ x}"],
            why: "{0} has one element, the number 0, so it is a unit set.",
          },
        ]),
      ],
    },
    { title: "The cardinality of a set", makers: pick(SS1_SETS_1, 0) },
    { title: "The intersection of sets", makers: [setOps(["∩"])] },
    { title: "The union of sets", makers: [setOps(["∪"]), twoSetCount] },
    { title: "Venn diagrams", makers: [...pick(SS1_SETS_2, 2), setOps(["'", "−"])] },
    {
      title: "Disjoint sets",
      makers: [
        facts([
          {
            q: "A = {even numbers} and B = {odd numbers}. A ∩ B is:",
            a: "∅, so A and B are disjoint",
            w: ["{1}", "{0}", "the set of all whole numbers"],
          },
          {
            q: "If A and B are disjoint, n(A ∪ B) equals:",
            a: "n(A) + n(B)",
            w: ["n(A) − n(B)", "n(A) × n(B)", "0"],
            why: "Disjoint sets have no common elements, so nothing is counted twice.",
          },
          {
            q: "Which pair of sets is disjoint?",
            a: "{2, 4, 6} and {1, 3, 5}",
            w: ["{1, 2} and {2, 3}", "{a, b} and {b, c}", "{0} and {0, 1}"],
          },
        ]),
      ],
    },
    { title: "Power set", makers: [subsetCount] },
    { title: "Classification involving three sets", makers: pick(SS1_SETS_2, 3) },
    {
      title: "Laws of algebra of sets",
      makers: [
        facts([
          { q: "By De Morgan's law, (A ∪ B)′ equals:", a: "A′ ∩ B′", w: ["A′ ∪ B′", "A ∩ B", "A′ ∩ B"] },
          { q: "By De Morgan's law, (A ∩ B)′ equals:", a: "A′ ∪ B′", w: ["A′ ∩ B′", "A ∪ B", "A ∩ B′"] },
          {
            q: "A ∩ (B ∪ C) equals:",
            a: "(A ∩ B) ∪ (A ∩ C)",
            w: ["(A ∪ B) ∩ (A ∪ C)", "A ∪ (B ∩ C)", "(A ∩ B) ∩ C"],
            why: "Intersection distributes over union.",
          },
          { q: "A ∪ A′ equals:", a: "U (the universal set)", w: ["∅", "A", "A′"] },
          { q: "A ∩ ∅ equals:", a: "∅", w: ["A", "U", "A′"] },
          {
            q: "A ∪ (A ∩ B) simplifies to:",
            a: "A",
            w: ["B", "A ∩ B", "A ∪ B"],
            why: "Absorption law: everything in A ∩ B is already in A.",
          },
        ]),
      ],
    },
  ],
};

// ---------------- Chapter 2: Binary operations ----------------

type Rule = { text: string; f: (a: number, b: number) => number; comm: boolean; assoc: boolean };

const RULES = (k: number): Rule[] => [
  { text: `a * b = a + b + ${k}`, f: (a, b) => a + b + k, comm: true, assoc: true },
  { text: `a * b = a + b − ${k}ab`, f: (a, b) => a + b - k * a * b, comm: true, assoc: true },
  { text: `a * b = ${k}a − b`, f: (a, b) => k * a - b, comm: false, assoc: false },
  { text: `a * b = a² + ${k}b`, f: (a, b) => a * a + k * b, comm: false, assoc: false },
  { text: `a * b = ab − ${k}`, f: (a, b) => a * b - k, comm: true, assoc: false },
  { text: `a * b = a + ${k}b`, f: (a, b) => a + k * b, comm: false, assoc: false },
];

/** Evaluate a binary operation, including nested ones like (a * b) * c. */
const ruleOfCombination: Maker = (rng) => {
  const k = rng.int(2, 5);
  const r = rng.pick(RULES(k));
  const a = rng.int(-3, 6);
  const b = rng.int(-3, 6);
  if (rng.next() < 0.6) {
    const v = r.f(a, b);
    return mk(
      `${r.text}. Find ${signed(a)} * ${signed(b)}.`,
      signed(v),
      [signed(r.f(b, a) === v ? v + k : r.f(b, a)), signed(v + 1), signed(a + b)].filter((x) => x !== signed(v)),
      [`Put a = ${signed(a)} and b = ${signed(b)} into the rule.`, `${signed(a)} * ${signed(b)} = ${signed(v)}.`],
      (j) => signed(v + j + 2),
      "Replace a and b exactly; brackets round negative numbers stop sign slips.",
    );
  }
  const c = rng.int(1, 4);
  const first = r.f(a, b);
  const v = r.f(first, c);
  return mk(
    `${r.text}. Evaluate (${signed(a)} * ${signed(b)}) * ${c}.`,
    signed(v),
    [signed(r.f(a, r.f(b, c)) === v ? v + 2 : r.f(a, r.f(b, c))), signed(first), signed(v - 1)].filter(
      (x) => x !== signed(v),
    ),
    [`Bracket first: ${signed(a)} * ${signed(b)} = ${signed(first)}.`, `Then ${signed(first)} * ${c} = ${signed(v)}.`],
    (j) => signed(v + j + 3),
  );
};

/** Is the operation commutative / associative? Checked with the rule itself. */
const propertyCheck =
  (prop: "comm" | "assoc"): Maker =>
  (rng) => {
    const k = rng.int(2, 5);
    const r = rng.pick(RULES(k));
    const yes = prop === "comm" ? r.comm : r.assoc;
    const name = prop === "comm" ? "commutative" : "associative";
    const a = rng.int(1, 4);
    const b = rng.int(5, 8);
    const c = rng.int(1, 3);
    const check =
      prop === "comm"
        ? `Test: ${a} * ${b} = ${r.f(a, b)} and ${b} * ${a} = ${r.f(b, a)}.`
        : `Test: (${a} * ${b}) * ${c} = ${r.f(r.f(a, b), c)} and ${a} * (${b} * ${c}) = ${r.f(a, r.f(b, c))}.`;
    return mk(
      `${r.text} on the real numbers. Is * ${name}?`,
      yes ? "Yes" : "No",
      [yes ? "No" : "Yes", "Only for positive numbers", "Only when a = b"],
      [
        prop === "comm"
          ? "Commutative means a * b = b * a for all a, b."
          : "Associative means (a * b) * c = a * (b * c) for all a, b, c.",
        check,
        yes
          ? `They agree for every choice (the rule is symmetric), so * is ${name}.`
          : `They differ, so * is not ${name}.`,
      ],
      () => "Only for whole numbers",
      "One counter-example is enough to show a property fails.",
    );
  };

const C2: SyllabusChapter = {
  n: 2,
  title: "Binary operations",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Rule of combination", makers: [ruleOfCombination, ...pick(SS3_BINARY_OPS, 0)] },
    {
      title: "Closure property",
      makers: [
        facts([
          {
            q: "Which set is closed under subtraction?",
            a: "The integers",
            w: ["The natural numbers", "The odd numbers", "{1, 2, 3}"],
            why: "Integer − integer is always an integer; 2 − 5 = −3 is not a natural number.",
          },
          {
            q: "Is the set of odd numbers closed under addition?",
            a: "No",
            w: ["Yes", "Only for positive odd numbers", "Only for small numbers"],
            why: "3 + 5 = 8, which is even, so the sum leaves the set.",
          },
          {
            q: "Is the set of even numbers closed under multiplication?",
            a: "Yes",
            w: ["No", "Only for positive numbers", "Only under division"],
            why: "Even × even = 2m × 2n = 4mn, which is even.",
          },
          {
            q: "Which set is NOT closed under division?",
            a: "The integers",
            w: ["The non-zero rational numbers", "The positive real numbers", "The non-zero real numbers"],
            why: "1 ÷ 2 = 0.5, which is not an integer.",
          },
        ]),
      ],
    },
    { title: "Commutative property", makers: [propertyCheck("comm"), ...pick(SS3_BINARY_OPS, 1)] },
    { title: "Associative property", makers: [propertyCheck("assoc")] },
    {
      title: "Distributive property",
      makers: [
        facts([
          {
            q: "Over the real numbers, multiplication is distributive over:",
            a: "addition",
            w: ["division", "exponentiation", "nothing"],
            why: "a × (b + c) = a × b + a × c.",
          },
          {
            q: "Is addition distributive over multiplication on the real numbers?",
            a: "No",
            w: ["Yes", "Only for integers", "Only for zero"],
            why: "2 + (3 × 4) = 14 but (2 + 3) × (2 + 4) = 30.",
          },
          {
            q: "∘ is distributive over * if:",
            a: "a ∘ (b * c) = (a ∘ b) * (a ∘ c)",
            w: ["a ∘ b = b ∘ a", "(a ∘ b) ∘ c = a ∘ (b ∘ c)", "a * e = a"],
          },
        ]),
      ],
    },
    { title: "The identity element", makers: pick(SS3_BINARY_OPS, 2) },
    { title: "The inverse element", makers: pick(SS3_BINARY_OPS, 2) },
  ],
};

// ---------------- Chapter 3: Indices and logarithms ----------------

const C3: SyllabusChapter = {
  n: 3,
  title: "Indices and logarithms",
  term: 1,
  world: "market",
  sections: [
    { title: "Notation", makers: [...pick(SS1_INDICES, 0), ...pick(SS3_LOGARITHMS, 0)] },
    { title: "Laws of indices", makers: pick(SS1_INDICES, 1, 2, 3, 4) },
    { title: "Logarithms", makers: [...pick(SS3_LOGARITHMS, 0, 1), ...pick(SS1_LOGARITHMS, 1)] },
    { title: "Laws of logarithms", makers: pick(SS3_LOGARITHMS, 2, 3) },
    { title: "Common logarithms", makers: pick(SS1_LOGARITHMS, 3, 5) },
  ],
};

// ---------------- Chapter 4: Surds ----------------

/** (a + √b)(a − √b) = a² − b. */
const conjugateProduct: Maker = (rng) => {
  const a = rng.int(2, 9);
  const b = rng.pick([2, 3, 5, 6, 7, 10, 11]);
  const v = a * a - b;
  return mk(
    `Simplify (${a} + √${b})(${a} − √${b}).`,
    signed(v),
    [signed(a * a + b), `${signed(a * a - b)} + 2√${b}`, signed(2 * a - b)].filter((x) => x !== signed(v)),
    [`Conjugates multiply to a difference of two squares: ${a}² − (√${b})².`, `= ${a * a} − ${b} = ${signed(v)}.`],
    (k) => signed(v + k + 1),
    "a + √b and a − √b are conjugates; their product has no surd left.",
  );
};

/** Equality of surds: square roots of a + b√c, and matching rational/irrational parts. */
const surdEquality: Maker = (rng) => {
  const p = rng.int(1, 5);
  const q = rng.int(1, 4);
  const c = rng.pick([2, 3, 5, 6, 7]);
  if (rng.next() < 0.5) {
    const A = p * p + q * q * c;
    const B = 2 * p * q;
    const ans = `${p} + ${q === 1 ? "" : q}√${c}`;
    return mk(
      `Find √(${A} + ${B}√${c}) in the form a + b√${c}.`,
      ans,
      [`${q} + ${p === 1 ? "" : p}√${c}`, `${A} + ${B}√${c}`, `${p + 1} + ${q === 1 ? "" : q}√${c}`].filter(
        (x) => x !== ans,
      ),
      [
        `Let √(${A} + ${B}√${c}) = a + b√${c}. Square: a² + ${c}b² + 2ab√${c}.`,
        `Equate parts: a² + ${c}b² = ${A} and 2ab = ${B}, so ab = ${B / 2}.`,
        `Try a = ${p}, b = ${q}: ${p * p} + ${c * q * q} = ${A} ✓. Answer ${ans}.`,
      ],
      (k) => `${p + k + 2} + √${c}`,
      "Equality of surds: if a + b√c = d + e√c (c not a perfect square), then a = d and b = e.",
    );
  }
  const x = rng.int(-5, 8);
  const y = rng.int(-4, 6);
  return mk(
    `Find x and y if (x + 2) + (y − 1)√${c} = ${signed(x + 2)} + ${signed(y - 1)}√${c}.`,
    `x = ${signed(x)}, y = ${signed(y)}`,
    [
      `x = ${signed(x + 2)}, y = ${signed(y - 1)}`,
      `x = ${signed(y)}, y = ${signed(x)}`,
      `x = ${signed(x + 4)}, y = ${signed(y - 2)}`,
    ],
    [
      `Match the rational parts: x + 2 = ${signed(x + 2)}, so x = ${signed(x)}.`,
      `Match the surd parts: y − 1 = ${signed(y - 1)}, so y = ${signed(y)}.`,
    ],
    (k) => `x = ${signed(x + k + 5)}, y = ${signed(y)}`,
    "Equality of surds: if a + b√c = d + e√c (c not a perfect square), then a = d and b = e.",
  );
};

/** Equations in irrational form: √(ax + b) = c and √(x + k) = x − m. */
const irrationalEquation: Maker = (rng) => {
  if (rng.next() < 0.55) {
    const a = rng.int(1, 5);
    const x = rng.int(1, 9);
    const c = rng.int(2, 9);
    const b = c * c - a * x;
    return mk(
      `Solve √(${lin(a, b)}) = ${c}.`,
      `x = ${x}`,
      [`x = ${frac(c - b, a)}`, `x = ${frac(c * c + b, a)}`, `x = ${x + 1}`].filter((v) => v !== `x = ${x}`),
      [
        `Square both sides: ${lin(a, b)} = ${c * c}.`,
        `${a === 1 ? "" : a}x = ${c * c - b}, so x = ${x}.`,
        `Check: √(${a * x + b}) = ${c} ✓.`,
      ],
      (k) => `x = ${x + k + 2}`,
      "Square both sides to clear the root, then always check your answer in the original equation.",
    );
  }
  const r = rng.int(2, 7);
  const m = rng.int(1, r - 1);
  const k = (r - m) * (r - m) - r;
  // √(x + k) = x − m has root x = r; the other root of the squared equation is rejected.
  const other = 2 * m + 1 - r;
  const okOther = other - m >= 0 && other + k >= 0;
  const ans = okOther ? `x = ${r} or x = ${signed(other)}` : `x = ${r}`;
  return mk(
    `Solve √(${lin(1, k)}) = x − ${m}.`,
    ans,
    [okOther ? `x = ${r}` : `x = ${r} or x = ${signed(other)}`, `x = ${signed(other)}`, `x = ${r + 1}`].filter(
      (v) => v !== ans,
    ),
    [
      `Square: ${lin(1, k)} = x² − ${2 * m}x + ${m * m}, so x² − ${2 * m + 1}x + ${m * m - k} = 0.`,
      `Roots: x = ${r} and x = ${signed(other)}.`,
      okOther
        ? `Both satisfy the original equation.`
        : `Check: x = ${signed(other)} makes the right side negative, so reject it. x = ${r}.`,
    ],
    (j) => `x = ${r + j + 2}`,
    "Squaring can add a false root, so test each root in the original equation.",
  );
};

const C4: SyllabusChapter = {
  n: 4,
  title: "Surds",
  term: 1,
  world: "market",
  sections: [
    { title: "Surds", makers: pick(SS3_SURDS, 0) },
    { title: "Rules of surds", makers: pick(SS3_SURDS, 1, 3) },
    { title: "Basic forms", makers: pick(SS3_SURDS, 1) },
    { title: "Similar surds", makers: pick(SS3_SURDS, 2) },
    { title: "Conjugate surds", makers: [conjugateProduct, ...pick(SS3_SURDS, 5)] },
    { title: "Rationalising the denominator", makers: pick(SS3_SURDS, 4, 6) },
    { title: "Equality of surds", makers: [surdEquality] },
    { title: "Equations in irrational forms", makers: [irrationalEquation] },
  ],
};

// ---------------- Chapter 5: Sequences and series ----------------

/** Sigma notation sums. */
const sigmaSum: Maker = (rng) => {
  const a = rng.int(1, 5);
  const b = rng.int(-3, 6);
  const n = rng.int(4, 10);
  let s = 0;
  const terms: number[] = [];
  for (let r = 1; r <= n; r++) {
    terms.push(a * r + b);
    s += a * r + b;
  }
  return mk(
    `Evaluate Σ (${lin(a, b, "r")}) from r = 1 to r = ${n}.`,
    signed(s),
    [signed(s - terms[n - 1]), signed(a * n + b), signed(s + terms[0])].filter((x) => x !== signed(s)),
    [
      `The terms are ${terms.slice(0, 3).map(signed).join(", ")}, …, ${signed(terms[n - 1])}: an A.P. with ${n} terms.`,
      `S = n/2 (first + last) = ${n}/2 × (${signed(terms[0])} + ${signed(terms[n - 1])}) = ${signed(s)}.`,
    ],
    (k) => signed(s + (k + 2) * a),
    "Write out the first few terms of a Σ to see what kind of progression it is.",
  );
};

/** Arithmetic and geometric means between two numbers, and harmonic progressions. */
const otherProgressions: Maker = (rng) => {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const a = rng.int(2, 20);
    const d = rng.int(1, 9);
    const n = rng.int(2, 4);
    const means = Array.from({ length: n }, (_, i) => a + (i + 1) * d);
    const last = a + (n + 1) * d;
    return mk(
      `Insert ${n} arithmetic means between ${a} and ${last}.`,
      means.join(", "),
      [
        means.map((m) => m + 1).join(", "),
        Array.from({ length: n }, (_, i) => a + (i + 1) * (d + 1)).join(", "),
        means.slice().reverse().join(", "),
      ],
      [
        `There will be ${n + 2} terms, so ${last} = ${a} + ${n + 1}d.`,
        `d = ${last - a} ÷ ${n + 1} = ${d}. Means: ${means.join(", ")}.`,
      ],
      (k) => means.map((m) => m + k + 2).join(", "),
    );
  }
  if (kind === 1) {
    const g = rng.int(2, 12);
    const r = rng.int(2, 4);
    const a = g;
    const b = g * r * r;
    return mk(
      `Find the positive geometric mean of ${a} and ${b}.`,
      String(g * r),
      [String((a + b) / 2), String(g * r * r), String(Math.round(Math.sqrt(b)))].filter((x) => x !== String(g * r)),
      [`Geometric mean = √(ab) = √(${a} × ${b}) = √${a * b}.`, `= ${g * r}.`],
      (k) => String(g * r + k + 1),
      "Arithmetic mean = (a + b)/2; geometric mean = √(ab).",
    );
  }
  const a = rng.int(2, 6);
  const d = rng.int(1, 3);
  const n = rng.int(4, 6);
  const t = a + (n - 1) * d;
  return mk(
    `1/${a}, 1/${a + d}, 1/${a + 2 * d}, … is a harmonic progression. Find its ${n}th term.`,
    `1/${t}`,
    [`1/${t + d}`, `${t}`, `1/${a * n}`].filter((x) => x !== `1/${t}`),
    [
      `The reciprocals ${a}, ${a + d}, ${a + 2 * d}, … form an A.P. with d = ${d}.`,
      `${n}th term of the A.P. = ${a} + ${n - 1} × ${d} = ${t}, so the H.P. term is 1/${t}.`,
    ],
    (k) => `1/${t + k + 2}`,
    "A harmonic progression is one whose reciprocals form an A.P.",
  );
};

const C5: SyllabusChapter = {
  n: 5,
  title: "Sequences and series",
  term: 1,
  world: "football",
  sections: [
    { title: "Sequences", makers: pick(SS2_SEQUENCES, "Sequences") },
    { title: "Linear sequence (A.P.)", makers: pick(SS2_SEQUENCES, "Arithmetic progression (AP)", "The nth term of an arithmetic progression", "Sum of terms of an AP") },
    { title: "Exponential sequence (G.P.)", makers: pick(SS2_SEQUENCES, "Geometric progression (GP)", "The nth term of a GP", "Sum of a GP") },
    { title: "Series", makers: [sigmaSum, ...pick(SS2_SEQUENCES, "The sum of a GP to infinity")] },
    { title: "Other progressions", makers: [otherProgressions] },
  ],
};

// ---------------- Chapter 6: Inequalities ----------------

/** |ax + b| < c and |x − a| > b. */
const absoluteInequality: Maker = (rng) => {
  const a = rng.int(-6, 6);
  const b = rng.int(1, 7);
  const less = rng.next() < 0.6;
  const lo = a - b;
  const hi = a + b;
  const ans = less ? `${signed(lo)} < x < ${signed(hi)}` : `x < ${signed(lo)} or x > ${signed(hi)}`;
  const inside = a === 0 ? "x" : `x ${a > 0 ? "−" : "+"} ${Math.abs(a)}`;
  return mk(
    `Solve |${inside}| ${less ? "<" : ">"} ${b}.`,
    ans,
    [
      less ? `x < ${signed(lo)} or x > ${signed(hi)}` : `${signed(lo)} < x < ${signed(hi)}`,
      `${signed(-b - a)} < x < ${signed(b - a)}`,
      `x < ${signed(hi)}`,
    ].filter((v) => v !== ans),
    less
      ? [`|${inside}| < ${b} means −${b} < ${inside} < ${b}.`, `Add ${signed(a)} throughout: ${ans}.`]
      : [`|${inside}| > ${b} means ${inside} < −${b} or ${inside} > ${b}.`, `So ${ans}.`],
    (k) => `${signed(lo - k - 1)} < x < ${signed(hi)}`,
    "|u| < b gives one interval −b < u < b; |u| > b gives two pieces u < −b or u > b.",
  );
};

const C6: SyllabusChapter = {
  n: 6,
  title: "Inequalities",
  term: 1,
  world: "football",
  sections: [
    {
      title: "Notation",
      makers: [
        facts([
          { q: "Which statement means 'x is at least 5'?", a: "x ≥ 5", w: ["x > 5", "x ≤ 5", "x < 5"] },
          {
            q: "−2 < x ≤ 3 in interval notation is:",
            a: "(−2, 3]",
            w: ["[−2, 3)", "[−2, 3]", "(−2, 3)"],
            why: "A round bracket leaves the end out; a square bracket includes it.",
          },
          {
            q: "On a number line, x > 4 is shown with:",
            a: "an open circle at 4 and an arrow to the right",
            w: [
              "a shaded circle at 4 and an arrow to the right",
              "an open circle at 4 and an arrow to the left",
              "a shaded circle at 4 and an arrow to the left",
            ],
          },
        ]),
      ],
    },
    {
      title: "Basic rules of inequalities",
      makers: [
        facts([
          {
            q: "If a > b, which is always true?",
            a: "−a < −b",
            w: ["−a > −b", "a² > b²", "1/a > 1/b"],
            why: "Multiplying by −1 reverses the inequality sign.",
          },
          { q: "If a > b and c > 0, then:", a: "ac > bc", w: ["ac < bc", "a + c < b + c", "a/c < b/c"] },
          {
            q: "If a > b and b > c, then:",
            a: "a > c",
            w: ["a < c", "a = c", "nothing can be said"],
            why: "Inequalities are transitive.",
          },
          {
            q: "If 3 > 2, is 3² > 2² and (−3)² > (−2)²?",
            a: "Yes, both are true",
            w: ["Only the first", "Only the second", "Neither"],
            why: "9 > 4 in both cases. (But −3 < −2, so squaring does not always keep the order.)",
          },
        ]),
      ],
    },
    { title: "Linear inequalities in one variable", makers: pick(SS3_INEQUALITIES, 0) },
    { title: "Quadratic inequalities in one variable", makers: pick(SS3_INEQUALITIES, 2) },
    { title: "Absolute values", makers: [absoluteInequality] },
    { title: "Inequalities in two variables", makers: pick(SS3_INEQUALITIES, 1) },
  ],
};

// ---------------- Chapter 7: Mapping and functions ----------------

const C7: SyllabusChapter = {
  n: 7,
  title: "Mapping and functions",
  term: 1,
  world: "football",
  sections: [
    { title: "Mapping", makers: pick(SS3_FUNCTIONS, 0) },
    { title: "Function", makers: pick(SS3_FUNCTIONS, 1) },
    { title: "One-one mapping", makers: pick(SS3_FUNCTIONS, 2) },
    {
      title: "Onto mapping",
      makers: [
        ...pick(SS3_FUNCTIONS, 2),
        facts([
          {
            q: "f : ℝ → ℝ, f(x) = x². Is f onto?",
            a: "No, negative numbers are never images",
            w: ["Yes", "Yes, because it is a function", "No, because f(0) = 0"],
          },
          {
            q: "f : ℝ → ℝ, f(x) = 2x + 1. Is f onto?",
            a: "Yes, every real y comes from x = (y − 1)/2",
            w: ["No", "Only for positive y", "Only for integers"],
          },
          {
            q: "A mapping that is both one-one and onto is called:",
            a: "a one-to-one correspondence (bijection)",
            w: ["a many-to-one mapping", "a constant mapping", "an identity mapping"],
          },
        ]),
      ],
    },
    {
      title: "Graphical representation of mappings",
      makers: [
        facts([
          {
            q: "A graph shows a function if every vertical line meets it:",
            a: "at most once",
            w: ["at least twice", "exactly twice", "never"],
            why: "Each x may have only one image.",
          },
          {
            q: "A graph shows a one-one function if every horizontal line meets it:",
            a: "at most once",
            w: ["at least twice", "exactly twice", "never"],
          },
          {
            q: "Which graph is NOT a function of x?",
            a: "The circle x² + y² = 4",
            w: ["The line y = 2x", "The parabola y = x²", "The curve y = x³"],
            why: "A vertical line through x = 0 meets the circle at y = 2 and y = −2.",
          },
        ]),
      ],
    },
    {
      title: "Special mappings",
      makers: [
        facts([
          {
            q: "f(x) = x for every x is called the:",
            a: "identity mapping",
            w: ["constant mapping", "zero mapping", "inverse mapping"],
          },
          {
            q: "f(x) = 5 for every x is called a:",
            a: "constant mapping",
            w: ["identity mapping", "one-one mapping", "onto mapping"],
          },
          {
            q: "f(x) = |x|. Find f(−7).",
            a: "7",
            w: ["−7", "0", "49"],
            why: "The modulus mapping gives the size of the number without its sign.",
          },
          { q: "The greatest-integer function [x] gives [3.7] =", a: "3", w: ["4", "3.7", "0.7"] },
        ]),
      ],
    },
    { title: "Composite mapping", makers: pick(SS3_FUNCTIONS, 3) },
    { title: "Inverse functions", makers: pick(SS3_FUNCTIONS, 4) },
  ],
};

// ---------------- Second term ----------------

const C8: SyllabusChapter = {
  n: 8,
  title: "Logic",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Statements", makers: pick(SS1_LOGIC_1, 1, 2) },
    { title: "Negation", makers: pick(SS1_LOGIC_1, 3) },
    { title: "Conditional statement", makers: pick(SS2_LOGIC, 2) },
  ],
};

const C9: SyllabusChapter = {
  n: 9,
  title: "Calculating and processing devices I",
  term: 2,
  world: "solar-lab",
  sections: [
    {
      title: "Calculating devices",
      makers: [
        facts([
          {
            q: "Which calculating device was invented by John Napier?",
            a: "Napier's bones",
            w: ["The abacus", "The slide rule", "The electronic calculator"],
          },
          {
            q: "Which device is the oldest?",
            a: "The abacus",
            w: ["The slide rule", "The pocket calculator", "The computer"],
          },
          {
            q: "Napier's bones were made mainly to help with:",
            a: "multiplication",
            w: ["drawing graphs", "measuring angles", "storing data"],
          },
        ]),
      ],
    },
    {
      title: "The abacus",
      makers: [
        (rng) => {
          const ds = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9), rng.int(0, 9)];
          const n = Number(ds.join(""));
          return mk(
            `An abacus has ${ds[0]} bead${ds[0] === 1 ? "" : "s"} on the thousands rod, ${ds[1]} on the hundreds, ${ds[2]} on the tens and ${ds[3]} on the units. What number is shown?`,
            n.toLocaleString("en-US"),
            [
              Number(ds.slice().reverse().join("")).toLocaleString("en-US"),
              String(ds.reduce((a, b) => a + b, 0)),
              (n + 1000).toLocaleString("en-US"),
            ],
            [
              `Each rod is a place value: thousands, hundreds, tens, units.`,
              `${ds.join(" | ")} = ${n.toLocaleString("en-US")}.`,
            ],
            (k) => (n + k + 1).toLocaleString("en-US"),
          );
        },
      ],
    },
    {
      title: "The slide rule",
      makers: [
        facts([
          {
            q: "A slide rule multiplies numbers by adding lengths. Which idea makes this work?",
            a: "Logarithms",
            w: ["Surds", "Vectors", "Binary numbers"],
            why: "log (ab) = log a + log b, so adding lengths multiplies the numbers.",
          },
          {
            q: "To divide on a slide rule you:",
            a: "subtract lengths (logarithms)",
            w: ["add lengths", "multiply lengths", "square lengths"],
          },
          {
            q: "The scales of a slide rule are marked using:",
            a: "logarithmic scales",
            w: ["equal (linear) steps", "binary steps", "angles"],
          },
        ]),
      ],
    },
    {
      title: "Pocket calculator",
      makers: [
        (rng) => {
          const a = rng.int(2, 9);
          const b = rng.int(2, 9);
          const c = rng.int(2, 9);
          const v = a + b * c;
          return mk(
            `A scientific calculator follows BODMAS. What does it show after keying ${a} + ${b} × ${c} =?`,
            String(v),
            [String((a + b) * c), String(a * b + c), String(a + b + c)].filter((x) => x !== String(v)),
            [`The calculator multiplies before adding: ${b} × ${c} = ${b * c}.`, `${a} + ${b * c} = ${v}.`],
            (k) => String(v + k + 1),
          );
        },
        facts([
          { q: "On a calculator, the key used to find log₁₀ of a number is:", a: "log", w: ["ln", "EXP", "√"] },
          { q: "A calculator shows 3.2E5. This means:", a: "3.2 × 10⁵", w: ["3.2⁵", "3.2 × 5", "3.2 + 10⁵"] },
        ]),
      ],
    },
    {
      title: "The computer",
      makers: [
        facts([
          {
            q: "Which part of a computer carries out calculations and decisions?",
            a: "The central processing unit (CPU)",
            w: ["The monitor", "The keyboard", "The printer"],
          },
          { q: "Which of these is an input device?", a: "Keyboard", w: ["Monitor", "Printer", "Speaker"] },
          { q: "Which of these is an output device?", a: "Printer", w: ["Mouse", "Scanner", "Keyboard"] },
          {
            q: "Programs and data being used now are held in the:",
            a: "main memory (RAM)",
            w: ["monitor", "mouse", "printer"],
          },
          {
            q: "The physical parts of a computer are called:",
            a: "hardware",
            w: ["software", "firmware only", "data"],
          },
        ]),
      ],
    },
  ],
};

// ---------------- Chapter 10: Trigonometric ratios of the general angle ----------------

/** Identities: sin²θ + cos²θ = 1, tan = sin/cos, and simplifying expressions. */
const trigIdentity: Maker = (rng) => {
  const kind = rng.int(0, 2);
  if (kind === 0)
    return mk(
      "Simplify (1 − cos²θ) ÷ sin θ.",
      "sin θ",
      ["cos θ", "tan θ", "1"],
      ["1 − cos²θ = sin²θ (from sin²θ + cos²θ = 1).", "sin²θ ÷ sin θ = sin θ."],
      () => "sec θ",
      "sin²θ + cos²θ = 1 is behind most trig simplifications.",
    );
  if (kind === 1)
    return mk(
      "Simplify sin θ ÷ tan θ.",
      "cos θ",
      ["sin² θ", "1", "sec θ"],
      ["tan θ = sin θ / cos θ.", "sin θ ÷ (sin θ / cos θ) = cos θ."],
      () => "tan θ",
      "Rewrite tan, sec, cosec and cot in terms of sin and cos first.",
    );
  const [p, q, h] = rng.pick([
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
    [7, 24, 25],
  ]);
  return mk(
    `If tan θ = ${p}/${q} and θ is acute, find sin θ + cos θ.`,
    frac(p + q, h),
    [frac(p, h), frac(p + q, q), frac(h, p + q)].filter((x) => x !== frac(p + q, h)),
    [
      `Opposite ${p}, adjacent ${q}, so hypotenuse = √(${p * p} + ${q * q}) = ${h}.`,
      `sin θ + cos θ = ${p}/${h} + ${q}/${h} = ${frac(p + q, h)}.`,
    ],
    (k) => frac(p + q + k + 1, h),
  );
};

const C10: SyllabusChapter = {
  n: 10,
  title: "Trigonometric ratios of the general angle",
  term: 2,
  world: "workshop",
  sections: [
    { title: "Quadrants and angles", makers: pick(SS1_TRIG_GRAPHS, 0) },
    { title: "Basic trigonometric ratios", makers: pick(SS1_TRIG_RATIOS, 0, 5) },
    { title: "Ratios of the general angle", makers: [...pick(SS1_TRIG_GRAPHS, 1), ...pick(SS3_TRIG_GRAPHS, 0)] },
    { title: "Ratios for special angles", makers: pick(SS1_TRIG_RATIOS, 4) },
    { title: "Graphs of trigonometric functions", makers: pick(SS3_TRIG_GRAPHS, 1, 2, 3) },
    { title: "Trigonometric identities", makers: [trigIdentity] },
    { title: "Trigonometric equations", makers: [...pick(SS1_TRIG_GRAPHS, 2), ...pick(SS3_TRIG_GRAPHS, 4)] },
  ],
};

export const FM1_PART1 = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10];
