// src/lib/class-practice/syllabus/ss2-algebra.ts
// SSS 2 Chapters 2–6 (New Concept Mathematics SS 2): approximation, sequences
// and series, quadratic equations, simultaneous linear and quadratic
// equations, and gradient of a curve. One set of makers per guide section.
import type { Rng } from "@/lib/curriculum/types";
import { coordFigure } from "@/lib/geometry/coord-figures";
import {
  commas,
  fixed,
  frac,
  gcd,
  lead,
  lin,
  nonZero,
  num,
  options,
  quad,
  rootsText,
  sig,
  signed,
  sup,
  term,
} from "./helpers";
import type { SyllabusChapter } from "./types";

const PLACES = [
  { name: "ten", unit: 10 },
  { name: "hundred", unit: 100 },
  { name: "thousand", unit: 1000 },
] as const;

function roundTo(x: number, unit: number) {
  return Math.round(x / unit) * unit;
}

export const SS2_APPROXIMATION: SyllabusChapter = {
  n: 2,
  title: "Approximation",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Rounding off",
      makers: [
        (rng) => {
          const p = rng.pick(PLACES);
          let x = rng.int(10000, 999999);
          // Make sure the deciding digit is interesting (not always rounding down).
          if (rng.next() < 0.5)
            x = Math.floor(x / p.unit) * p.unit + Math.round(p.unit * 0.5) + rng.int(0, p.unit / 2 - 1);
          const ans = roundTo(x, p.unit);
          const down = Math.floor(x / p.unit) * p.unit;
          const up = down + p.unit;
          return {
            prompt: `Round ${commas(x)} to the nearest ${p.name}.`,
            options: options(
              commas(ans),
              [commas(ans === up ? down : up), commas(roundTo(x, p.unit * 10)), commas(roundTo(x, p.unit / 10))],
              (k) => commas(ans + k * p.unit),
            ),
            steps: [
              `Look at the digit just after the ${p.name}s place.`,
              `5 or more rounds up, less than 5 rounds down: ${commas(ans)}.`,
            ],
            tip: "Only the digit straight after the place you are rounding to decides up or down.",
          };
        },
      ],
    },
    {
      title: "Rounding to decimal places",
      makers: [
        (rng) => {
          const x = rng.int(1000000, 99999999) / 100000;
          const dp = rng.int(1, 3);
          const ans = fixed(x, dp);
          const trunc = (Math.floor(x * 10 ** dp) / 10 ** dp).toFixed(dp);
          return {
            prompt: `Round ${num(x, 5)} to ${dp} decimal place${dp === 1 ? "" : "s"}.`,
            options: options(ans, [trunc, fixed(x, dp + 1), fixed(x, Math.max(0, dp - 1))], (k) =>
              (Number(ans) + k / 10 ** dp).toFixed(dp),
            ),
            steps: [
              `Keep ${dp} digit${dp === 1 ? "" : "s"} after the point and look at the next digit.`,
              `Rounded: ${ans}.`,
            ],
            tip: "Decimal places count from the point. Keep trailing zeros: 2.50 to 2 d.p. stays 2.50.",
          };
        },
      ],
    },
    {
      title: "Significant figures",
      makers: [
        (rng) => {
          const small = rng.next() < 0.5;
          const x = small
            ? rng.int(10000, 99999) / 10 ** rng.int(6, 8)
            : rng.int(100000, 9999999) / 10 ** rng.int(0, 2);
          const sf = rng.int(2, 3);
          const ans = sig(x, sf);
          return {
            prompt: `Write ${num(x, 9)} correct to ${sf} significant figures.`,
            options: options(ans, [truncSig(x, sf), sig(x, sf + 1), sig(x, sf - 1)], (k) => sig(x * (1 + k / 100), sf)),
            steps: [
              small
                ? "Zeros before the first non-zero digit are not significant."
                : "Count from the first non-zero digit.",
              `Keep ${sf} significant figures and round: ${ans}.`,
            ],
            tip: "Leading zeros never count as significant figures; zeros between digits always do.",
          };
        },
      ],
    },
    {
      title: "Approximation and estimation",
      makers: [
        (rng) => {
          const a = rng.int(21, 89) + rng.int(1, 9) / 10;
          const b = rng.int(11, 49) + rng.int(1, 9) / 10;
          const c = rng.pick([2, 3, 4, 5]) + rng.int(1, 4) / 10;
          const ra = Number(sig(a, 1));
          const rb = Number(sig(b, 1));
          const rc = Number(sig(c, 1));
          const est = (ra * rb) / rc;
          const ans = num(est, 2);
          return {
            prompt: `By rounding each number to 1 significant figure, estimate (${a} × ${b}) ÷ ${c}.`,
            options: options(ans, [num((a * b) / c, 1), num(ra * rb, 2), num(est * 10, 2)], (k) =>
              num(est + k * 10, 2),
            ),
            steps: [`${a} ≈ ${ra}, ${b} ≈ ${rb}, ${c} ≈ ${rc}.`, `(${ra} × ${rb}) ÷ ${rc} = ${ans}.`],
            tip: "Estimate first, then check your exact answer is close to it.",
          };
        },
      ],
    },
    {
      title: "Percentage and relative error",
      makers: [
        (rng) => {
          const t = rng.int(20, 80);
          const e = rng.pick([1, 2, 4, 5]);
          const m = rng.next() < 0.5 ? t + e : t - e;
          const pct = (e / t) * 100;
          const ans = `${num(pct, 2)}%`;
          return {
            prompt: `A length of ${t} cm was measured as ${m} cm. Find the percentage error, to 2 decimal places where needed.`,
            options: options(
              ans,
              [`${num((e / m) * 100, 2)}%`, `${e}%`, `${num((m / t) * 100, 2)}%`],
              (k) => `${num(pct + k, 2)}%`,
            ),
            steps: [
              `Error = |${m} − ${t}| = ${e} cm.`,
              `Percentage error = (error ÷ true value) × 100% = (${e} ÷ ${t}) × 100% = ${ans}.`,
            ],
            tip: "Always divide the error by the TRUE value, not the measured one.",
          };
        },
        (rng) => {
          const v = rng.int(21, 99) / 10;
          const pct = (0.05 / v) * 100;
          return {
            prompt: `A rod is measured as ${v.toFixed(1)} m, correct to the nearest 0.1 m. Find the percentage error, to 2 decimal places.`,
            options: options(
              `${fixed(pct, 2)}%`,
              [`${fixed((0.1 / v) * 100, 2)}%`, `${fixed(0.05 * 100, 2)}%`, `${fixed((0.5 / v) * 100, 2)}%`],
              (k) => `${fixed(pct + k / 10, 2)}%`,
            ),
            steps: [
              "To the nearest 0.1 m, the greatest possible error is half of 0.1 = 0.05 m.",
              `Percentage error = (0.05 ÷ ${v.toFixed(1)}) × 100% ≈ ${fixed(pct, 2)}%.`,
            ],
            tip: "The greatest possible error is half of the unit used for the measurement.",
          };
        },
      ],
    },
    {
      title: "Degree of accuracy",
      makers: [
        (rng) => {
          const v = rng.int(101, 999) / 10;
          const lower = rng.next() < 0.5;
          const ans = (lower ? v - 0.05 : v + 0.05).toFixed(2);
          return {
            prompt: `A mass is ${v.toFixed(1)} kg, correct to 1 decimal place. What is its ${lower ? "least" : "greatest"} possible value?`,
            options: options(
              ans,
              [
                (lower ? v + 0.05 : v - 0.05).toFixed(2),
                (lower ? v - 0.1 : v + 0.1).toFixed(1),
                (lower ? v - 0.5 : v + 0.5).toFixed(1),
              ],
              (k) => (v + (lower ? -1 : 1) * 0.01 * k).toFixed(2),
            ),
            steps: [
              "Correct to 1 d.p. means the true value is within 0.05 of it.",
              `${lower ? "Least" : "Greatest"} value = ${v.toFixed(1)} ${lower ? "−" : "+"} 0.05 = ${ans} kg.`,
            ],
          };
        },
      ],
    },
    {
      title: "Application of approximation to real-life situations",
      makers: [
        (rng) => {
          const seats = rng.pick([14, 18, 30, 45]);
          const people = seats * rng.int(3, 9) + rng.int(1, seats - 1);
          const ans = Math.ceil(people / seats);
          return {
            prompt: `${people} students are going on an excursion in buses that each carry ${seats}. How many buses are needed?`,
            options: options(String(ans), [String(ans - 1), num(people / seats, 2), String(ans + 1)], (k) =>
              String(ans + 1 + k),
            ),
            steps: [
              `${people} ÷ ${seats} = ${num(people / seats, 2)}.`,
              `${ans - 1} buses leave some students behind, so round UP: ${ans} buses.`,
            ],
            tip: "In real life, round to what makes sense: you cannot hire part of a bus.",
          };
        },
        (rng) => {
          const price = rng.pick([350, 450, 650, 750, 1200]);
          const cash = price * rng.int(4, 12) + rng.int(50, price - 50);
          const ans = Math.floor(cash / price);
          return {
            prompt: `A bag of sachet water costs ₦${commas(price)}. How many bags can be bought with ₦${commas(cash)}?`,
            options: options(String(ans), [String(ans + 1), num(cash / price, 2), String(ans - 1)], (k) =>
              String(ans + 1 + k),
            ),
            steps: [
              `${commas(cash)} ÷ ${commas(price)} = ${num(cash / price, 2)}.`,
              `The money is not enough for another full bag, so round DOWN: ${ans}.`,
            ],
          };
        },
      ],
    },
  ],
};

/** a/b fraction pieces for common ratios. */
const RATIOS = [
  { n: 1, d: 2 },
  { n: 1, d: 3 },
  { n: -1, d: 2 },
  { n: 2, d: 3 },
  { n: 1, d: 4 },
  { n: 3, d: 4 },
  { n: -1, d: 3 },
] as const;

export const SS2_SEQUENCES: SyllabusChapter = {
  n: 3,
  title: "Sequences and series",
  term: 1,
  world: "football",
  sections: [
    {
      title: "Sequences",
      makers: [
        (rng) => {
          const kind = rng.int(0, 2);
          if (kind === 0) {
            const k = rng.int(-3, 5);
            const seq = [1, 2, 3, 4, 5].map((n) => n * n + k);
            const ans = 36 + k;
            return {
              prompt: `Find the next term: ${seq.join(", ")}, …`,
              options: options(
                String(ans),
                [String(seq[4] + (seq[4] - seq[3])), String(seq[4] + 2), String(ans + 1)],
                (j) => String(ans + j + 1),
              ),
              steps: [
                `The differences are ${seq
                  .slice(1)
                  .map((v, i) => v - seq[i])
                  .join(", ")}: they go up by 2 each time.`,
                `Next difference is 11, so ${seq[4]} + 11 = ${ans}. (Rule: n² ${k >= 0 ? "+" : "−"} ${Math.abs(k)}.)`,
              ],
              tip: "If the differences are not equal, look at the differences of the differences.",
            };
          }
          const a = rng.int(2, 6);
          const b = rng.int(-5, 5);
          const n = rng.int(8, 25);
          const ans = a * n * n + b;
          return {
            prompt: `The nth term of a sequence is Tₙ = ${quad(a, 0, b, "n")}. Find T${subN(n)}.`,
            options: options(
              String(ans),
              [String(a * n + b), String((a * n) ** 2 + b), String(a * (n - 1) ** 2 + b)],
              (j) => String(ans + j),
            ),
            steps: [
              `Replace n with ${n}: ${a} × ${n}² ${b >= 0 ? "+" : "−"} ${Math.abs(b)}.`,
              `${a} × ${n * n}${term(b)} = ${ans}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Series",
      makers: [
        (rng) => {
          const kind = rng.int(0, 2);
          if (kind === 0) {
            const a = rng.int(1, 9);
            const d = rng.int(2, 7);
            const n = rng.int(4, 6);
            const terms = Array.from({ length: n }, (_, i) => a + i * d);
            const sum = terms.reduce((x, y) => x + y, 0);
            return {
              prompt: `Write the first ${n} terms of the sequence ${terms.slice(0, 3).join(", ")}, … as a series and find its sum.`,
              options: options(
                `${terms.join(" + ")} = ${sum}`,
                [
                  `${terms.join(", ")} = ${sum}`,
                  `${terms.join(" + ")} = ${sum + terms[n - 1] + d}`,
                  `${terms.slice(0, n - 1).join(" + ")} = ${sum - terms[n - 1]}`,
                ],
                (k) => `${terms.join(" + ")} = ${sum + k}`,
              ),
              steps: [
                "A sequence is a list of terms; a series is the SUM of the terms of a sequence.",
                `The common difference is ${d}, so the first ${n} terms are ${terms.join(", ")}.`,
                `Series: ${terms.join(" + ")} = ${sum}.`,
              ],
            };
          }
          if (kind === 1) {
            const p = rng.int(1, 4);
            const q = rng.int(1, 6);
            const n = rng.int(3, 8);
            const S = (m: number) => p * m * m + q * m;
            const t = S(n) - S(n - 1);
            return {
              prompt: `The sum of the first n terms of a series is Sₙ = ${p === 1 ? "" : p}n² + ${q === 1 ? "" : q}n. Find the ${n}th term.`,
              options: options(String(t), [String(S(n)), String(S(n - 1)), String(t + 2 * p)], (k) => String(t + k)),
              steps: [
                `The ${n}th term = S${"₀₁₂₃₄₅₆₇₈₉"[n]} − S${"₀₁₂₃₄₅₆₇₈₉"[n - 1]} (sum of ${n} terms minus sum of ${n - 1} terms).`,
                `S${"₀₁₂₃₄₅₆₇₈₉"[n]} = ${p} × ${n * n} + ${q} × ${n} = ${S(n)}; S${"₀₁₂₃₄₅₆₇₈₉"[n - 1]} = ${p} × ${(n - 1) ** 2} + ${q} × ${n - 1} = ${S(n - 1)}.`,
                `T${"₀₁₂₃₄₅₆₇₈₉"[n]} = ${S(n)} − ${S(n - 1)} = ${t}.`,
              ],
              tip: "Any term of a series is Tₙ = Sₙ − Sₙ₋₁.",
            };
          }
          const n = rng.int(3, 6);
          const pw = rng.pick([2, 3] as const);
          const terms = Array.from({ length: n }, (_, i) => (i + 1) ** pw);
          const sum = terms.reduce((x, y) => x + y, 0);
          return {
            prompt: `Evaluate Σ r${pw === 2 ? "²" : "³"} from r = 1 to r = ${n}.`,
            options: options(String(sum), [String(terms[n - 1]), String(sum - terms[n - 1]), String((n * (n + 1)) / 2)], (k) => String(sum + k)),
            steps: [
              "Σ means 'add up': put r = 1, 2, 3, … into the expression and add the results.",
              `${terms.map((v, i) => `${i + 1}${pw === 2 ? "²" : "³"}`).join(" + ")} = ${terms.join(" + ")} = ${sum}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Arithmetic progression (AP)",
      makers: [
        (rng) => {
          const a = rng.int(-10, 20);
          const d = nonZero(rng, -6, 9);
          const seq = [0, 1, 2, 3].map((i) => signed(a + i * d));
          return {
            prompt: `Find the common difference of the A.P. ${seq.join(", ")}, …`,
            options: options(signed(d), [signed(-d), signed(a), signed(a + d)], (k) => signed(d + k)),
            steps: [
              "Common difference d = second term − first term.",
              `d = ${signed(a + d)} − (${signed(a)}) = ${signed(d)}.`,
            ],
            tip: "d can be negative: subtract in the right order (later term − earlier term).",
          };
        },
      ],
    },
    {
      title: "The nth term of an arithmetic progression",
      makers: [
        (rng) => {
          const a = rng.int(-5, 15);
          const d = nonZero(rng, -4, 7);
          const n = rng.int(10, 40);
          const ans = a + (n - 1) * d;
          return {
            prompt: `Find the ${ordinal(n)} term of the A.P. ${[0, 1, 2].map((i) => signed(a + i * d)).join(", ")}, …`,
            options: options(signed(ans), [signed(a + n * d), signed(n * d), signed(a + (n - 2) * d)], (k) =>
              signed(ans + k * d),
            ),
            steps: [
              `Tₙ = a + (n − 1)d with a = ${signed(a)}, d = ${signed(d)}, n = ${n}.`,
              `T${subN(n)} = ${signed(a)} + ${n - 1} × (${signed(d)}) = ${signed(ans)}.`,
            ],
            tip: "It is (n − 1)d, not nd: the first term has had no difference added yet.",
          };
        },
        (rng) => {
          const a = rng.int(1, 12);
          const d = rng.int(2, 7);
          const n = rng.int(12, 40);
          const t = a + (n - 1) * d;
          return {
            prompt: `Which term of the A.P. ${a}, ${a + d}, ${a + 2 * d}, … is ${t}?`,
            options: options(
              `the ${ordinal(n)}`,
              [`the ${ordinal(n - 1)}`, `the ${ordinal(n + 1)}`, `the ${ordinal(Math.round(t / d))}`],
              (k) => `the ${ordinal(n + 1 + k)}`,
            ),
            steps: [`${a} + (n − 1) × ${d} = ${t}.`, `(n − 1) × ${d} = ${t - a}, so n − 1 = ${n - 1} and n = ${n}.`],
          };
        },
      ],
    },
    {
      title: "Sum of terms of an AP",
      makers: [
        (rng) => {
          const a = rng.int(-5, 12);
          const d = nonZero(rng, -3, 6);
          const n = rng.int(10, 30);
          const s = (n / 2) * (2 * a + (n - 1) * d);
          return {
            prompt: `Find the sum of the first ${n} terms of the A.P. ${[0, 1, 2].map((i) => signed(a + i * d)).join(", ")}, …`,
            options: options(
              signed(s),
              [
                signed(n * (2 * a + (n - 1) * d)),
                signed((n / 2) * (a + (n - 1) * d)),
                signed((n / 2) * (2 * a + n * d)),
              ],
              (k) => signed(s + k * n),
            ),
            steps: [
              `Sₙ = n/2 [2a + (n − 1)d] with a = ${signed(a)}, d = ${signed(d)}.`,
              `S${subN(n)} = ${n}/2 × [${2 * a} + ${n - 1} × (${signed(d)})] = ${n / 2} × ${2 * a + (n - 1) * d} = ${signed(s)}.`,
            ],
            tip: "If you know the last term l, Sₙ = n/2 (a + l) is quicker.",
          };
        },
      ],
    },
    {
      title: "Geometric progression (GP)",
      makers: [
        (rng) => {
          const a = rng.int(1, 9) * rng.pick([1, -1]);
          const r = rng.pick([2, 3, -2, -3, 4]);
          const seq = [0, 1, 2, 3].map((i) => signed(a * r ** i));
          return {
            prompt: `Find the common ratio of the G.P. ${seq.join(", ")}, …`,
            options: options(signed(r), [signed(-r), frac(1, r), signed(a * r - a)], (k) => signed(r + k)),
            steps: [
              "Common ratio r = second term ÷ first term.",
              `r = ${signed(a * r)} ÷ (${signed(a)}) = ${signed(r)}.`,
            ],
            tip: "Check by dividing the third term by the second: it must give the same r.",
          };
        },
        (rng) => {
          const g = rng.int(2, 12);
          const r = rng.pick([2, 3, 4]);
          const x = g / r;
          const y = g * r;
          if (!Number.isInteger(x)) return gpMean(rng);
          return {
            prompt: `${x}, k, ${y} are consecutive terms of a G.P. Find k (k > 0).`,
            options: options(String(g), [String((x + y) / 2), String(x * y), String(y - x)], (j) => String(g + j)),
            steps: [
              "In a G.P., k ÷ first = last ÷ k, so k² = first × last.",
              `k² = ${x} × ${y} = ${x * y}, so k = ${g}.`,
            ],
            tip: "Geometric mean of a and b is √(ab); arithmetic mean is (a + b)/2.",
          };
        },
      ],
    },
    {
      title: "The nth term of a GP",
      makers: [
        (rng) => {
          const a = rng.int(1, 5);
          const r = rng.pick([2, 3, -2]);
          const n = rng.int(5, 8);
          const ans = a * r ** (n - 1);
          return {
            prompt: `Find the ${ordinal(n)} term of the G.P. ${[0, 1, 2].map((i) => signed(a * r ** i)).join(", ")}, …`,
            options: options(
              signed(ans),
              [signed(a * r ** n), signed((a * r) ** (n - 1)), signed(a + (n - 1) * r)],
              (k) => signed(ans * (k + 1) + k),
            ),
            steps: [
              `Tₙ = arⁿ⁻¹ with a = ${a}, r = ${signed(r)}.`,
              `T${subN(n)} = ${a} × (${signed(r)})${sup(n - 1)} = ${signed(ans)}.`,
            ],
            tip: "Raise only r to the power, not a × r.",
          };
        },
      ],
    },
    {
      title: "Sum of a GP",
      makers: [
        (rng) => {
          const a = rng.int(1, 6);
          const r = rng.pick([2, 3]);
          const n = rng.int(4, 8);
          const s = (a * (r ** n - 1)) / (r - 1);
          return {
            prompt: `Find the sum of the first ${n} terms of the G.P. ${a}, ${a * r}, ${a * r * r}, …`,
            options: options(
              commas(s),
              [commas(a * r ** (n - 1)), commas((a * (r ** (n + 1) - 1)) / (r - 1)), commas(a * (r ** n - 1))],
              (k) => commas(s + k),
            ),
            steps: [
              `Sₙ = a(rⁿ − 1) ÷ (r − 1) for r > 1.`,
              `S${subN(n)} = ${a}(${r}${sup(n)} − 1) ÷ ${r - 1} = ${a} × ${r ** n - 1} ÷ ${r - 1} = ${commas(s)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "The sum of a GP to infinity",
      makers: [
        (rng) => {
          const rr = rng.pick(RATIOS);
          const a = rr.d * rng.int(2, 9);
          const s = frac(a * rr.d, rr.d - rr.n);
          const second = frac(a * rr.n, rr.d);
          return {
            prompt: `Find the sum to infinity of the G.P. ${a}, ${second}, …`,
            options: options(s, [frac(a * rr.d, rr.d + rr.n), frac(a * rr.n, rr.d - rr.n), String(a * 2)], (k) =>
              frac(a * rr.d + k, rr.d - rr.n),
            ),
            steps: [
              `a = ${a}, r = ${second} ÷ ${a} = ${frac(rr.n, rr.d)}. Since −1 < r < 1, the sum to infinity exists.`,
              `S∞ = a ÷ (1 − r) = ${a} ÷ (1 − ${rr.n < 0 ? `(${frac(rr.n, rr.d)})` : frac(rr.n, rr.d)}) = ${a} ÷ ${frac(rr.d - rr.n, rr.d)} = ${s}.`,
            ],
            tip: "With a negative ratio, 1 − r becomes 1 + |r|: watch the sign.",
          };
        },
      ],
    },
  ],
};

function gpMean(rng: Rng) {
  const x = rng.int(2, 6);
  const r = rng.pick([2, 3]);
  const g = x * r;
  const y = g * r;
  return {
    prompt: `${x}, k, ${y} are consecutive terms of a G.P. Find k (k > 0).`,
    options: options(String(g), [String((x + y) / 2), String(x * y), String(y - x)], (j) => String(g + j)),
    steps: ["In a G.P., k ÷ first = last ÷ k, so k² = first × last.", `k² = ${x} × ${y} = ${x * y}, so k = ${g}.`],
    tip: "Geometric mean of a and b is √(ab); arithmetic mean is (a + b)/2.",
  } as const;
}

const SUBS = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
const subN = (n: number) =>
  String(n)
    .split("")
    .map((d) => SUBS[Number(d)])
    .join("");

function ordinal(n: number): string {
  const s = n % 100;
  if (s >= 11 && s <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

/** (px + q)(rx + s) expanded coefficients. */
const expand = (p: number, q: number, r: number, s: number) => [p * r, p * s + q * r, q * s] as const;

export const SS2_QUADRATICS: SyllabusChapter = {
  n: 4,
  title: "Quadratic equations",
  term: 1,
  world: "football",
  sections: [
    {
      title: "Factorisation of perfect squares",
      makers: [
        (rng) => {
          const p = rng.int(1, 4);
          let q = nonZero(rng, -9, 9);
          while (gcd(p, q) !== 1) q += q > 0 ? 1 : -1;
          const [a, b, c] = expand(p, q, p, q);
          const f = `(${lin(p, q)})²`;
          return {
            prompt: `Factorise ${quad(a, b, c)} completely.`,
            options: options(
              f,
              [`(${lin(p, -q)})²`, `(${lin(p, q)})(${lin(p, -q)})`, `(${lin(a, c)})²`],
              (k) => `(${lin(p, q + k)})²`,
            ),
            steps: [
              `${a === 1 ? "x²" : `${a}x²`} = (${lead(p, "x")})² and ${c} = (${signed(Math.abs(q))})².`,
              `The middle term ${signed(b)}x = 2 × ${lead(p, "x")} × (${signed(q)}), so it is a perfect square: ${f}.`,
            ],
            tip: "A perfect square: first and last terms are squares, and the middle term is twice their product.",
          };
        },
      ],
    },
    {
      title: "Making quadratic expressions into perfect squares",
      makers: [
        (rng) => {
          const b = nonZero(rng, -12, 12);
          const ans = frac(b * b, 4);
          return {
            prompt: `What must be added to x²${term(b, "x")} to make it a perfect square?`,
            options: options(ans, [frac(b, 2), String(b * b), frac(b * b, 2)], (k) => frac(b * b + 4 * k, 4)),
            steps: [
              "Add (half the coefficient of x)².",
              `(${frac(b, 2)})² = ${ans}. Then x²${term(b, "x")} + ${ans} = (x ${b > 0 ? "+" : "−"} ${frac(Math.abs(b), 2)})².`,
            ],
            tip: "Halve the x-coefficient, then square it.",
          };
        },
      ],
    },
    {
      title: "Solving quadratic equations by completing the square",
      makers: [
        (rng) => {
          const h = nonZero(rng, -6, 6);
          const k = rng.pick([1, 4, 9, 16, 25]);
          const b = -2 * h;
          const c = h * h - k;
          return {
            prompt: `Writing x²${term(b, "x")}${term(c)} = 0 in the form (x + p)² = q, what is q?`,
            options: options(String(k), [String(h * h), String(-c), String(k + 2 * h * h)], (j) => String(k + j)),
            steps: [
              `Move the constant: x²${term(b, "x")} = ${signed(-c)}.`,
              `Add (${frac(b, 2)})² = ${h * h} to both sides: (x${term(-h)})² = ${signed(-c)} + ${h * h} = ${k}.`,
              `So x${term(-h)} = ±${Math.sqrt(k)}, giving ${rootsText(h - Math.sqrt(k), h + Math.sqrt(k))}.`,
            ],
            tip: "Whatever you add to the left side, add to the right side too.",
          };
        },
      ],
    },
    {
      title: "Quadratic equations with irrational roots",
      makers: [
        (rng) => {
          let b = 0;
          let c = 0;
          let disc = 0;
          for (let i = 0; i < 20; i++) {
            b = nonZero(rng, -7, 7);
            c = nonZero(rng, -6, 6);
            disc = b * b - 4 * c;
            if (disc > 0 && !Number.isInteger(Math.sqrt(disc))) break;
          }
          const r1 = (-b - Math.sqrt(disc)) / 2;
          const r2 = (-b + Math.sqrt(disc)) / 2;
          const ans = rootsText(fixed(r1, 2), fixed(r2, 2));
          const wrong1 = rootsText(fixed((b - Math.sqrt(disc)) / 2, 2), fixed((b + Math.sqrt(disc)) / 2, 2));
          const d2 = b * b + 4 * c;
          const wrong2 =
            d2 > 0
              ? rootsText(fixed((-b - Math.sqrt(d2)) / 2, 2), fixed((-b + Math.sqrt(d2)) / 2, 2))
              : rootsText(fixed(r1 - 1, 2), fixed(r2 + 1, 2));
          return {
            prompt: `Solve x²${term(b, "x")}${term(c)} = 0, giving your answers to 2 decimal places.`,
            options: options(
              ans,
              [wrong1, wrong2, rootsText(fixed(-b - Math.sqrt(disc), 2), fixed(-b + Math.sqrt(disc), 2))],
              (k) => rootsText(fixed(r1 - k / 10, 2), fixed(r2 + k / 10, 2)),
            ),
            steps: [
              `a = 1, b = ${signed(b)}, c = ${signed(c)}. b² − 4ac = ${b * b} − (${4 * c}) = ${disc}, not a perfect square, so the roots are irrational.`,
              `x = (${signed(-b)} ± √${disc}) ÷ 2 = (${signed(-b)} ± ${fixed(Math.sqrt(disc), 4)}) ÷ 2.`,
              `${ans}.`,
            ],
            tip: "Keep √(b² − 4ac) to 4 d.p. and round only at the very end.",
          };
        },
      ],
    },
    {
      title: "The quadratic formula",
      makers: [
        (rng) => {
          const p = rng.pick([1, 2, 3]);
          const q = nonZero(rng, -7, 7);
          const r = 1;
          let s = nonZero(rng, -7, 7);
          while (s * p === -q || s * p === q) s = nonZero(rng, -7, 7);
          const [a, b, c] = expand(p, q, r, s);
          const roots = [-q / p, -s / r].sort((x, y) => x - y);
          const text = (v: number) => (Number.isInteger(v) ? signed(v) : frac(-q, p));
          const ans = rootsText(text(roots[0]), text(roots[1]));
          return {
            prompt: `Use the formula to solve ${quad(a, b, c)} = 0.`,
            options: options(
              ans,
              [
                rootsText(signed(-roots[1]), signed(-roots[0])),
                rootsText(signed(q), signed(s)),
                rootsText(text(roots[0] * 2), text(roots[1] * 2)),
              ],
              (k) => rootsText(signed(roots[0] - k), signed(roots[1] + k)),
            ),
            steps: [
              `x = [−b ± √(b² − 4ac)] ÷ 2a with a = ${a}, b = ${signed(b)}, c = ${signed(c)}.`,
              `b² − 4ac = ${b * b} − (${signed(4 * a * c)}) = ${b * b - 4 * a * c}, whose square root is ${Math.sqrt(b * b - 4 * a * c)}.`,
              `x = (${signed(-b)} ± ${Math.sqrt(b * b - 4 * a * c)}) ÷ ${2 * a}: ${ans}.`,
            ],
            tip: "Write down a, b and c with their signs before substituting.",
          };
        },
      ],
    },
    {
      title: "Deriving quadratic equations from the sum and product of roots",
      makers: [
        (rng) => {
          const r1 = nonZero(rng, -8, 8);
          let r2 = nonZero(rng, -8, 8);
          if (r2 === r1) r2 = r1 === 8 ? -3 : r1 + 1 || 2;
          const sum = r1 + r2;
          const prod = r1 * r2;
          return {
            prompt: `Find the quadratic equation whose roots are ${signed(r1)} and ${signed(r2)}.`,
            options: options(
              `${quad(1, -sum, prod)} = 0`,
              [`${quad(1, sum, prod)} = 0`, `${quad(1, -sum, -prod)} = 0`, `${quad(1, sum, -prod)} = 0`],
              (k) => `${quad(1, -sum, prod + k)} = 0`,
            ),
            steps: [
              `Sum = ${signed(sum)}, product = ${signed(prod)}.`,
              `x² − (sum)x + (product) = 0 gives ${quad(1, -sum, prod)} = 0.`,
            ],
            tip: "x² − (sum of roots)x + (product of roots) = 0. Note the minus before the sum.",
          };
        },
        (rng) => {
          const a = rng.pick([1, 2, 3, 4]);
          const b = nonZero(rng, -12, 12);
          const c = nonZero(rng, -12, 12);
          return {
            prompt: `For ${quad(a, b, c)} = 0, find the sum and product of the roots.`,
            options: options(
              `sum ${frac(-b, a)}, product ${frac(c, a)}`,
              [
                `sum ${frac(b, a)}, product ${frac(c, a)}`,
                `sum ${frac(-b, a)}, product ${frac(-c, a)}`,
                `sum ${frac(c, a)}, product ${frac(-b, a)}`,
              ],
              (k) => `sum ${frac(-b + k, a)}, product ${frac(c, a)}`,
            ),
            steps: [`Sum of roots = −b/a = ${frac(-b, a)}.`, `Product of roots = c/a = ${frac(c, a)}.`],
            tip: "Sum = −b/a, product = c/a. No need to solve the equation.",
          };
        },
      ],
    },
    {
      title: "Word problems leading to quadratic equations",
      makers: [
        (rng) => {
          const w = rng.int(3, 15);
          const k = rng.int(2, 8);
          const area = w * (w + k);
          return {
            prompt: `A rectangular plot is ${k} m longer than it is wide. Its area is ${area} m². Find its width.`,
            options: options(
              `${w} m`,
              [`${w + k} m`, `${area / k} m`, `${Math.round(Math.sqrt(area))} m`],
              (j) => `${w + j + 1} m`,
            ),
            steps: [
              `Let the width be x m, so x(x + ${k}) = ${area}.`,
              `x² + ${k}x − ${area} = 0 factorises as (x − ${w})(x + ${w + k}) = 0.`,
              `A width cannot be negative, so x = ${w} m.`,
            ],
            tip: "Reject the negative root when the unknown is a length, age or count.",
          };
        },
        (rng) => {
          const n = rng.int(4, 20);
          const p = n * (n + 1);
          return {
            prompt: `The product of two consecutive positive whole numbers is ${p}. Find the smaller number.`,
            options: options(String(n), [String(n + 1), String(p / 2), String(n - 1)], (j) => String(n + 2 + j)),
            steps: [
              `Let the numbers be x and x + 1: x(x + 1) = ${p}.`,
              `x² + x − ${p} = 0 gives (x − ${n})(x + ${n + 1}) = 0, so x = ${n}.`,
            ],
          };
        },
      ],
    },
  ],
};

export const SS2_SIMULTANEOUS: SyllabusChapter = {
  n: 5,
  title: "Simultaneous linear and quadratic equations",
  term: 1,
  world: "football",
  sections: [
    {
      title: "Simultaneous linear equations",
      makers: [
        (rng) => {
          const x = rng.int(-6, 8);
          const y = rng.int(-6, 8);
          const a1 = nonZero(rng, -4, 5);
          const b1 = nonZero(rng, -4, 5);
          let a2 = nonZero(rng, -4, 5);
          const b2 = nonZero(rng, -4, 5);
          while (a1 * b2 === a2 * b1 || a2 === 0) a2 += 1;
          const c1 = a1 * x + b1 * y;
          const c2 = a2 * x + b2 * y;
          return {
            prompt: `Solve: ${lin(a1, 0)}${term(b1, "y")} = ${signed(c1)} and ${lin(a2, 0)}${term(b2, "y")} = ${signed(c2)}.`,
            options: options(
              `x = ${signed(x)}, y = ${signed(y)}`,
              [
                `x = ${signed(y)}, y = ${signed(x)}`,
                `x = ${signed(-x)}, y = ${signed(y)}`,
                `x = ${signed(x)}, y = ${signed(-y)}`,
              ],
              (k) => `x = ${signed(x + k)}, y = ${signed(y - k)}`,
            ),
            steps: [
              `Make the x-terms match: multiply the first equation by ${signed(a2)} and the second by ${signed(a1)}.`,
              `Subtract: (${signed(b1 * a2)} − (${signed(b2 * a1)}))y = ${signed(c1 * a2)} − (${signed(c2 * a1)}), so ${signed(b1 * a2 - b2 * a1)}y = ${signed(c1 * a2 - c2 * a1)} and y = ${signed(y)}.`,
              `Substitute y = ${signed(y)} into the first equation to get x = ${signed(x)}. Check in the second: ${signed(a2 * x + b2 * y)} = ${signed(c2)} ✓.`,
            ],
            tip: "Always check your pair in BOTH equations.",
          };
        },
      ],
    },
    {
      title: "Simultaneous linear and quadratic equations",
      makers: [
        (rng) => {
          let r1 = rng.int(-4, 4);
          let r2 = rng.int(-4, 4);
          if (r1 === r2) r2 = r1 + rng.int(1, 3);
          if (r1 > r2) [r1, r2] = [r2, r1];
          const m = nonZero(rng, -3, 3);
          const c = rng.int(-5, 5);
          // x² + bx + c2 − (mx + c) = (x − r1)(x − r2)
          const b = m - (r1 + r2);
          const c2 = c + r1 * r2;
          const y1 = m * r1 + c;
          const y2 = m * r2 + c;
          const ans = `(${signed(r1)}, ${signed(y1)}) and (${signed(r2)}, ${signed(y2)})`;
          return {
            prompt: `Solve simultaneously: y = ${lin(m, c)} and y = ${quad(1, b, c2)}.`,
            options: options(
              ans,
              [
                `(${signed(-r1)}, ${signed(m * -r1 + c)}) and (${signed(-r2)}, ${signed(m * -r2 + c)})`,
                `(${signed(y1)}, ${signed(r1)}) and (${signed(y2)}, ${signed(r2)})`,
                `(${signed(r1)}, ${signed(y2)}) and (${signed(r2)}, ${signed(y1)})`,
              ],
              (k) => `(${signed(r1 + k)}, ${signed(y1)}) and (${signed(r2 + k)}, ${signed(y2)})`,
            ),
            steps: [
              `Set them equal: ${quad(1, b, c2)} = ${lin(m, c)}.`,
              `${quad(1, b - m, c2 - c)} = 0, which factorises to give x = ${signed(r1)} or x = ${signed(r2)}.`,
              `Put each x into the LINEAR equation: y = ${signed(y1)} and y = ${signed(y2)}.`,
            ],
            tip: "Substitute the linear equation into the quadratic, then use the linear one to find y.",
          };
        },
      ],
    },
    {
      title: "Graphical solution of simultaneous linear and quadratic equations",
      makers: [
        (rng) => {
          let b = 0;
          let c = 0;
          let m = 1;
          let k = 0;
          for (let i = 0; i < 30; i++) {
            b = rng.int(-4, 4);
            c = rng.int(-6, 6);
            m = nonZero(rng, -3, 3);
            k = rng.int(-5, 5);
            if ((b - m) ** 2 - 4 * (c - k) > 0 && c !== k) break;
          }
          return {
            prompt: `The graphs of y = ${quad(1, b, c)} and y = ${lin(m, k)} are drawn on the same axes. The x-values where they cross are the roots of which equation?`,
            options: options(
              `${quad(1, b - m, c - k)} = 0`,
              [`${quad(1, b + m, c + k)} = 0`, `${quad(1, b, c)} = 0`, `${quad(1, b - m, c + k)} = 0`],
              (j) => `${quad(1, b - m + j, c - k)} = 0`,
            ),
            steps: [
              "Where the graphs cross, both y-values are equal.",
              `${quad(1, b, c)} = ${lin(m, k)}, so ${quad(1, b - m, c - k)} = 0.`,
            ],
            tip: "To find which line to draw, subtract the equation you are given from the curve's equation.",
          };
        },
      ],
    },
    {
      title: "Word problems involving simultaneous linear and quadratic equations",
      makers: [
        (rng) => {
          const a = rng.int(2, 12);
          const b = a + rng.int(1, 9);
          return {
            prompt: `Two positive numbers have a sum of ${a + b} and a product of ${a * b}. Find the numbers.`,
            options: options(
              `${a} and ${b}`,
              [`${a + 1} and ${b - 1}`, `${a - 1} and ${b + 1}`, `${b - a} and ${a + b}`],
              (k) => `${a + k + 1} and ${b - k - 1}`,
            ),
            steps: [
              `x + y = ${a + b} and xy = ${a * b}. Put y = ${a + b} − x into xy = ${a * b}.`,
              `x(${a + b} − x) = ${a * b} gives x² − ${a + b}x + ${a * b} = 0, so x = ${a} or ${b}.`,
            ],
          };
        },
        (rng) => {
          const w = rng.int(3, 12);
          const l = w + rng.int(1, 10);
          return {
            prompt: `A rectangle has perimeter ${2 * (l + w)} cm and area ${l * w} cm². Find its length.`,
            options: options(`${l} cm`, [`${w} cm`, `${l + w} cm`, `${(l * w) / 2} cm`], (k) => `${l + k + 1} cm`),
            steps: [
              `2(l + w) = ${2 * (l + w)} gives l + w = ${l + w}; lw = ${l * w}.`,
              `So l and w are the roots of t² − ${l + w}t + ${l * w} = 0: ${w} and ${l}. The length is the longer side, ${l} cm.`,
            ],
          };
        },
      ],
    },
  ],
};

export const SS2_GRADIENT: SyllabusChapter = {
  n: 6,
  title: "Gradient of a curve",
  term: 1,
  world: "motor-park",
  sections: [
    {
      title: "Straight line graph",
      makers: [
        (rng) => {
          const xi = nonZero(rng, -6, 6);
          const yi = nonZero(rng, -6, 6);
          // x/xi + y/yi = 1, cleared of fractions: yi·x + xi·y = xi·yi.
          return interceptQ(yi, xi, xi * yi);
        },
      ],
    },
    {
      title: "Gradient of a straight line",
      makers: [
        (rng) => {
          const x1 = rng.int(-6, 6);
          const y1 = rng.int(-6, 6);
          let x2 = rng.int(-6, 6);
          if (x2 === x1) x2 = x1 + 3;
          const y2 = rng.int(-6, 6);
          const m = frac(y2 - y1, x2 - x1);
          return {
            prompt: `Find the gradient of the line joining (${signed(x1)}, ${signed(y1)}) and (${signed(x2)}, ${signed(y2)}).`,
            figure: coordFigure({
              points: [
                { name: "A", at: [x1, y1], tag: `(${signed(x1)}, ${signed(y1)})` },
                { name: "B", at: [x2, y2], tag: `(${signed(x2)}, ${signed(y2)})` },
              ],
              segments: [{ a: "A", b: "B", tone: "adire" }],
              slope: { from: [x1, y1], run: x2 - x1, m: (y2 - y1) / (x2 - x1) },
              alt: "Two points with the rise and run between them.",
            }),
            options: options(
              m,
              [frac(x2 - x1, y2 - y1 || 1), frac(y2 + y1, x2 + x1 || 1), frac(-(y2 - y1), x2 - x1)],
              (k) => frac(y2 - y1 + k, x2 - x1),
            ),
            steps: [
              "m = (y₂ − y₁) ÷ (x₂ − x₁).",
              `m = (${signed(y2)} − ${y1 < 0 ? `(${signed(y1)})` : y1}) ÷ (${signed(x2)} − ${x1 < 0 ? `(${signed(x1)})` : x1}) = ${signed(y2 - y1)} ÷ ${signed(x2 - x1)} = ${m}.`,
            ],
            tip: "Change in y over change in x, both in the same order.",
          };
        },
        (rng) => {
          const a = nonZero(rng, -6, 6);
          const b = nonZero(rng, -6, 6);
          const c = rng.int(-9, 9);
          return {
            prompt: `Find the gradient of the line ${lin(a, 0)}${term(b, "y")}${term(c)} = 0.`,
            figure: coordFigure({
              lines: [{ m: -a / b, c: -c / b }],
              slope: { from: [0, -c / b], run: 1, m: -a / b },
              alt: "The line with a rise-over-run triangle at the y-axis.",
            }),
            options: options(frac(-a, b), [frac(a, b), frac(-b, a), frac(-c, b)], (k) => frac(-a + k, b)),
            steps: [
              `Make y the subject: ${lead(b, "y")} = ${lin(-a, -c)}.`,
              `y = ${frac(-a, b)}x + …, so the gradient is ${frac(-a, b)}.`,
            ],
            tip: "For ax + by + c = 0, the gradient is −a/b.",
          };
        },
      ],
    },
    {
      title: "Equation of a straight line",
      makers: [
        (rng) => {
          const m = nonZero(rng, -4, 4);
          const x1 = rng.int(-5, 5);
          const y1 = rng.int(-5, 5);
          const c = y1 - m * x1;
          return {
            prompt: `Find the equation of the line with gradient ${signed(m)} passing through (${signed(x1)}, ${signed(y1)}).`,
            options: options(
              `y = ${lin(m, c)}`,
              [`y = ${lin(m, y1 + m * x1)}`, `y = ${lin(-m, c)}`, `y = ${lin(m, -c)}`],
              (k) => `y = ${lin(m, c + k)}`,
            ),
            steps: [
              `y − y₁ = m(x − x₁): y − (${signed(y1)}) = ${signed(m)}(x − (${signed(x1)})).`,
              `Expand and tidy: y = ${lin(m, c)}.`,
            ],
          };
        },
        (rng) => {
          const x1 = rng.int(-4, 4);
          const m = nonZero(rng, -3, 3);
          const c = rng.int(-5, 5);
          const x2 = x1 + rng.int(1, 4);
          const y1 = m * x1 + c;
          const y2 = m * x2 + c;
          return {
            prompt: `Find the equation of the line through (${signed(x1)}, ${signed(y1)}) and (${signed(x2)}, ${signed(y2)}).`,
            options: options(
              `y = ${lin(m, c)}`,
              [`y = ${lin(-m, c)}`, `y = ${lin(m, -c)}`, `y = ${lin(c || 1, m)}`],
              (k) => `y = ${lin(m, c + k)}`,
            ),
            steps: [
              `Gradient m = (${signed(y2)} − (${signed(y1)})) ÷ (${x2 - x1}) = ${signed(m)}.`,
              `Use one point: ${signed(y1)} = ${signed(m)} × (${signed(x1)}) + c gives c = ${signed(c)}. So y = ${lin(m, c)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Gradient of a curve at a given point",
      makers: [
        (rng) => {
          const x1 = rng.int(-3, 2);
          const x2 = x1 + rng.int(2, 5);
          const m = nonZero(rng, -5, 6);
          const y1 = rng.int(-8, 8);
          const y2 = y1 + m * (x2 - x1);
          return {
            prompt: `A tangent is drawn to a curve at point P. The tangent passes through (${signed(x1)}, ${signed(y1)}) and (${signed(x2)}, ${signed(y2)}). Find the gradient of the curve at P.`,
            options: options(signed(m), [signed(-m), frac(x2 - x1, y2 - y1), signed(y2 - y1)], (k) => signed(m + k)),
            steps: [
              "The gradient of a curve at a point equals the gradient of the tangent there.",
              `(${signed(y2)} − (${signed(y1)})) ÷ (${signed(x2)} − (${signed(x1)})) = ${signed(y2 - y1)} ÷ ${x2 - x1} = ${signed(m)}.`,
            ],
            tip: "Pick two points far apart on your tangent: the gradient comes out more accurate.",
          };
        },
        () => ({
          prompt: "What is the gradient of a curve at its turning point (maximum or minimum)?",
          options: ["0", "1", "It cannot be found", "−1"],
          steps: ["At a turning point the tangent is horizontal.", "A horizontal line has gradient 0."],
        }),
      ],
    },
  ],
};

function interceptQ(a: number, b: number, c: number) {
  const xi = c / a;
  const yi = c / b;
  const xt = Number.isInteger(xi) ? signed(xi) : frac(c, a);
  const yt = Number.isInteger(yi) ? signed(yi) : frac(c, b);
  return {
    prompt: `Find the x- and y-intercepts of ${lin(a, 0)}${term(b, "y")} = ${signed(c)}.`,
    options: options(
      `x-intercept ${xt}, y-intercept ${yt}`,
      [
        `x-intercept ${yt}, y-intercept ${xt}`,
        `x-intercept ${frac(a, c || 1)}, y-intercept ${frac(b, c || 1)}`,
        `x-intercept ${frac(-c, a)}, y-intercept ${frac(-c, b)}`,
      ],
      (k) => `x-intercept ${frac(c + k, a)}, y-intercept ${yt}`,
    ),
    steps: [
      `x-intercept: put y = 0, so ${lead(a, "x")} = ${signed(c)} and x = ${xt}.`,
      `y-intercept: put x = 0, so ${lead(b, "y")} = ${signed(c)} and y = ${yt}.`,
    ],
    tip: "To find where a line cuts an axis, set the OTHER variable to 0.",
  } as const;
}

/** Cut off (not round) to sf significant figures: the classic slip. */
function truncSig(x: number, sf: number): string {
  const p = Math.floor(Math.log10(x));
  const unit = 10 ** (p - sf + 1);
  const t = Math.floor(x / unit) * unit;
  return sig(t, sf) === sig(x, sf) ? sig(t + unit, sf) : sig(t, sf);
}
