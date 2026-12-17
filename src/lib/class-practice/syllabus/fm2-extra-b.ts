// src/lib/class-practice/syllabus/fm2-extra-b.ts
// More kinds of question for SSS 2 Further Mathematics Chapters 7–11
// (trigonometry, compound angles, differentiation and its uses, the
// circle), so every section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { frac, lead, lin, nonZero, num, options, quad, signed, sup, term } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const pt = (x: number, y: number) => `(${signed(x)}, ${signed(y)})`;
const cubic = (a: number, b: number, c: number, d: number) => `${lead(a, "x³")}${term(b, "x²")}${term(c, "x")}${term(d)}`;
const circ = (h: number, k: number, r2: number) => `(x ${h < 0 ? "+" : "−"} ${Math.abs(h)})² + (y ${k < 0 ? "+" : "−"} ${Math.abs(k)})² = ${r2}`.replace("(x − 0)²", "x²").replace("(y − 0)²", "y²");

// ---------- Chapter 7: Trigonometry ----------

const ch7: ExtraMakers = {
  "7|Review of trigonometric ratios": [
    (rng) => {
      const [o, a, h] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
      const q = rng.pick([2, 3, 4]);
      const sinS = q === 2 ? "" : "−";
      const cosS = q === 4 ? "" : "−";
      return {
        prompt: `θ is in quadrant ${q} and tan θ = ${q === 3 ? "" : "−"}${o}/${a}. Find sin θ and cos θ.`,
        options: options(`sin θ = ${sinS}${o}/${h}, cos θ = ${cosS}${a}/${h}`, [`sin θ = ${o}/${h}, cos θ = ${a}/${h}`, `sin θ = ${sinS}${a}/${h}, cos θ = ${cosS}${o}/${h}`, `sin θ = ${sinS === "" ? "−" : ""}${o}/${h}, cos θ = ${cosS === "" ? "−" : ""}${a}/${h}`], (k) => `sin θ = ${sinS}${o + k}/${h}, cos θ = ${cosS}${a}/${h}`),
        steps: [`The triangle has sides ${o}, ${a}, ${h}.`, `In quadrant ${q}: sin is ${sinS ? "negative" : "positive"}, cos is ${cosS ? "negative" : "positive"}.`],
      };
    },
  ],
  "7|Radian measure": [
    (rng) => {
      const d = rng.pick([30, 45, 60, 90, 120, 135, 150, 180, 270]);
      const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
      const n = d / g(d, 180);
      const m = 180 / g(d, 180);
      const txt = `${n === 1 ? "" : n}π${m === 1 ? "" : `/${m}`}`;
      return {
        prompt: `Convert ${d}° to radians, in terms of π.`,
        options: options(txt, [`${m === 1 ? "" : m}π${n === 1 ? "" : `/${n}`}`, `${d}π`, `π/${d}`], (k) => `${n + k}π/${m}`),
        steps: ["Multiply by π/180.", `${d} × π/180 = ${txt}.`],
      };
    },
    (rng) => {
      const r = rng.int(3, 12);
      const th = rng.pick([0.5, 1, 1.5, 2, 2.5]);
      return {
        prompt: `Find the arc length of a sector of radius ${r} cm and angle ${th} radians.`,
        options: options(`${num(r * th)} cm`, [`${num(0.5 * r * r * th)} cm`, `${num(r / th, 2)} cm`, `${num(r + th)} cm`], (k) => `${num(r * th + k)} cm`),
        steps: ["s = rθ (θ in radians).", `${r} × ${th} = ${num(r * th)} cm.`],
      };
    },
  ],
  "7|Graphs of trigonometric functions": [
    fact([
      { q: "The greatest value of y = 3 + 2 sin x is:", a: "5", w: ["3", "2", "6"], why: "sin x is at most 1, so y is at most 3 + 2 = 5." },
      { q: "The least value of y = 4 − cos x is:", a: "3", w: ["4", "5", "−1"], why: "cos x is at most 1, so y is at least 4 − 1 = 3." },
      { q: "The graph of y = tan x has asymptotes at x =", a: "90° and 270°", w: ["0° and 180°", "45° and 135°", "180° and 360°"] },
      { q: "The graph of y = −sin x is the graph of y = sin x reflected in the:", a: "x-axis", w: ["y-axis", "line y = x", "line x = 90°"] },
    ]),
    (rng) => {
      const a = rng.int(2, 5);
      const b = rng.int(2, 4);
      const f = rng.pick(["sin", "cos"] as const);
      return {
        prompt: `Find the amplitude and period of y = ${a} ${f} ${b}x.`,
        options: options(`amplitude ${a}, period ${360 / b}°`, [`amplitude ${b}, period ${360 / a}°`, `amplitude ${a}, period ${360 * b}°`, `amplitude ${a * b}, period 360°`], (k) => `amplitude ${a}, period ${360 / b + 10 * k}°`),
        steps: [`Amplitude = ${a}.`, `Period = 360° ÷ ${b} = ${360 / b}°.`],
      };
    },
  ],
  "7|Inverse trigonometric functions": [
    (rng) => {
      const c = rng.pick([
        { r: "sin θ = 1/2", a: "30°, 150°", w: ["30°, 210°", "30°, 330°", "60°, 120°"] },
        { r: "cos θ = 1/2", a: "60°, 300°", w: ["60°, 120°", "30°, 330°", "60°, 240°"] },
        { r: "tan θ = 1", a: "45°, 225°", w: ["45°, 135°", "45°, 315°", "135°, 315°"] },
        { r: "sin θ = −1/2", a: "210°, 330°", w: ["30°, 150°", "150°, 210°", "210°, 240°"] },
      ]);
      return {
        prompt: `Find all values of θ between 0° and 360° for which ${c.r}.`,
        options: [c.a, ...c.w] as [string, string, string, string],
        steps: ["Find the principal value first.", `Use the quadrants where the ratio has that sign: θ = ${c.a}.`],
      };
    },
    (rng) => {
      const c = rng.pick([
        { q: "sin⁻¹(1/2)", a: "30°", w: ["60°", "45°", "90°"] },
        { q: "cos⁻¹(1/2)", a: "60°", w: ["30°", "45°", "90°"] },
        { q: "tan⁻¹(1)", a: "45°", w: ["30°", "60°", "90°"] },
        { q: "sin⁻¹(1)", a: "90°", w: ["0°", "45°", "180°"] },
        { q: "tan⁻¹(√3)", a: "60°", w: ["30°", "45°", "90°"] },
      ]);
      return {
        prompt: `Find the principal value of ${c.q}.`,
        options: [c.a, ...c.w] as [string, string, string, string],
        steps: [`${c.q} is the angle (in the principal range) whose ratio is that value: ${c.a}.`],
      };
    },
  ],
  "7|Trigonometric identities": [
    (rng) => {
      const [a, b, h] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
      return {
        prompt: `θ is acute and sin θ = ${a}/${h}. Use sin²θ + cos²θ = 1 to find tan θ.`,
        options: options(`${a}/${b}`, [`${b}/${a}`, `${a}/${h}`, `${b}/${h}`], (k) => `${a + k}/${b}`),
        steps: [`cos²θ = 1 − ${a * a}/${h * h} = ${b * b}/${h * h}, so cos θ = ${b}/${h}.`, `tan θ = sin θ ÷ cos θ = ${a}/${b}.`],
      };
    },
    fact([
      { q: "Simplify (1 − cos²θ)/sin θ.", a: "sin θ", w: ["cos θ", "1", "tan θ"], why: "1 − cos²θ = sin²θ." },
      { q: "Simplify sec²θ − tan²θ.", a: "1", w: ["0", "sin²θ", "2"] },
      { q: "Simplify sin θ / tan θ.", a: "cos θ", w: ["sin θ", "1/cos θ", "tan θ"] },
      { q: "cosec²θ − cot²θ = ?", a: "1", w: ["0", "cos²θ", "−1"] },
    ]),
  ],
};

// ---------- Chapter 8: Compound angles ----------

const ch8: ExtraMakers = {
  "8|Addition formulae": [
    (rng) => {
      const c = rng.pick([
        { q: "sin 75°", a: "(√6 + √2)/4", w: ["(√6 − √2)/4", "(√3 + 1)/2", "√3/2 + 1/2"] },
        { q: "cos 75°", a: "(√6 − √2)/4", w: ["(√6 + √2)/4", "(√3 − 1)/2", "1/2"] },
        { q: "sin 15°", a: "(√6 − √2)/4", w: ["(√6 + √2)/4", "(√3 − 1)/2", "1/4"] },
        { q: "cos 15°", a: "(√6 + √2)/4", w: ["(√6 − √2)/4", "(√3 + 1)/4", "√3/4"] },
      ]);
      return {
        prompt: `Find the exact value of ${c.q}.`,
        options: [c.a, ...c.w] as [string, string, string, string],
        steps: ["Write the angle as 45° ± 30° and use sin(A ± B) or cos(A ± B).", `${c.q} = ${c.a}.`],
      };
    },
  ],
  "8|Multiple angles": [
    (rng) => {
      const [o, a, h] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
      return {
        prompt: `θ is acute and sin θ = ${o}/${h}. Find sin 2θ.`,
        options: options(`${2 * o * a}/${h * h}`, [`${2 * o}/${h}`, `${a * a - o * o}/${h * h}`, `${o * a}/${h * h}`], (k) => `${2 * o * a + k}/${h * h}`),
        steps: [`cos θ = ${a}/${h}.`, `sin 2θ = 2 sin θ cos θ = 2 × ${o}/${h} × ${a}/${h} = ${2 * o * a}/${h * h}.`],
      };
    },
    fact([
      { q: "cos 2θ can be written as:", a: "1 − 2sin²θ", w: ["2sin²θ − 1", "2 sin θ cos θ", "1 + 2sin²θ"] },
      { q: "tan 2θ = ?", a: "2 tan θ / (1 − tan²θ)", w: ["2 tan θ", "tan²θ − 1", "2 tan θ / (1 + tan²θ)"] },
      { q: "sin 2θ = ?", a: "2 sin θ cos θ", w: ["2 sin θ", "sin²θ − cos²θ", "sin θ + cos θ"] },
    ]),
  ],
  "8|Product formulae": [
    fact([
      { q: "2 sin A cos B = ?", a: "sin(A + B) + sin(A − B)", w: ["cos(A + B) + cos(A − B)", "sin(A + B) − sin(A − B)", "cos(A − B) − cos(A + B)"] },
      { q: "2 cos A cos B = ?", a: "cos(A + B) + cos(A − B)", w: ["cos(A + B) − cos(A − B)", "sin(A + B) + sin(A − B)", "2 cos AB"] },
      { q: "2 sin A sin B = ?", a: "cos(A − B) − cos(A + B)", w: ["cos(A + B) − cos(A − B)", "sin(A + B) + sin(A − B)", "cos(A + B) + cos(A − B)"] },
    ]),
    (rng) => {
      const a = rng.pick([3, 4, 5, 6]);
      const b = rng.pick([1, 2].filter((x) => x < a));
      return {
        prompt: `Express 2 sin ${a}x cos ${b}x as a sum.`,
        options: options(`sin ${a + b}x + sin ${a - b}x`.replace(" 1x", " x"), [`sin ${a + b}x − sin ${a - b}x`.replace(" 1x", " x"), `cos ${a + b}x + cos ${a - b}x`.replace(" 1x", " x"), `sin ${a * b}x`], (k) => `sin ${a + b + k}x + sin ${a - b}x`),
        steps: ["2 sin A cos B = sin(A + B) + sin(A − B).", `= sin ${a + b}x + sin ${a - b}x.`.replace(" 1x", " x")],
      };
    },
  ],
};

// ---------- Chapter 9: Differentiation ----------

const ch9: ExtraMakers = {
  "9|Limits": [
    (rng) => {
      const a = nonZero(rng, -5, 5);
      return {
        prompt: `Find lim (x → ${signed(a)}) of (x² − ${a * a})/(x ${a < 0 ? "+" : "−"} ${Math.abs(a)}).`,
        options: options(signed(2 * a), [signed(a), "0", "it does not exist"], (k) => signed(2 * a + k)),
        steps: [`x² − ${a * a} = (x − ${signed(a)})(x + ${signed(a)}).`.replace("− −", "+ ").replace("+ −", "− "), `Cancel and put x = ${signed(a)}: ${signed(2 * a)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(1, 9);
      const c = rng.int(2, 9);
      return {
        prompt: `Find lim (x → ∞) of (${a}x + ${b})/(${c}x − 1).`,
        options: options(frac(a, c), [frac(b, -1), "0", "∞"], (k) => frac(a + k, c)),
        steps: ["Divide top and bottom by x.", `(${a} + ${b}/x)/(${c} − 1/x) → ${frac(a, c)}.`],
      };
    },
  ],
  "9|Differentiation from first principles": [
    fact([
      { q: "From first principles, dy/dx = lim (h → 0) of:", a: "[f(x + h) − f(x)]/h", w: ["[f(x + h) + f(x)]/h", "f(x + h) − f(x)", "[f(x) − h]/x"] },
      { q: "For y = x², f(x + h) − f(x) = ?", a: "2xh + h²", w: ["h²", "2x + h", "x² + h²"] },
    ]),
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(-5, 5);
      return {
        prompt: `Using first principles for y = ${lin(a, b)}, [f(x + h) − f(x)]/h simplifies to:`,
        options: options(String(a), [`${a} + h`, String(b), `${a}x`], (k) => String(a + k)),
        steps: [`f(x + h) − f(x) = ${a}(x + h) ${b < 0 ? "−" : "+"} ${Math.abs(b)} − (${lin(a, b)}) = ${a}h.`, `÷ h = ${a}.`],
      };
    },
  ],
  "9|Derivative of a sum": [
    (rng) => {
      const a = rng.int(1, 5);
      const b = nonZero(rng, -6, 6);
      const c = nonZero(rng, -9, 9);
      const d = rng.int(-9, 9);
      return {
        prompt: `Differentiate y = ${cubic(a, b, c, d)}.`,
        options: options(quad(3 * a, 2 * b, c), [quad(3 * a, 2 * b, c + d), quad(a, b, c), quad(3 * a, b, c)], (k) => quad(3 * a, 2 * b, c + k)),
        steps: ["Differentiate term by term: d/dx(xⁿ) = nxⁿ⁻¹.", `dy/dx = ${quad(3 * a, 2 * b, c)}.`],
      };
    },
    (rng) => {
      const n = rng.int(2, 5);
      const a = rng.int(2, 6);
      return {
        prompt: `Differentiate y = ${a}x${sup(n)} + ${a}/x.`,
        options: options(`${a * n}x${sup(n - 1)} − ${a}/x²`, [`${a * n}x${sup(n - 1)} + ${a}/x²`, `${a * n}x${sup(n - 1)} − ${a}/x`, `${a}x${sup(n - 1)} − ${a}/x²`], (k) => `${a * n + k}x${sup(n - 1)} − ${a}/x²`),
        steps: [`${a}/x = ${a}x⁻¹, whose derivative is −${a}x⁻² = −${a}/x².`, `dy/dx = ${a * n}x${sup(n - 1)} − ${a}/x².`],
      };
    },
  ],
  "9|The chain rule": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -6, 6);
      const n = rng.int(3, 6);
      return {
        prompt: `Differentiate y = (${lin(a, b)})${sup(n)}.`,
        options: options(`${a * n}(${lin(a, b)})${sup(n - 1)}`, [`${n}(${lin(a, b)})${sup(n - 1)}`, `${a * n}(${lin(a, b)})${sup(n)}`, `${a}(${lin(a, b)})${sup(n - 1)}`], (k) => `${a * n + k}(${lin(a, b)})${sup(n - 1)}`),
        steps: [`Let u = ${lin(a, b)}: dy/du = ${n}u${sup(n - 1)}, du/dx = ${a}.`, `dy/dx = ${a * n}(${lin(a, b)})${sup(n - 1)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      return {
        prompt: `Differentiate y = √(x² + ${a}).`,
        options: options(`x/√(x² + ${a})`, [`1/(2√(x² + ${a}))`, `2x√(x² + ${a})`, `x/(x² + ${a})`], (k) => `${k + 1}x/√(x² + ${a})`),
        steps: [`y = (x² + ${a})^½; dy/dx = ½(x² + ${a})^−½ × 2x.`, `= x/√(x² + ${a}).`],
      };
    },
  ],
  "9|Product and quotient rules": [
    (rng) => {
      const a = nonZero(rng, -5, 5);
      return {
        prompt: `Differentiate y = x²(x ${a < 0 ? "−" : "+"} ${Math.abs(a)})${sup(2)} using the product rule, then find dy/dx at x = 1.`,
        options: options(signed(2 * (1 + a) ** 2 + 2 * (1 + a)), [signed(2 * (1 + a)), signed(2 * (1 + a) ** 2), signed((1 + a) ** 2)], (k) => signed(2 * (1 + a) ** 2 + 2 * (1 + a) + k)),
        steps: [`dy/dx = 2x(x ${a < 0 ? "−" : "+"} ${Math.abs(a)})² + x² × 2(x ${a < 0 ? "−" : "+"} ${Math.abs(a)}).`, `At x = 1: 2(${signed(1 + a)})² + 2(${signed(1 + a)}) = ${signed(2 * (1 + a) ** 2 + 2 * (1 + a))}.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 6);
      return {
        prompt: `Differentiate y = x/(x + ${a}).`,
        options: options(`${a}/(x + ${a})²`, [`1/(x + ${a})²`, `${a}/(x + ${a})`, `−${a}/(x + ${a})²`], (k) => `${a + k}/(x + ${a})²`),
        steps: [`Quotient rule: [(x + ${a}) × 1 − x × 1]/(x + ${a})².`, `= ${a}/(x + ${a})².`],
      };
    },
  ],
  "9|Implicit differentiation": [
    (rng) => {
      const r2 = rng.pick([25, 100, 169]);
      const [x, y] = r2 === 25 ? [3, 4] : r2 === 100 ? [6, 8] : [5, 12];
      return {
        prompt: `Find dy/dx for x² + y² = ${r2} at the point (${x}, ${y}).`,
        options: options(`−${frac(x, y)}`, [frac(x, y), `−${frac(y, x)}`, frac(y, x)], (k) => `−${frac(x + k, y)}`),
        steps: ["2x + 2y dy/dx = 0, so dy/dx = −x/y.", `= −${x}/${y} = −${frac(x, y)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      return {
        prompt: `Find dy/dx if xy = ${a}.`,
        options: options("−y/x", ["y/x", "−x/y", `${a}/x`], () => "1"),
        steps: ["Product rule: y + x dy/dx = 0.", "dy/dx = −y/x."],
      };
    },
  ],
  "9|Derivatives of trigonometric functions": [
    (rng) => {
      const a = rng.int(2, 6);
      const f = rng.pick(["sin", "cos"] as const);
      return {
        prompt: `Differentiate y = ${f} ${a}x.`,
        options: options(f === "sin" ? `${a} cos ${a}x` : `−${a} sin ${a}x`, [f === "sin" ? `cos ${a}x` : `${a} sin ${a}x`, f === "sin" ? `−${a} cos ${a}x` : `−sin ${a}x`, f === "sin" ? `${a} sin ${a}x` : `${a} cos ${a}x`], (k) => `${a + k} cos ${a}x`),
        steps: [f === "sin" ? "d/dx (sin u) = cos u × du/dx." : "d/dx (cos u) = −sin u × du/dx.", f === "sin" ? `= ${a} cos ${a}x.` : `= −${a} sin ${a}x.`],
      };
    },
    fact([
      { q: "d/dx (tan x) = ?", a: "sec²x", w: ["cot x", "−cosec²x", "sec x tan x"] },
      { q: "d/dx (sin²x) = ?", a: "2 sin x cos x", w: ["2 sin x", "cos²x", "−2 sin x cos x"] },
      { q: "d/dx (x sin x) = ?", a: "sin x + x cos x", w: ["x cos x", "cos x", "sin x − x cos x"] },
    ]),
  ],
  "9|Derivatives of inverse functions": [
    fact([
      { q: "If y = f⁻¹(x), then dy/dx = ?", a: "1/(dx/dy)", w: ["dx/dy", "−dx/dy", "1/x"] },
      { q: "d/dx (sin⁻¹x) = ?", a: "1/√(1 − x²)", w: ["−1/√(1 − x²)", "1/(1 + x²)", "√(1 − x²)"] },
      { q: "d/dx (tan⁻¹x) = ?", a: "1/(1 + x²)", w: ["1/√(1 − x²)", "sec²x", "−1/(1 + x²)"] },
    ]),
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      return {
        prompt: `x = ${a}y + ${b}. Find dy/dx.`,
        options: options(`1/${a}`, [String(a), `${b}/${a}`, `−1/${a}`], (k) => `1/${a + k}`),
        steps: [`dx/dy = ${a}.`, `dy/dx = 1/${a}.`],
      };
    },
  ],
  "9|Logarithmic and exponential functions": [
    (rng) => {
      const a = rng.int(2, 6);
      return {
        prompt: `Differentiate y = e^(${a}x).`,
        options: options(`${a}e^(${a}x)`, [`e^(${a}x)`, `${a}x e^(${a}x − 1)`, `e^(${a}x)/${a}`], (k) => `${a + k}e^(${a}x)`),
        steps: ["d/dx e^(kx) = k e^(kx).", `= ${a}e^(${a}x).`],
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      return {
        prompt: `Differentiate y = ln(${a}x + ${b}).`,
        options: options(`${a}/(${a}x + ${b})`, [`1/(${a}x + ${b})`, `${a}x/(${a}x + ${b})`, `ln ${a}`], (k) => `${a + k}/(${a}x + ${b})`),
        steps: ["d/dx (ln u) = (du/dx)/u.", `= ${a}/(${a}x + ${b}).`],
      };
    },
  ],
  "9|Higher derivatives": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = nonZero(rng, -6, 6);
      const c = rng.int(-9, 9);
      return {
        prompt: `Find d²y/dx² for y = ${cubic(a, b, c, 1)}.`,
        options: options(lin(6 * a, 2 * b), [quad(3 * a, 2 * b, c), lin(3 * a, 2 * b), lin(6 * a, b)], (k) => lin(6 * a, 2 * b + k)),
        steps: [`dy/dx = ${quad(3 * a, 2 * b, c)}.`, `d²y/dx² = ${lin(6 * a, 2 * b)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 4);
      return {
        prompt: `Find d²y/dx² for y = sin ${a}x.`,
        options: options(`−${a * a} sin ${a}x`, [`${a * a} sin ${a}x`, `−${a} cos ${a}x`, `−sin ${a}x`], (k) => `−${a * a + k} sin ${a}x`),
        steps: [`dy/dx = ${a} cos ${a}x.`, `d²y/dx² = −${a * a} sin ${a}x.`],
      };
    },
  ],
};

// ---------- Chapter 10: Applications of differentiation ----------

const ch10: ExtraMakers = {
  "10|Tangents and normals": [
    (rng) => {
      const a = rng.int(1, 3);
      const b = rng.int(-4, 4);
      const x0 = rng.int(-2, 3);
      const y0 = a * x0 * x0 + b * x0;
      const m = 2 * a * x0 + b;
      return {
        prompt: `Find the gradient of the tangent to y = ${quad(a, b, 0)} at x = ${signed(x0)}.`,
        options: options(signed(m), [signed(y0), signed(-m), signed(a * x0 + b)], (k) => signed(m + k)),
        steps: [`dy/dx = ${lin(2 * a, b)}.`, `At x = ${signed(x0)}: ${signed(m)}.`],
      };
    },
    (rng) => {
      const x0 = rng.int(1, 3);
      const y0 = x0 * x0;
      const m = 2 * x0;
      return {
        prompt: `Find the equation of the tangent to y = x² at ${pt(x0, y0)}.`,
        options: options(`y = ${lin(m, y0 - m * x0)}`, [`y = ${lin(m, y0)}`, `y = ${lin(m, -y0)}`, `y = ${lin(x0, y0 - x0 * x0)}`], (k) => `y = ${lin(m + k, y0 - m * x0)}`),
        steps: [`Gradient = 2x = ${m}.`, `y − ${y0} = ${m}(x − ${x0}), so y = ${lin(m, y0 - m * x0)}.`],
      };
    },
  ],
  "10|Increasing and decreasing functions": [
    (rng) => {
      const a = rng.int(1, 4);
      const h = rng.int(-4, 4);
      return {
        prompt: `For which values of x is y = ${quad(a, -2 * a * h, 1)} increasing?`,
        options: options(`x > ${signed(h)}`, [`x < ${signed(h)}`, `x > ${signed(-h || 1)}`, "all x"], (k) => `x > ${signed(h + k)}`),
        steps: [`dy/dx = ${lin(2 * a, -2 * a * h)}.`, `dy/dx > 0 when x > ${signed(h)}.`],
      };
    },
    fact([
      { q: "A function is decreasing where:", a: "dy/dx < 0", w: ["dy/dx > 0", "dy/dx = 0", "d²y/dx² > 0"] },
      { q: "y = x³ is:", a: "increasing for all x", w: ["decreasing for all x", "increasing only for x > 0", "constant"], why: "dy/dx = 3x² ≥ 0." },
    ]),
  ],
  "10|Approximations and small changes": [
    (rng) => {
      const r = rng.int(5, 20);
      const dr = rng.pick([0.1, 0.2, 0.05]);
      return {
        prompt: `The radius of a circle increases from ${r} cm to ${num(r + dr)} cm. Use δA ≈ (dA/dr)δr to estimate the increase in area (π = 3.142, 2 d.p.).`,
        options: options(`${num(2 * 3.142 * r * dr, 2)} cm²`, [`${num(3.142 * r * dr, 2)} cm²`, `${num(3.142 * dr * dr, 2)} cm²`, `${num(2 * 3.142 * r, 2)} cm²`], (k) => `${num(2 * 3.142 * r * dr + k, 2)} cm²`),
        steps: [`dA/dr = 2πr = ${num(2 * 3.142 * r, 3)}.`, `δA ≈ ${num(2 * 3.142 * r, 3)} × ${dr} = ${num(2 * 3.142 * r * dr, 2)} cm².`],
      };
    },
    (rng) => {
      const n = rng.pick([16, 25, 36, 49, 64, 81]);
      const d = rng.pick([0.1, 0.2, -0.1]);
      const r = Math.sqrt(n);
      const approx = r + d / (2 * r);
      return {
        prompt: `Use small changes to estimate √${num(n + d)} (4 d.p.).`,
        options: options(approx.toFixed(4), [(r + d / r).toFixed(4), (r + d).toFixed(4), (r + d / 2).toFixed(4)], (k) => (approx + k / 1000).toFixed(4)),
        steps: [`y = √x, dy/dx = 1/(2√x) = 1/${2 * r} at x = ${n}.`, `√${num(n + d)} ≈ ${r} + ${d}/${2 * r} = ${approx.toFixed(4)}.`],
      };
    },
  ],
  "10|Rate of change": [
    (rng) => {
      const r = rng.int(2, 10);
      const dr = rng.int(1, 4);
      return {
        prompt: `The radius of a circular ink spot grows at ${dr} mm/s. How fast is the area growing when r = ${r} mm? (Leave π in the answer.)`,
        options: options(`${2 * r * dr}π mm²/s`, [`${r * dr}π mm²/s`, `${r * r * dr}π mm²/s`, `${2 * r}π mm²/s`], (k) => `${2 * r * dr + k}π mm²/s`),
        steps: ["dA/dt = (dA/dr)(dr/dt) = 2πr × dr/dt.", `= 2π × ${r} × ${dr} = ${2 * r * dr}π mm²/s.`],
      };
    },
    (rng) => {
      const x = rng.int(2, 6);
      const dx = rng.int(1, 3);
      return {
        prompt: `The side of a cube increases at ${dx} cm/s. How fast is the volume increasing when the side is ${x} cm?`,
        options: options(`${3 * x * x * dx} cm³/s`, [`${x * x * x} cm³/s`, `${3 * x * dx} cm³/s`, `${x * x * dx} cm³/s`], (k) => `${3 * x * x * dx + k} cm³/s`),
        steps: ["dV/dt = 3x² × dx/dt.", `= 3 × ${x * x} × ${dx} = ${3 * x * x * dx} cm³/s.`],
      };
    },
  ],
  "10|Rectilinear motion": [
    (rng) => {
      const a = rng.int(1, 3);
      const b = rng.int(2, 8);
      const t = rng.int(1, 5);
      return {
        prompt: `A particle moves so that s = ${a === 1 ? "" : a}t³ − ${b}t² metres after t seconds. Find its acceleration at t = ${t} s.`,
        options: options(`${signed(6 * a * t - 2 * b)} m/s²`, [`${signed(3 * a * t * t - 2 * b * t)} m/s²`, `${signed(6 * a * t)} m/s²`, `${signed(a * t ** 3 - b * t * t)} m/s²`], (k) => `${signed(6 * a * t - 2 * b + k)} m/s²`),
        steps: [`v = ds/dt = ${3 * a}t² − ${2 * b}t.`, `a = dv/dt = ${6 * a}t − ${2 * b} = ${signed(6 * a * t - 2 * b)} m/s².`],
      };
    },
  ],
  "10|Maximum and minimum problems": [
    (rng) => {
      const a = rng.int(1, 3);
      const p = rng.int(1, 3);
      return {
        prompt: `Find the x-coordinates of the turning points of y = ${a === 1 ? "" : a}x³ − ${3 * a * p * p}x.`,
        options: options(`x = −${p} and x = ${p}`, [`x = 0 and x = ${p}`, `x = ${3 * p}`, `x = −${p * p} and x = ${p * p}`], (k) => `x = −${p + k} and x = ${p + k}`),
        steps: [`dy/dx = ${3 * a}x² − ${3 * a * p * p} = 0.`, `x² = ${p * p}, so x = ±${p}.`],
      };
    },
    (rng) => {
      const s = rng.int(4, 12) * 2;
      return {
        prompt: `Two positive numbers add up to ${s}. Find the greatest possible value of their product.`,
        options: options(String((s / 2) ** 2), [String(s * 2), String((s / 2) ** 2 - 1), String(s * s)], (k) => String((s / 2) ** 2 + k)),
        steps: [`P = x(${s} − x); dP/dx = ${s} − 2x = 0 gives x = ${s / 2}.`, `P = ${s / 2} × ${s / 2} = ${(s / 2) ** 2}.`],
      };
    },
  ],
  "10|Curve sketching": [
    (rng) => {
      const p = rng.int(1, 3);
      return {
        prompt: `y = x³ − ${3 * p * p}x. Which statement is true?`,
        options: options(`Maximum at x = −${p}, minimum at x = ${p}`, [`Minimum at x = −${p}, maximum at x = ${p}`, `Maximum at x = 0`, "No turning points"], (k) => `Maximum at x = −${p + k}`),
        steps: [`dy/dx = 3x² − ${3 * p * p} = 0 at x = ±${p}.`, `d²y/dx² = 6x: negative at x = −${p} (maximum), positive at x = ${p} (minimum).`],
      };
    },
    fact([
      { q: "A point where d²y/dx² changes sign is called a:", a: "point of inflexion", w: ["maximum point", "minimum point", "y-intercept"] },
      { q: "At a minimum point:", a: "dy/dx = 0 and d²y/dx² > 0", w: ["dy/dx = 0 and d²y/dx² < 0", "dy/dx > 0", "y = 0"] },
    ]),
  ],
};

// ---------- Chapter 11: The circle ----------

const ch11: ExtraMakers = {
  "11|Equation of a circle": [
    (rng) => {
      const h = rng.int(-5, 5);
      const k = rng.int(-5, 5);
      const r = rng.int(2, 7);
      return {
        prompt: `Write the equation of the circle with centre ${pt(h, k)} and radius ${r}.`,
        options: options(circ(h, k, r * r), [circ(-h, -k, r * r), circ(h, k, r), circ(k, h, r * r)], (j) => circ(h, k, r * r + j)),
        steps: ["(x − a)² + (y − b)² = r².", `${circ(h, k, r * r)}.`],
      };
    },
    (rng) => {
      const h = nonZero(rng, -5, 5);
      const k = nonZero(rng, -5, 5);
      const r = rng.int(2, 6);
      const c = h * h + k * k - r * r;
      return {
        prompt: `Find the centre and radius of x² + y² ${-2 * h < 0 ? "−" : "+"} ${Math.abs(2 * h)}x ${-2 * k < 0 ? "−" : "+"} ${Math.abs(2 * k)}y ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0.`.replace(" + 0 = 0", " = 0"),
        options: options(`centre ${pt(h, k)}, radius ${r}`, [`centre ${pt(-h, -k)}, radius ${r}`, `centre ${pt(h, k)}, radius ${r * r}`, `centre ${pt(2 * h, 2 * k)}, radius ${r}`], (j) => `centre ${pt(h, k)}, radius ${r + j}`),
        steps: [`Complete the square: ${circ(h, k, r * r)}.`, `Centre ${pt(h, k)}, radius ${r}.`],
      };
    },
  ],
  "11|Tangent to a circle at a point": [
    (rng) => {
      const [x, y, r] = rng.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13]]);
      const sx = rng.pick([1, -1]);
      return {
        prompt: `Find the gradient of the tangent to x² + y² = ${r * r} at ${pt(sx * x, y)}.`,
        options: options(`${sx * x > 0 ? "−" : ""}${frac(x, y)}`, [`${sx * x > 0 ? "" : "−"}${frac(x, y)}`, `${sx * x > 0 ? "" : "−"}${frac(y, x)}`, `${sx * x > 0 ? "−" : ""}${frac(y, x)}`], (k) => `−${frac(x + k, y)}`),
        steps: [`Radius gradient = ${frac(y, sx * x)}.`, `Tangent is perpendicular: gradient = ${sx * x > 0 ? "−" : ""}${frac(x, y)}.`],
      };
    },
    (rng) => {
      const [x, y, r] = rng.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10]]);
      return {
        prompt: `Find the equation of the tangent to x² + y² = ${r * r} at (${x}, ${y}).`,
        options: options(`${x}x + ${y}y = ${r * r}`, [`${y}x + ${x}y = ${r * r}`, `${x}x − ${y}y = ${r * r}`, `${x}x + ${y}y = ${r}`], (k) => `${x}x + ${y}y = ${r * r + k}`),
        steps: [`The tangent at (x₁, y₁) to x² + y² = r² is xx₁ + yy₁ = r².`, `${x}x + ${y}y = ${r * r}.`],
      };
    },
  ],
  "11|Normal to a circle": [
    fact([
      { q: "The normal to a circle at any point always passes through:", a: "the centre", w: ["the origin", "the point (1, 1)", "the highest point"] },
      { q: "The normal and the tangent at the same point of a circle are:", a: "perpendicular", w: ["parallel", "the same line", "at 45°"] },
    ]),
    (rng) => {
      const [x, y] = rng.pick([[3, 4], [4, 3], [6, 8], [5, 12]]);
      return {
        prompt: `Find the equation of the normal to x² + y² = ${x * x + y * y} at (${x}, ${y}).`,
        options: options(`y = (${frac(y, x)})x`, [`y = −(${frac(x, y)})x`, `y = (${frac(x, y)})x`, `y = (${frac(y, x)})x + ${y}`], (k) => `y = (${frac(y + k, x)})x`),
        steps: ["The normal passes through the centre (0, 0) and the point.", `Gradient = ${y}/${x}: y = (${frac(y, x)})x.`],
      };
    },
  ],
  "11|Parametric equations of a circle": [
    (rng) => {
      const r = rng.int(2, 9);
      return {
        prompt: `x = ${r} cos θ, y = ${r} sin θ. Find the Cartesian equation.`,
        options: options(`x² + y² = ${r * r}`, [`x² + y² = ${r}`, `x + y = ${r}`, `x² − y² = ${r * r}`], (k) => `x² + y² = ${r * r + k}`),
        steps: ["cos²θ + sin²θ = 1.", `(x/${r})² + (y/${r})² = 1, so x² + y² = ${r * r}.`],
      };
    },
    (rng) => {
      const h = rng.int(-4, 4);
      const k = rng.int(-4, 4);
      const r = rng.int(2, 6);
      return {
        prompt: `Write parametric equations for the circle ${circ(h, k, r * r)}.`,
        options: options(`x = ${h === 0 ? "" : `${h} + `}${r} cos θ, y = ${k === 0 ? "" : `${k} + `}${r} sin θ`, [`x = ${r} cos θ, y = ${r} sin θ`, `x = ${h === 0 ? "" : `${h} + `}${r * r} cos θ, y = ${k === 0 ? "" : `${k} + `}${r * r} sin θ`, `x = ${-h} + ${r} cos θ, y = ${-k} + ${r} sin θ`], (j) => `x = ${h + j} + ${r} cos θ, y = ${k} + ${r} sin θ`),
        steps: [`Centre ${pt(h, k)}, radius ${r}.`, `x = a + r cos θ, y = b + r sin θ.`],
      };
    },
  ],
};

export const FM2_EXTRA_B: ExtraMakers = { ...ch7, ...ch8, ...ch9, ...ch10, ...ch11 };
