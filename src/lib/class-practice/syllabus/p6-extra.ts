// src/lib/class-practice/syllabus/p6-extra.ts
// More kinds of question for Primary 6 (NERDC scheme, 23 chapters), so every
// unit has at least three. SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { frac, gcd, sup } from "./helpers";
import { facts, mk, words } from "./jss1";
import { PEOPLE, c, naira } from "./primary-kit";

const who = (rng: Rng) => rng.pick(PEOPLE);
const S = String;
const bin = (n: number) => `${n.toString(2)}₂`;
const dec = (x: number, dp = 2) => String(Math.round(x * 10 ** dp) / 10 ** dp);
/** Replace any option that repeats an earlier one (or the answer) with a fresh value. */
const uniq = (answer: string, wrong: string[], fresh: (i: number) => string) =>
  wrong.map((x, i, a) => (a.indexOf(x) !== i || x === answer ? fresh(i) : x));

const ch1to5: ExtraMakers = {
  "1|Counting and writing numbers up to one billion": [
    (rng) => {
      const m = rng.int(100, 999);
      const n = m * 1000000;
      return mk(`Write ${c(n)} in words.`, words(n), [words(m * 100000), words(m * 1000), words(n + 1000000)], [`${c(n)} = ${m} millions.`, `= ${words(n)}.`], (k) => words(n + 1000000 * (k + 2)));
    },
    facts([
      { q: "How many millions make one billion?", a: "1,000", w: ["100", "10", "1,000,000"], why: "One billion = 1,000,000,000 = a thousand millions." },
      { q: "Write one billion in figures.", a: "1,000,000,000", w: ["1,000,000", "100,000,000", "10,000,000,000"] },
      { q: "How many zeros are in one billion?", a: "9", w: ["6", "12", "8"] },
      { q: "What is 1,000 more than 999,999,000?", a: "1,000,000,000", w: ["999,999,999", "1,000,000", "999,000,000"] },
    ]),
  ],
  "1|Place value of digits up to hundred millions": [
    (rng) => {
      const d = rng.int(2, 9);
      const n = d * 100000000 + rng.int(10000000, 99999999);
      return mk(`What is the value of the first digit in ${c(n)}?`, c(d * 100000000), [c(d * 10000000), c(d * 1000000), S(d)], [`The first digit is in the hundred-millions place.`, `${d} × 100,000,000 = ${c(d * 100000000)}.`], (k) => c(d * 100000000 + k + 1));
    },
    (rng) => {
      const n = rng.int(10000000, 99999999);
      const s = String(n);
      return mk(`Which digit is in the hundred-thousands place in ${c(n)}?`, s[2], uniq(s[2], [s[1], s[3], s[0]], (i) => String((+s[2] + 3 + i) % 10)), [`Places from the left: ten-millions, millions, hundred-thousands, ...`, `The third digit is ${s[2]}.`], (k) => String((+s[2] + 7 + k) % 10));
    },
  ],
  "1|Comparing and ordering large numbers": [
    (rng) => {
      const base = rng.int(10, 99) * 1000000;
      const ns = rng.shuffle([base + rng.int(100000, 300000), base + rng.int(300001, 600000), base + rng.int(600001, 999999)]);
      const up = [...ns].sort((a, b) => a - b).map(c);
      return mk(`Arrange in ascending order: ${ns.map(c).join(", ")}.`, up.join(", "), [[up[2], up[1], up[0]].join(", "), [up[1], up[0], up[2]].join(", "), [up[0], up[2], up[1]].join(", ")], [`The millions are the same; compare the hundred-thousands.`, `${up.join(" < ")}.`], () => [up[2], up[0], up[1]].join(", "));
    },
    (rng) => {
      const a = rng.int(10000000, 99999999);
      const b = a + rng.pick([-1, 1]) * rng.int(1, 9) * 100000;
      const sign = a > b ? ">" : "<";
      return mk(`Which sign makes this true? ${c(a)} □ ${c(b)}`, sign, [sign === ">" ? "<" : ">", "=", "+"], [`Compare digit by digit from the left.`, `${c(a)} ${sign} ${c(b)}.`], () => "×");
    },
  ],
  "2|Adding large whole numbers": [
    (rng) => {
      const a = rng.int(10000000, 50000000);
      const b = rng.int(1000000, 40000000);
      return mk(`Two states have ${c(a)} and ${c(b)} people. How many people is that altogether?`, c(a + b), [c(a + b + 1000000), c(Math.abs(a - b)), c(a + b - 100)], [`${c(a)} + ${c(b)} = ${c(a + b)}.`], (k) => c(a + b + k + 1));
    },
    (rng) => {
      const a = rng.int(100000, 999999);
      const b = rng.int(100000, 999999);
      const d = rng.int(100000, 999999);
      return mk(`Add: ${c(a)} + ${c(b)} + ${c(d)}`, c(a + b + d), [c(a + b), c(a + b + d + 100000), c(a + b + d - 10)], [`${c(a)} + ${c(b)} = ${c(a + b)}.`, `+ ${c(d)} = ${c(a + b + d)}.`], (k) => c(a + b + d + k + 1));
    },
  ],
  "2|Subtracting large whole numbers": [
    (rng) => {
      const a = rng.int(5, 9) * 10000000;
      const b = rng.int(1000000, a - 1000000);
      return mk(`Subtract: ${c(a)} − ${c(b)}`, c(a - b), [c(a - b + 1000000), c(a + b), c(a - b - 10)], [`Borrow across the zeros.`, `${c(a)} − ${c(b)} = ${c(a - b)}.`], (k) => c(a - b + k + 1));
    },
    (rng) => {
      const target = rng.int(2, 9) * 1000000;
      const have = rng.int(100000, target - 100000);
      return mk(`A state wants to plant ${c(target)} trees. ${c(have)} are planted. How many more are needed?`, c(target - have), [c(target + have), c(have), c(target - have + 100000)], [`${c(target)} − ${c(have)} = ${c(target - have)}.`], (k) => c(target - have + k + 1));
    },
  ],
  "2|Adding and subtracting decimals": [
    (rng) => {
      const a = rng.int(1000, 9000) / 1000;
      const b = rng.int(100, 900) / 100;
      return mk(`Work out: ${a.toFixed(3)} + ${b.toFixed(2)} − 1.5`, (a + b - 1.5).toFixed(3), [(a + b + 1.5).toFixed(3), (a + b - 0.15).toFixed(3), (a + b).toFixed(3)], [`${a.toFixed(3)} + ${b.toFixed(2)} = ${(a + b).toFixed(3)}.`, `− 1.5 = ${(a + b - 1.5).toFixed(3)}.`], (k) => (a + b - 1.5 + 0.01 * (k + 1)).toFixed(3));
    },
  ],
  "2|Real-life problems": [
    (rng) => {
      const sal = rng.int(80, 300) * 1000;
      const rent = rng.int(20, 60) * 1000;
      const food = rng.int(20, 60) * 1000;
      return mk(`A worker earns ${naira(sal)} a month, pays ${naira(rent)} for rent and spends ${naira(food)} on food. How much is left?`, naira(sal - rent - food), [naira(sal - rent), naira(sal - food), naira(sal + rent + food)], [`Spent: ${naira(rent)} + ${naira(food)} = ${naira(rent + food)}.`, `Left: ${naira(sal)} − ${naira(rent + food)} = ${naira(sal - rent - food)}.`], (k) => naira(sal - rent - food + 1000 * (k + 1)));
    },
  ],
  "3|Multiplying whole numbers by 2- and 3-digit numbers": [
    (rng) => {
      const a = rng.int(1001, 9999);
      const b = rng.int(101, 999);
      return mk(`Multiply: ${c(a)} × ${b}`, c(a * b), [c(a * b + a), c(a * (b - 1)), c(a * b + 1000)], [`${c(a)} × ${Math.floor(b / 100) * 100} + ${c(a)} × ${b % 100}.`, `= ${c(a * Math.floor(b / 100) * 100)} + ${c(a * (b % 100))} = ${c(a * b)}.`], (k) => c(a * b + 10 * (k + 1)));
    },
  ],
  "3|Multiplying decimals": [
    (rng) => {
      const a = rng.int(11, 99) / 10;
      const b = rng.int(11, 99) / 10;
      return mk(`Work out: ${a.toFixed(1)} × ${b.toFixed(1)}`, dec(a * b), [dec(a * b * 10), dec(a * b / 10, 3), dec(a + b)], [`${Math.round(a * 10)} × ${Math.round(b * 10)} = ${Math.round(a * 10) * Math.round(b * 10)}.`, `Two decimal places in all: ${dec(a * b)}.`], (k) => dec(a * b + 0.1 * (k + 1)));
    },
    (rng) => {
      const a = rng.int(11, 99) / 100;
      const n = rng.pick([10, 100, 1000]);
      return mk(`Work out: ${a.toFixed(2)} × ${c(n)}`, dec(a * n), [c(Math.round(a * n * 10)), dec(a * n / 10, 3), dec(a + n)], [`× ${c(n)} moves the point ${String(n).length - 1} places right.`, `= ${dec(a * n)}.`], (k) => dec(a * n + k + 1));
    },
  ],
  "3|Real-life problems": [
    (rng) => {
      const price = rng.int(150, 950);
      const n = rng.int(12, 48);
      return mk(`A school buys ${n} chairs at ${naira(price)} each. What is the total cost?`, naira(price * n), [naira(price + n), naira(price * (n - 1)), naira(price * n + 100)], [`${naira(price)} × ${n} = ${naira(price * n)}.`], (k) => naira(price * n + 10 * (k + 1)));
    },
    (rng) => {
      const l = rng.int(12, 40) / 10;
      const n = rng.int(3, 9);
      return mk(`Each piece of wood is ${l.toFixed(1)} m long. How long are ${n} pieces end to end?`, `${dec(l * n, 1)} m`, [`${dec(l + n, 1)} m`, `${dec(l * n * 10, 1)} m`, `${dec(l * n + 1, 1)} m`], [`${l.toFixed(1)} × ${n} = ${dec(l * n, 1)} m.`], (k) => `${dec(l * n + 0.1 * (k + 2), 1)} m`);
    },
  ],
  "4|Dividing whole numbers by 2-digit numbers": [
    (rng) => {
      const d = rng.int(12, 48);
      const q = rng.int(21, 99);
      return mk(`Divide: ${c(d * q)} ÷ ${d}`, S(q), [S(q + 1), S(q - 1), S(q * 10)], [`${d} × ${q} = ${c(d * q)}.`, `So ${c(d * q)} ÷ ${d} = ${q}.`], (k) => S(q + k + 2));
    },
  ],
  "4|Dividing decimals": [
    (rng) => {
      const q = rng.int(12, 95);
      const d = rng.pick([0.2, 0.4, 0.5, 0.3]);
      const a = dec(q * d, 1);
      return mk(`Work out: ${a} ÷ ${d}`, S(q), [dec(q / 10, 1), S(q * 10), S(q + 1)], [`Multiply both by 10: ${dec(q * d * 10, 0)} ÷ ${d * 10}.`, `= ${q}.`], (k) => S(q + k + 2));
    },
    (rng) => {
      const q = rng.int(12, 99) / 100;
      const n = rng.int(3, 9);
      return mk(`Work out: ${dec(q * n)} ÷ ${n}`, q.toFixed(2), [(q * 10).toFixed(1), (q + 0.1).toFixed(2), (q / 10).toFixed(3)], [`${dec(q * n)} ÷ ${n} = ${q.toFixed(2)}.`], (k) => (q + 0.01 * (k + 2)).toFixed(2));
    },
  ],
  "4|Real-life problems": [
    (rng) => {
      const per = rng.int(25, 60);
      const n = rng.int(12, 40);
      return mk(`${c(per * n)} exercise books are shared equally among ${n} classes. How many does each class get?`, S(per), [S(per + 1), c(per * n - n), S(per - 1)], [`${c(per * n)} ÷ ${n} = ${per}.`], (k) => S(per + k + 2));
    },
    (rng) => {
      const total = rng.int(20, 90) * 100;
      const n = rng.pick([4, 5, 8, 10]);
      return mk(`${n} friends share ${naira(total)} equally. How much does each get?`, naira(total / n), [naira(total * n), naira(total / n + 100), naira(total - n)], [`${naira(total)} ÷ ${n} = ${naira(total / n)}.`], (k) => naira(total / n + 10 * (k + 2)));
    },
  ],
  "5|Lowest common multiple of up to 3-digit numbers": [
    (rng) => {
      const [a, b] = rng.pick([[12, 18], [15, 25], [16, 24], [20, 30], [24, 36], [18, 30], [100, 150], [120, 180]] as const);
      const l = (a * b) / gcd(a, b);
      return mk(`Find the L.C.M. of ${a} and ${b}.`, S(l), [S(a * b), S(gcd(a, b)), S(l * 2)], [`${a} × ${b} ÷ H.C.F. (${gcd(a, b)}).`, `= ${l}.`], (k) => S(l + k + 1));
    },
  ],
  "5|Highest common factor of up to 3-digit numbers": [
    (rng) => {
      const h = rng.pick([12, 15, 18, 24, 25, 36]);
      const [x, y] = rng.pick([[3, 4], [4, 5], [2, 7], [5, 6], [3, 7]] as const);
      return mk(`Find the H.C.F. of ${h * x} and ${h * y}.`, S(h), [S(h * x * y), S(h / gcd(h, 2) === h ? h * 2 : h / 2), S(x * y)].map((v, i, a) => (a.indexOf(v) !== i || v === S(h) ? S(h + 1 + i) : v)), [`Both are multiples of ${h}: ${h} × ${x} and ${h} × ${y}.`, `${x} and ${y} share no factor, so H.C.F. = ${h}.`], (k) => S(h + 5 + k));
    },
  ],
};

const ch6to10: ExtraMakers = {
  "6|Adding and subtracting fractions": [
    (rng) => {
      const [x, y] = rng.pick([[3, 4], [2, 5], [3, 5], [4, 6], [5, 6]] as const);
      const L = (x * y) / gcd(x, y);
      const top = L / x * (x - 1) - L / y;
      return mk(`Work out: ${x - 1}/${x} − 1/${y}`, frac(top, L), [`${x - 2}/${x + y}`, frac(top + 1, L) === frac(top, L) ? `${top + 2}/${L}` : frac(top + 1, L), `${x - 1}/${x + y}`], [`Common denominator ${L}: ${(L / x) * (x - 1)}/${L} − ${L / y}/${L}.`, `= ${top}/${L}${frac(top, L) !== `${top}/${L}` ? ` = ${frac(top, L)}` : ""}.`], (k) => `${top}/${L + k + 1}`);
    },
    (rng) => {
      const d = rng.pick([4, 6, 8]);
      const w = rng.int(3, 7);
      const a = rng.int(1, d - 1);
      const p = who(rng);
      return mk(`${p} had ${w} bags of rice and gave away 1 ${a}/${d} bags. How many bags are left?`, `${w - 2} ${frac(d - a, d)}`, [`${w - 1} ${frac(a, d) === frac(d - a, d) ? `${a + 1}/${d}` : frac(a, d)}`, `${w - 1} ${frac(d - a, d)}`, `${w - 2} ${a}/${d + 1}`], [`${w} = ${w - 1} ${d}/${d}.`, `${w - 1} ${d}/${d} − 1 ${a}/${d} = ${w - 2} ${frac(d - a, d)}.`], (k) => `${w - 2} ${k + 1}/${d + 3}`);
    },
  ],
  "6|Multiplying fractions": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(a + 1, 7);
      const n = b * rng.int(2, 9);
      return mk(`Find ${a}/${b} of ${n}.`, S((a * n) / b), [S(n / b), S(a * n), S(n - (a * n) / b)].map((v, i, arr) => (arr.indexOf(v) !== i || v === S((a * n) / b) ? S((a * n) / b + 1 + i) : v)), [`1/${b} of ${n} = ${n / b}.`, `${a}/${b} of ${n} = ${a} × ${n / b} = ${(a * n) / b}.`], (k) => S((a * n) / b + 5 + k));
    },
    (rng) => {
      const w = rng.int(1, 3);
      const d = rng.pick([2, 3, 4]);
      const m = rng.pick([2, 3, 4, 6]);
      const top = (w * d + 1) * m;
      const ans = top % d ? `${Math.floor(top / d)} ${frac(top % d, d)}` : S(top / d);
      return mk(`Work out: ${w} 1/${d} × ${m}`, ans, uniq(ans, [`${w * m} 1/${d}`, `${w * m} ${m}/${d}`, `${w * m}`], (i) => `${Math.floor(top / d) + 1 + i} 1/${d}`), [`${w} 1/${d} = ${w * d + 1}/${d}.`, `${w * d + 1}/${d} × ${m} = ${top}/${d} = ${ans}.`], (k) => `${Math.floor(top / d) + k + 4} 1/${d}`);
    },
  ],
  "6|Dividing fractions": [
    (rng) => {
      const a = rng.int(1, 5);
      const b = rng.int(a + 1, 8);
      const c2 = rng.int(1, 4);
      const d = rng.int(c2 + 1, 6);
      const top = a * d;
      const bot = b * c2;
      const ans = frac(top, bot);
      return mk(`Work out: ${a}/${b} ÷ ${c2}/${d}`, top % bot === 0 ? S(top / bot) : top > bot ? `${Math.floor(top / bot)} ${frac(top % bot, bot)}` : ans, [frac(a * c2, b * d), frac(bot, top), `${a + c2}/${b + d}`], [`Flip the second fraction and multiply.`, `${a}/${b} × ${d}/${c2} = ${top}/${bot}${ans !== `${top}/${bot}` ? ` = ${ans}` : ""}.`], (k) => `${top + k + 1}/${bot + k + 2}`);
    },
    (rng) => {
      const n = rng.int(2, 9);
      const d = rng.int(2, 5);
      return mk(`How many ${["", "", "half", "third", "quarter", "fifth"][d]}-litre cups can be filled from ${n} litres?`, S(n * d), [S(n), frac(n, d), S(n * d + d)], [`${n} ÷ 1/${d} = ${n} × ${d}.`, `= ${n * d}.`], (k) => S(n * d + k + 1));
    },
  ],
  "6|Changing between fractions, decimals and percentages": [
    (rng) => {
      const [p, f, dd] = rng.pick([["12.5%", "1/8", "0.125"], ["37.5%", "3/8", "0.375"], ["62.5%", "5/8", "0.625"], ["15%", "3/20", "0.15"], ["35%", "7/20", "0.35"], ["4%", "1/25", "0.04"]] as const);
      return mk(`Write ${p} as a fraction in its lowest terms.`, f, [dd, `${p.replace("%", "")}/10`, `1/${p.replace("%", "")}`], [`${p} = ${p.replace("%", "")}/100.`, `= ${f}.`], (k) => `${k + 1}/${k + 30}`);
    },
    (rng) => {
      const n = rng.int(101, 299);
      return mk(`Write ${dec(n / 100)} as a percentage.`, `${n}%`, [`${dec(n / 100)}%`, `${n / 10}%`, `${n * 10}%`], [`Multiply by 100.`, `${dec(n / 100)} × 100 = ${n}%.`], (k) => `${n + k + 1}%`);
    },
  ],
  "7|Using BODMAS": [
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const d = rng.int(2, 6);
      return mk(`Evaluate (${a} + ${b}) × ${d}.`, S((a + b) * d), [S(a + b * d), S(a * d + b), S((a + b) * d + 1)].map((v, i, arr) => (arr.indexOf(v) !== i || v === S((a + b) * d) ? S((a + b) * d + 2 + i) : v)), [`Brackets first: ${a} + ${b} = ${a + b}.`, `${a + b} × ${d} = ${(a + b) * d}.`], (k) => S((a + b) * d + 6 + k));
    },
    (rng) => {
      const d = rng.int(2, 6);
      const q = rng.int(2, 9);
      const a = rng.int(10, 40);
      const b = rng.int(2, 9);
      return mk(`Evaluate ${a} − ${d * q} ÷ ${d} + ${b}.`, S(a - q + b), [S((a - d * q) / d + b), S(a - q - b), S(a - (q + b))].map((v, i, arr) => (arr.indexOf(v) !== i || v === S(a - q + b) ? S(a - q + b + 3 + i) : v)), [`Division first: ${d * q} ÷ ${d} = ${q}.`, `Then left to right: ${a} − ${q} + ${b} = ${a - q + b}.`], (k) => S(a - q + b + 7 + k));
    },
  ],
  "8|Scale drawing of objects": [
    (rng) => {
      const sc = rng.pick([50, 100, 200]);
      const cm = rng.int(3, 12);
      return mk(`A plan is drawn to a scale of 1 : ${sc}. A wall is ${cm} cm long on the plan. How long is the real wall?`, `${(cm * sc) / 100} m`, [`${c(cm * sc)} m`, `${cm} m`, `${(cm * sc) / 1000} m`], [`Real length = ${cm} × ${sc} = ${cm * sc} cm.`, `${cm * sc} cm = ${(cm * sc) / 100} m.`], (k) => `${(cm * sc) / 100 + k + 1} m`);
    },
    (rng) => {
      const m = rng.int(4, 20);
      const sc = rng.pick([1, 2]);
      return mk(`A room is ${m} m long. On a drawing, 1 cm stands for ${sc} m. How long is the room on the drawing?`, `${m / sc} cm`, [`${m * sc * 2} cm`, `${c(m * 100)} cm`, `${m / sc + 1} cm`].map((v, i, a) => (a.indexOf(v) !== i || v === `${m / sc} cm` ? `${m / sc + 2 + i} cm` : v)), [`Drawing length = ${m} ÷ ${sc}.`, `= ${m / sc} cm.`], (k) => `${m / sc + 6 + k} cm`);
    },
  ],
  "8|Maps and real distances": [
    (rng) => {
      const km = rng.pick([5, 10, 20, 25]);
      const d = rng.int(2, 15) * km;
      return mk(`On a map 1 cm stands for ${km} km. Two towns are ${d} km apart. How far apart are they on the map?`, `${d / km} cm`, [`${c(d * km)} cm`, `${d} cm`, `${d / km + 1} cm`].map((v, i, a) => (a.indexOf(v) !== i || v === `${d / km} cm` ? `${d / km + 2 + i} cm` : v)), [`Map distance = ${d} ÷ ${km}.`, `= ${d / km} cm.`], (k) => `${d / km + 6 + k} cm`);
    },
    (rng) => {
      const cm = rng.int(2, 9);
      const sc = rng.pick([100000, 200000, 500000]);
      return mk(`A map has scale 1 : ${c(sc)}. Two villages are ${cm} cm apart on it. What is the real distance in km?`, `${(cm * sc) / 100000} km`, [`${c((cm * sc) / 1000)} km`, `${(cm * sc) / 1000000} km`, `${cm} km`].map((v, i, a) => (a.indexOf(v) !== i || v === `${(cm * sc) / 100000} km` ? `${(cm * sc) / 100000 + 1 + i} km` : v)), [`Real = ${cm} × ${c(sc)} = ${c(cm * sc)} cm.`, `100,000 cm = 1 km, so ${(cm * sc) / 100000} km.`], (k) => `${(cm * sc) / 100000 + 5 + k} km`);
    },
  ],
  "9|Rounding to the nearest ten, hundred and thousand": [
    (rng) => {
      const n = rng.int(10000, 99999);
      const r = Math.round(n / 1000) * 1000;
      return mk(`Round ${c(n)} to the nearest thousand.`, c(r), uniq(c(r), [c(Math.round(n / 100) * 100), c(r + 1000), c(r - 1000)], (i) => c(r + 2000 * (i + 1))), [`Look at the hundreds digit: ${Math.floor(n / 100) % 10}.`, `${c(n)} ≈ ${c(r)}.`], (k) => c(r + 5000 + k));
    },
    (rng) => {
      const n = rng.int(1000, 9999);
      const r = Math.round(n / 100) * 100;
      return mk(`About how much is ${naira(n)} to the nearest ₦100?`, naira(r), uniq(naira(r), [naira(Math.round(n / 10) * 10), naira(r + 100), naira(r - 100)], (i) => naira(r + 200 * (i + 1))), [`The tens digit is ${Math.floor(n / 10) % 10}.`, `${naira(n)} ≈ ${naira(r)}.`], (k) => naira(r + 900 + k));
    },
  ],
  "9|Decimal places and significant figures": [
    (rng) => {
      const n = rng.int(10000, 99999);
      const r = Number(n.toPrecision(2));
      return mk(`Write ${c(n)} correct to 2 significant figures.`, c(r), uniq(c(r), [c(Number(n.toPrecision(3))), String(r).slice(0, 2), c(Number(n.toPrecision(1)))], (i) => c(r + 1000 * (i + 1))), [`Keep the first two digits and round.`, `${c(n)} ≈ ${c(r)}.`], (k) => c(r + 5000 + k));
    },
    (rng) => {
      const n = rng.int(1001, 9999) / 1000;
      const r = n.toFixed(1);
      return mk(`Round ${n.toFixed(3)} to 1 decimal place.`, r, uniq(r, [n.toFixed(2), (+r + 0.1).toFixed(1), (+r - 0.1).toFixed(1)], (i) => (+r + 0.2 * (i + 1)).toFixed(1)), [`Look at the second decimal digit.`, `${n.toFixed(3)} ≈ ${r}.`], (k) => (+r + 1 + k).toFixed(1));
    },
  ],
  "10|Ratio": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(1, 4);
      const d = rng.int(1, 4);
      const u = rng.int(5, 20) * 10;
      const total = (a + b + d) * u;
      return mk(`${naira(total)} is shared among three children in the ratio ${a} : ${b} : ${d}. How much is the biggest share?`, naira(Math.max(a, b, d) * u), uniq(naira(Math.max(a, b, d) * u), [naira(Math.min(a, b, d) * u), naira(u), naira(Math.max(a, b, d) * u + u)], (i) => naira(Math.max(a, b, d) * u + 2 * u + 10 * i)), [`Total parts = ${a + b + d}; one part = ${naira(u)}.`, `Biggest share = ${Math.max(a, b, d)} × ${naira(u)} = ${naira(Math.max(a, b, d) * u)}.`], (k) => naira(Math.max(a, b, d) * u + 5 * u + k));
    },
    (rng) => {
      const a = rng.int(1, 5);
      const b = rng.pick([1, 2, 3, 4, 5, 6].filter((x) => x !== a));
      const k0 = rng.int(3, 9);
      return mk(`The ratio of boys to girls is ${a} : ${b}. There are ${a * k0} boys. How many girls are there?`, S(b * k0), uniq(S(b * k0), [S(a * k0), S((a + b) * k0), S(b + k0)], (i) => S(b * k0 + 1 + i)), [`${a} parts = ${a * k0}, so 1 part = ${k0}.`, `Girls = ${b} × ${k0} = ${b * k0}.`], (k) => S(b * k0 + 5 + k));
    },
  ],
  "10|Direct proportion": [
    (rng) => {
      const n = rng.int(2, 6);
      const each = rng.int(15, 80) * 10;
      const m = rng.int(7, 15);
      return mk(`${n} metres of cloth cost ${naira(n * each)}. What do ${m} metres cost?`, naira(m * each), uniq(naira(m * each), [naira(n * each + m), naira(each), naira((m - n) * each)], (i) => naira(m * each + 50 * (i + 1))), [`1 metre costs ${naira(n * each)} ÷ ${n} = ${naira(each)}.`, `${m} metres = ${m} × ${naira(each)} = ${naira(m * each)}.`], (k) => naira(m * each + 300 + k));
    },
    (rng) => {
      const km = rng.int(8, 15);
      const L = rng.int(3, 9);
      return mk(`A car uses ${L} litres of fuel to go ${km * L} km. How far can it go on ${L + 5} litres?`, `${km * (L + 5)} km`, uniq(`${km * (L + 5)} km`, [`${km * L + 5} km`, `${km * L} km`, `${km * 5} km`], (i) => `${km * (L + 5) + 10 * (i + 1)} km`), [`1 litre takes it ${km} km.`, `${L + 5} × ${km} = ${km * (L + 5)} km.`], (k) => `${km * (L + 5) + 50 + k} km`);
    },
  ],
  "10|Inverse proportion": [
    (rng) => {
      const [a, b] = rng.pick([[4, 6], [3, 9], [6, 4], [5, 10], [8, 4], [10, 5]] as const);
      const d = b * rng.int(2, 5);
      return mk(`Food for a camp lasts ${d} days for ${a * 2} campers. How long would it last for ${b * 2} campers?`, `${(d * a) / b} days`, uniq(`${(d * a) / b} days`, [`${(d * b) / a} days`, `${d} days`, `${d + b - a} days`], (i) => `${(d * a) / b + 1 + i} days`), [`Total camper-days = ${d} × ${a * 2} = ${d * a * 2}.`, `${d * a * 2} ÷ ${b * 2} = ${(d * a) / b} days.`], (k) => `${(d * a) / b + 5 + k} days`);
    },
    (rng) => {
      const sp = rng.pick([40, 60, 80]);
      const t = rng.pick([2, 3, 4]);
      const sp2 = rng.pick([sp / 2, sp * 2]);
      return mk(`A journey takes ${t} hours at ${sp} km/h. How long does it take at ${sp2} km/h?`, `${(t * sp) / sp2} hours`, uniq(`${(t * sp) / sp2} hours`, [`${(t * sp2) / sp} hours`, `${t} hours`, `${t + 1} hours`], (i) => `${(t * sp) / sp2 + 2 + i} hours`), [`Distance = ${t} × ${sp} = ${t * sp} km.`, `Time = ${t * sp} ÷ ${sp2} = ${(t * sp) / sp2} hours.`], (k) => `${(t * sp) / sp2 + 6 + k} hours`);
    },
  ],
};

const ch11to15: ExtraMakers = {
  "11|One quantity as a percentage of another": [
    (rng) => {
      const total = rng.pick([200, 250, 400, 500]);
      const n = rng.int(1, 19) * (total / 20);
      const p = (100 * n) / total;
      return mk(`${n} of the ${total} pupils in a school are in Primary 6. What percentage is that?`, `${p}%`, uniq(`${p}%`, [`${n}%`, `${100 - p}%`, `${p + 10}%`], (i) => `${p + 2 + i}%`), [`${n}/${total} × 100%.`, `= ${p}%.`], (k) => `${p + 7 + k}%`);
    },
    (rng) => {
      const kg = rng.pick([1, 2, 4, 5, 10]);
      const g = rng.pick([100, 200, 250, 500]);
      const p = (100 * g) / (kg * 1000);
      return mk(`Express ${g} g as a percentage of ${kg} kg.`, `${p}%`, uniq(`${p}%`, [`${(100 * g) / kg}%`, `${(g / kg)}%`, `${p * 10}%`], (i) => `${p + 1 + i}%`), [`${kg} kg = ${c(kg * 1000)} g.`, `${g}/${c(kg * 1000)} × 100% = ${p}%.`], (k) => `${p + 5 + k}%`);
    },
  ],
  "11|Percentage increase and decrease": [
    (rng) => {
      const old = rng.int(2, 9) * 1000;
      const p = rng.pick([10, 20, 25, 5]);
      return mk(`A school fee of ${naira(old)} goes up by ${p}%. What is the new fee?`, naira((old * (100 + p)) / 100), [naira((old * p) / 100), naira((old * (100 - p)) / 100), naira(old + p)], [`Increase = ${p}% of ${naira(old)} = ${naira((old * p) / 100)}.`, `New fee = ${naira((old * (100 + p)) / 100)}.`], (k) => naira((old * (100 + p)) / 100 + 100 * (k + 1)));
    },
    (rng) => {
      const old = rng.pick([200, 400, 500, 800]);
      const p = rng.pick([10, 20, 25, 50]);
      const nw = (old * (100 + p)) / 100;
      return mk(`A price rose from ${naira(old)} to ${naira(nw)}. What is the percentage increase?`, `${p}%`, uniq(`${p}%`, [`${nw - old}%`, `${100 + p}%`, `${p / 2}%`], (i) => `${p + 3 + i}%`), [`Increase = ${naira(nw - old)}.`, `${nw - old}/${old} × 100% = ${p}%.`], (k) => `${p + 7 + k}%`);
    },
  ],
  "11|Percentage of a quantity": [
    (rng) => {
      const n = rng.int(2, 9) * 100;
      const p = rng.pick([12, 15, 35, 45, 60, 75]);
      return mk(`Find ${p}% of ${n} kg.`, `${(n * p) / 100} kg`, uniq(`${(n * p) / 100} kg`, [`${n - (n * p) / 100} kg`, `${c((n * p) / 10)} kg`, `${p} kg`], (i) => `${(n * p) / 100 + 1 + i} kg`), [`${p}/100 × ${n}.`, `= ${(n * p) / 100} kg.`], (k) => `${(n * p) / 100 + 5 + k} kg`);
    },
    (rng) => {
      const n = rng.pick([40, 50, 60, 80]);
      const p = rng.pick([25, 40, 60, 75]);
      return mk(`A class has ${n} pupils. ${p}% are girls. How many boys are there?`, S(n - (n * p) / 100), uniq(S(n - (n * p) / 100), [S((n * p) / 100), S(n / 2), S(p)], (i) => S(n - (n * p) / 100 + 1 + i)), [`Girls = ${p}% of ${n} = ${(n * p) / 100}.`, `Boys = ${n} − ${(n * p) / 100} = ${n - (n * p) / 100}.`], (k) => S(n - (n * p) / 100 + 5 + k));
    },
  ],
  "12|Writing numbers in index form": [
    (rng) => {
      const b = rng.pick([3, 5, 10]);
      const p = b === 10 ? rng.int(3, 7) : rng.int(3, 5);
      return mk(`Write ${c(b ** p)} in index form with base ${b}.`, `${b}${sup(p)}`, [`${b}${sup(p + 1)}`, `${b}${sup(p - 1)}`, `${p}${sup(b)}`], [`${c(b ** p)} = ${Array(p).fill(b).join(" × ")}.`, `= ${b}${sup(p)}.`], (k) => `${b}${sup(p + k + 2)}`);
    },
    (rng) => {
      const b = rng.int(2, 5);
      const p = rng.int(2, 4);
      return mk(`What is the value of ${b}${sup(p)}?`, S(b ** p), [S(b * p), S(b ** (p + 1)), S(b + p)].map((v, i, a) => (a.indexOf(v) !== i || v === S(b ** p) ? S(b ** p + 1 + i) : v)), [`${b}${sup(p)} = ${Array(p).fill(b).join(" × ")}.`, `= ${b ** p}.`], (k) => S(b ** p + 5 + k));
    },
  ],
  "12|Rules of indices": [
    (rng) => {
      const b = rng.int(2, 9);
      const m = rng.int(6, 12);
      const n = rng.int(2, m - 1);
      return mk(`Simplify ${b}${sup(m)} ÷ ${b}${sup(n)}.`, `${b}${sup(m - n)}`, [`${b}${sup(m + n)}`, `${b}${sup(Math.round(m / n) === m - n ? m - n + 1 : Math.round(m / n))}`, `1${sup(m - n)}`], [`Same base: subtract the powers.`, `${m} − ${n} = ${m - n}, so ${b}${sup(m - n)}.`], (k) => `${b}${sup(m - n + k + 2)}`);
    },
    (rng) => {
      const b = rng.int(2, 9);
      const m = rng.int(2, 5);
      const n = rng.int(2, 4);
      return mk(`Simplify (${b}${sup(m)})${sup(n)}.`, `${b}${sup(m * n)}`, uniq(`${b}${sup(m * n)}`, [`${b}${sup(m + n)}`, `${b * n}${sup(m)}`, `${b}${sup(m)}`], (i) => `${b}${sup(m * n + 1 + i)}`), [`Power of a power: multiply the powers.`, `${m} × ${n} = ${m * n}.`], (k) => `${b}${sup(m * n + 5 + k)}`);
    },
  ],
  "13|Open sentences with + − × ÷": [
    (rng) => {
      const q = rng.int(6, 25);
      const d = rng.int(3, 9);
      const a = rng.int(2, 20);
      return mk(`Find the missing number: □ ÷ ${d} − ${a} = ${q - a}`, S(q * d), uniq(S(q * d), [S(q), S((q - a) * d), S(q * d + a)], (i) => S(q * d + 1 + i)), [`Undo − ${a}: □ ÷ ${d} = ${q}.`, `Undo ÷ ${d}: □ = ${q} × ${d} = ${q * d}.`], (k) => S(q * d + 5 + k));
    },
  ],
  "13|Word problems": [
    (rng) => {
      const x = rng.int(5, 40);
      const m = rng.int(2, 5);
      const s = rng.int(3, 20);
      return mk(`I think of a number, multiply it by ${m} and subtract ${s}. The answer is ${m * x - s}. What is the number?`, S(x), uniq(S(x), [S(m * x - s), S((m * x - 2 * s) / m === x ? x + 3 : Math.round((m * x - 2 * s) / m)), S(x + 1)], (i) => S(x + 2 + i)), [`${m}x − ${s} = ${m * x - s}, so ${m}x = ${m * x}.`, `x = ${x}.`], (k) => S(x + 7 + k));
    },
    (rng) => {
      const w = rng.int(4, 15);
      const l = w + rng.int(2, 8);
      return mk(`A rectangle is ${l - w} cm longer than it is wide. Its perimeter is ${2 * (l + w)} cm. Find its width.`, `${w} cm`, uniq(`${w} cm`, [`${l} cm`, `${(l + w) / 2} cm`, `${w + 1} cm`], (i) => `${w + 2 + i} cm`), [`w + w + ${l - w} = ${l + w} (half the perimeter).`, `2w = ${2 * w}, so w = ${w} cm.`], (k) => `${w + 6 + k} cm`);
    },
  ],
  "13|Reciprocals": [
    (rng) => {
      const a = rng.int(2, 7);
      let b = rng.int(a + 1, 11);
      while (gcd(a, b) !== 1) b++;
      return mk(`What is the reciprocal of ${a}/${b}?`, `${b}/${a}`, [`${a}/${b}`, `−${a}/${b}`, `1/${a * b}`], [`Turn the fraction upside down.`, `${a}/${b} → ${b}/${a}.`], (k) => `${b + k + 1}/${a}`);
    },
    (rng) => {
      const n = rng.pick([2, 4, 5, 8, 10, 20, 25]);
      return mk(`Write the reciprocal of ${n} as a decimal.`, dec(1 / n, 3), uniq(dec(1 / n, 3), [S(n), dec(n / 10, 3), dec(1 / n / 10, 4)], (i) => dec(1 / n + 0.1 * (i + 1), 3)), [`Reciprocal of ${n} = 1/${n}.`, `1 ÷ ${n} = ${dec(1 / n, 3)}.`], (k) => dec(1 / n + 1 + k, 3));
    },
  ],
  "14|Using Pythagoras' rule": [
    (rng) => {
      const [a, b, h] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]] as const);
      return mk(`A ladder ${h} m long leans against a wall. Its foot is ${a} m from the wall. How high up the wall does it reach?`, `${b} m`, [`${h - a} m`, `${h + a} m`, `${b + 1} m`], [`${h}² − ${a}² = ${h * h} − ${a * a} = ${b * b}.`, `√${b * b} = ${b} m.`], (k) => `${b + k + 2} m`);
    },
    (rng) => {
      const [a, b, h] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [7, 24, 25], [9, 40, 41]] as const);
      return mk(`Is a triangle with sides ${a} cm, ${b} cm and ${h} cm right-angled?`, `Yes, because ${a}² + ${b}² = ${h}²`, [`No, because ${a} + ${b} ≠ ${h}`, `No, the sides are not equal`, `Yes, because ${a} + ${b} > ${h}`], [`${a}² + ${b}² = ${a * a} + ${b * b} = ${h * h}.`, `${h}² = ${h * h}, so it is right-angled.`], () => "Cannot tell");
    },
  ],
  "15|Profit and loss": [
    (rng) => {
      const cp = rng.int(2, 9) * 1000;
      const p = rng.pick([10, 20, 25, 30]);
      const sp = (cp * (100 + p)) / 100;
      return mk(`A phone bought for ${naira(cp)} was sold for ${naira(sp)}. What is the percentage profit?`, `${p}%`, uniq(`${p}%`, [`${(sp - cp) / 100}%`, `${100 + p}%`, `${Math.round((100 * (sp - cp)) / sp)}%`], (i) => `${p + 2 + i}%`), [`Profit = ${naira(sp - cp)}.`, `${c(sp - cp)}/${c(cp)} × 100% = ${p}%.`], (k) => `${p + 7 + k}%`);
    },
    (rng) => {
      const cp = rng.int(2, 9) * 1000;
      const l = rng.pick([10, 20, 25]);
      return mk(`A trader sold goods at a loss of ${l}%. The cost price was ${naira(cp)}. What was the selling price?`, naira((cp * (100 - l)) / 100), [naira((cp * l) / 100), naira((cp * (100 + l)) / 100), naira(cp - l)], [`Loss = ${l}% of ${naira(cp)} = ${naira((cp * l) / 100)}.`, `Selling price = ${naira((cp * (100 - l)) / 100)}.`], (k) => naira((cp * (100 - l)) / 100 + 100 * (k + 1)));
    },
  ],
  "15|Simple interest": [
    (rng) => {
      const P = rng.int(2, 20) * 1000;
      const R = rng.pick([5, 10, 15]);
      const T = rng.int(2, 4);
      const I = (P * R * T) / 100;
      return mk(`How long will it take ${naira(P)} to earn ${naira(I)} simple interest at ${R}% per year?`, `${T} years`, uniq(`${T} years`, [`${T + 1} years`, `${R} years`, `${T * R} years`], (i) => `${T + 2 + i} years`), [`T = I × 100 ÷ (P × R).`, `= ${c(I * 100)} ÷ ${c(P * R)} = ${T} years.`], (k) => `${T + 6 + k} years`);
    },
    (rng) => {
      const P = rng.int(5, 50) * 1000;
      const R = rng.pick([4, 5, 6, 8, 10]);
      const T = rng.int(2, 5);
      const I = (P * R * T) / 100;
      return mk(`Find the total amount after ${T} years if ${naira(P)} is saved at ${R}% simple interest per year.`, naira(P + I), [naira(I), naira(P + I / T), naira(P * R * T)], [`I = ${c(P)} × ${R} × ${T} ÷ 100 = ${naira(I)}.`, `Amount = ${naira(P + I)}.`], (k) => naira(P + I + 100 * (k + 1)));
    },
  ],
  "15|Discount and commission": [
    (rng) => {
      const price = rng.int(4, 40) * 500;
      const d = rng.pick([10, 15, 20, 25]);
      return mk(`A bicycle marked ${naira(price)} is sold at ${d}% discount. How much is the discount?`, naira((price * d) / 100), [naira((price * (100 - d)) / 100), naira(price - d), naira((price * d) / 10)], [`${d}% of ${naira(price)}.`, `= ${naira((price * d) / 100)}.`], (k) => naira((price * d) / 100 + 50 * (k + 1)));
    },
    (rng) => {
      const sales = rng.int(5, 50) * 10000;
      const r = rng.pick([2, 5, 10]);
      return mk(`An agent gets ${r}% commission on sales of ${naira(sales)}. How much does the agent earn?`, naira((sales * r) / 100), [naira(sales - (sales * r) / 100), naira((sales * r) / 10), naira(sales + r)], [`${r}% of ${naira(sales)}.`, `= ${naira((sales * r) / 100)}.`], (k) => naira((sales * r) / 100 + 100 * (k + 1)));
    },
  ],
  "15|Rates and taxes": [
    (rng) => {
      const bill = rng.int(4, 40) * 1000;
      const vat = rng.pick([5, 7.5, 10]);
      const tax = (bill * vat) / 100;
      return mk(`A bill is ${naira(bill)} before VAT of ${vat}%. What is the total to pay?`, naira(bill + tax), [naira(tax), naira(bill - tax), naira(bill + vat)], [`VAT = ${vat}% of ${naira(bill)} = ${naira(tax)}.`, `Total = ${naira(bill + tax)}.`], (k) => naira(bill + tax + 100 * (k + 1)));
    },
    (rng) => {
      const income = rng.int(10, 50) * 10000;
      const free = rng.pick([50000, 100000]);
      const r = rng.pick([5, 10]);
      const taxable = Math.max(income - free, 50000);
      const inc = taxable + free;
      return mk(`A worker earns ${naira(inc)} a year. The first ${naira(free)} is tax-free and the rest is taxed at ${r}%. How much tax is paid?`, naira((taxable * r) / 100), [naira((inc * r) / 100), naira((free * r) / 100), naira(taxable)], [`Taxable income = ${naira(inc)} − ${naira(free)} = ${naira(taxable)}.`, `Tax = ${r}% of ${naira(taxable)} = ${naira((taxable * r) / 100)}.`], (k) => naira((taxable * r) / 100 + 500 * (k + 1)));
    },
  ],
  "15|Shares and dividends": [
    (rng) => {
      const n = rng.int(2, 20) * 100;
      const d = rng.pick([10, 20, 25, 50]);
      return mk(`A man owns ${c(n)} shares. The company pays a dividend of ${d}k per share. How much does he receive?`, naira((n * d) / 100), [naira(n * d), naira(n / d), naira((n * d) / 10)], [`${c(n)} × ${d}k = ${c(n * d)}k.`, `= ${naira((n * d) / 100)}.`], (k) => naira((n * d) / 100 + 10 * (k + 1)));
    },
    (rng) => {
      const price = rng.pick([2, 4, 5, 10]);
      const n = rng.int(5, 50) * 100;
      return mk(`Shares cost ${naira(price)} each. How many shares can be bought with ${naira(price * n)}?`, c(n), [c(price * n * price), c(n + price), c(n / 10)], [`${naira(price * n)} ÷ ${naira(price)}.`, `= ${c(n)} shares.`], (k) => c(n + 100 * (k + 1)));
    },
  ],
};

const ch16to19: ExtraMakers = {
  "16|Perimeter of regular shapes": [
    (rng) => {
      const d = rng.pick([7, 14, 21, 28, 35]);
      return mk(`Find the circumference of a circle of diameter ${d} cm. (Take π = 22/7)`, `${(22 * d) / 7} cm`, [`${(44 * d) / 7} cm`, `${(11 * d) / 7} cm`, `${d * 3} cm`], [`C = πd.`, `22/7 × ${d} = ${(22 * d) / 7} cm.`], (k) => `${(22 * d) / 7 + k + 1} cm`);
    },
    (rng) => {
      const [shape, n] = rng.pick([["pentagon", 5], ["hexagon", 6], ["octagon", 8]] as const);
      const s = rng.int(3, 15);
      return mk(`A regular ${shape} has a perimeter of ${n * s} cm. How long is each side?`, `${s} cm`, [`${n * s - n} cm`, `${n * s * 2} cm`, `${s + 1} cm`].map((v, i, a) => (a.indexOf(v) !== i || v === `${s} cm` ? `${s + 2 + i} cm` : v)), [`A regular ${shape} has ${n} equal sides.`, `${n * s} ÷ ${n} = ${s} cm.`], (k) => `${s + 6 + k} cm`);
    },
  ],
  "16|Perimeter of irregular shapes": [
    (rng) => {
      const l = rng.pick([14, 28]);
      const w = rng.pick([7, 14]);
      const arc = (22 * w) / 7;
      return mk(`A shape is a rectangle ${l} cm by ${w} cm with a semicircle on each short side. Find the perimeter of the whole shape. (Take π = 22/7)`, `${2 * l + arc} cm`, [`${2 * (l + w)} cm`, `${2 * l + arc / 2} cm`, `${l + w + arc} cm`], [`Two straight sides: 2 × ${l} = ${2 * l} cm.`, `Two semicircles = one circle of diameter ${w}: ${arc} cm. Total ${2 * l + arc} cm.`], (k) => `${2 * l + arc + k + 1} cm`);
    },
    (rng) => {
      const a = rng.int(5, 12);
      const b = rng.int(5, 12);
      const h = rng.int(3, 8);
      return mk(`A garden is shaped like a trapezium with sides ${a} m, ${b} m, ${h} m and ${a + 2} m. How much fencing is needed?`, `${a + b + h + a + 2} m`, [`${a + b + h} m`, `${2 * (a + b)} m`, `${a + b + h + a + 3} m`], [`Add all four sides.`, `${a} + ${b} + ${h} + ${a + 2} = ${2 * a + b + h + 2} m.`], (k) => `${2 * a + b + h + 4 + k} m`);
    },
  ],
  "16|Area of regular shapes": [
    (rng) => {
      const a = rng.int(4, 12);
      const b = rng.int(a + 2, 18);
      const h = rng.int(3, 10) * 2;
      return mk(`A trapezium has parallel sides ${a} cm and ${b} cm, ${h} cm apart. Find its area.`, `${((a + b) * h) / 2} cm²`, [`${(a + b) * h} cm²`, `${a * b} cm²`, `${a + b + h} cm²`], [`Area = ½ × (a + b) × h.`, `½ × ${a + b} × ${h} = ${((a + b) * h) / 2} cm².`], (k) => `${((a + b) * h) / 2 + k + 1} cm²`);
    },
    (rng) => {
      const r = rng.pick([7, 14]);
      return mk(`Find the area of a circle of diameter ${2 * r} cm. (Take π = 22/7)`, `${(22 * r * r) / 7} cm²`, [`${c((22 * 4 * r * r) / 7)} cm²`, `${(44 * r) / 7} cm²`, `${(22 * r) / 7} cm²`], [`Radius = ${r} cm.`, `πr² = 22/7 × ${r} × ${r} = ${(22 * r * r) / 7} cm².`], (k) => `${(22 * r * r) / 7 + k + 1} cm²`);
    },
  ],
  "16|Area of irregular shapes": [
    (rng) => {
      const s = rng.pick([14, 28]);
      const semi = (22 * (s / 2) * (s / 2)) / 7 / 2;
      return mk(`A shape is a square of side ${s} cm with a semicircle on one side. Find its total area. (Take π = 22/7)`, `${c(s * s + semi)} cm²`, [`${s * s} cm²`, `${c(s * s + 2 * semi)} cm²`, `${semi} cm²`], [`Square = ${s * s} cm².`, `Semicircle (radius ${s / 2}) = ½ × 22/7 × ${s / 2}² = ${semi} cm². Total ${s * s + semi} cm².`], (k) => `${c(s * s + semi + k + 1)} cm²`);
    },
    (rng) => {
      const L = rng.int(10, 20);
      const W = rng.int(8, 15);
      const p = rng.int(1, 3);
      return mk(`A ${L} m by ${W} m field has a path ${p} m wide all round inside its edge. What is the area of the field inside the path?`, `${(L - 2 * p) * (W - 2 * p)} m²`, [`${(L - p) * (W - p)} m²`, `${L * W} m²`, `${L * W - (L - 2 * p) * (W - 2 * p)} m²`], [`Inside: (${L} − ${2 * p}) by (${W} − ${2 * p}) = ${L - 2 * p} m by ${W - 2 * p} m.`, `${L - 2 * p} × ${W - 2 * p} = ${(L - 2 * p) * (W - 2 * p)} m².`], (k) => `${(L - 2 * p) * (W - 2 * p) + k + 1} m²`);
    },
  ],
  "17|Changing units of weight": [
    (rng) => {
      const t = rng.int(2, 9);
      return mk(`How many kilograms are in ${t} tonnes?`, `${c(t * 1000)} kg`, [`${t * 100} kg`, `${c(t * 10000)} kg`, `${t * 10} kg`], [`1 tonne = 1,000 kg.`, `${t} × 1,000 = ${c(t * 1000)} kg.`], (k) => `${c(t * 1000 + 100 * (k + 1))} kg`);
    },
    (rng) => {
      const g = rng.int(1100, 9900);
      return mk(`Change ${c(g)} g to kilograms.`, `${g / 1000} kg`, [`${g / 100} kg`, `${c(g * 1000)} kg`, `${g / 10} kg`], [`1,000 g = 1 kg.`, `${c(g)} ÷ 1,000 = ${g / 1000} kg.`], (k) => `${g / 1000 + k + 1} kg`);
    },
  ],
  "17|Adding and subtracting weights": [
    (rng) => {
      const t = rng.int(2, 6);
      const kg = rng.int(150, 900);
      const left = t * 1000 - kg;
      return mk(`A lorry carried ${t} tonnes of cement and unloaded ${kg} kg. How much is still on the lorry?`, `${Math.floor(left / 1000)} t ${left % 1000} kg`, [`${t - 1} t ${kg} kg`, `${t} t ${kg} kg`, `${Math.floor(left / 1000)} t ${(left % 1000) + 100} kg`].map((v, i, a) => (a.indexOf(v) !== i || v === `${Math.floor(left / 1000)} t ${left % 1000} kg` ? `${Math.floor(left / 1000) + 1} t ${left % 1000} kg` : v)), [`${t} t = ${c(t * 1000)} kg.`, `${c(t * 1000)} − ${kg} = ${c(left)} kg = ${Math.floor(left / 1000)} t ${left % 1000} kg.`], (k) => `${Math.floor(left / 1000)} t ${(left % 1000) + 10 * (k + 2)} kg`);
    },
    (rng) => {
      const items = [rng.int(2, 9) * 100 + 50, rng.int(1, 3) * 1000 + rng.int(1, 9) * 100, rng.int(2, 9) * 100];
      const tot = items.reduce((a, b) => a + b, 0);
      const f = (x: number) => `${Math.floor(x / 1000)} kg ${x % 1000} g`;
      return mk(`Add these weights: ${c(items[0])} g, ${f(items[1])}, ${c(items[2])} g.`, f(tot), [f(tot + 1000), f(tot - 100), `${c(tot)} kg`], [`Change all to grams: ${items.map(c).join(" + ")} = ${c(tot)} g.`, `= ${f(tot)}.`], (k) => f(tot + 10 * (k + 1)));
    },
  ],
  "17|Multiplying and dividing weights": [
    (rng) => {
      const kg = rng.int(2, 8);
      const g = rng.int(1, 9) * 100;
      const n = rng.int(3, 6);
      const tot = (kg * 1000 + g) * n;
      const f = (x: number) => `${Math.floor(x / 1000)} kg ${x % 1000} g`;
      return mk(`One bag weighs ${f(kg * 1000 + g)}. What do ${n} bags weigh?`, f(tot), uniq(f(tot), [`${kg * n} kg ${g} g`, f(tot + 1000), `${kg + n} kg ${g * n} g`], (i) => f(tot - 100 * (i + 1))), [`${c(kg * 1000 + g)} g × ${n} = ${c(tot)} g.`, `= ${f(tot)}.`], (k) => f(tot + 10 * (k + 1)));
    },
    (rng) => {
      const n = rng.pick([4, 5, 8]);
      const each = rng.int(2, 9) * 250;
      const f = (x: number) => (x < 1000 ? `${x} g` : x % 1000 ? `${Math.floor(x / 1000)} kg ${x % 1000} g` : `${x / 1000} kg`);
      return mk(`${f(each * n)} of beans is shared equally into ${n} bags. How much is in each bag?`, f(each), uniq(f(each), [f(each + 250), f(each * 2), f(each / 2)], (i) => f(each + 100 * (i + 2))), [`${c(each * n)} g ÷ ${n} = ${c(each)} g.`, `= ${f(each)}.`], (k) => f(each + 10 * (k + 1)));
    },
  ],
  "18|Changing base ten to base two": [
    (rng) => {
      const n = rng.int(33, 127);
      return mk(`Change ${n} (base ten) to base two.`, bin(n), [bin(n + 1), bin(n - 1), bin(n ^ 8)], [`Divide by 2 again and again; read the remainders from the bottom up.`, `${n} = ${bin(n)}.`], (k) => bin(n + k + 2));
    },
    (rng) => {
      const n = rng.int(16, 63);
      return mk(`How many digits does ${n} have when written in base two?`, S(n.toString(2).length), [S(n.toString(2).length - 1), S(n.toString(2).length + 1), S(String(n).length)].map((v, i, a) => (a.indexOf(v) !== i || v === S(n.toString(2).length) ? S(n.toString(2).length + 2 + i) : v)), [`${n} = ${bin(n)}.`, `That has ${n.toString(2).length} digits.`], (k) => S(n.toString(2).length + 5 + k));
    },
  ],
  "18|Changing base two to base ten": [
    (rng) => {
      const n = rng.int(33, 127);
      return mk(`Change ${bin(n)} to base ten.`, S(n), [S(n + 1), S(n - 2), S(n * 2)], [`Add the place values (64, 32, 16, 8, 4, 2, 1) where there is a 1.`, `= ${n}.`], (k) => S(n + k + 3));
    },
    (rng) => {
      const p = rng.int(3, 7);
      return mk(`What is the value of the leftmost 1 in ${bin(2 ** p + rng.int(0, 2 ** p - 1))}?`, S(2 ** p), [S(p), S(2 ** (p + 1)), S(10 ** p)], [`The leftmost digit is in the 2${sup(p)} place.`, `2${sup(p)} = ${2 ** p}.`], (k) => S(2 ** p + k + 1));
    },
  ],
  "18|Adding and subtracting in base two": [
    (rng) => {
      const a = rng.int(16, 40);
      const b = rng.int(8, 30);
      return mk(`Work out ${bin(a)} + ${bin(b)}.`, bin(a + b), [bin(a + b + 1), bin(a + b - 2), bin(a ^ b) === bin(a + b) ? bin(a + b + 4) : bin(a ^ b)], [`In base ten: ${a} + ${b} = ${a + b}.`, `${a + b} = ${bin(a + b)}.`], (k) => bin(a + b + k + 5));
    },
    (rng) => {
      const a = rng.int(20, 63);
      const b = rng.int(5, a - 3);
      return mk(`Work out ${bin(a)} − ${bin(b)}.`, bin(a - b), [bin(a - b + 1), bin(a + b), bin(a - b - 2)], [`In base ten: ${a} − ${b} = ${a - b}.`, `${a - b} = ${bin(a - b)}.`], (k) => bin(a - b + k + 3));
    },
  ],
  "18|Multiplying in base two": [
    (rng) => {
      const a = rng.int(3, 15);
      return mk(`Work out ${bin(a)} × 10₂.`, bin(a * 2), [bin(a + 2), bin(a * 4), bin(a * 2 + 1)], [`× 10₂ (which is 2) adds a 0 at the end.`, `= ${bin(a * 2)}.`], (k) => bin(a * 2 + k + 3));
    },
    (rng) => {
      const a = rng.int(3, 9);
      const b = rng.int(3, 7);
      return mk(`Work out ${bin(a)} × ${bin(b)}, giving your answer in base two.`, bin(a * b), [bin(a + b), bin(a * b + 1), bin(a * b - 1)], [`In base ten: ${a} × ${b} = ${a * b}.`, `${a * b} = ${bin(a * b)}.`], (k) => bin(a * b + k + 2));
    },
  ],
  "19|Types of angles": [
    (rng) => {
      const a = rng.int(181, 359);
      return mk(`What type of angle is ${a}°?`, "Reflex", ["Obtuse", "Straight", "Acute"], [`Between 180° and 360° is reflex.`], () => "Right");
    },
    facts([
      { q: "An angle of exactly 180° is called:", a: "a straight angle", w: ["a right angle", "a reflex angle", "an acute angle"] },
      { q: "An angle of exactly 90° is called:", a: "a right angle", w: ["an obtuse angle", "a straight angle", "a reflex angle"] },
      { q: "Which angle is obtuse?", a: "135°", w: ["45°", "90°", "200°"] },
      { q: "Which angle is acute?", a: "72°", w: ["90°", "120°", "275°"] },
    ]),
  ],
  "19|Angles on a line, at a point and in shapes": [
    (rng) => {
      const n = rng.pick([5, 6, 8, 9, 10]);
      return mk(`What is the sum of the interior angles of a ${n}-sided polygon?`, `${(n - 2) * 180}°`, [`${n * 180}°`, `${(n - 1) * 180}°`, "360°"], [`Sum = (n − 2) × 180°.`, `(${n} − 2) × 180° = ${(n - 2) * 180}°.`], (k) => `${(n - 2) * 180 + 10 * (k + 1)}°`);
    },
    (rng) => {
      const a = rng.int(60, 130);
      const b = rng.int(60, 130);
      const d = rng.int(60, 120);
      const x = 360 - a - b - d;
      return mk(`A quadrilateral has angles ${a}°, ${b}°, ${d}° and x. Find x.`, `${x}°`, uniq(`${x}°`, [`${180 - (a + b + d) % 180}°`, `${a + b + d}°`, `${x + 10}°`], (i) => `${x + 3 + i}°`), [`Angles in a quadrilateral add up to 360°.`, `360° − ${a + b + d}° = ${x}°.`], (k) => `${x + 15 + k}°`);
    },
  ],
  "19|Compass directions and bearings": [
    (rng) => {
      const b = rng.int(190, 350);
      const back = b - 180;
      return mk(`The bearing of Q from P is ${b}°. What is the bearing of P from Q?`, `${String(back).padStart(3, "0")}°`, [`${360 - b}°`.padStart(4, "0"), `${b + 180 - 360 + 10}°`.padStart(4, "0"), `${b}°`].map((v, i, a) => (a.indexOf(v) !== i || v === `${String(back).padStart(3, "0")}°` ? `${String(back + 20 + i).padStart(3, "0")}°` : v)), [`Back bearing = bearing ± 180°.`, `${b}° − 180° = ${String(back).padStart(3, "0")}°.`], (k) => `${String(back + 30 + k).padStart(3, "0")}°`);
    },
    facts([
      { q: "Which direction is halfway between North and East?", a: "North-East", w: ["South-East", "North-West", "South-West"] },
      { q: "What is the bearing of South-West?", a: "225°", w: ["135°", "315°", "045°"] },
      { q: "Turning clockwise from North to West is a turn of:", a: "270°", w: ["90°", "180°", "360°"] },
    ]),
  ],
};

const ch20to23: ExtraMakers = {
  "20|Polygons up to the octagon": [
    facts([
      { q: "A polygon with 5 sides is a:", a: "Pentagon", w: ["Hexagon", "Heptagon", "Octagon"] },
      { q: "A polygon with 7 sides is a:", a: "Heptagon", w: ["Hexagon", "Octagon", "Pentagon"] },
      { q: "How many sides does an octagon have?", a: "8", w: ["6", "7", "10"] },
      { q: "A hexagon has how many sides?", a: "6", w: ["5", "7", "8"] },
    ]),
    (rng) => {
      const n = rng.pick([5, 6, 8]);
      return mk(`Find each interior angle of a regular ${["", "", "", "", "", "pentagon", "hexagon", "", "octagon"][n]}.`, `${((n - 2) * 180) / n}°`, [`${360 / n}°`, `${(n - 2) * 180}°`, "90°"], [`Sum = (${n} − 2) × 180° = ${(n - 2) * 180}°.`, `Each = ${(n - 2) * 180}° ÷ ${n} = ${((n - 2) * 180) / n}°.`], (k) => `${((n - 2) * 180) / n + 10 * (k + 1)}°`);
    },
  ],
  "20|Lines of symmetry": [
    facts([
      { q: "How many lines of symmetry does a regular pentagon have?", a: "5", w: ["4", "2", "10"] },
      { q: "How many lines of symmetry does a regular octagon have?", a: "8", w: ["4", "6", "2"] },
      { q: "How many lines of symmetry does an isosceles triangle have?", a: "1", w: ["2", "3", "0"] },
    ]),
    facts([
      { q: "Which shape has no line of symmetry?", a: "A scalene triangle", w: ["A square", "A circle", "A rectangle"] },
      { q: "How many lines of symmetry does a parallelogram (not a rectangle) have?", a: "0", w: ["2", "1", "4"] },
      { q: "A regular polygon with n sides has how many lines of symmetry?", a: "n", w: ["n − 2", "2n", "1"] },
    ]),
  ],
  "21|Time and duration": [
    (rng) => {
      const h = rng.int(13, 23);
      const m = rng.pick([0, 15, 30, 45]);
      return mk(`Write ${h}:${String(m).padStart(2, "0")} (24-hour clock) in 12-hour time.`, `${h - 12}:${String(m).padStart(2, "0")} p.m.`, [`${h - 12}:${String(m).padStart(2, "0")} a.m.`, `${h}:${String(m).padStart(2, "0")} p.m.`, `${h - 10}:${String(m).padStart(2, "0")} p.m.`], [`Subtract 12 from hours after noon.`, `${h} − 12 = ${h - 12}, so ${h - 12}:${String(m).padStart(2, "0")} p.m.`], (k) => `${h - 12 + k + 1}:00 p.m.`);
    },
    (rng) => {
      const s = rng.int(6, 10);
      const sm = rng.pick([10, 20, 40, 50]);
      const e = rng.int(13, 17);
      const em = rng.pick([5, 25, 35, 55]);
      const mins = e * 60 + em - (s * 60 + sm);
      const f = (x: number) => `${Math.floor(x / 60)} h ${x % 60} min`;
      return mk(`A shop opens at ${s}:${sm} a.m. and closes at ${e - 12}:${String(em).padStart(2, "0")} p.m. How long is it open?`, f(mins), uniq(f(mins), [f(mins + 60), f(mins - 10), `${e - s} h ${Math.abs(em - sm)} min`], (i) => f(mins + 5 * (i + 1))), [`From ${s}:${sm} to ${e}:${String(em).padStart(2, "0")} (24-hour).`, `= ${f(mins)}.`], (k) => f(mins + 120 + k));
    },
  ],
  "21|Speed, distance and time": [
    (rng) => {
      const s = rng.int(4, 12) * 10;
      const mins = rng.pick([30, 15, 45, 90]);
      return mk(`A car travels at ${s} km/h for ${mins} minutes. How far does it go?`, `${(s * mins) / 60} km`, uniq(`${(s * mins) / 60} km`, [`${c(s * mins)} km`, `${s} km`, `${(s * mins) / 100} km`], (i) => `${(s * mins) / 60 + 5 * (i + 1)} km`), [`${mins} min = ${mins / 60} h.`, `${s} × ${mins / 60} = ${(s * mins) / 60} km.`], (k) => `${(s * mins) / 60 + 25 + k} km`);
    },
    (rng) => {
      const s = rng.pick([36, 54, 72]);
      return mk(`Change ${s} km/h to metres per second.`, `${(s * 1000) / 3600} m/s`, [`${c(s * 1000)} m/s`, `${s / 2} m/s`, `${(s * 3600) / 1000} m/s`].map((v, i, a) => (a.indexOf(v) !== i || v === `${(s * 1000) / 3600} m/s` ? `${(s * 1000) / 3600 + 2 + i} m/s` : v)), [`1 km/h = 1,000 m in 3,600 s.`, `${s} × 1,000 ÷ 3,600 = ${(s * 1000) / 3600} m/s.`], (k) => `${(s * 1000) / 3600 + 6 + k} m/s`);
    },
  ],
  "21|Average speed": [
    (rng) => {
      const d1 = rng.int(4, 12) * 10;
      const d2 = rng.int(4, 12) * 10;
      const t1 = rng.int(1, 3);
      const t2 = rng.int(1, 3);
      const avg = (d1 + d2) / (t1 + t2);
      return mk(`A cyclist goes ${d1} km in ${t1} h, then ${d2} km in ${t2} h. What is the average speed for the whole trip?`, `${dec(avg, 1)} km/h`, uniq(`${dec(avg, 1)} km/h`, [`${dec((d1 / t1 + d2 / t2) / 2, 1)} km/h`, `${d1 + d2} km/h`, `${dec(avg + 5, 1)} km/h`], (i) => `${dec(avg + 2 + i, 1)} km/h`), [`Total distance ${d1 + d2} km, total time ${t1 + t2} h.`, `${d1 + d2} ÷ ${t1 + t2} = ${dec(avg, 1)} km/h.`], (k) => `${dec(avg + 10 + k, 1)} km/h`);
    },
    facts([
      { q: "Average speed is found by:", a: "total distance ÷ total time", w: ["total time ÷ total distance", "adding the speeds", "speed × time"] },
      { q: "A bus goes 120 km in 3 hours. What is its average speed?", a: "40 km/h", w: ["360 km/h", "123 km/h", "30 km/h"] },
      { q: "A runner covers 400 m in 80 s. What is the average speed?", a: "5 m/s", w: ["320 m/s", "50 m/s", "0.2 m/s"] },
    ]),
  ],
  "22|Volume of cubes and cuboids": [
    (rng) => {
      const s = rng.int(2, 9);
      return mk(`A cube has a volume of ${s ** 3} cm³. How long is each edge?`, `${s} cm`, uniq(`${s} cm`, [`${3 * s} cm`, `${s * s} cm`, `${s + 1} cm`], (i) => `${s + 2 + i} cm`), [`Edge × edge × edge = ${s ** 3}.`, `${s} × ${s} × ${s} = ${s ** 3}, so ${s} cm.`], (k) => `${s + 6 + k} cm`);
    },
    (rng) => {
      const l = rng.int(10, 40);
      const w = rng.int(10, 30);
      const h = rng.int(5, 20);
      return mk(`A box is ${l} cm by ${w} cm by ${h} cm. How many litres does it hold?`, `${dec((l * w * h) / 1000, 3)} litres`, [`${c(l * w * h)} litres`, `${dec((l * w * h) / 100, 2)} litres`, `${dec((l * w * h) / 10000, 4)} litres`], [`V = ${c(l * w * h)} cm³.`, `÷ 1,000 = ${dec((l * w * h) / 1000, 3)} litres.`], (k) => `${dec((l * w * h) / 1000 + k + 1, 3)} litres`);
    },
  ],
  "22|Volume of cylinders and cones": [
    (rng) => {
      const r = rng.pick([7, 14]);
      const h = rng.int(3, 12) * 3;
      const v = (22 * r * r * h) / 7 / 3;
      return mk(`Find the volume of a cone with radius ${r} cm and height ${h} cm. (Take π = 22/7)`, `${c(v)} cm³`, [`${c(v * 3)} cm³`, `${c(v * 2)} cm³`, `${c((22 * r * h) / 7)} cm³`], [`V = ⅓πr²h.`, `⅓ × 22/7 × ${r}² × ${h} = ${c(v)} cm³.`], (k) => `${c(v + 10 * (k + 1))} cm³`);
    },
    (rng) => {
      const r = rng.pick([7, 14]);
      const h = rng.int(5, 20);
      const v = (22 * r * r * h) / 7;
      return mk(`A cylindrical tank has radius ${r} cm and height ${h} cm. How many litres does it hold? (Take π = 22/7)`, `${dec(v / 1000, 3)} litres`, [`${c(v)} litres`, `${dec(v / 100, 2)} litres`, `${dec(v / 3000, 3)} litres`], [`V = πr²h = ${c(v)} cm³.`, `÷ 1,000 = ${dec(v / 1000, 3)} litres.`], (k) => `${dec(v / 1000 + k + 1, 3)} litres`);
    },
  ],
  "22|Volume of prisms": [
    (rng) => {
      const A = rng.int(6, 30);
      const L = rng.int(5, 20);
      return mk(`A prism has an end face of area ${A} cm² and is ${L} cm long. Find its volume.`, `${A * L} cm³`, [`${A + L} cm³`, `${(A * L) / 2} cm³`, `${A * L * 2} cm³`], [`Volume of a prism = area of end × length.`, `${A} × ${L} = ${A * L} cm³.`], (k) => `${A * L + k + 1} cm³`);
    },
    (rng) => {
      const b = rng.int(2, 6) * 2;
      const h = rng.int(3, 9);
      const V = (b * h) / 2 * rng.int(4, 12);
      const L = V / ((b * h) / 2);
      return mk(`A triangular prism has volume ${V} cm³. Its end triangle has base ${b} cm and height ${h} cm. How long is the prism?`, `${L} cm`, uniq(`${L} cm`, [`${V / (b * h)} cm`, `${V / b} cm`, `${L + 1} cm`], (i) => `${L + 2 + i} cm`), [`End area = ½ × ${b} × ${h} = ${(b * h) / 2} cm².`, `Length = ${V} ÷ ${(b * h) / 2} = ${L} cm.`], (k) => `${L + 6 + k} cm`);
    },
  ],
  "22|Litres and centilitres": [
    (rng) => {
      const L = rng.int(2, 9) + rng.pick([0.25, 0.5, 0.75]);
      return mk(`Change ${L} litres to centilitres.`, `${L * 100} cl`, [`${L * 10} cl`, `${c(L * 1000)} cl`, `${L} cl`], [`1 litre = 100 cl.`, `${L} × 100 = ${L * 100} cl.`], (k) => `${L * 100 + k + 1} cl`);
    },
  ],
  "23|Pictograms and bar charts": [
    (rng) => {
      const per = rng.pick([4, 10, 20]);
      const n = rng.int(3, 8);
      return mk(`In a pictogram, each ⚽ stands for ${per} pupils. Half a ⚽ is drawn too. A row shows ${n} whole ⚽ and a half. How many pupils is that?`, S(per * n + per / 2), [S(per * n), S(per * (n + 1)), S(n + 1)], [`${n} × ${per} = ${per * n}; half of ${per} = ${per / 2}.`, `Total = ${per * n + per / 2}.`], (k) => S(per * n + per / 2 + k + 1));
    },
  ],
  "23|Pie charts": [
    (rng) => {
      const total = rng.pick([120, 180, 360, 720]);
      const n = rng.pick([1, 2, 3, 4, 5]) * (total / 12);
      return mk(`In a survey of ${total} people, ${n} chose Jollof rice. What angle would that sector be?`, `${(n / total) * 360}°`, uniq(`${(n / total) * 360}°`, [`${n}°`, `${(n / total) * 360 + 90}°`, `${(n / total) * 180}°`], (i) => `${(n / total) * 360 + 10 + i}°`), [`Angle = ${n}/${total} × 360°.`, `= ${(n / total) * 360}°.`], (k) => `${(n / total) * 360 + 20 + k}°`);
    },
    (rng) => {
      const total = rng.pick([24, 36, 48, 60]);
      const a = rng.pick([60, 90, 120]);
      const b = rng.pick([30, 45, 60]);
      const rest = 360 - a - b;
      return mk(`A pie chart has sectors of ${a}° and ${b}°. The rest is "Others". If ${total} pupils were asked, how many chose "Others"?`, S((rest / 360) * total), uniq(S((rest / 360) * total), [S(rest), S(((a + b) / 360) * total), S((rest / 360) * total + 1)], (i) => S((rest / 360) * total + 2 + i)), [`Others = 360° − ${a}° − ${b}° = ${rest}°.`, `${rest}/360 × ${total} = ${(rest / 360) * total}.`], (k) => S((rest / 360) * total + 6 + k));
    },
  ],
  "23|Mode, median, mean and range": [
    (rng) => {
      const v = Array.from({ length: 7 }, () => rng.int(10, 60));
      const range = Math.max(...v) - Math.min(...v);
      return mk(`Find the range of: ${v.join(", ")}`, S(range), uniq(S(range), [S(Math.max(...v)), S(Math.max(...v) + Math.min(...v)), S(range + 1)], (i) => S(range + 2 + i)), [`Range = largest − smallest.`, `${Math.max(...v)} − ${Math.min(...v)} = ${range}.`], (k) => S(range + 6 + k));
    },
    (rng) => {
      const n = rng.int(4, 6);
      const mean = rng.int(10, 30);
      const v = Array.from({ length: n - 1 }, () => mean + rng.int(-6, 6));
      const missing = mean * n - v.reduce((a, b) => a + b, 0);
      return mk(`The mean of ${n} numbers is ${mean}. ${n - 1} of them are ${v.join(", ")}. Find the last number.`, S(missing), uniq(S(missing), [S(mean), S(mean * n), S(missing + 1)], (i) => S(missing + 2 + i)), [`Total = ${mean} × ${n} = ${mean * n}.`, `Last = ${mean * n} − ${v.reduce((a, b) => a + b, 0)} = ${missing}.`], (k) => S(missing + 6 + k));
    },
  ],
  "23|Probability": [
    (rng) => {
      const n = rng.int(10, 30);
      const evens = Math.floor(n / 2);
      return mk(`A card is picked at random from cards numbered 1 to ${n}. What is the probability it is even?`, frac(evens, n), uniq(frac(evens, n), [frac(n - evens, n), "1/2", `${evens}/${n + 1}`], (i) => `${evens + 1 + i}/${n}`), [`Even numbers from 1 to ${n}: ${evens}.`, `P = ${evens}/${n}${frac(evens, n) !== `${evens}/${n}` ? ` = ${frac(evens, n)}` : ""}.`], (k) => `${k + 1}/${n + 5}`);
    },
    (rng) => {
      const p = rng.int(1, 9);
      return mk(`The probability that it rains tomorrow is 0.${p}. What is the probability that it does NOT rain?`, `0.${10 - p}`, uniq(`0.${10 - p}`, [`0.${p}`, "1", `0.${p}${p}`], (i) => `0.0${i + 1}`), [`P(not) = 1 − P(rain).`, `1 − 0.${p} = 0.${10 - p}.`], (k) => `0.0${k + 5}`);
    },
  ],
};

export const P6_EXTRA: ExtraMakers = { ...ch1to5, ...ch6to10, ...ch11to15, ...ch16to19, ...ch20to23 };
