// src/lib/class-practice/syllabus/ss3-extra-calculus.ts
// More kinds of question for SSS 3 Chapters 11–15 (inequalities,
// differentiation, integration, binary operations, functions), so every
// section has at least three.
import type { ExtraMakers } from "./extras";
import { frac, lin, nonZero, num, options, quad, signed, sup, term } from "./helpers";

/** a·xⁿ as text. */
const mono = (a: number, n: number, v = "x") => (n === 0 ? signed(a) : `${a === 1 ? "" : a === -1 ? "−" : signed(a)}${v}${n === 1 ? "" : sup(n)}`);
/** Terms [coef, power] as a polynomial. */
const poly = (ts: readonly (readonly [number, number])[], v = "x") =>
  ts
    .filter(([a]) => a !== 0)
    .map(([a, n], i) => (i === 0 ? mono(a, n, v) : `${a < 0 ? " − " : " + "}${mono(Math.abs(a), n, v)}`))
    .join("") || "0";

// ---------- Chapter 11: Inequalities ----------

const ch11: ExtraMakers = {
  "11|Inequalities in two variables": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(1, 4);
      const c = rng.int(6, 16);
      const pts = [
        [0, 0],
        [Math.ceil(c / a) + 1, 0],
        [0, Math.ceil(c / b) + 1],
        [Math.ceil(c / a) + 1, Math.ceil(c / b) + 1],
      ];
      return {
        prompt: `Which of these points satisfies ${a === 1 ? "" : a}x + ${b === 1 ? "" : b}y ≤ ${c}?`,
        options: [`(${pts[0].join(", ")})`, `(${pts[1].join(", ")})`, `(${pts[2].join(", ")})`, `(${pts[3].join(", ")})`],
        steps: ["Substitute each point.", `(0, 0): 0 ≤ ${c} is true.`, `(${pts[1].join(", ")}): ${a * pts[1][0]} > ${c}, false.`],
        tip: "Testing (0, 0) tells you which side of the line to shade.",
      };
    },
  ],
  "11|Quadratic inequalities": [
    (rng) => {
      const k = rng.int(2, 9);
      const less = rng.next() < 0.5;
      return {
        prompt: `Solve x² ${less ? "<" : ">"} ${k * k}.`,
        options: less ? [`−${k} < x < ${k}`, `x < ${k}`, `x < −${k} or x > ${k}`, `x > ${k}`] : [`x < −${k} or x > ${k}`, `−${k} < x < ${k}`, `x > ${k}`, `x > −${k}`],
        steps: [`x² − ${k * k} = (x − ${k})(x + ${k}); the roots are −${k} and ${k}.`, less ? "The parabola is below the x-axis between the roots." : "The parabola is above the x-axis outside the roots.", less ? `−${k} < x < ${k}.` : `x < −${k} or x > ${k}.`],
        tip: "Don't just write x < ±k: think where the graph is below or above the axis.",
      };
    },
    (rng) => {
      const a = nonZero(rng, -5, 2);
      let b = a + rng.int(1, 6);
      while (b === 0 || b === -a) b += 1;
      return {
        prompt: `For what values of x is (x${term(-a)})(x${term(-b)}) ≤ 0?`,
        options: [`${signed(a)} ≤ x ≤ ${signed(b)}`, `x ≤ ${signed(a)} or x ≥ ${signed(b)}`, `${signed(-b)} ≤ x ≤ ${signed(-a)}`, `x ≥ ${signed(b)}`],
        steps: [`The roots are x = ${signed(a)} and x = ${signed(b)}.`, "A product of two factors is ≤ 0 when they have opposite signs (or one is 0): between the roots.", `${signed(a)} ≤ x ≤ ${signed(b)}.`],
      };
    },
  ],
  "11|Word problems involving inequalities": [
    (rng) => {
      const seats = rng.pick([14, 18, 30]);
      const n = rng.int(80, 260);
      const buses = Math.ceil(n / seats);
      return {
        prompt: `${n} students are going on an excursion in buses that seat ${seats} each. What is the least number of buses needed?`,
        options: options(String(buses), [String(Math.floor(n / seats)), String(buses + 1), String(Math.round(n / 10))], (k) => String(buses + k + 1)),
        steps: [`Let b be the number of buses: ${seats}b ≥ ${n}.`, `b ≥ ${num(n / seats, 2)}, and b is a whole number, so b = ${buses}.`],
        tip: "Round UP when everyone must fit.",
      };
    },
  ],
};

// ---------- Chapter 12: Differentiation ----------

const ch12: ExtraMakers = {
  "12|Differentiation from first principles": [
    (rng) => {
      const a = nonZero(rng, -5, 5);
      const b = rng.int(-6, 6);
      return {
        prompt: `For y = ${lin(a, b)}, find δy when x increases to x + δx.`,
        options: options(`${a === 1 ? "" : signed(a)}δx`.replace(/^−1δ/, "−δ"), [`${signed(a)}x + ${signed(a)}δx`, `${lin(a, b)} + δx`, `${signed(b)}δx`], (k) => `${signed(a + k)}δx`),
        steps: [`y + δy = ${signed(a)}(x + δx)${term(b)}.`, `Subtract y = ${lin(a, b)}: δy = ${signed(a)}δx.`, `So δy/δx = ${signed(a)}: a straight line has the same gradient everywhere.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 4);
      return {
        prompt: `From first principles, the limit of [${a === 1 ? "" : a}(x + h)² − ${a === 1 ? "" : a}x²]/h as h → 0 is:`,
        options: options(`${2 * a === 1 ? "" : 2 * a}x`, [`${a === 1 ? "" : a}x²`, `${2 * a}x + h`, `${a === 1 ? "" : a}x`], (k) => `${2 * a + k}x`),
        steps: [`${a}(x + h)² − ${a}x² = ${2 * a}xh + ${a}h².`, `Divide by h: ${2 * a}x + ${a}h.`, `As h → 0 this tends to ${2 * a}x.`],
      };
    },
  ],
  "12|Rules of differentiation": [
    (rng) => {
      const a = nonZero(rng, -5, 5);
      const b = nonZero(rng, -6, 6);
      const n = rng.int(2, 4);
      return {
        prompt: `Differentiate y = (${lin(a, b)})(x${sup(n)}) using the product rule.`,
        options: options(poly([[a * (n + 1), n], [b * n, n - 1]]), [poly([[a * n, n - 1]]), poly([[a, n], [b * n, n - 1]]), poly([[a * (n + 1), n], [b, n - 1]])], (k) => poly([[a * (n + 1) + k, n], [b * n, n - 1]])),
        steps: [`u = ${lin(a, b)}, v = x${sup(n)}; u′ = ${signed(a)}, v′ = ${n}x${sup(n - 1)}.`, `dy/dx = u′v + uv′ = ${signed(a)}x${sup(n)} + (${lin(a, b)})(${n}x${sup(n - 1)}).`, `= ${poly([[a * (n + 1), n], [b * n, n - 1]])}.`],
        tip: "Product rule: d(uv)/dx = u dv/dx + v du/dx.",
      };
    },
  ],
  "12|Velocity, acceleration and rates of change": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(2, 12);
      const t = rng.int(1, 5);
      const acc = 6 * a * t - 2 * b;
      return {
        prompt: `A particle moves so that s = ${poly([[a, 3], [-b, 2], [5, 1]], "t")} metres after t seconds. Find its acceleration when t = ${t}.`,
        options: options(`${signed(acc)} m/s²`, [`${signed(3 * a * t * t - 2 * b * t + 5)} m/s²`, `${signed(6 * a * t)} m/s²`, `${signed(acc + 2 * b)} m/s²`], (k) => `${signed(acc + k)} m/s²`),
        steps: [`v = ds/dt = ${poly([[3 * a, 2], [-2 * b, 1], [5, 0]], "t")}.`, `a = dv/dt = ${poly([[6 * a, 1], [-2 * b, 0]], "t")}.`, `At t = ${t}: a = ${signed(acc)} m/s².`],
      };
    },
  ],
};

// ---------- Chapter 13: Integration ----------

const ch13: ExtraMakers = {
  "13|Integration as the reverse of differentiation; standard integrals": [
    (rng) => {
      const n = rng.int(2, 5);
      const a = rng.int(1, 4) * (n + 1);
      return {
        prompt: `Which function has derivative ${mono(a, n)}?`,
        options: options(`${mono(a / (n + 1), n + 1)} + c`, [`${mono(a * n, n - 1)} + c`, `${mono(a, n + 1)} + c`, `${mono(a / n, n + 1)} + c`].map((x) => x.replace(/\d+\.\d+/g, (m) => num(Number(m), 2))), (k) => `${mono(a / (n + 1) + k, n + 1)} + c`),
        steps: ["Integrate: raise the power by 1 and divide by the new power.", `∫ ${mono(a, n)} dx = ${a}x${sup(n + 1)}/${n + 1} + c = ${mono(a / (n + 1), n + 1)} + c.`],
      };
    },
    (rng) => {
      const n = rng.int(2, 4);
      return {
        prompt: `Find ∫ 1/x${sup(n)} dx.`,
        options: options(n === 2 ? "−1/x + c" : `−1/(${n - 1}x${sup(n - 1)}) + c`, [n === 2 ? "1/x + c" : `1/(${n - 1}x${sup(n - 1)}) + c`, `−${n}/x${sup(n + 1)} + c`, `1/(${n + 1}x${sup(n + 1)}) + c`], (k) => `−1/(${n - 1 + k}x${sup(n - 1)}) + c`),
        steps: [`1/x${sup(n)} = x${sup(-n)}.`, `∫ x${sup(-n)} dx = x${sup(1 - n)}/(${1 - n}) + c = ${n === 2 ? "−1/x" : `−1/(${n - 1}x${sup(n - 1)})`} + c.`],
        tip: "Write 1/xⁿ as x⁻ⁿ before integrating.",
      };
    },
  ],
  "13|Integrating a sum or difference of functions": [
    (rng) => {
      const a = nonZero(rng, -4, 4);
      return {
        prompt: `Find ∫ (x${term(a)})(3x${term(a)}) dx.`,
        options: options(`${poly([[1, 3], [2 * a, 2], [a * a, 1]])} + c`, [`${poly([[1, 3], [a, 2], [a * a, 1]])} + c`, `${poly([[6, 1], [4 * a, 0]])} + c`, `${poly([[3, 3], [4 * a, 2], [a * a, 1]])} + c`], (k) => `${poly([[1, 3], [2 * a + k, 2], [a * a, 1]])} + c`),
        steps: [`Expand first: ${quad(3, 4 * a, a * a)}.`, `Integrate term by term: ${poly([[1, 3], [2 * a, 2], [a * a, 1]])} + c.`],
        tip: "There is no product rule for integration: multiply out first.",
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      const b = nonZero(rng, -5, 5);
      return {
        prompt: `Find ∫ (${a}x³${term(b, "x")})/x dx.`,
        options: options(`${a}x³/3${term(b, "x")} + c`, [`${a}x²/2${term(b, "x")} + c`, `${2 * a}x${term(b)} + c`, `${a}x⁴/4${term(b, "x²")}/2 + c`], (k) => `${a + k}x³/3${term(b, "x")} + c`),
        steps: [`Divide first: (${a}x³${term(b, "x")})/x = ${quad(a, 0, b)}.`, `∫ (${quad(a, 0, b)}) dx = ${a}x³/3${term(b, "x")} + c.`],
      };
    },
  ],
  "13|Integration of simple trigonometric functions": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      return {
        prompt: `Find ∫ (${a} cos x − ${b} sin x) dx.`,
        options: options(`${a} sin x + ${b} cos x + c`, [`${a} sin x − ${b} cos x + c`, `−${a} sin x + ${b} cos x + c`, `−${a} sin x − ${b} cos x + c`], (k) => `${a + k} sin x + ${b} cos x + c`),
        steps: ["∫ cos x dx = sin x; ∫ sin x dx = −cos x.", `${a} sin x − ${b}(−cos x) + c = ${a} sin x + ${b} cos x + c.`],
      };
    },
    () => ({
      prompt: "Evaluate ∫ from 0 to π/2 of cos x dx.",
      options: ["1", "0", "−1", "π/2"],
      steps: ["∫ cos x dx = sin x.", "sin(π/2) − sin 0 = 1 − 0 = 1."],
    }),
  ],
  "13|Definite integrals": [
    (rng) => {
      const k = rng.int(1, 4);
      const area = (k * k * k) / 3;
      return {
        prompt: `Evaluate ∫ from −${k} to ${k} of x² dx.`,
        options: options(frac(2 * k * k * k, 3), ["0", frac(k * k * k, 3), String(2 * k)], (j) => frac(2 * k * k * k + 3 * j, 3)),
        steps: ["∫ x² dx = x³/3.", `[x³/3] from −${k} to ${k} = ${frac(k ** 3, 3)} − (${frac(-(k ** 3), 3)}) = ${frac(2 * k ** 3, 3)}.`, `(Half of this, ${num(area, 3)}, is the area on each side of the y-axis.)`],
      };
    },
    (rng) => {
      const a = rng.int(1, 4);
      const b = a + rng.int(1, 3);
      const m = nonZero(rng, -3, 4);
      const c = rng.int(-4, 4);
      const F = (x: number) => (m * x * x) / 2 + c * x;
      const v = F(b) - F(a);
      return {
        prompt: `Evaluate ∫ from ${a} to ${b} of (${lin(m, c)}) dx.`,
        options: options(num(v, 2), [num(F(b) + F(a), 2), num(m * (b - a), 2), num(-v, 2) === num(v, 2) ? num(v + 1, 2) : num(-v, 2)], (k) => num(v + k, 2)),
        steps: [`∫ (${lin(m, c)}) dx = ${num(m / 2)}x²${term(c, "x")}.`, `At x = ${b}: ${num(F(b), 2)}. At x = ${a}: ${num(F(a), 2)}.`, `Answer = ${num(F(b), 2)} − ${num(F(a), 2)} = ${num(v, 2)}.`],
        tip: "Top limit minus bottom limit.",
      };
    },
  ],
  "13|Integration by substitution": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -6, 6);
      const n = rng.int(2, 4);
      return {
        prompt: `Find ∫ (${lin(a, b)})${sup(n)} dx using u = ${lin(a, b)}.`,
        options: options(`(${lin(a, b)})${sup(n + 1)}/${a * (n + 1)} + c`, [`(${lin(a, b)})${sup(n + 1)}/${n + 1} + c`, `${a}(${lin(a, b)})${sup(n + 1)}/${n + 1} + c`, `(${lin(a, b)})${sup(n - 1)}/${a * (n - 1)} + c`], (k) => `(${lin(a, b)})${sup(n + 1)}/${a * (n + 1) + k} + c`),
        steps: [`du/dx = ${a}, so dx = du/${a}.`, `∫ u${sup(n)} du/${a} = u${sup(n + 1)}/${a * (n + 1)} + c.`, `= (${lin(a, b)})${sup(n + 1)}/${a * (n + 1)} + c.`],
      };
    },
  ],
  "13|Integration by parts and by partial fractions": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = a + rng.int(1, 4);
      const d = b - a;
      return {
        prompt: `Given 1/[(x − ${b})(x − ${a})] = (1/${d})[1/(x − ${b}) − 1/(x − ${a})], find ∫ 1/[(x − ${b})(x − ${a})] dx.`,
        options: options(`(1/${d}) ln|(x − ${b})/(x − ${a})| + c`, [`(1/${d}) ln|(x − ${a})/(x − ${b})| + c`, `ln|(x − ${b})(x − ${a})| + c`, `${d} ln|(x − ${b})/(x − ${a})| + c`], (k) => `(1/${d + k}) ln|(x − ${b})/(x − ${a})| + c`),
        steps: ["∫ 1/(x − k) dx = ln|x − k|.", `(1/${d})[ln|x − ${b}| − ln|x − ${a}|] = (1/${d}) ln|(x − ${b})/(x − ${a})| + c.`],
      };
    },
  ],
  "13|Equation of a curve from its gradient function": [
    (rng) => {
      const a = rng.int(1, 3);
      const b = rng.int(-4, 4);
      const x0 = rng.int(0, 2);
      const c = rng.int(-5, 5);
      const y0 = a * x0 ** 3 + b * x0 + c;
      return {
        prompt: `The gradient of a curve is ${quad(3 * a, 0, b)} and it passes through (${x0}, ${signed(y0)}). Find its equation.`,
        options: options(`y = ${poly([[a, 3], [b, 1], [c, 0]])}`, [`y = ${poly([[a, 3], [b, 1]])}`, `y = ${poly([[6 * a, 1]])}`, `y = ${poly([[a, 3], [b, 1], [y0, 0]])}`], (k) => `y = ${poly([[a, 3], [b, 1], [c + k, 0]])}`),
        steps: [`y = ∫ (${quad(3 * a, 0, b)}) dx = ${poly([[a, 3], [b, 1]])} + c.`, `At (${x0}, ${signed(y0)}): ${signed(y0)} = ${a * x0 ** 3 + b * x0} + c, so c = ${signed(c)}.`, `y = ${poly([[a, 3], [b, 1], [c, 0]])}.`],
      };
    },
    (rng) => {
      const g = 10;
      const u = rng.int(2, 6) * 5;
      const t = rng.int(1, 3);
      const v = u - g * t;
      return {
        prompt: `A ball is thrown up at ${u} m/s. Its acceleration is −${g} m/s², so dv/dt = −${g}. Find its velocity after ${t} s.`,
        options: options(`${signed(v)} m/s`, [`${u + g * t} m/s`, `${signed(-g * t)} m/s`, `${u} m/s`], (k) => `${signed(v + 5 * k)} m/s`),
        steps: [`v = ∫ −${g} dt = −${g}t + c.`, `At t = 0, v = ${u}, so c = ${u}: v = ${u} − ${g}t.`, `At t = ${t}: v = ${signed(v)} m/s.`],
      };
    },
  ],
  "13|Trapezoidal rule and Simpson's rule": [
    (rng) => {
      const ys = Array.from({ length: 5 }, () => rng.int(1, 12));
      const h = rng.pick([1, 2]);
      const T = (h / 2) * (ys[0] + ys[4] + 2 * (ys[1] + ys[2] + ys[3]));
      return {
        prompt: `Use the trapezoidal rule with strips of width ${h} and ordinates ${ys.join(", ")} to estimate the area under the curve.`,
        options: options(num(T, 2), [num(h * ys.reduce((s, y) => s + y, 0), 2), num((h / 2) * ys.reduce((s, y) => s + y, 0), 2), num(h * (ys[0] + ys[4] + 2 * (ys[1] + ys[2] + ys[3])), 2)], (k) => num(T + k, 2)),
        steps: ["Area ≈ h/2 × [first + last + 2 × (the rest)].", `= ${h}/2 × [${ys[0]} + ${ys[4]} + 2(${ys[1]} + ${ys[2]} + ${ys[3]})] = ${num(T, 2)}.`],
      };
    },
    (rng) => {
      const ys = Array.from({ length: 5 }, () => rng.int(1, 12));
      const S = (1 / 3) * (ys[0] + ys[4] + 4 * (ys[1] + ys[3]) + 2 * ys[2]);
      return {
        prompt: `Use Simpson's rule with h = 1 and ordinates ${ys.join(", ")} to estimate the area under the curve, to 2 d.p.`,
        options: options(num(S, 2), [num(0.5 * (ys[0] + ys[4] + 2 * (ys[1] + ys[2] + ys[3])), 2), num((1 / 3) * (ys[0] + ys[4] + 2 * (ys[1] + ys[3]) + 4 * ys[2]), 2), num(ys.reduce((s, y) => s + y, 0), 2)], (k) => num(S + k, 2)),
        steps: ["Simpson: h/3 × [first + last + 4 × (odd ordinates) + 2 × (even ordinates)].", `= 1/3 × [${ys[0]} + ${ys[4]} + 4(${ys[1]} + ${ys[3]}) + 2(${ys[2]})] = ${num(S, 2)}.`],
        tip: "Simpson's rule needs an even number of strips (an odd number of ordinates).",
      };
    },
  ],
};

// ---------- Chapter 14: Binary operations ----------

const ch14: ExtraMakers = {
  "14|Binary operations on sets of numbers": [
    (rng) => {
      const k = rng.int(2, 5);
      const b = rng.int(1, 6);
      const xi = nonZero(rng, -3, 8);
      const vv = k * xi + b;
      return {
        prompt: `a ∗ b = ${k}a + b. Find x if x ∗ ${b} = ${vv}.`,
        options: options(`x = ${signed(xi)}`, [`x = ${num((vv + b) / k, 2)}`, `x = ${signed(vv - b)}`, `x = ${num(vv / k, 2)}`], (j) => `x = ${signed(xi + j)}`),
        steps: [`x ∗ ${b} = ${k}x + ${b}.`, `${k}x + ${b} = ${vv}, so x = ${signed(xi)}.`],
      };
    },
  ],
  "14|Properties: closure, commutativity and associativity": [
    (rng) => {
      const k = rng.int(1, 5);
      const [a, b, c] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)];
      const op = (x: number, y: number) => x + y + k;
      return {
        prompt: `a ∗ b = a + b + ${k}. Find (${a} ∗ ${b}) ∗ ${c} and ${a} ∗ (${b} ∗ ${c}). Is ∗ associative?`,
        options: options(`Both are ${op(op(a, b), c)}; yes`, [`${op(op(a, b), c)} and ${op(op(a, b), c) + k}; no`, `Both are ${a + b + c}; yes`, `Both are ${op(op(a, b), c) + k}; yes`], (j) => `Both are ${op(op(a, b), c) + j + k}; yes`),
        steps: [`(${a} ∗ ${b}) ∗ ${c} = ${op(a, b)} ∗ ${c} = ${op(op(a, b), c)}.`, `${a} ∗ (${b} ∗ ${c}) = ${a} ∗ ${op(b, c)} = ${op(a, op(b, c))}.`, "They agree for all a, b, c (both equal a + b + c + 2k), so ∗ is associative."],
      };
    },
  ],
  "14|Identity and inverse elements": [
    (rng) => {
      const k = rng.int(2, 6);
      const a = rng.int(1, 9);
      return {
        prompt: `Under the operation a ∘ b = ab/${k} on the non-zero real numbers, find the inverse of ${a}.`,
        options: options(frac(k * k, a), [frac(1, a), frac(k, a), frac(a, k * k)], (j) => frac(k * k + j, a)),
        steps: [`The identity is e = ${k} (since a ∘ ${k} = a).`, `${a} ∘ a⁻¹ = ${k}: ${a}a⁻¹/${k} = ${k}, so a⁻¹ = ${k * k}/${a}.`],
        tip: "The inverse gives the IDENTITY, not 1, unless the identity is 1.",
      };
    },
  ],
  "14|The distributive property": [
    (rng) => {
      const [p, q, r] = [rng.int(2, 6), rng.int(1, 6), rng.int(1, 6)];
      return {
        prompt: `Check with ${p}, ${q} and ${r}: is ordinary multiplication distributive over addition? Work out ${p} × (${q} + ${r}) and (${p} × ${q}) + (${p} × ${r}).`,
        options: options(`Both are ${p * (q + r)}; yes`, [`${p * (q + r)} and ${p * q + r}; no`, `Both are ${p * q + r}; yes`, `${p + q * r} and ${p * (q + r)}; no`], (j) => `Both are ${p * (q + r) + j}; yes`),
        steps: [`${p} × ${q + r} = ${p * (q + r)}.`, `${p * q} + ${p * r} = ${p * q + p * r}.`, "They are equal, as a(b + c) = ab + ac for all numbers."],
      };
    },
    (rng) => {
      const [p, q, r] = [rng.int(2, 6), rng.int(1, 6), rng.int(1, 6)];
      const lhs = p + q * r;
      const rhs = (p + q) * (p + r);
      return {
        prompt: `Is addition distributive over multiplication? Test a = ${p}, b = ${q}, c = ${r}: compare ${p} + (${q} × ${r}) with (${p} + ${q}) × (${p} + ${r}).`,
        options: options(`No: ${lhs} ≠ ${rhs}`, [`Yes: both are ${lhs}`, `Yes: both are ${rhs}`, `No: ${lhs} ≠ ${lhs + 1}`], (j) => `No: ${lhs} ≠ ${rhs + j}`),
        steps: [`${p} + ${q * r} = ${lhs}.`, `${p + q} × ${p + r} = ${rhs}.`, "One counter-example is enough to show it is NOT distributive."],
      };
    },
  ],
};

// ---------- Chapter 15: Functions ----------

const ch15: ExtraMakers = {
  "15|Meaning of a function": [
    (rng) => {
      const xs = rng.shuffle([1, 2, 3, 4]).slice(0, 3);
      return {
        prompt: `Which set of ordered pairs is NOT a function from {${[...xs].sort().join(", ")}}?`,
        options: [`{(${xs[0]}, 5), (${xs[0]}, 6), (${xs[1]}, 7), (${xs[2]}, 8)}`, `{(${xs[0]}, 5), (${xs[1]}, 5), (${xs[2]}, 5)}`, `{(${xs[0]}, 5), (${xs[1]}, 6), (${xs[2]}, 7)}`, `{(${xs[0]}, 7), (${xs[1]}, 6), (${xs[2]}, 7)}`],
        steps: ["In a function, every input has exactly ONE output.", `${xs[0]} is mapped to both 5 and 6, so that relation is not a function.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 4);
      return {
        prompt: `Which graph rule tells you whether a curve is the graph of a function y = f(x)?`,
        options: ["Every vertical line meets it at most once", "Every horizontal line meets it at most once", "It passes through the origin", `It cuts the x-axis ${a === 1 ? "once" : `${a} times`}`],
        steps: ["The vertical-line test: each x must give only one y."],
      };
    },
  ],
  "15|Notation for functions": [
    (rng) => {
      const a = nonZero(rng, -4, 4);
      const b = rng.int(-5, 5);
      const h = nonZero(rng, 1, 4);
      return {
        prompt: `f(x) = ${lin(a, b)}. Find f(x + ${h}) − f(x).`,
        options: options(signed(a * h), [signed(h), lin(a, b + a * h), signed(a * h + b)], (k) => signed(a * h + k)),
        steps: [`f(x + ${h}) = ${signed(a)}(x + ${h})${term(b)} = ${lin(a, b + a * h)}.`, `Subtract f(x): ${signed(a * h)}.`],
      };
    },
  ],
  "15|Types of functions: one-to-one, onto and many-to-one": [
    (rng) => {
      const k = rng.int(2, 5);
      return {
        prompt: `f(x) = x² on the real numbers. f(${k}) = f(−${k}) = ${k * k}. What does this show?`,
        options: ["f is many-to-one", "f is one-to-one", "f has an inverse on all the real numbers", "f is not a function"],
        steps: [`Two different inputs, ${k} and −${k}, give the same output.`, "So f is many-to-one (and has no inverse unless the domain is cut down)."],
      };
    },
    (rng) => {
      const a = nonZero(rng, -4, 4);
      const b = rng.int(-5, 5);
      return {
        prompt: `f(x) = ${lin(a, b)} on the real numbers. Which type of mapping is it?`,
        options: ["One-to-one and onto", "Many-to-one", "One-to-many", "Into but not onto"],
        steps: ["Different x give different y (a straight line that is not horizontal).", "Every real y is reached, so it is onto as well: a one-to-one correspondence."],
      };
    },
  ],
  "15|Composite functions": [
    (rng) => {
      const a = nonZero(rng, -3, 3);
      const b = rng.int(-4, 4);
      const c = rng.int(1, 3);
      return {
        prompt: `f(x) = ${lin(a, b)} and g(x) = ${c === 1 ? "" : c}x². Find gf(x).`,
        options: options(`${c === 1 ? "" : c}(${lin(a, b)})²`, [quad(a * c, 0, b), `${c === 1 ? "" : c}(${lin(a, b)})`, `(${lin(a * c, b * c)})²`], (k) => `${c + k}(${lin(a, b)})²`),
        steps: ["gf(x) means do f first, then g.", `gf(x) = g(${lin(a, b)}) = ${c === 1 ? "" : c}(${lin(a, b)})².`],
      };
    },
  ],
  "15|Inverse functions": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -6, 6);
      const c = rng.int(2, 5);
      return {
        prompt: `Find f⁻¹(x) if f(x) = (${lin(a, b)})/${c}.`,
        options: options(`(${c}x${term(-b)})/${a}`, [`(${a}x${term(-b)})/${c}`, `(${c}x${term(b)})/${a}`, `${c}/(${lin(a, b)})`], (k) => `(${c}x${term(-b + k)})/${a}`),
        steps: [`Let y = (${lin(a, b)})/${c}, so ${c}y = ${lin(a, b)}.`, `x = (${c}y${term(-b)})/${a}.`, `f⁻¹(x) = (${c}x${term(-b)})/${a}.`],
      };
    },
  ],
};

export const SS3_EXTRA_CALCULUS: ExtraMakers = { ...ch11, ...ch12, ...ch13, ...ch14, ...ch15 };
