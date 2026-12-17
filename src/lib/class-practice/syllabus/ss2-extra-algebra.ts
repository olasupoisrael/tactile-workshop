// src/lib/class-practice/syllabus/ss2-extra-algebra.ts
// More kinds of question for SSS 2 Chapters 1–6 (logarithms of numbers less
// than one, approximation, sequences and series, quadratic equations,
// simultaneous equations, gradients), so every section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, fixed, frac, gcd, lin, num, options, quad, sig, signed, stdForm, sup, tableNumber, term } from "./helpers";
import { addLogs, antilogDigits, antilogValue, barText, charText, logOf, placeDecimal, subLogs, trimZeros } from "./logs";
import { answerText, antilogNote, H, shifted, written } from "./ss2-logs";
import type { MadeQuestion } from "./types";

const four = (answer: string, others: readonly string[]): [string, string, string, string] =>
  [answer, ...others.filter((o) => o !== answer).slice(0, 3)] as [string, string, string, string];
const ORD = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
const sub = (n: number) => String(n).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");

// ---------- Chapter 1: Logarithms of numbers less than one ----------

function small(rng: Rng, nMin = -3) {
  const a = tableNumber(rng);
  const n = rng.int(nMin, -1);
  return { a, n, x: a * 10 ** n, text: written(a, n), log: logOf(a, n) };
}

const ch1: ExtraMakers = {
  "1|Expressing numbers less than 1 in standard form": [
    (rng) => {
      const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
      const [p, q] = [rng.int(2, 5), rng.int(2, 5)];
      const prod = a * b;
      const big = prod >= 10;
      const mant = big ? num(prod / 10) : String(prod);
      const pow = -(p + q) + (big ? 1 : 0);
      return {
        prompt: `Evaluate (${a} × 10${sup(-p)}) × (${b} × 10${sup(-q)}), giving your answer in standard form.`,
        options: options(stdForm(mant, pow), [stdForm(String(prod), -(p + q)), stdForm(mant, pow - 1), stdForm(mant, p + q)], (k) => stdForm(mant, pow - 1 - k)),
        steps: [`Multiply the numbers: ${a} × ${b} = ${prod}. Add the powers: −${p} + (−${q}) = −${p + q}.`, big ? `${prod} × 10${sup(-(p + q))} = ${mant} × 10${sup(pow)} (move the point one place left, so the power goes up by 1).` : `Answer: ${prod} × 10${sup(pow)}.`],
      };
    },
  ],
  "1|Antilogarithms": [
    (rng) => {
      const c = rng.int(-5, -1);
      const m = rng.int(1000, 9999);
      return {
        prompt: `How many zeros come straight after the decimal point in the antilog of ${barText({ c, m })}?`,
        options: options(String(-c - 1), [String(-c), String(-c + 1), String(Math.max(0, -c - 2) === -c - 1 ? -c + 2 : Math.max(0, -c - 2))], (k) => String(-c + 1 + k)),
        steps: [`A bar characteristic of ${-c} means the number lies between 10${sup(c)} and 10${sup(c + 1)}.`, `So there ${-c - 1 === 1 ? "is" : "are"} ${-c - 1} zero${-c - 1 === 1 ? "" : "s"} straight after the point.`],
        tip: "Bar n → n − 1 zeros straight after the point.",
      };
    },
    (rng) => {
      const a = tableNumber(rng);
      const c = rng.int(-3, -1);
      const l = logOf(a, c);
      const neg = -(c * 10000 + l.m) / 10000; // positive size of the ordinary negative log
      const d = antilogDigits(l.m);
      const ans = trimZeros(placeDecimal(d, c));
      return {
        prompt: `Find the antilog of −${neg.toFixed(4)}. First write it in bar form. (Antilog table: .${String(l.m).padStart(4, "0")} → ${d.toFixed(3)})`,
        options: options(ans, [trimZeros(placeDecimal(d, c + 1)), trimZeros(placeDecimal(d, c - 1)), trimZeros(placeDecimal(antilogDigits(10000 - l.m), c))], (k) => trimZeros(placeDecimal(d, c - 1 - k))),
        steps: [`−${neg.toFixed(4)} = ${signed(c)} + 0.${String(l.m).padStart(4, "0")}: add 1 to the mantissa side and take 1 from the whole number.`, `So it is ${barText(l)}.`, `Antilog: digits ${d.toFixed(3)}, ${charText(c)} gives ${-c - 1} zero${c === -2 ? "" : "s"} after the point: ${ans}.`],
        tip: "A bar log has a negative whole part but a positive mantissa.",
      };
    },
  ],
  "1|Multiplication and division of numbers less than 1": [
    (rng) => {
      for (let t = 0; ; t++) {
        const x = small(rng, -2);
        const y = small(rng, -1);
        const z = small(rng, -2);
        const res = subLogs(addLogs(x.log, y.log), z.log);
        const exact = (x.x * y.x) / z.x;
        const table = antilogValue(res);
        if (answerText(table) !== answerText(exact) && t < 20) continue;
        const top = addLogs(x.log, y.log);
        return {
          prompt: `Use tables to evaluate (${x.text} × ${y.text}) ÷ ${z.text}, to 3 significant figures.`,
          options: options(answerText(table), [shifted(table, 1), shifted(table, -1), shifted(table, 2)], (k) => shifted(table, -1 - k)),
          steps: [`Add the logs of the top: ${barText(x.log)} + ${barText(y.log)} = ${barText(top)}.`, `Subtract the log of the bottom: ${barText(top)} − ${barText(z.log)} = ${barText(res)}.`, `Antilog ≈ ${answerText(table)}.`],
          board: {
            kind: "table",
            headers: H,
            rows: [
              { c: [x.text, barText(x.log), ""] },
              { c: [y.text, barText(y.log), "add (×)"] },
              { c: ["", barText(top), ""], line: true },
              { c: [z.text, barText(z.log), "subtract (÷)"] },
              { c: [placeDecimal(antilogDigits(res.m), res.c), barText(res), antilogNote(res)], answer: true },
            ],
          },
        };
      }
    },
    (rng) => {
      for (let t = 0; ; t++) {
        const x = small(rng, -2);
        const one = { c: 0, m: 0 };
        const res = subLogs(one, x.log);
        const table = antilogValue(res);
        if (answerText(table) !== answerText(1 / x.x) && t < 20) continue;
        return {
          prompt: `Use tables to evaluate 1 ÷ ${x.text}, to 3 significant figures.`,
          options: options(answerText(table), [shifted(table, 1), shifted(table, -1), answerText(x.x)], (k) => shifted(table, -1 - k)),
          steps: ["log 1 = 0.0000.", `0.0000 − ${barText(x.log)} = ${barText(res)} (borrow 1 from the whole number).`, `Antilog ≈ ${answerText(table)}.`],
          board: {
            kind: "table",
            headers: H,
            rows: [
              { c: ["1", "0.0000", ""] },
              { c: [x.text, barText(x.log), "subtract (÷)"] },
              { c: [placeDecimal(antilogDigits(res.m), res.c), barText(res), antilogNote(res)], answer: true },
            ],
          },
        };
      }
    },
  ],
};

// ---------- Chapter 2: Approximation ----------

const ch2: ExtraMakers = {
  "2|Rounding off": [
    (rng) => {
      const n = rng.int(10, 99) * 1000 + rng.int(0, 999);
      const lo = Math.floor(n / 1000) * 1000;
      const ans = n - lo >= 500 ? lo + 1000 : lo;
      return {
        prompt: `The attendance at a football match was ${commas(n)}. Round it to the nearest thousand.`,
        options: options(commas(ans), [commas(ans === lo ? lo + 1000 : lo), commas(Math.round(n / 100) * 100), commas(Math.round(n / 10000) * 10000)], (k) => commas(ans + 1000 * k)),
        steps: [`Look at the hundreds digit of ${commas(n)}: it is ${Math.floor((n % 1000) / 100)}.`, `${Math.floor((n % 1000) / 100) >= 5 ? "5 or more: round up" : "Less than 5: round down"}, giving ${commas(ans)}.`],
      };
    },
    (rng) => {
      const r = rng.pick([10, 100, 1000]);
      const v = rng.int(3, 90) * r;
      return {
        prompt: `A number is ${commas(v)}, correct to the nearest ${r}. What is the smallest the number could be?`,
        options: options(commas(v - r / 2), [commas(v - r), commas(v), commas(v + r / 2)], (k) => commas(v - r / 2 + k)),
        steps: [`Anything from ${commas(v - r / 2)} up to (but not including) ${commas(v + r / 2)} rounds to ${commas(v)}.`, `Smallest: ${commas(v - r / 2)}.`],
      };
    },
  ],
  "2|Rounding to decimal places": [
    (rng) => {
      const x = rng.int(1, 9) + rng.int(0, 99) / 100 + 0.995;
      const v = Math.round(x * 1000) / 1000;
      const ans = fixed(v, 2);
      return {
        prompt: `Round ${num(v, 3)} to 2 decimal places.`,
        options: options(ans, [fixed(Math.floor(v * 100) / 100, 2), num(v, 3), fixed(v, 1)], (k) => fixed(v + k / 100, 2)),
        steps: [`The third decimal digit is ${String(fixed(v, 3)).slice(-1)}, so round up.`, `Rounding up may carry into the next digit: ${num(v, 3)} → ${ans}.`],
        tip: "Keep the zeros a decimal-place answer needs: 4.70, not 4.7.",
      };
    },
    (rng) => {
      const a = rng.int(11, 99) / 10;
      const b = rng.int(11, 99) / 10;
      const p = a * b;
      return {
        prompt: `Evaluate ${a} × ${b}, correct to 1 decimal place.`,
        options: options(fixed(p, 1), [fixed(p, 2), fixed(p + 0.1, 1), fixed(a + b, 1)], (k) => fixed(p + k / 10 + 0.1, 1)),
        steps: [`${a} × ${b} = ${num(p, 4)}.`, `To 1 decimal place: ${fixed(p, 1)}.`],
      };
    },
  ],
  "2|Significant figures": [
    (rng) => {
      const c = rng.pick([
        { n: "0.00305", s: 3 },
        { n: "40 060", s: 4 },
        { n: "2.500", s: 4 },
        { n: "0.0700", s: 3 },
        { n: "1 008", s: 4 },
        { n: "0.000 92", s: 2 },
      ]);
      return {
        prompt: `How many significant figures has ${c.n}?`,
        options: options(String(c.s), [String(c.s + 1), String(c.s - 1), String(c.n.replace(/\D/g, "").length)], (k) => String(c.s + k + 1)),
        steps: ["Zeros at the front of a decimal are not significant. Zeros between other digits are. Zeros at the end after the point are."],
      };
    },
    (rng) => {
      const x = rng.int(1001, 9999) * 10 ** rng.int(1, 3);
      const sf = rng.int(1, 3);
      return {
        prompt: `Write ${commas(x)} correct to ${sf} significant figure${sf === 1 ? "" : "s"}.`,
        options: options(commas(Number(sig(x, sf))), [String(Number(sig(x, sf)) / 10 ** (String(x).length - sf)), commas(Number(sig(x, sf + 1))), commas(Number(sig(x, sf)) + 10 ** (String(x).length - sf))], (k) => commas(Number(sig(x, sf)) + k * 10 ** (String(x).length - sf + 1))),
        steps: [`Keep the first ${sf} figure${sf === 1 ? "" : "s"} and round; fill the rest with zeros so the size does not change.`, `${commas(x)} → ${commas(Number(sig(x, sf)))}.`],
        tip: "Never drop the place-holding zeros of a whole number.",
      };
    },
  ],
  "2|Approximation and estimation": [
    (rng) => {
      const a = rng.int(41, 89) / 10;
      const b = rng.int(18, 32);
      const est = Math.round(a) * Math.round(b / 10) * 10;
      return {
        prompt: `By rounding each number to 1 significant figure, estimate ${a} × ${b}.`,
        options: options(`${est}`, [num(a * b, 2), `${Math.round(a) * b}`, `${est * 10}`], (k) => `${est + 10 * k}`),
        steps: [`${a} ≈ ${Math.round(a)} and ${b} ≈ ${Math.round(b / 10) * 10}.`, `Estimate ≈ ${Math.round(a)} × ${Math.round(b / 10) * 10} = ${est}.`],
      };
    },
    (rng) => {
      const sq = rng.pick([16, 25, 36, 49, 64, 81, 100]);
      const x = sq + rng.pick([-2, -1, 1, 2]) + rng.int(1, 9) / 10;
      return {
        prompt: `Estimate √${x} to the nearest whole number.`,
        options: options(String(Math.round(Math.sqrt(x))), [String(Math.round(x / 2)), String(Math.round(Math.sqrt(x)) + 1), String(Math.round(Math.sqrt(x)) - 1)], (k) => String(Math.round(Math.sqrt(x)) + k + 1)),
        steps: [`${x} is close to ${sq}, and √${sq} = ${Math.sqrt(sq)}.`, `So √${x} ≈ ${Math.round(Math.sqrt(x))}.`],
      };
    },
  ],
  "2|Percentage and relative error": [
    (rng) => {
      const t = rng.int(40, 200);
      const err = rng.pick([1, 2, 4, 5]);
      const m = t + err;
      return {
        prompt: `A trader's scale shows ${m} kg for a bag that really weighs ${t} kg. Find the relative error, as a fraction in its lowest terms.`,
        options: options(frac(err, t), [frac(err, m), frac(m, t), frac(t, m)], (k) => frac(err + k, t)),
        steps: [`Error = ${m} − ${t} = ${err} kg.`, `Relative error = error ÷ true value = ${err}/${t} = ${frac(err, t)}.`],
      };
    },
  ],
  "2|Degree of accuracy": [
    (rng) => {
      const v = rng.int(12, 95);
      return {
        prompt: `A length is ${v} cm, correct to the nearest cm. Between which limits does the true length lie?`,
        options: four(`${v - 0.5} cm ≤ L < ${v + 0.5} cm`, [`${v - 1} cm ≤ L < ${v + 1} cm`, `${v} cm ≤ L < ${v + 1} cm`, `${v - 0.05} cm ≤ L < ${v + 0.05} cm`]),
        steps: ["Correct to the nearest cm means the error is at most half a cm.", `${v - 0.5} cm ≤ L < ${v + 0.5} cm.`],
      };
    },
    (rng) => {
      const l = rng.int(5, 15);
      const w = rng.int(3, 9);
      const max = (l + 0.5) * (w + 0.5);
      return {
        prompt: `A rectangle is ${l} cm by ${w} cm, each correct to the nearest cm. Find the greatest possible area.`,
        options: options(`${num(max, 2)} cm²`, [`${l * w} cm²`, `${num((l - 0.5) * (w - 0.5), 2)} cm²`, `${(l + 1) * (w + 1)} cm²`], (k) => `${num(max + k, 2)} cm²`),
        steps: [`Greatest length ${l + 0.5} cm, greatest width ${w + 0.5} cm.`, `Greatest area = ${l + 0.5} × ${w + 0.5} = ${num(max, 2)} cm².`],
      };
    },
  ],
  "2|Application of approximation to real-life situations": [
    (rng) => {
      const pupils = rng.int(23, 97);
      const per = rng.pick([4, 6, 8]);
      const bench = Math.ceil(pupils / per);
      return {
        prompt: `${pupils} pupils must sit for an exam, ${per} to a bench. What is the least number of benches needed?`,
        options: options(String(bench), [String(Math.floor(pupils / per)), String(bench + 1), num(pupils / per, 1)], (k) => String(bench + k + 1)),
        steps: [`${pupils} ÷ ${per} = ${num(pupils / per, 2)}.`, `Part of a bench is still a bench needed, so round UP: ${bench}.`],
      };
    },
  ],
};

// ---------- Chapter 3: Sequences and series ----------

const ch3: ExtraMakers = {
  "3|Sequences": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(-5, 5);
      const seq = [1, 2, 3, 4].map((n) => a * n + b);
      return {
        prompt: `Find the nth term of the sequence ${seq.join(", ")}, …`,
        options: options(`${lin(a, b, "n")}`, [`${lin(b === 0 ? a + 1 : b, a, "n")}`, `${lin(1, a, "n")}`, `${lin(a, b + a, "n")}`], (k) => lin(a + k, b, "n")),
        steps: [`The terms go up by ${a} each time, so the rule starts ${a}n.`, `n = 1 gives ${a} but the first term is ${seq[0]}, so add ${signed(b)}: Tₙ = ${lin(a, b, "n")}.`],
      };
    },
    (rng) => {
      const k = rng.int(1, 4);
      const seq = [1, 2, 3, 4, 5].map((n) => n * n + k);
      return {
        prompt: `Find the next term of ${seq.slice(0, 4).join(", ")}, …`,
        options: options(String(seq[4]), [String(seq[3] + (seq[3] - seq[2])), String(seq[3] * 2), String(seq[4] + 1)], (j) => String(seq[4] + j + 1)),
        steps: [`The differences are ${[1, 2, 3].map((i) => seq[i] - seq[i - 1]).join(", ")}: they go up by 2.`, `Next difference ${seq[4] - seq[3]}, so the next term is ${seq[4]}. (Tₙ = n² + ${k}.)`],
      };
    },
  ],
  "3|Series": [
    (rng) => {
      const n = rng.int(10, 40);
      const s = (n * (n + 1)) / 2;
      return {
        prompt: `Find 1 + 2 + 3 + … + ${n}.`,
        options: options(String(s), [String(n * n), String(s + n), String((n * (n - 1)) / 2)], (k) => String(s + k)),
        steps: ["Pair the first and last terms: each pair adds to n + 1.", `Sum = n(n + 1)/2 = ${n} × ${n + 1} ÷ 2 = ${s}.`],
      };
    },
    (rng) => {
      const n = rng.int(4, 7);
      const a = rng.int(1, 3);
      const terms = Array.from({ length: n }, (_, i) => (i + 1) * a + 1);
      const sum = terms.reduce((x, y) => x + y, 0);
      return {
        prompt: `Evaluate Σ (${a === 1 ? "" : a}r + 1) for r = 1 to ${n}.`,
        options: options(String(sum), [String(sum - n), String(terms[n - 1]), String(sum + a)], (k) => String(sum + k)),
        steps: [`Write out the terms: ${terms.join(" + ")}.`, `Sum = ${sum}.`],
      };
    },
  ],
  "3|Arithmetic progression (AP)": [
    (rng) => {
      const a = rng.int(2, 15);
      const d = rng.int(2, 7);
      return {
        prompt: `x − ${d}, x + ${a}, ${2 * a + d + 4} are consecutive terms of an A.P. Find x.`,
        // 2(x + a) = (x − d) + (2a + d + 4) always gives x = 4.
        options: options("4", [String(a), String(d), String(a + d)], (k) => String(4 + k)),
        steps: ["In an A.P. the middle of three consecutive terms is the average of the other two.", `2(x + ${a}) = (x − ${d}) + ${2 * a + d + 4}, so 2x + ${2 * a} = x + ${2 * a + 4}.`, "x = 4."],
      };
    },
    (rng) => {
      const items = [
        { s: [3, 7, 11, 15], ap: true },
        { s: [2, 4, 8, 16], ap: false },
        { s: [20, 14, 8, 2], ap: true },
        { s: [1, 4, 9, 16], ap: false },
        { s: [5, 5.5, 6, 6.5], ap: true },
      ];
      const ap = rng.shuffle(items.filter((i) => i.ap))[0];
      const others = rng.shuffle(items.filter((i) => !i.ap));
      return {
        prompt: "Which of these is an arithmetic progression?",
        options: four(ap.s.join(", "), [...others.map((o) => o.s.join(", ")), "1, 3, 7, 13"]),
        steps: ["An A.P. adds the same number (the common difference) each time.", `${ap.s.join(", ")}: the difference is always ${ap.s[1] - ap.s[0]}.`],
      };
    },
  ],
  "3|The nth term of an arithmetic progression": [
    (rng) => {
      const a = rng.int(-5, 10);
      const d = rng.int(2, 6);
      const [p, q] = [rng.int(3, 6), rng.int(8, 14)];
      return {
        prompt: `The ${ORD(p)} term of an A.P. is ${a + (p - 1) * d} and the ${ORD(q)} term is ${a + (q - 1) * d}. Find the first term.`,
        options: options(signed(a), [String(d), signed(a + d), signed(a - d)], (k) => signed(a + 2 * k)),
        steps: [`Subtract: ${q - p}d = ${(q - p) * d}, so d = ${d}.`, `a + ${p - 1}d = ${a + (p - 1) * d}, so a = ${a + (p - 1) * d} − ${(p - 1) * d} = ${signed(a)}.`],
      };
    },
  ],
  "3|Sum of terms of an AP": [
    (rng) => {
      const n = rng.int(8, 30);
      const a = rng.int(1, 20);
      const l = a + (n - 1) * rng.int(1, 5);
      const s = (n * (a + l)) / 2;
      return {
        prompt: `An A.P. has ${n} terms. The first term is ${a} and the last term is ${l}. Find the sum.`,
        options: options(num(s), [num(n * (a + l)), num((n * l) / 2), num(s + l)], (k) => num(s + n * k)),
        steps: ["Sₙ = n(a + l)/2.", `= ${n} × (${a} + ${l}) ÷ 2 = ${num(s)}.`],
      };
    },
    (rng) => {
      const start = rng.int(1, 3) * 1000;
      const inc = rng.int(1, 5) * 100;
      const n = 12;
      const s = (n / 2) * (2 * start + (n - 1) * inc);
      return {
        prompt: `Ada saves ₦${commas(start)} in January and ₦${inc} more each month than the month before. How much does she save in the year?`,
        options: options(`₦${commas(s)}`, [`₦${commas(start * 12)}`, `₦${commas(start + 11 * inc)}`, `₦${commas(s + 12 * inc)}`], (k) => `₦${commas(s + 600 * k)}`),
        steps: [`An A.P. with a = ${start}, d = ${inc}, n = 12.`, `S₁₂ = 12/2 × (2 × ${start} + 11 × ${inc}) = ₦${commas(s)}.`],
      };
    },
  ],
  "3|Geometric progression (GP)": [
    (rng) => {
      const P = rng.pick([100000, 200000, 500000]);
      const r = rng.pick([10, 20]);
      const n = rng.int(2, 4);
      const v = P * (1 + r / 100) ** n;
      return {
        prompt: `A town has ${commas(P)} people and grows by ${r}% each year. What will the population be after ${n} years?`,
        options: options(commas(Math.round(v)), [commas(P * (1 + (r * n) / 100)), commas(Math.round(P * (1 + r / 100) ** (n - 1))), commas(Math.round(v * 1.1))], (k) => commas(Math.round(v) + 1000 * k)),
        steps: [`Each year multiplies by ${1 + r / 100}: a G.P. with r = ${1 + r / 100}.`, `${commas(P)} × ${1 + r / 100}${sup(n)} = ${commas(Math.round(v))}.`],
      };
    },
  ],
  "3|The nth term of a GP": [
    (rng) => {
      const a = rng.int(1, 5);
      const r = rng.int(2, 3);
      const n = rng.int(4, 7);
      const t = a * r ** (n - 1);
      return {
        prompt: `Which term of the G.P. ${a}, ${a * r}, ${a * r * r}, … is ${commas(t)}?`,
        options: options(`The ${ORD(n)}`, [`The ${ORD(n - 1)}`, `The ${ORD(n + 1)}`, `The ${ORD(n + 2)}`], (k) => `The ${ORD(n + k + 2)}`),
        steps: [`${a} × ${r}ⁿ⁻¹ = ${t}, so ${r}ⁿ⁻¹ = ${t / a} = ${r}${sup(n - 1)}.`, `n − 1 = ${n - 1}, so n = ${n}.`],
      };
    },
    (rng) => {
      const r = rng.int(2, 3);
      const a = rng.pick([1, 2, 4, 5].filter((v) => v !== r && v !== r * r));
      return {
        prompt: `The 2nd term of a G.P. is ${a * r} and the 4th term is ${a * r ** 3}. Find the common ratio (r > 0) and the first term.`,
        options: four(`r = ${r}, a = ${a}`, [`r = ${r * r}, a = ${a}`, `r = ${r}, a = ${a * r}`, `r = ${a}, a = ${r}`]),
        steps: [`ar³ ÷ ar = r² = ${a * r ** 3} ÷ ${a * r} = ${r * r}, so r = ${r}.`, `a = ${a * r} ÷ ${r} = ${a}.`],
      };
    },
  ],
  "3|Sum of a GP": [
    (rng) => {
      const n = rng.int(5, 10);
      const s = 2 ** n - 1;
      return {
        prompt: `A man saves ₦1 on day 1, ₦2 on day 2, ₦4 on day 3, doubling each day. How much has he saved after ${n} days?`,
        options: options(`₦${commas(s)}`, [`₦${commas(2 ** (n - 1))}`, `₦${commas(2 ** n)}`, `₦${commas(2 * n)}`], (k) => `₦${commas(s + k * 2)}`),
        steps: ["A G.P. with a = 1, r = 2.", `Sₙ = a(rⁿ − 1)/(r − 1) = 2${sup(n)} − 1 = ₦${commas(s)}.`],
      };
    },
    (rng) => {
      const a = rng.pick([64, 81, 128, 243]);
      const r = a % 3 === 0 ? 3 : 2;
      const n = 4;
      const terms = [0, 1, 2, 3].map((i) => a / r ** i);
      const s = terms.reduce((x, y) => x + y, 0);
      return {
        prompt: `Find the sum of the first ${n} terms of the G.P. ${terms.slice(0, 3).join(", ")}, …`,
        options: options(num(s), [num(terms[3]), num(a * n), num(s - terms[3])], (k) => num(s + k)),
        steps: [`r = 1/${r}. The terms are ${terms.join(", ")}.`, `Sum = ${num(s)}.`],
      };
    },
  ],
  "3|The sum of a GP to infinity": [
    (rng) => {
      const S = rng.int(2, 12) * 6;
      const r = rng.pick([1 / 2, 1 / 3, 2 / 3]);
      const a = S * (1 - r);
      const rt = r === 0.5 ? "1/2" : r < 0.4 ? "1/3" : "2/3";
      return {
        prompt: `The sum to infinity of a G.P. is ${S} and the common ratio is ${rt}. Find the first term.`,
        options: options(num(a), [num(S * r), num(S / (1 - r)), num(S - 1)], (k) => num(a + k)),
        steps: ["S∞ = a/(1 − r), so a = S∞(1 − r).", `a = ${S} × (1 − ${rt}) = ${num(a)}.`],
      };
    },
    (rng) => {
      const d = rng.int(1, 8);
      return {
        prompt: `Write the recurring decimal 0.${d}${d}${d}… as a fraction, using the sum to infinity of a G.P.`,
        options: options(frac(d, 9), [frac(d, 10), frac(d, 99), frac(d + 1, 9)], (k) => frac(d, 9 + k)),
        steps: [`0.${d}${d}${d}… = ${d}/10 + ${d}/100 + …: a = ${d}/10, r = 1/10.`, `S∞ = (${d}/10) ÷ (9/10) = ${frac(d, 9)}.`],
      };
    },
  ],
};

// ---------- Chapter 4: Quadratic equations ----------

const ch4: ExtraMakers = {
  "4|Factorisation of perfect squares": [
    (rng) => {
      const p = rng.int(3, 9);
      return {
        prompt: "Which of these is a perfect square?",
        options: four(quad(1, 2 * p, p * p), [quad(1, p, p * p), quad(1, 2 * p, 2 * p), quad(1, -2 * p, -p * p)]),
        steps: ["(x + p)² = x² + 2px + p²: the middle term is twice p, and the last term is p².", `x²${term(2 * p, "x")}${term(p * p)} = (x + ${p})².`],
      };
    },
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.pick([1, 2, 3, 4, 5, 6, 7].filter((v) => gcd(a, v) === 1));
      return {
        prompt: `Factorise ${quad(a * a, -2 * a * b, b * b)}.`,
        options: options(`(${lin(a, -b)})²`, [`(${lin(a, b)})²`, `(${lin(a * a, -b)})²`, `(${lin(a, -b)})(${lin(a, b)})`], (k) => `(${lin(a, -b - k)})²`),
        steps: [`${a * a}x² = (${a}x)² and ${b * b} = ${b}². The middle term −${2 * a * b}x = −2 × ${a}x × ${b}.`, `So it is (${lin(a, -b)})².`],
      };
    },
  ],
  "4|Making quadratic expressions into perfect squares": [
    (rng) => {
      const p = rng.int(2, 9);
      return {
        prompt: `Find k if x² + kx + ${p * p} is a perfect square (k > 0).`,
        options: options(String(2 * p), [String(p), String(p * p), String(4 * p)], (j) => String(2 * p + j)),
        steps: [`${p * p} = ${p}², so it is (x + ${p})² = x² + ${2 * p}x + ${p * p}.`, `k = ${2 * p}.`],
      };
    },
    (rng) => {
      const b = rng.int(1, 9) * 2 + 1;
      return {
        prompt: `What must be added to x² − ${b}x to make it a perfect square?`,
        options: options(frac(b * b, 4), [frac(b, 2), frac(b * b, 2), String(b * b)], (k) => frac(b * b + 4 * k, 4)),
        steps: [`Half of the x-coefficient is ${b}/2. Square it: ${b * b}/4.`, `x² − ${b}x + ${b * b}/4 = (x − ${b}/2)².`],
      };
    },
  ],
  "4|Solving quadratic equations by completing the square": [
    (rng) => {
      const p = rng.int(1, 6);
      const q = rng.pick([4, 9, 16, 25]);
      const r = Math.sqrt(q);
      return {
        prompt: `Solve (x − ${p})² = ${q}.`,
        options: four(`x = ${p + r} or x = ${p - r}`, [`x = ${p + q} or x = ${p - q}`, `x = ${-p + r} or x = ${-p - r}`, `x = ${p + r} only`]),
        steps: [`Take square roots: x − ${p} = ±${r}.`, `x = ${p} + ${r} = ${p + r} or x = ${p} − ${r} = ${p - r}.`],
      };
    },
    (rng) => {
      const r1 = rng.int(1, 6);
      const r2 = -rng.pick([1, 2, 3, 4, 5, 6].filter((v) => v !== r1));
      const b = -(r1 + r2);
      const c = r1 * r2;
      if (b % 2 !== 0) {
        return {
          prompt: `To solve x²${term(b, "x")}${term(c)} = 0 by completing the square, what number is added to both sides after moving ${signed(c)}?`,
          options: options(frac(b * b, 4), [frac(b, 2), String(b * b), frac(b * b, 2)], (k) => frac(b * b + 4 * k, 4)),
          steps: [`x²${term(b, "x")} = ${signed(-c)}.`, `Add (half of ${signed(b)})² = ${frac(b * b, 4)} to both sides.`],
        };
      }
      return {
        prompt: `To solve x²${term(b, "x")}${term(c)} = 0 by completing the square, what number is added to both sides after moving ${signed(c)}?`,
        options: options(String((b / 2) ** 2), [String(b / 2), String(b * b), String(-c)], (k) => String((b / 2) ** 2 + k)),
        steps: [`x²${term(b, "x")} = ${signed(-c)}.`, `Add (half of ${signed(b)})² = ${(b / 2) ** 2} to both sides.`],
      };
    },
  ],
  "4|Quadratic equations with irrational roots": [
    (rng) => {
      const p = rng.int(1, 5);
      const q = rng.pick([2, 3, 5, 6, 7]);
      return {
        prompt: `Solve x²${term(-2 * p, "x")}${term(p * p - q)} = 0, leaving your answer in surd form.`,
        options: four(`x = ${p} ± √${q}`, [`x = −${p} ± √${q}`, `x = ${p} ± ${q}`, `x = ${2 * p} ± √${q}`]),
        steps: [`Complete the square: (x − ${p})² = ${q}.`, `x − ${p} = ±√${q}, so x = ${p} ± √${q}.`],
      };
    },
    (rng) => {
      const c = rng.pick([
        { a: 1, b: 3, c: 1 },
        { a: 1, b: 5, c: 3 },
        { a: 2, b: 5, c: 1 },
        { a: 1, b: -4, c: 1 },
        { a: 3, b: 1, c: -1 },
      ]);
      const disc = c.b * c.b - 4 * c.a * c.c;
      return {
        prompt: `Find the discriminant b² − 4ac of ${quad(c.a, c.b, c.c)} = 0, and say what kind of roots it has.`,
        options: four(`${disc}: two real roots that are not whole numbers`, [`${disc}: no real roots`, `${-disc}: two equal roots`, `${c.b * c.b + 4 * c.a * c.c}: two real roots`]),
        steps: [`b² − 4ac = (${signed(c.b)})² − 4 × ${c.a} × (${signed(c.c)}) = ${disc}.`, `${disc} is positive but not a perfect square, so the roots are real and irrational.`],
      };
    },
  ],
  "4|The quadratic formula": [
    (rng) => {
      const c = rng.pick([
        { a: 1, b: 2, c: -2, r: "x = −1 ± √3", w: ["x = 1 ± √3", "x = −1 ± 3", "x = −2 ± √3"] },
        { a: 1, b: -4, c: 2, r: "x = 2 ± √2", w: ["x = −2 ± √2", "x = 2 ± 2", "x = 4 ± √8"] },
        { a: 1, b: 6, c: 4, r: "x = −3 ± √5", w: ["x = 3 ± √5", "x = −3 ± 5", "x = −6 ± √20"] },
        { a: 1, b: -2, c: -6, r: "x = 1 ± √7", w: ["x = −1 ± √7", "x = 1 ± 7", "x = 2 ± √28"] },
      ]);
      return {
        prompt: `Use the formula to solve ${quad(c.a, c.b, c.c)} = 0, in surd form.`,
        options: four(c.r, c.w),
        steps: ["x = (−b ± √(b² − 4ac)) ÷ 2a.", `b² − 4ac = ${c.b * c.b - 4 * c.a * c.c}. Simplify the surd and divide by 2: ${c.r}.`],
      };
    },
    (rng) => {
      const k = rng.int(2, 8);
      return {
        prompt: `For what value of c does x² + ${2 * k}x + c = 0 have equal roots?`,
        options: options(String(k * k), [String(2 * k), String(4 * k * k), String(k)], (j) => String(k * k + j)),
        steps: ["Equal roots: b² − 4ac = 0.", `${2 * k}² − 4c = 0, so 4c = ${4 * k * k} and c = ${k * k}.`],
      };
    },
  ],
  "4|Deriving quadratic equations from the sum and product of roots": [
    (rng) => {
      const s = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const p = rng.pick([-12, -10, -8, -6, -4, -3, -2, 2, 3, 4, 6, 8, 10, 12, 15].filter((v) => v !== s && v !== -s));
      return {
        prompt: `The roots of a quadratic equation have sum ${signed(s)} and product ${signed(p)}. Find the equation.`,
        options: four(`${quad(1, -s, p)} = 0`, [`${quad(1, s, p)} = 0`, `${quad(1, -p, s)} = 0`, `${quad(1, s, -p)} = 0`]),
        steps: ["x² − (sum)x + (product) = 0.", `x² − (${signed(s)})x + (${signed(p)}) = ${quad(1, -s, p)} = 0.`],
      };
    },
  ],
  "4|Word problems leading to quadratic equations": [
    (rng) => {
      const x = rng.int(3, 12);
      const k = rng.int(2, 5);
      const age = x * (x + k);
      return {
        prompt: `The product of Tola's age now and her age in ${k} years' time is ${age}. How old is Tola now?`,
        options: options(String(x), [String(x + k), String(age / k), String(x - 1)], (j) => String(x + j + 1)),
        steps: [`x(x + ${k}) = ${age}, so x²${term(k, "x")} − ${age} = 0.`, `(x − ${x})(x + ${x + k}) = 0. Age is positive: x = ${x}.`],
      };
    },
  ],
};

// ---------- Chapter 5: Simultaneous equations ----------

const ch5: ExtraMakers = {
  "5|Simultaneous linear equations": [
    (rng) => {
      const [pa, pb] = [rng.int(50, 200), rng.int(50, 200)];
      const [m1, n1, m2, n2] = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 4), rng.int(1, 4)];
      if (m1 * n2 === m2 * n1) return ch5Simple(rng);
      return {
        prompt: `${m1} pens and ${n1} pencils cost ₦${m1 * pa + n1 * pb}. ${m2} pens and ${n2} pencils cost ₦${m2 * pa + n2 * pb}. Find the cost of one pen.`,
        options: options(`₦${pa}`, [`₦${pb}`, `₦${pa + pb}`, `₦${Math.abs(pa - pb) || pa + 10}`], (k) => `₦${pa + 5 * k}`),
        steps: [`Let a pen cost p and a pencil q: ${m1}p + ${n1}q = ${m1 * pa + n1 * pb} and ${m2}p + ${n2}q = ${m2 * pa + n2 * pb}.`, `Eliminate q and solve: p = ₦${pa} (and q = ₦${pb}).`],
      };
    },
    (rng) => ch5Simple(rng),
  ],
  "5|Simultaneous linear and quadratic equations": [
    (rng) => {
      const a = rng.int(1, 6);
      const b = rng.pick([1, 2, 3, 4, 5, 6, 7].filter((v) => v !== a));
      const s = a + b;
      return {
        prompt: `Solve simultaneously: x + y = ${s} and xy = ${a * b}.`,
        options: four(`x = ${a}, y = ${b} or x = ${b}, y = ${a}`, [`x = ${a}, y = ${b} only`, `x = ${s}, y = ${a * b}`, `x = −${a}, y = −${b}`]),
        steps: [`y = ${s} − x, so x(${s} − x) = ${a * b}: x² − ${s}x + ${a * b} = 0.`, `(x − ${a})(x − ${b}) = 0, so x = ${a} or ${b}, and y is the other.`],
      };
    },
    (rng) => {
      const [x1, x2] = [rng.int(1, 4), -rng.int(1, 4)];
      const m = rng.int(1, 3);
      // y = x² and y = m x + c meet at x1, x2: x² − m x − c = 0 → sum = m, product = −c
      const sum = x1 + x2;
      const prod = x1 * x2;
      return {
        prompt: `The curve y = x² and the line y = ${lin(sum, -prod)} meet at two points. Find their x-coordinates.`,
        options: four(`x = ${x1} or x = ${x2}`, [`x = ${-x1} or x = ${-x2}`, `x = ${x1} only`, `x = ${sum} or x = ${prod}`]),
        steps: [`x² = ${lin(sum, -prod)}, so ${quad(1, -sum, prod)} = 0.`, `Factorise: x = ${x1} or x = ${x2}.`],
        tip: m > 0 ? "Put the two expressions for y equal to each other." : undefined,
      };
    },
  ],
  "5|Graphical solution of simultaneous linear and quadratic equations": [
    bank5([
      { q: "The graphs of a curve and a straight line are drawn on the same axes. What do the points where they cross give?", a: "The solutions of the two equations together", bad: ["The gradient of the curve", "The turning point of the curve", "The y-intercept of the line"] },
      { q: "A straight line touches a quadratic curve at exactly one point. What does that tell you about the equation formed?", a: "It has two equal roots", bad: ["It has no real roots", "It has two different roots", "It has three roots"] },
      { q: "A straight line does not meet a quadratic curve at all. What does that tell you about the equation formed?", a: "It has no real roots", bad: ["It has two equal roots", "It has two different roots", "The line is the x-axis"] },
    ]),
    (rng) => {
      const p = -rng.int(1, 3);
      const q = rng.pick([1, 2, 3, 4].filter((v) => v !== -p));
      return {
        prompt: `The graph of y = ${quad(1, -(p + q), p * q)} cuts the x-axis at A and B. What are the x-coordinates of A and B?`,
        options: four(`${p} and ${q}`, [`${-p} and ${-q}`, `${p * q} and ${p + q}`, `0 and ${p * q}`]),
        steps: ["On the x-axis, y = 0.", `${quad(1, -(p + q), p * q)} = (x${term(-p)})(x${term(-q)}) = 0, so x = ${p} or ${q}.`],
      };
    },
  ],
  "5|Word problems involving simultaneous linear and quadratic equations": [
    (rng) => {
      const [a, b] = [rng.int(5, 12), rng.int(1, 4)];
      return {
        prompt: `The difference of two positive numbers is ${a - b} and the sum of their squares is ${a * a + b * b}. Find the larger number.`,
        options: options(String(a), [String(b), String(a + b), String(a - b)], (k) => String(a + k)),
        steps: [`x − y = ${a - b} and x² + y² = ${a * a + b * b}.`, `Put x = y + ${a - b}: (y + ${a - b})² + y² = ${a * a + b * b}, giving y = ${b} and x = ${a}.`],
      };
    },
  ],
};

function ch5Simple(rng: Rng): MadeQuestion {
  const x = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const y = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== x && v !== -x && v !== x + 1));
  const a = rng.int(2, 5);
  return {
    prompt: `Solve: y = ${lin(a, 0)}${term(y - a * x)} and x + y = ${x + y}.`,
    options: four(`x = ${x}, y = ${y}`, [`x = ${y}, y = ${x}`, `x = ${x + 1}, y = ${y - 1}`, `x = ${-x}, y = ${-y}`]),
    steps: [`Substitute: x + ${lin(a, y - a * x)} = ${x + y}.`, `${a + 1}x = ${(a + 1) * x}, so x = ${x} and y = ${y}.`],
  };
}

function bank5(items: readonly { q: string; a: string; bad: readonly string[] }[]) {
  return (rng: Rng): MadeQuestion => {
    const it = rng.pick(items);
    return { prompt: it.q, options: four(it.a, it.bad), steps: [`${it.a}.`] };
  };
}

// ---------- Chapter 6: Gradients ----------

const ch6: ExtraMakers = {
  "6|Straight line graph": [
    (rng) => {
      const m = rng.int(-3, 4) || 2;
      const c = rng.int(-5, 5);
      const x = rng.int(-3, 4);
      return {
        prompt: `In a table of values for y = ${lin(m, c)}, what is y when x = ${signed(x)}?`,
        options: options(signed(m * x + c), [signed(m * x - c), signed(m + x + c), signed(m * (x + 1) + c)], (k) => signed(m * x + c + k)),
        steps: [`y = ${m} × (${signed(x)})${term(c)} = ${signed(m * x + c)}.`],
      };
    },
    (rng) => {
      const m = rng.int(1, 4);
      const c = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter((v) => v !== m));
      return {
        prompt: `Where does the line y = ${lin(m, c)} cut the y-axis?`,
        options: four(`(0, ${signed(c)})`, [`(${signed(c)}, 0)`, `(0, ${m})`, `(${frac(-c, m)}, 0)`]),
        steps: ["On the y-axis, x = 0.", `y = ${signed(c)}, so the point is (0, ${signed(c)}).`],
      };
    },
  ],
  "6|Gradient of a straight line": [
    (rng) => {
      const m = rng.int(-4, 4) || 3;
      const [x1, y1] = [rng.int(-4, 4), rng.int(-4, 4)];
      const x2 = x1 + rng.int(1, 4);
      const y2 = y1 + m * (x2 - x1);
      return {
        prompt: `The line through (${signed(x1)}, ${signed(y1)}) and (${signed(x2)}, k) has gradient ${signed(m)}. Find k.`,
        options: options(signed(y2), [signed(y1 + m), signed(y2 + m), signed(-y2)], (j) => signed(y2 + j + 1)),
        steps: [`(k − (${signed(y1)})) ÷ (${signed(x2)} − (${signed(x1)})) = ${signed(m)}.`, `k − (${signed(y1)}) = ${m * (x2 - x1)}, so k = ${signed(y2)}.`],
      };
    },
  ],
  "6|Equation of a straight line": [
    (rng) => {
      const m = rng.pick([-3, -2, -1, 2, 3]);
      const c = rng.int(-5, 5);
      const c2 = rng.pick([1, 2, 3, 4].map((d) => c + d).filter((v) => v !== m && v !== 0));
      return {
        prompt: `Find the equation of the line through (0, ${signed(c2)}) parallel to y = ${lin(m, c)}.`,
        options: four(`y = ${lin(m, c2)}`, [`y = ${lin(-m, c2)}`, `y = ${lin(m, c)}`, `y = ${lin(c2, m)}`]),
        steps: [`Parallel lines have the same gradient: ${signed(m)}.`, `It cuts the y-axis at ${signed(c2)}: y = ${lin(m, c2)}.`],
      };
    },
  ],
  "6|Gradient of a curve at a given point": [
    (rng) => {
      const a = rng.int(1, 3);
      const x = rng.int(-3, 3);
      const g = 2 * a * x;
      return {
        prompt: `A tangent to y = ${a === 1 ? "" : a}x² is drawn at the point where x = ${signed(x)}. It passes through that point and the point one unit to its right on the tangent is ${signed(g)} higher. What is the gradient of the curve there?`,
        options: options(signed(g), [signed(a * x * x), signed(-g === g ? 1 : -g), signed(a * x)], (k) => signed(g + k + 1)),
        steps: ["The gradient of a curve at a point is the gradient of the tangent there.", `Rise ${signed(g)} over a run of 1 gives ${signed(g)}.`],
      };
    },
  ],
};

export const SS2_EXTRA_ALGEBRA: ExtraMakers = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6 };
export { four, sub };
