// src/lib/class-practice/syllabus/jss1.ts
// JSS 1 Mathematics, in the chapter and section order of Learn Africa's New
// Concept Mathematics JSS 1 teacher's guide (23 chapters, split 8 / 8 / 7).
import type { Rng } from "@/lib/curriculum/types";
import { commas, frac, gcd, lead, lin, nonZero, num, options, signed, term } from "./helpers";
import { BOARD_135, SS1_CONSTRUCTIONS, SS1_TRIANGLES_POLYGONS } from "./ss1-logic-geometry";
import { SS1_NUMBER_BASES } from "./ss1-number";
import { SS1_PLANE_MENSURATION, SS1_SOLIDS, SS1_STATISTICS_1 } from "./ss1-trig-mensuration";
import { SS2_APPROXIMATION } from "./ss2-algebra";
import { SS2_DISCRETE_STATS } from "./ss2-statistics";
import type { MadeQuestion, Syllabus, SyllabusChapter } from "./types";
import { withExtras } from "./extras";
import { JSS1_EXTRA_NUMBER } from "./jss1-extra-number";
import { JSS1_EXTRA_SHAPES } from "./jss1-extra-shapes";

/**
 * Borrow the makers of other syllabus sections, by section title (preferred:
 * it survives sections being added) or by index.
 */
export const pick = (ch: SyllabusChapter, ...refs: (number | string)[]) =>
  refs.flatMap((r) => {
    const sec = typeof r === "number" ? ch.sections[r] : ch.sections.find((s) => s.title === r);
    if (!sec) throw new Error(`pick: no section ${JSON.stringify(r)} in ${ch.title}`);
    return sec.makers;
  });

/** Build a question from an answer and wrong candidates; extra(k) fills gaps. */
export function mk(
  prompt: string,
  answer: string,
  wrong: string[],
  steps: string[],
  extra: (k: number) => string,
  tip?: string,
): MadeQuestion {
  return { prompt, options: options(answer, wrong, extra), steps, ...(tip ? { tip } : {}) };
}

export type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
/** A maker that asks one fact from a list. */
export const facts =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };

const ROMAN: [number, string][] = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];
export function roman(n: number): string {
  let s = "";
  for (const [v, r] of ROMAN)
    while (n >= v) {
      s += r;
      n -= v;
    }
  return s;
}
const ONES = [
  "",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function words999(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const rest = r < 20 ? ONES[r] : `${TENS[Math.floor(r / 10)]}${r % 10 ? `-${ONES[r % 10]}` : ""}`;
  return [h ? `${ONES[h]} hundred` : "", r ? (h ? `and ${rest}` : rest) : ""].filter(Boolean).join(" ");
}
export function words(n: number): string {
  const scales = ["", " thousand", " million", " billion", " trillion"];
  const parts: string[] = [];
  let i = 0;
  while (n > 0) {
    const g = n % 1000;
    if (g) parts.unshift(`${words999(g)}${scales[i]}`);
    n = Math.floor(n / 1000);
    i++;
  }
  return parts.join(", ") || "zero";
}
const PLACES = [
  "units",
  "tens",
  "hundreds",
  "thousands",
  "ten thousands",
  "hundred thousands",
  "millions",
  "ten millions",
  "hundred millions",
];
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const primeFactors = (n: number) => {
  const f: number[] = [];
  for (let p = 2; n > 1; p++)
    while (n % p === 0) {
      f.push(p);
      n /= p;
    }
  return f;
};
const indexForm = (n: number) => {
  const f = primeFactors(n);
  const c = new Map<number, number>();
  for (const p of f) c.set(p, (c.get(p) ?? 0) + 1);
  return [...c].map(([p, k]) => (k > 1 ? `${p}${"⁰¹²³⁴⁵⁶⁷⁸⁹"[k]}` : `${p}`)).join(" × ");
};
const mixed = (n: number, d: number) => {
  const w = Math.floor(n / d);
  const r = n % d;
  return w === 0 ? frac(r, d) : r === 0 ? String(w) : `${w} ${frac(r, d)}`;
};
const binary = (n: number) => n.toString(2);

// ---------- Chapter 1 ----------
const C1: SyllabusChapter = {
  n: 1,
  title: "Whole numbers",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Early number systems: Egyptian and Roman numerals",
      makers: [
        (rng) => {
          const n = rng.int(4, 3999);
          const toR = rng.next() < 0.5;
          return toR
            ? mk(
                `Write ${n} in Roman numerals.`,
                roman(n),
                [roman(n + 1), roman(n + 10), roman(Math.max(1, n - 5))],
                [`Break ${n} into thousands, hundreds, tens and units, then write each part.`, `${n} = ${roman(n)}.`],
                (k) => roman(n + 2 * k + 3),
                "IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900: a smaller symbol before a bigger one is subtracted.",
              )
            : mk(
                `What number is ${roman(n)}?`,
                String(n),
                [String(n + 10), String(n - 1), String(n + 100)],
                [`Add the values, subtracting a smaller symbol that comes before a bigger one.`, `${roman(n)} = ${n}.`],
                (k) => String(n + k * 2 + 1),
              );
        },
        (rng) => {
          const [a, b, c, d] = [rng.int(0, 5), rng.int(0, 9), rng.int(0, 9), rng.int(1, 9)];
          const n = a * 1000 + b * 100 + c * 10 + d;
          return mk(
            `In Egyptian numerals a lotus flower = 1000, a coil of rope = 100, a heel bone = 10 and a staff = 1. What number is shown by ${a} lotus, ${b} coils, ${c} heel bones and ${d} staffs?`,
            String(n),
            [String(a + b + c + d), String(d * 1000 + c * 100 + b * 10 + a), String(n + 100)],
            [`${a} × 1000 + ${b} × 100 + ${c} × 10 + ${d} × 1 = ${n}.`],
            (k) => String(n + k),
          );
        },
      ],
    },
    {
      title: "Counting boards (the abacus) and Hindu-Arabic numerals",
      makers: [
        (rng) => {
          const d = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9), rng.int(0, 9)];
          const n = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3];
          return mk(
            `An abacus has ${d[0]} beads on the thousands rod, ${d[1]} on the hundreds rod, ${d[2]} on the tens rod and ${d[3]} on the units rod. What number does it show?`,
            commas(n),
            [String(d[0] + d[1] + d[2] + d[3]), commas(d[3] * 1000 + d[2] * 100 + d[1] * 10 + d[0]), commas(n + 100)],
            [
              "Each rod is worth ten times the rod on its right.",
              `${d[0]} × 1000 + ${d[1]} × 100 + ${d[2]} × 10 + ${d[3]} × 1 = ${commas(n)}.`,
            ],
            (k) => commas(n + k * 10 + 1),
          );
        },
        facts([
          {
            q: "Our everyday numerals 0, 1, 2, …, 9 are called:",
            a: "Hindu-Arabic numerals",
            w: ["Roman numerals", "Egyptian numerals", "Binary numerals"],
            why: "The digits 0 to 9 came from India through the Arabs, so they are called Hindu-Arabic numerals.",
          },
          {
            q: "Which number system has a symbol for zero and uses place value?",
            a: "Hindu-Arabic",
            w: ["Roman", "Egyptian", "Tally marks"],
            why: "Roman and Egyptian numerals have no zero; Hindu-Arabic numerals use 0 and place value.",
          },
          {
            q: "How many different digits does the Hindu-Arabic (base ten) system use?",
            a: "10",
            w: ["9", "2", "7"],
            why: "The digits are 0, 1, 2, 3, 4, 5, 6, 7, 8 and 9: ten digits.",
          },
        ]),
      ],
    },
    {
      title: "Number names in Nigerian languages",
      makers: [
        (rng) => {
          const L = rng.pick([
            { lang: "Yoruba", w: ["okan", "eji", "eta", "erin", "arun", "efa", "eje", "ejo", "esan", "ewa"] },
            { lang: "Igbo", w: ["otu", "abuo", "ato", "ano", "ise", "isii", "asaa", "asato", "itoolu", "iri"] },
            { lang: "Hausa", w: ["daya", "biyu", "uku", "hudu", "biyar", "shida", "bakwai", "takwas", "tara", "goma"] },
          ]);
          const i = rng.int(0, 9);
          const wrong = [1, 3, 6].map((k) => String(((i + k) % 10) + 1));
          return mk(
            `In ${L.lang}, what number is "${L.w[i]}"?`,
            String(i + 1),
            wrong,
            [`${L.lang} counting from one: ${L.w.join(", ")}.`, `"${L.w[i]}" is ${i + 1}.`],
            (k) => String(((i + k + 4) % 10) + 1),
          );
        },
      ],
    },
    {
      title: "Place value of digits",
      makers: [
        (rng) => {
          const digits = Array.from({ length: rng.int(6, 9) }, (_, i) => (i === 0 ? rng.int(1, 9) : rng.int(0, 9)));
          const n = Number(digits.join(""));
          let pos = rng.int(0, digits.length - 1);
          while (digits[digits.length - 1 - pos] === 0) pos = (pos + 1) % digits.length;
          const d = digits[digits.length - 1 - pos];
          return mk(
            `What is the value of the digit ${d} in ${commas(n)} (counting the ${d} in the ${PLACES[pos]} place)?`,
            commas(d * 10 ** pos),
            [
              commas(d * 10 ** (pos + 1)),
              String(d),
              commas(d * 10 ** Math.max(0, pos - 1)) === String(d)
                ? commas(d * 10 ** (pos + 2))
                : commas(d * 10 ** Math.max(0, pos - 1)),
            ],
            [
              `The ${d} is in the ${PLACES[pos]} place.`,
              `Value = ${d} × ${commas(10 ** pos)} = ${commas(d * 10 ** pos)}.`,
            ],
            (k) => commas(d * 10 ** pos + k),
          );
        },
      ],
    },
    {
      title: "Counting, reading and writing large numbers (up to trillions)",
      makers: [
        (rng) => {
          const n = rng.int(1, 999) * 10 ** rng.pick([3, 6, 9]) + rng.int(0, 999) * 10 ** rng.pick([0, 3]);
          return mk(
            `Write ${commas(n)} in words.`,
            words(n),
            [words(n * 10), words(Math.floor(n / 10)) || "ten", words(n + 1000)],
            [
              "Split into groups of three from the right: units, thousands, millions, billions, trillions.",
              `${commas(n)} = ${words(n)}.`,
            ],
            (k) => words(n + k * 100),
          );
        },
        (rng) => {
          const t = rng.int(1, 9);
          const b = rng.int(0, 999);
          const m = rng.int(0, 999);
          const n = t * 1e12 + b * 1e9 + m * 1e6;
          return mk(
            `Write in figures: ${words(n)}.`,
            commas(n),
            [commas(n / 1000), commas(n * 10), commas(t * 1e12 + m * 1e9 + b * 1e6)],
            ["1 trillion = 1,000,000,000,000 (twelve zeros).", `= ${commas(n)}.`],
            (k) => commas(n + k * 1e6),
          );
        },
      ],
    },
    {
      title: "Applications of large numbers",
      makers: [
        (rng) => {
          const kind = rng.int(0, 2);
          if (kind === 0) {
            const [s1, s2] = rng.pick([
              ["Kano", "Lagos"],
              ["Oyo", "Rivers"],
              ["Kaduna", "Enugu"],
            ]);
            const a = rng.int(3_100_000, 9_800_000);
            const b = rng.int(2_100_000, 8_900_000);
            const total = a + b;
            return mk(
              `${s1} State has ${commas(a)} people and ${s2} State has ${commas(b)} people. How many people live in the two states altogether?`,
              commas(total),
              [commas(Math.abs(a - b)), commas(total + 1_000_000), commas(total - 100_000)],
              [
                "Line up the digits in place-value columns and add from the units.",
                `${commas(a)} + ${commas(b)} = ${commas(total)}.`,
                `In words: ${words(total)}.`,
              ],
              (k) => commas(total + k * 10_000),
            );
          }
          if (kind === 1) {
            const bn = rng.int(12, 980);
            const m = rng.int(1, 9) * 100;
            const n = bn * 1e9 + m * 1e6;
            return mk(
              `A government budget is ₦${commas(n)}. How is this amount read?`,
              `${words(n)} naira`,
              [`${words(n / 1000)} naira`, `${words(n * 1000)} naira`, `${words(bn * 1e6 + m * 1e3)} naira`],
              [
                "Group the digits in threes from the right: units, thousands, millions, billions.",
                `₦${commas(n)} = ${words(n)} naira.`,
              ],
              (k) => `${words(n + k * 1e6)} naira`,
            );
          }
          const price = rng.pick([2_500, 4_500, 12_000, 25_000, 150_000]);
          const qty = rng.pick([1_000, 2_000, 5_000, 20_000, 50_000]);
          const total = price * qty;
          return mk(
            `A company buys ${commas(qty)} tablets at ₦${commas(price)} each. What is the total cost?`,
            `₦${commas(total)}`,
            [`₦${commas(total / 10)}`, `₦${commas(total * 10)}`, `₦${commas(price + qty)}`],
            [
              `Total cost = number × price = ${commas(qty)} × ₦${commas(price)}.`,
              `= ₦${commas(total)} (${words(total)} naira).`,
            ],
            (k) => `₦${commas(total + k * 1_000_000)}`,
            "Multiply the non-zero parts, then add on all the zeros.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 2 ----------
const C2: SyllabusChapter = {
  n: 2,
  title: "Factors and multiples",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Factors",
      makers: [
        (rng) => {
          const n = rng.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 48, 54, 60, 72]);
          const f = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
          return mk(
            `How many factors does ${n} have?`,
            String(f.length),
            [String(f.length - 2), String(f.length + 1), String(primeFactors(n).length)],
            [`Factors of ${n}: ${f.join(", ")}.`, `That is ${f.length} factors.`],
            (k) => String(f.length + k + 1),
            "List factors in pairs: 1 × n, 2 × …, until the pairs meet.",
          );
        },
      ],
    },
    {
      title: "Prime numbers and prime factors",
      makers: [
        (rng) => {
          const n = rng.pick([24, 36, 48, 60, 72, 84, 90, 96, 108, 120, 144, 150, 180, 210, 252]);
          const wrong = indexForm(n * 2);
          return mk(
            `Express ${n} as a product of prime factors in index form.`,
            indexForm(n),
            [wrong, indexForm(n / 2) === indexForm(n) ? `${n}` : indexForm(n / 2), `${primeFactors(n).join(" + ")}`],
            [`Divide by primes repeatedly: ${n} = ${primeFactors(n).join(" × ")}.`, `In index form: ${indexForm(n)}.`],
            (k) => indexForm(n * (k + 2)),
          );
        },
        (rng) => {
          const lo = rng.int(1, 8) * 10;
          const ps = Array.from({ length: 10 }, (_, i) => lo + i).filter((x) => x > 1 && primeFactors(x).length === 1);
          const ans = ps.length;
          return mk(
            `How many prime numbers are there from ${lo} to ${lo + 9}?`,
            String(ans),
            [String(ans + 1), String(Math.max(0, ans - 1) === ans ? ans + 2 : Math.max(0, ans - 1)), String(5)],
            [`The primes are ${ps.join(", ") || "none"}.`, "A prime has exactly two factors: 1 and itself."],
            (k) => String(ans + k + 2),
          );
        },
      ],
    },
    {
      title: "Highest common factor (HCF)",
      makers: [
        (rng) => {
          const g = rng.int(2, 12);
          let a = rng.int(2, 9);
          let b = rng.int(2, 9);
          while (gcd(a, b) !== 1 || a === b) {
            a = rng.int(2, 9);
            b = rng.int(2, 9);
          }
          return mk(
            `Find the HCF of ${g * a} and ${g * b}.`,
            String(g),
            [String(g * a * b), String(Math.min(a, b) * g === g ? g * 2 : Math.min(g * a, g * b)), "1"],
            [
              `${g * a} = ${indexForm(g * a)} and ${g * b} = ${indexForm(g * b)}.`,
              `Multiply the common prime factors: HCF = ${g}.`,
            ],
            (k) => String(g + k),
          );
        },
      ],
    },
    {
      title: "Lowest common multiple (LCM)",
      makers: [
        (rng) => {
          const [a, b, c] = [rng.int(2, 12), rng.int(2, 12), rng.int(2, 10)];
          const L = lcm(lcm(a, b), c);
          return mk(
            `Find the LCM of ${a}, ${b} and ${c}.`,
            String(L),
            [
              String(a * b * c === L ? L * 2 : a * b * c),
              String(gcd(gcd(a, b), c)),
              String(L / 2 === Math.floor(L / 2) ? L / 2 : L + 1),
            ],
            [`Use prime factors and take the highest power of each prime.`, `LCM = ${L}.`],
            (k) => String(L + k),
          );
        },
      ],
    },
    {
      title: "Difference between LCM and HCF; word problems",
      makers: [
        (rng) => {
          const [a, b] = [rng.pick([4, 6, 8, 10, 12, 15]), rng.pick([6, 9, 10, 14, 16, 20])];
          const L = lcm(a, b);
          return mk(
            `Two bells ring every ${a} minutes and every ${b} minutes. They ring together at 8:00 a.m. After how many minutes will they next ring together?`,
            `${L} minutes`,
            [`${gcd(a, b)} minutes`, `${a * b === L ? a * b + a : a * b} minutes`, `${a + b} minutes`],
            [`They ring together at common multiples of ${a} and ${b}.`, `The first one is the LCM = ${L} minutes.`],
            (k) => `${L + k} minutes`,
            "Things happening together again → LCM. Sharing or cutting into the biggest equal pieces → HCF.",
          );
        },
        (rng) => {
          const g = rng.pick([4, 5, 6, 8, 9, 12]);
          const [a, b] = [g * rng.int(2, 6), g * rng.int(7, 11)];
          const G = gcd(a, b);
          return mk(
            `Two ropes are ${a} m and ${b} m long. They are cut into pieces of the same length, as long as possible, with nothing left. How long is each piece?`,
            `${G} m`,
            [`${lcm(a, b)} m`, `${G / 2 === Math.floor(G / 2) ? G / 2 : G + 1} m`, `${b - a} m`],
            ["The piece length must divide both lengths exactly: a common factor.", `The longest is the HCF = ${G} m.`],
            (k) => `${G + k} m`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 3 ----------
const C3: SyllabusChapter = {
  n: 3,
  title: "Number base system",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Introduction to number bases: counting in groups", makers: pick(SS1_NUMBER_BASES, 0) },
    {
      title: "Conversion of base 10 numbers to base 2",
      makers: [
        (rng) => {
          const n = rng.int(5, 120);
          return {
            ...mk(
              `Convert ${n} to base 2.`,
              `${binary(n)}₂`,
              [`${binary(n).split("").reverse().join("")}₂`, `${binary(n + 1)}₂`, `${binary(n - 1)}₂`],
              [
                "Divide by 2 again and again, writing each remainder.",
                `Read the remainders from the bottom up: ${binary(n)}₂.`,
              ],
              (k) => `${binary(n + k + 1)}₂`,
              "Read the remainders from the BOTTOM up.",
            ),
            board: { kind: "ladder", n, base: 2 },
          };
        },
      ],
    },
    {
      title: "Conversion of binary numbers to base 10",
      makers: [
        (rng) => {
          const n = rng.int(5, 120);
          const b = binary(n);
          const terms = b.split("").map((d, i) => `${d} × 2${"⁰¹²³⁴⁵⁶⁷⁸⁹"[b.length - 1 - i]}`);
          return mk(
            `Convert ${b}₂ to base 10.`,
            String(n),
            [b, String(n + 1), String(n * 2)],
            [`${terms.join(" + ")}.`, `= ${n}.`],
            (k) => String(n + k + 2),
          );
        },
      ],
    },
    { title: "Conversion between other bases and base 2", makers: pick(SS1_NUMBER_BASES, 3) },
  ],
};

// ---------- Chapter 4 ----------
const C4: SyllabusChapter = {
  n: 4,
  title: "Fractions",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Meaning of a fraction",
      makers: [
        (rng) => {
          const kind = rng.int(0, 2);
          const d = rng.int(3, 12);
          const n = rng.int(1, d - 1);
          if (kind === 0) {
            const shape = rng.pick(["circle", "rectangle", "square"]);
            return mk(
              `A ${shape} is divided into ${d} equal parts and ${n} of them are shaded. What fraction is shaded?`,
              `${n}/${d}`,
              [`${d}/${n}`, `${n}/${d - n}`, `${d - n}/${d}`],
              [
                "A fraction = number of shaded parts ÷ number of equal parts.",
                `Shaded = ${n} parts out of ${d} equal parts = ${n}/${d}.`,
              ],
              (k) => `${n}/${d + k}`,
              "The bottom number (denominator) counts the equal parts; the top number (numerator) counts the parts taken.",
            );
          }
          if (kind === 1) {
            const which = rng.pick(["numerator", "denominator"] as const);
            return mk(
              `In the fraction ${n}/${d}, what is the ${which}?`,
              String(which === "numerator" ? n : d),
              [String(which === "numerator" ? d : n), String(n + d), String(d - n)],
              [
                "The numerator is the top number: the parts taken.",
                "The denominator is the bottom number: the number of equal parts in the whole.",
                `In ${n}/${d}, the ${which} is ${which === "numerator" ? n : d}.`,
              ],
              (k) => String(d + k + 1),
            );
          }
          const girls = rng.int(3, 15);
          const boys = rng.int(3, 15);
          const total = girls + boys;
          return mk(
            `A class has ${girls} girls and ${boys} boys. What fraction of the class are girls?`,
            frac(girls, total),
            [frac(boys, total), `${girls}/${boys}`, frac(girls, total + girls)].filter((v) => v !== frac(girls, total)),
            [
              `Whole class = ${girls} + ${boys} = ${total} pupils.`,
              `Girls = ${girls} out of ${total} = ${girls}/${total}${frac(girls, total) !== `${girls}/${total}` ? ` = ${frac(girls, total)} in lowest terms` : ""}.`,
            ],
            (k) => frac(girls, total + k),
            "A fraction compares a part with the WHOLE, not with the other part.",
          );
        },
      ],
    },
    {
      title: "Equivalent fractions",
      makers: [
        (rng) => {
          let [a, b] = [rng.int(1, 8), rng.int(2, 12)];
          while (a >= b || gcd(a, b) !== 1) [a, b] = [rng.int(1, 8), rng.int(2, 12)];
          const k = rng.int(2, 9);
          return mk(
            `Find the missing number: ${a}/${b} = ?/${b * k}.`,
            String(a * k),
            [String(a + k), String(a * b), String(b * k - b + a)],
            [`${b} × ${k} = ${b * k}, so multiply the top by ${k} too.`, `${a} × ${k} = ${a * k}.`],
            (j) => String(a * k + j),
            "Multiply (or divide) the top AND the bottom by the same number.",
          );
        },
      ],
    },
    {
      title: "Improper fractions and mixed numbers",
      makers: [
        (rng) => {
          const d = rng.int(2, 12);
          const n = d * rng.int(1, 9) + rng.int(1, d - 1);
          const toMixed = rng.next() < 0.5;
          return toMixed
            ? mk(
                `Write ${n}/${d} as a mixed number.`,
                mixed(n, d),
                [mixed(n + d, d), `${n % d} ${Math.floor(n / d)}/${d}`, mixed(n - 1, d)],
                [`${n} ÷ ${d} = ${Math.floor(n / d)} remainder ${n % d}.`, `So ${n}/${d} = ${mixed(n, d)}.`],
                (k) => mixed(n + k * d + 1, d),
              )
            : mk(
                `Write ${mixed(n, d)} as an improper fraction.`,
                `${n}/${d}`,
                [`${Math.floor(n / d) + (n % d)}/${d}`, `${n + d}/${d}`, `${Math.floor(n / d) * (n % d)}/${d}`],
                [`${Math.floor(n / d)} × ${d} + ${n % d} = ${n}.`, `So it is ${n}/${d}.`],
                (k) => `${n + k}/${d}`,
              );
        },
      ],
    },
    {
      title: "Fractions in lowest terms",
      makers: [
        (rng) => {
          let [a, b] = [rng.int(1, 9), rng.int(2, 12)];
          while (a >= b || gcd(a, b) !== 1) [a, b] = [rng.int(1, 9), rng.int(2, 12)];
          const k = rng.int(2, 12);
          return mk(
            `Reduce ${a * k}/${b * k} to its lowest terms.`,
            `${a}/${b}`,
            [`${a * 2}/${b * 2}`, `${b}/${a}`, `${a + 1}/${b + 1}`],
            [`Divide top and bottom by the HCF, ${k}.`, `${a * k}/${b * k} = ${a}/${b}.`],
            (j) => `${a}/${b + j}`,
          );
        },
      ],
    },
    {
      title: "Ordering fractions",
      makers: [
        (rng) => {
          const fr = new Set<string>();
          const list: [number, number][] = [];
          while (list.length < 4) {
            const b = rng.int(2, 12);
            const a = rng.int(1, b - 1);
            if (gcd(a, b) !== 1 || fr.has(String(a / b))) continue;
            fr.add(String(a / b));
            list.push([a, b]);
          }
          const big = [...list].sort((x, y) => y[0] / y[1] - x[0] / x[1]);
          return {
            prompt: `Which is the largest: ${list.map(([a, b]) => `${a}/${b}`).join(", ")}?`,
            options: [`${big[0][0]}/${big[0][1]}`, ...big.slice(1).map(([a, b]) => `${a}/${b}`)] as [
              string,
              string,
              string,
              string,
            ],
            steps: [
              "Change each to a decimal (or to a common denominator) and compare.",
              big.map(([a, b]) => `${a}/${b} ≈ ${num(a / b, 3)}`).join(", ") + ".",
            ],
          };
        },
      ],
    },
    {
      title: "Sharing using fractions",
      makers: [
        (rng) => {
          const d = rng.pick([3, 4, 5, 6, 8, 10]);
          const n = rng.int(1, d - 1);
          const total = d * rng.int(2, 30) * 50;
          return mk(
            `A father shares ₦${commas(total)} and gives ${frac(n, d)} of it to his son. How much does the son get?`,
            `₦${commas((total * n) / d)}`,
            [`₦${commas(total / d)}`, `₦${commas(total - (total * n) / d)}`, `₦${commas(total * n)}`],
            [`${frac(n, d)} of ${commas(total)} = ${commas(total)} ÷ ${d} × ${n}.`, `= ₦${commas((total * n) / d)}.`],
            (k) => `₦${commas((total * n) / d + 50 * k)}`,
            "'Of' means multiply: divide by the bottom, multiply by the top.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 5 ----------
const C5: SyllabusChapter = {
  n: 5,
  title: "Decimals, fractions and percentages",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Place value of decimal fractions",
      makers: [
        (rng) => {
          const ds = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
          const x = `${rng.int(1, 99)}.${ds.join("")}`;
          const i = rng.int(0, 2);
          const names = ["tenths", "hundredths", "thousandths"];
          return mk(
            `In ${x}, what is the value of the digit in the ${names[i]} place?`,
            `${ds[i]}/${[10, 100, 1000][i]}`,
            [`${ds[i]}/${[10, 100, 1000][(i + 1) % 3]}`, `${ds[i]} × ${[10, 100, 1000][i]}`, String(ds[i])],
            [`The ${names[i]} digit is ${ds[i]}.`, `Its value is ${ds[i]}/${[10, 100, 1000][i]}.`],
            (k) => `${ds[i] + k}/${[10, 100, 1000][i]}`,
          );
        },
      ],
    },
    {
      title: "Converting between fractions and decimals",
      makers: [
        (rng) => {
          const [a, b] = rng.pick([
            [1, 4],
            [3, 4],
            [1, 8],
            [3, 8],
            [5, 8],
            [2, 5],
            [3, 5],
            [7, 20],
            [9, 25],
            [1, 16],
            [7, 40],
          ] as const);
          const toDec = rng.next() < 0.5;
          return toDec
            ? mk(
                `Convert ${a}/${b} to a decimal.`,
                num(a / b),
                [num(b / a, 3), `${a}.${b}`, num(a / b / 10)],
                [`${a} ÷ ${b} = ${num(a / b)}.`],
                (k) => num(a / b + k / 100),
              )
            : mk(
                `Convert ${num(a / b)} to a fraction in its lowest terms.`,
                `${a}/${b}`,
                [`${b}/${a}`, `${Math.round((a / b) * 1000)}/100`, `${a}/${b * 10}`],
                [`Write over a power of ten, then reduce.`, `${num(a / b)} = ${a}/${b}.`],
                (k) => `${a}/${b + k}`,
              );
        },
      ],
    },
    {
      title: "Converting between fractions, decimals and percentages",
      makers: [
        (rng) => {
          const [a, b] = rng.pick([
            [1, 4],
            [3, 4],
            [1, 5],
            [2, 5],
            [7, 10],
            [3, 20],
            [9, 25],
            [1, 8],
            [3, 8],
            [1, 2],
            [17, 50],
          ] as const);
          const p = (100 * a) / b;
          const kind = rng.int(0, 2);
          if (kind === 0)
            return mk(
              `Express ${a}/${b} as a percentage.`,
              `${num(p)}%`,
              [`${num(a / b)}%`, `${num(p / 10)}%`, `${b}%`],
              [`${a}/${b} × 100% = ${num(p)}%.`],
              (k) => `${num(p + 5 * k)}%`,
            );
          if (kind === 1)
            return mk(
              `Express ${num(p)}% as a fraction in its lowest terms.`,
              `${a}/${b}`,
              [`${num(p)}/10`, `${b}/${a}`, `${a}/${b * 10}`],
              [`${num(p)}% = ${num(p)}/100 = ${a}/${b}.`],
              (k) => `${a}/${b + k}`,
            );
          return mk(
            `Express ${num(a / b)} as a percentage.`,
            `${num(p)}%`,
            [`${num(a / b)}%`, `${num(p * 10)}%`, `${num(p / 10)}%`],
            [`Multiply by 100: ${num(a / b)} × 100 = ${num(p)}%.`],
            (k) => `${num(p + k)}%`,
          );
        },
      ],
    },
    {
      title: "Problems involving percentages",
      makers: [
        (rng) => {
          const p = rng.pick([5, 10, 12, 15, 20, 25, 30, 40, 75]);
          const q = rng.int(2, 40) * 20;
          return mk(
            `Find ${p}% of ${q}.`,
            num((p * q) / 100),
            [num((q * 100) / p, 1), num(q / p, 2), num(q - (p * q) / 100)],
            [`${p}/100 × ${q} = ${num((p * q) / 100)}.`],
            (k) => num((p * q) / 100 + k),
          );
        },
        (rng) => {
          const n = rng.pick([20, 25, 40, 50]);
          const k = rng.int(1, Math.floor(n / 4));
          return mk(
            `In a class of ${n} pupils, ${k} ${k === 1 ? "is" : "are"} absent. What percentage are present?`,
            `${num(((n - k) / n) * 100, 1)}%`,
            [`${num((k / n) * 100, 1)}%`, `${n - k}%`, `${num(((n - k) / 100) * n, 1)}%`],
            [`Present = ${n - k}.`, `${n - k}/${n} × 100% = ${num(((n - k) / n) * 100, 1)}%.`],
            (j) => `${num(((n - k) / n) * 100 + j, 1)}%`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 6 ----------
const C6: SyllabusChapter = {
  n: 6,
  title: "Basic operations on whole numbers and decimals",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Addition and subtraction of whole numbers",
      makers: [
        (rng) => {
          const [a, b] = [rng.int(10000, 999999), rng.int(1000, 99999)];
          const add = rng.next() < 0.5;
          const v = add ? a + b : a - b;
          return mk(
            `Calculate ${commas(a)} ${add ? "+" : "−"} ${commas(b)}.`,
            commas(v),
            [commas(v + 1000), commas(v - 10), commas(add ? a - b : a + b)],
            [
              `Line up the digits by place value and ${add ? "add, carrying" : "subtract, borrowing"} where needed.`,
              `= ${commas(v)}.`,
            ],
            (k) => commas(v + 100 * k),
          );
        },
      ],
    },
    {
      title: "Multiplication and division of whole numbers",
      makers: [
        (rng) => {
          const [a, b] = [rng.int(12, 999), rng.int(12, 99)];
          const mul = rng.next() < 0.5;
          return mul
            ? mk(
                `Calculate ${a} × ${b}.`,
                commas(a * b),
                [commas(a * b + 10 * a), commas(a * (b % 10)), commas(a * b - b)],
                [
                  `${a} × ${b % 10} = ${commas(a * (b % 10))} and ${a} × ${b - (b % 10)} = ${commas(a * (b - (b % 10)))}.`,
                  `Total: ${commas(a * b)}.`,
                ],
                (k) => commas(a * b + k * 10),
              )
            : mk(
                `Calculate ${commas(a * b)} ÷ ${b}.`,
                String(a),
                [String(a + 1), String(a * 10), String(b)],
                ["Use long division.", `${commas(a * b)} ÷ ${b} = ${a}.`],
                (k) => String(a + k + 1),
              );
        },
      ],
    },
    {
      title: "Addition, subtraction, multiplication and division of decimals",
      makers: [
        (rng) => {
          const a = rng.int(11, 999) / 10;
          const b = rng.int(11, 99) / 100;
          const op = rng.int(0, 2);
          const v = op === 0 ? a + b : op === 1 ? a - b : a * b;
          const sym = ["+", "−", "×"][op];
          return mk(
            `Calculate ${num(a)} ${sym} ${num(b)}.`,
            num(v, 4),
            [
              num(op === 2 ? v * 10 : v + 0.9, 4),
              num(op === 2 ? v / 10 : v - 0.09, 4),
              num(op === 0 ? a - b : a + b, 4),
            ],
            [
              op === 2
                ? "Multiply as whole numbers, then count the decimal places in both numbers."
                : "Line up the decimal points first.",
              `= ${num(v, 4)}.`,
            ],
            (k) => num(v + k / 10, 4),
          );
        },
        (rng) => {
          const b = rng.pick([0.2, 0.4, 0.5, 0.25, 1.2, 0.08]);
          const q = rng.int(2, 60);
          const a = q * b;
          return mk(
            `Calculate ${num(a)} ÷ ${num(b)}.`,
            String(q),
            [num(q / 10), String(q * 10), num(a * b, 3)],
            [`Multiply both numbers by ${b < 0.1 ? 100 : 10} to make the divisor a whole number.`, `= ${q}.`],
            (k) => String(q + k),
          );
        },
      ],
    },
    {
      title: "Multiplication and division by powers of 10",
      makers: [
        (rng) => {
          const x = rng.int(101, 9999) / 100;
          const p = rng.pick([10, 100, 1000]);
          const mul = rng.next() < 0.5;
          const v = mul ? x * p : x / p;
          return mk(
            `Calculate ${num(x)} ${mul ? "×" : "÷"} ${commas(p)}.`,
            num(v, 6),
            [
              num(mul ? x / p : x * p, 6),
              num(mul ? x * p * 10 : x / (p * 10), 6),
              num(mul ? x * (p / 10) : x / (p / 10), 6),
            ],
            [
              `${mul ? "×" : "÷"} ${commas(p)} moves the decimal point ${String(p).length - 1} place${p > 10 ? "s" : ""} to the ${mul ? "right" : "left"}.`,
              `= ${num(v, 6)}.`,
            ],
            (k) => num(v + k, 6),
          );
        },
      ],
    },
    {
      title: "The rule of BODMAS",
      makers: [
        (rng) => {
          const [a, b, c, d] = [rng.int(2, 20), rng.int(2, 9), rng.int(2, 9), rng.int(1, 9)];
          const v = a + b * c - d;
          return mk(
            `Simplify ${a} + ${b} × ${c} − ${d}.`,
            String(v),
            [String((a + b) * c - d), String(a + b * (c - d)), String(v + d * 2)],
            [
              "BODMAS: Brackets, Of, Division, Multiplication, Addition, Subtraction.",
              `${b} × ${c} = ${b * c} first, then ${a} + ${b * c} − ${d} = ${v}.`,
            ],
            (k) => String(v + k + 1),
            "Multiply and divide before you add and subtract.",
          );
        },
        (rng) => {
          const [a, b, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 6)];
          const e = rng.int(2, 9) * c;
          const v = (a + b) * c - e / c;
          return mk(
            `Simplify (${a} + ${b}) × ${c} − ${e} ÷ ${c}.`,
            String(v),
            [String(a + b * c - e / c), String(((a + b) * c - e) / c), String(((a + b) * (c - e)) / c)],
            [
              `Brackets: ${a + b}. Then ${a + b} × ${c} = ${(a + b) * c} and ${e} ÷ ${c} = ${e / c}.`,
              `${(a + b) * c} − ${e / c} = ${v}.`,
            ],
            (k) => String(v + k + 1),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 7 ----------
const C7: SyllabusChapter = {
  n: 7,
  title: "Integers",
  term: 1,
  world: "motor-park",
  sections: [
    {
      title: "Meaning of integers and the number line",
      makers: [
        (rng) => {
          const xs = Array.from(new Set(Array.from({ length: 6 }, () => rng.int(-12, 12)))).slice(0, 4);
          if (xs.length < 4) return C7.sections[0].makers[0](rng);
          const asc = [...xs].sort((a, b) => a - b);
          const t = (l: number[]) => l.map(signed).join(", ");
          return {
            prompt: `Arrange in ascending order (smallest first): ${t(xs)}.`,
            options: [
              t(asc),
              t([...asc].reverse()),
              t([...asc].sort((a, b) => Math.abs(a) - Math.abs(b))) === t(asc)
                ? t([asc[1], asc[0], asc[2], asc[3]])
                : t([...asc].sort((a, b) => Math.abs(a) - Math.abs(b))),
              t([asc[0], asc[2], asc[1], asc[3]]),
            ] as [string, string, string, string],
            steps: [
              "On the number line, numbers increase from left to right; negatives are to the left of 0.",
              `Smallest to largest: ${t(asc)}.`,
            ],
            tip: "−10 is SMALLER than −2: the further left, the smaller.",
          };
        },
      ],
    },
    {
      title: "Everyday application of integers",
      makers: [
        (rng) => {
          const t = rng.int(-15, 5);
          const r = rng.int(3, 20);
          return mk(
            `The temperature in a cold room is ${signed(t)}°C. It rises by ${r}°C. What is the new temperature?`,
            `${signed(t + r)}°C`,
            [`${signed(t - r)}°C`, `${signed(-t + r)}°C`, `${r}°C`],
            [`${signed(t)} + ${r} = ${signed(t + r)}.`],
            (k) => `${signed(t + r + k)}°C`,
          );
        },
      ],
    },
    {
      title: "Addition and subtraction of integers",
      makers: [
        (rng) => {
          const a = nonZero(rng, -20, 20);
          let b = nonZero(rng, -20, 20);
          if (a > 0 && b > 0) b = -b;
          const add = rng.next() < 0.5;
          const v = add ? a + b : a - b;
          return mk(
            `Simplify (${signed(a)}) ${add ? "+" : "−"} (${signed(b)}).`,
            signed(v),
            [signed(add ? a - b : a + b), signed(-v === v ? v + 2 : -v), signed(Math.abs(a) + Math.abs(b))],
            [
              add ? "Adding a negative is the same as subtracting." : "Subtracting a negative is the same as adding.",
              `= ${signed(v)}.`,
            ],
            (k) => signed(v + k + 1),
            add ? "Plus a negative (+ −) works like minus." : "Two minus signs together (− −) make a plus.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 8 ----------
type F = [number, number];
const fsum = ([a, b]: F, [c, d]: F, s = 1): F => [a * d + s * c * b, b * d];
const ftxt = ([n, d]: F) => (Math.abs(n) > d && n % d !== 0 ? (n < 0 ? `−${mixed(-n, d)}` : mixed(n, d)) : frac(n, d));
const randF = (rng: Rng): F => {
  const d = rng.int(2, 9);
  let n = rng.int(1, d - 1);
  while (gcd(n, d) !== 1) n = rng.int(1, d - 1);
  return [n, d];
};

const C8: SyllabusChapter = {
  n: 8,
  title: "Basic operations involving fractions",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Addition and subtraction of fractions",
      makers: [
        (rng) => {
          const p = randF(rng);
          const q = randF(rng);
          const add = rng.next() < 0.6;
          const r = fsum(p, q, add ? 1 : -1);
          return mk(
            `Simplify ${p[0]}/${p[1]} ${add ? "+" : "−"} ${q[0]}/${q[1]}.`,
            ftxt(r),
            [
              frac(p[0] + (add ? 1 : -1) * q[0], p[1] + q[1]),
              ftxt(fsum(p, q, add ? -1 : 1)),
              frac(p[0] * q[0], p[1] * q[1]),
            ],
            [`Use a common denominator: ${(p[1] * q[1]) / gcd(p[1], q[1])}.`, `Answer: ${ftxt(r)}.`],
            (k) => frac(r[0] + (k * r[1]) / 2 + 1, r[1]),
            "Never add the denominators. Make them the same first.",
          );
        },
        (rng) => {
          const [w1, w2] = [rng.int(1, 5), rng.int(1, 4)];
          const p = randF(rng);
          const q = randF(rng);
          const r = fsum([w1 * p[1] + p[0], p[1]], [w2 * q[1] + q[0], q[1]]);
          return mk(
            `Simplify ${w1} ${p[0]}/${p[1]} + ${w2} ${q[0]}/${q[1]}.`,
            ftxt(r),
            [`${w1 + w2} ${frac(p[0] + q[0], p[1] + q[1])}`, ftxt([r[0] + r[1], r[1]]), ftxt([r[0] - r[1], r[1]])],
            [`Add the whole numbers: ${w1 + w2}. Add the fractions with a common denominator.`, `Total: ${ftxt(r)}.`],
            (k) => ftxt([r[0] + k, r[1]]),
          );
        },
      ],
    },
    {
      title: "Multiplication of fractions",
      makers: [
        (rng) => {
          const p = randF(rng);
          const q = randF(rng);
          return mk(
            `Simplify ${p[0]}/${p[1]} × ${q[0]}/${q[1]}.`,
            frac(p[0] * q[0], p[1] * q[1]),
            [frac(p[0] * q[1], p[1] * q[0]), frac(p[0] + q[0], p[1] + q[1]), frac(p[0] * q[0], p[1] + q[1])],
            ["Multiply the tops and multiply the bottoms, then simplify.", `= ${frac(p[0] * q[0], p[1] * q[1])}.`],
            (k) => frac(p[0] * q[0] + k, p[1] * q[1]),
          );
        },
      ],
    },
    {
      title: "Division of fractions",
      makers: [
        (rng) => {
          const p = randF(rng);
          const q = randF(rng);
          return mk(
            `Simplify ${p[0]}/${p[1]} ÷ ${q[0]}/${q[1]}.`,
            ftxt([p[0] * q[1], p[1] * q[0]].map((x, i, a) => x / gcd(a[0], a[1])) as F),
            [frac(p[0] * q[0], p[1] * q[1]), frac(p[1] * q[0], p[0] * q[1]), frac(p[0] + q[1], p[1] + q[0])],
            [
              "Dividing by a fraction = multiplying by its reciprocal (turn it upside down).",
              `${p[0]}/${p[1]} × ${q[1]}/${q[0]} = ${frac(p[0] * q[1], p[1] * q[0])}.`,
            ],
            (k) => frac(p[0] * q[1] + k, p[1] * q[0]),
            "Keep, change, flip: keep the first, change ÷ to ×, flip the second.",
          );
        },
      ],
    },
    {
      title: "BODMAS and word problems with fractions",
      makers: [
        (rng) => {
          const total = rng.pick([24, 30, 36, 40, 48, 60, 72, 120]);
          const [a, b] = rng.pick([
            [1, 3],
            [1, 4],
            [1, 6],
            [2, 5],
            [3, 8],
          ] as const);
          const [c, d] = rng.pick([
            [1, 2],
            [1, 3],
            [2, 3],
            [1, 4],
            [3, 4],
          ] as const);
          const first = (total * a) / b;
          const rest = total - first;
          const second = (rest * c) / d;
          if (!Number.isInteger(first) || !Number.isInteger(second)) return C8.sections[3].makers[0](rng);
          return mk(
            `Ada had ${total} oranges. She sold ${a}/${b} of them and gave ${c}/${d} of the rest to her friend. How many were left?`,
            String(rest - second),
            [String(total - first - (total * c) / d), String(second), String(rest)],
            [
              `Sold: ${a}/${b} × ${total} = ${first}; rest = ${rest}.`,
              `Gave away: ${c}/${d} × ${rest} = ${second}.`,
              `Left: ${rest} − ${second} = ${rest - second}.`,
            ],
            (k) => String(rest - second + k),
            "'Of the rest' means a fraction of what is LEFT, not of the whole.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 9 ----------
const C9: SyllabusChapter = {
  n: 9,
  title: "Estimation and approximation",
  term: 2,
  world: "market",
  sections: [
    {
      title: "Estimation of length, mass, capacity and cost",
      makers: [
        (rng) => {
          const items = [
            { q: "the height of a classroom door", a: "2 m", w: ["20 cm", "20 m", "200 m"] },
            { q: "the mass of a bag of cement", a: "50 kg", w: ["5 kg", "500 g", "500 kg"] },
            { q: "the capacity of a bucket", a: "10 litres", w: ["1 litre", "100 litres", "100 ml"] },
            { q: "the length of an exercise book", a: "20 cm", w: ["2 cm", "2 m", "200 cm"] },
            { q: "the mass of an egg", a: "60 g", w: ["6 g", "600 g", "6 kg"] },
          ];
          const i = rng.pick(items);
          return mk(
            `Which is the best estimate of ${i.q}?`,
            i.a,
            i.w,
            [`${i.a} is the sensible size for ${i.q}.`],
            () => "1 km",
          );
        },
        (rng) => {
          const p = rng.int(2, 9) * 100 - rng.int(1, 20);
          const n = rng.int(3, 12);
          const est = Math.round(p / 100) * 100 * n;
          return mk(
            `A book costs ₦${p}. Estimate the cost of ${n} books by rounding the price to the nearest ₦100.`,
            `₦${commas(est)}`,
            [`₦${commas(p * n)}`, `₦${commas(est / 10)}`, `₦${commas(est + 1000)}`],
            [`₦${p} ≈ ₦${Math.round(p / 100) * 100}.`, `${n} × ₦${Math.round(p / 100) * 100} = ₦${commas(est)}.`],
            (k) => `₦${commas(est + 100 * k)}`,
          );
        },
      ],
    },
    { title: "Rounding off numbers", makers: pick(SS2_APPROXIMATION, 0, 1) },
    {
      title: "Approximation in addition, subtraction, multiplication and division",
      makers: [
        (rng) => {
          const [a, b] = [rng.int(11, 99) * 10 + rng.int(1, 9), rng.int(11, 49) + rng.int(1, 9) / 10];
          const ra = Math.round(a / 100) * 100;
          const rb = Math.round(b / 10) * 10;
          return mk(
            `Estimate ${a} × ${num(b)} by rounding the first number to the nearest hundred and the second to the nearest ten.`,
            commas(ra * rb),
            [commas(Math.round(a * b)), commas(ra * Math.round(b)), commas(Math.round(a / 10) * 10 * rb)],
            [`${a} ≈ ${ra}, ${num(b)} ≈ ${rb}.`, `${ra} × ${rb} = ${commas(ra * rb)}.`],
            (k) => commas(ra * rb + 1000 * k),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 10 ----------
const C10: SyllabusChapter = {
  n: 10,
  title: "Basic operations involving the binary system",
  term: 2,
  world: "solar-lab",
  sections: [
    ...(
      [
        "Addition of binary numbers",
        "Subtraction of binary numbers",
        "Multiplication of binary numbers",
        "Division of binary numbers",
      ] as const
    ).map((title, op) => ({
      title,
      makers: [
        (rng: Rng) => {
          let a = rng.int(5, 40);
          let b = rng.int(2, 15);
          if (op === 1 && b > a) [a, b] = [b, a];
          if (op === 3) {
            b = rng.int(2, 6);
            a = b * rng.int(2, 12);
          }
          if (op === 2) {
            a = rng.int(3, 15);
            b = rng.int(2, 7);
          }
          const v = [a + b, a - b, a * b, a / b][op];
          const sym = ["+", "−", "×", "÷"][op];
          return mk(
            `Work in base 2: ${binary(a)}₂ ${sym} ${binary(b)}₂.`,
            `${binary(v)}₂`,
            [
              `${binary(v + 1)}₂`,
              `${binary(op === 1 ? a + b : op === 0 ? Math.abs(a - b) || a : op === 2 ? a + b : a * b)}₂`,
              `${binary(Math.max(1, v - 1))}₂`,
            ],
            [
              `In base 10: ${a} ${sym} ${b} = ${v}.`,
              `${v} = ${binary(v)}₂.`,
              [
                "Column by column: 1 + 1 = 10₂, so write 0 and carry 1.",
                "Column by column: when you take 1 from 0, borrow from the next column (10₂ − 1 = 1).",
                "Multiply by each digit of the second number, shift one place left for each column, then add in binary.",
                "Use long division: each step the divisor either goes once (1) or not at all (0).",
              ][op],
            ],
            (k) => `${binary(v + k + 1)}₂`,
            [
              "Binary rules: 0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10, 1 + 1 + 1 = 11.",
              "Binary rules: 0 − 0 = 0, 1 − 0 = 1, 1 − 1 = 0, 10 − 1 = 1.",
              "Binary rules: 0 × 0 = 0, 0 × 1 = 0, 1 × 1 = 1. Multiplying by 10₂ just adds a 0 at the end.",
              "Check by multiplying back: quotient × divisor should give the number you divided.",
            ][op],
          );
        },
      ],
    })),
  ],
};

// ---------- Chapter 11 ----------
const C11: SyllabusChapter = {
  n: 11,
  title: "Use of symbols",
  term: 2,
  world: "football",
  sections: [
    {
      title: "Open and closed sentences",
      makers: [
        (rng) => {
          const a = rng.int(2, 20);
          const b = rng.int(2, 20);
          const open = rng.pick([`□ + ${a} = ${a + b}`, `x − ${a} = ${b}`, `${a} × y = ${a * b}`]);
          const closed = [`${a} + ${b} = ${a + b}`, `${a} × ${b} = ${a * b + 1}`, `${a + b} − ${b} = ${a}`];
          return mk(
            "Which of these is an OPEN sentence?",
            open,
            closed,
            [
              "An open sentence has an unknown (a box or a letter); its truth depends on the unknown.",
              "A closed sentence is already true or false.",
            ],
            () => `${a} = ${a}`,
          );
        },
      ],
    },
    {
      title: "Use of letters to represent numbers",
      makers: [
        (rng) => {
          const k = rng.int(2, 9);
          const f = rng.pick([
            { w: `a number n increased by ${k}`, a: `n + ${k}`, x: [`${k}n`, `n − ${k}`, `${k} − n`] },
            { w: `${k} less than a number n`, a: `n − ${k}`, x: [`${k} − n`, `n + ${k}`, `n/${k}`] },
            { w: `${k} times a number n, plus 1`, a: `${k}n + 1`, x: [`${k}(n + 1)`, `n + ${k + 1}`, `${k + 1}n`] },
            { w: `a number n divided by ${k}`, a: `n/${k}`, x: [`${k}/n`, `${k}n`, `n − ${k}`] },
            { w: `twice the sum of a number n and ${k}`, a: `2(n + ${k})`, x: [`2n + ${k}`, `n + ${2 * k}`, `2n${k}`] },
          ]);
          return mk(
            `Write in symbols: ${f.w}.`,
            f.a,
            f.x,
            [`${f.w.charAt(0).toUpperCase()}${f.w.slice(1)} → ${f.a}.`],
            () => `${k}n²`,
          );
        },
      ],
    },
    {
      title: "Word problems involving symbols",
      makers: [
        (rng) => {
          const p = rng.int(2, 9) * 50;
          const q = rng.int(2, 9) * 20;
          return mk(
            `A pen costs ₦${p} and a pencil costs ₦${q}. Write an expression for the cost, in naira, of x pens and y pencils.`,
            `${p}x + ${q}y`,
            [`${p + q}xy`, `${q}x + ${p}y`, `${p}x × ${q}y`],
            [`x pens cost ${p}x; y pencils cost ${q}y.`, `Total: ${p}x + ${q}y.`],
            (k) => `${p + k}x + ${q}y`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 12 ----------
const C12: SyllabusChapter = {
  n: 12,
  title: "Simplification of algebraic expressions",
  term: 2,
  world: "football",
  sections: [
    {
      title: "Like terms and coefficients",
      makers: [
        (rng) => {
          const [a, b, c, d] = [nonZero(rng, -9, 9), nonZero(rng, -9, 9), nonZero(rng, -9, 9), nonZero(rng, -9, 9)];
          const xs = a + c;
          const ys = b + d;
          const ans =
            `${lin(xs, 0)}${ys === 0 ? "" : term(ys, "y")}`.replace(/^0 \+ /, "").replace(/^0 − /, "−") || "0";
          return mk(
            `Simplify ${lin(a, 0)}${term(b, "y")}${term(c, "x")}${term(d, "y")}.`,
            ans,
            [
              `${lin(a - c || 1, 0)}${term(ys || 1, "y")}`,
              `${lin(xs || 2, 0)}${term(b - d || 1, "y")}`,
              `${xs + ys || 1}xy`,
            ],
            [
              "Collect like terms: x-terms together and y-terms together.",
              `x: ${signed(a)} ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = ${signed(xs)}; y: ${signed(b)} ${d >= 0 ? "+" : "−"} ${Math.abs(d)} = ${signed(ys)}.`,
              `= ${ans}.`,
            ],
            (k) => `${lin(xs + k, 0)}${term(ys, "y")}`,
            "Only LIKE terms can be added: 3x + 2y cannot be simplified further.",
          );
        },
      ],
    },
    {
      title: "Multiplication and division of algebraic terms",
      makers: [
        (rng) => {
          const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
          const mul = rng.next() < 0.5;
          return mul
            ? mk(
                `Simplify ${a}p × ${b}q.`,
                `${a * b}pq`,
                [`${a + b}pq`, `${a * b}p + q`, `${a}${b}pq`],
                [`Multiply the numbers: ${a} × ${b} = ${a * b}. Multiply the letters: pq.`],
                (k) => `${a * b + k}pq`,
              )
            : mk(
                `Simplify ${a * b}ab ÷ ${b}b.`,
                `${a}a`,
                [`${a}ab`, `${a * b}a`, `${a}`],
                [`${a * b} ÷ ${b} = ${a}, and ab ÷ b = a.`],
                (k) => `${a + k}a`,
              );
        },
      ],
    },
    {
      title: "Simplifying expressions with brackets",
      makers: [
        (rng) => {
          const [p, a, b, q, c, d] = [
            rng.int(2, 6),
            rng.int(1, 6),
            nonZero(rng, -6, 6),
            rng.int(2, 6),
            rng.int(1, 6),
            nonZero(rng, -6, 6),
          ];
          const X = p * a - q * c;
          const C = p * b - q * d;
          const ans = X === 0 ? signed(C) : lin(X, C);
          return mk(
            `Simplify ${p}(${lin(a, b)}) − ${q}(${lin(c, d)}).`,
            ans,
            [
              lin(p * a + q * c, C),
              lin(X, p * b + q * d) === ans ? lin(X, C + 2) : lin(X, p * b + q * d),
              lin(X || 1, b - d),
            ],
            [
              `Expand: ${lin(p * a, p * b)}${term(-q * c, "x")}${term(-q * d)} (the minus changes BOTH signs in the second bracket).`,
              `Collect: ${ans}.`,
            ],
            (k) => lin(X || 1, C + k),
            "A minus in front of a bracket changes the sign of every term inside.",
          );
        },
      ],
    },
    {
      title: "Word problems on simplification",
      makers: [
        (rng) => {
          const [a, b] = [rng.int(2, 6), rng.int(1, 9)];
          return mk(
            `A rectangle is (${a}x + ${b}) cm long and x cm wide. Find its perimeter in its simplest form.`,
            `(${2 * a + 2}x + ${2 * b}) cm`,
            [`(${a + 1}x + ${b}) cm`, `(${2 * a}x + ${2 * b}) cm`, `(${a}x² + ${b}x) cm`],
            [
              `Perimeter = 2(length + width) = 2(${a}x + ${b} + x).`,
              `= 2(${a + 1}x + ${b}) = (${2 * a + 2}x + ${2 * b}) cm.`,
            ],
            (k) => `(${2 * a + 2 + k}x + ${2 * b}) cm`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 13 ----------
const C13: SyllabusChapter = {
  n: 13,
  title: "Simple equations",
  term: 2,
  world: "football",
  sections: [
    {
      title: "Meaning of an equation",
      makers: [
        (rng) => {
          const a = rng.int(2, 9);
          const x = rng.int(2, 12);
          const b = rng.int(1, 20);
          const c = a * x + b;
          if (rng.next() < 0.5) {
            const wrong = [
              `${a}x + ${b}`,
              `${a}x + ${b} > ${c - 1}`,
              `${a}(x + ${b})`,
            ];
            return mk(
              "Which of these is an equation?",
              `${a}x + ${b} = ${c}`,
              wrong,
              [
                "An equation is a statement that two expressions are equal: it must have an equals sign (=).",
                `${a}x + ${b} = ${c} has an equals sign, so it is an equation. ${a}x + ${b} on its own is an expression, and > makes an inequality.`,
              ],
              (k) => `${a + k}x − ${b}`,
            );
          }
          const tries = [x, x + 1, x - 1, x + 2].filter((v) => v > 0);
          return mk(
            `Which value of x makes the equation ${a}x + ${b} = ${c} true?`,
            `x = ${x}`,
            tries.slice(1).map((v) => `x = ${v}`),
            [
              "A solution of an equation is the value that makes both sides equal.",
              `Try x = ${x}: ${a} × ${x} + ${b} = ${a * x} + ${b} = ${c}. Both sides are ${c}, so x = ${x} is the solution.`,
            ],
            (k) => `x = ${x + k + 2}`,
            "Check a solution by putting it back into the equation.",
          );
        },
      ],
    },
    {
      title: "Translating word problems into equations",
      makers: [
        (rng) => {
          const [k, s] = [rng.int(2, 9), rng.int(10, 60)];
          return mk(
            `"When ${k} is added to a number x, the result is ${s}." Which equation is this?`,
            `x + ${k} = ${s}`,
            [`${k}x = ${s}`, `x − ${k} = ${s}`, `x = ${s} + ${k}`],
            [`"Added to a number" means x + ${k}; "the result is" means =.`],
            () => `${k} − x = ${s}`,
          );
        },
      ],
    },
    {
      title: "Solving simple equations by balancing",
      makers: [
        (rng) => {
          const x = rng.int(-6, 15);
          const a = rng.int(2, 9);
          const b = rng.int(-15, 20);
          const c = a * x + b;
          return mk(
            `Solve ${lin(a, b)} = ${signed(c)}.`,
            `x = ${signed(x)}`,
            [`x = ${signed(c - b)}`, `x = ${num((c + b) / a, 2)}`.replace("-", "−"), `x = ${signed(x + 1)}`],
            [
              `${b >= 0 ? "Subtract" : "Add"} ${Math.abs(b)} on both sides: ${a}x = ${signed(c - b)}.`,
              `Divide both sides by ${a}: x = ${signed(x)}.`,
            ],
            (k) => `x = ${signed(x + k + 1)}`,
            "Whatever you do to one side, do the same to the other.",
          );
        },
      ],
    },
    {
      title: "Solving equations by collecting like terms",
      makers: [
        (rng) => {
          const x = rng.int(-5, 12);
          const a = rng.int(3, 9);
          const c = rng.int(1, a - 1);
          const b = rng.int(-10, 10);
          const d = a * x + b - c * x;
          return mk(
            `Solve ${lin(a, b)} = ${lin(c, d)}.`,
            `x = ${signed(x)}`,
            [`x = ${num((d - b) / (a + c), 2)}`.replace("-", "−"), `x = ${signed(-x)}`, `x = ${signed(x + 2)}`],
            [
              `Collect x-terms on the left and numbers on the right: ${lead(a - c, "x")} = ${signed(d - b)}.`,
              `x = ${signed(x)}.`,
            ],
            (k) => `x = ${signed(x + k + 3)}`,
          );
        },
      ],
    },
    {
      title: "Word problems involving simple equations",
      makers: [
        (rng) => {
          const x = rng.int(5, 40);
          const k = rng.int(2, 5);
          const s = rng.int(5, 30);
          return mk(
            `I think of a number, multiply it by ${k} and add ${s}. The answer is ${k * x + s}. What is the number?`,
            String(x),
            [String(k * x + s - s / k), String((k * x + s) / k), String(x + s)].map((v) => num(Number(v), 2)),
            [`${k}x + ${s} = ${k * x + s}.`, `${k}x = ${k * x}, so x = ${x}.`],
            (j) => String(x + j),
          );
        },
      ],
    },
  ],
};

// ---------- Chapters 14–16 ----------
const SHAPES = [
  { q: "How many lines of symmetry does a square have?", a: "4", w: ["2", "1", "0"] },
  { q: "How many lines of symmetry does a rectangle (not a square) have?", a: "2", w: ["4", "1", "0"] },
  { q: "How many lines of symmetry does an equilateral triangle have?", a: "3", w: ["1", "0", "6"] },
  { q: "How many lines of symmetry does an isosceles triangle have?", a: "1", w: ["2", "3", "0"] },
  {
    q: "Which shape has only one pair of parallel sides?",
    a: "Trapezium",
    w: ["Parallelogram", "Rectangle", "Square"],
  },
  { q: "Which triangle has all three sides equal?", a: "Equilateral", w: ["Isosceles", "Scalene", "Right-angled"] },
  { q: "A polygon with 6 sides is called a:", a: "Hexagon", w: ["Pentagon", "Heptagon", "Octagon"] },
  { q: "A polygon with 8 sides is called an:", a: "Octagon", w: ["Hexagon", "Nonagon", "Decagon"] },
  {
    q: "In a parallelogram, the opposite sides are:",
    a: "equal and parallel",
    w: ["perpendicular", "unequal", "always 90° apart"],
  },
  {
    q: "The diagonals of a rectangle are:",
    a: "equal and bisect each other",
    w: ["perpendicular but unequal", "always unequal", "parallel"],
  },
];

const C14: SyllabusChapter = {
  n: 14,
  title: "Plane shapes",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Lines and angles: parallel and perpendicular lines",
      makers: [
        facts([
          {
            q: "Two lines that meet at a right angle (90°) are called:",
            a: "perpendicular lines",
            w: ["parallel lines", "intersecting curves", "skew lines"],
            why: "Perpendicular lines meet at 90°. Parallel lines never meet.",
          },
          {
            q: "Two straight lines on a page that never meet, however far they are drawn, are:",
            a: "parallel lines",
            w: ["perpendicular lines", "diagonals", "radii"],
            why: "Parallel lines stay the same distance apart and never meet.",
          },
          {
            q: "The rails of a railway line are an example of:",
            a: "parallel lines",
            w: ["perpendicular lines", "a circle", "a right angle"],
            why: "The two rails are always the same distance apart, so they are parallel.",
          },
          {
            q: "The corner where a wall meets the floor shows:",
            a: "a right angle (perpendicular lines)",
            w: ["parallel lines", "an obtuse angle", "a reflex angle"],
            why: "The wall stands at 90° to the floor.",
          },
          {
            q: "In a rectangle ABCD, side AB is parallel to:",
            a: "DC",
            w: ["BC", "AD", "AC"],
            why: "Opposite sides of a rectangle are parallel: AB ∥ DC and AD ∥ BC.",
          },
        ]),
      ],
    },
    {
      title: "Identifying plane shapes",
      makers: [
        (rng) => {
          const S = [
            ["triangle", 3],
            ["quadrilateral", 4],
            ["pentagon", 5],
            ["hexagon", 6],
            ["heptagon", 7],
            ["octagon", 8],
            ["nonagon", 9],
            ["decagon", 10],
          ] as const;
          const i = rng.int(0, S.length - 1);
          const [name, n] = S[i];
          return rng.next() < 0.5
            ? mk(
                `How many sides has ${/^[aeiou]/.test(name) ? "an" : "a"} ${name}?`,
                String(n),
                [String(n + 1), String(n - 1), String(n + 2)],
                [`${/^[aeiou]/.test(name) ? "An" : "A"} ${name} has ${n} sides (and ${n} angles).`],
                (k) => String(n + k + 3),
              )
            : mk(
                `A plane shape with ${n} straight sides is called a:`,
                name,
                S.filter((_, j) => j !== i)
                  .slice(Math.max(0, i - 2), Math.max(0, i - 2) + 3)
                  .map((x) => x[0]),
                [`${n} sides: ${name}.`],
                (k) => S[(i + k + 4) % S.length][0],
              );
        },
      ],
    },
    {
      title: "Properties of the rectangle, square, triangles, parallelogram, trapezium and circle",
      makers: [
        facts([
          {
            q: "Which quadrilateral has all sides equal and all angles 90°?",
            a: "Square",
            w: ["Rectangle", "Rhombus", "Trapezium"],
          },
          {
            q: "Which quadrilateral has opposite sides equal and all angles 90°, but not all sides equal?",
            a: "Rectangle",
            w: ["Square", "Kite", "Trapezium"],
          },
          {
            q: "Which triangle has exactly two equal sides and two equal base angles?",
            a: "Isosceles",
            w: ["Equilateral", "Scalene", "Right-angled"],
          },
          { q: "Each angle of an equilateral triangle is:", a: "60°", w: ["90°", "45°", "30°"] },
          {
            q: "The diagonals of a square:",
            a: "are equal and cut at right angles",
            w: ["are unequal", "never meet", "are parallel"],
          },
          {
            q: "A line from the centre of a circle to the circle itself is a:",
            a: "radius",
            w: ["diameter", "chord", "tangent"],
          },
          {
            q: "A chord that passes through the centre of a circle is a:",
            a: "diameter",
            w: ["radius", "arc", "sector"],
          },
          { q: "The diameter of a circle is how many times its radius?", a: "2", w: ["3", "½", "π"] },
          {
            q: "Which quadrilateral has both pairs of opposite sides parallel but no right angles?",
            a: "Parallelogram",
            w: ["Rectangle", "Square", "Trapezium"],
          },
        ]),
        (rng) => {
          const s = rng.pick(SHAPES);
          return { prompt: s.q, options: [s.a, s.w[0], s.w[1], s.w[2]], steps: [`Answer: ${s.a}.`] };
        },
      ],
    },
    {
      title: "Polygons: regular and irregular",
      makers: [
        (rng) => {
          const n = rng.int(5, 12);
          const side = rng.int(3, 15);
          return mk(
            `A regular polygon has ${n} sides, each ${side} cm long. Find its perimeter.`,
            `${n * side} cm`,
            [`${side} cm`, `${(n - 1) * side} cm`, `${n + side} cm`],
            [
              "A regular polygon has all sides equal and all angles equal.",
              `Perimeter = ${n} × ${side} = ${n * side} cm.`,
            ],
            (k) => `${n * side + k + 1} cm`,
          );
        },
        facts([
          {
            q: "A polygon with all sides equal and all angles equal is called:",
            a: "a regular polygon",
            w: ["an irregular polygon", "a circle", "a trapezium"],
          },
          {
            q: "Which of these is a regular polygon?",
            a: "an equilateral triangle",
            w: ["a rectangle that is not a square", "a scalene triangle", "a trapezium"],
            why: "An equilateral triangle has equal sides and equal angles (60° each).",
          },
          {
            q: "A polygon is a plane shape bounded by:",
            a: "three or more straight sides",
            w: ["one curved line", "two straight sides", "curved and straight sides only"],
          },
        ]),
      ],
    },
  ],
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Perimeters of plane shapes",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Units of length",
      makers: [
        (rng) => {
          const v = rng.int(2, 9999) / 10;
          const c = rng.pick([
            { from: "m", to: "cm", f: 100 },
            { from: "km", to: "m", f: 1000 },
            { from: "cm", to: "mm", f: 10 },
            { from: "cm", to: "m", f: 0.01 },
            { from: "m", to: "km", f: 0.001 },
          ]);
          return mk(
            `Convert ${num(v)} ${c.from} to ${c.to}.`,
            `${num(v * c.f, 6)} ${c.to}`,
            [`${num(v / c.f, 6)} ${c.to}`, `${num(v * c.f * 10, 6)} ${c.to}`, `${num((v * c.f) / 10, 6)} ${c.to}`],
            ["10 mm = 1 cm, 100 cm = 1 m, 1000 m = 1 km.", `${num(v)} ${c.from} = ${num(v * c.f, 6)} ${c.to}.`],
            (k) => `${num(v * c.f + k, 6)} ${c.to}`,
          );
        },
      ],
    },
    {
      title: "Perimeters of regular and irregular shapes",
      makers: [
        (rng) => {
          const [l, w] = [rng.int(3, 40), rng.int(2, 30)];
          const sq = rng.next() < 0.3;
          return sq
            ? mk(
                `Find the perimeter of a square of side ${l} cm.`,
                `${4 * l} cm`,
                [`${l * l} cm`, `${2 * l} cm`, `${l + 4} cm`],
                ["Perimeter of a square = 4 × side.", `= ${4 * l} cm.`],
                (k) => `${4 * l + k} cm`,
              )
            : mk(
                `Find the perimeter of a rectangle ${l} cm by ${w} cm.`,
                `${2 * (l + w)} cm`,
                [`${l * w} cm`, `${l + w} cm`, `${2 * l + w} cm`],
                ["Perimeter = 2(length + width).", `= 2(${l} + ${w}) = ${2 * (l + w)} cm.`],
                (k) => `${2 * (l + w) + k} cm`,
              );
        },
        (rng) => {
          const sides = Array.from({ length: rng.int(5, 7) }, () => rng.int(2, 15));
          const s = sides.reduce((a, b) => a + b, 0);
          return mk(
            `An irregular field has sides ${sides.join(" m, ")} m. Find its perimeter.`,
            `${s} m`,
            [`${s - sides[0]} m`, `${s + sides[0]} m`, `${sides.length * Math.max(...sides)} m`],
            ["Perimeter = the sum of all the sides.", `= ${s} m.`],
            (k) => `${s + k} m`,
          );
        },
      ],
    },
    {
      title: "Circumference of a circle",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 6);
          const useD = rng.next() < 0.5;
          const C = 2 * (22 / 7) * r;
          return mk(
            `Find the circumference of a circle of ${useD ? `diameter ${2 * r}` : `radius ${r}`} cm. (Take π = 22/7)`,
            `${num(C)} cm`,
            [`${num(C / 2)} cm`, `${num((22 / 7) * r * r)} cm`, `${num(C * 2)} cm`],
            [`C = ${useD ? "πd" : "2πr"} = ${num(C)} cm.`],
            (k) => `${num(C + 22 * k)} cm`,
          );
        },
      ],
    },
    {
      title: "Word problems involving perimeters",
      makers: [
        (rng) => {
          const [l, w] = [rng.int(10, 60), rng.int(8, 40)];
          const rate = rng.pick([150, 200, 250, 500]);
          const P = 2 * (l + w);
          return mk(
            `A farm ${l} m long and ${w} m wide is to be fenced at ₦${rate} per metre. Find the total cost.`,
            `₦${commas(P * rate)}`,
            [`₦${commas(l * w * rate)}`, `₦${commas((l + w) * rate)}`, `₦${commas(P)}`],
            [`Perimeter = 2(${l} + ${w}) = ${P} m.`, `Cost = ${P} × ₦${rate} = ₦${commas(P * rate)}.`],
            (k) => `₦${commas(P * rate + rate * k)}`,
          );
        },
      ],
    },
  ],
};

const C16: SyllabusChapter = {
  n: 16,
  title: "Areas of plane shapes",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Areas of rectangles, squares, parallelograms, triangles and trapeziums",
      makers: pick(SS1_PLANE_MENSURATION, "Perimeter and area of plane shapes"),
    },
    {
      title: "Area of a circle",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 4);
          const A = (22 / 7) * r * r;
          return mk(
            `Find the area of a circle of radius ${r} cm. (Take π = 22/7)`,
            `${num(A)} cm²`,
            [`${num(2 * (22 / 7) * r)} cm²`, `${num(A * 2)} cm²`, `${num((22 / 7) * r)} cm²`],
            [`A = πr² = 22/7 × ${r} × ${r} = ${num(A)} cm².`],
            (k) => `${num(A + 22 * k)} cm²`,
          );
        },
      ],
    },
    {
      title: "Areas of composite shapes and real-life problems",
      makers: [
        (rng) => {
          const [L, W, l, w] = [rng.int(10, 20), rng.int(8, 15), rng.int(2, 6), rng.int(2, 6)];
          const A = L * W - l * w;
          return mk(
            `An L-shaped floor is a ${L} m by ${W} m rectangle with a ${l} m by ${w} m corner cut out. Find its area.`,
            `${A} m²`,
            [`${L * W} m²`, `${L * W + l * w} m²`, `${2 * (L + W)} m²`],
            [`Big rectangle: ${L * W} m². Cut-out: ${l * w} m².`, `Area = ${L * W} − ${l * w} = ${A} m².`],
            (k) => `${A + k} m²`,
          );
        },
        (rng) => {
          const [L, W, t] = [rng.int(3, 8), rng.int(3, 6), rng.pick([20, 25, 50])];
          const tiles = (L * 100 * W * 100) / (t * t);
          return mk(
            `How many square tiles of side ${t} cm are needed to cover a floor ${L} m by ${W} m?`,
            commas(tiles),
            [commas(tiles / 100), commas((L * W) / t), commas(tiles * 2)],
            [
              `Floor = ${L * 100} cm × ${W * 100} cm = ${commas(L * W * 10000)} cm².`,
              `One tile = ${t * t} cm². Number = ${commas(L * W * 10000)} ÷ ${t * t} = ${commas(tiles)}.`,
            ],
            (k) => commas(tiles + k),
            "Change both areas to the same unit first.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapters 17–20 ----------
const SOLIDS = [
  { s: "a cube", f: 6, e: 12, v: 8 },
  { s: "a cuboid", f: 6, e: 12, v: 8 },
  { s: "a triangular prism", f: 5, e: 9, v: 6 },
  { s: "a square-based pyramid", f: 5, e: 8, v: 5 },
  { s: "a tetrahedron (triangular pyramid)", f: 4, e: 6, v: 4 },
];

const C17: SyllabusChapter = {
  n: 17,
  title: "Three-dimensional shapes",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Properties of solids: faces, edges and vertices",
      makers: [
        (rng) => {
          const s = rng.pick(SOLIDS);
          const what = rng.pick(["faces", "edges", "vertices"] as const);
          const v = { faces: s.f, edges: s.e, vertices: s.v }[what];
          return mk(
            `How many ${what} has ${s.s}?`,
            String(v),
            [String(s.f === v ? s.e : s.f), String(s.v === v ? s.e : s.v), String(v + 2)],
            [
              `${s.s.charAt(0).toUpperCase()}${s.s.slice(1)} has ${s.f} faces, ${s.e} edges and ${s.v} vertices.`,
              "Check: faces + vertices − edges = 2 (Euler).",
            ],
            (k) => String(v + k + 3),
          );
        },
        (rng) => {
          const f = rng.pick([
            {
              q: "Which solid has one curved surface and one flat circular face?",
              a: "Cone",
              w: ["Cylinder", "Sphere", "Cube"],
            },
            {
              q: "Which solid has two flat circular faces and one curved surface?",
              a: "Cylinder",
              w: ["Cone", "Sphere", "Prism"],
            },
            {
              q: "Which solid has only one curved surface and no edges?",
              a: "Sphere",
              w: ["Cone", "Cylinder", "Cube"],
            },
            {
              q: "A cone with its top cut off parallel to the base is called a:",
              a: "Frustum",
              w: ["Pyramid", "Prism", "Cylinder"],
            },
          ]);
          return { prompt: f.q, options: [f.a, f.w[0], f.w[1], f.w[2]], steps: [`Answer: ${f.a}.`] };
        },
      ],
    },
    {
      title: "Nets of solids",
      makers: [
        facts([
          {
            q: "A net made of 6 equal squares folds up into a:",
            a: "cube",
            w: ["cuboid", "square-based pyramid", "triangular prism"],
          },
          {
            q: "A net made of 2 circles and 1 rectangle folds up into a:",
            a: "cylinder",
            w: ["cone", "sphere", "cuboid"],
          },
          {
            q: "A net made of 1 square and 4 equal triangles folds up into a:",
            a: "square-based pyramid",
            w: ["cube", "tetrahedron", "triangular prism"],
          },
          {
            q: "A net made of 2 triangles and 3 rectangles folds up into a:",
            a: "triangular prism",
            w: ["square-based pyramid", "tetrahedron", "cuboid"],
          },
          {
            q: "A net made of 4 equal equilateral triangles folds up into a:",
            a: "tetrahedron (triangular pyramid)",
            w: ["triangular prism", "square-based pyramid", "cone"],
          },
          {
            q: "A net made of 1 circle and 1 sector of a larger circle folds up into a:",
            a: "cone",
            w: ["cylinder", "sphere", "pyramid"],
          },
          {
            q: "A net made of 6 rectangles (3 different pairs) folds up into a:",
            a: "cuboid",
            w: ["cube", "triangular prism", "cylinder"],
          },
        ]),
        (rng) => {
          const [l, b] = [rng.int(5, 20), rng.int(3, 12)];
          const h = rng.int(2, 9);
          const area = 2 * (l * b + l * h + b * h);
          return mk(
            `The net of a closed cuboid box ${l} cm by ${b} cm by ${h} cm is cut from card. What area of card is the net (with no flaps)?`,
            `${area} cm²`,
            [`${l * b * h} cm²`, `${l * b + l * h + b * h} cm²`, `${area - 2 * l * b} cm²`],
            [
              "The net has 6 rectangles: 2 of each pair of faces.",
              `Area = 2(${l} × ${b} + ${l} × ${h} + ${b} × ${h}) = ${area} cm².`,
            ],
            (k) => `${area + 2 * (k + 1)} cm²`,
          );
        },
      ],
    },
  ],
};

const C18: SyllabusChapter = {
  n: 18,
  title: "Volume",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Units of volume",
      makers: [
        (rng) => {
          const kind = rng.int(0, 2);
          if (kind === 0) {
            const m = rng.int(2, 9);
            return mk(
              `How many cm³ are there in ${m} m³?`,
              `${commas(m * 1000000)} cm³`,
              [`${commas(m * 100)} cm³`, `${commas(m * 1000)} cm³`, `${commas(m * 10000)} cm³`],
              ["1 m = 100 cm, so 1 m³ = 100 × 100 × 100 = 1,000,000 cm³.", `${m} m³ = ${commas(m * 1000000)} cm³.`],
              (j) => `${commas(m * 1000000 + j * 1000)} cm³`,
            );
          }
          if (kind === 1) {
            const c = rng.int(2, 9);
            return mk(
              `How many mm³ are there in ${c} cm³?`,
              `${commas(c * 1000)} mm³`,
              [`${c * 10} mm³`, `${c * 100} mm³`, `${commas(c * 10000)} mm³`],
              ["1 cm = 10 mm, so 1 cm³ = 10 × 10 × 10 = 1,000 mm³.", `${c} cm³ = ${commas(c * 1000)} mm³.`],
              (j) => `${commas(c * 1000 + j * 10)} mm³`,
            );
          }
          const L = rng.int(2, 20) / 2;
          return mk(
            `How many cm³ of water fill a ${num(L)} litre bottle?`,
            `${commas(L * 1000)} cm³`,
            [`${num(L * 100)} cm³`, `${commas(L * 10000)} cm³`, `${num(L * 10)} cm³`],
            ["1 litre = 1,000 cm³ (and 1 m³ = 1,000 litres).", `${num(L)} × 1,000 = ${commas(L * 1000)} cm³.`],
            (j) => `${commas(L * 1000 + j * 50)} cm³`,
          );
        },
      ],
    },
    {
      title: "Volume of cubes and cuboids",
      makers: [
        (rng) => {
          const [l, b, h] = [rng.int(2, 20), rng.int(2, 15), rng.int(2, 12)];
          return mk(
            `Find the volume of a cuboid ${l} cm by ${b} cm by ${h} cm.`,
            `${l * b * h} cm³`,
            [`${2 * (l * b + b * h + l * h)} cm³`, `${l + b + h} cm³`, `${l * b} cm³`],
            ["Volume = length × breadth × height.", `= ${l} × ${b} × ${h} = ${l * b * h} cm³.`],
            (k) => `${l * b * h + k} cm³`,
          );
        },
      ],
    },
    {
      title: "Capacity",
      makers: [
        (rng) => {
          const [l, b, h] = [rng.int(2, 10) * 10, rng.int(2, 8) * 10, rng.int(2, 10) * 10];
          const L = (l * b * h) / 1000;
          return mk(
            `How many litres of water will fill a tank ${l} cm by ${b} cm by ${h} cm? (1 litre = 1000 cm³)`,
            `${num(L)} litres`,
            [`${commas(l * b * h)} litres`, `${num(L / 10)} litres`, `${num(L * 10)} litres`],
            [`Volume = ${commas(l * b * h)} cm³.`, `÷ 1000 = ${num(L)} litres.`],
            (k) => `${num(L + k)} litres`,
          );
        },
      ],
    },
    { title: "Volume of a right-angled triangular prism", makers: [SS1_SOLIDS.sections[2].makers[1]] },
  ],
};

const C19: SyllabusChapter = {
  n: 19,
  title: "Construction",
  term: 3,
  world: "tailor",
  sections: [
    { title: "Mathematical instruments", makers: pick(SS1_CONSTRUCTIONS, 0) },
    { title: "Construction of parallel and perpendicular lines", makers: pick(SS1_CONSTRUCTIONS, 1, 2) },
    { title: "Bisecting a line segment", makers: pick(SS1_CONSTRUCTIONS, 3) },
    {
      title: "Perpendicular from a point to a line",
      makers: [
        (rng) => {
          const steps = [
            "With centre P, draw an arc that cuts the line AB at two points, X and Y.",
            "With centres X and Y and the same radius, draw two arcs that cross on the other side of AB at Q.",
            "Join P to Q. PQ meets AB at N, and PN is perpendicular to AB.",
          ];
          const k = rng.int(0, 2);
          const wrongs = [
            "Measure 90° from P with a protractor and draw the line.",
            "Draw an arc from A only, then join it to P.",
            "Bisect the line AB and join its mid-point to P.",
            "Join P to A and to B, then bisect angle APB.",
          ];
          const q = [
            "P is a point above the line AB. What is the FIRST step in constructing the perpendicular from P to AB?",
            "After drawing an arc from P to cut AB at X and Y, what is the NEXT step in constructing the perpendicular from P to AB?",
            "In constructing the perpendicular from P to AB, arcs from X and Y meet at Q. What is the LAST step?",
          ][k];
          return {
            prompt: q,
            options: [steps[k], ...steps.filter((_, i) => i !== k).slice(0, 1), ...wrongs.slice(k, k + 2)] as [
              string,
              string,
              string,
              string,
            ],
            steps: steps.map((t, i) => `Step ${i + 1}: ${t}`),
            tip: "Only a ruler and a pair of compasses are used. Keep the same radius for the arcs from X and Y.",
          };
        },
        ...pick(SS1_CONSTRUCTIONS, 2),
      ],
    },
    {
      title: "Construction of angles 90° and 60°",
      makers: [
        (rng) => {
          const a = rng.pick([60, 90, 30, 45, 135]);
          const how: Record<number, string> = {
            135: "Construct 90° on the line, then bisect the 90° on the other side of the perpendicular (90° + 45°).",
            60: "Draw an arc from the vertex, then an arc of the same radius from where it cuts the line (equilateral triangle).",
            90: "Construct a perpendicular at the point on the line.",
            30: "Construct 60°, then bisect it.",
            45: "Construct 90°, then bisect it.",
          };
          const others = rng.shuffle(
            Object.entries(how)
              .filter(([k]) => Number(k) !== a)
              .map(([, v]) => v),
          );
          return {
            prompt: `How do you construct an angle of ${a}° with a ruler and compasses?`,
            options: [how[a], others[0], others[1], others[2]],
            steps: [how[a]],
            ...(a === 135 ? { board: BOARD_135 } : {}),
          };
        },
      ],
    },
  ],
};

const C20: SyllabusChapter = {
  n: 20,
  title: "Angles",
  term: 3,
  world: "tailor",
  sections: [
    {
      title: "Meaning of an angle",
      makers: [
        (rng) => {
          const turns: [string, number][] = [
            ["a full turn", 360],
            ["a half turn", 180],
            ["a quarter turn", 90],
            ["three-quarters of a turn", 270],
            ["one-third of a turn", 120],
            ["one-sixth of a turn", 60],
            ["one-eighth of a turn", 45],
          ];
          if (rng.next() < 0.5) {
            const [name, deg] = rng.pick(turns);
            return mk(
              `An angle measures the amount of turning. How many degrees are in ${name}?`,
              `${deg}°`,
              [deg / 2, 360 - deg, deg + 90, deg * 2].filter((v) => v > 0 && v !== deg).map((v) => `${v}°`),
              ["One full turn is 360°.", `${name[0].toUpperCase()}${name.slice(1)} = ${deg}°.`],
              (k) => `${deg + 10 * k}°`,
            );
          }
          const dirs = ["north", "east", "south", "west"];
          const from = rng.int(0, 3);
          const steps = rng.int(1, 3);
          const cw = rng.next() < 0.5;
          const to = (from + (cw ? steps : 4 - steps)) % 4;
          return mk(
            `A girl faces ${dirs[from]} and turns ${cw ? "clockwise" : "anticlockwise"} until she faces ${dirs[to]}. Through what angle does she turn?`,
            `${steps * 90}°`,
            [`${(4 - steps) * 90 || 360}°`, `${steps * 45}°`, `${steps * 90 + 45}°`].filter((v) => v !== `${steps * 90}°`),
            [
              "Each quarter turn between neighbouring compass points is 90°.",
              `${dirs[from][0].toUpperCase()}${dirs[from].slice(1)} to ${dirs[to]} ${cw ? "clockwise" : "anticlockwise"} is ${steps} quarter turn${steps > 1 ? "s" : ""} = ${steps} × 90° = ${steps * 90}°.`,
            ],
            (k) => `${steps * 90 + 10 * k}°`,
          );
        },
      ],
    },
    {
      title: "Units of angle and measuring with a protractor",
      makers: [
        (rng) => {
          const t = rng.pick([
            ["a quarter turn", 90],
            ["half a turn", 180],
            ["three-quarters of a turn", 270],
            ["a complete turn", 360],
            ["one-third of a turn", 120],
            ["one-sixth of a turn", 60],
          ] as const);
          return mk(
            `How many degrees are there in ${t[0]}?`,
            `${t[1]}°`,
            [`${t[1] / 2}°`, `${t[1] === 360 ? 180 : 360}°`, `${t[1] + 30}°`],
            ["A complete turn is 360°.", `So ${t[0]} is ${t[1]}°.`],
            (k) => `${t[1] + 10 * (k + 1)}°`,
          );
        },
        (rng) => {
          const a = rng.pick([rng.int(15, 75), rng.int(105, 165)]);
          const acute = a < 90;
          return mk(
            `A protractor's inner scale reads ${a}° and its outer scale reads ${180 - a}° on the same line. The angle being measured is clearly ${acute ? "acute" : "obtuse"}. What is its size?`,
            `${a}°`,
            [`${180 - a}°`, `${360 - a}°`, `${a + 10}°`],
            [
              "The two scales of a protractor always add up to 180°.",
              `An ${acute ? "acute angle is less" : "obtuse angle is more"} than 90°, so choose ${a}°.`,
            ],
            (k) => `${a + 20 + k}°`,
            "Before reading, decide by eye whether the angle is acute or obtuse.",
          );
        },
      ],
    },
    {
      title: "Classification of angles",
      makers: [
        (rng) => {
          const a = rng.pick([rng.int(5, 89), 90, rng.int(91, 179), 180, rng.int(181, 359)]);
          const t =
            a < 90 ? "Acute" : a === 90 ? "Right angle" : a < 180 ? "Obtuse" : a === 180 ? "Straight angle" : "Reflex";
          const all = ["Acute", "Right angle", "Obtuse", "Straight angle", "Reflex"].filter((x) => x !== t);
          return {
            prompt: `What type of angle is ${a}°?`,
            options: [t, all[0], all[1], all[2]],
            steps: [
              "Acute < 90°, right = 90°, obtuse between 90° and 180°, straight = 180°, reflex between 180° and 360°.",
              `${a}° is ${t.toLowerCase()}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Angles on a clock face",
      makers: [
        (rng) => {
          const h = rng.int(1, 12);
          const half = rng.next() < 0.4;
          const m = half ? 30 : 0;
          let ang = Math.abs(30 * (h % 12) + 0.5 * m - 6 * m);
          if (ang > 180) ang = 360 - ang;
          return mk(
            `What is the smaller angle between the hands of a clock at ${h}:${m === 0 ? "00" : "30"}?`,
            `${num(ang)}°`,
            [`${num(360 - ang)}°`, `${num(30 * h)}°`, `${num(Math.abs(ang - 15) || 15)}°`],
            ["Each hour mark is 30° apart; the hour hand moves 0.5° per minute.", `Angle = ${num(ang)}°.`],
            (k) => `${num(ang + 15 * k)}°`,
          );
        },
      ],
    },
    { title: "Angles at intersecting lines", makers: pick(SS1_TRIANGLES_POLYGONS, 0) },
    { title: "Angles and parallel lines", makers: pick(SS1_CONSTRUCTIONS, 1) },
    { title: "Angles in a triangle", makers: pick(SS1_TRIANGLES_POLYGONS, 1) },
  ],
};

// ---------- Chapters 21–23 ----------
const C21: SyllabusChapter = {
  n: 21,
  title: "Need for statistics",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Meaning and purpose of statistics; reasons for collecting data",
      makers: [
        (rng) => {
          const f = rng.pick([
            {
              q: "A government counts the number of children born each year to know how many schools to build. This data is collected for:",
              a: "planning",
              w: ["decoration", "entertainment", "punishment"],
            },
            {
              q: "A farmer records rainfall each year to decide when to plant. This is using data for:",
              a: "decision making",
              w: ["counting money", "decoration", "games"],
            },
            {
              q: "Weather records are used to say whether it will rain next week. This is using data for:",
              a: "prediction",
              w: ["planning a party only", "punishment", "decoration"],
            },
            {
              q: "Statistics is the study of:",
              a: "collecting, presenting and interpreting data",
              w: ["shapes and angles only", "solving equations", "drawing maps"],
            },
          ]);
          return {
            prompt: f.q,
            options: [f.a, f.w[0], f.w[1], f.w[2]],
            steps: [`Answer: ${f.a}.`, "We collect data to plan, to make decisions and to predict."],
          };
        },
      ],
    },
  ],
};

const C22: SyllabusChapter = {
  n: 22,
  title: "Data collection and presentation",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Rank order list",
      makers: [
        (rng) => {
          const names = rng.shuffle(["Ada", "Bayo", "Chidi", "Dupe", "Emeka", "Funke"]);
          const scores = Array.from(new Set(Array.from({ length: 8 }, () => rng.int(30, 99)))).slice(0, 6);
          if (scores.length < 6) return C22.sections[0].makers[0](rng);
          const sorted = names.map((n, i) => ({ n, s: scores[i] })).sort((a, b) => b.s - a.s);
          const pos = rng.int(2, 4);
          return mk(
            `Scores: ${names.map((n, i) => `${n} ${scores[i]}`).join(", ")}. In a rank order list (highest first), who is in position ${pos}?`,
            sorted[pos - 1].n,
            [sorted[pos].n, sorted[pos - 2].n, sorted[5 - pos + 1]?.n ?? sorted[5].n],
            [
              `Highest first: ${sorted.map((x) => `${x.n} (${x.s})`).join(", ")}.`,
              `Position ${pos}: ${sorted[pos - 1].n}.`,
            ],
            (k) => sorted[(pos + k + 1) % 6].n,
          );
        },
      ],
    },
    { title: "Frequency distribution table", makers: pick(SS1_STATISTICS_1, 1) },
    {
      title: "Pictographs",
      makers: [
        (rng) => {
          const k = rng.pick([2, 4, 5, 10, 20]);
          const full = rng.int(2, 9);
          const half = rng.next() < 0.5;
          const v = full * k + (half ? k / 2 : 0);
          return mk(
            `In a pictograph, one picture of a car stands for ${k} cars. How many cars do ${full}${half ? " and a half" : ""} pictures stand for?`,
            num(v),
            [String(full), num(full * k), num(v + k)],
            [`${full}${half ? ".5" : ""} × ${k} = ${num(v)}.`],
            (j) => num(v + j),
            "Always read the KEY of a pictograph first.",
          );
        },
      ],
    },
    { title: "Bar charts and line graphs", makers: pick(SS1_STATISTICS_1, 2) },
  ],
};

const C23: SyllabusChapter = {
  n: 23,
  title: "Averages",
  term: 3,
  world: "clinic",
  sections: [
    { title: "Arithmetic mean", makers: pick(SS2_DISCRETE_STATS, 0) },
    { title: "Median and mode", makers: pick(SS2_DISCRETE_STATS, 1, 2) },
  ],
};

export const JSS1_SYLLABUS: Syllabus = {
  level: "jss1",
  track: "core",
  source: "New Concept Mathematics JSS 1 (Learn Africa)",
  chapters: withExtras([C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21, C22, C23], {
    ...JSS1_EXTRA_NUMBER,
    ...JSS1_EXTRA_SHAPES,
  }),
};

export {
  C1 as JSS1_WHOLE,
  C2 as JSS1_FACTORS,
  C3 as JSS1_BASES,
  C4 as JSS1_FRACTIONS,
  C5 as JSS1_PERCENT,
  C7 as JSS1_INTEGERS,
  C10 as JSS1_BINARY_OPS,
  C12 as JSS1_SIMPLIFY,
  C13 as JSS1_EQUATIONS,
  C15 as JSS1_PERIMETER,
  C16 as JSS1_AREA,
  C18 as JSS1_VOLUME,
  C20 as JSS1_ANGLES,
  C22 as JSS1_DATA,
  C23 as JSS1_AVERAGES,
};
