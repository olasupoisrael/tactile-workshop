// src/lib/class-practice/syllabus/p5-extra.ts
// More kinds of question for Primary 5 (NERDC scheme, 28 chapters), so every
// unit has at least three. SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { frac, gcd } from "./helpers";
import { facts, mk, roman, words } from "./jss1";
import { PEOPLE, c, naira } from "./primary-kit";

const who = (rng: Rng) => rng.pick(PEOPLE);
const S = String;
const bin = (n: number) => `${n.toString(2)}₂`;
const dec = (x: number, dp = 2) => String(Math.round(x * 10 ** dp) / 10 ** dp);
const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

const ch1to4: ExtraMakers = {
  "1|Counting and writing numbers in thousands and millions": [
    (rng) => {
      const n = rng.int(1, 9) * 1000000 + rng.int(100, 999) * 1000;
      return mk(`Write ${c(n)} in words.`, words(n), [words(n + 1000000), words(n + 10000), words(n / 1000)], [`Millions first, then thousands.`, `${c(n)} = ${words(n)}.`], (k) => words(n + 1000 * (k + 1)));
    },
    (rng) => {
      const m = rng.int(2, 9);
      const t = rng.int(100, 999);
      return mk(`Write "${words(m)} million, ${words(t)} thousand" in figures.`, c(m * 1000000 + t * 1000), [c(m * 100000 + t * 1000), c(m * 1000000 + t * 100), c(m * 1000000 + t)], [`${m} million = ${c(m * 1000000)}.`, `${t} thousand = ${c(t * 1000)}. Add them.`], (k) => c(m * 1000000 + t * 1000 + k + 1));
    },
  ],
  "1|Using the abacus to read numbers": [
    (rng) => {
      const d = [rng.int(1, 9), 0, rng.int(1, 9), rng.int(0, 9)];
      const n = d[0] * 1000 + d[2] * 10 + d[3];
      return mk(`An abacus shows Th: ${d[0]} beads, H: no beads, T: ${d[2]} beads, U: ${d[3]} beads. What number is it?`, c(n), [`${d[0]}${d[2]}${d[3]}`, c(d[0] * 1000 + d[2] * 100 + d[3] * 10), c(n + 100)], [`An empty rod shows 0.`, `${d[0]} thousands, 0 hundreds, ${d[2]} tens, ${d[3]} units = ${c(n)}.`], (k) => c(n + k + 1));
    },
    (rng) => {
      const n = rng.int(10000, 99999);
      const s = String(n);
      return mk(`How many beads go on the thousands rod to show ${c(n)} on an abacus?`, s[1], [s[0], s[2], s[3]].map((x, i, a) => (a.indexOf(x) !== i || x === s[1] ? String((+s[1] + 3 + i) % 10) : x)), [`From the left: ten-thousands, thousands, ...`, `The thousands digit is ${s[1]}.`], (k) => String((+s[1] + 7 + k) % 10));
    },
  ],
  "1|Place value of digits in whole numbers": [
    (rng) => {
      const n = rng.int(1000000, 9999999);
      const d = Math.floor(n / 1000000);
      return mk(`What is the value of the first digit in ${c(n)}?`, c(d * 1000000), [c(d * 100000), S(d), c(d * 10000000)], [`The first digit is in the millions place.`, `${d} × 1,000,000 = ${c(d * 1000000)}.`], (k) => c(d * 1000000 + k + 1));
    },
    (rng) => {
      const a = rng.int(2, 9);
      const n = a * 10000 + rng.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== a)) * 1000 + a * 10 + rng.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== a));
      return mk(`In ${c(n)}, how many times bigger is the value of the first ${a} than the second ${a}?`, c(1000), ["10", "100", "10,000"], [`First ${a} = ${c(a * 10000)}; second ${a} = ${a * 10}.`, `${c(a * 10000)} ÷ ${a * 10} = 1,000.`], (k) => c(1000 * (k + 2)));
    },
  ],
  "1|Place value of digits in decimal numbers": [
    (rng) => {
      const n = rng.int(1001, 9999) / 1000;
      const s = n.toFixed(3);
      return mk(`Which digit is in the thousandths place of ${s}?`, s[4], [s[2], s[3], s[0]].map((x, i, a) => (a.indexOf(x) !== i || x === s[4] ? String((+s[4] + 3 + i) % 10) : x)), [`After the point: tenths, hundredths, thousandths.`, `The third digit after the point is ${s[4]}.`], (k) => String((+s[4] + 7 + k) % 10));
    },
    (rng) => {
      const t = rng.int(1, 9);
      return mk(`What is the value of the digit ${t} in 0.${t}5?`, `${t}/10`, [`${t}/100`, S(t), `${t}/1000`], [`${t} is in the tenths place.`, `Its value is ${t}/10 = 0.${t}.`], (k) => `${t}/${10 + k + 1}`);
    },
  ],
  "2|Changing numbers to Roman numerals and back": [
    (rng) => {
      const n = rng.int(400, 1999);
      return mk(`Write ${c(n)} in Roman numerals.`, roman(n), [roman(n + 100), roman(n + 10), roman(n + 1)], [`Do thousands, hundreds, tens, units in turn.`, `${c(n)} = ${roman(n)}.`], (k) => roman(n + k + 2));
    },
    (rng) => {
      const n = rng.pick([44, 49, 94, 99, 144, 349, 444, 494, 949, 1994]);
      return mk(`What number is ${roman(n)}?`, c(n), [c(n + 10), c(n + 2), c(n - 5)], [`A smaller numeral before a bigger one is taken away (IV = 4, XL = 40, XC = 90, CD = 400, CM = 900).`, `${roman(n)} = ${c(n)}.`], (k) => c(n + k + 20));
    },
  ],
  "2|Adding and subtracting Roman numerals": [
    (rng) => {
      const a = rng.int(30, 90);
      const b = rng.int(5, a - 5);
      return mk(`Work out ${roman(a)} − ${roman(b)}. Give your answer in Roman numerals.`, roman(a - b), [roman(a + b), roman(a - b + 1), roman(a - b + 10)], [`${roman(a)} = ${a}, ${roman(b)} = ${b}.`, `${a} − ${b} = ${a - b} = ${roman(a - b)}.`], (k) => roman(a - b + k + 2));
    },
    (rng) => {
      const a = rng.int(100, 400);
      const b = rng.int(50, 400);
      return mk(`Work out ${roman(a)} + ${roman(b)}. Give your answer as an ordinary number.`, S(a + b), [S(a + b + 10), S(Math.abs(a - b)), S(a + b - 1)], [`${roman(a)} = ${a}; ${roman(b)} = ${b}.`, `${a} + ${b} = ${a + b}.`], (k) => S(a + b + k + 2));
    },
  ],
  "3|Adding numbers in thousands and millions": [
    (rng) => {
      const a = rng.int(1000000, 3000000);
      const b = rng.int(500000, 2000000);
      return mk(`A state has ${c(a)} men and ${c(b)} women. How many people is that?`, c(a + b), [c(a + b + 100000), c(Math.abs(a - b)), c(a + b - 10)], [`${c(a)} + ${c(b)} = ${c(a + b)}.`], (k) => c(a + b + k + 1));
    },
  ],
  "3|Subtracting numbers in thousands and millions": [
    (rng) => {
      const a = rng.int(3000000, 9000000);
      const b = rng.int(1000000, a - 500000);
      return mk(`How much greater is ${c(a)} than ${c(b)}?`, c(a - b), [c(a + b), c(a - b + 1000000), c(a - b - 100)], [`Subtract: ${c(a)} − ${c(b)} = ${c(a - b)}.`], (k) => c(a - b + k + 1));
    },
  ],
  "3|Real-life problems": [
    (rng) => {
      const budget = rng.int(5, 9) * 1000000;
      const spent = rng.int(1000000, budget - 500000);
      return mk(`A school had ${naira(budget)} to spend. It spent ${naira(spent)} on desks. How much is left?`, naira(budget - spent), [naira(budget + spent), naira(budget - spent + 100000), naira(spent)], [`${naira(budget)} − ${naira(spent)} = ${naira(budget - spent)}.`], (k) => naira(budget - spent + k + 1));
    },
  ],
  "4|Multiplying 3-digit numbers by 3-digit numbers": [
    (rng) => {
      const a = rng.int(120, 450);
      const b = rng.int(110, 250);
      return mk(`A hall has ${b} rows of ${a} seats. How many seats is that?`, c(a * b), [c(a * b + a), c(a + b), c(a * (b - 1))], [`${a} × ${b} = ${a} × ${Math.floor(b / 100) * 100} + ${a} × ${b % 100}.`, `= ${c(a * Math.floor(b / 100) * 100)} + ${c(a * (b % 100))} = ${c(a * b)}.`], (k) => c(a * b + 10 * (k + 1)));
    },
    (rng) => {
      const a = rng.int(101, 999);
      const b = rng.pick([100, 200, 300, 500]);
      return mk(`Work out ${a} × ${b}.`, c(a * b), [c(a * (b / 100)), c(a * b * 10), c(a * b + b)], [`${a} × ${b / 100} = ${c(a * (b / 100))}.`, `Then × 100: ${c(a * b)}.`], (k) => c(a * b + 100 * (k + 2)));
    },
  ],
  "4|Dividing 3-digit numbers": [
    (rng) => {
      const d = rng.int(11, 25);
      const q = rng.int(12, 45);
      return mk(`Divide: ${d * q} ÷ ${d}`, S(q), [S(q + 1), S(q - 1), S(d * q - d)], [`${d} × ${q} = ${d * q}.`, `So ${d * q} ÷ ${d} = ${q}.`], (k) => S(q + k + 2));
    },
  ],
  "4|Multiplying by zero and one": [
    (rng) => {
      const n = rng.int(100, 9999);
      return mk(`What is ${c(n)} × 1?`, c(n), ["0", "1", c(n + 1)], [`Any number times 1 stays the same.`], (k) => c(n * 10 * (k + 1)));
    },
    facts([
      { q: "What is 0 ÷ 25?", a: "0", w: ["25", "1", "250"], why: "Zero shared among any number of groups is still zero." },
      { q: "If □ × 47 = 0, what is □?", a: "0", w: ["1", "47", "−47"] },
      { q: "If □ × 58 = 58, what is □?", a: "1", w: ["0", "58", "2"] },
      { q: "What is 345 ÷ 1?", a: "345", w: ["1", "0", "346"] },
    ]),
  ],
  "4|Dividing by 10s, 100s and 1,000s": [
    (rng) => {
      const n = rng.int(2, 99) * 1000;
      return mk(`Divide ${c(n)} by 1,000.`, S(n / 1000), [c(n / 100), c(n / 10), c(n * 1000)], [`÷ 1,000 removes three zeros.`, `${c(n)} ÷ 1,000 = ${n / 1000}.`], (k) => S(n / 1000 + k + 1));
    },
    (rng) => {
      const n = rng.int(2, 99) * 100;
      const per = rng.pick([10, 100]);
      return mk(`${c(n)} oranges are packed ${per} to a bag. How many bags?`, S(n / per), [c(n / (per === 10 ? 100 : 10)), c(n * per), c(n / per + 1)], [`${c(n)} ÷ ${per} = ${n / per}.`], (k) => S(n / per + k + 2));
    },
  ],
  "4|Real-life problems": [
    (rng) => {
      const pupils = rng.int(250, 700);
      const per = rng.int(30, 45);
      const buses = Math.ceil(pupils / per);
      return mk(`${pupils} pupils are going on a trip. Each bus takes ${per}. How many buses are needed?`, S(buses), [S(Math.floor(pupils / per) === buses ? buses - 1 : Math.floor(pupils / per)), S(buses + 1), S(pupils - per)], [`${pupils} ÷ ${per} = ${Math.floor(pupils / per)} remainder ${pupils % per}.`, pupils % per ? `The ${pupils % per} left over need one more bus: ${buses}.` : `No remainder, so ${buses} buses.`], (k) => S(buses + k + 2));
    },
  ],
};

const ch5to9: ExtraMakers = {
  "5|Odd and even numbers": [
    (rng) => {
      const a = rng.int(10, 99);
      const b = rng.int(10, 99);
      const even = (a + b) % 2 === 0;
      return mk(`Is ${a} + ${b} odd or even?`, even ? "Even" : "Odd", [even ? "Odd" : "Even", "Neither", "Both"], [`${a} is ${a % 2 ? "odd" : "even"}, ${b} is ${b % 2 ? "odd" : "even"}.`, `${a} + ${b} = ${a + b}, which is ${even ? "even" : "odd"}.`], () => "Cannot tell");
    },
    facts([
      { q: "Odd + odd always gives:", a: "an even number", w: ["an odd number", "a prime number", "zero"] },
      { q: "Odd × odd always gives:", a: "an odd number", w: ["an even number", "zero", "a prime number"] },
      { q: "Even × any whole number always gives:", a: "an even number", w: ["an odd number", "a prime number", "one"] },
      { q: "How many even numbers are between 1 and 21?", a: "10", w: ["11", "9", "20"] },
    ]),
  ],
  "5|Prime numbers less than 200": [
    (rng) => {
      const n = rng.pick([91, 119, 133, 143, 161, 187, 51, 57, 87, 111]);
      const f = [7, 11, 13, 17, 3].find((d) => n % d === 0)!;
      return mk(`Is ${n} a prime number?`, `No, ${n} = ${f} × ${n / f}`, ["Yes, it has no factors", "Yes, it is odd", `No, it is even`], [`Try dividing by small primes: 3, 7, 11, 13, ...`, `${n} ÷ ${f} = ${n / f}, so ${n} is not prime.`], () => "Yes, it ends in 1, 3, 7 or 9");
    },
    (rng) => {
      const lo = rng.pick([20, 30, 40, 50, 60, 70, 80, 90]);
      const ps = Array.from({ length: 10 }, (_, i) => lo + i).filter(isPrime);
      return mk(`How many prime numbers are between ${lo} and ${lo + 10}?`, S(ps.length), [S(ps.length + 1), S(ps.length + 2), S(ps.length === 0 ? 3 : ps.length - 1)], [`Check each odd number from ${lo + 1} to ${lo + 9}.`, `Primes: ${ps.join(", ")}.`], (k) => S(ps.length + k + 3));
    },
  ],
  "5|Lowest common multiple": [
    (rng) => {
      const [a, b] = rng.pick([[6, 8], [9, 12], [10, 12], [12, 18], [15, 20], [8, 20]] as const);
      const l = (a * b) / gcd(a, b);
      return mk(`What is the smallest number that both ${a} and ${b} divide exactly?`, S(l), [S(a * b === l ? l + a : a * b), S(gcd(a, b)), S(a + b)], [`Multiples of ${b}: ${b}, ${2 * b}, ${3 * b}, ...`, `The first one ${a} divides is ${l}.`], (k) => S(l + k + 1));
    },
  ],
  "5|Highest common factor": [
    (rng) => {
      const h = rng.int(4, 12);
      const [x, y] = rng.pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5]] as const);
      return mk(`Two ropes are ${h * x} m and ${h * y} m long. They are cut into equal pieces as long as possible with nothing left over. How long is each piece?`, `${h} m`, [`${h * x * y} m`, `${x + y} m`, `${h + 1} m`], [`We need the H.C.F. of ${h * x} and ${h * y}.`, `H.C.F. = ${h}.`], (k) => `${h + k + 2} m`);
    },
  ],
  "6|Ordering fractions": [
    (rng) => {
      const [a, b, d] = rng.pick([[1, 2, 4], [2, 3, 6], [3, 4, 8], [2, 5, 10], [1, 3, 6]] as const);
      const fs = [`${a}/${b}`, `${2 * a + 1}/${d}`, `${2 * a - 1}/${d}`];
      const vals = [a / b, (2 * a + 1) / d, (2 * a - 1) / d];
      const order = [0, 1, 2].sort((x, y) => vals[x] - vals[y]).map((i) => fs[i]);
      return mk(`Arrange from smallest: ${fs.join(", ")}`, order.join(", "), [[order[2], order[1], order[0]].join(", "), [order[1], order[0], order[2]].join(", "), [order[0], order[2], order[1]].join(", ")], [`Change ${a}/${b} to ${2 * a}/${d} so all have denominator ${d}.`, `Compare the tops: ${order.join(" < ")}.`], () => [order[2], order[0], order[1]].join(", "));
    },
    (rng) => {
      const [p, q] = rng.pick([[[2, 3], [3, 4]], [[3, 5], [2, 3]], [[5, 6], [4, 5]], [[3, 8], [1, 3]]] as const);
      const big = p[0] / p[1] > q[0] / q[1] ? p : q;
      const l = (p[1] * q[1]) / gcd(p[1], q[1]);
      return mk(`Which is bigger: ${p[0]}/${p[1]} or ${q[0]}/${q[1]}?`, `${big[0]}/${big[1]}`, [big === p ? `${q[0]}/${q[1]}` : `${p[0]}/${p[1]}`, "They are equal", `${p[0] + q[0]}/${p[1] + q[1]}`], [`Use denominator ${l}: ${(p[0] * l) / p[1]}/${l} and ${(q[0] * l) / q[1]}/${l}.`, `So ${big[0]}/${big[1]} is bigger.`], () => "Cannot tell");
    },
  ],
  "6|Changing fractions to decimals": [
    (rng) => {
      const [n, d] = rng.pick([[3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [7, 20], [9, 25]] as const);
      return mk(`Write ${n}/${d} as a decimal.`, dec(n / d, 3), [dec(d / n, 3), `${n}.${d}`, dec(n / d + 0.1, 3)], [`Make the denominator 10, 100 or 1,000, or divide ${n} by ${d}.`, `${n} ÷ ${d} = ${dec(n / d, 3)}.`], (k) => dec(n / d + 0.01 * (k + 1), 3));
    },
    (rng) => {
      const n = rng.int(1, 99);
      return mk(`Write ${n}/100 as a decimal.`, dec(n / 100), [dec(n / 10), dec(n / 1000, 3), S(n)], [`Hundredths: two places after the point.`, `${n}/100 = ${dec(n / 100)}.`], (k) => dec(n / 100 + k + 1));
    },
  ],
  "6|Changing decimals to fractions": [
    (rng) => {
      const n = rng.pick([25, 75, 35, 45, 15, 64, 85]);
      return mk(`Write 0.${n} as a fraction in its lowest terms.`, frac(n, 100), [`${n}/10`, `${n}/1000`, frac(n, 100) === `1/${100 / n}` ? `${n}/100` : `1/${n}`], [`0.${n} = ${n}/100.`, `Reduce: ${frac(n, 100)}.`], (k) => `${n}/${100 + k + 1}`);
    },
    (rng) => {
      const w = rng.int(1, 9);
      const [t, f] = rng.pick([["5", "1/2"], ["25", "1/4"], ["75", "3/4"], ["2", "1/5"]] as const);
      return mk(`Write ${w}.${t} as a mixed number.`, `${w} ${f}`, [`${w}${t}/100`, `${w + 1} ${f}`, `${t} ${w}/10`], [`0.${t} = ${f}.`, `So ${w}.${t} = ${w} ${f}.`], (k) => `${w} ${k + 1}/${k + 9}`);
    },
  ],
  "6|Changing fractions and decimals to percentages": [
    (rng) => {
      const n = rng.int(1, 99);
      return mk(`Write ${dec(n / 100)} as a percentage.`, `${n}%`, [`${n / 100}%`, `${n * 10}%`, `${n + 1}%`].map((x, i, a) => (a.indexOf(x) !== i || x === `${n}%` ? `${n + 10}%` : x)), [`Multiply by 100.`, `${dec(n / 100)} × 100 = ${n}%.`], (k) => `${n + k + 20}%`);
    },
    (rng) => {
      const [n, d] = rng.pick([[3, 4], [1, 4], [2, 5], [3, 5], [7, 10], [9, 20], [11, 25], [1, 5]] as const);
      const p = (100 * n) / d;
      return mk(`Write ${n}/${d} as a percentage.`, `${p}%`, [`${n}${d}%`, `${p / 10}%`, `${100 - p}%`].map((x, i, a) => (a.indexOf(x) !== i || x === `${p}%` ? `${p + 5}%` : x)), [`${n}/${d} × 100%.`, `= ${p}%.`], (k) => `${p + k + 11}%`);
    },
  ],
  "7|Ratio and fractions": [
    (rng) => {
      const a = rng.int(1, 5);
      let b = rng.int(2, 7);
      if (b === a) b++;
      const m = rng.int(2, 6);
      return mk(`Write the ratio ${a * m} : ${b * m} in its simplest form.`, `${a / gcd(a, b)} : ${b / gcd(a, b)}`, [`${b / gcd(a, b)} : ${a / gcd(a, b)}`, `${a * m} : ${b}`, `${a / gcd(a, b) + 1} : ${b / gcd(a, b)}`], [`Divide both by ${m * gcd(a, b)}.`, `= ${a / gcd(a, b)} : ${b / gcd(a, b)}.`], (k) => `${a + k + 2} : ${b + k + 3}`);
    },
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(a + 1, 7);
      return mk(`Boys and girls are in the ratio ${a} : ${b}. What fraction of the class are boys?`, frac(a, a + b), [frac(a, b), frac(b, a + b), `${a}/${a + b + 1}`], [`Total parts = ${a} + ${b} = ${a + b}.`, `Boys = ${a}/${a + b}${frac(a, a + b) !== `${a}/${a + b}` ? ` = ${frac(a, a + b)}` : ""}.`], (k) => `${a}/${a + b + k + 2}`);
    },
  ],
  "7|Real-life problems on ratio": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(a + 1, 6);
      const unit = rng.int(3, 20) * 10;
      const total = unit * (a + b);
      return mk(`₦${c(total)} is shared between ${who(rng)} and a friend in the ratio ${a} : ${b}. How much does the friend get?`, naira(unit * b), [naira(unit * a), naira(total / 2), naira(unit * b + unit)], [`Total parts = ${a + b}; one part = ${naira(total)} ÷ ${a + b} = ${naira(unit)}.`, `Friend gets ${b} × ${naira(unit)} = ${naira(unit * b)}.`], (k) => naira(unit * b + 10 * (k + 1)));
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(1, a - 1);
      const k0 = rng.int(3, 9);
      return mk(`Sand and cement are mixed in the ratio ${a} : ${b}. If ${b * k0} bags of cement are used, how many bags of sand are needed?`, S(a * k0), [S(b * k0 + a), S(a + b * k0), S(a * k0 + 1)].map((x, i, arr) => (arr.indexOf(x) !== i || x === S(a * k0) ? S(a * k0 + 2 + i) : x)), [`${b} part = ${b * k0} bags, so 1 part = ${k0}.`, `Sand = ${a} × ${k0} = ${a * k0} bags.`], (k) => S(a * k0 + k + 6));
    },
  ],
  "8|Adding fractions and mixed numbers": [
    (rng) => {
      const [x, y] = rng.pick([[2, 4], [3, 6], [4, 8], [2, 6], [5, 10]] as const);
      const w1 = rng.int(1, 4);
      const w2 = rng.int(1, 4);
      const tot = (w1 + w2) * y + y / x + 1;
      const whole = Math.floor(tot / y);
      const rem = tot % y;
      const ans = rem ? `${whole} ${frac(rem, y)}` : S(whole);
      return mk(`${who(rng)} walked ${w1} 1/${x} km in the morning and ${w2} 1/${y} km in the evening. How far is that?`, `${ans} km`, [`${w1 + w2} 2/${x + y} km`, `${w1 + w2 + 1} ${frac(rem || 1, y)} km`, `${w1 + w2} 1/${y} km`], [`Add wholes: ${w1} + ${w2} = ${w1 + w2}.`, `1/${x} + 1/${y} = ${y / x}/${y} + 1/${y} = ${frac(y / x + 1, y)}. Total ${ans} km.`], (k) => `${w1 + w2} ${k + 1}/${y + 1} km`);
    },
  ],
  "8|Subtracting fractions and mixed numbers": [
    (rng) => {
      const d = rng.pick([4, 5, 6, 8]);
      const w = rng.int(2, 6);
      const n = rng.int(1, d - 1);
      return mk(`Work out: ${w} − ${n}/${d}`, `${w - 1} ${frac(d - n, d)}`, [`${w} ${frac(d - n, d)}`, `${w - 1} ${frac(n, d) === frac(d - n, d) ? `${n + 1}/${d}` : frac(n, d)}`, `${w - n}/${d}`], [`${w} = ${w - 1} ${d}/${d}.`, `${d}/${d} − ${n}/${d} = ${d - n}/${d}, so ${w - 1} ${frac(d - n, d)}.`], (k) => `${w - 1} ${k + 1}/${d + 1}`);
    },
  ],
  "8|Adding decimals": [
    (rng) => {
      const a = rng.int(105, 999) / 100;
      const b = rng.int(15, 95) / 10;
      return mk(`Work out: ${a.toFixed(2)} + ${b.toFixed(1)}`, (a + b).toFixed(2), [(a + b / 10).toFixed(2), (a + b + 1).toFixed(2), (a + b + 0.1).toFixed(2)], [`Line up the points: ${a.toFixed(2)} + ${b.toFixed(2)}.`, `= ${(a + b).toFixed(2)}.`], (k) => (a + b + 0.01 * (k + 2)).toFixed(2));
    },
    (rng) => {
      const a = rng.int(12, 60) / 10;
      const b = rng.int(12, 60) / 10;
      const d = rng.int(12, 60) / 10;
      const s = (a + b + d).toFixed(1);
      return mk(`A triangle has sides ${a.toFixed(1)} cm, ${b.toFixed(1)} cm and ${d.toFixed(1)} cm. Find its perimeter.`, `${s} cm`, [`${(a + b).toFixed(1)} cm`, `${(a + b + d + 1).toFixed(1)} cm`, `${(a + b + d - 0.1).toFixed(1)} cm`], [`${a.toFixed(1)} + ${b.toFixed(1)} + ${d.toFixed(1)} = ${s} cm.`], (k) => `${(a + b + d + 0.2 * (k + 1)).toFixed(1)} cm`);
    },
  ],
  "8|Subtracting decimals": [
    (rng) => {
      const a = rng.int(5, 20);
      const b = rng.int(105, a * 100 - 50) / 100;
      return mk(`Work out: ${a} − ${b.toFixed(2)}`, (a - b).toFixed(2), [(a - b + 1).toFixed(2), (b - a + 2 * a - 2 * b + 0.1).toFixed(2), (a + b).toFixed(2)], [`Write ${a} as ${a}.00.`, `${a}.00 − ${b.toFixed(2)} = ${(a - b).toFixed(2)}.`], (k) => (a - b + 0.01 * (k + 2)).toFixed(2));
    },
    (rng) => {
      const pay = rng.pick([500, 1000]);
      const cost = rng.int(10, pay / 10 - 5) * 10 + rng.pick([0.5, 0.25, 0.75]);
      return mk(`A pen costs ₦${cost.toFixed(2)}. You pay ₦${c(pay)}.00. What is the change?`, `₦${(pay - cost).toFixed(2)}`, [`₦${(pay - cost + 1).toFixed(2)}`, `₦${c(Math.floor(pay + cost))}.${(pay + cost).toFixed(2).slice(-2)}`, `₦${(pay - cost - 0.1).toFixed(2)}`], [`₦${c(pay)}.00 − ₦${cost.toFixed(2)}.`, `= ₦${(pay - cost).toFixed(2)}.`], (k) => `₦${(pay - cost + 0.05 * (k + 3)).toFixed(2)}`);
    },
  ],
  "9|Dividing decimals by whole numbers": [
    (rng) => {
      const q = rng.int(105, 995) / 100;
      const n = rng.int(2, 6);
      const a = Math.round(q * n * 100) / 100;
      return mk(`A ${a.toFixed(2)} m pole is cut into ${n} equal pieces. How long is each?`, `${q.toFixed(2)} m`, [`${(q + 1).toFixed(2)} m`, `${(q / 10).toFixed(3)} m`, `${(q + 0.1).toFixed(2)} m`], [`${a.toFixed(2)} ÷ ${n} = ${q.toFixed(2)} m.`], (k) => `${(q + 0.01 * (k + 2)).toFixed(2)} m`);
    },
    (rng) => {
      const n = rng.int(12, 99) / 10;
      const by = rng.pick([10, 100]);
      return mk(`Work out: ${n.toFixed(1)} ÷ ${by}`, dec(n / by, 3), [dec(n * by), dec(n / (by === 10 ? 100 : 10), 3), dec(n / by + 1, 3)], [`÷ ${by} moves the point ${by === 10 ? "1 place" : "2 places"} to the left.`, `= ${dec(n / by, 3)}.`], (k) => dec(n / by + k + 2, 3));
    },
  ],
  "9|Dividing fractions": [
    (rng) => {
      const n = rng.int(2, 9);
      const d = rng.int(2, 6);
      return mk(`Work out: ${n} ÷ 1/${d}`, S(n * d), [frac(n, d), S(n + d), S(n * d + d)], [`Dividing by 1/${d} is the same as multiplying by ${d}.`, `${n} × ${d} = ${n * d}.`], (k) => S(n * d + k + 1));
    },
    (rng) => {
      const a = rng.int(1, 5);
      const b = rng.int(a + 1, 8);
      const n = rng.int(2, 5);
      return mk(`Work out: ${a}/${b} ÷ ${n}`, frac(a, b * n), [frac(a * n, b), `${a}/${b + n}`, frac(b * n, a)], [`Dividing by ${n} is multiplying by 1/${n}.`, `${a}/${b} × 1/${n} = ${frac(a, b * n)}.`], (k) => `${a}/${b * n + k + 1}`);
    },
  ],
  "9|Real-life problems on division of fractions and decimals": [
    (rng) => {
      const total = rng.int(2, 9);
      const per = rng.pick([4, 3, 5]);
      return mk(`A cloth is ${total} m long. How many pieces of 1/${per} m can be cut from it?`, S(total * per), [S(total + per), frac(total, per), S(total * per - 1)], [`${total} ÷ 1/${per} = ${total} × ${per}.`, `= ${total * per} pieces.`], (k) => S(total * per + k + 1));
    },
    (rng) => {
      const each = rng.pick([0.25, 0.5, 0.75, 1.5, 2.5]);
      const n = rng.int(2, 9);
      const total = each * n;
      return mk(`${total} litres of oil is poured into bottles of ${each} litres each. How many bottles are filled?`, S(n), [S(n + 1), dec(total * each), S(n * 10)], [`${total} ÷ ${each} = ${n}.`], (k) => S(n + k + 2));
    },
  ],
};

const ch10to15: ExtraMakers = {
  "10|Squares of whole numbers up to 50": [
    (rng) => {
      const n = rng.int(13, 50);
      return mk(`What is ${n}²?`, c(n * n), [c(2 * n), c(n * n + n), c(n * n - 1)], [`${n}² = ${n} × ${n}.`, `= ${c(n * n)}.`], (k) => c(n * n + 2 * (k + 1)));
    },
    (rng) => {
      const n = rng.int(11, 30);
      return mk(`Which of these is a perfect square?`, c(n * n), [c(n * n + 1), c(n * n - 2), c(n * (n + 1))], [`${n} × ${n} = ${c(n * n)}.`], (k) => c(n * n + 3 + k));
    },
  ],
  "10|Square roots of whole numbers up to 900": [
    (rng) => {
      const n = rng.int(11, 30);
      return mk(`Find √${n * n}.`, S(n), [S(n + 1), S(n - 1), S((n * n) / 2)], [`${n} × ${n} = ${n * n}.`, `So √${n * n} = ${n}.`], (k) => S(n + k + 2));
    },
    (rng) => {
      const [p, q] = rng.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]] as const);
      const n = p * q;
      return mk(`Use factors to find √${n * n}: ${n * n} = ${p} × ${p} × ${q} × ${q}.`, S(n), [S(p + q), S(n * p), S(p * p + q)], [`Take one from each pair: ${p} × ${q}.`, `√${n * n} = ${n}.`], (k) => S(n + k + 1));
    },
  ],
  "10|Real-life problems on squares and square roots": [
    (rng) => {
      const n = rng.int(12, 30);
      return mk(`Chairs are set out in a square with ${n * n} chairs in all. How many chairs are in each row?`, S(n), [S(4 * n), S(n + 1), S(n * 2)].map((x, i, a) => (a.indexOf(x) !== i || x === S(n) ? S(n + 5 + i) : x)), [`Rows = columns, so rows × rows = ${n * n}.`, `√${n * n} = ${n}.`], (k) => S(n + k + 9));
    },
    (rng) => {
      const n = rng.int(5, 20);
      return mk(`A square tile has sides of ${n} cm. What is its area?`, `${n * n} cm²`, [`${4 * n} cm²`, `${2 * n} cm²`, `${n * n + n} cm²`], [`Area = side².`, `${n}² = ${n * n} cm².`], (k) => `${n * n + k + 1} cm²`);
    },
  ],
  "11|Addition and subtraction on the number line": [
    (rng) => {
      const a = rng.int(-9, -1);
      const b = rng.int(2, 12);
      return mk(`On a number line, start at ${a} and move ${b} steps to the right. Where do you land?`, S(a + b), [S(a - b), S(-(a + b)), S(a + b + 1)].map((x, i, arr) => (arr.indexOf(x) !== i || x === S(a + b) ? S(a + b + 2 + i) : x)), [`Moving right means adding.`, `${a} + ${b} = ${a + b}.`], (k) => S(a + b + k + 6));
    },
    (rng) => {
      const t = rng.int(2, 9);
      const drop = rng.int(t + 2, t + 10);
      return mk(`The temperature was ${t}°C. It fell by ${drop}°C at night. What is the new temperature?`, `${t - drop}°C`, [`${drop - t}°C`, `${t + drop}°C`, `${t - drop - 1}°C`], [`Count down ${drop} from ${t} on the number line.`, `${t} − ${drop} = ${t - drop}°C.`], (k) => `${t - drop + k + 1}°C`);
    },
  ],
  "12|Rounding numbers": [
    (rng) => {
      const n = rng.int(1000, 9999) / 100;
      const r = Math.round(n * 10) / 10;
      return mk(`Round ${n.toFixed(2)} to 1 decimal place.`, r.toFixed(1), [(Math.floor(n * 10) / 10 === r ? r + 0.1 : Math.floor(n * 10) / 10).toFixed(1), String(Math.round(n)) === r.toFixed(1) ? (r + 1).toFixed(1) : String(Math.round(n)), n.toFixed(2)], [`Look at the second decimal digit.`, `${n.toFixed(2)} ≈ ${r.toFixed(1)}.`], (k) => (r + 0.2 * (k + 2)).toFixed(1));
    },
    (rng) => {
      const n = rng.int(1000000, 9999999);
      const r = Math.round(n / 1000000) * 1000000;
      return mk(`Round ${c(n)} to the nearest million.`, c(r), [c(r + 1000000), c(Math.round(n / 100000) * 100000 === r ? r + 100000 : Math.round(n / 100000) * 100000), c(r - 1000000)], [`Look at the hundred-thousands digit.`, `${c(n)} ≈ ${c(r)}.`], (k) => c(r + 2000000 * (k + 1)));
    },
  ],
  "13|Meaning of percentage": [
    (rng) => {
      const n = rng.int(1, 99);
      return mk(`${n} out of 100 pupils came by bus. What percentage is that?`, `${n}%`, [`${100 - n}%`, `${n / 100}%`, `${n + 1}%`].map((x, i, a) => (a.indexOf(x) !== i || x === `${n}%` ? `${n + 10}%` : x)), [`Per cent means out of 100.`, `${n}/100 = ${n}%.`], (k) => `${n + 20 + k}%`);
    },
  ],
  "13|Changing percentages to fractions and decimals": [
    (rng) => {
      const p = rng.int(1, 99);
      return mk(`Write ${p}% as a decimal.`, dec(p / 100), [S(p / 10), dec(p / 1000, 3), S(p)], [`Divide by 100.`, `${p}% = ${dec(p / 100)}.`], (k) => dec(p / 100 + k + 1));
    },
    (rng) => {
      const p = rng.pick([20, 25, 40, 60, 75, 80, 5, 15]);
      return mk(`Write ${p}% as a fraction in its lowest terms.`, frac(p, 100), [`${p}/10`, frac(100 - p, 100) === frac(p, 100) ? "1/3" : frac(100 - p, 100), `1/${p}`], [`${p}% = ${p}/100.`, `= ${frac(p, 100)}.`], (k) => `${k + 1}/${k + 7}`);
    },
  ],
  "13|One number as a percentage of another": [
    (rng) => {
      const total = rng.pick([20, 25, 40, 50]);
      const n = rng.int(1, total - 1);
      const p = (100 * n) / total;
      return mk(`${n} of the ${total} pupils in a class wear glasses. What percentage is that?`, `${p}%`, [`${n}%`, `${100 - p}%`, `${p + 5}%`].map((x, i, a) => (a.indexOf(x) !== i || x === `${p}%` ? `${p + 2 + i}%` : x)), [`${n}/${total} × 100%.`, `= ${p}%.`], (k) => `${p + 9 + k}%`);
    },
    (rng) => {
      const m = rng.int(2, 5) * 100;
      const p = rng.pick([10, 20, 25, 50]);
      const part = (m * p) / 100;
      return mk(`What percentage of ${m} g is ${part} g?`, `${p}%`, [`${part}%`, `${100 - p}%`, `${p * 2}%`].map((x, i, a) => (a.indexOf(x) !== i || x === `${p}%` ? `${p + 3 + i}%` : x)), [`${part}/${m} × 100%.`, `= ${p}%.`], (k) => `${p + 7 + k}%`);
    },
  ],
  "14|Simple equations": [
    (rng) => {
      const x = rng.int(3, 20);
      const b = rng.int(2, 15);
      return mk(`Solve: x − ${b} = ${x - b}`, `x = ${x}`, [`x = ${x - 2 * b}`, `x = ${x - b}`, `x = ${x + 1}`].map((v, i, a) => (a.indexOf(v) !== i || v === `x = ${x}` ? `x = ${x + 3 + i}` : v)), [`Add ${b} to both sides.`, `x = ${x - b} + ${b} = ${x}.`], (k) => `x = ${x + 8 + k}`);
    },
    (rng) => {
      const x = rng.int(2, 12);
      const a = rng.int(3, 9);
      return mk(`Solve: ${a}x = ${a * x}`, `x = ${x}`, [`x = ${a * x - a}`, `x = ${a * x}`, `x = ${x + 1}`], [`Divide both sides by ${a}.`, `x = ${a * x} ÷ ${a} = ${x}.`], (k) => `x = ${x + k + 2}`);
    },
  ],
  "14|Solving equations by the balance method": [
    (rng) => {
      const x = rng.int(2, 12);
      const a = rng.int(2, 6);
      const b = rng.int(3, 15);
      return mk(`Solve: ${a}x − ${b} = ${a * x - b}`, `x = ${x}`, [`x = ${(a * x - 2 * b) / a === x ? x + 4 : Math.round((a * x - 2 * b) / a)}`, `x = ${a * x}`, `x = ${x + 1}`].map((v, i, arr) => (arr.indexOf(v) !== i || v === `x = ${x}` ? `x = ${x + 5 + i}` : v)), [`Add ${b} to both sides: ${a}x = ${a * x}.`, `Divide both sides by ${a}: x = ${x}.`], (k) => `x = ${x + 9 + k}`);
    },
    (rng) => {
      const x = rng.int(2, 10);
      const b = rng.int(2, 9);
      return mk(`Solve: x/${b} = ${x}`, `x = ${x * b}`, [`x = ${x}`, `x = ${x + b}`, `x = ${x * b + 1}`].map((v, i, a) => (a.indexOf(v) !== i ? `x = ${x * b + 2 + i}` : v)), [`Multiply both sides by ${b}.`, `x = ${x} × ${b} = ${x * b}.`], (k) => `x = ${x * b + 6 + k}`);
    },
  ],
  "14|Word problems leading to equations": [
    (rng) => {
      const x = rng.int(5, 30);
      const d = rng.int(3, 12);
      return mk(`Ada is ${d} years older than her brother. Together their ages add up to ${2 * x + d}. How old is the brother?`, `${x} years`, [`${x + d} years`, `${2 * x} years`, `${x + 1} years`], [`Let the brother be x: x + x + ${d} = ${2 * x + d}.`, `2x = ${2 * x}, so x = ${x}.`], (k) => `${x + k + 2} years`);
    },
    (rng) => {
      const each = rng.int(15, 60) * 10;
      const n = rng.int(3, 8);
      const left = rng.int(1, 9) * 50;
      return mk(`${who(rng)} buys ${n} books at the same price and has ${naira(left)} left from ${naira(n * each + left)}. What is the price of one book?`, naira(each), [naira(each + left), naira(each * n), naira(each - 10)].map((x, i, a) => (a.indexOf(x) !== i || x === naira(each) ? naira(each + 20 * (i + 1)) : x)), [`${n}x + ${left} = ${n * each + left}.`, `${n}x = ${n * each}, so x = ${naira(each)}.`], (k) => naira(each + 100 + k));
    },
  ],
  "15|Changing one currency to another": [
    (rng) => {
      const rate = rng.pick([1200, 1500, 1600]);
      const d = rng.int(2, 20);
      return mk(`If $1 = ${naira(rate)}, how much in naira is $${d}?`, naira(rate * d), [naira(rate + d), naira(rate * (d - 1)), naira(Math.round(rate / d))], [`${d} × ${naira(rate)} = ${naira(rate * d)}.`], (k) => naira(rate * d + 100 * (k + 1)));
    },
    (rng) => {
      const rate = rng.pick([2, 3, 4]) * 100;
      const n = rng.int(3, 15);
      return mk(`1 cedi = ₦${rate}. How many cedis do you get for ${naira(rate * n)}?`, `${n} cedis`, [`${n + 1} cedis`, `${c(rate * n * rate)} cedis`, `${rate} cedis`], [`${naira(rate * n)} ÷ ${rate} = ${n}.`], (k) => `${n + k + 2} cedis`);
    },
  ],
  "15|Profit and loss": [
    (rng) => {
      const cp = rng.int(2, 9) * 1000;
      const p = rng.pick([10, 20, 25, 50]);
      return mk(`A radio bought for ${naira(cp)} is sold at a profit of ${p}%. What is the selling price?`, naira((cp * (100 + p)) / 100), [naira((cp * p) / 100), naira((cp * (100 - p)) / 100), naira(cp + p)], [`Profit = ${p}% of ${naira(cp)} = ${naira((cp * p) / 100)}.`, `Selling price = ${naira(cp)} + ${naira((cp * p) / 100)} = ${naira((cp * (100 + p)) / 100)}.`], (k) => naira((cp * (100 + p)) / 100 + 100 * (k + 1)));
    },
    (rng) => {
      const cp = rng.pick([200, 400, 500, 800, 1000]);
      const loss = rng.pick([10, 20, 25]);
      const l = (cp * loss) / 100;
      return mk(`A trader bought a fan for ${naira(cp)} and sold it for ${naira(cp - l)}. What is the percentage loss?`, `${loss}%`, [`${l}%`, `${100 - loss}%`, `${loss + 5}%`].map((x, i, a) => (a.indexOf(x) !== i || x === `${loss}%` ? `${loss + 2 + i}%` : x)), [`Loss = ${naira(l)}.`, `${l}/${cp} × 100% = ${loss}%.`], (k) => `${loss + 8 + k}%`);
    },
  ],
  "15|Simple interest": [
    (rng) => {
      const P = rng.int(1, 9) * 1000;
      const R = rng.pick([5, 10, 4, 8]);
      const T = rng.int(2, 5);
      const I = (P * R * T) / 100;
      return mk(`${naira(P)} is saved at ${R}% simple interest per year for ${T} years. What is the total amount at the end?`, naira(P + I), [naira(I), naira(P + I / T), naira(P * R * T)], [`I = P × R × T ÷ 100 = ${naira(I)}.`, `Amount = ${naira(P)} + ${naira(I)} = ${naira(P + I)}.`], (k) => naira(P + I + 100 * (k + 1)));
    },
    (rng) => {
      const P = rng.int(2, 10) * 1000;
      const R = rng.pick([5, 10]);
      const T = rng.int(2, 6);
      const I = (P * R * T) / 100;
      return mk(`The simple interest on ${naira(P)} for ${T} years is ${naira(I)}. What is the rate per year?`, `${R}%`, [`${R * T}%`, `${R + 1}%`, `${T}%`].map((x, i, a) => (a.indexOf(x) !== i || x === `${R}%` ? `${R + 3 + i}%` : x)), [`R = I × 100 ÷ (P × T).`, `= ${I * 100} ÷ ${P * T} = ${R}%.`], (k) => `${R + 7 + k}%`);
    },
  ],
  "15|Discount and commission": [
    (rng) => {
      const price = rng.int(2, 20) * 500;
      const d = rng.pick([10, 20, 25, 5]);
      return mk(`A pair of shoes marked ${naira(price)} is sold at ${d}% discount. What is the sale price?`, naira((price * (100 - d)) / 100), [naira((price * d) / 100), naira((price * (100 + d)) / 100), naira(price - d)], [`Discount = ${d}% of ${naira(price)} = ${naira((price * d) / 100)}.`, `Sale price = ${naira((price * (100 - d)) / 100)}.`], (k) => naira((price * (100 - d)) / 100 + 50 * (k + 1)));
    },
    facts([
      { q: "A commission is:", a: "money paid to an agent as a percentage of sales", w: ["money taken off the marked price", "money paid as interest", "the cost price of goods"] },
      { q: "A discount is:", a: "money taken off the marked price", w: ["money added to the price", "an agent's pay", "interest on savings"] },
      { q: "An item marked ₦1,000 is sold for ₦900. What is the discount?", a: "₦100", w: ["₦900", "₦1,900", "₦10"] },
    ]),
  ],
};

const ch16to21: ExtraMakers = {
  "16|Perimeter of regular plane shapes": [
    (rng) => {
      const [shape, n] = rng.pick([["pentagon", 5], ["hexagon", 6], ["octagon", 8], ["equilateral triangle", 3]] as const);
      const s = rng.int(3, 20);
      return mk(`Find the perimeter of a regular ${shape} with sides of ${s} cm.`, `${n * s} cm`, [`${4 * s === n * s ? 5 * s : 4 * s} cm`, `${n + s} cm`, `${s * s} cm`], [`A regular ${shape} has ${n} equal sides.`, `${n} × ${s} = ${n * s} cm.`], (k) => `${n * s + k + 1} cm`);
    },
    (rng) => {
      const r = rng.pick([7, 14, 21, 35]);
      return mk(`Find the circumference of a circle of radius ${r} cm. (Take π = 22/7)`, `${(2 * 22 * r) / 7} cm`, [`${(22 * r) / 7} cm`, `${c((22 * r * r) / 7)} cm`, `${2 * r} cm`], [`C = 2πr.`, `2 × 22/7 × ${r} = ${(2 * 22 * r) / 7} cm.`], (k) => `${(2 * 22 * r) / 7 + k + 1} cm`);
    },
  ],
  "16|Perimeter of irregular plane shapes": [
    (rng) => {
      const a = rng.int(6, 15);
      const b = rng.int(4, 10);
      const ca = rng.int(2, a - 2);
      const cb = rng.int(2, b - 2);
      return mk(`An L-shaped field is a ${a} m by ${b} m rectangle with a ${ca} m by ${cb} m corner cut out. Find its perimeter.`, `${2 * (a + b)} m`, [`${2 * (a + b) - 2 * (ca + cb)} m`, `${a * b - ca * cb} m`, `${2 * (a + b) + ca + cb} m`], [`Cutting a corner out does not change the total length round the outside.`, `Perimeter = 2 × (${a} + ${b}) = ${2 * (a + b)} m.`], (k) => `${2 * (a + b) + k + 1} m`);
    },
  ],
  "17|Area of regular shapes": [
    (rng) => {
      const r = rng.pick([7, 14, 21]);
      return mk(`Find the area of a circle of radius ${r} cm. (Take π = 22/7)`, `${c((22 * r * r) / 7)} cm²`, [`${(2 * 22 * r) / 7} cm²`, `${r * r} cm²`, `${(22 * r) / 7} cm²`], [`A = πr².`, `22/7 × ${r} × ${r} = ${(22 * r * r) / 7} cm².`], (k) => `${(22 * r * r) / 7 + k + 1} cm²`);
    },
    (rng) => {
      const b = rng.int(4, 15);
      const h = rng.int(3, 12);
      return mk(`A parallelogram has base ${b} cm and height ${h} cm. Find its area.`, `${b * h} cm²`, [`${(b * h) / 2} cm²`, `${2 * (b + h)} cm²`, `${b + h} cm²`], [`Area of a parallelogram = base × height.`, `${b} × ${h} = ${b * h} cm².`], (k) => `${b * h + k + 1} cm²`);
    },
  ],
  "17|Area of irregular shapes": [
    (rng) => {
      const l = rng.int(8, 15);
      const w = rng.int(5, 10);
      const pl = rng.int(2, 4);
      const pw = rng.int(2, 3);
      return mk(`A ${l} m by ${w} m compound has a ${pl} m by ${pw} m well in it. What area is left for flowers?`, `${l * w - pl * pw} m²`, [`${l * w} m²`, `${l * w + pl * pw} m²`, `${2 * (l + w) - 2 * (pl + pw)} m²`], [`Big area − well = ${l * w} − ${pl * pw}.`, `= ${l * w - pl * pw} m².`], (k) => `${l * w - pl * pw + k + 1} m²`);
    },
    (rng) => {
      const a = rng.int(4, 8);
      const b = rng.int(3, 6);
      const d = rng.int(2, 5);
      return mk(`A shape is made of a ${a} cm by ${b} cm rectangle joined to a ${d} cm by ${d} cm square. Find the total area.`, `${a * b + d * d} cm²`, [`${a * b} cm²`, `${a * b + 4 * d} cm²`, `${(a + d) * b} cm²`].map((x, i, arr) => (arr.indexOf(x) !== i || x === `${a * b + d * d} cm²` ? `${a * b + d * d + 2 + i} cm²` : x)), [`Rectangle ${a * b} cm² + square ${d * d} cm².`, `= ${a * b + d * d} cm².`], (k) => `${a * b + d * d + 7 + k} cm²`);
    },
  ],
  "17|Area of a right-angled triangle": [
    (rng) => {
      const b = 2 * rng.int(2, 9);
      const area = (b * rng.int(3, 12)) / 2;
      const h = (2 * area) / b;
      return mk(`A right-angled triangle has area ${area} cm² and base ${b} cm. Find its height.`, `${h} cm`, [`${area / b} cm`, `${area - b} cm`, `${h + 1} cm`].map((x, i, a) => (a.indexOf(x) !== i || x === `${h} cm` ? `${h + 2 + i} cm` : x)), [`Area = ½ × base × height.`, `${area} = ½ × ${b} × h, so h = ${h} cm.`], (k) => `${h + 6 + k} cm`);
    },
    (rng) => {
      const s = rng.int(4, 12);
      return mk(`A square of side ${s} cm is cut along a diagonal. What is the area of each triangle?`, `${(s * s) / 2} cm²`, [`${s * s} cm²`, `${s * 2} cm²`, `${(s * s) / 4} cm²`], [`Each triangle is half the square.`, `½ × ${s * s} = ${(s * s) / 2} cm².`], (k) => `${(s * s) / 2 + k + 1} cm²`);
    },
  ],
  "18|Volume using unit cubes": [
    (rng) => {
      const l = rng.int(2, 6);
      const w = rng.int(2, 5);
      const layers = rng.int(2, 5);
      return mk(`One layer of cubes is ${l} by ${w}. There are ${layers} layers. How many cubes in all?`, S(l * w * layers), [S(l * w), S(l + w + layers), S(l * w * (layers + 1))], [`One layer = ${l * w} cubes.`, `${layers} layers = ${l * w * layers} cubes.`], (k) => S(l * w * layers + k + 1));
    },
    (rng) => {
      const n = rng.int(2, 5);
      return mk(`How many 1 cm cubes make a bigger cube of side ${n} cm?`, S(n ** 3), [S(n * n), S(3 * n), S(6 * n * n)], [`${n} × ${n} × ${n}.`, `= ${n ** 3} cubes.`], (k) => S(n ** 3 + k + 1));
    },
  ],
  "18|Volume of cubes and cuboids by formula": [
    (rng) => {
      const l = rng.int(3, 12);
      const w = rng.int(2, 8);
      const h = rng.int(2, 6);
      return mk(`Find the volume of a cuboid ${l} cm long, ${w} cm wide and ${h} cm high.`, `${l * w * h} cm³`, [`${l + w + h} cm³`, `${2 * (l * w + w * h + l * h)} cm³`, `${l * w} cm³`], [`V = l × b × h.`, `${l} × ${w} × ${h} = ${l * w * h} cm³.`], (k) => `${l * w * h + k + 1} cm³`);
    },
    (rng) => {
      const l = rng.int(4, 10);
      const w = rng.int(2, 6);
      const h = rng.int(2, 8);
      return mk(`A tank has volume ${l * w * h} m³. Its base is ${l} m by ${w} m. How deep is it?`, `${h} m`, [`${l * w * h - l * w} m`, `${l * w} m`, `${h + 1} m`].map((x, i, a) => (a.indexOf(x) !== i || x === `${h} m` ? `${h + 2 + i} m` : x)), [`Height = volume ÷ (l × b).`, `${l * w * h} ÷ ${l * w} = ${h} m.`], (k) => `${h + 6 + k} m`);
    },
  ],
  "18|Litres and cubic centimetres": [
    (rng) => {
      const L = rng.int(2, 9);
      return mk(`How many cm³ are in ${L} litres?`, `${c(L * 1000)} cm³`, [`${L * 100} cm³`, `${c(L * 10000)} cm³`, `${L * 10} cm³`], [`1 litre = 1,000 cm³.`, `${L} × 1,000 = ${c(L * 1000)} cm³.`], (k) => `${c(L * 1000 + 100 * (k + 1))} cm³`);
    },
    (rng) => {
      const l = rng.pick([10, 20, 30]);
      const w = rng.pick([10, 20]);
      const h = rng.pick([10, 20, 50]);
      const v = l * w * h;
      return mk(`A box is ${l} cm × ${w} cm × ${h} cm. How many litres does it hold?`, `${v / 1000} litres`, [`${v / 100} litres`, `${c(v)} litres`, `${v / 10000} litres`], [`Volume = ${c(v)} cm³.`, `${c(v)} ÷ 1,000 = ${v / 1000} litres.`], (k) => `${v / 1000 + k + 1} litres`);
    },
  ],
  "19|Average speed, distance and time": [
    (rng) => {
      const s = rng.int(4, 12) * 10;
      const t = rng.int(2, 5);
      return mk(`A car travels at ${s} km/h for ${t} hours. How far does it go?`, `${s * t} km`, [`${s + t} km`, `${s * (t + 1)} km`, `${s * (t - 1)} km`].map((x, i, a) => (a.indexOf(x) !== i || x === `${s * t} km` ? `${s * t + 10 * (i + 1)} km` : x)), [`Distance = speed × time.`, `${s} × ${t} = ${s * t} km.`], (k) => `${s * t + 5 + k} km`);
    },
    (rng) => {
      const s = rng.int(3, 12) * 10;
      const t = rng.int(2, 6);
      return mk(`A bus covers ${s * t} km in ${t} hours. What is its average speed?`, `${s} km/h`, [`${c(s * t * t)} km/h`, `${s + t} km/h`, `${s * t - t} km/h`], [`Speed = distance ÷ time.`, `${s * t} ÷ ${t} = ${s} km/h.`], (k) => `${s + 5 * (k + 1)} km/h`);
    },
  ],
  "19|Duration": [
    (rng) => {
      const h1 = rng.int(7, 10);
      const m1 = rng.pick([0, 15, 30, 45]);
      const dh = rng.int(1, 4);
      const dm = rng.pick([15, 30, 45]);
      const end = h1 * 60 + m1 + dh * 60 + dm;
      const f = (x: number) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`;
      return mk(`A lesson starts at ${f(h1 * 60 + m1)} and ends at ${f(end)}. How long is it?`, `${dh} h ${dm} min`, [`${dh + 1} h ${dm} min`, `${dh} h ${60 - dm} min`, `${dh} h ${dm + 10} min`].map((x, i, a) => (a.indexOf(x) !== i || x === `${dh} h ${dm} min` ? `${dh + 2} h ${dm} min` : x)), [`From ${f(h1 * 60 + m1)} to ${f(end)}.`, `= ${dh} h ${dm} min.`], (k) => `${dh} h ${5 * (k + 1)} min`);
    },
    (rng) => {
      const h = rng.int(2, 5);
      const m = rng.pick([15, 20, 30, 45]);
      return mk(`How many minutes are in ${h} h ${m} min?`, `${60 * h + m} min`, [`${100 * h + m} min`, `${h + m} min`, `${60 * h} min`], [`${h} × 60 = ${60 * h}.`, `${60 * h} + ${m} = ${60 * h + m} min.`], (k) => `${60 * h + m + k + 1} min`);
    },
  ],
  "20|Degrees Celsius and Fahrenheit": [
    (rng) => {
      const C0 = rng.pick([10, 20, 25, 30, 35, 40, 100]);
      const F = (9 * C0) / 5 + 32;
      return mk(`Change ${C0}°C to degrees Fahrenheit. (F = 9/5 × C + 32)`, `${F}°F`, [`${(9 * C0) / 5}°F`, `${C0 + 32}°F`, `${F + 10}°F`], [`9/5 × ${C0} = ${(9 * C0) / 5}.`, `${(9 * C0) / 5} + 32 = ${F}°F.`], (k) => `${F + k + 1}°F`);
    },
    (rng) => {
      const C0 = rng.pick([5, 10, 15, 20, 25, 30, 35, 100]);
      const F = (9 * C0) / 5 + 32;
      return mk(`Change ${F}°F to degrees Celsius. (C = 5/9 × (F − 32))`, `${C0}°C`, [`${F - 32}°C`, `${C0 + 10}°C`, `${Math.round((5 * F) / 9)}°C`].map((x, i, a) => (a.indexOf(x) !== i || x === `${C0}°C` ? `${C0 + 3 + i}°C` : x)), [`${F} − 32 = ${F - 32}.`, `5/9 × ${F - 32} = ${C0}°C.`], (k) => `${C0 + 7 + k}°C`);
    },
  ],
  "21|Parallel and perpendicular lines": [
    facts([
      { q: "Lines that meet at a right angle are called:", a: "Perpendicular lines", w: ["Parallel lines", "Curved lines", "Broken lines"] },
      { q: "Which letter has a pair of parallel lines?", a: "H", w: ["V", "L", "O"] },
      { q: "Which letter has perpendicular lines?", a: "T", w: ["O", "V", "S"] },
    ]),
    facts([
      { q: "The two opposite edges of a ruler are:", a: "parallel", w: ["perpendicular", "curved", "meeting"] },
      { q: "The corner of a book where two edges meet makes:", a: "a right angle", w: ["no angle", "a straight angle", "a full turn"] },
      { q: "How many pairs of parallel sides does a rectangle have?", a: "2", w: ["1", "4", "0"] },
    ]),
  ],
  "21|Complementary and supplementary angles": [
    (rng) => {
      const a = rng.int(15, 165);
      return mk(`Find the supplement of ${a}°.`, `${180 - a}°`, [`${Math.abs(90 - a)}°`, `${360 - a}°`, `${180 - a + 10}°`].map((x, i, arr) => (arr.indexOf(x) !== i || x === `${180 - a}°` ? `${180 - a + 5 + i}°` : x)), [`Supplementary angles add up to 180°.`, `180° − ${a}° = ${180 - a}°.`], (k) => `${180 - a + 15 + k}°`);
    },
    (rng) => {
      const [k, word] = rng.pick([[2, "twice"], [4, "4 times"], [5, "5 times"], [8, "8 times"]] as const);
      const x = 90 / (k + 1);
      return mk(`Two angles are complementary. One is ${word} the other. Find the smaller angle.`, `${x}°`, [`${90 - x}°`, "45°", `${180 / (k + 1)}°`].map((v, i, a) => (a.indexOf(v) !== i || v === `${x}°` ? `${x + 5 + i}°` : v)), [`x + ${k}x = 90°, so ${k + 1}x = 90°.`, `x = ${x}°.`], (j) => `${x + 11 + j}°`);
    },
  ],
  "21|Compass directions and bearings": [
    (rng) => {
      const P = [["North", "000°"], ["East", "090°"], ["South", "180°"], ["West", "270°"], ["North-East", "045°"], ["South-East", "135°"], ["South-West", "225°"], ["North-West", "315°"]] as const;
      const i = rng.int(0, 7);
      return mk(`What is the three-figure bearing of ${P[i][0]}?`, P[i][1], P.filter((_, j) => j !== i).slice(0, 3).map((p) => p[1]), [`Bearings are measured clockwise from North.`, `${P[i][0]} = ${P[i][1]}.`], () => "360°");
    },
    (rng) => {
      const b = rng.int(10, 170);
      const back = b + 180;
      return mk(`The bearing of B from A is ${String(b).padStart(3, "0")}°. What is the bearing of A from B?`, `${back}°`, [`${String(180 - b).padStart(3, "0")}°`, `${360 - b}°`, `${back + 10}°`], [`The back bearing differs by 180°.`, `${b}° + 180° = ${back}°.`], (k) => `${back + 20 + k}°`);
    },
  ],
};

const ch22to28: ExtraMakers = {
  "22|Properties of rhombus, square and rectangle": [
    facts([
      { q: "The diagonals of a rhombus cross at:", a: "right angles", w: ["45°", "no angle", "180°"] },
      { q: "Which shape has equal diagonals but sides that need not all be equal?", a: "Rectangle", w: ["Rhombus", "Kite", "Trapezium"] },
      { q: "A square is a rhombus with:", a: "four right angles", w: ["no equal sides", "one pair of parallel sides", "curved sides"] },
    ]),
    facts([
      { q: "How many lines of symmetry does a rhombus (not a square) have?", a: "2", w: ["4", "1", "0"] },
      { q: "In a rectangle, opposite sides are:", a: "equal and parallel", w: ["perpendicular", "unequal", "curved"] },
      { q: "The angles of a square each measure:", a: "90°", w: ["60°", "45°", "180°"] },
    ]),
  ],
  "22|Quadrilaterals": [
    facts([
      { q: "A quadrilateral with only one pair of parallel sides is a:", a: "Trapezium", w: ["Parallelogram", "Rhombus", "Rectangle"] },
      { q: "A quadrilateral with two pairs of equal sides next to each other is a:", a: "Kite", w: ["Rectangle", "Trapezium", "Square"] },
      { q: "The angles in any quadrilateral add up to:", a: "360°", w: ["180°", "270°", "540°"] },
    ]),
    (rng) => {
      const a = rng.int(50, 130);
      return mk(`In a parallelogram one angle is ${a}°. What is the angle next to it?`, `${180 - a}°`, [`${a}°`, `${360 - a}°`, `${90 - (a % 90)}°`].map((x, i, arr) => (arr.indexOf(x) !== i || x === `${180 - a}°` ? `${180 - a + 10 + i}°` : x)), [`Angles next to each other in a parallelogram add up to 180°.`, `180° − ${a}° = ${180 - a}°.`], (k) => `${180 - a + 20 + k}°`);
    },
  ],
  "22|Parts of a circle": [
    (rng) => {
      const r = rng.int(3, 25);
      return mk(`A circle has radius ${r} cm. What is its diameter?`, `${2 * r} cm`, [`${r + 2} cm`, `${r * r} cm`, `${2 * r + 1} cm`].map((x, i, a) => (a.indexOf(x) !== i || x === `${2 * r} cm` ? `${2 * r + 2 + i} cm` : x)), [`Diameter = 2 × radius.`, `2 × ${r} = ${2 * r} cm.`], (k) => `${2 * r + 6 + k} cm`);
    },
    facts([
      { q: "A straight line joining two points on a circle is a:", a: "Chord", w: ["Radius", "Arc", "Centre"] },
      { q: "Part of the edge of a circle is called an:", a: "Arc", w: ["Chord", "Diameter", "Radius"] },
      { q: "The longest chord of a circle is the:", a: "Diameter", w: ["Radius", "Arc", "Sector"] },
      { q: "The distance all the way round a circle is the:", a: "Circumference", w: ["Diameter", "Radius", "Area"] },
    ]),
  ],
  "23|Types of angles": [
    (rng) => {
      const a = rng.int(181, 359);
      return mk(`What type of angle is ${a}°?`, "Reflex", ["Obtuse", "Acute", "Right"], [`Between 180° and 360° is a reflex angle.`], () => "Straight");
    },
    (rng) => {
      const a = rng.int(91, 179);
      return mk(`What type of angle is ${a}°?`, "Obtuse", ["Acute", "Reflex", "Right"], [`Between 90° and 180° is an obtuse angle.`], () => "Straight");
    },
  ],
  "23|Transversal and measuring angles": [
    (rng) => {
      const a = rng.int(35, 145);
      return mk(`A transversal cuts two parallel lines. One angle is ${a}°. Find the co-interior (allied) angle.`, `${180 - a}°`, [`${a}°`, `${360 - a}°`, `${180 - a + 10}°`].map((x, i, arr) => (arr.indexOf(x) !== i || x === `${180 - a}°` ? `${180 - a + 5 + i}°` : x)), [`Co-interior angles add up to 180°.`, `180° − ${a}° = ${180 - a}°.`], (k) => `${180 - a + 15 + k}°`);
    },
    (rng) => {
      const a = rng.int(35, 145);
      return mk(`A transversal cuts two parallel lines. One angle is ${a}°. Find its alternate angle.`, `${a}°`, [`${180 - a}°`, `${90 - (a % 90) || 45}°`, `${360 - a}°`].map((x, i, arr) => (arr.indexOf(x) !== i || x === `${a}°` ? `${a + 5 + i}°` : x)), [`Alternate angles (Z angles) are equal.`, `So it is ${a}°.`], (k) => `${a + 15 + k}°`);
    },
  ],
  "23|Angles on a straight line and in shapes": [
    (rng) => {
      const a = rng.int(30, 80);
      const b = rng.int(30, 150 - a);
      return mk(`A triangle has angles ${a}° and ${b}°. Find the third angle.`, `${180 - a - b}°`, [`${360 - a - b}°`, `${a + b}°`, `${180 - a - b + 10}°`].map((x, i, arr) => (arr.indexOf(x) !== i || x === `${180 - a - b}°` ? `${180 - a - b + 5 + i}°` : x)), [`Angles in a triangle add up to 180°.`, `180° − ${a}° − ${b}° = ${180 - a - b}°.`], (k) => `${180 - a - b + 15 + k}°`);
    },
    (rng) => {
      const a = rng.int(40, 130);
      const b = rng.int(40, 130);
      const d = rng.int(40, 300 - a - b > 130 ? 130 : 300 - a - b);
      return mk(`Angles ${a}°, ${b}°, ${d}° and x meet at a point. Find x.`, `${360 - a - b - d}°`, [`${180 - a - b - d < 0 ? a + b + d - 180 : 180 - a - b - d}°`, `${a + b + d}°`, `${360 - a - b - d + 10}°`].map((x, i, arr) => (arr.indexOf(x) !== i || x === `${360 - a - b - d}°` ? `${360 - a - b - d + 5 + i}°` : x)), [`Angles at a point add up to 360°.`, `360° − ${a + b + d}° = ${360 - a - b - d}°.`], (k) => `${360 - a - b - d + 15 + k}°`);
    },
  ],
  "24|Cube, cuboid and pyramid": [
    facts([
      { q: "How many edges does a square-based pyramid have?", a: "8", w: ["5", "6", "12"] },
      { q: "How many vertices does a square-based pyramid have?", a: "5", w: ["4", "8", "6"] },
      { q: "How many edges does a cuboid have?", a: "12", w: ["8", "6", "10"] },
    ]),
    facts([
      { q: "A cuboid has faces that are:", a: "rectangles", w: ["triangles", "circles", "pentagons"] },
      { q: "The faces of a pyramid that meet at the top are:", a: "triangles", w: ["squares", "circles", "rectangles"] },
      { q: "How many faces of a cube meet at each corner?", a: "3", w: ["2", "4", "6"] },
    ]),
  ],
  "24|Square-based and triangular prisms": [
    facts([
      { q: "How many edges does a triangular prism have?", a: "9", w: ["6", "12", "5"] },
      { q: "How many vertices does a triangular prism have?", a: "6", w: ["5", "9", "8"] },
      { q: "The two end faces of a triangular prism are:", a: "triangles", w: ["squares", "circles", "pentagons"] },
    ]),
    facts([
      { q: "A square-based prism with all edges equal is a:", a: "Cube", w: ["Pyramid", "Cone", "Cylinder"] },
      { q: "A tent shaped like a ridge roof is usually a:", a: "Triangular prism", w: ["Cube", "Sphere", "Cylinder"] },
      { q: "How many rectangular faces does a triangular prism have?", a: "3", w: ["2", "5", "6"] },
    ]),
  ],
  "25|Measuring height": [
    (rng) => {
      const hs = rng.shuffle([120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140]).slice(0, 3);
      const names = rng.shuffle([...PEOPLE]).slice(0, 3);
      const t = hs.indexOf(Math.max(...hs));
      return mk(`${names.map((n, i) => `${n} is ${hs[i]} cm`).join(", ")}. Who is the tallest?`, names[t], [...names.filter((_, i) => i !== t), "They are the same"], [`The biggest height is ${hs[t]} cm.`], () => "Nobody");
    },
    (rng) => {
      const a = rng.int(115, 145);
      const g = rng.int(3, 9);
      return mk(`A pupil was ${a} cm tall last year and grew ${g} cm. How tall is the pupil now, in m and cm?`, `1 m ${a + g - 100} cm`, [`1 m ${a - 100} cm`, `${a + g} m`, `1 m ${a + g - 90} cm`], [`${a} + ${g} = ${a + g} cm.`, `${a + g} cm = 1 m ${a + g - 100} cm.`], (k) => `1 m ${a + g - 100 + k + 2} cm`);
    },
  ],
  "25|Changing units of height and distance": [
    (rng) => {
      const m = rng.int(1200, 9800);
      return mk(`Change ${c(m)} m to km.`, `${m / 1000} km`, [`${m / 100} km`, `${c(m * 1000)} km`, `${m / 10} km`], [`1,000 m = 1 km.`, `${c(m)} ÷ 1,000 = ${m / 1000} km.`], (k) => `${m / 1000 + k + 1} km`);
    },
    (rng) => {
      const cm = rng.int(105, 395);
      return mk(`Change ${cm} cm to metres.`, `${cm / 100} m`, [`${cm / 10} m`, `${c(cm * 100)} m`, `${cm / 1000} m`], [`100 cm = 1 m.`, `${cm} ÷ 100 = ${cm / 100} m.`], (k) => `${cm / 100 + k + 1} m`);
    },
  ],
  "25|Measuring distances": [
    (rng) => {
      const scale = rng.pick([2, 5, 10]);
      const cm = rng.int(3, 12);
      return mk(`On a map 1 cm stands for ${scale} km. Two towns are ${cm} cm apart on the map. How far apart are they?`, `${scale * cm} km`, [`${scale + cm} km`, `${cm} km`, `${scale * cm * 10} km`], [`${cm} × ${scale} = ${scale * cm} km.`], (k) => `${scale * cm + k + 1} km`);
    },
    (rng) => {
      const laps = rng.int(2, 8);
      const track = rng.pick([200, 400]);
      const d = laps * track;
      return mk(`A runner goes round a ${track} m track ${laps} times. How far is that in km?`, `${d / 1000} km`, [`${d / 100} km`, `${c(d)} km`, `${laps} km`].map((x, i, a) => (a.indexOf(x) !== i || x === `${d / 1000} km` ? `${d / 1000 + 1 + i} km` : x)), [`${laps} × ${track} = ${c(d)} m.`, `${c(d)} m = ${d / 1000} km.`], (k) => `${d / 1000 + 5 + k} km`);
    },
  ],
  "26|Numbers in base two": [
    (rng) => {
      const n = rng.int(9, 31);
      return mk(`Change ${bin(n)} to base ten.`, S(n), [S(n + 1), S(n - 1), n.toString(2)], [`Place values: 16, 8, 4, 2, 1.`, `${n.toString(2)}₂ = ${n}.`], (k) => S(n + k + 2));
    },
    facts([
      { q: "Which digits are used in base two?", a: "0 and 1", w: ["0 to 9", "1 and 2", "0, 1 and 2"] },
      { q: "In base two, the place values from the right are:", a: "1, 2, 4, 8, 16, ...", w: ["1, 10, 100, 1,000, ...", "1, 2, 3, 4, 5, ...", "2, 4, 6, 8, ..."] },
      { q: "Which is NOT a base two number?", a: "1021", w: ["1011", "111", "1000"] },
    ]),
  ],
  "26|Changing base ten to base two": [
    (rng) => {
      const n = rng.int(16, 63);
      return mk(`Change ${n} (base ten) to base two.`, bin(n), [bin(n + 1), bin(n - 1), bin(n ^ 4)], [`Keep dividing by 2 and read the remainders upwards.`, `${n} = ${bin(n)}.`], (k) => bin(n + k + 2));
    },
    (rng) => {
      const p = rng.int(2, 6);
      return mk(`Write ${2 ** p} in base two.`, bin(2 ** p), [bin(2 ** p - 1), bin(2 ** p + 1), `${"1".repeat(p)}₂`].map((x, i, a) => (a.indexOf(x) !== i ? bin(2 ** p + 2 + i) : x)), [`${2 ** p} is a power of two: 1 followed by ${p} zeros.`, `= ${bin(2 ** p)}.`], (k) => bin(2 ** p + 4 + k));
    },
  ],
  "26|Adding binary numbers": [
    (rng) => {
      const a = rng.int(5, 15);
      const b = rng.int(3, 15);
      return mk(`Work out ${bin(a)} + ${bin(b)}.`, bin(a + b), [bin(a + b + 1), bin(a + b - 1), bin(a | b) === bin(a + b) ? bin(a + b + 2) : bin(a | b)], [`In base ten: ${a} + ${b} = ${a + b}.`, `${a + b} = ${bin(a + b)}.`], (k) => bin(a + b + k + 3));
    },
    facts([
      { q: "In base two, 1 + 1 = ?", a: "10₂", w: ["2₂", "11₂", "0₂"], why: "1 + 1 = 2, which is written 10 in base two (write 0, carry 1)." },
      { q: "In base two, 1 + 1 + 1 = ?", a: "11₂", w: ["3₂", "10₂", "111₂"] },
      { q: "In base two, 10₂ + 1₂ = ?", a: "11₂", w: ["12₂", "100₂", "101₂"] },
    ]),
  ],
  "26|Subtracting binary numbers": [
    (rng) => {
      const a = rng.int(12, 31);
      const b = rng.int(3, a - 2);
      return mk(`Work out ${bin(a)} − ${bin(b)}.`, bin(a - b), [bin(a - b + 1), bin(a + b), bin(a - b - 1)], [`In base ten: ${a} − ${b} = ${a - b}.`, `${a - b} = ${bin(a - b)}.`], (k) => bin(a - b + k + 2));
    },
    facts([
      { q: "In base two, 10₂ − 1₂ = ?", a: "1₂", w: ["9₂", "11₂", "0₂"], why: "10₂ is 2, and 2 − 1 = 1." },
      { q: "In base two, 100₂ − 1₂ = ?", a: "11₂", w: ["99₂", "10₂", "101₂"] },
      { q: "In base two, 111₂ − 10₂ = ?", a: "101₂", w: ["110₂", "11₂", "100₂"] },
    ]),
  ],
  "27|What statistics is": [
    facts([
      { q: "Information collected as facts and numbers is called:", a: "data", w: ["a graph", "a tally", "a mode"] },
      { q: "Which is a way of presenting data?", a: "A bar graph", w: ["A ruler", "A protractor", "A compass"] },
      { q: "Counting the number of pupils who walk to school is:", a: "collecting data", w: ["measuring angles", "drawing shapes", "finding area"] },
    ]),
    facts([
      { q: "A table that shows how often each value appears is a:", a: "frequency table", w: ["times table", "timetable", "multiplication chart"] },
      { q: "The number of times a value appears is its:", a: "frequency", w: ["mode", "median", "range"] },
      { q: "Which is NOT a way of showing data?", a: "Long division", w: ["Pie chart", "Pictogram", "Bar graph"] },
    ]),
  ],
  "27|Tally and pictograms": [
    (rng) => {
      const n = rng.int(7, 19);
      const tally = `${"卌 ".repeat(Math.floor(n / 5))}${"|".repeat(n % 5)}`.trim();
      return mk(`How many do these tally marks show? ${tally}`, S(n), [S(n + 1), S(n - 1), S(Math.floor(n / 5) + (n % 5))], [`Each 卌 is 5.`, `${Math.floor(n / 5)} × 5 + ${n % 5} = ${n}.`], (k) => S(n + k + 2));
    },
  ],
  "27|Bar graphs": [
    (rng) => {
      const items = ["Maths", "English", "Science", "Art"];
      const v = items.map(() => rng.int(4, 20));
      while (new Set(v).size < 4) v[rng.int(0, 3)] = rng.int(4, 20);
      const lo = v.indexOf(Math.min(...v));
      return mk(`A bar graph shows favourite subjects: ${items.map((x, i) => `${x} ${v[i]}`).join(", ")}. Which subject has the shortest bar?`, items[lo], items.filter((_, i) => i !== lo), [`The shortest bar is the smallest number: ${v[lo]}.`], () => "Music");
    },
    (rng) => {
      const items = ["Jan", "Feb", "Mar"];
      const v = items.map(() => rng.int(10, 60));
      const hi = Math.max(...v);
      const lo = Math.min(...v);
      return mk(`A bar graph shows rainfall for a town: ${items.map((x, i) => `${x} ${v[i]} mm`).join(", ")}. What is the difference between the highest and lowest rainfall?`, `${hi - lo} mm`, [`${hi + lo} mm`, `${hi} mm`, `${hi - lo + 1} mm`].map((x, i, a) => (a.indexOf(x) !== i || x === `${hi - lo} mm` ? `${hi - lo + 5 + i} mm` : x)), [`Highest ${hi} mm, lowest ${lo} mm.`, `${hi} − ${lo} = ${hi - lo} mm.`], (k) => `${hi - lo + 9 + k} mm`);
    },
  ],
  "27|Pie charts": [
    (rng) => {
      const total = rng.pick([24, 36, 60, 72]);
      const deg = rng.pick([30, 60, 90, 120]);
      return mk(`In a pie chart of ${total} pupils, the sector for Ludo is ${deg}°. How many pupils chose Ludo?`, S((deg / 360) * total), [S(deg), S((deg / 180) * total), S((deg / 360) * total + 1)], [`${deg}° out of 360° = ${frac(deg, 360)}.`, `${frac(deg, 360)} × ${total} = ${(deg / 360) * total}.`], (k) => S((deg / 360) * total + k + 2));
    },
    (rng) => {
      const total = rng.pick([30, 36, 45, 60]);
      const n = rng.int(2, total / 3);
      return mk(`${n} of ${total} pupils chose Ayo. What angle is its sector in a pie chart?`, `${(n / total) * 360}°`, [`${n}°`, `${(n / total) * 180 + 90}°`, `${(n / total) * 180}°`].map((x, i, a) => (a.indexOf(x) !== i || x === `${(n / total) * 360}°` ? `${(n / total) * 360 + 10 + i}°` : x)), [`Angle = ${n}/${total} × 360°.`, `= ${(n / total) * 360}°.`], (k) => `${(n / total) * 360 + 20 + k}°`);
    },
  ],
  "28|Median": [
    (rng) => {
      const v = Array.from({ length: 6 }, () => rng.int(2, 30));
      const s = [...v].sort((a, b) => a - b);
      const m = (s[2] + s[3]) / 2;
      return mk(`Find the median of: ${v.join(", ")}`, S(m), [S(s[2]), S(s[3] === m ? s[3] + 1 : s[3]), S(Math.round(v.reduce((a, b) => a + b, 0) / 6) === m ? m + 2 : Math.round(v.reduce((a, b) => a + b, 0) / 6))].map((x, i, a) => (a.indexOf(x) !== i || x === S(m) ? S(m + 3 + i) : x)), [`In order: ${s.join(", ")}.`, `Two middle numbers ${s[2]} and ${s[3]}: (${s[2]} + ${s[3]}) ÷ 2 = ${m}.`], (k) => S(m + 7 + k));
    },
    facts([
      { q: "The median is the value that is:", a: "in the middle when the data is in order", w: ["the most common", "the total divided by the count", "the biggest minus the smallest"] },
      { q: "Find the median of: 3, 9, 4, 7, 1", a: "4", w: ["7", "9", "4.8"] },
      { q: "Before finding the median you must first:", a: "arrange the data in order", w: ["add all the numbers", "find the mode", "draw a pie chart"] },
    ]),
  ],
  "28|Mean": [
    (rng) => {
      const n = rng.int(4, 6);
      const mean = rng.int(10, 40);
      const v = Array.from({ length: n - 1 }, () => mean + rng.int(-8, 8));
      v.push(mean * n - v.reduce((a, b) => a + b, 0));
      return mk(`The scores of ${n} pupils are ${v.join(", ")}. Find the mean score.`, S(mean), [S(mean * n), S(mean + 1), S(Math.max(...v)) === S(mean) ? S(mean + 3) : S(Math.max(...v))].map((x, i, a) => (a.indexOf(x) !== i || x === S(mean) ? S(mean + 4 + i) : x)), [`Total = ${mean * n}.`, `${mean * n} ÷ ${n} = ${mean}.`], (k) => S(mean + 9 + k));
    },
    (rng) => {
      const n = rng.int(3, 6);
      const mean = rng.int(20, 60);
      return mk(`The mean of ${n} numbers is ${mean}. What is their total?`, S(mean * n), [S(mean + n), S(mean), S(mean * (n + 1))], [`Total = mean × count.`, `${mean} × ${n} = ${mean * n}.`], (k) => S(mean * n + k + 1));
    },
  ],
  "28|Probability": [
    (rng) => {
      const r = rng.int(2, 6);
      const g = rng.int(1, 5);
      const y = rng.int(1, 5);
      const t = r + g + y;
      return mk(`A bag has ${r} red, ${g} green and ${y} yellow beads. One is picked at random. What is the probability it is NOT red?`, frac(g + y, t), [frac(r, t), frac(g, t) === frac(g + y, t) ? `${g + y}/${t + 1}` : frac(g, t), `${g + y}/${r}`].map((x, i, a) => (a.indexOf(x) !== i || x === frac(g + y, t) ? `${g + y + 1}/${t + i + 2}` : x)), [`Not red = ${g} + ${y} = ${g + y} beads out of ${t}.`, `P = ${g + y}/${t}${frac(g + y, t) !== `${g + y}/${t}` ? ` = ${frac(g + y, t)}` : ""}.`], (k) => `${k + 1}/${t + 9}`);
    },
    facts([
      { q: "A die is thrown. What is the probability of a number greater than 4?", a: "1/3", w: ["1/6", "1/2", "2/3"], why: "5 and 6: 2 out of 6 = 1/3." },
      { q: "A die is thrown. What is the probability of getting 7?", a: "0", w: ["1/6", "1/7", "1"] },
      { q: "Probabilities are always between:", a: "0 and 1", w: ["1 and 10", "0 and 100", "−1 and 1"] },
      { q: "A coin is tossed. The probability of a tail is:", a: "1/2", w: ["1", "0", "2"] },
    ]),
  ],
};

export const P5_EXTRA: ExtraMakers = { ...ch1to4, ...ch5to9, ...ch10to15, ...ch16to21, ...ch22to28 };
