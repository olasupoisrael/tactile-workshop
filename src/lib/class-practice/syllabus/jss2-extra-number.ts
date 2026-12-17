// src/lib/class-practice/syllabus/jss2-extra-number.ts
// More kinds of question for JSS 2 Chapters 1–11 (standard form, factors,
// squares and roots, percentages and ratio, household and business
// arithmetic, approximation, directed numbers, everyday tables, algebra,
// equations), so every section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, gcd, lin, nonZero, num, options, signed, sig, sup, term } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const naira = (x: number) => `₦${commas(Math.round(x * 100) / 100)}`;
const std = (a: number, n: number) => `${num(a)} × 10${sup(n)}`;

// ---------- Chapter 1: Standard form ----------

const ch1: ExtraMakers = {
  "1|Powers of ten": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      return {
        prompt: `Simplify 10${sup(a)} × 10${sup(b)}, giving the answer as a power of 10.`,
        options: options(`10${sup(a + b)}`, [`10${sup(a * b)}`, `100${sup(a + b)}`, `10${sup(Math.abs(a - b) || 1)}`], (k) => `10${sup(a + b + k)}`),
        steps: ["Multiplying powers of the same base: add the indices.", `10${sup(a)} × 10${sup(b)} = 10${sup(a + b)}.`],
      };
    },
  ],
  "1|Standard form of large and small numbers": [
    (rng) => {
      const a = rng.int(11, 99) / 10;
      const n = rng.int(3, 7);
      const big = rng.next() < 0.5;
      const val = big ? a * 10 ** n : a / 10 ** n;
      const text = big ? commas(Math.round(val)) : val.toFixed(n + 1).replace(/0+$/, "");
      return {
        prompt: `Write ${std(a, big ? n : -n)} as an ordinary number.`,
        options: options(text, big ? [commas(Math.round(a * 10 ** (n - 1))), commas(Math.round(a * 10 ** (n + 1))), `${num(a)}${"0".repeat(n)}`] : [(a / 10 ** (n - 1)).toFixed(n).replace(/0+$/, ""), (a / 10 ** (n + 1)).toFixed(n + 2).replace(/0+$/, ""), `${num(a)}${"0".repeat(n)}`], (k) => `${text}${"0".repeat(k)}`),
        steps: [big ? `Move the point ${n} places to the RIGHT.` : `Move the point ${n} places to the LEFT.`, `${std(a, big ? n : -n)} = ${text}.`],
      };
    },
  ],
  "1|Operations in standard form": [
    (rng) => {
      const a = rng.int(2, 4);
      const b = rng.int(2, 4);
      const m = rng.int(2, 6);
      const n = rng.int(2, 6);
      const p = a * b;
      const ans = p >= 10 ? std(p / 10, m + n + 1) : std(p, m + n);
      return {
        prompt: `Simplify (${a} × 10${sup(m)}) × (${b} × 10${sup(n)}), giving the answer in standard form.`,
        options: options(ans, [std(p, m * n), std(a + b, m + n), p >= 10 ? std(p, m + n) : std(p, m + n + 1)], (k) => (p >= 10 ? std(p / 10, m + n + 1 + k) : std(p, m + n + k))),
        steps: [`Multiply the numbers: ${a} × ${b} = ${p}. Add the powers: 10${sup(m + n)}.`, p >= 10 ? `${p} × 10${sup(m + n)} = ${ans} (the number part must be less than 10).` : `Answer: ${ans}.`],
      };
    },
    (rng) => {
      const a = rng.int(4, 9);
      const b = rng.int(2, 4) === a ? 2 : rng.int(2, 4);
      const m = rng.int(5, 9);
      const n = rng.int(2, 4);
      const q = a / b;
      const ans = q >= 1 ? std(Number(num(q, 2)), m - n) : std(Number(num(q * 10, 3)), m - n - 1);
      return {
        prompt: `Simplify (${a} × 10${sup(m)}) ÷ (${b} × 10${sup(n)}), giving the answer in standard form (to 3 s.f.).`,
        options: options(ans, [std(Number(num(q, 2)), m + n), std(Number(num(q, 2)), m * n), std(a - b, m - n)], (k) => std(Number(num(q, 2)), m - n + k + 1)),
        steps: [`Divide the numbers: ${a} ÷ ${b} = ${num(q, 2)}. Subtract the powers: 10${sup(m - n)}.`, `Answer: ${ans}.`],
      };
    },
  ],
};

// ---------- Chapter 2: Factors ----------

const ch2: ExtraMakers = {
  "2|Highest common factor (HCF)": [
    (rng) => {
      const g = rng.pick([6, 8, 9, 12, 14]);
      const xs = [2, 3, 5].map((k) => g * k);
      return {
        prompt: `Find the HCF of ${xs.join(", ")}.`,
        options: options(String(g), [String(g * 2), String(g / 2 === Math.floor(g / 2) ? g / 2 : g + 1), String(xs.reduce((a, b) => a + b, 0) / 10)], (k) => String(g + k)),
        steps: [`${xs.join(", ")} = ${g} × 2, ${g} × 3, ${g} × 5.`, `2, 3 and 5 have no common factor, so the HCF is ${g}.`],
      };
    },
    (rng) => {
      const g = rng.pick([5, 6, 8, 10, 12]);
      const a = rng.int(3, 7);
      const b = a + rng.int(1, 4);
      return {
        prompt: `Two pieces of cloth are ${g * a} m and ${g * b} m long. They are cut into equal pieces as long as possible with no waste. How many pieces are there altogether?`,
        options: options(String(a + b), [String(g), String(a * b), String(g * (a + b))], (k) => String(a + b + k)),
        steps: [`Longest piece = HCF of ${g * a} and ${g * b} = ${gcd(g * a, g * b)} m.`, `Pieces: ${(g * a) / gcd(g * a, g * b)} + ${(g * b) / gcd(g * a, g * b)} = ${(g * a + g * b) / gcd(g * a, g * b)}.`],
      };
    },
  ],
  "2|Tests of divisibility": [
    (rng) => {
      const d = rng.pick([3, 9]);
      const base = rng.int(100, 999) * 10;
      const s = String(base).split("").reduce((x, y) => x + Number(y), 0);
      const missing = (d - (s % d)) % d;
      return {
        prompt: `What is the smallest digit that can go in the box so that ${String(base).slice(0, -1)}□ is divisible by ${d}?`,
        options: options(String(missing), [String((missing + 1) % 10), String((missing + 2) % 10), String(d)], (k) => String((missing + 3 + k) % 10)),
        steps: [`A number divides by ${d} if the sum of its digits divides by ${d}.`, `Digits so far add to ${s}; ${s} + ${missing} = ${s + missing}, which divides by ${d}.`],
      };
    },
    fact([
      { q: "A number is divisible by 4 if:", a: "its last two digits make a number divisible by 4", w: ["it ends in 4", "its digits add up to 4", "it is even"] },
      { q: "A number is divisible by 6 if:", a: "it is divisible by both 2 and 3", w: ["it ends in 6", "its digits add up to 6", "it is divisible by 3 only"] },
      { q: "A number is divisible by 5 if:", a: "it ends in 0 or 5", w: ["its digits add up to 5", "it is odd", "it ends in 5 only"] },
      { q: "Which number is divisible by 8?", a: "3,024", w: ["3,020", "3,012", "3,004"], why: "The last three digits, 024, make 24, which divides by 8." },
    ]),
  ],
};

// ---------- Chapter 3: Squares and square roots ----------

const ch3: ExtraMakers = {
  "3|Squares of numbers": [
    (rng) => {
      const x = rng.int(11, 30) / 10;
      return {
        prompt: `Find the square of ${num(x)}.`,
        options: options(num(x * x, 2), [num(2 * x, 2), num(x * x * 10, 2), num(x * x / 10, 3)], (k) => num(x * x + k / 10, 2)),
        steps: [`${num(x)}² = ${num(x)} × ${num(x)} = ${num(x * x, 2)}.`],
        tip: "Squaring is multiplying by itself, not doubling.",
      };
    },
  ],
  "3|Square roots of perfect squares by factors": [
    (rng) => {
      const r = rng.int(11, 25);
      return {
        prompt: `A square plot has area ${r * r} m². How long is one side?`,
        options: options(`${r} m`, [`${(r * r) / 4} m`, `${r * 2} m`, `${r + 1} m`], (k) => `${r + k + 1} m`),
        steps: [`Side = √${r * r}.`, `${r} × ${r} = ${r * r}, so the side is ${r} m.`],
      };
    },
  ],
  "3|Square roots from tables and estimation": [
    (rng) => {
      const n = rng.int(2, 9) * 100;
      const r = Math.sqrt(n);
      return {
        prompt: `Given √${n / 100} ≈ ${num(Math.sqrt(n / 100), 3)}, find √${n}.`,
        options: options(num(r, 2), [num(r / 10, 3), num(r * 10, 1), num(Math.sqrt(n / 100) * 100, 1)], (k) => num(r + k, 2)),
        steps: [`√${n} = √(${n / 100} × 100) = √${n / 100} × 10.`, `≈ ${num(Math.sqrt(n / 100), 3)} × 10 = ${num(r, 2)}.`],
      };
    },
  ],
};

// ---------- Chapter 4: Percentages and ratio ----------

const ch4: ExtraMakers = {
  "4|Percentage of a quantity": [
    (rng) => {
      const p = rng.pick([12.5, 15, 35, 45, 62.5]);
      const q = rng.int(4, 40) * 40;
      return {
        prompt: `Find ${p}% of ${commas(q)} kg.`,
        options: options(`${num((q * p) / 100)} kg`, [`${num(q / p, 2)} kg`, `${num((q * p) / 10)} kg`, `${num(q - p)} kg`], (k) => `${num((q * p) / 100 + k)} kg`),
        steps: [`${p}/100 × ${commas(q)} = ${num((q * p) / 100)} kg.`],
      };
    },
  ],
  "4|One quantity as a percentage of another": [
    (rng) => {
      const g = rng.int(300, 700);
      const kg = rng.int(2, 5);
      return {
        prompt: `Express ${g} g as a percentage of ${kg} kg.`,
        options: options(`${num((g / (kg * 1000)) * 100, 2)}%`, [`${num((g / kg) * 100, 2)}%`, `${num(g / kg, 2)}%`, `${num((g / (kg * 100)) * 100, 2)}%`], (k) => `${num((g / (kg * 1000)) * 100 + k, 2)}%`),
        steps: [`Same units: ${kg} kg = ${kg * 1000} g.`, `${g}/${kg * 1000} × 100% = ${num((g / (kg * 1000)) * 100, 2)}%.`],
      };
    },
  ],
  "4|Percentage increase and decrease": [
    (rng) => {
      const p = rng.pick([10, 20, 25, 50]);
      const old = rng.int(4, 40) * 1000;
      const now = old * (1 + p / 100);
      return {
        prompt: `After a ${p}% increase, the price of a phone is ${naira(now)}. What was the price before?`,
        options: options(naira(old), [naira(now * (1 - p / 100)), naira(now - p * 100), naira(now / p)], (k) => naira(old + k * 500)),
        steps: [`New price = ${100 + p}% of the old price.`, `Old price = ${naira(now)} ÷ ${(100 + p) / 100} = ${naira(old)}.`],
        tip: "Don't just take the percentage off the new price: it was added to the OLD price.",
      };
    },
  ],
  "4|Ratio": [
    (rng) => {
      const a = rng.int(2, 7);
      const b0 = rng.int(2, 7);
      const b = b0 === a ? a + 1 : b0;
      const k = rng.int(3, 12);
      return {
        prompt: `Boys and girls in a club are in the ratio ${a} : ${b}. There are ${a * k} boys. How many girls are there?`,
        options: options(String(b * k), [String(a * k * b), String(a * k + b), String(Math.round((a * k * a) / b))], (j) => String(b * k + j)),
        steps: [`${a} parts = ${a * k}, so 1 part = ${k}.`, `Girls = ${b} parts = ${b * k}.`],
      };
    },
  ],
  "4|Sharing in a given ratio": [
    (rng) => {
      const r = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 4)];
      const unit = rng.int(2, 10) * 100;
      const total = unit * (r[0] + r[1] + r[2]);
      return {
        prompt: `₦${commas(total)} is shared among Ada, Bola and Chi in the ratio ${r.join(" : ")}. How much does Chi get?`,
        options: options(naira(unit * r[2]), [naira(unit * r[0]), naira(total / 3), naira(unit * (r[2] + 1))], (k) => naira(unit * r[2] + k * 100)),
        steps: [`Total parts = ${r.join(" + ")} = ${r[0] + r[1] + r[2]}.`, `1 part = ${naira(unit)}; Chi gets ${r[2]} parts = ${naira(unit * r[2])}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(a + 1, 8);
      const unit = rng.int(5, 40) * 10;
      return {
        prompt: `Two brothers share money in the ratio ${a} : ${b}. The younger (smaller share) gets ${naira(a * unit)}. How much was shared?`,
        options: options(naira((a + b) * unit), [naira(b * unit), naira(a * unit * b), naira((b - a) * unit)], (k) => naira((a + b) * unit + k * 10)),
        steps: [`${a} parts = ${naira(a * unit)}, so 1 part = ${naira(unit)}.`, `Total = ${a + b} parts = ${naira((a + b) * unit)}.`],
      };
    },
  ],
};

// ---------- Chapter 5: Household arithmetic ----------

const ch5: ExtraMakers = {
  "5|Budgeting": [
    (rng) => {
      const inc = rng.int(5, 30) * 10000;
      const food = rng.pick([1, 2]) * 4;
      const p = rng.pick([20, 25, 30, 40]);
      return {
        prompt: `A family budgets ${p}% of its ${naira(inc)} monthly income for food. How much is that each week (take 4 weeks to a month)?`,
        options: options(naira((inc * p) / 100 / 4), [naira((inc * p) / 100), naira(inc / 4), naira((inc * p) / 100 / food === (inc * p) / 400 ? (inc * p) / 200 : (inc * p) / 100 / food)], (k) => naira((inc * p) / 400 + k * 500)),
        steps: [`Food per month = ${p}% of ${naira(inc)} = ${naira((inc * p) / 100)}.`, `Per week = ${naira((inc * p) / 100)} ÷ 4 = ${naira((inc * p) / 400)}.`],
      };
    },
    (rng) => {
      const items = [rng.int(5, 20) * 1000, rng.int(2, 10) * 1000, rng.int(1, 5) * 1000];
      const inc = items.reduce((a, b) => a + b, 0) + rng.int(1, 10) * 1000;
      const left = inc - items.reduce((a, b) => a + b, 0);
      return {
        prompt: `A student's monthly allowance is ${naira(inc)}. She plans ${naira(items[0])} for food, ${naira(items[1])} for transport and ${naira(items[2])} for books. What percentage of her allowance is left?`,
        options: options(`${num((left / inc) * 100, 1)}%`, [`${num(left / 100, 1)}%`, `${num(((inc - left) / inc) * 100, 1)}%`, `${num((left / items[0]) * 100, 1)}%`], (k) => `${num((left / inc) * 100 + k, 1)}%`),
        steps: [`Left = ${naira(inc)} − ${naira(inc - left)} = ${naira(left)}.`, `${commas(left)}/${commas(inc)} × 100% = ${num((left / inc) * 100, 1)}%.`],
      };
    },
  ],
  "5|Savings": [
    (rng) => {
      const target = rng.int(20, 100) * 1000;
      const per = rng.pick([1500, 2000, 2500, 3000]);
      const weeks = Math.ceil(target / per);
      return {
        prompt: `Emeka wants to save ${naira(target)} for a bicycle. He saves ${naira(per)} a week. How many weeks will it take?`,
        options: options(`${weeks} weeks`, [`${weeks + 2} weeks`, `${Math.round(target / 1000)} weeks`, `${weeks * 4} weeks`], (k) => `${weeks + k} weeks`),
        steps: [`${commas(target)} ÷ ${commas(per)} = ${num(target / per, 2)}.`, `He needs a whole number of weeks, at least ${num(target / per, 2)}: ${weeks} weeks.`],
      };
    },
    (rng) => {
      const pay = rng.int(4, 20) * 10000;
      const p = rng.pick([5, 10, 15, 20]);
      const m = rng.pick([6, 12]);
      return {
        prompt: `A trader saves ${p}% of her ${naira(pay)} monthly profit. How much does she save in ${m} months?`,
        options: options(naira((pay * p * m) / 100), [naira((pay * p) / 100), naira(pay * m), naira((pay * m) / p)], (k) => naira((pay * p * m) / 100 + k * 1000)),
        steps: [`Monthly saving = ${p}% of ${naira(pay)} = ${naira((pay * p) / 100)}.`, `${m} months: ${naira((pay * p * m) / 100)}.`],
      };
    },
  ],
  "5|Rent and rates": [
    (rng) => {
      const year = rng.int(12, 60) * 12000;
      return {
        prompt: `The rent on a shop is ${naira(year)} a year. What is the monthly rent?`,
        options: options(naira(year / 12), [naira(year / 10), naira(year / 52), naira(year * 12)], (k) => naira(year / 12 + k * 1000)),
        steps: [`${naira(year)} ÷ 12 = ${naira(year / 12)}.`],
      };
    },
    (rng) => {
      const val = rng.int(5, 40) * 100000;
      const rate = rng.pick([1, 2, 2.5, 3]);
      return {
        prompt: `A local council charges rates of ${rate}% of a property's value each year. A house pays ${naira((val * rate) / 100)}. What is the house worth?`,
        options: options(naira(val), [naira((val * rate) / 100 * rate), naira((val * rate) / 10), naira(val / rate)], (k) => naira(val + k * 100000)),
        steps: [`${rate}% of the value = ${naira((val * rate) / 100)}.`, `Value = ${naira((val * rate) / 100)} × 100 ÷ ${rate} = ${naira(val)}.`],
      };
    },
  ],
  "5|Bills: electricity, telephone and water": [
    (rng) => {
      const rate = rng.int(50, 90);
      const bill = rate * rng.int(80, 300);
      return {
        prompt: `Electricity costs ₦${rate} per unit. A bill is ${naira(bill)}. How many units were used?`,
        options: options(String(bill / rate), [String(bill - rate), String(Math.round(bill / (rate * 10))), String(bill / rate + rate)], (k) => String(bill / rate + k)),
        steps: [`Units = ${commas(bill)} ÷ ${rate} = ${bill / rate}.`],
      };
    },
  ],
  "5|Taxes: income tax (PAYE) and property tax": [
    (rng) => {
      const month = rng.int(10, 40) * 10000;
      const rate = rng.pick([5, 7, 10]);
      return {
        prompt: `A worker earns ${naira(month)} a month. PAYE takes ${rate}% of her pay. What is her take-home pay each month?`,
        options: options(naira(month * (1 - rate / 100)), [naira((month * rate) / 100), naira(month - rate * 100), naira(month * (1 + rate / 100))], (k) => naira(month * (1 - rate / 100) + k * 1000)),
        steps: [`Tax = ${rate}% of ${naira(month)} = ${naira((month * rate) / 100)}.`, `Take-home = ${naira(month)} − ${naira((month * rate) / 100)} = ${naira(month * (1 - rate / 100))}.`],
      };
    },
  ],
};

// ---------- Chapter 6: Business arithmetic ----------

const ch6: ExtraMakers = {
  "6|Profit and loss per cent": [
    (rng) => {
      const cp = rng.int(4, 40) * 500;
      const p = rng.pick([10, 20, 25]);
      const sp = cp * (1 - p / 100);
      return {
        prompt: `A trader sold a bag at ${naira(sp)} and made a ${p}% loss. What did the bag cost her?`,
        options: options(naira(cp), [naira(sp * (1 + p / 100)), naira(sp + p * 100), naira(sp * (1 - p / 100))], (k) => naira(cp + k * 500)),
        steps: [`Selling price = ${100 - p}% of the cost price.`, `Cost = ${naira(sp)} ÷ ${(100 - p) / 100} = ${naira(cp)}.`],
      };
    },
  ],
  "6|Simple interest": [
    (rng) => {
      const P = rng.int(2, 20) * 10000;
      const R = rng.pick([5, 8, 10, 12]);
      const T = rng.int(2, 5);
      const A = P + (P * R * T) / 100;
      return {
        prompt: `Find the total amount to repay on a loan of ${naira(P)} at ${R}% simple interest per annum for ${T} years.`,
        options: options(naira(A), [naira((P * R * T) / 100), naira(P + (P * R) / 100), naira(P * (1 + R / 100) ** T)], (k) => naira(A + k * 1000)),
        steps: [`I = PRT/100 = ${commas(P)} × ${R} × ${T} ÷ 100 = ${naira((P * R * T) / 100)}.`, `Amount = ${naira(P)} + ${naira((P * R * T) / 100)} = ${naira(A)}.`],
      };
    },
    (rng) => {
      const P = rng.int(2, 20) * 10000;
      const R = rng.pick([4, 5, 8, 10]);
      const T = rng.int(2, 5);
      const I = (P * R * T) / 100;
      return {
        prompt: `A sum of money earns ${naira(I)} simple interest in ${T} years at ${R}% per annum. Find the sum (principal).`,
        options: options(naira(P), [naira(I * R * T), naira((I * 100) / R), naira(I * T)], (k) => naira(P + k * 1000)),
        steps: ["P = 100I ÷ (RT).", `P = 100 × ${commas(I)} ÷ (${R} × ${T}) = ${naira(P)}.`],
      };
    },
  ],
  "6|Discount": [
    (rng) => {
      const mp = rng.int(4, 40) * 1000;
      const paid = mp * rng.pick([0.8, 0.85, 0.9, 0.75]);
      const d = Math.round((1 - paid / mp) * 100);
      return {
        prompt: `A dress marked ${naira(mp)} was sold for ${naira(paid)}. What percentage discount was given?`,
        options: options(`${d}%`, [`${100 - d}%`, `${Math.round(((mp - paid) / paid) * 100)}%`, `${d / 2}%`], (k) => `${d + k}%`),
        steps: [`Discount = ${naira(mp)} − ${naira(paid)} = ${naira(mp - paid)}.`, `${commas(mp - paid)}/${commas(mp)} × 100% = ${d}%.`],
        tip: "Discount per cent is out of the MARKED price.",
      };
    },
    (rng) => {
      const mp = rng.int(10, 50) * 1000;
      const d1 = 10;
      const d2 = rng.pick([5, 10]);
      const pay = mp * (1 - d1 / 100) * (1 - d2 / 100);
      return {
        prompt: `A shop takes ${d1}% off a ${naira(mp)} TV, then a further ${d2}% off the new price for cash. How much does a cash buyer pay?`,
        options: options(naira(pay), [naira(mp * (1 - (d1 + d2) / 100)), naira(mp * (1 - d1 / 100)), naira(mp - d1 - d2)], (k) => naira(pay + k * 100)),
        steps: [`After ${d1}%: ${naira(mp * 0.9)}.`, `After a further ${d2}%: ${naira(mp * 0.9)} × ${(100 - d2) / 100} = ${naira(pay)}.`],
        tip: "Two discounts one after the other are NOT the same as adding the percentages.",
      };
    },
  ],
  "6|Hire purchase (instalmental buying)": [
    (rng) => {
      const cash = rng.int(10, 50) * 5000;
      const dep = cash * rng.pick([0.2, 0.25]);
      const n = rng.pick([6, 10, 12]);
      const inst = rng.int(Math.ceil((cash - dep) / n / 500) + 1, Math.ceil((cash - dep) / n / 500) + 6) * 500;
      return {
        prompt: `A generator is sold on hire purchase for a deposit of ${naira(dep)} and ${n} monthly payments of ${naira(inst)}. What is the hire purchase price?`,
        options: options(naira(dep + n * inst), [naira(n * inst), naira(dep + inst), naira(cash)], (k) => naira(dep + n * inst + k * 500)),
        steps: [`${n} × ${naira(inst)} = ${naira(n * inst)}.`, `Add the deposit: ${naira(dep + n * inst)}.`],
      };
    },
    (rng) => {
      const hp = rng.int(20, 60) * 5000;
      const dep = rng.int(2, 6) * 5000;
      const n = rng.pick([5, 8, 10]);
      const inst = (hp - dep) / n;
      return {
        prompt: `The hire purchase price of a fridge is ${naira(hp)}. The deposit is ${naira(dep)} and the rest is paid in ${n} equal instalments. Find each instalment.`,
        options: options(naira(inst), [naira(hp / n), naira((hp + dep) / n), naira(hp - dep)], (k) => naira(inst + k * 500)),
        steps: [`Balance = ${naira(hp)} − ${naira(dep)} = ${naira(hp - dep)}.`, `Each instalment = ${naira(hp - dep)} ÷ ${n} = ${naira(inst)}.`],
      };
    },
  ],
  "6|Commission": [
    (rng) => {
      const c = rng.pick([2, 5, 8, 10]);
      const sales = rng.int(10, 100) * 10000;
      const pay = (sales * c) / 100;
      return {
        prompt: `A salesman earned ${naira(pay)} commission at ${c}% of his sales. What were his sales?`,
        options: options(naira(sales), [naira(pay * c), naira((pay * c) / 100), naira(pay * 10)], (k) => naira(sales + k * 10000)),
        steps: [`${c}% of sales = ${naira(pay)}.`, `Sales = ${naira(pay)} × 100 ÷ ${c} = ${naira(sales)}.`],
      };
    },
    (rng) => {
      const basic = rng.int(3, 10) * 10000;
      const c = rng.pick([2, 3, 5]);
      const sales = rng.int(20, 200) * 10000;
      return {
        prompt: `A sales girl earns ${naira(basic)} a month plus ${c}% commission on sales. One month she sold ${naira(sales)}. What did she earn that month?`,
        options: options(naira(basic + (sales * c) / 100), [naira((sales * c) / 100), naira(basic), naira(basic + sales / c)], (k) => naira(basic + (sales * c) / 100 + k * 1000)),
        steps: [`Commission = ${c}% of ${naira(sales)} = ${naira((sales * c) / 100)}.`, `Total = ${naira(basic)} + ${naira((sales * c) / 100)} = ${naira(basic + (sales * c) / 100)}.`],
      };
    },
  ],
};

// ---------- Chapter 7: Approximation ----------

const ch7: ExtraMakers = {
  "7|Rounding off whole numbers": [
    (rng) => {
      const n = rng.int(100000, 9999999);
      const to = rng.pick([1000, 10000, 100000]);
      const r = Math.round(n / to) * to;
      return {
        prompt: `A stadium crowd was ${commas(n)}. Round it to the nearest ${commas(to)}.`,
        options: options(commas(r), [commas(Math.floor(n / to) * to === r ? r + to : Math.floor(n / to) * to), commas(Math.round(n / (to / 10)) * (to / 10)), commas(r * 10)], (k) => commas(r + k * to)),
        steps: [`Look at the digit to the right of the ${commas(to)}s place.`, `${commas(n)} ≈ ${commas(r)}.`],
      };
    },
    (rng) => {
      const r = rng.int(2, 9) * 1000;
      return {
        prompt: `A number is ${commas(r)} to the nearest thousand. What is the smallest whole number it could be?`,
        options: options(commas(r - 500), [commas(r - 499), commas(r - 1000), commas(r - 1)], (k) => commas(r - 500 + 10 * k)),
        steps: [`Numbers from ${commas(r - 500)} up to ${commas(r + 499)} round to ${commas(r)}.`, `Smallest: ${commas(r - 500)} (it rounds UP).`],
      };
    },
  ],
  "7|Decimal places": [
    (rng) => {
      const x = rng.int(10000, 99999) / 1000;
      const dp = rng.int(1, 2);
      return {
        prompt: `Write ${x.toFixed(3)} correct to ${dp} decimal place${dp > 1 ? "s" : ""}.`,
        options: options(x.toFixed(dp), [(Math.floor(x * 10 ** dp) / 10 ** dp).toFixed(dp) === x.toFixed(dp) ? (Number(x.toFixed(dp)) + 10 ** -dp).toFixed(dp) : (Math.floor(x * 10 ** dp) / 10 ** dp).toFixed(dp), x.toFixed(dp + 1), x.toFixed(dp === 1 ? 0 : 1)], (k) => (Number(x.toFixed(dp)) + k * 10 ** -dp).toFixed(dp)),
        steps: [`Look at the digit in decimal place ${dp + 1}: 5 or more rounds up.`, `${x.toFixed(3)} ≈ ${x.toFixed(dp)}.`],
      };
    },
    (rng) => {
      const a = rng.int(11, 99);
      const b = rng.pick([3, 7, 9, 11]);
      return {
        prompt: `Divide ${a} by ${b}, giving the answer to 2 decimal places.`,
        options: options((a / b).toFixed(2), [(a / b).toFixed(1), (a / b).toFixed(3), (b / a).toFixed(2)], (k) => (a / b + k / 100).toFixed(2)),
        steps: [`${a} ÷ ${b} = ${(a / b).toFixed(4)}…`, `To 2 d.p.: ${(a / b).toFixed(2)}.`],
      };
    },
  ],
  "7|Significant figures": [
    (rng) => {
      const x = rng.int(100, 999) / 100000;
      return {
        prompt: `Write ${x.toFixed(5)} correct to 2 significant figures.`,
        options: options(sig(x, 2), [x.toFixed(2), sig(x, 3), x.toFixed(3)], (k) => sig(x + k / 10000, 2)),
        steps: ["Leading zeros are not significant: start counting at the first non-zero digit.", `${x.toFixed(5)} ≈ ${sig(x, 2)}.`],
      };
    },
    (rng) => {
      const n = rng.int(10000, 99999);
      return {
        prompt: `Write ${commas(n)} correct to 3 significant figures.`,
        options: options(commas(Number(sig(n, 3))), [String(Math.round(n / 1000)), commas(Number(sig(n, 2))), commas(n)], (k) => commas(Number(sig(n, 3)) + k * 100)),
        steps: ["Keep the first 3 digits, round, then fill with zeros to keep the size.", `${commas(n)} ≈ ${commas(Number(sig(n, 3)))}.`],
        tip: "Don't drop the zeros: 45,678 to 3 s.f. is 45,700, not 457.",
      };
    },
  ],
};

// ---------- Chapter 8: Directed numbers ----------

const ch8: ExtraMakers = {
  "8|Addition and subtraction of directed numbers": [
    (rng) => {
      const a = nonZero(rng, -15, 15);
      const b = nonZero(rng, -15, 15);
      return {
        prompt: `Simplify (${signed(a)}) − (${signed(b)}).`,
        options: options(signed(a - b), [signed(a + b), signed(b - a), signed(-a - b)], (k) => signed(a - b + k)),
        steps: ["Subtracting a number is adding its opposite.", `(${signed(a)}) + (${signed(-b)}) = ${signed(a - b)}.`],
      };
    },
    (rng) => {
      const floor = rng.int(2, 9);
      const down = rng.int(floor + 1, floor + 4);
      return {
        prompt: `A lift is on floor ${floor}. It goes down ${down} floors. Floor 0 is the ground floor. Which floor is it on now?`,
        options: options(`Floor ${signed(floor - down)}`, [`Floor ${down - floor}`, `Floor ${floor + down}`, "Floor 0"], (k) => `Floor ${signed(floor - down - k)}`),
        steps: [`${floor} − ${down} = ${signed(floor - down)}: ${down - floor} floor${down - floor > 1 ? "s" : ""} below ground.`],
      };
    },
  ],
  "8|Multiplication of directed numbers": [
    (rng) => {
      const a = nonZero(rng, -9, 9);
      const n = rng.int(2, 5);
      const v = a ** n;
      return {
        prompt: `Evaluate (${signed(a)})${sup(n)}.`,
        options: options(signed(v), [signed(-v), signed(a * n), signed(Math.abs(v) + 1)], (k) => signed(v + k)),
        steps: [`Multiply ${signed(a)} by itself ${n} times.`, a < 0 ? `An ${n % 2 === 0 ? "even" : "odd"} number of negatives gives a ${n % 2 === 0 ? "positive" : "negative"} answer: ${signed(v)}.` : `Answer: ${signed(v)}.`],
      };
    },
  ],
  "8|Division of directed numbers": [
    (rng) => {
      const q = nonZero(rng, -9, 9);
      const b = nonZero(rng, -9, 9);
      const c = nonZero(rng, -3, 3);
      const top = q * b * c;
      return {
        prompt: `Simplify (${signed(top)}) ÷ [(${signed(b)}) × (${signed(c)})].`,
        options: options(signed(q), [signed(-q), signed(top / b), signed(q * c)].filter((x) => x !== signed(q)), (k) => signed(q + k)),
        steps: [`Bottom: (${signed(b)}) × (${signed(c)}) = ${signed(b * c)}.`, `${signed(top)} ÷ ${signed(b * c)} = ${signed(q)}.`],
      };
    },
    (rng) => {
      const t = rng.int(2, 8);
      const h = rng.int(2, 6);
      return {
        prompt: `The temperature fell steadily by ${t * h}°C in ${h} hours. Write the change per hour as a directed number.`,
        options: options(`${signed(-t)}°C per hour`, [`${t}°C per hour`, `${signed(-t * h)}°C per hour`, `${signed(-h)}°C per hour`], (k) => `${signed(-t - k)}°C per hour`),
        steps: [`A fall is negative: ${signed(-t * h)}°C.`, `${signed(-t * h)} ÷ ${h} = ${signed(-t)}°C per hour.`],
      };
    },
  ],
  "8|Additive and multiplicative inverses; identity": [
    fact([
      { q: "What is the additive identity?", a: "0", w: ["1", "−1", "10"], why: "Adding 0 leaves any number unchanged." },
      { q: "What is the multiplicative identity?", a: "1", w: ["0", "−1", "10"], why: "Multiplying by 1 leaves any number unchanged." },
      { q: "Which number has no multiplicative inverse?", a: "0", w: ["1", "−1", "1/2"], why: "Nothing times 0 gives 1." },
    ]),
  ],
};

// ---------- Chapter 9: Everyday tables ----------

const t24 = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const ch9: ExtraMakers = {
  "9|Timetables and flight schedules": [
    (rng) => {
      const dep = rng.int(6, 20) * 60 + rng.pick([0, 15, 30, 45]);
      const dur = rng.int(50, 150);
      return {
        prompt: `A flight leaves Lagos at ${t24(dep)} and takes ${Math.floor(dur / 60)} h ${dur % 60} min. At what time does it land?`,
        options: options(t24(dep + dur), [t24(dep + dur - 60), t24(dep + dur + 60), t24(dep + Math.floor(dur / 60) * 60)], (k) => t24(dep + dur + 15 * k)),
        steps: [`${t24(dep)} + ${Math.floor(dur / 60)} h = ${t24(dep + Math.floor(dur / 60) * 60)}.`, `+ ${dur % 60} min = ${t24(dep + dur)}.`],
      };
    },
    (rng) => {
      const h = rng.int(13, 23);
      const m = rng.pick([0, 15, 30, 45]);
      return {
        prompt: `A bus timetable shows ${h}:${String(m).padStart(2, "0")}. What is this in 12-hour time?`,
        options: options(`${h - 12}:${String(m).padStart(2, "0")} p.m.`, [`${h - 12}:${String(m).padStart(2, "0")} a.m.`, `${h - 10}:${String(m).padStart(2, "0")} p.m.`, `${h}:${String(m).padStart(2, "0")} p.m.`], (k) => `${h - 12 + k}:${String(m).padStart(2, "0")} p.m.`),
        steps: ["Hours after 12 in the 24-hour clock are p.m.: subtract 12.", `${h} − 12 = ${h - 12}, so ${h - 12}:${String(m).padStart(2, "0")} p.m.`],
      };
    },
  ],
  "9|Road distance tables": [
    (rng) => {
      const d = rng.int(80, 400);
      const v = rng.pick([40, 50, 60, 80]);
      const t = d / v;
      return {
        prompt: `A distance table gives ${d} km between two towns. A car averages ${v} km/h. How long does the journey take?`,
        options: options(`${Math.floor(t)} h ${Math.round((t % 1) * 60)} min`, [`${num(t, 1)} h ${0} min`.replace(` ${0} min`, ""), `${Math.floor(d / 100)} h`, `${Math.floor(t) + 1} h ${Math.round((t % 1) * 60)} min`], (k) => `${Math.floor(t)} h ${Math.round((t % 1) * 60) + 5 * k} min`),
        steps: [`Time = ${d} ÷ ${v} = ${num(t, 3)} h.`, `${num(t % 1, 3)} h × 60 = ${Math.round((t % 1) * 60)} min, so ${Math.floor(t)} h ${Math.round((t % 1) * 60)} min.`],
      };
    },
    (rng) => {
      const ab = rng.int(60, 200);
      const bc = rng.int(60, 200);
      const rate = rng.int(30, 80);
      return {
        prompt: `A distance table gives A to B as ${ab} km and B to C as ${bc} km. A driver goes A → B → C and is paid ₦${rate} per km. How much is he paid?`,
        options: options(naira((ab + bc) * rate), [naira(ab * rate), naira(Math.abs(ab - bc) * rate), naira((ab + bc) * rate * 2)], (k) => naira((ab + bc) * rate + k * rate * 10)),
        steps: [`Distance = ${ab} + ${bc} = ${ab + bc} km.`, `Pay = ${ab + bc} × ₦${rate} = ${naira((ab + bc) * rate)}.`],
      };
    },
  ],
  "9|Conversion graphs and ready reckoners": [
    (rng) => {
      const price = rng.int(150, 450);
      const n = rng.int(12, 48);
      return {
        prompt: `A ready reckoner shows 1 exercise book = ₦${price}. Use it to find the cost of ${n} books.`,
        options: options(naira(price * n), [naira(price + n), naira(price * (n - 1)), naira(price * n * 10)], (k) => naira(price * n + k * price)),
        steps: [`${n} × ₦${price} = ${naira(price * n)}.`],
      };
    },
  ],
};

// ---------- Chapter 10: Algebraic processes ----------

const ch10: ExtraMakers = {
  "10|Algebraic terms and substitution": [
    (rng) => {
      const a = nonZero(rng, -4, 4);
      const b0 = nonZero(rng, -4, 4);
      const b = Math.abs(b0) === Math.abs(a) ? (Math.abs(a) === 4 ? -2 : b0 + Math.sign(b0)) : b0;
      const v = a * a - b * b;
      return {
        prompt: `If a = ${signed(a)} and b = ${signed(b)}, find a² − b².`,
        options: options(signed(v), [signed(a * a + b * b), signed((a - b) ** 2), signed(-v)].filter((x) => x !== signed(v)), (k) => signed(v + k)),
        steps: [`a² = ${a * a}, b² = ${b * b}.`, `${a * a} − ${b * b} = ${signed(v)}.`],
        tip: "(−3)² = +9: squaring a negative gives a positive.",
      };
    },
    (rng) => {
      const p = rng.int(2, 9);
      const q = rng.int(2, 9);
      const r = rng.int(1, 5);
      return {
        prompt: `If p = ${p}, q = ${q} and r = ${r}, find (p + q)/r.`,
        options: options(num((p + q) / r, 2), [num(p + q / r, 2), num(p / r + q, 2), String(p + q + r)], (k) => num((p + q) / r + k, 2)),
        steps: [`p + q = ${p + q}.`, `${p + q} ÷ ${r} = ${num((p + q) / r, 2)}.`],
      };
    },
  ],
  "10|Expanding a(b + c)": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 6);
      const c = rng.int(2, 6);
      const d = rng.int(1, 6);
      return {
        prompt: `Expand and simplify ${a}(x + ${b}) + ${c}(x − ${d}).`,
        options: options(lin(a + c, a * b - c * d), [lin(a + c, a * b + c * d), lin(a * c, b - d), lin(a + c, b - d)], (k) => lin(a + c, a * b - c * d + k)),
        steps: [`${a}x + ${a * b} + ${c}x − ${c * d}.`, `= ${lin(a + c, a * b - c * d)}.`],
      };
    },
  ],
  "10|Expanding (a + b)(c + d)": [
    (rng) => {
      const a = rng.int(2, 4);
      const b = nonZero(rng, -5, 5);
      const c = nonZero(rng, -5, 5);
      const mid = a * c + b;
      return {
        prompt: `Expand (${a}x${term(b)})(x${term(c)}).`,
        options: options(`${a}x²${term(mid, "x")}${term(b * c)}`, [`${a}x²${term(b * c)}`, `${a}x²${term(a * c - b, "x")}${term(b * c)}`, `${a}x²${term(mid, "x")}${term(b + c)}`], (k) => `${a}x²${term(mid + k, "x")}${term(b * c)}`),
        steps: [`${a}x × x = ${a}x²; ${a}x × ${signed(c)} = ${signed(a * c)}x; ${signed(b)} × x = ${signed(b)}x; ${signed(b)} × ${signed(c)} = ${signed(b * c)}.`, `Collect: ${a}x²${term(mid, "x")}${term(b * c)}.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 9);
      return {
        prompt: `Expand (x + ${a})².`,
        options: options(`x² + ${2 * a}x + ${a * a}`, [`x² + ${a * a}`, `x² + ${a}x + ${a * a}`, `2x + ${2 * a}`], (k) => `x² + ${2 * a}x + ${a * a + k}`),
        steps: [`(x + ${a})(x + ${a}) = x² + ${a}x + ${a}x + ${a * a}.`, `= x² + ${2 * a}x + ${a * a}.`],
        tip: "(x + a)² is NOT x² + a²: don't forget the middle term.",
      };
    },
  ],
  "10|Factors of algebraic terms; factorising by a common factor": [
    (rng) => {
      const g = rng.int(2, 6);
      const a = rng.int(2, 5);
      const b0 = rng.int(2, 7);
      const b = gcd(a, b0) > 1 ? a + 1 : b0;
      return {
        prompt: `Factorise ${g * a}ab − ${g * b}b².`,
        options: options(`${g}b(${a}a − ${b}b)`, [`${g}(${a}ab − ${b}b²)`, `b(${g * a}a − ${g * b})`, `${g}b(${a}a + ${b}b)`], (k) => `${g + k}b(${a}a − ${b}b)`),
        steps: [`HCF of ${g * a}ab and ${g * b}b² is ${g}b.`, `${g * a}ab ÷ ${g}b = ${a}a; ${g * b}b² ÷ ${g}b = ${b}b.`],
      };
    },
  ],
  "10|Simplifying algebraic fractions": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(2, 5);
      return {
        prompt: `Simplify ${a * b}x²/${b}x.`,
        options: options(`${a}x`, [`${a}x²`, `${a * b}x`, `${a}`], (k) => `${a + k}x`),
        steps: [`${a * b} ÷ ${b} = ${a}; x² ÷ x = x.`, `Answer: ${a}x.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      return {
        prompt: `Simplify (${a}x + ${a * b})/${a}.`,
        options: options(`x + ${b}`, [`x + ${a * b}`, `${a}x + ${b}`, `x${b}`], (k) => `x + ${b + k}`),
        steps: [`Factorise the top: ${a}(x + ${b}).`, `Cancel ${a}: x + ${b}.`],
        tip: "Factorise first. You can only cancel factors, not single terms.",
      };
    },
  ],
};

// ---------- Chapter 11: Simple equations ----------

const ch11: ExtraMakers = {
  "11|Solving equations by the balance method": [
    (rng) => {
      const x = nonZero(rng, -9, 9);
      const a = rng.int(2, 7);
      return {
        prompt: `Solve ${signed(-a)}x = ${signed(-a * x)}.`.replace("−1x", "−x"),
        options: options(`x = ${signed(x)}`, [`x = ${signed(-x)}`, `x = ${signed(-a * x + a)}`, `x = ${signed(x * a)}`], (k) => `x = ${signed(x + k)}`),
        steps: [`Divide both sides by ${signed(-a)}.`, `x = ${signed(-a * x)} ÷ ${signed(-a)} = ${signed(x)}.`],
      };
    },
  ],
  "11|Equations with brackets": [
    (rng) => {
      const x = rng.int(1, 9);
      const a = rng.int(2, 5);
      const b = rng.int(1, 6);
      const c0 = rng.int(2, 4);
      const c = c0 === a ? (a === 2 ? 3 : a - 1) : c0;
      const d = rng.int(1, 6);
      const r = a * (x + b) - c * (x - d);
      return {
        prompt: `Solve ${a}(x + ${b}) − ${c}(x − ${d}) = ${r}.`,
        options: options(`x = ${x}`, [`x = ${num((r - a * b - c * d) / (a - c || 1), 2)}`, `x = ${x + 1}`, `x = ${-x}`].filter((o) => o !== `x = ${x}`), (k) => `x = ${x + k + 1}`),
        steps: [`Expand: ${a}x + ${a * b} − ${c}x + ${c * d} = ${r}.`, `${lin(a - c, 0)} = ${r - a * b - c * d}, so x = ${x}.`],
        tip: "−c(x − d) = −cx + cd: the second sign changes too.",
      };
    },
    (rng) => {
      const x = rng.int(2, 9);
      const a = rng.int(2, 4);
      const b = rng.int(1, 5);
      const rhs = a * (x - b);
      return {
        prompt: `Solve ${a}(x − ${b}) = x + ${rhs - x}.`.replace("+ -", "− "),
        options: options(`x = ${x}`, [`x = ${x + b}`, `x = ${num((rhs - x + b) / (a - 1), 2)}`, `x = ${x - 1}`].filter((o) => o !== `x = ${x}`), (k) => `x = ${x + k + 1}`),
        steps: [`${a}x − ${a * b} = x ${rhs - x >= 0 ? "+" : "−"} ${Math.abs(rhs - x)}.`, `${a - 1}x = ${rhs - x + a * b}, so x = ${x}.`],
      };
    },
  ],
  "11|Equations with fractions": [
    (rng) => {
      const x = rng.int(1, 10) * 2;
      const a = rng.pick([2, 3, 4]);
      const b = rng.int(1, 5);
      const v = (x + b) / a;
      const X = Number.isInteger(v) ? x : x + (a - ((x + b) % a));
      const V = (X + b) / a;
      return {
        prompt: `Solve (x + ${b})/${a} = ${V}.`,
        options: options(`x = ${X}`, [`x = ${V * a + b}`, `x = ${V - b}`, `x = ${V * a}`], (k) => `x = ${X + k}`),
        steps: [`Multiply both sides by ${a}: x + ${b} = ${V * a}.`, `x = ${V * a} − ${b} = ${X}.`],
      };
    },
    (rng) => {
      const x = rng.int(1, 6) * 6;
      return {
        prompt: `Solve x/2 − x/3 = ${x / 6}.`,
        options: options(`x = ${x}`, [`x = ${x / 6}`, `x = ${x / 2}`, `x = ${x * 5}`], (k) => `x = ${x + 6 * k}`),
        steps: ["LCM of 2 and 3 is 6. Multiply every term by 6.", `3x − 2x = ${x}, so x = ${x}.`],
      };
    },
  ],
  "11|Word problems leading to simple equations": [
    (rng) => {
      const x = rng.int(10, 40);
      return {
        prompt: `Three consecutive even numbers add up to ${3 * x * 2 + 6}. Find the smallest.`,
        options: options(String(2 * x), [String(2 * x + 2), String(x), String(2 * x - 2)], (k) => String(2 * x + 2 * k + 4)),
        steps: ["Let them be n, n + 2, n + 4.", `3n + 6 = ${6 * x + 6}, so 3n = ${6 * x} and n = ${2 * x}.`],
      };
    },
  ],
};

export const JSS2_EXTRA_NUMBER: ExtraMakers = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6, ...ch7, ...ch8, ...ch9, ...ch10, ...ch11 };
