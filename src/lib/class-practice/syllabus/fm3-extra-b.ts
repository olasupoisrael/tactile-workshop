// src/lib/class-practice/syllabus/fm3-extra-b.ts
// More kinds of question for SSS 3 Further Mathematics Chapters 6–11
// (integration and its uses, conic sections, correlation and regression,
// probability distributions, variance), so every section has at least three.
// SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { fixed, frac, nonZero, num, options, signed, sup } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const fac = (n: number): number => (n <= 1 ? 1 : n * fac(n - 1));
const nCr = (n: number, r: number) => Math.round(fac(n) / (fac(r) * fac(n - r)));
/** k/n as a tidy coefficient in front of a term: "x", "3x", "(1/2)x". */
const coef = (n: number, d: number, t: string) => {
  const f = frac(n, d);
  if (f === "1") return t;
  if (f === "-1") return `−${t}`;
  return f.includes("/") ? `(${f})${t}` : `${f}${t}`;
};

// ---------- Chapter 6: Integration ----------

const ch6: ExtraMakers = {
  "6|Anti-derivative": [
    fact([
      { q: "If F′(x) = f(x), then F(x) is called:", a: "an anti-derivative (integral) of f(x)", w: ["the gradient of f(x)", "the inverse of f(x)", "the limit of f(x)"] },
      { q: "Why is a constant c added when integrating?", a: "The derivative of any constant is 0, so it cannot be recovered", w: ["To make the answer bigger", "Because x is never zero", "To cancel the power"] },
      { q: "∫0 dx equals:", a: "c (a constant)", w: ["0", "x", "1"] },
    ]),
  ],
  "6|Standard integral forms": [
    (rng) => {
      const c = rng.pick([
        { f: "cos x", a: "sin x + c", w: ["−sin x + c", "cos x + c", "−cos x + c"] },
        { f: "sin x", a: "−cos x + c", w: ["cos x + c", "sin x + c", "−sin x + c"] },
        { f: "eˣ", a: "eˣ + c", w: ["xeˣ⁻¹ + c", "eˣ⁺¹ + c", "ln x + c"] },
        { f: "1/x", a: "ln |x| + c", w: ["−1/x² + c", "x⁰ + c", "1/x² + c"] },
        { f: "sec²x", a: "tan x + c", w: ["sec x + c", "−tan x + c", "sec³x/3 + c"] },
      ]);
      return {
        prompt: `Find ∫${c.f} dx.`,
        options: [c.a, ...c.w] as [string, string, string, string],
        steps: [`Differentiate the answer to check: d/dx(${c.a.replace(" + c", "")}) = ${c.f}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 9);
      const n = rng.int(2, 5);
      return {
        prompt: `Find ∫${a}/x${n === 2 ? "²" : n === 3 ? "³" : n === 4 ? "⁴" : "⁵"} dx.`,
        options: options(`${coef(-a, n - 1, `x⁻${sup(n - 1)}`)} + c`, [`${coef(a, n - 1, `x⁻${sup(n - 1)}`)} + c`, `${coef(-a, n + 1, `x⁻${sup(n + 1)}`)} + c`, `${a} ln x${sup(n)} + c`], (k) => `${coef(-a - k, n - 1, `x⁻${sup(n - 1)}`)} + c`),
        steps: [`Write as ${a}x⁻${sup(n)}.`, `Raise the power by 1 and divide by the new power −${n - 1}: ${coef(-a, n - 1, `x⁻${sup(n - 1)}`)} + c.`],
      };
    },
  ],
  "6|The integral ∫f(ax + b) dx": [
    (rng) => {
      const a = rng.int(2, 6);
      const b = nonZero(rng, -5, 5);
      const n = rng.int(2, 5);
      const inside = `(${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)})`;
      return {
        prompt: `Find ∫${inside}${sup(n)} dx.`,
        options: options(`${inside}${sup(n + 1)}/${a * (n + 1)} + c`, [`${inside}${sup(n + 1)}/${n + 1} + c`, `${a}${inside}${sup(n + 1)}/${n + 1} + c`, `${inside}${sup(n - 1)}/${a * (n - 1)} + c`], (k) => `${inside}${sup(n + 1)}/${a * (n + 1) + k} + c`),
        steps: [`∫(ax + b)ⁿ dx = (ax + b)ⁿ⁺¹ ÷ [a(n + 1)] + c.`, `Here a = ${a}, n + 1 = ${n + 1}: divide by ${a * (n + 1)}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      const f = rng.pick(["cos", "sin", "e"] as const);
      const ans = f === "cos" ? `${coef(1, a, `sin ${a}x`)} + c` : f === "sin" ? `${coef(-1, a, `cos ${a}x`)} + c` : `${coef(1, a, `e^(${a}x)`)} + c`;
      const q = f === "e" ? `e^(${a}x)` : `${f} ${a}x`;
      const w = f === "cos" ? [`${a} sin ${a}x + c`, `${coef(-1, a, `sin ${a}x`)} + c`, `sin ${a}x + c`] : f === "sin" ? [`${coef(1, a, `cos ${a}x`)} + c`, `−${a} cos ${a}x + c`, `−cos ${a}x + c`] : [`${a}e^(${a}x) + c`, `e^(${a}x) + c`, `${coef(1, a + 1, `e^(${a + 1}x)`)} + c`];
      return {
        prompt: `Find ∫${q} dx.`,
        options: options(ans, w, (k) => `${coef(1, a + k, q)} + c`),
        steps: [`The inside is ${a}x, so divide by ${a}.`, `Answer: ${ans}.`],
      };
    },
  ],
  "6|The integral ∫f′(x)/f(x) dx": [
    (rng) => {
      const a = rng.int(1, 5);
      const b = rng.int(1, 9);
      const f = a === 1 ? `x² + ${b}` : `${a}x² + ${b}`;
      return {
        prompt: `Find ∫${2 * a}x/(${f}) dx.`,
        options: options(`ln(${f}) + c`, [`${2 * a}x ln(${f}) + c`, `1/(${f}) + c`, `${2 * a} ln(${f}) + c`], (k) => `${k + 1} ln(${f}) + c`),
        steps: [`The top, ${2 * a}x, is the derivative of the bottom, ${f}.`, `∫f′(x)/f(x) dx = ln|f(x)| + c = ln(${f}) + c.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      const b = nonZero(rng, -6, 6);
      const k = rng.int(2, 5);
      const bot = `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
      return {
        prompt: `Find ∫${k}/(${bot}) dx.`,
        options: options(`${coef(k, a, `ln|${bot}|`)} + c`, [`${k} ln|${bot}| + c`, `${coef(a, k, `ln|${bot}|`)} + c`, `${coef(-k, a, `(${bot})⁻²`)} + c`], (j) => `${coef(k + j, a, `ln|${bot}|`)} + c`),
        steps: [`The derivative of ${bot} is ${a}, so write ${k} = ${frac(k, a)} × ${a}.`, `Answer: ${coef(k, a, `ln|${bot}|`)} + c.`],
      };
    },
  ],
  "6|Integration by algebraic substitution": [
    (rng) => {
      const b = rng.int(1, 9);
      const n = rng.int(2, 5);
      return {
        prompt: `Using u = x² + ${b}, find ∫2x(x² + ${b})${sup(n)} dx.`,
        options: options(`(x² + ${b})${sup(n + 1)}/${n + 1} + c`, [`(x² + ${b})${sup(n + 1)} + c`, `2x(x² + ${b})${sup(n + 1)}/${n + 1} + c`, `(x² + ${b})${sup(n - 1)}/${n - 1} + c`], (k) => `(x² + ${b})${sup(n + 1)}/${n + 1 + k} + c`),
        steps: ["du = 2x dx, so the integral becomes ∫uⁿ du.", `= u${sup(n + 1)}/${n + 1} + c = (x² + ${b})${sup(n + 1)}/${n + 1} + c.`],
      };
    },
    fact([
      { q: "To find ∫x√(x² + 1) dx, the best substitution is:", a: "u = x² + 1", w: ["u = x", "u = √x", "x = sin θ"] },
      { q: "In ∫3x²(x³ − 4)⁵ dx with u = x³ − 4, du equals:", a: "3x² dx", w: ["x² dx", "3x dx", "(x³ − 4)⁴ dx"] },
      { q: "After a substitution u = g(x), the final answer must be written in terms of:", a: "x", w: ["u", "du", "both u and x"] },
    ]),
  ],
  "6|Integration by trigonometric substitution": [
    fact([
      { q: "For ∫1/√(a² − x²) dx the usual substitution is:", a: "x = a sin θ", w: ["x = a tan θ", "x = a sec θ", "x = a + θ"] },
      { q: "For ∫1/(a² + x²) dx the usual substitution is:", a: "x = a tan θ", w: ["x = a sin θ", "x = a cos θ", "x = θ²"] },
      { q: "With x = 3 sin θ, √(9 − x²) becomes:", a: "3 cos θ", w: ["3 sin θ", "9 cos θ", "cos θ"], why: "9 − 9 sin²θ = 9 cos²θ." },
      { q: "With x = 2 tan θ, 4 + x² becomes:", a: "4 sec²θ", w: ["4 tan²θ", "2 sec θ", "4 cos²θ"], why: "4 + 4 tan²θ = 4(1 + tan²θ) = 4 sec²θ." },
    ]),
    (rng) => {
      const a = rng.int(2, 6);
      return {
        prompt: `Find ∫1/(${a * a} + x²) dx.`,
        options: options(`(1/${a}) tan⁻¹(x/${a}) + c`, [`tan⁻¹(x/${a}) + c`, `${a} tan⁻¹(x/${a}) + c`, `(1/${a}) sin⁻¹(x/${a}) + c`], (k) => `(1/${a + k}) tan⁻¹(x/${a}) + c`),
        steps: [`Put x = ${a} tan θ, dx = ${a} sec²θ dθ; ${a * a} + x² = ${a * a} sec²θ.`, `Integral = ∫(1/${a}) dθ = θ/${a} + c = (1/${a}) tan⁻¹(x/${a}) + c.`],
      };
    },
  ],
  "6|Powers of sine and cosine": [
    fact([
      { q: "To integrate sin²x, first write it as:", a: "½(1 − cos 2x)", w: ["½(1 + cos 2x)", "1 − cos²x only", "2 sin x cos x"] },
      { q: "To integrate cos²x, first write it as:", a: "½(1 + cos 2x)", w: ["½(1 − cos 2x)", "sin 2x", "1 + sin²x"] },
      { q: "∫sin x cos x dx equals:", a: "½ sin²x + c", w: ["sin²x + c", "cos²x + c", "−sin x cos x + c"], why: "Let u = sin x, du = cos x dx: ∫u du = ½u²." },
    ]),
    (rng) => {
      const n = rng.int(2, 5);
      return {
        prompt: `Find ∫sin${sup(n)}x cos x dx.`,
        options: options(`sin${sup(n + 1)}x/${n + 1} + c`, [`cos${sup(n + 1)}x/${n + 1} + c`, `−sin${sup(n + 1)}x/${n + 1} + c`, `sin${sup(n - 1)}x/${n - 1} + c`], (k) => `sin${sup(n + 1)}x/${n + 1 + k} + c`),
        steps: ["Let u = sin x, so du = cos x dx.", `∫u${sup(n)} du = u${sup(n + 1)}/${n + 1} + c = sin${sup(n + 1)}x/${n + 1} + c.`],
      };
    },
  ],
  "6|Integration by parts": [
    (rng) => {
      const a = rng.int(2, 5);
      return {
        prompt: `Find ∫x e^(${a}x) dx.`,
        options: options(`(x/${a})e^(${a}x) − (1/${a * a})e^(${a}x) + c`, [`(x/${a})e^(${a}x) + (1/${a * a})e^(${a}x) + c`, `x e^(${a}x) − e^(${a}x) + c`, `(x²/2)e^(${a}x) + c`], (k) => `(x/${a})e^(${a}x) − (1/${a * a + k})e^(${a}x) + c`),
        steps: [`u = x, dv = e^(${a}x) dx, so du = dx and v = (1/${a})e^(${a}x).`, `uv − ∫v du = (x/${a})e^(${a}x) − (1/${a})∫e^(${a}x) dx = (x/${a})e^(${a}x) − (1/${a * a})e^(${a}x) + c.`],
      };
    },
    fact([
      { q: "The integration by parts formula is:", a: "∫u dv = uv − ∫v du", w: ["∫u dv = uv + ∫v du", "∫u dv = u′v′", "∫u dv = ∫u ∫dv"] },
      { q: "In ∫x ln x dx, choose u =", a: "ln x", w: ["x", "x ln x", "1"], why: "ln x is easy to differentiate but hard to integrate." },
      { q: "In ∫x sin x dx, choose u =", a: "x", w: ["sin x", "cos x", "x sin x"], why: "Differentiating x makes it simpler (1)." },
      { q: "∫ln x dx equals:", a: "x ln x − x + c", w: ["1/x + c", "x ln x + c", "ln x/x + c"] },
    ]),
  ],
  "6|Integration by partial fractions": [
    (rng) => {
      const p = rng.int(1, 5);
      return {
        prompt: `Find ∫${2 * p}/(x² − ${p * p}) dx.`,
        options: options(`ln|(x − ${p})/(x + ${p})| + c`, [`ln|(x + ${p})/(x − ${p})| + c`, `ln|x² − ${p * p}| + c`, `${2 * p} ln|x² − ${p * p}| + c`], (k) => `${k + 1} ln|(x − ${p})/(x + ${p})| + c`),
        steps: [`${2 * p}/(x² − ${p * p}) = 1/(x − ${p}) − 1/(x + ${p}).`, `Integrate: ln|x − ${p}| − ln|x + ${p}| = ln|(x − ${p})/(x + ${p})| + c.`],
      };
    },
    (rng) => {
      const p = rng.int(1, 4);
      const q = p + rng.int(1, 4);
      // 1/((x+p)(x+q)) = (1/(q−p))[1/(x+p) − 1/(x+q)]
      const d = q - p;
      return {
        prompt: `Find ∫1/((x + ${p})(x + ${q})) dx.`,
        options: options(`${d === 1 ? "" : `(1/${d}) `}ln|(x + ${p})/(x + ${q})| + c`, [`${d === 1 ? "" : `(1/${d}) `}ln|(x + ${q})/(x + ${p})| + c`, `ln|(x + ${p})(x + ${q})| + c`, `${d + 1} ln|(x + ${p})/(x + ${q})| + c`], (k) => `(1/${d + k}) ln|(x + ${p})/(x + ${q})| + c`),
        steps: [`Partial fractions: ${d === 1 ? "" : `(1/${d})`}[1/(x + ${p}) − 1/(x + ${q})].`, `Integrate each part as a log and combine.`],
      };
    },
  ],
};

// ---------- Chapter 7: Application of integration ----------

const ch7: ExtraMakers = {
  "7|The area under a curve": [
    (rng) => {
      const k = rng.int(1, 4) * 3;
      const b = rng.int(1, 3);
      // ∫0..b kx² dx = k b³/3
      return {
        prompt: `Find the area between y = ${k}x², the x-axis and the lines x = 0 and x = ${b}.`,
        options: options(`${(k * b ** 3) / 3} square units`, [`${k * b ** 3} square units`, `${k * b * b} square units`, `${(k * b * b) / 2} square units`], (j) => `${(k * b ** 3) / 3 + j} square units`),
        steps: [`Area = ∫ ${k}x² dx from x = 0 to x = ${b} = [${k / 3}x³] from 0 to ${b}.`, `= ${k / 3} × ${b ** 3} = ${(k * b ** 3) / 3}.`],
      };
    },
    (rng) => {
      const r = rng.int(2, 5);
      // y = r²−x² between −r and r: area = 4r³/3
      const area = (4 * r ** 3) / 3;
      return {
        prompt: `Find the area enclosed by y = ${r * r} − x² and the x-axis.`,
        options: options(`${frac(4 * r ** 3, 3)} square units`, [`${frac(2 * r ** 3, 3)} square units`, `${2 * r ** 3} square units`, `${r ** 3} square units`], (k) => `${num(area + k, 2)} square units`),
        steps: [`The curve meets the x-axis at x = ±${r}.`, `Area = ∫ (${r * r} − x²) dx from −${r} to ${r} = 2(${r ** 3} − ${frac(r ** 3, 3)}) = ${frac(4 * r ** 3, 3)}.`],
      };
    },
  ],
  "7|Properties of definite integral": [
    fact([
      { q: "∫ₐᵃ f(x) dx equals:", a: "0", w: ["f(a)", "a", "1"] },
      { q: "Swapping the limits of a definite integral:", a: "changes its sign", w: ["leaves it unchanged", "doubles it", "makes it zero"] },
      { q: "∫ₐᵇ f(x) dx + ∫ᵇᶜ f(x) dx equals:", a: "∫ₐᶜ f(x) dx", w: ["∫ₐᵇ f(x) dx", "0", "∫ᵇᶜ f(x) dx"] },
      { q: "For an odd function f, ∫₋ₐᵃ f(x) dx equals:", a: "0", w: ["2∫₀ᵃ f(x) dx", "f(a)", "a"] },
    ]),
    (rng) => {
      const p = rng.int(2, 9);
      const q = rng.int(2, 9);
      return {
        prompt: `∫₀² f(x) dx = ${p} and ∫₂⁵ f(x) dx = ${q}. Find ∫₀⁵ f(x) dx.`,
        options: options(String(p + q), [String(Math.abs(p - q)), String(p * q), String(q)], (k) => String(p + q + k)),
        steps: ["Integrals over joined intervals add.", `${p} + ${q} = ${p + q}.`],
      };
    },
  ],
  "7|Application to kinematics": [
    (rng) => {
      const a = rng.int(2, 6);
      const u = rng.int(0, 5);
      const t = rng.int(2, 5);
      // v = u + at, s = ut + ½at²
      const s = u * t + (a * t * t) / 2;
      return {
        prompt: `A particle's velocity is v = ${u === 0 ? "" : `${u} + `}${a}t m/s. Find the distance it travels in the first ${t} s.`,
        options: options(`${s} m`, [`${u + a * t} m`, `${u * t + a * t * t} m`, `${a * t} m`], (k) => `${s + k} m`),
        steps: [`s = ∫ (${u === 0 ? "" : `${u} + `}${a}t) dt from 0 to ${t} = [${u === 0 ? "" : `${u}t + `}${coef(a, 2, "t²")}] from 0 to ${t}.`, `= ${s} m.`],
      };
    },
    (rng) => {
      const k = rng.int(2, 4);
      const t = rng.int(1, 3);
      // a = 6kt, v(0)=0 → v = 3k t²
      return {
        prompt: `A particle starts from rest with acceleration a = ${6 * k}t m/s². Find its velocity at t = ${t} s.`,
        options: options(`${3 * k * t * t} m/s`, [`${6 * k * t} m/s`, `${6 * k * t * t} m/s`, `${k * t ** 3} m/s`], (j) => `${3 * k * t * t + j} m/s`),
        steps: [`v = ∫${6 * k}t dt = ${3 * k}t² + c; at rest at t = 0, so c = 0.`, `v = ${3 * k} × ${t * t} = ${3 * k * t * t} m/s.`],
      };
    },
  ],
  "7|Volume of solid of revolution": [
    (rng) => {
      const h = rng.int(1, 4);
      // y = x from 0 to h rotated: V = πh³/3
      return {
        prompt: `The line y = x from x = 0 to x = ${h} is rotated once about the x-axis. Find the volume (in terms of π).`,
        options: options(`${frac(h ** 3, 3)}π`, [`${h ** 3}π`, `${frac(h * h, 2)}π`, `${frac(h ** 3, 2)}π`], (k) => `${frac(h ** 3 + 3 * k, 3)}π`),
        steps: [`V = π∫y² dx = π∫ x² dx from 0 to ${h}.`, `= π × ${h ** 3}/3 = ${frac(h ** 3, 3)}π (a cone).`],
      };
    },
    fact([
      { q: "The volume when y = f(x) from x = a to x = b is rotated about the x-axis is:", a: "π∫ₐᵇ y² dx", w: ["2π∫ₐᵇ y dx", "∫ₐᵇ y² dx", "π∫ₐᵇ y dx"] },
      { q: "Rotating y = r (a constant) from x = 0 to x = h about the x-axis gives a:", a: "cylinder", w: ["cone", "sphere", "hemisphere"] },
      { q: "Rotating the semicircle y = √(r² − x²) about the x-axis gives a:", a: "sphere", w: ["cylinder", "cone", "circle"] },
    ]),
  ],
  "7|Approximate integration": [
    fact([
      { q: "The trapezium rule joins neighbouring points on the curve with:", a: "straight lines", w: ["parabolas", "circles", "tangents"] },
      { q: "Simpson's rule needs the number of strips to be:", a: "even", w: ["odd", "prime", "exactly 3"] },
      { q: "Using more strips in the trapezium rule usually makes the answer:", a: "more accurate", w: ["less accurate", "exactly zero", "negative"] },
    ]),
  ],
};

// ---------- Chapter 8: Conic sections ----------

const ch8: ExtraMakers = {
  "8|The parabola": [
    (rng) => {
      const a = rng.int(1, 6);
      return {
        prompt: `Find the focus and directrix of the parabola y² = ${4 * a}x.`,
        options: options(`focus (${a}, 0), directrix x = −${a}`, [`focus (0, ${a}), directrix y = −${a}`, `focus (${4 * a}, 0), directrix x = −${4 * a}`, `focus (−${a}, 0), directrix x = ${a}`], (k) => `focus (${a + k}, 0), directrix x = −${a + k}`),
        steps: [`Compare with y² = 4ax: 4a = ${4 * a}, so a = ${a}.`, `Focus (a, 0) = (${a}, 0); directrix x = −${a}.`],
      };
    },
    (rng) => {
      const a = rng.int(1, 5);
      return {
        prompt: `Find the length of the latus rectum of the parabola x² = ${4 * a}y.`,
        options: options(String(4 * a), [String(a), String(2 * a), String(8 * a)], (k) => String(4 * a + k)),
        steps: [`x² = 4ay with a = ${a}.`, `Latus rectum = 4a = ${4 * a}.`],
      };
    },
  ],
  "8|The ellipse": [
    (rng) => {
      const [b, c, a] = rng.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]);
      return {
        prompt: `Find the foci of the ellipse x²/${a * a} + y²/${b * b} = 1.`,
        options: options(`(±${c}, 0)`, [`(0, ±${c})`, `(±${a}, 0)`, `(±${b}, 0)`], (k) => `(±${c + k}, 0)`),
        steps: [`c² = a² − b² = ${a * a} − ${b * b} = ${c * c}.`, `c = ${c}, so the foci are (±${c}, 0).`],
      };
    },
    (rng) => {
      const [b, c, a] = rng.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]);
      return {
        prompt: `Find the eccentricity of the ellipse x²/${a * a} + y²/${b * b} = 1.`,
        options: options(frac(c, a), [frac(b, a), frac(a, c), frac(c, b)], (k) => frac(c, a + k)),
        steps: [`c = √(${a * a} − ${b * b}) = ${c}.`, `e = c/a = ${frac(c, a)} (less than 1 for an ellipse).`],
      };
    },
  ],
  "8|The hyperbola": [
    (rng) => {
      const [a, b, c] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10]]);
      return {
        prompt: `Find the foci of the hyperbola x²/${a * a} − y²/${b * b} = 1.`,
        options: options(`(±${c}, 0)`, [`(0, ±${c})`, `(±${a}, 0)`, `(±${Math.round(Math.sqrt(Math.abs(a * a - b * b)) * 100) / 100}, 0)`], (k) => `(±${c + k}, 0)`),
        steps: [`For a hyperbola c² = a² + b² = ${a * a} + ${b * b} = ${c * c}.`, `c = ${c}: foci (±${c}, 0).`],
      };
    },
    (rng) => {
      const a = rng.int(2, 6);
      let b = rng.int(2, 6);
      if (b === a) b += 1;
      return {
        prompt: `Find the equations of the asymptotes of x²/${a * a} − y²/${b * b} = 1.`,
        options: options(`y = ±${coefFrac(b, a)}x`, [`y = ±${coefFrac(a, b)}x`, `y = ±${coefFrac(b * b, a * a)}x`, `x = ±${a}`], (k) => `y = ±${coefFrac(b + k, a)}x`),
        steps: ["For x²/a² − y²/b² = 1 the asymptotes are y = ±(b/a)x.", `b/a = ${frac(b, a)}: y = ±${coefFrac(b, a)}x.`],
      };
    },
  ],
};
function coefFrac(n: number, d: number) {
  const f = frac(n, d);
  return f.includes("/") ? `(${f})` : f;
}

// ---------- Chapter 9: Correlation and regression ----------

const ch9: ExtraMakers = {
  "9|Bivariate data": [
    fact([
      { q: "Bivariate data is data that has:", a: "two variables measured on each item", w: ["two items only", "one variable measured twice", "two modes"] },
      { q: "Which pair is an example of bivariate data?", a: "height and weight of each pupil", w: ["heights of pupils only", "scores in one test", "number of boys in a class"] },
      { q: "In bivariate data, the variable we control or choose is the:", a: "independent variable", w: ["dependent variable", "residual", "mode"] },
    ]),
    (rng) => {
      const xs = [1, 2, 3, 4, 5].map((x) => x + rng.int(0, 3));
      const ys = xs.map((x) => 2 * x + rng.int(0, 4));
      const mx = xs.reduce((s, v) => s + v, 0) / 5;
      const my = ys.reduce((s, v) => s + v, 0) / 5;
      return {
        prompt: `For the pairs (x, y): ${xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ")}, find the mean point (x̄, ȳ).`,
        options: options(`(${num(mx, 2)}, ${num(my, 2)})`, [`(${num(my, 2)}, ${num(mx, 2)})`, `(${xs[2]}, ${ys[2]})`, `(${num(mx + 1, 2)}, ${num(my, 2)})`], (k) => `(${num(mx, 2)}, ${num(my + k, 2)})`),
        steps: [`x̄ = (${xs.join(" + ")}) ÷ 5 = ${num(mx, 2)}.`, `ȳ = (${ys.join(" + ")}) ÷ 5 = ${num(my, 2)}. The regression line passes through this point.`],
      };
    },
  ],
  "9|Scatter diagram and regression line": [
    (rng) => {
      const m = nonZero(rng, -4, 5);
      const c = rng.int(-5, 9);
      const x = rng.int(2, 10);
      return {
        prompt: `The regression line of y on x is y = ${m === 1 ? "" : m === -1 ? "−" : signed(m)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}. Estimate y when x = ${x}.`,
        options: options(signed(m * x + c), [signed(m * x - c), signed(m + x + c), signed((x - c) / m)], (k) => signed(m * x + c + k)),
        steps: [`Put x = ${x} into the line.`, `y = ${signed(m)} × ${x} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${signed(m * x + c)}.`],
      };
    },
    fact([
      { q: "Points on a scatter diagram rising from left to right show:", a: "positive correlation", w: ["negative correlation", "no correlation", "perfect zero"] },
      { q: "The line of best fit should pass through:", a: "the mean point (x̄, ȳ)", w: ["the origin always", "the highest point", "the first point"] },
      { q: "Using a regression line to predict far outside the data range is called:", a: "extrapolation (unreliable)", w: ["interpolation", "correlation", "ranking"] },
    ]),
  ],
  "9|Correlation coefficient": [
    fact([
      { q: "The product-moment correlation coefficient r always lies between:", a: "−1 and 1", w: ["0 and 1", "−∞ and ∞", "0 and 100"] },
      { q: "r = −0.95 shows:", a: "strong negative correlation", w: ["weak positive correlation", "no correlation", "strong positive correlation"] },
      { q: "r = 0.1 shows:", a: "very weak (almost no) correlation", w: ["strong positive correlation", "perfect correlation", "strong negative correlation"] },
      { q: "If all points lie exactly on a line sloping down, r =", a: "−1", w: ["0", "1", "−0.5"] },
    ]),
    (rng) => {
      const sx = rng.pick([4, 5, 6, 8]);
      const sy = rng.pick([5, 6, 8, 10]);
      const sxy = rng.int(5, sx * sy - 1) * rng.pick([1, -1]);
      const r = sxy / (sx * sy);
      return {
        prompt: `Sxy = ${sxy}, Sxx = ${sx * sx}, Syy = ${sy * sy}. Find r to 2 d.p.`,
        options: options(fixed(r, 2), [fixed(sxy / (sx * sx), 2), fixed(sxy / (sy * sy), 2), fixed(sxy / (sx + sy), 2)], (k) => fixed(r - k / 100, 2)),
        steps: ["r = Sxy ÷ √(Sxx × Syy).", `= ${sxy} ÷ (${sx} × ${sy}) = ${fixed(r, 2)}.`],
      };
    },
  ],
  "9|Rank correlation": [
    (rng) => {
      const n = rng.pick([5, 6, 8, 10]);
      const sd2 = rng.int(2, (n * (n * n - 1)) / 6 - 2);
      const rho = 1 - (6 * sd2) / (n * (n * n - 1));
      return {
        prompt: `For ${n} pairs of ranks, Σd² = ${sd2}. Find Spearman's rank correlation coefficient to 2 d.p.`,
        options: options(fixed(rho, 2), [fixed((6 * sd2) / (n * (n * n - 1)), 2), fixed(1 - sd2 / (n * (n * n - 1)), 2), fixed(1 - (6 * sd2) / (n * n), 2)], (k) => fixed(rho - k / 100, 2)),
        steps: ["ρ = 1 − 6Σd² ÷ [n(n² − 1)].", `= 1 − ${6 * sd2} ÷ ${n * (n * n - 1)} = ${fixed(rho, 2)}.`],
      };
    },
    fact([
      { q: "In Spearman's formula, d is the:", a: "difference between the two ranks of each item", w: ["difference between raw scores", "deviation from the mean", "number of items"] },
      { q: "If two judges rank items in exactly the same order, the rank correlation is:", a: "1", w: ["0", "−1", "6"] },
      { q: "If two judges rank items in exactly opposite orders, the rank correlation is:", a: "−1", w: ["0", "1", "0.5"] },
    ]),
  ],
  "9|Data with tied ranks": [
    (rng) => {
      const start = rng.int(1, 6);
      const k = rng.int(2, 3);
      const ranks = Array.from({ length: k }, (_, i) => start + i);
      const avg = ranks.reduce((s, v) => s + v, 0) / k;
      return {
        prompt: `${k === 2 ? "Two" : "Three"} pupils tie for position ${start} in a test. What rank does each get?`,
        options: options(num(avg, 2), [String(start), String(start + k - 1), num(avg + 0.5, 2)], (j) => num(avg + j, 2)),
        steps: [`They share positions ${ranks.join(", ")}.`, `Each gets the mean: (${ranks.join(" + ")}) ÷ ${k} = ${num(avg, 2)}.`],
      };
    },
    (rng) => {
      const a = rng.int(50, 70);
      const scores = [a + 12, a + 5, a + 5, a, a - 4];
      return {
        prompt: `Rank these scores from highest (rank 1): ${scores.join(", ")}. What ranks do the two scores of ${a + 5} get?`,
        options: options("2.5 each", ["2 each", "3 each", "2 and 3"], (k) => `${2.5 + k} each`),
        steps: [`${a + 12} is rank 1; the two ${a + 5}s take positions 2 and 3.`, "Each gets (2 + 3) ÷ 2 = 2.5; the next score is rank 4."],
      };
    },
  ],
};

// ---------- Chapter 10: Probability distributions ----------

const POIS: Record<number, number> = { 1: 0.3679, 2: 0.1353, 3: 0.0498 };

const ch10: ExtraMakers = {
  "10|Probability distributions": [
    (rng) => {
      const p = [rng.int(1, 3), rng.int(1, 3), rng.int(1, 3)];
      const sum = p[0] + p[1] + p[2];
      const k = sum + rng.int(1, 4);
      return {
        prompt: `X takes values 1, 2, 3, 4 with P(X = x) = ${p[0]}k, ${p[1]}k, ${p[2]}k and ${k - sum}k. Find k.`,
        options: options(frac(1, k), [frac(1, sum), String(k), frac(1, k - sum)], (j) => frac(1, k + j)),
        steps: ["Probabilities add up to 1.", `${k}k = 1, so k = ${frac(1, k)}.`],
      };
    },
    fact([
      { q: "For any discrete probability distribution, ΣP(X = x) equals:", a: "1", w: ["0", "the mean", "n"] },
      { q: "Which cannot be a probability?", a: "1.2", w: ["0", "0.5", "1"] },
      { q: "A random variable that can only take separate values (0, 1, 2, …) is:", a: "discrete", w: ["continuous", "normal", "constant"] },
    ]),
  ],
  "10|The binomial distribution": [
    (rng) => {
      const n = rng.int(3, 6);
      const p = rng.pick([0.5, 0.2, 0.4]);
      const pr = Math.pow(1 - p, n);
      return {
        prompt: `X ~ B(${n}, ${p}). Find P(X = 0) to 4 d.p.`,
        options: options(fixed(pr, 4), [fixed(Math.pow(p, n), 4), fixed(1 - pr, 4), fixed(n * p * Math.pow(1 - p, n - 1), 4)], (k) => fixed(pr + k / 1000, 4)),
        steps: [`P(X = 0) = q${sup(n)} with q = ${num(1 - p)}.`, `${num(1 - p)}${sup(n)} = ${fixed(pr, 4)}.`],
      };
    },
    fact([
      { q: "Which is NOT a condition for a binomial distribution?", a: "The probability of success changes each trial", w: ["A fixed number of trials", "Only two outcomes per trial", "Independent trials"] },
      { q: "In B(n, p), q stands for:", a: "1 − p, the probability of failure", w: ["the number of trials", "the mean", "p²"] },
      { q: "P(X = r) for B(n, p) is:", a: "ⁿCᵣ pʳ qⁿ⁻ʳ", w: ["ⁿPᵣ pʳ qⁿ⁻ʳ", "pʳ qʳ", "ⁿCᵣ pⁿ qʳ"] },
    ]),
  ],
  "10|Poisson distribution": [
    (rng) => {
      const l = rng.int(1, 3);
      const e = POIS[l];
      const p1 = e * l;
      return {
        prompt: `X ~ Po(${l}). Find P(X = 1) to 4 d.p. (e⁻${sup(l)} = ${e})`,
        options: options(fixed(p1, 4), [fixed(e, 4), fixed(1 - e, 4), fixed((e * l * l) / 2, 4)], (k) => fixed(p1 + k / 1000, 4)),
        steps: ["P(X = r) = e⁻ᵐ mʳ ÷ r!.", `${e} × ${l} ÷ 1 = ${fixed(p1, 4)}.`],
      };
    },
    (rng) => {
      const l = rng.int(1, 3);
      const e = POIS[l];
      return {
        prompt: `X ~ Po(${l}). Find P(X ≥ 1) to 4 d.p. (e⁻${sup(l)} = ${e})`,
        options: options(fixed(1 - e, 4), [fixed(e, 4), fixed(e * l, 4), fixed(1 - e * l, 4)], (k) => fixed(1 - e - k / 1000, 4)),
        steps: ["P(X ≥ 1) = 1 − P(X = 0).", `1 − ${e} = ${fixed(1 - e, 4)}.`],
      };
    },
  ],
  "10|Normal distribution": [
    fact([
      { q: "The normal curve is symmetric about its:", a: "mean", w: ["mode only at 0", "standard deviation", "variance"] },
      { q: "About what percentage of a normal distribution lies within one standard deviation of the mean?", a: "68%", w: ["50%", "95%", "99.7%"] },
      { q: "The total area under a normal curve is:", a: "1", w: ["0.5", "100", "μ"] },
      { q: "For a normal distribution, mean, median and mode are:", a: "all equal", w: ["all different", "mean > median > mode", "mode is zero"] },
    ]),
    (rng) => {
      const phi = rng.pick([0.8413, 0.9772, 0.9332, 0.6915]);
      return {
        prompt: `Z is standard normal and P(Z < a) = ${phi}. Find P(Z > −a).`,
        options: options(String(phi), [fixed(1 - phi, 4), fixed(2 * phi - 1, 4), "0.5"], (k) => fixed(phi - k / 100, 4)),
        steps: ["By symmetry, P(Z > −a) = P(Z < a).", `= ${phi}.`],
      };
    },
  ],
  "10|Z-scores": [
    (rng) => {
      const mu = rng.int(40, 70);
      const sd = rng.pick([4, 5, 8, 10]);
      const z = rng.pick([-2, -1.5, -1, 0.5, 1, 1.5, 2]);
      const x = mu + z * sd;
      return {
        prompt: `X ~ N(${mu}, ${sd * sd}). A value has z-score ${signed(z)}. Find the value.`,
        options: options(num(x), [num(mu + z * sd * sd), num(mu - z * sd), num(z * sd)], (k) => num(x + k)),
        steps: ["x = μ + zσ.", `${mu} ${z < 0 ? "−" : "+"} ${Math.abs(z)} × ${sd} = ${num(x)}.`],
      };
    },
    (rng) => {
      const mu = rng.int(50, 70);
      const sa = rng.pick([5, 10]);
      const sb = rng.pick([4, 8]);
      const a = mu + 2 * sa;
      const b = mu + rng.pick([1, 3]) * sb;
      const za = (a - mu) / sa;
      const zb = (b - mu) / sb;
      const better = za > zb ? "Maths" : "English";
      return {
        prompt: `Both tests have mean ${mu}. Maths has SD ${sa}, English has SD ${sb}. Bola scored ${a} in Maths and ${b} in English. In which did Bola do better relative to the class?`,
        options: options(better, [better === "Maths" ? "English" : "Maths", "the same in both", "cannot tell without the pass mark"], (k) => `${better} by ${k}`),
        steps: [`z (Maths) = (${a} − ${mu}) ÷ ${sa} = ${num(za, 2)}; z (English) = (${b} − ${mu}) ÷ ${sb} = ${num(zb, 2)}.`, `The higher z-score is ${better}.`],
      };
    },
  ],
};

// ---------- Chapter 11: Variance ----------

const ch11: ExtraMakers = {
  "11|Probability distribution functions": [
    (rng) => {
      const xs = [0, 1, 2];
      const ps = rng.pick([[0.2, 0.5, 0.3], [0.1, 0.6, 0.3], [0.3, 0.3, 0.4], [0.25, 0.5, 0.25]]);
      const ex = xs.reduce((s, x, i) => s + x * ps[i], 0);
      return {
        prompt: `X takes 0, 1, 2 with probabilities ${ps.join(", ")}. Find E(X).`,
        options: options(num(ex, 2), [num(ps[1], 2), "1", num(ex + 0.5, 2)], (k) => num(ex + k / 10, 2)),
        steps: ["E(X) = Σx P(X = x).", `0 × ${ps[0]} + 1 × ${ps[1]} + 2 × ${ps[2]} = ${num(ex, 2)}.`],
      };
    },
    fact([
      { q: "Var(X) can be found from:", a: "E(X²) − [E(X)]²", w: ["E(X) − E(X²)", "[E(X)]² only", "E(X)²/n"] },
      { q: "The standard deviation of X is:", a: "the square root of Var(X)", w: ["Var(X) squared", "E(X) ÷ 2", "Var(X) ÷ n"] },
      { q: "The variance of a random variable can never be:", a: "negative", w: ["zero", "a fraction", "bigger than 1"] },
    ]),
  ],
  "11|Expected value of a random experiment": [
    (rng) => {
      const win = rng.int(2, 10) * 100;
      const cost = rng.int(1, 5) * 50;
      const n = rng.pick([4, 5, 10]);
      const ev = win / n - cost;
      return {
        prompt: `A game costs ₦${cost} to play. You win ₦${win} with probability 1/${n}, otherwise nothing. Find the expected gain per game.`,
        options: options(`₦${num(ev, 2)}`, [`₦${num(win / n, 2)}`, `₦${num(win - cost, 2)}`, `₦${num(-ev, 2)}`], (k) => `₦${num(ev + 10 * k, 2)}`),
        steps: [`Expected winnings = ${win} × 1/${n} = ${num(win / n, 2)}.`, `Expected gain = ${num(win / n, 2)} − ${cost} = ${num(ev, 2)}.`],
      };
    },
    (rng) => {
      const faces = rng.pick([4, 6, 8]);
      const ev = (faces + 1) / 2;
      return {
        prompt: `A fair die numbered 1 to ${faces} is thrown. Find the expected score.`,
        options: options(num(ev, 2), [num(faces / 2, 2), String(faces), num(faces + 1, 2)], (k) => num(ev + k, 2)),
        steps: [`E(X) = (1 + 2 + … + ${faces}) ÷ ${faces}.`, `= ${(faces * (faces + 1)) / 2} ÷ ${faces} = ${num(ev, 2)}.`],
      };
    },
  ],
  "11|The binomial probability distribution function": [
    (rng) => {
      const n = rng.int(3, 6);
      const r = rng.int(1, n - 1);
      const p = rng.pick([0.5, 0.3, 0.4]);
      const pr = nCr(n, r) * Math.pow(p, r) * Math.pow(1 - p, n - r);
      return {
        prompt: `X ~ B(${n}, ${p}). Find P(X = ${r}) to 4 d.p.`,
        options: options(fixed(pr, 4), [fixed(Math.pow(p, r) * Math.pow(1 - p, n - r), 4), fixed(nCr(n, r) * Math.pow(p, n - r) * Math.pow(1 - p, r), 4), fixed(nCr(n, r) * Math.pow(p, r), 4)], (k) => fixed(pr + k / 1000, 4)),
        steps: [`P(X = ${r}) = ${n}C${r} × ${p}${sup(r)} × ${num(1 - p)}${sup(n - r)}.`, `= ${nCr(n, r)} × ${num(Math.pow(p, r), 6)} × ${num(Math.pow(1 - p, n - r), 6)} = ${fixed(pr, 4)}.`],
      };
    },
    (rng) => {
      const n = rng.pick([10, 20, 25, 50]);
      const p = rng.pick([0.2, 0.4, 0.5]);
      const sd = Math.sqrt(n * p * (1 - p));
      return {
        prompt: `X ~ B(${n}, ${p}). Find the standard deviation of X to 2 d.p.`,
        options: options(fixed(sd, 2), [fixed(n * p * (1 - p), 2), fixed(n * p, 2), fixed(Math.sqrt(n * p), 2)], (k) => fixed(sd + k / 10, 2)),
        steps: [`Var = npq = ${n} × ${p} × ${num(1 - p)} = ${num(n * p * (1 - p), 2)}.`, `SD = √${num(n * p * (1 - p), 2)} = ${fixed(sd, 2)}.`],
      };
    },
  ],
  "11|The Poisson probability distribution function": [
    (rng) => {
      const l = rng.int(2, 9);
      return {
        prompt: `X ~ Po(${l}). Find the mean and the variance of X.`,
        options: options(`mean ${l}, variance ${l}`, [`mean ${l}, variance ${l * l}`, `mean ${l}, variance √${l}`, `mean ${l * l}, variance ${l}`], (k) => `mean ${l}, variance ${l + k}`),
        steps: ["For a Poisson distribution, mean = variance = λ.", `Both are ${l}.`],
      };
    },
    (rng) => {
      const l = rng.int(1, 3);
      const e = POIS[l];
      const p2 = (e * l * l) / 2;
      return {
        prompt: `Calls arrive at an average of ${l} per minute (Poisson). Find the probability of exactly 2 calls in a minute, to 4 d.p. (e⁻${sup(l)} = ${e})`,
        options: options(fixed(p2, 4), [fixed(e * l * l, 4), fixed(e * l, 4), fixed(1 - e, 4)], (k) => fixed(p2 + k / 1000, 4)),
        steps: ["P(X = 2) = e⁻ᵐ m² ÷ 2!.", `${e} × ${l * l} ÷ 2 = ${fixed(p2, 4)}.`],
      };
    },
  ],
  "11|Normal distribution": [
    (rng) => {
      const mu = rng.int(40, 80);
      const sd = rng.pick([2, 3, 4, 5]);
      return {
        prompt: `X ~ N(${mu}, ${sd * sd}). Write down the mean and the standard deviation.`,
        options: options(`mean ${mu}, SD ${sd}`, [`mean ${mu}, SD ${sd * sd}`, `mean ${sd * sd}, SD ${mu}`, `mean ${mu}, SD ${sd * sd * sd * sd}`], (k) => `mean ${mu}, SD ${sd + k}`),
        steps: ["N(μ, σ²): the second number is the variance.", `SD = √${sd * sd} = ${sd}.`],
      };
    },
    (rng) => {
      const mu = rng.int(50, 70);
      const sd = rng.pick([5, 10]);
      const z = rng.pick([1, 2]);
      const phi = z === 1 ? 0.8413 : 0.9772;
      const n = rng.pick([200, 500, 1000]);
      const count = Math.round(n * (1 - phi));
      return {
        prompt: `Scores of ${n} candidates are N(${mu}, ${sd * sd}). About how many scored above ${mu + z * sd}? (Φ(${z}) = ${phi})`,
        options: options(String(count), [String(Math.round(n * phi)), String(Math.round(n / 2)), String(Math.round(n * (1 - phi) * 2))], (k) => String(count + k * 5)),
        steps: [`z = (${mu + z * sd} − ${mu}) ÷ ${sd} = ${z}. P(Z > ${z}) = 1 − ${phi} = ${fixed(1 - phi, 4)}.`, `${n} × ${fixed(1 - phi, 4)} ≈ ${count}.`],
      };
    },
  ],
};

export const FM3_EXTRA_B: ExtraMakers = { ...ch6, ...ch7, ...ch8, ...ch9, ...ch10, ...ch11 };
