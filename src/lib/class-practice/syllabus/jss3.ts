// src/lib/class-practice/syllabus/jss3.ts
// JSS 3 Mathematics, in the chapter and section order of Learn Africa's New
// Concept Mathematics JSS 3 teacher's guide (19 chapters, split 7 / 6 / 6).
import { commas, frac, gcd, lead, lin, nonZero, num, signed, term } from "./helpers";
import { facts, JSS1_AREA, JSS1_BASES, JSS1_BINARY_OPS, JSS1_EQUATIONS, JSS1_WHOLE, mk, pick } from "./jss1";
import { J2C10, J2C11 } from "./jss2-part1";
import { SS1_QUADS_LOCI } from "./ss1-logic-geometry";
import { SS1_NUMBER_BASES, SS1_QUADRATICS, SS1_VARIATION } from "./ss1-number";
import { SS1_PLANE_MENSURATION, SS1_STATISTICS_1, SS1_STATISTICS_2, SS1_TRIG_RATIOS } from "./ss1-trig-mensuration";
import { SS2_QUADRATICS } from "./ss2-algebra";
import { SS2_DISCRETE_STATS } from "./ss2-statistics";
import { SS3_EQUATIONS, SS3_FINANCE, SS3_SURDS } from "./ss3-part1";
import { SS3_CONSTRUCTIONS, SS3_GRAPHS, SS3_STATISTICS } from "./ss3-part3";
import type { Syllabus, SyllabusChapter } from "./types";
import { lines } from "./board-algebra";

const naira = (v: number) => `₦${commas(num(v, 2))}`;
const R = Math.PI / 180;

// ---------- Chapter 1 ----------
const C1: SyllabusChapter = {
  n: 1,
  title: "Binary number system",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Conversion of binary numbers to base 10", makers: pick(JSS1_BASES, 2) },
    { title: "Conversion of base 10 and other bases to binary", makers: pick(JSS1_BASES, 1, 3) },
    { title: "Binary numbers and computers", makers: pick(SS1_NUMBER_BASES, 6) },
  ],
};

// ---------- Chapter 2 ----------
const C2: SyllabusChapter = {
  n: 2,
  title: "Word problems",
  term: 1,
  world: "market",
  sections: [
    {
      title: "Sum and difference of numbers",
      makers: [
        (rng) => {
          const [a, b] = [rng.int(10, 60), rng.int(2, 30)];
          const [x, y] = [a + b, a];
          return mk(
            `The sum of two numbers is ${x + y} and their difference is ${x - y}. Find the larger number.`,
            String(x),
            [String(y), String(x + y), String(Math.round((x + y) / 2))],
            [
              `Larger + smaller = ${x + y} and larger − smaller = ${x - y}.`,
              `Add: 2 × larger = ${2 * x}, so the larger number is ${x}.`,
            ],
            (k) => String(x + k),
            "Sum + difference = twice the larger number.",
          );
        },
      ],
    },
    {
      title: "Product of numbers",
      makers: [
        (rng) => {
          const n = rng.int(3, 15);
          return mk(
            `The product of two consecutive whole numbers is ${n * (n + 1)}. Find the smaller number.`,
            String(n),
            [String(n + 1), String(Math.round((n * (n + 1)) / 2)), String(n - 1)],
            [
              `Try numbers near √${n * (n + 1)} ≈ ${num(Math.sqrt(n * (n + 1)), 1)}.`,
              `${n} × ${n + 1} = ${n * (n + 1)}, so the smaller is ${n}.`,
            ],
            (k) => String(n + k + 1),
          );
        },
      ],
    },
    {
      title: "Combined operations",
      makers: [
        (rng) => {
          const x = rng.int(3, 20);
          const [a, b] = [rng.int(2, 6), rng.int(2, 20)];
          const c = rng.int(2, 4);
          const v = (a * x - b) * c;
          return mk(
            `I multiply a number by ${a}, subtract ${b} and then multiply the result by ${c}. The answer is ${v}. Find the number.`,
            String(x),
            [String(Math.round(v / c / a)), String(v / c + b), String(x + 2)],
            [`Work backwards: ${v} ÷ ${c} = ${v / c}; + ${b} = ${v / c + b}; ÷ ${a} = ${x}.`],
            (k) => String(x + k + 2),
            "Undo the steps in reverse order with the inverse operations.",
          );
        },
      ],
    },
    {
      title: "Word problems involving fractions",
      makers: [
        (rng) => {
          const d = rng.pick([3, 4, 5, 6, 8]);
          let p = rng.int(1, d - 1);
          while (gcd(p, d) !== 1) p = rng.int(1, d - 1);
          const left = rng.int(2, 20) * 2;
          const tot = (left * d) / (d - p);
          if (!Number.isInteger(tot))
            return mk(
              "Bola spent 1/3 of her money and had ₦400 left. How much did she have at first?",
              "₦600",
              ["₦1,200", "₦533.33", "₦800"],
              ["2/3 of her money = ₦400.", "1/3 = ₦200, so all of it = ₦600."],
              (k) => `₦${600 + 50 * k}`,
            );
          return mk(
            `Bola spent ${p}/${d} of her money and had ₦${commas(left * 50)} left. How much did she have at first?`,
            naira(tot * 50),
            [naira((left * 50 * d) / p), naira(left * 50 + (left * 50 * p) / d), naira(left * 50 * 2)],
            [
              `What is left is ${d - p}/${d} of her money = ₦${commas(left * 50)}.`,
              `1/${d} = ${naira((left * 50) / (d - p))}; all ${d}/${d} = ${naira(tot * 50)}.`,
            ],
            (k) => naira(tot * 50 + 100 * k),
            "Find what fraction is LEFT, then work back to the whole.",
          );
        },
      ],
    },
    { title: "Numbers in words and figures", makers: pick(JSS1_WHOLE, 4) },
    { title: "Word problems leading to equations", makers: pick(JSS1_EQUATIONS, 0, 3) },
  ],
};

// ---------- Chapter 3 ----------
const C3: SyllabusChapter = {
  n: 3,
  title: "Proportion",
  term: 1,
  world: "workshop",
  sections: [
    {
      title: "Direct proportion",
      makers: [
        (rng) => {
          const rate = rng.int(2, 9) * 50;
          const [a, b] = [rng.int(2, 8), rng.int(9, 20)];
          return mk(
            `The cost of fuel is directly proportional to the litres bought. ${a} litres cost ${naira(a * rate)}. Find the cost of ${b} litres.`,
            naira(b * rate),
            [naira((a * rate * a) / b), naira(a * b * rate), naira(b * rate + a)],
            [
              `1 litre costs ${naira(a * rate)} ÷ ${a} = ${naira(rate)}.`,
              `${b} litres cost ${b} × ${naira(rate)} = ${naira(b * rate)}.`,
            ],
            (k) => naira(b * rate + 50 * k),
            "Direct: more of one → more of the other, in the same ratio.",
          );
        },
      ],
    },
    {
      title: "Inverse proportion",
      makers: [
        (rng) => {
          const work = rng.pick([24, 36, 48, 60, 72, 120]);
          const divs = [2, 3, 4, 5, 6, 8, 10, 12].filter((d) => work % d === 0);
          const [m1, m2] = rng.shuffle(divs).slice(0, 2);
          return mk(
            `${m1} men can build a wall in ${work / m1} days. How long would ${m2} men take at the same rate?`,
            `${work / m2} days`,
            [`${num(((work / m1) * m2) / m1, 1)} days`, `${work / m1 + m1 - m2} days`, `${work} days`],
            [
              `Total work = ${m1} × ${work / m1} = ${work} man-days.`,
              `${m2} men take ${work} ÷ ${m2} = ${work / m2} days.`,
            ],
            (k) => `${work / m2 + k} days`,
            "Inverse: more workers → fewer days. The product stays the same.",
          );
        },
      ],
    },
    {
      title: "Reciprocals",
      makers: [
        (rng) => {
          const n = rng.pick([2, 4, 5, 8, 16, 20, 25, 40, 50]);
          return mk(
            `Find the reciprocal of ${n} as a decimal.`,
            num(1 / n, 4),
            [num(n / 10, 2), num(1 / (n * 10), 5), String(n)],
            [`Reciprocal = 1 ÷ ${n}.`, `= ${num(1 / n, 4)}.`],
            (k) => num(1 / n + k / 100, 4),
          );
        },
        (rng) => {
          const p = rng.int(1, 9);
          let q = rng.int(2, 9);
          while (gcd(p, q) !== 1 || p === q) q = rng.int(2, 9);
          return mk(
            `What is the reciprocal of ${frac(p, q)}?`,
            frac(q, p),
            [frac(p, q), frac(-p, q), frac(p * p, q * q)],
            [`Turn the fraction upside down: ${frac(q, p)}.`, `Check: ${frac(p, q)} × ${frac(q, p)} = 1.`],
            (k) => frac(q + k, p),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 4 ----------
const C4: SyllabusChapter = {
  n: 4,
  title: "Compound interest",
  term: 1,
  world: "market",
  sections: [
    { title: "Simple interest (revision)", makers: pick(SS3_FINANCE, 0) },
    { title: "Compound interest", makers: pick(SS3_FINANCE, 1) },
    {
      title: "Instalmental repayment of loans",
      makers: [
        (rng) => {
          const P = rng.int(5, 50) * 10000;
          const r = rng.pick([5, 8, 10, 12, 15]);
          const t = rng.int(1, 3);
          const n = 12 * t;
          const A = P * (1 + (r * t) / 100);
          return mk(
            `A loan of ${naira(P)} is charged ${r}% simple interest per year. It is repaid in ${n} equal monthly instalments over ${t} year${t > 1 ? "s" : ""}. Find each instalment.`,
            naira(A / n),
            [naira(P / n), naira((P * r) / 100 / n), naira(A / t)],
            [
              `Interest = ${P} × ${r} × ${t} ÷ 100 = ${naira(A - P)}.`,
              `Total to repay = ${naira(A)}.`,
              `Each instalment = ${naira(A)} ÷ ${n} = ${naira(A / n)}.`,
            ],
            (k) => naira(A / n + 100 * k),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 5 ----------
const C5: SyllabusChapter = {
  n: 5,
  title: "Rational and non-rational numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    {
      title: "Rational numbers",
      makers: [
        (rng) => {
          const d = rng.pick([3, 9, 11]);
          const p = rng.int(1, d - 1);
          const rec =
            d === 3 ? String(Math.floor((p / 3) * 10) % 10) : d === 9 ? String(p) : String(p * 9).padStart(2, "0");
          return mk(
            `Write the recurring decimal 0.${rec}${rec}${rec}… as a fraction in its lowest terms.`,
            frac(p, d),
            [frac(Number(rec), 10), frac(Number(rec), 100), frac(p + 1, d)],
            [
              `Let x = 0.${rec}${rec}…; multiply by ${rec.length === 1 ? 10 : 100} and subtract to remove the recurring part.`,
              `x = ${rec}/${rec.length === 1 ? 9 : 99} = ${frac(p, d)}.`,
            ],
            (k) => frac(p + k + 1, d + 1),
            "Every recurring decimal is rational: it can be written as a fraction.",
          );
        },
        facts([
          {
            q: "A rational number is one that can be written as:",
            a: "a/b, where a and b are integers and b ≠ 0",
            w: ["a square root", "any decimal", "a number with no end"],
          },
          {
            q: "Which of these is a rational number?",
            a: "0.75",
            w: ["√3", "π", "√7"],
            why: "0.75 = 3/4, a fraction of integers.",
          },
        ]),
      ],
    },
    { title: "Non-rational (irrational) numbers", makers: pick(SS3_SURDS, 0) },
    {
      title: "Square roots of numbers",
      makers: [
        (rng) => {
          const r = rng.int(11, 99);
          const sq = r * r;
          return mk(
            `Find √${num(sq / 100, 2)}.`,
            num(r / 10, 1),
            [num(r / 100, 2), num(r, 0), num(sq / 200, 2)],
            [`${num(sq / 100, 2)} = ${sq}/100.`, `√${sq} = ${r} and √100 = 10, so the answer is ${num(r / 10, 1)}.`],
            (k) => num(r / 10 + k / 10, 1),
            "Change the decimal to a fraction with a square denominator (100, 10,000, …).",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 6 ----------
const C6: SyllabusChapter = {
  n: 6,
  title: "Basic operations involving binary numbers",
  term: 1,
  world: "solar-lab",
  sections: [
    { title: "Addition and subtraction of binary numbers", makers: pick(JSS1_BINARY_OPS, 0, 1) },
    { title: "Multiplication and division of binary numbers", makers: pick(JSS1_BINARY_OPS, 2, 3) },
  ],
};

// ---------- Chapter 7 ----------
const C7: SyllabusChapter = {
  n: 7,
  title: "Factorisation of simple algebraic expressions",
  term: 1,
  world: "workshop",
  sections: [
    { title: "Expansion of algebraic expressions", makers: pick(J2C10, 1, 2) },
    { title: "HCF of algebraic terms and common factors", makers: pick(J2C10, 3) },
    {
      title: "Using factors to simplify calculations",
      makers: [
        (rng) => {
          const a = rng.int(12, 99);
          const b = rng.int(11, 60);
          const c = 100 - b;
          return mk(
            `Use factors to evaluate ${a} × ${b} + ${a} × ${c}.`,
            commas(a * 100),
            [commas(a * b), commas(a * c), commas(a * 100 + 100)],
            [`Take out the common factor ${a}: ${a}(${b} + ${c}).`, `= ${a} × 100 = ${commas(a * 100)}.`],
            (k) => commas(a * 100 + k * 10),
            "Look for a common factor that makes a round number in the bracket.",
          );
        },
      ],
    },
    {
      title: "Factorisation by grouping",
      makers: [
        (rng) => {
          const [a, b] = [nonZero(rng, -7, 7), nonZero(rng, -7, 7)];
          const v = rng.pick(["y", "b", "q"]);
          const grouped = `x(${v}${term(a)})${b < 0 ? " − " : " + "}${Math.abs(b) === 1 ? "" : Math.abs(b)}(${v}${term(a)})`;
          return mk(
            `Factorise x${v}${term(a, "x")}${term(b, v)}${term(a * b)}.`,
            `(x${term(b)})(${v}${term(a)})`,
            [`(x${term(a)})(${v}${term(b)})`, `(x${term(-b)})(${v}${term(a)})`, `(x${term(b)})(${v}${term(-a)})`],
            [`Group in pairs: ${grouped}.`, `Take out (${v}${term(a)}): (x${term(b)})(${v}${term(a)}).`],
            (k) => `(x${term(b + k)})(${v}${term(a)})`,
            "Group the terms in pairs that share a factor, then take out the common bracket.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 8 ----------
const C8: SyllabusChapter = {
  n: 8,
  title: "Factorisation of quadratic expressions",
  term: 2,
  world: "workshop",
  sections: [
    { title: "Expansion of binomial products", makers: pick(SS1_QUADRATICS, 0) },
    {
      title: "Coefficients in quadratic expressions",
      makers: [
        (rng) => {
          const [a, b, c] = [rng.int(2, 9), nonZero(rng, -12, 12), nonZero(rng, -20, 20)];
          const which = rng.pick(["x²", "x", "constant"] as const);
          const v = which === "x²" ? a : which === "x" ? b : c;
          return mk(
            `In ${a}x²${term(b, "x")}${term(c)}, what is the ${which === "constant" ? "constant term" : `coefficient of ${which}`}?`,
            signed(v),
            [signed(which === "x²" ? b : a), signed(which === "constant" ? b : c), signed(-v)],
            [
              "A quadratic expression is ax² + bx + c: a is the coefficient of x², b of x, and c is the constant term.",
              `Here it is ${signed(v)}.`,
            ],
            (k) => signed(v + k + 1),
          );
        },
      ],
    },
    { title: "Factorising quadratic expressions", makers: pick(SS1_QUADRATICS, 1) },
    { title: "Perfect squares", makers: pick(SS2_QUADRATICS, 0) },
    { title: "Difference of two squares", makers: pick(SS1_QUADRATICS, 3) },
  ],
};

// ---------- Chapter 9 ----------
const C9: SyllabusChapter = {
  n: 9,
  title: "Equations involving fractions",
  term: 2,
  world: "exam-hall",
  sections: [
    { title: "Fractions with monomial denominators", makers: pick(J2C11, 2) },
    {
      title: "Fractions with binomial denominators",
      makers: [
        (rng) => {
          const x = rng.int(1, 12);
          const a = rng.int(1, 6);
          const p = rng.int(2, 5);
          const b = rng.int(1, 6);
          const q = (p * (x + b)) / (x + a);
          if (!Number.isInteger(q))
            return mk(
              "Solve 3/(x + 1) = 2/(x − 1).",
              "x = 5",
              ["x = 1", "x = −5", "x = 3"],
              ["Cross-multiply: 3(x − 1) = 2(x + 1).", "3x − 3 = 2x + 2, so x = 5."],
              (k) => `x = ${5 + k}`,
            );
          return mk(
            `Solve ${p}/(x + ${a}) = ${q}/(x + ${b}).`,
            `x = ${x}`,
            [
              `x = ${signed(-x)}`,
              `x = ${x + 1}`,
              `x = ${num((q * a - p * b) / (p - q || 1) + 2, 2)}`.replace("-", "−"),
            ],
            [`Cross-multiply: ${p}(x + ${b}) = ${q}(x + ${a}).`, `${lin(p, p * b)} = ${lin(q, q * a)}.`, `x = ${x}.`],
            (k) => `x = ${x + k + 1}`,
            "Cross-multiply to clear binomial denominators.",
          );
        },
        (rng) => {
          const x = rng.int(2, 15);
          const a = rng.int(1, 5);
          const b = rng.int(1, 5);
          const [c, d] = [rng.int(2, 4), rng.int(3, 5)];
          if (c === d)
            return mk(
              "Solve (x + 1)/2 + (x − 1)/3 = 4.",
              "x = 23/5",
              ["x = 4", "x = 5", "x = 24/5"],
              ["× 6: 3(x + 1) + 2(x − 1) = 24.", "5x + 1 = 24, so x = 23/5."],
              (k) => `x = ${5 + k}`,
            );
          const rhs = (x + a) / c + (x - b) / d;
          const L = (c * d) / gcd(c, d);
          return mk(
            `Solve (x + ${a})/${c} + (x − ${b})/${d} = ${frac(Math.round(rhs * L), L)}.`,
            `x = ${x}`,
            [`x = ${x + 1}`, `x = ${x - 1}`, `x = ${x + a - b}`],
            [
              `Multiply every term by ${L}: ${L / c}(x + ${a}) + ${L / d}(x − ${b}) = ${Math.round(rhs * L)}.`,
              `${lin(L / c + L / d, (L / c) * a - (L / d) * b)} = ${Math.round(rhs * L)}, so x = ${x}.`,
            ],
            (k) => `x = ${x + k + 2}`,
            "Put brackets round each numerator before multiplying out.",
          );
        },
      ],
    },
    {
      title: "Word problems involving fractions",
      makers: [
        (rng) => {
          const d = rng.pick([2, 3, 4, 5]);
          const x = d * rng.int(3, 20);
          const k = rng.int(2, 15);
          return mk(
            `When ${k} is added to ${d === 2 ? "half" : `one-${["", "", "", "third", "quarter", "fifth"][d]}`} of a number, the result is ${x / d + k}. Find the number.`,
            String(x),
            [String(x / d), String((x / d + k) * d), String(x + k)],
            [`x/${d} + ${k} = ${x / d + k}.`, `x/${d} = ${x / d}, so x = ${x}.`],
            (j) => String(x + j * d),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 10 ----------
const C10: SyllabusChapter = {
  n: 10,
  title: "Simultaneous linear equations",
  term: 2,
  world: "market",
  sections: [
    { title: "Graphical method", makers: pick(SS3_GRAPHS, 1) },
    {
      title: "Substitution method",
      makers: [
        (rng) => {
          const [x, y] = [nonZero(rng, -6, 8), nonZero(rng, -6, 8)];
          const m = nonZero(rng, -4, 4);
          const c = y - m * x;
          const a = rng.int(1, 5);
          let b = nonZero(rng, -4, 4);
          while (a + b * m === 0) b = nonZero(rng, -4, 4);
          const rhs = a * x + b * y;
          const made = mk(
            `Solve by substitution: y = ${lin(m, c)} and ${lin(a, 0)}${term(b, "y")} = ${signed(rhs)}.`,
            `x = ${signed(x)}, y = ${signed(y)}`,
            [
              `x = ${signed(y)}, y = ${signed(x)}`,
              `x = ${signed(-x)}, y = ${signed(y)}`,
              `x = ${signed(x)}, y = ${signed(-y)}`,
            ],
            [
              `Put y = ${lin(m, c)} into the second equation: ${lin(a, 0)}${term(b, "")}(${lin(m, c)}) = ${signed(rhs)}.`
                .replace(" + 1(", " + (")
                .replace(" − 1(", " − ("),
              `${lin(a + b * m, b * c)} = ${signed(rhs)}, so x = ${signed(x)}.`,
              `Then y = ${m}(${signed(x)})${term(c)} = ${signed(y)}.`,
            ],
            (k) => `x = ${signed(x + k)}, y = ${signed(y)}`,
            "Substitute the expression for y (in brackets!) into the other equation.",
          );
          const lhs = `${lin(a, 0)}${term(b, "")}(${lin(m, c)})`.replace(/ ([+−]) 1\(/, " $1 (");
          return {
            ...made,
            board: lines([
              { tag: "(1)", l: "y", r: lin(m, c) },
              { tag: "(2)", l: `${lin(a, 0)}${term(b, "y")}`, r: signed(rhs) },
              { tag: "(1) in (2)", l: lhs, r: signed(rhs), note: "put y from (1) into (2), in brackets", line: true },
              { l: `${lin(a, 0)}${term(b * m, "x")}${term(b * c)}`, r: signed(rhs), note: "open the bracket" },
              {
                l: lead(a + b * m, "x"),
                r: `${signed(rhs)}${term(-b * c)}`,
                note: b * c === 0 ? "collect the x-terms" : "x-terms on the left, numbers on the right",
              },
              ...(a + b * m === 1
                ? []
                : [
                    ...(b * c === 0 ? [] : [{ l: lead(a + b * m, "x"), r: signed(rhs - b * c) }]),
                    { l: "x", r: `${signed(rhs - b * c)} ÷ ${a + b * m < 0 ? `(${signed(a + b * m)})` : a + b * m} = ${signed(x)}`, answer: true },
                  ]),
              ...(a + b * m === 1 ? [{ l: "x", r: signed(x), answer: true }] : []),
              { tag: "in (1)", l: "y", r: `${m}(${signed(x)})${term(c)} = ${signed(y)}`, line: true, answer: true },
            ]),
          };
        },
      ],
    },
    { title: "Elimination method", makers: pick(SS3_EQUATIONS, 2) },
    {
      title: "Word problems on simultaneous equations",
      makers: [
        (rng) => {
          const p = rng.int(2, 9) * 50;
          let q = rng.int(2, 9) * 50;
          while (q === p) q = rng.int(2, 9) * 50;
          const [x, y] = [rng.int(2, 9), rng.int(2, 9)];
          const [a, b] = [rng.int(1, 4), rng.int(1, 4)];
          return mk(
            `${x} pens and ${y} pencils cost ${naira(x * p + y * q)}. ${x + a} pens and ${y + b} pencils cost ${naira((x + a) * p + (y + b) * q)}. Find the cost of one pen.`,
            naira(p),
            [naira(q), naira(p + 50), naira((x * p + y * q) / (x + y))],
            [
              `Let a pen cost p and a pencil q: ${x}p + ${y}q = ${x * p + y * q} and ${x + a}p + ${y + b}q = ${(x + a) * p + (y + b) * q}.`,
              `Solving the two equations gives p = ${naira(p)} and q = ${naira(q)}.`,
            ],
            (k) => naira(p + 50 * (k + 1)),
            "Two unknowns need two equations: write one for each sentence.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 11 ----------
const C11: SyllabusChapter = {
  n: 11,
  title: "Change of subject of formulae",
  term: 2,
  world: "solar-lab",
  sections: [
    {
      title: "Formulae and substitution",
      makers: [
        (rng) => {
          const [l, b] = [rng.int(3, 20), rng.int(2, 15)];
          return mk(
            `Given P = 2(l + b), find P when l = ${l} and b = ${b}.`,
            String(2 * (l + b)),
            [String(l + b), String(2 * l + b), String(l * b)],
            [`P = 2(${l} + ${b}) = 2 × ${l + b} = ${2 * (l + b)}.`],
            (k) => String(2 * (l + b) + k + 1),
          );
        },
        (rng) => {
          const r = rng.pick([7, 14, 21, 3.5]);
          const h = rng.int(2, 12);
          const V = (22 / 7) * r * r * h;
          return mk(
            `Given V = πr²h, find V when r = ${r} and h = ${h}. (Take π = 22/7)`,
            num(V, 2),
            [num((22 / 7) * r * h, 2), num((22 / 7) * r * r, 2), num(2 * (22 / 7) * r * h, 2)],
            [`V = 22/7 × ${r} × ${r} × ${h} = ${num(V, 2)}.`],
            (k) => num(V + k * 11, 2),
          );
        },
      ],
    },
    { title: "Change of subject of formulae", makers: pick(SS1_VARIATION, 0, 1) },
  ],
};

// ---------- Chapter 12 ----------
const C12: SyllabusChapter = {
  n: 12,
  title: "Similar figures",
  term: 2,
  world: "tailor",
  sections: [
    {
      title: "Similar figures",
      makers: [
        facts([
          {
            q: "Two figures are similar if:",
            a: "their angles are equal and their sides are in the same ratio",
            w: ["they have the same area", "they have the same perimeter", "only one pair of sides is equal"],
          },
          {
            q: "Which pair of shapes is ALWAYS similar?",
            a: "any two squares",
            w: ["any two rectangles", "any two triangles", "any two rhombuses"],
          },
          {
            q: "Which pair of shapes is ALWAYS similar?",
            a: "any two circles",
            w: ["any two kites", "any two trapeziums", "any two isosceles triangles"],
          },
        ]),
      ],
    },
    {
      title: "Similar triangles",
      makers: [
        (rng) => {
          const [a, b] = [rng.int(3, 12), rng.int(3, 12)];
          const k = rng.pick([1.5, 2, 2.5, 3]);
          return mk(
            `Triangles ABC and PQR are similar, with AB = ${a} cm, BC = ${b} cm and PQ = ${num(a * k)} cm. Find QR.`,
            `${num(b * k)} cm`,
            [`${num(b / k, 2)} cm`, `${num(b + a * k - a)} cm`, `${num(a * k)} cm`],
            [`Scale factor = PQ ÷ AB = ${num(a * k)} ÷ ${a} = ${k}.`, `QR = ${k} × ${b} = ${num(b * k)} cm.`],
            (j) => `${num(b * k + j)} cm`,
            "Match corresponding sides in the same order as the letters.",
          );
        },
        (rng) => {
          const [ad, db] = [rng.int(2, 8), rng.int(2, 8)];
          const ae = rng.int(2, 9);
          const ac = (ae * (ad + db)) / ad;
          return mk(
            `In triangle ABC, DE is parallel to BC with D on AB and E on AC. AD = ${ad} cm, DB = ${db} cm and AE = ${ae} cm. Find AC.`,
            `${num(ac, 2)} cm`,
            [`${num((ae * db) / ad, 2)} cm`, `${num(ae + db, 2)} cm`, `${num((ae * ad) / (ad + db), 2)} cm`],
            [
              "DE ∥ BC, so triangle ADE is similar to triangle ABC.",
              `AC/AE = AB/AD = ${ad + db}/${ad}, so AC = ${ae} × ${ad + db}/${ad} = ${num(ac, 2)} cm.`,
            ],
            (k) => `${num(ac + k, 2)} cm`,
          );
        },
      ],
    },
    {
      title: "Enlargement and scale factors",
      makers: [
        (rng) => {
          const k = rng.pick([2, 3, 4, 0.5]);
          const [x, y] = [nonZero(rng, -5, 6), nonZero(rng, -5, 6)];
          return mk(
            `The point (${signed(x)}, ${signed(y)}) is enlarged with scale factor ${k} from the origin. Find its image.`,
            `(${signed(num(k * x))}, ${signed(num(k * y))})`,
            [
              `(${signed(num(x + k))}, ${signed(num(y + k))})`,
              `(${signed(num(k * y))}, ${signed(num(k * x))})`,
              `(${signed(num(k * x))}, ${signed(y)})`,
            ],
            [
              "Enlargement from the origin multiplies both coordinates by the scale factor.",
              `(${k} × ${signed(x)}, ${k} × ${signed(y)}) = (${signed(num(k * x))}, ${signed(num(k * y))}).`,
            ],
            (j) => `(${signed(num(k * x + j))}, ${signed(num(k * y))})`,
          );
        },
        (rng) => {
          const a = rng.int(2, 12);
          const b = a * rng.pick([2, 3, 4, 5]);
          return mk(
            `A photo ${a} cm wide is enlarged to ${b} cm wide. What is the scale factor?`,
            String(b / a),
            [String(b - a), num(a / b, 3), String(b)],
            [`Scale factor = new length ÷ old length = ${b} ÷ ${a} = ${b / a}.`],
            (k) => String(b / a + k),
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 13 ----------
const C13: SyllabusChapter = {
  n: 13,
  title: "Areas and volumes of similar shapes",
  term: 2,
  world: "workshop",
  sections: [
    {
      title: "Areas of similar shapes",
      makers: [
        (rng) => {
          const k = rng.pick([2, 3, 4, 5]);
          const A = rng.int(3, 30);
          return mk(
            `Two similar triangles have corresponding sides in the ratio 1 : ${k}. The smaller has area ${A} cm². Find the area of the larger.`,
            `${A * k * k} cm²`,
            [`${A * k} cm²`, `${A * k * k * k} cm²`, `${A + k} cm²`],
            [`Area ratio = (length ratio)² = 1 : ${k * k}.`, `Larger area = ${k * k} × ${A} = ${A * k * k} cm².`],
            (j) => `${A * k * k + j * 2} cm²`,
            "Lengths × k → areas × k² → volumes × k³.",
          );
        },
        (rng) => {
          const [p, q] = rng.pick([
            [4, 9],
            [9, 16],
            [1, 4],
            [16, 25],
            [4, 25],
          ]);
          return mk(
            `The areas of two similar shapes are in the ratio ${p} : ${q}. Find the ratio of their corresponding lengths.`,
            `${Math.sqrt(p)} : ${Math.sqrt(q)}`,
            [`${p} : ${q}`, `${p * p} : ${q * q}`, `${p / 2} : ${q / 2}`],
            [`Length ratio = square root of the area ratio = √${p} : √${q} = ${Math.sqrt(p)} : ${Math.sqrt(q)}.`],
            (k) => `${Math.sqrt(p) + k} : ${Math.sqrt(q)}`,
          );
        },
      ],
    },
    {
      title: "Volumes of similar solids",
      makers: [
        (rng) => {
          const k = rng.pick([2, 3, 4]);
          const V = rng.int(5, 60);
          return mk(
            `A jar ${rng.pick([5, 6, 8])} cm tall holds ${V} cm³. A similar jar is ${k} times as tall. How much does the larger jar hold?`,
            `${V * k ** 3} cm³`,
            [`${V * k} cm³`, `${V * k * k} cm³`, `${V + k ** 3} cm³`],
            [`Volume ratio = (length ratio)³ = 1 : ${k ** 3}.`, `Larger = ${k ** 3} × ${V} = ${V * k ** 3} cm³.`],
            (j) => `${V * k ** 3 + j * 5} cm³`,
            "Lengths × k → areas × k² → volumes × k³.",
          );
        },
        (rng) => {
          const [a, b] = rng.pick([
            [8, 27],
            [1, 8],
            [27, 64],
            [1, 27],
            [8, 125],
          ]);
          return mk(
            `The volumes of two similar cones are in the ratio ${a} : ${b}. Find the ratio of their heights.`,
            `${Math.cbrt(a)} : ${Math.cbrt(b)}`,
            [
              `${a} : ${b}`,
              `${num(Math.sqrt(a), 1)} : ${num(Math.sqrt(b), 1)}`,
              `${Math.cbrt(a) + 1} : ${Math.cbrt(b) + 1}`,
            ],
            [`Length ratio = ∛(volume ratio) = ∛${a} : ∛${b} = ${Math.cbrt(a)} : ${Math.cbrt(b)}.`],
            (k) => `${Math.cbrt(a) + k} : ${Math.cbrt(b)}`,
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 14 ----------
const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [6, 8, 10],
  [9, 12, 15],
];
const C14: SyllabusChapter = {
  n: 14,
  title: "Tangent of an acute angle",
  term: 3,
  world: "solar-lab",
  sections: [
    {
      title: "Finding the tangent of an angle",
      makers: [
        (rng) => {
          const [o, a, h] = rng.pick(TRIPLES);
          return mk(
            `In a right-angled triangle, the side opposite angle θ is ${o} cm, the side adjacent to θ is ${a} cm and the hypotenuse is ${h} cm. Find tan θ.`,
            frac(o, a),
            [frac(a, o), frac(o, h), frac(a, h)],
            ["tan θ = opposite ÷ adjacent.", `= ${o}/${a}${gcd(o, a) > 1 ? ` = ${frac(o, a)}` : ""}.`],
            (k) => frac(o + k, a),
            "tan = opposite / adjacent: the hypotenuse is not used.",
          );
        },
      ],
    },
    {
      title: "Tangent by measurement and from tables",
      makers: [
        (rng) => {
          const t = rng.int(10, 80);
          return mk(
            `Use tables (or a calculator) to find tan ${t}°, to 4 decimal places.`,
            Math.tan(t * R).toFixed(4),
            [Math.sin(t * R).toFixed(4), Math.cos(t * R).toFixed(4), Math.tan((90 - t) * R).toFixed(4)],
            [
              `tan ${t}° = ${Math.tan(t * R).toFixed(4)}.`,
              t < 45 ? "Angles below 45° have tan less than 1." : "Angles above 45° have tan greater than 1.",
            ],
            (k) => (Math.tan(t * R) + k / 100).toFixed(4),
          );
        },
        (rng) => {
          const t = rng.int(10, 80);
          const v = Math.tan(t * R).toFixed(4);
          return mk(
            `tan θ = ${v}. Use tables to find θ to the nearest degree.`,
            `${t}°`,
            [`${90 - t}°`, `${t + 2}°`, `${t - 2}°`].map((s) => (s === `${t}°` ? `${t + 5}°` : s)),
            [`Look up ${v} in the tan table (or use tan⁻¹).`, `θ = ${t}°.`],
            (k) => `${t + k + 3}°`,
          );
        },
        (rng) => {
          const adj = rng.pick([4, 5, 8, 10]);
          const opp = rng.int(2, 12);
          return mk(
            `A right-angled triangle is drawn with the side adjacent to θ = ${adj} cm. The opposite side measures ${opp} cm. What is tan θ as a decimal (to 2 d.p.)?`,
            (opp / adj).toFixed(2),
            [(adj / opp).toFixed(2), (opp / Math.hypot(opp, adj)).toFixed(2), String(opp - adj)],
            [`tan θ = ${opp} ÷ ${adj} = ${(opp / adj).toFixed(2)}.`],
            (k) => (opp / adj + k / 10).toFixed(2),
          );
        },
      ],
    },
    {
      title: "Using tangent to find sides",
      makers: [
        (rng) => {
          const t = rng.pick([20, 25, 30, 35, 40, 50, 55, 60]);
          const a = rng.int(5, 40);
          const o = a * Math.tan(t * R);
          return mk(
            `In a right-angled triangle, θ = ${t}° and the side adjacent to θ is ${a} cm. Find the opposite side to 1 decimal place.`,
            `${o.toFixed(1)} cm`,
            [
              `${(a / Math.tan(t * R)).toFixed(1)} cm`,
              `${(a * Math.sin(t * R)).toFixed(1)} cm`,
              `${(o + 1).toFixed(1)} cm`,
            ],
            [
              `opposite = adjacent × tan θ = ${a} × tan ${t}°.`,
              `= ${a} × ${Math.tan(t * R).toFixed(4)} = ${o.toFixed(1)} cm.`,
            ],
            (k) => `${(o + k + 1).toFixed(1)} cm`,
          );
        },
      ],
    },
    { title: "Practical problems: heights and distances", makers: pick(SS1_TRIG_RATIOS, 6) },
  ],
};

// ---------- Chapter 15 ----------
const C15: SyllabusChapter = {
  n: 15,
  title: "Sine and cosine of an acute angle",
  term: 3,
  world: "solar-lab",
  sections: [
    { title: "Sine and cosine of an angle", makers: pick(SS1_TRIG_RATIOS, 0) },
    {
      title: "Sine and cosine tables",
      makers: [
        (rng) => {
          const t = rng.int(5, 85);
          const sin = rng.next() < 0.5;
          const v = (sin ? Math.sin(t * R) : Math.cos(t * R)).toFixed(4);
          return mk(
            `Use tables (or a calculator) to find ${sin ? "sin" : "cos"} ${t}°, to 4 decimal places.`,
            v,
            [
              (sin ? Math.cos(t * R) : Math.sin(t * R)).toFixed(4),
              Math.tan(t * R).toFixed(4),
              (Number(v) + 0.01).toFixed(4),
            ],
            [
              `${sin ? "sin" : "cos"} ${t}° = ${v}.`,
              `Note: ${sin ? "sin" : "cos"} ${t}° = ${sin ? "cos" : "sin"} ${90 - t}°.`,
            ],
            (k) => (Number(v) + k / 50).toFixed(4),
          );
        },
      ],
    },
    { title: "Solving right-angled triangles", makers: pick(SS1_TRIG_RATIOS, 1, 2) },
    {
      title: "Word problems on sine and cosine",
      makers: [
        (rng) => {
          const L = rng.int(4, 20);
          const t = rng.pick([30, 40, 50, 60, 65, 70]);
          const foot = L * Math.cos(t * R);
          return mk(
            `A ${L} m ladder leans against a wall, making ${t}° with the ground. How far is its foot from the wall, to 1 decimal place?`,
            `${foot.toFixed(1)} m`,
            [
              `${(L * Math.sin(t * R)).toFixed(1)} m`,
              `${(L / Math.cos(t * R)).toFixed(1)} m`,
              `${(foot + 1).toFixed(1)} m`,
            ],
            [
              "The ladder is the hypotenuse; the distance from the wall is adjacent to the angle.",
              `Distance = ${L} × cos ${t}° = ${foot.toFixed(1)} m.`,
            ],
            (k) => `${(foot + k + 1).toFixed(1)} m`,
            "SOH CAH TOA: choose the ratio that links the side you know to the side you want.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 16 ----------
const C16: SyllabusChapter = {
  n: 16,
  title: "Areas of plane shapes",
  term: 3,
  world: "workshop",
  sections: [
    { title: "Areas of plane shapes (revision)", makers: pick(SS1_PLANE_MENSURATION, 0) },
    {
      title: "Area of a triangle using ½ab sin C",
      makers: [
        (rng) => {
          const [a, b] = [rng.int(4, 20), rng.int(4, 20)];
          const C = rng.pick([30, 45, 60, 90, 120, 150]);
          const A = 0.5 * a * b * Math.sin(C * R);
          return mk(
            `Find the area of triangle ABC with a = ${a} cm, b = ${b} cm and C = ${C}°, to 1 decimal place.`,
            `${A.toFixed(1)} cm²`,
            [
              `${(a * b * Math.sin(C * R)).toFixed(1)} cm²`,
              `${(a * b).toFixed(1)} cm²`,
              `${(0.5 * a * b).toFixed(1)} cm²`,
            ],
            ["Area = ½ab sin C.", `= ½ × ${a} × ${b} × sin ${C}° = ${A.toFixed(1)} cm².`],
            (k) => `${(A + k + 1).toFixed(1)} cm²`,
          );
        },
      ],
    },
    {
      title: "Concentric circles (rings) and sectors",
      makers: [
        (rng) => {
          const r = rng.pick([7, 14, 21]);
          const R2 = r + rng.pick([7, 14]);
          const A = (22 / 7) * (R2 * R2 - r * r);
          return mk(
            `Two concentric circles have radii ${r} cm and ${R2} cm. Find the area of the ring between them. (Take π = 22/7)`,
            `${num(A, 2)} cm²`,
            [
              `${num((22 / 7) * (R2 - r) ** 2, 2)} cm²`,
              `${num((22 / 7) * R2 * R2, 2)} cm²`,
              `${num(2 * (22 / 7) * (R2 - r), 2)} cm²`,
            ],
            ["Ring area = πR² − πr² = π(R² − r²).", `= 22/7 × (${R2 * R2} − ${r * r}) = ${num(A, 2)} cm².`],
            (k) => `${num(A + 22 * k, 2)} cm²`,
          );
        },
        ...pick(SS1_PLANE_MENSURATION, 3),
      ],
    },
    { title: "Areas in real life", makers: pick(JSS1_AREA, 2) },
  ],
};

// ---------- Chapter 17 ----------
const C17: SyllabusChapter = {
  n: 17,
  title: "Geometrical constructions",
  term: 3,
  world: "workshop",
  sections: [
    { title: "Construction of lines and angles (revision)", makers: pick(SS3_CONSTRUCTIONS, 0) },
    { title: "Construction of quadrilaterals", makers: pick(SS1_QUADS_LOCI, 1) },
    { title: "Construction of polygons", makers: pick(SS3_CONSTRUCTIONS, 4) },
  ],
};

// ---------- Chapter 18 ----------
const C18: SyllabusChapter = {
  n: 18,
  title: "Measures of central tendency",
  term: 3,
  world: "clinic",
  sections: [
    { title: "Mean", makers: pick(SS2_DISCRETE_STATS, 0) },
    { title: "Mean from a frequency table", makers: SS3_STATISTICS.sections[1].makers.slice(2, 3) },
    { title: "Median", makers: pick(SS2_DISCRETE_STATS, 1) },
    { title: "Mode", makers: pick(SS2_DISCRETE_STATS, 2) },
    {
      title: "Range",
      makers: [
        (rng) => {
          const xs = Array.from({ length: rng.int(6, 9) }, () => rng.int(3, 60));
          const r = Math.max(...xs) - Math.min(...xs);
          return mk(
            `Find the range of ${xs.join(", ")}.`,
            String(r),
            [String(Math.max(...xs)), String(Math.max(...xs) + Math.min(...xs)), String(r + 1)],
            [
              `Highest = ${Math.max(...xs)}, lowest = ${Math.min(...xs)}.`,
              `Range = ${Math.max(...xs)} − ${Math.min(...xs)} = ${r}.`,
            ],
            (k) => String(r + k + 2),
            "Range = highest − lowest. It measures spread, not average.",
          );
        },
      ],
    },
  ],
};

// ---------- Chapter 19 ----------
const C19: SyllabusChapter = {
  n: 19,
  title: "Data presentation",
  term: 3,
  world: "clinic",
  sections: [
    { title: "Bar charts and line graphs", makers: pick(SS1_STATISTICS_1, 2) },
    { title: "Pie charts", makers: pick(SS1_STATISTICS_2, 0, 1) },
  ],
};

export const JSS3_SYLLABUS: Syllabus = {
  level: "jss3",
  track: "core",
  source: "New Concept Mathematics JSS 3 (Learn Africa)",
  chapters: [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19],
};
