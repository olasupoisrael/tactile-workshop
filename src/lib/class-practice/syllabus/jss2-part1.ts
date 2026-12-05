// src/lib/class-practice/syllabus/jss2-part1.ts
// JSS 2 chapters 1 to 11 (New Concept Mathematics JSS 2, Learn Africa guide order).
import { commas, frac, gcd, lead, lin, nonZero, num, signed, sup, term } from "./helpers";
import { JSS1_EQUATIONS, JSS1_FACTORS, JSS1_INTEGERS, JSS1_PERCENT, mk, pick } from "./jss1";
import { SS1_INDICES } from "./ss1-number";
import { SS2_APPROXIMATION } from "./ss2-algebra";
import { SS3_FINANCE } from "./ss3-part1";
import type { SyllabusChapter } from "./types";

const naira = (v: number) => `₦${commas(num(v, 2))}`;

// ---------- Chapter 1 ----------
export const J2C1: SyllabusChapter = {
  n: 1,
  title: "Standard form and indices",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Powers of ten",
      makers: [
        (rng) => {
          const n = rng.int(2, 9);
          return mk(
            `Write ${commas(10 ** n)} as a power of 10.`,
            `10${sup(n)}`,
            [`10${sup(n + 1)}`, `10${sup(n - 1)}`, `${n} × 10`],
            [`Count the zeros after the 1: there are ${n}.`, `So ${commas(10 ** n)} = 10${sup(n)}.`],
            (k) => `10${sup(n + k + 1)}`,
            "The power of 10 = the number of zeros after the 1.",
          );
        },
        (rng) => {
          const n = rng.int(1, 5);
          return mk(
            `Write 0.${"0".repeat(n - 1)}1 as a power of 10.`,
            `10${sup(-n)}`,
            [`10${sup(n)}`, `10${sup(-n - 1)}`, `10${sup(1 - n)}`],
            [`0.${"0".repeat(n - 1)}1 = 1/1${"0".repeat(n)} = 1/10${sup(n)}.`, `= 10${sup(-n)}.`],
            (k) => `10${sup(-n - k - 1)}`,
          );
        },
      ],
    },
    {
      title: "Standard form of large and small numbers",
      makers: [
        ...pick(SS1_INDICES, 0).slice(0, 1),
        (rng) => {
          const a = rng.int(11, 99) / 10;
          const n = rng.int(2, 5);
          const dec = `0.${"0".repeat(n - 1)}${String(Math.round(a * 10))}`;
          return mk(
            `Write ${dec} in standard form.`,
            `${num(a)} × 10${sup(-n)}`,
            [`${num(a)} × 10${sup(n)}`, `${num(a)} × 10${sup(-n + 1)}`, `${String(Math.round(a * 10))} × 10${sup(-n)}`],
            [
              "Move the point until there is one non-zero digit before it.",
              `The point moves ${n} places to the right, so the power is −${n}: ${num(a)} × 10${sup(-n)}.`,
            ],
            (k) => `${num(a)} × 10${sup(-n - k - 1)}`,
            "Numbers less than 1 have a NEGATIVE power of 10 in standard form.",
          );
        },
      ],
    },
    {
      title: "Operations in standard form",
      makers: [
        ...pick(SS1_INDICES, 0).slice(1),
        (rng) => {
          const a = rng.int(2, 9);
          const b = rng.int(1, 9);
          const n = rng.int(3, 6);
          const s = a + b / 10;
          return mk(
            `Calculate (${a} × 10${sup(n)}) + (${b} × 10${sup(n - 1)}), giving the answer in standard form.`,
            `${num(s)} × 10${sup(n)}`,
            [`${a + b} × 10${sup(n)}`, `${a + b} × 10${sup(2 * n - 1)}`, `${num(s)} × 10${sup(n - 1)}`],
            [
              `Make the powers the same: ${b} × 10${sup(n - 1)} = 0.${b} × 10${sup(n)}.`,
              `${a} + 0.${b} = ${num(s)}, so the answer is ${num(s)} × 10${sup(n)}.`,
            ],
            (k) => `${num(s + k)} × 10${sup(n)}`,
            "To add or subtract, first make the powers of 10 the same.",
          );
        },
      ],
    },
    { title: "Indices and the laws of indices", makers: pick(SS1_INDICES, 1, 2) },
  ],
};

// ---------- Chapter 2 ----------
const DIV_RULES: Record<number, string> = {
  2: "its last digit is even",
  3: "the sum of its digits divides by 3",
  4: "its last two digits make a number that divides by 4",
  5: "its last digit is 0 or 5",
  6: "it divides by both 2 and 3",
  9: "the sum of its digits divides by 9",
  10: "its last digit is 0",
};
export const J2C2: SyllabusChapter = {
  n: 2,
  title: "Whole numbers",
  term: 1,
  world: "market",
  sections: [
    { title: "Factors, multiples and prime factors", makers: pick(JSS1_FACTORS, 0, 1) },
    { title: "Highest common factor (HCF)", makers: pick(JSS1_FACTORS, 2) },
    { title: "Lowest common multiple (LCM)", makers: pick(JSS1_FACTORS, 3, 4) },
    {
      title: "Tests of divisibility",
      makers: [
        (rng) => {
          const d = rng.pick([2, 3, 4, 5, 6, 9, 10]);
          const yes = d * rng.int(1001, 9999);
          const no = (k: number) => {
            let v = yes + k;
            while (v % d === 0) v++;
            return commas(v);
          };
          return mk(
            `Which of these numbers is divisible by ${d}?`,
            commas(yes),
            [no(1), no(4), no(7)],
            [`A number divides by ${d} if ${DIV_RULES[d]}.`, `${commas(yes)} passes the test.`],
            (k) => no(10 + k),
            "Divisibility tests save long division: check digits, not the whole number.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 3 ----------
export const J2C3: SyllabusChapter = {
  n: 3,
  title: "Squares and square roots",
  term: 1,
  world: "workshop",
  sections: [
    {
      title: "Squares of numbers",
      makers: [
        (rng) => {
          const n = rng.int(11, 35);
          return mk(
            `Find the square of ${n}.`,
            commas(n * n),
            [String(2 * n), commas(n * n + 10), commas((n - 1) * (n + 1))],
            [`${n}² = ${n} × ${n} = ${commas(n * n)}.`],
            (k) => commas(n * n + k * 2),
            "Squaring means multiplying a number by itself, not doubling it.",
          );
        },
        (rng) => {
          const q = rng.int(2, 12);
          let p = rng.int(1, q - 1);
          while (gcd(p, q) !== 1) p = rng.int(1, q - 1);
          return mk(
            `Find the square of ${p}/${q}.`,
            frac(p * p, q * q),
            [frac(2 * p, q), frac(p * p, q), frac(p, q * q)],
            [`(${p}/${q})² = ${p}²/${q}² = ${p * p}/${q * q}${gcd(p, q) > 1 ? ` = ${frac(p * p, q * q)}` : ""}.`],
            (k) => frac(p * p + k, q * q),
          );
        },
      ],
    },
    {
      title: "Square roots of perfect squares by factors",
      makers: [
        (rng) => {
          const [a, b, c] = [rng.int(1, 3), rng.int(0, 2), rng.int(0, 1)];
          const root = 2 ** a * 3 ** b * 5 ** c;
          const n = root * root;
          const fac = [`2${sup(2 * a)}`, b ? `3${sup(2 * b)}` : "", c ? `5${sup(2 * c)}` : ""].filter(Boolean);
          return mk(
            `Use prime factors to find √${commas(n)}.`,
            String(root),
            [String(n / 2), String(root * 2), String(root + 2)],
            [
              `${commas(n)} = ${fac.join(" × ")}.`,
              "Halve each power to take the square root.",
              `√${commas(n)} = ${root}.`,
            ],
            (k) => String(root + k + 3),
            "A perfect square has only EVEN powers in its prime factors.",
          );
        },
        (rng) => {
          const p = rng.int(1, 9);
          const q = rng.int(p + 1, 13);
          const g = gcd(p, q);
          const [pp, qq] = [p / g, q / g];
          return mk(
            `Find √(${pp * pp}/${qq * qq}).`,
            frac(pp, qq),
            [frac(pp * pp, qq), frac(pp, qq * qq), frac(pp * 2, qq * 2 + 1)],
            [`√${pp * pp} = ${pp} and √${qq * qq} = ${qq}.`, `So the answer is ${frac(pp, qq)}.`],
            (k) => frac(pp + k, qq + k + 1),
          );
        },
      ],
    },
    {
      title: "Square roots from tables and estimation",
      makers: [
        (rng) => {
          let n = rng.int(10, 150);
          while (Number.isInteger(Math.sqrt(n))) n++;
          const lo = Math.floor(Math.sqrt(n));
          return mk(
            `Between which two whole numbers does √${n} lie?`,
            `${lo} and ${lo + 1}`,
            [`${lo - 1} and ${lo}`, `${lo + 1} and ${lo + 2}`, `${Math.floor(n / 2)} and ${Math.floor(n / 2) + 1}`],
            [
              `${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) * (lo + 1)}.`,
              `${n} is between them, so √${n} is between ${lo} and ${lo + 1}.`,
            ],
            (k) => `${lo + k + 1} and ${lo + k + 2}`,
          );
        },
        (rng) => {
          const n = rng.int(2, 99);
          const r = Math.sqrt(n);
          return mk(
            `Use square root tables (or a calculator) to find √${n} to 2 decimal places.`,
            r.toFixed(2),
            [(n / 2).toFixed(2), (r + 0.1).toFixed(2), (r - 0.1).toFixed(2)],
            [
              `√${n} ≈ ${r.toFixed(4)}.`,
              `To 2 decimal places: ${r.toFixed(2)}.`,
              `Check: ${r.toFixed(2)}² ≈ ${(Number(r.toFixed(2)) ** 2).toFixed(2)}.`,
            ],
            (k) => (r + 0.2 * (k + 1)).toFixed(2),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 4 ----------
export const J2C4: SyllabusChapter = {
  n: 4,
  title: "Percentages, ratio, proportion and rate",
  term: 1,
  world: "market",
  sections: [
    { title: "Percentage of a quantity", makers: pick(JSS1_PERCENT, 3) },
    {
      title: "One quantity as a percentage of another",
      makers: [
        (rng) => {
          const total = rng.pick([20, 25, 40, 50, 80, 200]);
          const part = rng.int(1, total - 1);
          const p = (part / total) * 100;
          return mk(
            `A student scored ${part} out of ${total}. What is the score as a percentage?`,
            `${num(p, 1)}%`,
            [`${num((total / part) * 100, 1)}%`, `${part}%`, `${num(100 - p, 1)}%`],
            [`${part}/${total} × 100% = ${num(p, 1)}%.`],
            (k) => `${num(p + k, 1)}%`,
          );
        },
        (rng) => {
          const cm = rng.int(5, 95);
          return mk(
            `Express ${cm} cm as a percentage of 2 m.`,
            `${num(cm / 2, 1)}%`,
            [`${cm * 50}%`, `${cm / 2 / 100}%`, `${cm}%`],
            ["Change to the same unit first: 2 m = 200 cm.", `${cm}/200 × 100% = ${num(cm / 2, 1)}%.`],
            (k) => `${num(cm / 2 + k, 1)}%`,
            "Both quantities must be in the SAME unit before you divide.",
          );
        },
      ],
    },
    {
      title: "Percentage increase and decrease",
      makers: [
        (rng) => {
          const old = rng.int(4, 40) * 500;
          const p = rng.pick([5, 10, 15, 20, 25, 30, 40]);
          const up = rng.next() < 0.5;
          const v = up ? old * (1 + p / 100) : old * (1 - p / 100);
          return mk(
            `The price of a bag of rice was ${naira(old)}. It ${up ? "increased" : "decreased"} by ${p}%. Find the new price.`,
            naira(v),
            [naira((old * p) / 100), naira(up ? old * (1 - p / 100) : old * (1 + p / 100)), naira(old + (up ? p : -p))],
            [
              `${p}% of ${naira(old)} = ${naira((old * p) / 100)}.`,
              `New price = ${naira(old)} ${up ? "+" : "−"} ${naira((old * p) / 100)} = ${naira(v)}.`,
            ],
            (k) => naira(v + k * 50),
          );
        },
        (rng) => {
          const old = rng.int(2, 20) * 50;
          const p = rng.pick([10, 20, 25, 40, 50]);
          const rise = rng.next() < 0.5;
          const nw = rise ? old * (1 + p / 100) : old * (1 - p / 100);
          return mk(
            `A school's population changed from ${old} to ${nw}. Find the percentage ${rise ? "increase" : "decrease"}.`,
            `${p}%`,
            [`${num((Math.abs(nw - old) / nw) * 100, 1)}%`, `${Math.abs(nw - old)}%`, `${100 - p}%`],
            [`Change = ${Math.abs(nw - old)}.`, `Percentage change = ${Math.abs(nw - old)}/${old} × 100% = ${p}%.`],
            (k) => `${p + 5 * k}%`,
            "Always divide the change by the ORIGINAL value.",
          );
        },
      ],
    },
    {
      title: "Ratio",
      makers: [
        (rng) => {
          const g = rng.int(2, 12);
          let [a, b] = [rng.int(1, 9), rng.int(1, 9)];
          while (gcd(a, b) !== 1 || a === b) [a, b] = [rng.int(1, 9), rng.int(1, 9)];
          return mk(
            `Express ${a * g} : ${b * g} in its simplest form.`,
            `${a} : ${b}`,
            [`${b} : ${a}`, `${a * 2} : ${b * 2}`, `${a + 1} : ${b + 1}`],
            [`Divide both parts by the HCF, ${g}.`, `${a * g} : ${b * g} = ${a} : ${b}.`],
            (k) => `${a + k + 1} : ${b}`,
          );
        },
        (rng) => {
          const m = rng.int(2, 9);
          const cm = rng.int(10, 90);
          const g = gcd(m * 100, cm);
          return mk(
            `Express ${m} m : ${cm} cm as a ratio in its simplest form.`,
            `${(m * 100) / g} : ${cm / g}`,
            [`${m} : ${cm}`, `${cm / g} : ${(m * 100) / g}`, `${m * 10} : ${cm}`],
            [`Same units first: ${m} m = ${m * 100} cm.`, `${m * 100} : ${cm} = ${(m * 100) / g} : ${cm / g}.`],
            (k) => `${(m * 100) / g + k} : ${cm / g}`,
          );
        },
      ],
    },
    {
      title: "Sharing in a given ratio",
      makers: [
        (rng) => {
          const a = rng.int(1, 7);
          let b = rng.int(1, 7);
          while (a === b) b = rng.int(1, 7);
          const unit = rng.int(2, 20) * 100;
          const total = (a + b) * unit;
          return mk(
            `Share ${naira(total)} between Tola and Musa in the ratio ${a} : ${b}. How much does Tola get?`,
            naira(a * unit),
            [naira(b * unit), naira(total / a), naira(total / 2)],
            [
              `Total parts = ${a} + ${b} = ${a + b}.`,
              `Tola gets ${a}/${a + b} × ${naira(total)} = ${naira(a * unit)}.`,
            ],
            (k) => naira(a * unit + k * 100),
            "Add the ratio parts first; each person gets their parts over the total parts.",
          );
        },
      ],
    },
    {
      title: "Ratio and percentage; proportion and rate",
      makers: [
        (rng) => {
          const [a, b] = rng.pick([
            [1, 3],
            [1, 4],
            [2, 3],
            [3, 7],
            [1, 9],
            [3, 2],
          ] as const);
          const p = (a / (a + b)) * 100;
          return mk(
            `Boys and girls in a class are in the ratio ${a} : ${b}. What percentage of the class are boys?`,
            `${num(p, 1)}%`,
            [`${num((a / b) * 100, 1)}%`, `${num(100 - p, 1)}%`, `${a}%`],
            [`Boys are ${a} out of ${a + b} parts.`, `${a}/${a + b} × 100% = ${num(p, 1)}%.`],
            (k) => `${num(p + 5 * k, 1)}%`,
          );
        },
        (rng) => {
          const n = rng.int(3, 9);
          const price = rng.int(2, 30) * 50;
          const m = rng.int(2, 15);
          return mk(
            `${n} exercise books cost ${naira(n * price)}. Find the cost of ${m} books at the same rate.`,
            naira(m * price),
            [naira(n * price * m), naira(price), naira((n * price) / m)],
            [
              `Cost of 1 book = ${naira(n * price)} ÷ ${n} = ${naira(price)}.`,
              `Cost of ${m} books = ${m} × ${naira(price)} = ${naira(m * price)}.`,
            ],
            (k) => naira(m * price + k * 50),
            "Unitary method: first find the cost of ONE.",
          );
        },
        (rng) => {
          const speed = rng.int(4, 12) * 10;
          const t = rng.int(2, 6);
          return mk(
            `A bus travels ${speed * t} km in ${t} hours. Find its average speed (rate).`,
            `${speed} km/h`,
            [`${speed * t * t} km/h`, `${t * 10} km/h`, `${speed + t} km/h`],
            ["Rate (speed) = distance ÷ time.", `${speed * t} ÷ ${t} = ${speed} km/h.`],
            (k) => `${speed + 5 * k} km/h`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 5 ----------
export const J2C5: SyllabusChapter = {
  n: 5,
  title: "Household arithmetic",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Budgeting",
      makers: [
        (rng) => {
          const inc = rng.int(6, 30) * 5000;
          const parts = [rng.pick([20, 25, 30]), rng.pick([10, 15]), rng.pick([5, 10])];
          const spent = (inc * (parts[0] + parts[1] + parts[2])) / 100;
          return mk(
            `Mr Okon earns ${naira(inc)} a month. He budgets ${parts[0]}% for food, ${parts[1]}% for rent and ${parts[2]}% for transport. How much is left for other things?`,
            naira(inc - spent),
            [naira(spent), naira(inc - (inc * parts[0]) / 100), naira(inc / 3)],
            [
              `Total budgeted = ${parts[0] + parts[1] + parts[2]}% = ${naira(spent)}.`,
              `Left = ${naira(inc)} − ${naira(spent)} = ${naira(inc - spent)}.`,
            ],
            (k) => naira(inc - spent + k * 1000),
          );
        },
      ],
    },
    {
      title: "Savings",
      makers: [
        (rng) => {
          const s = rng.int(2, 20) * 500;
          const wk = rng.pick([12, 20, 26, 52]);
          return mk(
            `Ada saves ${naira(s)} every week. How much will she have saved after ${wk} weeks?`,
            naira(s * wk),
            [naira(s * 12), naira(s + wk), naira((s * wk) / 2)],
            [`${wk} × ${naira(s)} = ${naira(s * wk)}.`],
            (k) => naira(s * wk + k * 500),
          );
        },
      ],
    },
    {
      title: "Rent and rates",
      makers: [
        (rng) => {
          const m = rng.int(8, 60) * 1000;
          const yrs = rng.int(1, 3);
          return mk(
            `A flat is rented at ${naira(m)} per month. The landlord asks for ${yrs} year${yrs > 1 ? "s'" : "'s"} rent in advance. How much is that?`,
            naira(m * 12 * yrs),
            [naira(m * yrs), naira(m * 12), naira(m * 10 * yrs)],
            [
              `1 year = 12 months: 12 × ${naira(m)} = ${naira(m * 12)}.`,
              `${yrs} × ${naira(m * 12)} = ${naira(m * 12 * yrs)}.`,
            ],
            (k) => naira(m * 12 * yrs + k * 1000),
          );
        },
      ],
    },
    {
      title: "Bills: electricity, telephone and water",
      makers: [
        (rng) => {
          const prev = rng.int(1000, 5000);
          const used = rng.int(60, 400);
          const rate = rng.pick([45, 60, 75, 80]);
          const fixed = rng.pick([0, 500, 1000]);
          return mk(
            `An electricity meter read ${prev} units last month and ${prev + used} units this month. Each unit costs ₦${rate}${fixed ? ` and there is a fixed charge of ${naira(fixed)}` : ""}. Find the bill.`,
            naira(used * rate + fixed),
            [naira((prev + used) * rate + fixed), naira(used * rate), naira(prev * rate + fixed)],
            [
              `Units used = ${prev + used} − ${prev} = ${used}.`,
              `Bill = ${used} × ₦${rate}${fixed ? ` + ${naira(fixed)}` : ""} = ${naira(used * rate + fixed)}.`,
            ],
            (k) => naira(used * rate + fixed + k * rate),
            "Use the DIFFERENCE between the two meter readings, not the reading itself.",
          );
        },
        (rng) => {
          const mins = rng.int(40, 300);
          const rate = rng.pick([6, 8, 10, 12]);
          return mk(
            `A phone plan charges ₦${rate} per minute. Chidi made calls for ${mins} minutes. What is the call charge?`,
            naira(mins * rate),
            [naira(mins + rate), naira((mins * rate) / 60), naira(mins * (rate + 2))],
            [`${mins} × ₦${rate} = ${naira(mins * rate)}.`],
            (k) => naira(mins * rate + k * 10),
          );
        },
      ],
    },
    {
      title: "Taxes: income tax (PAYE) and property tax",
      makers: [
        (rng) => {
          const inc = rng.int(10, 60) * 50000;
          const free = rng.pick([200000, 300000, 400000]);
          const rate = rng.pick([5, 7, 10, 15]);
          const taxable = Math.max(inc - free, 0);
          return mk(
            `A worker earns ${naira(inc)} a year. The first ${naira(free)} is tax-free and the rest is taxed at ${rate}%. How much tax does the worker pay?`,
            naira((taxable * rate) / 100),
            [naira((inc * rate) / 100), naira(taxable), naira((free * rate) / 100)],
            [
              `Taxable income = ${naira(inc)} − ${naira(free)} = ${naira(taxable)}.`,
              `Tax = ${rate}% of ${naira(taxable)} = ${naira((taxable * rate) / 100)}.`,
            ],
            (k) => naira((taxable * rate) / 100 + k * 500),
            "Tax is on the TAXABLE income: subtract the allowances first.",
          );
        },
        (rng) => {
          const val = rng.int(4, 40) * 500000;
          const rate = rng.pick([0.5, 1, 1.5, 2]);
          return mk(
            `A house is valued at ${naira(val)}. The property tax is ${rate}% of the value each year. Find the tax.`,
            naira((val * rate) / 100),
            [naira((val * rate) / 10), naira(val * rate), naira((val * rate) / 1000)],
            [`${rate}/100 × ${naira(val)} = ${naira((val * rate) / 100)}.`],
            (k) => naira((val * rate) / 100 + k * 1000),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 6 ----------
export const J2C6: SyllabusChapter = {
  n: 6,
  title: "Commercial arithmetic",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Profit and loss per cent",
      makers: [
        (rng) => {
          const cp = rng.int(4, 40) * 500;
          const p = rng.pick([5, 10, 12, 15, 20, 25, 30]);
          const gain = rng.next() < 0.6;
          const sp = gain ? cp * (1 + p / 100) : cp * (1 - p / 100);
          return mk(
            `A trader bought a radio for ${naira(cp)} and sold it for ${naira(sp)}. Find the ${gain ? "profit" : "loss"} per cent.`,
            `${p}%`,
            [`${num((Math.abs(sp - cp) / sp) * 100, 1)}%`, `${p + 5}%`, `${100 - p}%`],
            [
              `${gain ? "Profit" : "Loss"} = ${naira(Math.abs(sp - cp))}.`,
              `${gain ? "Profit" : "Loss"} % = ${naira(Math.abs(sp - cp))} ÷ ${naira(cp)} × 100% = ${p}%.`,
            ],
            (k) => `${p + 5 * k + 5}%`,
            "Profit or loss per cent is always on the COST price.",
          );
        },
        (rng) => {
          const cp = rng.int(4, 40) * 500;
          const p = rng.pick([10, 20, 25, 30]);
          return mk(
            `A shirt cost ${naira(cp)}. At what price must it be sold to make a ${p}% profit?`,
            naira(cp * (1 + p / 100)),
            [naira((cp * p) / 100), naira(cp * (1 - p / 100)), naira(cp + p)],
            [
              `Profit = ${p}% of ${naira(cp)} = ${naira((cp * p) / 100)}.`,
              `Selling price = ${naira(cp * (1 + p / 100))}.`,
            ],
            (k) => naira(cp * (1 + p / 100) + k * 100),
          );
        },
      ],
    },
    { title: "Simple interest", makers: pick(SS3_FINANCE, 0) },
    {
      title: "Discount",
      makers: [
        (rng) => {
          const mp = rng.int(4, 60) * 500;
          const d = rng.pick([5, 10, 15, 20, 25]);
          return mk(
            `A shop gives a ${d}% discount on a pair of shoes marked ${naira(mp)}. How much does the customer pay?`,
            naira(mp * (1 - d / 100)),
            [naira((mp * d) / 100), naira(mp * (1 + d / 100)), naira(mp - d)],
            [
              `Discount = ${d}% of ${naira(mp)} = ${naira((mp * d) / 100)}.`,
              `Pay = ${naira(mp)} − ${naira((mp * d) / 100)} = ${naira(mp * (1 - d / 100))}.`,
            ],
            (k) => naira(mp * (1 - d / 100) + k * 100),
          );
        },
      ],
    },
    {
      title: "Hire purchase (instalmental buying)",
      makers: [
        (rng) => {
          const cash = rng.int(20, 150) * 1000;
          const dep = rng.int(2, 6) * 5000;
          const n = rng.pick([6, 10, 12]);
          const inst = Math.round((cash * 1.2 - dep) / n / 100) * 100;
          const hp = dep + n * inst;
          return mk(
            `A fridge costs ${naira(cash)} cash. On hire purchase you pay a deposit of ${naira(dep)} and ${n} monthly instalments of ${naira(inst)}. How much more is hire purchase than cash?`,
            naira(hp - cash),
            [naira(hp), naira(hp - dep), naira(cash - dep)],
            [
              `Hire purchase price = ${naira(dep)} + ${n} × ${naira(inst)} = ${naira(hp)}.`,
              `Extra = ${naira(hp)} − ${naira(cash)} = ${naira(hp - cash)}.`,
            ],
            (k) => naira(hp - cash + k * 500),
            "Do not forget to add the deposit to the instalments.",
          );
        },
      ],
    },
    {
      title: "Commission",
      makers: [
        (rng) => {
          const sales = rng.int(10, 200) * 5000;
          const c = rng.pick([2, 2.5, 3, 5, 10]);
          return mk(
            `An agent is paid ${c}% commission on sales. She sold goods worth ${naira(sales)}. Find her commission.`,
            naira((sales * c) / 100),
            [naira((sales * c) / 10), naira(sales * c), naira(sales - (sales * c) / 100)],
            [`Commission = ${c}/100 × ${naira(sales)} = ${naira((sales * c) / 100)}.`],
            (k) => naira((sales * c) / 100 + k * 250),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 7 ----------
export const J2C7: SyllabusChapter = {
  n: 7,
  title: "Approximation and estimation",
  term: 1,
  world: "market",
  sections: [
    { title: "Rounding off whole numbers", makers: pick(SS2_APPROXIMATION, 0) },
    { title: "Decimal places", makers: pick(SS2_APPROXIMATION, 1) },
    { title: "Significant figures", makers: pick(SS2_APPROXIMATION, 2) },
    { title: "Estimation in calculations and everyday life", makers: pick(SS2_APPROXIMATION, 3, 6) },
  ],
};

// ---------- Chapter 8 ----------
export const J2C8: SyllabusChapter = {
  n: 8,
  title: "Directed numbers",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Addition and subtraction of directed numbers", makers: pick(JSS1_INTEGERS, 2) },
    {
      title: "Multiplication of directed numbers",
      makers: [
        (rng) => {
          const a = nonZero(rng, -12, 12);
          let b = nonZero(rng, -12, 12);
          if (a > 0 && b > 0) b = -b;
          const v = a * b;
          return mk(
            `Simplify (${signed(a)}) × (${signed(b)}).`,
            signed(v),
            [signed(-v), signed(a + b), signed(Math.abs(a) + Math.abs(b))],
            [
              `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(v)}.`,
              `${a < 0 === b < 0 ? "Same signs give +" : "Different signs give −"}: ${signed(v)}.`,
            ],
            (k) => signed(v + k + 1),
            "× or ÷: same signs → positive; different signs → negative.",
          );
        },
        (rng) => {
          const [a, b, c] = [nonZero(rng, -6, 6), -rng.int(1, 6), nonZero(rng, -6, 6)];
          const v = a * b * c;
          return mk(
            `Simplify (${signed(a)}) × (${signed(b)}) × (${signed(c)}).`,
            signed(v),
            [signed(-v), signed(a + b + c), signed(Math.abs(v) + 1)],
            [
              `Count the negative signs: ${[a, b, c].filter((x) => x < 0).length}.`,
              `${[a, b, c].filter((x) => x < 0).length % 2 === 0 ? "Even" : "Odd"} number of negatives → ${v > 0 ? "positive" : "negative"}: ${signed(v)}.`,
            ],
            (k) => signed(v + k + 2),
          );
        },
      ],
    },
    {
      title: "Division of directed numbers",
      makers: [
        (rng) => {
          const q = nonZero(rng, -12, 12);
          let b = nonZero(rng, -9, 9);
          if (q > 0 && b > 0) b = -b;
          const a = q * b;
          return mk(
            `Simplify (${signed(a)}) ÷ (${signed(b)}).`,
            signed(q),
            [signed(-q), signed(a - b), signed(a * b)],
            [
              `${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)}.`,
              `${a < 0 === b < 0 ? "Same signs give +" : "Different signs give −"}: ${signed(q)}.`,
            ],
            (k) => signed(q + k + 1),
            "× or ÷: same signs → positive; different signs → negative.",
          );
        },
      ],
    },
    {
      title: "Additive and multiplicative inverses; identity",
      makers: [
        (rng) => {
          const a = nonZero(rng, -15, 15);
          return mk(
            `What is the additive inverse of ${signed(a)}?`,
            signed(-a),
            [signed(a), `1/${signed(a)}`, "0"],
            [
              `The additive inverse is the number that adds to ${signed(a)} to give 0 (the additive identity).`,
              `${signed(a)} + (${signed(-a)}) = 0.`,
            ],
            (k) => signed(-a + k),
          );
        },
        (rng) => {
          const p = nonZero(rng, -9, 9);
          let q = rng.int(2, 9);
          while (gcd(p, q) !== 1 || Math.abs(p) === q) q = rng.int(2, 9);
          return mk(
            `What is the multiplicative inverse of ${frac(p, q)}?`,
            frac(q, p),
            [frac(-p, q), frac(-q, p), "1"],
            [
              `The multiplicative inverse multiplies to give 1 (the multiplicative identity).`,
              `${frac(p, q)} × ${frac(q, p)} = 1.`,
            ],
            (k) => frac(q + k, p),
            "Additive identity = 0; multiplicative identity = 1.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 9 ----------
const TOWNS = ["Lagos", "Ibadan", "Ilorin", "Abuja", "Kaduna"];
export const J2C9: SyllabusChapter = {
  n: 9,
  title: "Tables and charts",
  term: 2,
  world: "motor-park",
  sections: [
    {
      title: "Timetables and flight schedules",
      makers: [
        (rng) => {
          const dh = rng.int(6, 14);
          const dm = rng.pick([0, 15, 30, 45]);
          const dur = rng.int(40, 200);
          const end = dh * 60 + dm + dur;
          const t = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
          const kind = rng.next() < 0.5 ? "flight" : "bus";
          return mk(
            `A ${kind} leaves at ${t(dh * 60 + dm)} and arrives at ${t(end)}. How long is the journey?`,
            `${Math.floor(dur / 60)} h ${dur % 60} min`,
            [
              `${Math.floor(dur / 60) + 1} h ${dur % 60} min`,
              `${Math.floor(dur / 60)} h ${(dur % 60) + 10} min`,
              `${Math.floor(dur / 60) + 1} h ${(dur % 60) + 10} min`,
            ],
            [
              `From ${t(dh * 60 + dm)} to ${t(end)} is ${dur} minutes.`,
              `${dur} min = ${Math.floor(dur / 60)} h ${dur % 60} min.`,
            ],
            (k) => `${Math.floor(dur / 60)} h ${(dur % 60) + 5 * k} min`,
            "Count on to the next whole hour first, then add the rest.",
          );
        },
      ],
    },
    {
      title: "Road distance tables",
      makers: [
        (rng) => {
          const pos = [0, 130, 290, 820, 1000];
          const d = pos.map((p) => pos.map((q) => Math.abs(p - q)));
          const [a, b] = rng.shuffle([0, 1, 2, 3, 4]).slice(0, 2);
          const via = [0, 1, 2, 3, 4].find((x) => x !== a && x !== b && Math.min(a, b) < x && x < Math.max(a, b));
          return mk(
            `A road-distance table gives: ${TOWNS[a]}–${TOWNS[b]} ${d[a][b]} km${via !== undefined ? `, ${TOWNS[a]}–${TOWNS[via]} ${d[a][via]} km` : ""}. A driver goes from ${TOWNS[a]} to ${TOWNS[b]} and back. How far is that?`,
            `${2 * d[a][b]} km`,
            [`${d[a][b]} km`, `${d[a][b] + 100} km`, `${4 * d[a][b]} km`],
            [
              `One way = ${d[a][b]} km (read where the row and column meet).`,
              `There and back = 2 × ${d[a][b]} = ${2 * d[a][b]} km.`,
            ],
            (k) => `${2 * d[a][b] + 10 * k} km`,
          );
        },
      ],
    },
    {
      title: "Conversion graphs and ready reckoners",
      makers: [
        (rng) => {
          const rate = rng.pick([1500, 1600, 1550]);
          const usd = rng.int(2, 40) * 5;
          return mk(
            `A conversion graph shows $10 = ₦${commas(rate * 10)}. How many naira is $${usd}?`,
            naira(usd * rate),
            [naira(usd * rate * 10), naira((usd * rate) / 10), naira(usd + rate)],
            [`$1 = ₦${commas(rate)}.`, `$${usd} = ${usd} × ₦${commas(rate)} = ${naira(usd * rate)}.`],
            (k) => naira(usd * rate + k * 500),
          );
        },
        (rng) => {
          const km = rng.int(2, 30) * 8;
          return mk(
            `A conversion graph shows that 8 km = 5 miles. Convert ${km} km to miles.`,
            `${(km / 8) * 5} miles`,
            [`${(km / 5) * 8} miles`, `${km} miles`, `${km / 8} miles`],
            [`${km} ÷ 8 = ${km / 8} groups of 8 km.`, `${km / 8} × 5 = ${(km / 8) * 5} miles.`],
            (k) => `${(km / 8) * 5 + k} miles`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 10 ----------
export const J2C10: SyllabusChapter = {
  n: 10,
  title: "Expansion and factorisation",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Algebraic terms and substitution",
      makers: [
        (rng) => {
          const [a, b, c] = [rng.int(2, 6), nonZero(rng, -5, 5), rng.int(1, 9)];
          const [x, y] = [nonZero(rng, -4, 5), nonZero(rng, -4, 5)];
          const v = a * x * x + b * x * y - c;
          return mk(
            `If x = ${signed(x)} and y = ${signed(y)}, find the value of ${a}x²${term(b, "xy")} − ${c}.`,
            signed(v),
            [signed(a * 2 * x + b * x * y - c), signed(-v), signed(a * x * x - b * x * y - c)],
            [
              `${a}(${signed(x)})² = ${a * x * x}; ${b}(${signed(x)})(${signed(y)}) = ${signed(b * x * y)}.`,
              `${a * x * x} ${b * x * y < 0 ? "−" : "+"} ${Math.abs(b * x * y)} − ${c} = ${signed(v)}.`,
            ],
            (k) => signed(v + k + 1),
            "Put brackets round negative numbers when you substitute.",
          );
        },
      ],
    },
    {
      title: "Expanding a(b + c)",
      makers: [
        (rng) => {
          const k = nonZero(rng, -7, 7);
          const [a, b] = [rng.int(1, 9), nonZero(rng, -9, 9)];
          return mk(
            `Expand ${k === -1 ? "−" : k === 1 ? "" : signed(k)}(${lin(a, b)}).`,
            lin(k * a, k * b),
            [lin(k * a, b), lin(a + k, b + k), lin(k * a, -k * b)],
            [`Multiply every term inside by ${signed(k)}.`, `= ${lin(k * a, k * b)}.`],
            (j) => lin(k * a + j, k * b),
          );
        },
        (rng) => {
          const [p, q] = [rng.int(2, 6), rng.int(2, 6)];
          const v = rng.pick(["a", "m", "x"]);
          return mk(
            `Expand ${p}${v}(${q}${v} − ${p + q}).`,
            `${p * q}${v}² − ${p * (p + q)}${v}`,
            [`${p * q}${v} − ${p * (p + q)}${v}`, `${p * q}${v}² − ${p + q}`, `${p + q}${v}² − ${p * (p + q)}${v}`],
            [`${p}${v} × ${q}${v} = ${p * q}${v}²; ${p}${v} × ${p + q} = ${p * (p + q)}${v}.`],
            (k) => `${p * q}${v}² − ${p * (p + q) + k}${v}`,
          );
        },
      ],
    },
    {
      title: "Expanding (a + b)(c + d)",
      makers: [
        (rng) => {
          const [a, b] = [nonZero(rng, -9, 9), nonZero(rng, -9, 9)];
          const ans = `x²${term(a + b, "x")}${term(a * b)}`.replace("x² + 0x", "x²");
          return mk(
            `Expand (x ${a < 0 ? "−" : "+"} ${Math.abs(a)})(x ${b < 0 ? "−" : "+"} ${Math.abs(b)}).`,
            ans,
            [`x²${term(a * b)}`, `x²${term(a * b, "x")}${term(a + b)}`, `x²${term(a + b, "x")}${term(-a * b)}`],
            [
              `x × x = x²; x × (${signed(b)}) + (${signed(a)}) × x = ${lead(a + b, "x")}; (${signed(a)}) × (${signed(b)}) = ${signed(a * b)}.`,
              `= ${ans}.`,
            ],
            (k) => `x²${term(a + b + k, "x")}${term(a * b)}`,
            "Each term in the first bracket multiplies each term in the second: 4 products.",
          );
        },
      ],
    },
    {
      title: "Factors of algebraic terms; factorising by a common factor",
      makers: [
        (rng) => {
          const g = rng.int(2, 9);
          let [a, b] = [rng.int(1, 6), rng.int(1, 6)];
          while (gcd(a, b) !== 1) [a, b] = [rng.int(1, 6), rng.int(1, 6)];
          return mk(
            `Factorise ${g * a}x² + ${g * b}x.`,
            `${g}x(${lin(a, b)})`,
            [
              `${g}(${lead(a, "x²")} + ${lead(b, "x")})`,
              `x(${g * a}x + ${g * b})`,
              `${g}x(${lead(a, "x")} + ${lead(b, "x")})`,
            ],
            [`The HCF of ${g * a}x² and ${g * b}x is ${g}x.`, `Divide each term by ${g}x: ${g}x(${lin(a, b)}).`],
            (k) => `${g}x(${lin(a + k, b)})`,
            "Take out the HCF of the numbers AND the letters.",
          );
        },
        (rng) => {
          const [p, q] = [rng.int(2, 9), rng.int(2, 9)];
          const v = rng.pick(["a", "b", "y"]);
          return mk(
            `What is the HCF of ${p * q}${v}² and ${p * (q + 1)}${v}?`,
            `${p}${v}`,
            [`${p}${v}²`, `${p * q}${v}`, `${v}`],
            [
              `Numbers: HCF of ${p * q} and ${p * (q + 1)} is ${gcd(p * q, p * (q + 1)) === p ? p : gcd(p * q, p * (q + 1))}. Letters: the lowest power of ${v} is ${v}.`,
            ],
            (k) => `${p + k}${v}`,
          );
        },
      ],
    },
    {
      title: "Simplifying algebraic fractions",
      makers: [
        (rng) => {
          const a = rng.int(2, 4);
          const b = rng.int(a + 1, 6);
          const [p, q] = [rng.int(1, a - 1), rng.int(1, b - 1)];
          const L = (a * b) / gcd(a, b);
          const top = p * (L / a) + q * (L / b);
          const g = gcd(top, L);
          return mk(
            `Simplify ${p === 1 ? "" : p}x/${a} + ${q === 1 ? "" : q}x/${b}.`,
            `${top / g === 1 ? "" : top / g}x/${L / g}`.replace(/x\/1$/, "x"),
            [`${p + q}x/${a + b}`, `${p + q}x/${a * b}`, `${top}x/${L * 2}`],
            [
              `LCM of ${a} and ${b} is ${L}.`,
              `= (${lead(p * (L / a), "x")} + ${lead(q * (L / b), "x")})/${L} = ${top}x/${L}${g > 1 ? ` = ${top / g}x/${L / g}` : ""}.`,
            ],
            (k) => `${top + k}x/${L}`,
            "Never add the denominators: find their LCM.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 11 ----------
export const J2C11: SyllabusChapter = {
  n: 11,
  title: "Simple equations",
  term: 2,
  world: "exam-hall",
  sections: [
    { title: "Solving equations by the balance method", makers: pick(JSS1_EQUATIONS, "Solving simple equations by balancing", "Solving equations by collecting like terms") },
    {
      title: "Equations with brackets",
      makers: [
        (rng) => {
          const x = rng.int(-5, 10);
          const [a, b] = [rng.int(2, 6), nonZero(rng, -6, 6)];
          const c = rng.int(1, a - 1);
          const rhs = a * (x + b) - c * x;
          return mk(
            `Solve ${a}(x ${b < 0 ? "−" : "+"} ${Math.abs(b)}) = ${lin(c, rhs)}.`,
            `x = ${signed(x)}`,
            [`x = ${signed(x + b)}`, `x = ${signed(-x)}`, `x = ${signed(x + 1)}`],
            [
              `Expand: ${lin(a, a * b)} = ${lin(c, rhs)}.`,
              a - c === 1
                ? `Collect terms: x = ${signed(x)}.`
                : `${a - c}x = ${signed(rhs - a * b)}, so x = ${signed(x)}.`,
            ],
            (k) => `x = ${signed(x + k + 2)}`,
          );
        },
      ],
    },
    {
      title: "Equations with fractions",
      makers: [
        (rng) => {
          const [a, b] = rng.pick([
            [2, 3],
            [3, 4],
            [2, 5],
            [4, 6],
            [3, 5],
          ] as const);
          const L = (a * b) / gcd(a, b);
          const x = L * rng.int(1, 6);
          const r = x / a + x / b;
          return mk(
            `Solve x/${a} + x/${b} = ${r}.`,
            `x = ${x}`,
            [`x = ${r * (a + b)}`, `x = ${num((r * a * b) / (a + b) + 1, 2)}`, `x = ${r}`],
            [
              `Multiply every term by the LCM, ${L}: ${L / a}x + ${L / b}x = ${r * L}.`,
              `${L / a + L / b}x = ${r * L}, so x = ${x}.`,
            ],
            (k) => `x = ${x + k * 2}`,
            "Clear the fractions first by multiplying EVERY term by the LCM of the denominators.",
          );
        },
      ],
    },
    { title: "Word problems leading to simple equations", makers: pick(JSS1_EQUATIONS, "Translating word problems into equations", "Word problems involving simple equations") },
  ],
};
