// src/lib/class-practice/syllabus/jss1-extra-number.ts
// More kinds of question for JSS 1 Chapters 1–10 (whole numbers, factors,
// number bases, fractions, decimals, operations, integers, estimation,
// binary arithmetic), so every section has at least three: direct, reverse,
// find-the-unknown, word problems and spot-the-mistake.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, frac, gcd, num, options, signed } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const bin = (n: number) => n.toString(2);
const PLACES = ["units", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions", "ten millions", "hundred millions"];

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
const roman = (n: number) => {
  let s = "";
  for (const [v, r] of ROMAN)
    while (n >= v) {
      s += r;
      n -= v;
    }
  return s;
};

const LANGS = [
  { lang: "Yoruba", w: ["okan", "eji", "eta", "erin", "arun", "efa", "eje", "ejo", "esan", "ewa"] },
  { lang: "Igbo", w: ["otu", "abuo", "ato", "ano", "ise", "isii", "asaa", "asato", "itoolu", "iri"] },
  { lang: "Hausa", w: ["daya", "biyu", "uku", "hudu", "biyar", "shida", "bakwai", "takwas", "tara", "goma"] },
];

// ---------- Chapter 1: Whole numbers ----------

const ch1: ExtraMakers = {
  "1|Early number systems: Egyptian and Roman numerals": [
    (rng) => {
      const a = rng.int(11, 60);
      const b = rng.int(5, 40);
      const s = a + b;
      return {
        prompt: `Work out ${roman(a)} + ${roman(b)}. Give the answer in Roman numerals.`,
        options: options(roman(s), [roman(s + 10), roman(Math.abs(a - b) || 1), `${roman(a)}${roman(b)}`], (k) => roman(s + k)),
        steps: [`${roman(a)} = ${a} and ${roman(b)} = ${b}.`, `${a} + ${b} = ${s} = ${roman(s)}.`],
        tip: "Change to ordinary numbers, work it out, then change back.",
      };
    },
  ],
  "1|Counting boards (the abacus) and Hindu-Arabic numerals": [
    (rng) => {
      const d = [rng.int(1, 9), 0, rng.int(1, 9), rng.int(0, 9)];
      const n = Number(d.join(""));
      return {
        prompt: `Which number is shown on an abacus with ${d[0]} beads on the thousands rod, no beads on the hundreds rod, ${d[2]} on the tens rod and ${d[3]} on the units rod?`,
        options: options(commas(n), [String(d[0] * 100 + d[2] * 10 + d[3]), commas(d[0] * 1000 + d[2] * 100 + d[3] * 10), String(d[0] + d[2] + d[3])], (k) => commas(n + k * 100)),
        steps: ["An empty rod means a 0 in that place.", `${d[0]} thousands, 0 hundreds, ${d[2]} tens, ${d[3]} units = ${commas(n)}.`],
        tip: "Zero holds an empty place: never skip it.",
      };
    },
  ],
  "1|Number names in Nigerian languages": [
    (rng) => {
      const L = rng.pick(LANGS);
      const i = rng.int(0, 9);
      const wrong = [2, 5, 7].map((k) => L.w[(i + k) % 10]);
      return {
        prompt: `How do you say ${i + 1} in ${L.lang}?`,
        options: [L.w[i], ...wrong] as [string, string, string, string],
        steps: [`${L.lang} counting from one: ${L.w.join(", ")}.`, `${i + 1} is "${L.w[i]}".`],
      };
    },
    (rng) => {
      const [A, B] = rng.shuffle(LANGS).slice(0, 2);
      const i = rng.int(0, 9);
      const wrong = [3, 6, 8].map((k) => B.w[(i + k) % 10]);
      return {
        prompt: `"${A.w[i]}" in ${A.lang} means the same number as which ${B.lang} word?`,
        options: [B.w[i], ...wrong] as [string, string, string, string],
        steps: [`"${A.w[i]}" is ${i + 1} in ${A.lang}.`, `${i + 1} in ${B.lang} is "${B.w[i]}".`],
      };
    },
  ],
  "1|Place value of digits": [
    (rng) => {
      const n = rng.int(100000, 9999999);
      const s = String(n);
      const pos = rng.int(0, s.length - 1);
      const d = Number(s[s.length - 1 - pos]);
      return {
        prompt: `In ${commas(n)}, which place is the digit in position ${s.length - pos} from the left?`,
        options: options(PLACES[pos], [PLACES[pos + 1] ?? PLACES[pos - 2], PLACES[Math.max(0, pos - 1)] === PLACES[pos] ? PLACES[pos + 2] : PLACES[Math.max(0, pos - 1)], PLACES[(pos + 3) % 9]], (k) => PLACES[(pos + 4 + k) % 9]),
        steps: [`Count places from the right: units, tens, hundreds, thousands, …`, `The digit ${d} is in the ${PLACES[pos]} place.`],
      };
    },
    (rng) => {
      const n = rng.int(1000000, 9999999);
      const s = String(n);
      const a = Number(s[1]);
      const b = Number(s[5]);
      const va = a * 100000;
      const vb = b * 10;
      return {
        prompt: `In ${commas(n)}, find the difference between the value of the digit in the hundred thousands place and the value of the digit in the tens place.`,
        options: options(commas(va - vb), [String(Math.abs(a - b)), commas(va + vb), commas(va)], (k) => commas(va - vb + k * 10)),
        steps: [`Hundred thousands digit ${a}: value ${commas(va)}.`, `Tens digit ${b}: value ${vb}.`, `Difference = ${commas(va - vb)}.`],
      };
    },
  ],
  "1|Counting, reading and writing large numbers (up to trillions)": [
    () => ({
      prompt: "How many zeros are in one billion written in figures?",
      options: ["9", "6", "12", "8"],
      steps: ["1 thousand = 1,000 (3 zeros); 1 million = 1,000,000 (6 zeros); 1 billion = 1,000,000,000 (9 zeros)."],
      tip: "Each new name (thousand, million, billion, trillion) adds three zeros.",
    }),
  ],
  "1|Applications of large numbers": [
    (rng) => {
      const pop = rng.int(15, 99) * 100000;
      const share = rng.pick([4, 5, 8, 10]);
      return {
        prompt: `A state with ${commas(pop)} people is split into ${share} equal zones for a census. How many people are in each zone?`,
        options: options(commas(pop / share), [commas(pop * share), commas(pop / (share * 10)), commas(pop - share)], (k) => commas(pop / share + k * 1000)),
        steps: [`${commas(pop)} ÷ ${share} = ${commas(pop / share)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 9) * 1000000 + rng.int(1, 9) * 100000;
      const b = rng.int(1, 9) * 1000000 + rng.int(0, 9) * 10000;
      const hi = Math.max(a, b);
      const lo = Math.min(a, b);
      return {
        prompt: `A company made ₦${commas(hi)} last year and ₦${commas(lo)} this year. By how much did its income fall?`,
        options: options(`₦${commas(hi - lo)}`, [`₦${commas(hi + lo)}`, `₦${commas(hi - lo + 100000)}`, `₦${commas(hi - lo - 10000)}`], (k) => `₦${commas(hi - lo + k * 1000)}`),
        steps: [`₦${commas(hi)} − ₦${commas(lo)} = ₦${commas(hi - lo)}.`],
      };
    },
  ],
};

// ---------- Chapter 2: Factors and multiples ----------

const ch2: ExtraMakers = {
  "2|Factors": [
    (rng) => {
      const n = rng.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48]);
      const fs = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
      const not = Array.from({ length: n }, (_, i) => i + 2).filter((d) => n % d !== 0 && d < n);
      const picks = rng.shuffle(not).slice(0, 3);
      return {
        prompt: `Which of these is a factor of ${n}?`,
        options: [String(rng.pick(fs.filter((f) => f > 1 && f < n))), ...picks.map(String)] as [string, string, string, string],
        steps: [`Factors of ${n}: ${fs.join(", ")}.`, "A factor divides the number exactly, with no remainder."],
      };
    },
    (rng) => {
      const n = rng.pick([16, 18, 24, 30, 36, 40]);
      const fs = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
      const s = fs.reduce((a, b) => a + b, 0);
      return {
        prompt: `Find the sum of all the factors of ${n}.`,
        options: options(String(s), [String(s - n), String(s - 1), String(fs.length)], (k) => String(s + k)),
        steps: [`Factors of ${n}: ${fs.join(", ")}.`, `Sum = ${s}.`],
        tip: "List factors in pairs: 1 × n, 2 × …, so you don't miss any.",
      };
    },
  ],
  "2|Prime numbers and prime factors": [
    (rng) => {
      const n = rng.pick([30, 42, 60, 66, 70, 78, 84, 90, 105]);
      const ps: number[] = [];
      let m = n;
      for (let p = 2; m > 1; p++)
        if (m % p === 0) {
          ps.push(p);
          while (m % p === 0) m /= p;
        }
      return {
        prompt: `What are the distinct prime factors of ${n}?`,
        options: options(ps.join(", "), [[1, ...ps].join(", "), [...ps, n].join(", "), ps.slice(0, -1).join(", ") || "1"], (k) => [...ps.slice(0, -1), ps[ps.length - 1] + 2 * k].join(", ")),
        steps: ["Divide by the smallest prime that goes, again and again.", `${n} = ${ps.join(" × ")}${ps.reduce((a, b) => a * b, 1) === n ? "" : " (with repeats)"}.`, `Distinct primes: ${ps.join(", ")}. (1 is not prime.)`],
      };
    },
  ],
  "2|Highest common factor (HCF)": [
    (rng) => {
      const g = rng.pick([4, 6, 8, 12, 15]);
      let a = rng.int(2, 7);
      let b = rng.int(2, 7);
      while (gcd(a, b) !== 1 || a === b) {
        a = rng.int(2, 7);
        b = rng.int(2, 7);
      }
      return {
        prompt: `${g * a} oranges and ${g * b} mangoes are shared equally among some children, with none left over. What is the greatest number of children?`,
        options: options(String(g), [String(g * a * b), String(g * 2 === g * a ? g * 3 : g * 2), String(a + b)], (k) => String(g + k)),
        steps: ["The number of children must divide both amounts: find the HCF.", `HCF of ${g * a} and ${g * b} = ${g}.`],
      };
    },
    (rng) => {
      const p = rng.pick([2, 3]);
      const q = p === 2 ? 3 : 5;
      const a = `${p}³ × ${q}`;
      const b = `${p}² × ${q}²`;
      return {
        prompt: `Find the HCF of ${a} and ${b}.`,
        options: options(`${p}² × ${q}`, [`${p}³ × ${q}²`, `${p} × ${q}`, `${p}² × ${q}²`], (k) => `${p}${k === 1 ? "" : "³"} × ${q}²`),
        steps: ["Take each prime that is in BOTH, with its SMALLER power.", `${p}: smaller power ${p}². ${q}: smaller power ${q}.`, `HCF = ${p}² × ${q} = ${p * p * q}.`],
      };
    },
  ],
  "2|Lowest common multiple (LCM)": [
    (rng) => {
      const a = rng.pick([4, 6, 8, 9, 10, 12]);
      let b = rng.pick([6, 8, 10, 14, 15, 16]);
      if (b === a) b += 2;
      const l = lcm(a, b);
      return {
        prompt: `What is the smallest number that both ${a} and ${b} divide into exactly?`,
        options: options(String(l), [String(a * b === l ? l * 2 : a * b), String(gcd(a, b)), String(a + b)], (k) => String(l + k * a)),
        steps: [`Multiples of ${a}: ${[1, 2, 3, 4, 5].map((k) => a * k).join(", ")}, …`, `The first one ${b} also divides is ${l}.`],
      };
    },
    (rng) => {
      const a = rng.pick([3, 4, 6]);
      const b = rng.pick([5, 8, 10]);
      const l = lcm(a, b);
      return {
        prompt: `Packets of biscuits come in ${a}s and packets of sweets in ${b}s. What is the least number of each that gives equal totals of biscuits and sweets?`,
        options: options(`${l / a} biscuit packets and ${l / b} sweet packets`, [`${b} biscuit packets and ${a} sweet packets`, `${l / b} biscuit packets and ${l / a} sweet packets`, `${l} of each`], (k) => `${l / a + k} biscuit packets and ${l / b + k} sweet packets`),
        steps: [`The equal total is the LCM of ${a} and ${b}: ${l}.`, `${l} ÷ ${a} = ${l / a} biscuit packets; ${l} ÷ ${b} = ${l / b} sweet packets.`],
      };
    },
  ],
  "2|Difference between LCM and HCF; word problems": [
    (rng) => {
      const g = rng.int(2, 6);
      let a = rng.int(2, 6);
      let b = rng.int(2, 6);
      while (gcd(a, b) !== 1 || a === b) {
        a = rng.int(2, 6);
        b = rng.int(2, 6);
      }
      const x = g * a;
      const y = g * b;
      return {
        prompt: `For ${x} and ${y}, check that HCF × LCM = the product of the numbers. What is HCF × LCM?`,
        options: options(String(x * y), [String(g + g * a * b), String(g * a * b), String(x + y)], (k) => String(x * y + k * g)),
        steps: [`HCF = ${g}; LCM = ${g * a * b}.`, `${g} × ${g * a * b} = ${x * y} = ${x} × ${y}.`],
        tip: "For two numbers, HCF × LCM always equals their product.",
      };
    },
  ],
};

// ---------- Chapter 3: Number bases ----------

const ch3: ExtraMakers = {
  "3|Introduction to number bases: counting in groups": [
    (rng) => {
      const g = rng.pick([2, 3, 4, 5]);
      const n = rng.int(g + 1, g * g - 1);
      const groups = Math.floor(n / g);
      const left = n % g;
      return {
        prompt: `${n} bottle tops are put into groups of ${g}. How many full groups are there, and how many are left over?`,
        options: options(`${groups} full groups, ${left} left over`, [`${left} full groups, ${groups} left over`, `${groups + 1} full groups, 0 left over`, `${groups} full groups, ${left + 1} left over`], (k) => `${groups + k} full groups, ${left} left over`),
        steps: [`${n} ÷ ${g} = ${groups} remainder ${left}.`, `So ${n} in base ${g} is ${groups}${left}.`],
      };
    },
    (rng) => {
      const b = rng.pick([2, 3, 4, 5, 6, 8]);
      return {
        prompt: `Which digits are used for counting in base ${b}?`,
        options: [`0 to ${b - 1}`, `1 to ${b}`, `0 to ${b}`, "0 to 9"],
        steps: [`Base ${b} counts in groups of ${b}, so a place can hold 0, 1, …, ${b - 1}.`, `${b} itself is written 10 in base ${b}.`],
      };
    },
  ],
  "3|Conversion of base 10 numbers to base 2": [
    (rng) => {
      const k = rng.int(3, 7);
      const n = 2 ** k;
      return {
        prompt: `Convert ${n} to base 2.`,
        options: options(`${bin(n)}₂`, [`${bin(n - 1)}₂`, `${bin(n + 1)}₂`, `${"1".repeat(k)}0₂`], (j) => `${bin(n + 2 * j)}₂`),
        steps: [`${n} = 2${"⁰¹²³⁴⁵⁶⁷"[k]}.`, `A power of 2 is a 1 followed by ${k} zeros: ${bin(n)}₂.`],
      };
    },
    (rng) => {
      const n = rng.int(9, 31);
      const ones = bin(n).split("").filter((c) => c === "1").length;
      return {
        prompt: `When ${n} is written in base 2, how many 1s does it have?`,
        options: options(String(ones), [String(bin(n).length), String(bin(n).length - ones || ones + 2), String(ones + 1)], (k) => String(ones + k + 1)),
        steps: [`${n} = ${bin(n)}₂ (divide by 2 repeatedly and read the remainders upwards).`, `It has ${ones} ones.`],
      };
    },
  ],
  "3|Conversion of binary numbers to base 10": [
    (rng) => {
      const a = rng.int(5, 20);
      const b = rng.int(5, 20);
      const hi = Math.max(a, b) + 1;
      const lo = Math.min(a, b);
      return {
        prompt: `Which is bigger: ${bin(hi)}₂ or ${bin(lo)}₂, and by how much (in base ten)?`,
        options: options(`${bin(hi)}₂, by ${hi - lo}`, [`${bin(lo)}₂, by ${hi - lo}`, `${bin(hi)}₂, by ${hi + lo}`, `They are equal`], (k) => `${bin(hi)}₂, by ${hi - lo + k}`),
        steps: [`${bin(hi)}₂ = ${hi} and ${bin(lo)}₂ = ${lo}.`, `${hi} − ${lo} = ${hi - lo}.`],
      };
    },
    (rng) => {
      const n = rng.int(17, 63);
      const s = bin(n);
      const wrong = parseInt(s.split("").reverse().join(""), 2);
      return {
        prompt: `Tunde says ${s}₂ = ${wrong === n ? n + 1 : wrong} because he read the place values from the left. What is the correct value?`,
        options: options(String(n), [String(wrong === n ? n + 1 : wrong), String(n - 1), String(s.length)], (k) => String(n + k + 1)),
        steps: ["The units (1) place is on the RIGHT; values double going left: 1, 2, 4, 8, 16, 32.", `${s}₂ = ${n}.`],
      };
    },
  ],
  "3|Conversion between other bases and base 2": [
    (rng) => {
      const n = rng.int(8, 40);
      const b = rng.pick([3, 4, 5]);
      return {
        prompt: `Convert ${bin(n)}₂ to base ${b}.`,
        options: options(`${n.toString(b)}${"₀₁₂₃₄₅"[b]}`, [`${n.toString(b === 3 ? 4 : 3)}${"₀₁₂₃₄₅"[b]}`, `${(n + 1).toString(b)}${"₀₁₂₃₄₅"[b]}`, `${n}${"₀₁₂₃₄₅"[b]}`], (k) => `${(n + k + 1).toString(b)}${"₀₁₂₃₄₅"[b]}`),
        steps: [`First change to base 10: ${bin(n)}₂ = ${n}.`, `Then divide by ${b} repeatedly: ${n} = ${n.toString(b)} in base ${b}.`],
      };
    },
  ],
};

// ---------- Chapter 4: Fractions ----------

const ch4: ExtraMakers = {
  "4|Meaning of a fraction": [
    (rng) => {
      const d = rng.pick([4, 5, 6, 8, 10, 12]);
      const n = rng.int(1, d - 1);
      return {
        prompt: `${n} out of ${d} equal slices of a cake are eaten. What fraction is left?`,
        options: options(`${d - n}/${d}`, [`${n}/${d}`, `${d - n}/${n}`, `${n}/${d - n}`], (k) => `${d - n}/${d + k}`),
        steps: [`Left: ${d} − ${n} = ${d - n} slices out of ${d}.`, `Fraction left = ${d - n}/${d}.`],
      };
    },
    (rng) => {
      const d = rng.pick([3, 4, 5, 6, 8]);
      const n = rng.int(1, d - 1);
      const m = rng.int(2, 6);
      return {
        prompt: `${n}/${d} of a number of pupils is ${n * m}. How many pupils are there in all?`,
        options: options(String(d * m), [String(n * m * d), String(m), String(n * m + d)], (k) => String(d * m + k)),
        steps: [`${n}/${d} is ${n * m}, so 1/${d} is ${n * m} ÷ ${n} = ${m}.`, `The whole (${d}/${d}) is ${d} × ${m} = ${d * m}.`],
      };
    },
  ],
  "4|Equivalent fractions": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = a + rng.int(1, 5);
      const k = rng.int(2, 6);
      const j = k + rng.int(1, 3);
      return {
        prompt: `Which fraction is NOT equivalent to ${a}/${b}?`,
        options: [`${a * k + 1}/${b * k}`, `${a * k}/${b * k}`, `${a * j}/${b * j}`, `${a * 10}/${b * 10}`],
        steps: ["Equivalent fractions come from multiplying top AND bottom by the same number.", `${a * k + 1}/${b * k} does not simplify to ${a}/${b}.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 5);
      const b = a + rng.int(1, 6);
      const k = rng.int(2, 9);
      return {
        prompt: `Find the missing number: ${a}/${b} = ${a * k}/?`,
        options: options(String(b * k), [String(b + k), String(a * k + b), String(b * k - a)], (j) => String(b * k + j)),
        steps: [`The top was multiplied by ${k} (${a} × ${k} = ${a * k}).`, `So multiply the bottom by ${k}: ${b} × ${k} = ${b * k}.`],
      };
    },
  ],
  "4|Improper fractions and mixed numbers": [
    (rng) => {
      const d = rng.int(2, 9);
      const n = d * rng.int(1, 5) + rng.int(1, d - 1);
      const opts = [`${n}/${d}`, `${d - 1}/${d}`, `${1}/${d}`, `${Math.max(1, d - 2)}/${d}`];
      return {
        prompt: `Which of these is an improper fraction?`,
        options: options(opts[0], opts.slice(1), (k) => `${k}/${d + k}`),
        steps: ["An improper fraction has a numerator (top) bigger than or equal to its denominator.", `${n} > ${d}, so ${n}/${d} is improper.`],
      };
    },
    (rng) => {
      const w = rng.int(1, 4);
      const d = rng.pick([2, 3, 4, 5]);
      const n = rng.int(1, d - 1);
      const tot = w * d + n;
      return {
        prompt: `How many ${d === 2 ? "halves" : d === 3 ? "thirds" : d === 4 ? "quarters" : "fifths"} are there in ${w} ${n}/${d}?`,
        options: options(String(tot), [String(w + n), String(w * n + d), String(w * d)], (k) => String(tot + k)),
        steps: [`${w} whole${w > 1 ? "s" : ""} = ${w * d}/${d}.`, `${w * d}/${d} + ${n}/${d} = ${tot}/${d}: that is ${tot} of them.`],
      };
    },
  ],
  "4|Fractions in lowest terms": [
    (rng) => {
      const a = rng.int(1, 5);
      let b = rng.int(a + 1, 9);
      while (gcd(a, b) !== 1) b++;
      const k = rng.pick([4, 6, 8, 9, 10, 12]);
      const h = k % 2 === 0 ? 2 : 3;
      const pa = (a * k) / h;
      const pb = (b * k) / h;
      return {
        prompt: `Chinedu reduced ${a * k}/${b * k} to ${pa}/${pb}. What is the fraction in its lowest terms?`,
        options: options(`${a}/${b}`, [`${pa}/${pb}`, `${a * 2}/${b * 2}`, `${b}/${a}`], (j) => `${a}/${b + j}`),
        steps: [`${pa}/${pb} can still be cancelled: both divide by ${k / h}.`, `The HCF of ${a * k} and ${b * k} is ${k}, so ${a * k}/${b * k} = ${a}/${b}.`],
        tip: "Use the HCF to cancel in one step.",
      };
    },
    (rng) => {
      const p = rng.pick([45, 50, 60, 75, 80, 90]);
      const tot = rng.pick([100, 120, 150, 200]);
      const g = gcd(p, tot);
      return {
        prompt: `A pupil scored ${p} out of ${tot}. Write the score as a fraction in its lowest terms.`,
        options: options(`${p / g}/${tot / g}`, [`${p}/${tot}`, `${tot / g}/${p / g}`, `${p / g}/${tot}`], (k) => `${p / g}/${tot / g + k}`),
        steps: [`HCF of ${p} and ${tot} is ${g}.`, `${p}/${tot} = ${p / g}/${tot / g}.`],
      };
    },
  ],
  "4|Ordering fractions": [
    (rng) => {
      const d = rng.pick([5, 7, 9, 11]);
      const ns = rng.shuffle([1, 2, 3, 4]).slice(0, 3);
      const sorted = [...ns].sort((a, b) => b - a);
      return {
        prompt: `Arrange in descending order (biggest first): ${ns.map((n) => `${n}/${d}`).join(", ")}.`,
        options: options(sorted.map((n) => `${n}/${d}`).join(", "), [[...sorted].reverse().map((n) => `${n}/${d}`).join(", "), [sorted[1], sorted[0], sorted[2]].map((n) => `${n}/${d}`).join(", "), [sorted[0], sorted[2], sorted[1]].map((n) => `${n}/${d}`).join(", ")], () => ns.map((n) => `${n}/${d}`).join(", ")),
        steps: ["Same denominator: the bigger the numerator, the bigger the fraction.", sorted.map((n) => `${n}/${d}`).join(" > ") + "."],
      };
    },
    (rng) => {
      const n = rng.int(1, 4);
      const ds = rng.shuffle([5, 6, 7, 8, 9, 10]).slice(0, 3);
      const small = Math.max(...ds);
      return {
        prompt: `Which is the smallest: ${ds.map((d) => `${n}/${d}`).join(", ")}?`,
        options: [`${n}/${small}`, ...ds.filter((d) => d !== small).map((d) => `${n}/${d}`), `They are equal`] as [string, string, string, string],
        steps: ["Same numerator: the bigger the denominator, the smaller each part.", `${n}/${small} is the smallest.`],
        tip: "1/8 of a cake is smaller than 1/3 of it.",
      };
    },
  ],
  "4|Sharing using fractions": [
    (rng) => {
      const d = rng.pick([3, 4, 5]);
      const total = d * rng.int(4, 20) * 100;
      const n = rng.int(1, d - 1);
      const rest = total - (total * n) / d;
      return {
        prompt: `Mama spends ${n}/${d} of ₦${commas(total)} on food. How much is left?`,
        options: options(`₦${commas(rest)}`, [`₦${commas((total * n) / d)}`, `₦${commas(total - n * 100)}`, `₦${commas(total / d)}`], (k) => `₦${commas(rest + k * 100)}`),
        steps: [`${n}/${d} of ₦${commas(total)} = ₦${commas((total * n) / d)}.`, `Left: ₦${commas(total)} − ₦${commas((total * n) / d)} = ₦${commas(rest)}.`],
      };
    },
    (rng) => {
      const parts = rng.pick([
        [1, 2],
        [2, 3],
        [1, 3],
        [3, 5],
      ]);
      const total = (parts[0] + parts[1]) * rng.int(2, 15) * 10;
      const a = (total * parts[0]) / (parts[0] + parts[1]);
      return {
        prompt: `Ade and Bisi share ${total} mangoes in the ratio ${parts[0]} : ${parts[1]}. What fraction of the mangoes does Ade get, and how many is that?`,
        options: options(`${parts[0]}/${parts[0] + parts[1]}, ${a}`, [`${parts[0]}/${parts[1]}, ${(total * parts[0]) / parts[1]}`, `${parts[1]}/${parts[0] + parts[1]}, ${total - a}`, `1/2, ${total / 2}`], (k) => `${parts[0]}/${parts[0] + parts[1]}, ${a + k}`),
        steps: [`Total parts = ${parts[0]} + ${parts[1]} = ${parts[0] + parts[1]}.`, `Ade gets ${parts[0]}/${parts[0] + parts[1]} of ${total} = ${a}.`],
      };
    },
  ],
};

// ---------- Chapter 5: Decimals and percentages ----------

const ch5: ExtraMakers = {
  "5|Place value of decimal fractions": [
    (rng) => {
      const d = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
      const x = `${rng.int(1, 99)}.${d.join("")}`;
      const i = rng.int(0, 2);
      const names = ["tenths", "hundredths", "thousandths"];
      return {
        prompt: `In ${x}, the digit ${d[i]} stands for:`,
        options: options(`${d[i]} ${names[i]}`, [`${d[i]} ${names[(i + 1) % 3]}`, `${d[i]} ${names[(i + 2) % 3]}`, `${d[i]} tens`], () => `${d[i]} units`),
        steps: ["After the point: tenths, hundredths, thousandths.", `${d[i]} is in the ${names[i]} place.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 9);
      const b = rng.int(10, 99);
      const x = Number(`0.${a}`);
      const y = Number(`0.0${b}`);
      return {
        prompt: `Which is bigger: 0.${a} or 0.0${b}?`,
        options: [`0.${a}`, `0.0${b}`, "They are equal", "Cannot tell"],
        steps: [`Compare the tenths first: 0.${a} has ${a} tenths, 0.0${b} has 0 tenths.`, `So 0.${a} > 0.0${b} (${num(x)} > ${num(y)}).`],
        tip: "More digits does not mean bigger: compare place by place from the left.",
      };
    },
  ],
  "5|Converting between fractions and decimals": [
    (rng) => {
      const f = rng.pick([
        [1, 8, "0.125"],
        [3, 8, "0.375"],
        [1, 20, "0.05"],
        [7, 20, "0.35"],
        [3, 25, "0.12"],
        [9, 40, "0.225"],
      ] as const);
      return {
        prompt: `Write ${f[0]}/${f[1]} as a decimal.`,
        options: options(f[2], [`${f[0]}.${f[1]}`, `0.${f[0]}${f[1]}`, num(f[1] / (f[0] * 100), 3)], (k) => num(Number(f[2]) + k / 100, 3)),
        steps: [`${f[0]} ÷ ${f[1]} = ${f[2]}.`],
      };
    },
    (rng) => {
      const n = rng.int(1, 99);
      const d = n < 10 ? 10 : 100;
      const nn = n < 10 ? n : n;
      const g = gcd(nn, d);
      return {
        prompt: `Write ${d === 10 ? `0.${n}` : `0.${String(n).padStart(2, "0")}`} as a fraction in its lowest terms.`,
        options: options(`${nn / g}/${d / g}`, [`${nn}/${d === 10 ? 100 : 10}`, `${d / g}/${nn / g}`, `${nn}/${d * 10}`], (k) => `${nn / g}/${d / g + k}`),
        steps: [`${d === 10 ? "One" : "Two"} decimal place${d === 10 ? "" : "s"}: put it over ${d}.`, `${nn}/${d} = ${nn / g}/${d / g}.`],
      };
    },
  ],
  "5|Converting between fractions, decimals and percentages": [
    (rng) => {
      const p = rng.pick([5, 12.5, 20, 35, 45, 62.5, 75, 80]);
      return {
        prompt: `Write ${p}% as a decimal.`,
        options: options(num(p / 100, 3), [num(p / 10, 3), String(p), num(p / 1000, 4)], (k) => num(p / 100 + k / 100, 3)),
        steps: [`Percent means "out of 100": ${p}% = ${p} ÷ 100 = ${num(p / 100, 3)}.`],
      };
    },
    (rng) => {
      const items = rng.shuffle([
        ["1/4", 25],
        ["0.3", 30],
        ["35%", 35],
        ["2/5", 40],
        ["0.45", 45],
      ] as const).slice(0, 3);
      const big = items.reduce((m, it) => (it[1] > m[1] ? it : m));
      return {
        prompt: `Which is the largest: ${items.map((i) => i[0]).join(", ")}?`,
        options: [big[0], ...items.filter((i) => i !== big).map((i) => i[0]), "They are equal"] as [string, string, string, string],
        steps: ["Change all to percentages.", items.map((i) => `${i[0]} = ${i[1]}%`).join("; ") + ".", `${big[0]} is the largest.`],
      };
    },
  ],
  "5|Problems involving percentages": [
    (rng) => {
      const price = rng.int(4, 40) * 500;
      const p = rng.pick([10, 15, 20, 25]);
      const sale = price * (1 - p / 100);
      return {
        prompt: `A shirt costs ₦${commas(price)}. In a sale, ${p}% is taken off. What is the sale price?`,
        options: options(`₦${commas(sale)}`, [`₦${commas((price * p) / 100)}`, `₦${commas(price + (price * p) / 100)}`, `₦${commas(price - p)}`], (k) => `₦${commas(sale + k * 100)}`),
        steps: [`${p}% of ₦${commas(price)} = ₦${commas((price * p) / 100)}.`, `Sale price = ₦${commas(price)} − ₦${commas((price * p) / 100)} = ₦${commas(sale)}.`],
      };
    },
  ],
};

// ---------- Chapter 6: Whole numbers and decimals ----------

const ch6: ExtraMakers = {
  "6|Addition and subtraction of whole numbers": [
    (rng) => {
      const a = rng.int(2000, 9000);
      const b = rng.int(100, a - 100);
      const c = a - b;
      return {
        prompt: `What number must be added to ${commas(b)} to make ${commas(a)}?`,
        options: options(commas(c), [commas(a + b), commas(c + 10), commas(c - 100)], (k) => commas(c + k)),
        steps: [`${commas(a)} − ${commas(b)} = ${commas(c)}.`, `Check: ${commas(b)} + ${commas(c)} = ${commas(a)}.`],
      };
    },
    (rng) => {
      const s = rng.int(800, 3000);
      const sold = [rng.int(100, 300), rng.int(100, 300), rng.int(50, 200)];
      const left = s - sold.reduce((x, y) => x + y, 0);
      return {
        prompt: `A shop had ${commas(s)} exercise books. It sold ${sold.join(", ")} on three days. How many are left?`,
        options: options(commas(left), [commas(s - sold[0]), commas(left + sold[2]), commas(s + sold[0])], (k) => commas(left + k * 10)),
        steps: [`Sold altogether: ${sold.join(" + ")} = ${sold.reduce((x, y) => x + y, 0)}.`, `Left: ${commas(s)} − ${sold.reduce((x, y) => x + y, 0)} = ${commas(left)}.`],
      };
    },
  ],
  "6|Multiplication and division of whole numbers": [
    (rng) => {
      const per = rng.int(24, 60);
      const total = per * rng.int(12, 40) + rng.int(1, per - 1);
      const full = Math.floor(total / per);
      return {
        prompt: `${commas(total)} pupils are to sit in a hall where each row holds ${per}. How many full rows are there, and how many pupils sit in the last row?`,
        options: options(`${full} full rows, ${total % per} in the last row`, [`${full + 1} full rows, 0 in the last row`, `${full} full rows, ${per - (total % per)} in the last row`, `${total % per} full rows, ${full} in the last row`], (k) => `${full + k} full rows, ${total % per} in the last row`),
        steps: [`${commas(total)} ÷ ${per} = ${full} remainder ${total % per}.`],
      };
    },
    (rng) => {
      const a = rng.int(12, 99);
      const b = rng.int(12, 99);
      return {
        prompt: `Find the missing number: ? × ${b} = ${commas(a * b)}.`,
        options: options(String(a), [String(a * b - b), String(a + 1), String(b)].filter((x) => x !== String(a)), (k) => String(a + k + 1)),
        steps: ["Undo multiplication by dividing.", `${commas(a * b)} ÷ ${b} = ${a}.`],
      };
    },
  ],
  "6|Addition, subtraction, multiplication and division of decimals": [
    (rng) => {
      const p = rng.int(15, 95) * 10;
      const kg = rng.int(2, 9) + rng.pick([0.5, 0.25, 0.75]);
      return {
        prompt: `Rice costs ₦${p} per kg. Find the cost of ${num(kg)} kg.`,
        options: options(`₦${commas(p * kg)}`, [`₦${commas(p * Math.floor(kg))}`, `₦${num(p + kg, 2)}`, `₦${commas(p * kg * 10)}`], (k) => `₦${commas(p * kg + k * 10)}`),
        steps: [`${p} × ${num(kg)} = ${commas(p * kg)}.`],
      };
    },
  ],
  "6|Multiplication and division by powers of 10": [
    (rng) => {
      const x = rng.int(101, 9999) / 100;
      const k = rng.int(1, 3);
      return {
        prompt: `Find the missing number: ${num(x, 2)} × ? = ${num(x * 10 ** k, 2)}.`,
        options: options(commas(10 ** k), [commas(10 ** (k + 1)), commas(10 ** Math.max(0, k - 1)), String(k)], (j) => commas(10 ** k * (j + 2))),
        steps: [`The point moved ${k} place${k > 1 ? "s" : ""} to the right.`, `So it was multiplied by ${commas(10 ** k)}.`],
      };
    },
    (rng) => {
      const m = rng.int(2, 95) / 10;
      const toCm = rng.next() < 0.5;
      return toCm
        ? {
            prompt: `How many centimetres are in ${num(m)} m?`,
            options: options(`${num(m * 100)} cm`, [`${num(m * 10)} cm`, `${num(m * 1000)} cm`, `${num(m / 100, 3)} cm`], (k) => `${num(m * 100 + k)} cm`),
            steps: ["1 m = 100 cm: multiply by 100 (move the point 2 places right).", `${num(m)} × 100 = ${num(m * 100)} cm.`],
          }
        : {
            prompt: `How many kilograms are in ${commas(m * 1000)} g?`,
            options: options(`${num(m)} kg`, [`${num(m * 10)} kg`, `${num(m / 10, 2)} kg`, `${commas(m * 100)} kg`], (k) => `${num(m + k / 10)} kg`),
            steps: ["1000 g = 1 kg: divide by 1000 (move the point 3 places left).", `${commas(m * 1000)} ÷ 1000 = ${num(m)} kg.`],
          };
    },
  ],
  "6|The rule of BODMAS": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const c = rng.int(2, 6);
      const right = a + b * c;
      const wrong = (a + b) * c;
      return {
        prompt: `Bola worked out ${a} + ${b} × ${c} and got ${wrong}. What is the correct answer?`,
        options: options(String(right), [String(wrong), String(a * b + c), String(a + b + c)], (k) => String(right + k)),
        steps: ["BODMAS: multiplication comes before addition.", `${b} × ${c} = ${b * c}; then ${a} + ${b * c} = ${right}.`, `Bola added first, which gives ${wrong}.`],
      };
    },
  ],
};

// ---------- Chapter 7: Integers ----------

const ch7: ExtraMakers = {
  "7|Meaning of integers and the number line": [
    (rng) => {
      const a = rng.int(-9, -5);
      const uniq = rng.shuffle([a, rng.int(a + 1, -1), 0, rng.int(1, 9)]);
      const sorted = [...uniq].sort((a, b) => a - b);
      return {
        prompt: `Arrange in ascending order (smallest first): ${uniq.map(signed).join(", ")}.`,
        options: options(sorted.map(signed).join(", "), [[...sorted].reverse().map(signed).join(", "), [...uniq].sort((x, y) => Math.abs(x) - Math.abs(y)).map(signed).join(", "), [sorted[1], sorted[0], ...sorted.slice(2)].map(signed).join(", ")], () => [sorted[2], ...sorted.slice(0, 2), sorted[3]].map(signed).join(", ")),
        steps: ["On the number line, numbers further to the left are smaller.", sorted.map(signed).join(" < ") + "."],
      };
    },
    (rng) => {
      const a = rng.int(-8, -1);
      const k = rng.int(2, 6);
      return {
        prompt: `On a number line, which integer is ${k} steps to the left of ${signed(a)}?`,
        options: options(signed(a - k), [signed(a + k), signed(-(a - k)), signed(k)], (j) => signed(a - k + j)),
        steps: ["Moving left makes a number smaller.", `${signed(a)} − ${k} = ${signed(a - k)}.`],
      };
    },
  ],
  "7|Everyday application of integers": [
    (rng) => {
      const bal = rng.int(2, 20) * 500;
      const spend = bal + rng.int(1, 10) * 500;
      return {
        prompt: `A trader has ₦${commas(bal)} in her account and pays out ₦${commas(spend)}. Write her new balance as an integer.`,
        options: options(`−₦${commas(spend - bal)}`, [`₦${commas(spend - bal)}`, `−₦${commas(spend + bal)}`, `₦${commas(spend + bal)}`], (k) => `−₦${commas(spend - bal + k * 100)}`),
        steps: [`${commas(bal)} − ${commas(spend)} = −${commas(spend - bal)}.`, "A negative balance means she owes money (an overdraft)."],
      };
    },
    (rng) => {
      const above = rng.int(10, 60);
      const below = rng.int(5, 40);
      return {
        prompt: `A bird flies ${above} m above sea level and a fish swims ${below} m below sea level. How far apart are they, vertically?`,
        options: options(`${above + below} m`, [`${above - below} m`, `${above * 2} m`, `${above} m`], (k) => `${above + below + k} m`),
        steps: [`Bird: +${above}; fish: −${below}.`, `Distance = ${above} − (−${below}) = ${above + below} m.`],
      };
    },
  ],
  "7|Addition and subtraction of integers": [
    (rng) => {
      const a = rng.int(-9, 9);
      const b = rng.int(-9, -1);
      const c = rng.int(-9, 9);
      const v = a - b + c;
      return {
        prompt: `Simplify ${signed(a)} − (${signed(b)}) + (${signed(c)}).`,
        options: options(signed(v), [signed(a + b + c), signed(a - b - c), signed(-v)], (k) => signed(v + k)),
        steps: [`Subtracting a negative is adding: ${signed(a)} − (${signed(b)}) = ${signed(a - b)}.`, `${signed(a - b)} + (${signed(c)}) = ${signed(v)}.`],
      };
    },
    (rng) => {
      const t1 = rng.int(-12, -2);
      const t2 = rng.int(1, 15);
      return {
        prompt: `At night the temperature was ${signed(t1)}°C. At noon it was ${t2}°C. By how many degrees did it rise?`,
        options: options(`${t2 - t1}°C`, [`${t2 + t1}°C`.replace("-", "−"), `${t2}°C`, `${-t1}°C`], (k) => `${t2 - t1 + k}°C`),
        steps: [`Rise = ${t2} − (${signed(t1)}) = ${t2} + ${-t1} = ${t2 - t1}°C.`],
      };
    },
  ],
};

// ---------- Chapter 8: Fractions (operations) ----------

const ch8: ExtraMakers = {
  "8|Addition and subtraction of fractions": [
    (rng) => {
      const w = rng.int(3, 6);
      const d = rng.pick([3, 4, 5, 8]);
      const n = rng.int(1, d - 1);
      const r = w * d - n;
      return {
        prompt: `Simplify ${w} − ${n}/${d}.`,
        options: options(`${Math.floor(r / d)} ${r % d}/${d}`, [`${w - 1} ${n}/${d}`, `${w} ${n}/${d}`, `${(w * d - n) / 1}/${d * d}`], (k) => `${Math.floor(r / d) - k} ${r % d}/${d}`),
        steps: [`Borrow 1 whole: ${w} = ${w - 1} ${d}/${d}.`, `${w - 1} ${d}/${d} − ${n}/${d} = ${w - 1} ${d - n}/${d}.`],
      };
    },
  ],
  "8|Multiplication of fractions": [
    (rng) => {
      const d = rng.pick([3, 4, 5, 6]);
      const n = rng.int(1, d - 1);
      const qty = d * rng.int(3, 12);
      return {
        prompt: `Find ${n}/${d} of ${qty} kg.`,
        options: options(`${(qty * n) / d} kg`, [`${qty / d} kg`, `${(qty * d) / n} kg`.replace(/\.\d+/, ""), `${qty - n} kg`], (k) => `${(qty * n) / d + k} kg`),
        steps: [`"Of" means multiply: ${n}/${d} × ${qty}.`, `${qty} ÷ ${d} = ${qty / d}; × ${n} = ${(qty * n) / d} kg.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 3);
      const b = rng.pick([2, 3, 4]);
      const c = rng.int(1, 3);
      const d = rng.pick([2, 3, 5]);
      const top = (a * b + 1) * (c * d + 1);
      return {
        prompt: `Simplify ${a} 1/${b} × ${c} 1/${d}.`,
        options: options(frac(top, b * d).includes("/") ? mixed(top, b * d) : frac(top, b * d), [`${a * c} ${frac(1, b * d)}`, mixed(top + b * d, b * d), frac(a * c + 1, b * d)], (k) => mixed(top + k, b * d)),
        steps: [`Change to improper fractions: ${a * b + 1}/${b} × ${c * d + 1}/${d}.`, `= ${top}/${b * d} = ${mixed(top, b * d)}.`],
        tip: "Never multiply the whole numbers and the fractions separately.",
      };
    },
  ],
  "8|Division of fractions": [
    (rng) => {
      const d = rng.pick([2, 4, 5, 8]);
      const total = rng.int(3, 12);
      return {
        prompt: `How many pieces of ribbon 1/${d} m long can be cut from ${total} m?`,
        options: options(String(total * d), [String(total), String(Math.round(total / d)) === String(total * d) ? String(total + d) : String(Math.max(1, Math.round(total / d))), String(total + d)], (k) => String(total * d + k)),
        steps: [`${total} ÷ 1/${d} = ${total} × ${d} = ${total * d}.`],
        tip: "Dividing by a fraction: multiply by its reciprocal (turn it upside down).",
      };
    },
    (rng) => {
      const n = rng.int(1, 4);
      let d = n + rng.int(1, 4);
      while (gcd(n, d) !== 1) d++;
      const k = rng.int(2, 5);
      const g = gcd(n, d * k);
      return {
        prompt: `Simplify ${n}/${d} ÷ ${k}.`,
        options: options(`${n / g}/${(d * k) / g}`, [`${n * k}/${d}`, `${d * k}/${n}`, `${n}/${d + k}`], (j) => `${n}/${d * k + j}`),
        steps: [`${k} = ${k}/1, reciprocal 1/${k}.`, `${n}/${d} × 1/${k} = ${n}/${d * k}${g > 1 ? ` = ${n / g}/${(d * k) / g}` : ""}.`],
      };
    },
  ],
  "8|BODMAS and word problems with fractions": [
    (rng) => {
      const d1 = rng.pick([2, 3, 4]);
      const total = d1 * 12 * rng.int(1, 4);
      const d2 = rng.pick([3, 4, 6].filter((x) => x !== d1));
      const after1 = total - total / d1;
      const spent2 = after1 / d2;
      const left = after1 - spent2;
      return {
        prompt: `Emeka spent 1/${d1} of his ₦${total * 10} on transport and 1/${d2} of the remainder on lunch. How much has he left?`,
        options: options(`₦${left * 10}`, [`₦${(total - total / d1 - total / d2) * 10}`, `₦${after1 * 10}`, `₦${spent2 * 10}`], (k) => `₦${(left + k) * 10}`),
        steps: [`Transport: 1/${d1} of ₦${total * 10} = ₦${(total / d1) * 10}; remainder ₦${after1 * 10}.`, `Lunch: 1/${d2} of ₦${after1 * 10} = ₦${spent2 * 10}.`, `Left: ₦${left * 10}.`],
        tip: "\"Of the remainder\" means the fraction of what is left, not of the whole.",
      };
    },
    (rng) => {
      const a = rng.pick([2, 3, 4]);
      const b = rng.pick([2, 3, 5]);
      const c = rng.pick([2, 4]);
      const v = frac(1 * b * c + a * c * 1 - a * b, a * b * c);
      return {
        prompt: `Simplify 1/${a} + 1/${b} − 1/${c}.`,
        options: options(v, [frac(1, a + b - c || 1), frac(3, a * b * c), frac(1 * b * c + a * c + a * b, a * b * c)], (k) => frac(b * c + a * c - a * b + k, a * b * c)),
        steps: [`Common denominator ${a * b * c}.`, `${b * c}/${a * b * c} + ${a * c}/${a * b * c} − ${a * b}/${a * b * c} = ${v}.`],
      };
    },
  ],
};

function mixed(n: number, d: number): string {
  const g = gcd(n, d);
  n /= g;
  d /= g;
  if (d === 1) return String(n);
  const w = Math.floor(n / d);
  return w === 0 ? `${n}/${d}` : `${w} ${n % d}/${d}`;
}

// ---------- Chapter 9: Estimation ----------

const ch9: ExtraMakers = {
  "9|Estimation of length, mass, capacity and cost": [
    fact([
      { q: "Which is the best estimate of the length of a school exercise book?", a: "20 cm", w: ["2 cm", "2 m", "200 cm"] },
      { q: "Which is the best estimate of the mass of a bag of cement?", a: "50 kg", w: ["5 kg", "500 kg", "50 g"] },
      { q: "Which is the best estimate of the capacity of a sachet of water?", a: "500 ml", w: ["5 ml", "5 litres", "50 litres"] },
      { q: "Which is the best estimate of the height of a two-storey building?", a: "8 m", w: ["80 cm", "80 m", "800 m"] },
    ]),
  ],
  "9|Rounding off numbers": [
    (rng) => {
      const n = rng.int(10000, 99999);
      const to = rng.pick([10, 100, 1000]);
      const r = Math.round(n / to) * to;
      return {
        prompt: `Write ${commas(n)} correct to the nearest ${commas(to)}.`,
        options: options(commas(r), [commas(Math.floor(n / to) * to === r ? r + to : Math.floor(n / to) * to), commas(Math.round(n / (to * 10)) * to * 10), commas(n)], (k) => commas(r + k * to)),
        steps: [`Look at the digit after the ${commas(to)}s place: 5 or more rounds up, less than 5 rounds down.`, `${commas(n)} ≈ ${commas(r)}.`],
      };
    },
  ],
  "9|Approximation in addition, subtraction, multiplication and division": [
    (rng) => {
      const a = rng.int(31, 89) * 10 + rng.int(1, 9);
      const b = rng.int(11, 49);
      const ea = Math.round(a / 100) * 100;
      const eb = Math.round(b / 10) * 10;
      return {
        prompt: `Estimate ${a} ÷ ${b} by rounding ${a} to the nearest hundred and ${b} to the nearest ten.`,
        options: options(num(ea / eb, 1), [num(a / b, 1) === num(ea / eb, 1) ? num(ea / eb + 5, 1) : num(a / b, 1), num(ea / (eb * 10), 2), num((ea * 10) / eb, 1)], (k) => num(ea / eb + k, 1)),
        steps: [`${a} ≈ ${ea} and ${b} ≈ ${eb}.`, `${ea} ÷ ${eb} = ${num(ea / eb, 1)}.`],
      };
    },
    (rng) => {
      const items = [rng.int(195, 210), rng.int(395, 410), rng.int(590, 610)];
      const est = items.map((x) => Math.round(x / 100) * 100).reduce((p, q) => p + q, 0);
      return {
        prompt: `A pupil buys items costing ₦${items.join(", ₦")}. Estimate the total to the nearest ₦100 per item.`,
        options: options(`₦${commas(est)}`, [`₦${commas(est + 100)}`, `₦${commas(est - 100)}`, `₦${commas(items.reduce((p, q) => p + q, 0))}`], (k) => `₦${commas(est + 200 * k)}`),
        steps: [`Round each: ${items.map((x) => Math.round(x / 100) * 100).join(", ")}.`, `Total ≈ ₦${commas(est)}.`],
      };
    },
  ],
};

// ---------- Chapter 10: Binary arithmetic ----------

const binOpts = (ans: number, wrong: number[]) =>
  options(`${bin(ans)}₂`, wrong.filter((w) => w > 0).map((w) => `${bin(w)}₂`), (k) => `${bin(ans + k)}₂`);

const ch10: ExtraMakers = {
  "10|Addition of binary numbers": [
    (rng) => {
      const a = rng.int(5, 30);
      const b = rng.int(5, 30);
      const c = rng.int(1, 15);
      const s = a + b + c;
      return {
        prompt: `Add ${bin(a)}₂ + ${bin(b)}₂ + ${bin(c)}₂.`,
        options: binOpts(s, [s - 1, s + 2, a + b]),
        steps: [`In base 10: ${a} + ${b} + ${c} = ${s}.`, `${s} = ${bin(s)}₂. (Or add column by column: 1 + 1 = 10₂, carry 1.)`],
      };
    },
    () => ({
      prompt: "In binary, what is 1₂ + 1₂ + 1₂?",
      options: ["11₂", "3₂", "10₂", "111₂"],
      steps: ["1 + 1 + 1 = 3 in base ten.", "3 = 2 + 1 = 11₂. (There is no digit 3 in base 2.)"],
    }),
  ],
  "10|Subtraction of binary numbers": [
    (rng) => {
      const a = rng.int(20, 63);
      const b = rng.int(5, a - 3);
      return {
        prompt: `What must be added to ${bin(b)}₂ to give ${bin(a)}₂?`,
        options: binOpts(a - b, [a + b, a - b + 1, a - b - 2]),
        steps: [`Subtract: ${bin(a)}₂ − ${bin(b)}₂.`, `In base 10: ${a} − ${b} = ${a - b} = ${bin(a - b)}₂.`],
      };
    },
    (rng) => {
      const k = rng.int(3, 6);
      const a = 2 ** k;
      return {
        prompt: `Find ${bin(a)}₂ − 1₂.`,
        options: options(`${bin(a - 1)}₂`, [`${bin(a)}₂`.replace(/0₂$/, "1₂"), `${bin(a - 2)}₂`, `${"1".repeat(k - 1)}₂`], (j) => `${bin(a - 1 - 2 * j)}₂`),
        steps: [`${bin(a)}₂ = ${a}; ${a} − 1 = ${a - 1}.`, `${a - 1} = ${bin(a - 1)}₂ (all 1s).`],
        tip: "Borrowing in base 2: a borrowed 1 is worth 2 in the column to the right.",
      };
    },
  ],
  "10|Multiplication of binary numbers": [
    (rng) => {
      const a = rng.int(5, 15);
      const k = rng.int(1, 3);
      return {
        prompt: `Multiply ${bin(a)}₂ × ${bin(2 ** k)}₂.`,
        options: binOpts(a * 2 ** k, [a * 2 ** (k + 1), a + 2 ** k, a * 2 ** k + 1]),
        steps: [`Multiplying by ${bin(2 ** k)}₂ (= ${2 ** k}) adds ${k} zero${k > 1 ? "s" : ""} on the right.`, `${bin(a)}${"0".repeat(k)}₂.`],
        tip: "×10₂ in binary is like ×10 in base ten: add a 0.",
      };
    },
    (rng) => {
      const a = rng.int(3, 9);
      const b = rng.int(3, 7);
      return {
        prompt: `A rectangle is ${bin(a)}₂ cm long and ${bin(b)}₂ cm wide. Find its area in base 2.`,
        options: binOpts(a * b, [2 * (a + b), a * b + 1, a + b]),
        steps: [`${bin(a)}₂ = ${a} and ${bin(b)}₂ = ${b}.`, `Area = ${a * b} = ${bin(a * b)}₂ cm².`],
      };
    },
  ],
  "10|Division of binary numbers": [
    (rng) => {
      const q = rng.int(3, 15);
      const k = rng.int(1, 3);
      return {
        prompt: `Divide ${bin(q * 2 ** k)}₂ by ${bin(2 ** k)}₂.`,
        options: binOpts(q, [q * 2, q + 1, Math.max(1, q - 1)]),
        steps: [`Dividing by ${bin(2 ** k)}₂ removes ${k} zero${k > 1 ? "s" : ""} from the right.`, `Answer: ${bin(q)}₂.`],
      };
    },
    (rng) => {
      const q = rng.int(3, 9);
      const d = rng.pick([3, 5]);
      return {
        prompt: `Divide ${bin(q * d)}₂ by ${bin(d)}₂.`,
        options: binOpts(q, [q + 1, q * 2, q + d]),
        steps: [`In base 10: ${q * d} ÷ ${d} = ${q}.`, `${q} = ${bin(q)}₂.`],
      };
    },
  ],
};

export const JSS1_EXTRA_NUMBER: ExtraMakers = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6, ...ch7, ...ch8, ...ch9, ...ch10 };
