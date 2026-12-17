// src/lib/class-practice/syllabus/fm2-extra-c.ts
// More kinds of question for SSS 2 Further Mathematics Chapters 12–17
// (probability, the vector product, kinematics, dynamics, projectiles,
// inventory and replacement), so every section has at least three.
// Take g = 10 m/s², as the rest of SSS 2 Further Maths does.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, frac, num, options } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const G = 10;
const ijk = (x: number, y: number, z: number) => {
  const parts = ([[x, "i"], [y, "j"], [z, "k"]] as const).filter(([c]) => c !== 0);
  if (!parts.length) return "0";
  return parts.map(([c, u], i) => `${i === 0 ? (c < 0 ? "−" : "") : c < 0 ? " − " : " + "}${Math.abs(c) === 1 ? "" : Math.abs(c)}${u}`).join("");
};
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const SIN = { 30: 0.5, 90: 1 } as const;

// ---------- Chapter 12: Probability ----------

const ch12: ExtraMakers = {
  "12|Relative frequency": [
    (rng) => {
      const n = rng.pick([50, 100, 200]);
      const k = rng.int(Math.round(n * 0.1), Math.round(n * 0.4));
      const N = rng.pick([500, 1000, 2000]);
      return {
        prompt: `In a test of ${n} bulbs, ${k} were faulty. About how many faulty bulbs would you expect in a batch of ${commas(N)}?`,
        options: options(String((k / n) * N), [String(k), String(((n - k) / n) * N), String(Math.round((k / N) * n))], (j) => String((k / n) * N + 10 * j)),
        steps: [`Relative frequency = ${k}/${n} = ${frac(k, n)}.`, `${frac(k, n)} × ${commas(N)} = ${(k / n) * N}.`],
      };
    },
  ],
  "12|Sample space and events": [
    (rng) => {
      const s = rng.int(4, 11);
      let n = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) n++;
      return {
        prompt: `Two fair dice are thrown. Find the probability that the total is ${s}.`,
        options: options(frac(n, 36), [frac(n, 12), frac(1, 11), frac(n + 1, 36)], (k) => frac(n + k + 1, 36)),
        steps: ["The sample space has 36 equally likely outcomes.", `${n} of them give ${s}: P = ${frac(n, 36)}.`],
      };
    },
  ],
  "12|Combination of events": [
    (rng) => {
      const a = rng.int(1, 4) / 10;
      const b = rng.int(2, 5) / 10;
      return {
        prompt: `A and B are independent with P(A) = ${a} and P(B) = ${b}. Find P(A ∪ B).`,
        options: options(num(a + b - a * b, 2), [num(a + b, 2), num(a * b, 2), num(1 - a * b, 2)], (k) => num(a + b - a * b + k / 100, 2)),
        steps: [`P(A ∩ B) = ${a} × ${b} = ${num(a * b, 2)}.`, `P(A ∪ B) = ${a} + ${b} − ${num(a * b, 2)} = ${num(a + b - a * b, 2)}.`],
      };
    },
  ],
  "12|Conditional probability": [
    (rng) => {
      const r = rng.int(3, 7);
      const b = rng.int(2, 6);
      const t = r + b;
      return {
        prompt: `A bag has ${r} red and ${b} blue balls. Two are drawn without replacement. Given the first is red, find the probability that the second is red.`,
        options: options(frac(r - 1, t - 1), [frac(r, t), frac(r - 1, t), frac(r * (r - 1), t * (t - 1))], (k) => frac(r - 1 + k, t - 1)),
        steps: [`After one red is taken: ${r - 1} red out of ${t - 1}.`, `P = ${frac(r - 1, t - 1)}.`],
      };
    },
    (rng) => {
      const pab = rng.int(1, 3) / 10;
      const pb = rng.int(4, 8) / 10;
      return {
        prompt: `P(A ∩ B) = ${pab} and P(B) = ${pb}. Find P(A | B).`,
        options: options(frac(pab * 10, pb * 10), [frac(pb * 10, pab * 10), num(pab * pb, 2), num(pab + pb, 2)], (k) => frac(pab * 10 + k, pb * 10)),
        steps: ["P(A | B) = P(A ∩ B) ÷ P(B).", `${pab} ÷ ${pb} = ${frac(pab * 10, pb * 10)}.`],
      };
    },
  ],
  "12|Tree diagrams": [
    (rng) => {
      const p = rng.pick([0.6, 0.7, 0.8]);
      const q = rng.pick([0.5, 0.6, 0.9]);
      const v = p * q + (1 - p) * (1 - q);
      return {
        prompt: `The probability that Ada passes Maths is ${p} and English is ${q}, independently. Use a tree diagram to find the probability that she passes both or fails both.`,
        options: options(num(v, 2), [num(p * q, 2), num((1 - p) * (1 - q), 2), num(1 - v, 2)], (k) => num(v + k / 100, 2)),
        steps: [`Both: ${p} × ${q} = ${num(p * q, 2)}. Neither: ${num(1 - p, 1)} × ${num(1 - q, 1)} = ${num((1 - p) * (1 - q), 2)}.`, `Total = ${num(v, 2)}.`],
      };
    },
  ],
};

// ---------- Chapter 13: The vector product ----------

const ch13: ExtraMakers = {
  "13|The vector product": [
    (rng) => {
      const a = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
      const b = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
      const c = cross(a, b);
      return {
        prompt: `Find a × b when a = ${ijk(a[0], a[1], a[2])} and b = ${ijk(b[0], b[1], b[2])}.`,
        options: options(ijk(c[0], c[1], c[2]), [ijk(-c[0], -c[1], -c[2]), ijk(a[0] * b[0], a[1] * b[1], a[2] * b[2]), ijk(c[0], -c[1], c[2])], (k) => ijk(c[0] + k, c[1], c[2])),
        steps: ["a × b = (a₂b₃ − a₃b₂)i + (a₃b₁ − a₁b₃)j + (a₁b₂ − a₂b₁)k.", `= ${ijk(c[0], c[1], c[2])}.`],
      };
    },
    fact([
      { q: "i × j = ?", a: "k", w: ["−k", "0", "1"] },
      { q: "j × i = ?", a: "−k", w: ["k", "0", "1"] },
      { q: "i × i = ?", a: "0", w: ["1", "i", "k"] },
      { q: "j × k = ?", a: "i", w: ["−i", "0", "k"] },
    ]),
  ],
  "13|Properties of the vector product": [
    fact([
      { q: "b × a = ?", a: "−(a × b)", w: ["a × b", "0", "a · b"] },
      { q: "If a × b = 0 and neither is zero, then a and b are:", a: "parallel", w: ["perpendicular", "equal in size", "unit vectors"] },
      { q: "|a × b| = ?", a: "|a||b| sin θ", w: ["|a||b| cos θ", "|a| + |b|", "a · b"] },
    ]),
    fact([
      { q: "The vector a × b is:", a: "perpendicular to both a and b", w: ["parallel to a", "parallel to b", "a scalar"] },
      { q: "a × (b + c) = ?", a: "a × b + a × c", w: ["a × b × c", "(a × b) + c", "b × a + c × a"] },
    ]),
  ],
  "13|Applications of the vector product": [
    (rng) => {
      const a = rng.int(2, 8);
      const b = rng.int(2, 8);
      return {
        prompt: `Find the area of the parallelogram with sides ${a}i and ${b}j.`,
        options: options(`${a * b} square units`, [`${(a * b) / 2} square units`, `${a + b} square units`, `${2 * (a + b)} square units`], (k) => `${a * b + k} square units`),
        steps: [`${a}i × ${b}j = ${a * b}k.`, `Area = |${a * b}k| = ${a * b}.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 8);
      const b = rng.int(2, 8);
      return {
        prompt: `Find the area of the triangle with vertices O(0, 0, 0), A(${a}, 0, 0) and B(0, ${b}, 0) using ½|OA × OB|.`,
        options: options(`${num((a * b) / 2)}`, [String(a * b), String(a + b), num(Math.hypot(a, b), 2)], (k) => num((a * b) / 2 + k)),
        steps: [`OA × OB = ${a * b}k.`, `Area = ½ × ${a * b} = ${num((a * b) / 2)}.`],
      };
    },
  ],
};

// ---------- Chapter 14: Kinematics ----------

const ch14: ExtraMakers = {
  "14|Derivation of the equations of motion": [
    fact([
      { q: "Which equation of motion does NOT contain time t?", a: "v² = u² + 2as", w: ["v = u + at", "s = ut + ½at²", "s = ½(u + v)t"] },
      { q: "v = u + at comes from the definition of:", a: "acceleration as rate of change of velocity", w: ["speed as distance ÷ time", "force as mass × acceleration", "momentum"] },
      { q: "On a velocity-time graph, displacement is given by the:", a: "area under the graph", w: ["gradient", "y-intercept", "highest point"] },
    ]),
  ],
  "14|Motion under gravity": [
    (rng) => {
      const u = rng.int(2, 6) * 10;
      return {
        prompt: `A ball is thrown straight up at ${u} m/s. Find the greatest height reached. (g = 10 m/s²)`,
        options: options(`${(u * u) / (2 * G)} m`, [`${(u * u) / G} m`, `${u / G} m`, `${u * 2} m`], (k) => `${(u * u) / (2 * G) + 5 * k} m`),
        steps: ["At the top v = 0: 0 = u² − 2gh.", `h = ${u}² ÷ 20 = ${(u * u) / (2 * G)} m.`],
      };
    },
    (rng) => {
      const h = rng.pick([5, 20, 45, 80, 125]);
      const t = Math.sqrt((2 * h) / G);
      return {
        prompt: `A stone is dropped from a height of ${h} m. How long does it take to reach the ground? (g = 10 m/s²)`,
        options: options(`${t} s`, [`${t * t} s`, `${h / G} s`, `${t + 1} s`], (k) => `${t + k + 1} s`),
        steps: [`h = ½gt²: ${h} = 5t².`, `t² = ${t * t}, t = ${t} s.`],
      };
    },
  ],
  "14|Graphs of motion": [
    (rng) => {
      const v = rng.int(5, 20);
      const t1 = rng.int(2, 6);
      const t2 = rng.int(4, 10);
      const t3 = rng.int(2, 6);
      const s = 0.5 * v * t1 + v * t2 + 0.5 * v * t3;
      return {
        prompt: `A car accelerates from rest to ${v} m/s in ${t1} s, moves steadily for ${t2} s, then stops in ${t3} s. Find the total distance (area under the v-t graph).`,
        options: options(`${num(s)} m`, [`${v * (t1 + t2 + t3)} m`, `${v * t2} m`, `${num(s - 0.5 * v * t3)} m`], (k) => `${num(s + 5 * k)} m`),
        steps: [`Area = ½ × ${t1} × ${v} + ${t2} × ${v} + ½ × ${t3} × ${v}.`, `= ${num(s)} m.`],
      };
    },
    fact([
      { q: "On a displacement-time graph, the gradient gives the:", a: "velocity", w: ["acceleration", "distance", "force"] },
      { q: "On a velocity-time graph, the gradient gives the:", a: "acceleration", w: ["displacement", "speed", "mass"] },
      { q: "A horizontal line on a velocity-time graph means:", a: "constant velocity", w: ["the body is at rest", "constant acceleration", "the body is slowing down"] },
    ]),
  ],
};

// ---------- Chapter 15: Dynamics ----------

const ch15: ExtraMakers = {
  "15|Basic concepts": [
    fact([
      { q: "The SI unit of force is the:", a: "newton (N)", w: ["joule (J)", "watt (W)", "kilogram (kg)"] },
      { q: "Momentum is:", a: "mass × velocity", w: ["mass × acceleration", "force × time only", "½mv²"] },
      { q: "The weight of a body is:", a: "the force of gravity on it (mg)", w: ["its mass", "its volume", "its momentum"] },
    ]),
    (rng) => {
      const m = rng.int(2, 20);
      const v = rng.int(2, 15);
      return {
        prompt: `Find the momentum of a ${m} kg body moving at ${v} m/s.`,
        options: options(`${m * v} kg m/s`, [`${m + v} kg m/s`, `${0.5 * m * v * v} kg m/s`, `${m * v * v} kg m/s`], (k) => `${m * v + k} kg m/s`),
        steps: ["Momentum = mv.", `${m} × ${v} = ${m * v} kg m/s.`],
      };
    },
  ],
  "15|Newton's laws of motion": [
    (rng) => {
      const m = rng.int(2, 20);
      const a = rng.int(1, 6);
      const f = rng.int(1, 10);
      return {
        prompt: `A force pulls a ${m} kg block along a rough floor against friction of ${f} N. The block accelerates at ${a} m/s². Find the pulling force.`,
        options: options(`${m * a + f} N`, [`${m * a} N`, `${m * a - f} N`, `${m * G} N`], (k) => `${m * a + f + k} N`),
        steps: ["F − friction = ma.", `F = ${m} × ${a} + ${f} = ${m * a + f} N.`],
      };
    },
  ],
  "15|Motion on an inclined plane": [
    (rng) => {
      const m = rng.int(2, 10);
      return {
        prompt: `A block of mass ${m} kg rests on a smooth plane inclined at 30°. Find the component of its weight down the plane. (g = 10 m/s²)`,
        options: options(`${m * G * SIN[30]} N`, [`${m * G} N`, `${num(m * G * Math.cos(Math.PI / 6), 2)} N`, `${m * SIN[30]} N`], (k) => `${m * G * SIN[30] + k} N`),
        steps: ["Component down the plane = mg sin θ.", `${m} × 10 × ½ = ${m * G * SIN[30]} N.`],
      };
    },
    (rng) => {
      const s = rng.int(2, 10) * 5;
      return {
        prompt: `A body slides from rest down a smooth plane inclined at 30°. Find its acceleration and its speed after travelling ${s} m. (g = 10 m/s²)`,
        options: options(`5 m/s², ${num(Math.sqrt(2 * 5 * s), 2)} m/s`, [`10 m/s², ${num(Math.sqrt(2 * 10 * s), 2)} m/s`, `5 m/s², ${5 * s} m/s`, `8.66 m/s², ${num(Math.sqrt(2 * 8.66 * s), 2)} m/s`], (k) => `5 m/s², ${num(Math.sqrt(10 * s) + k, 2)} m/s`),
        steps: ["a = g sin 30° = 5 m/s².", `v² = 2as = ${10 * s}, v = ${num(Math.sqrt(10 * s), 2)} m/s.`],
      };
    },
  ],
  "15|Connected particles": [
    (rng) => {
      const m1 = rng.int(2, 8);
      const m2 = m1 + rng.int(1, 6);
      const a = ((m2 - m1) * G) / (m1 + m2);
      return {
        prompt: `Masses of ${m1} kg and ${m2} kg hang over a smooth fixed pulley by a light string. Find the acceleration. (g = 10 m/s²)`,
        options: options(`${num(a, 2)} m/s²`, [`${num(((m1 + m2) * G) / (m2 - m1), 2)} m/s²`, `${G} m/s²`, `${num(((m2 - m1) * G) / m2, 2)} m/s²`], (k) => `${num(a + k, 2)} m/s²`),
        steps: [`a = (m₂ − m₁)g ÷ (m₁ + m₂).`, `= ${m2 - m1} × 10 ÷ ${m1 + m2} = ${num(a, 2)} m/s².`],
      };
    },
    (rng) => {
      const m1 = rng.int(2, 8);
      const m2 = m1 + rng.int(1, 6);
      const T = (2 * m1 * m2 * G) / (m1 + m2);
      return {
        prompt: `Masses of ${m1} kg and ${m2} kg hang over a smooth pulley. Find the tension in the string. (g = 10 m/s²)`,
        options: options(`${num(T, 2)} N`, [`${m1 * G} N`, `${m2 * G} N`, `${num((m1 * m2 * G) / (m1 + m2), 2)} N`], (k) => `${num(T + k, 2)} N`),
        steps: [`T = 2m₁m₂g ÷ (m₁ + m₂).`, `= 2 × ${m1} × ${m2} × 10 ÷ ${m1 + m2} = ${num(T, 2)} N.`],
      };
    },
  ],
  "15|Work, power and energy": [
    (rng) => {
      const m = rng.int(2, 20);
      const v = rng.int(2, 12);
      return {
        prompt: `Find the kinetic energy of a ${m} kg body moving at ${v} m/s.`,
        options: options(`${num(0.5 * m * v * v)} J`, [`${m * v * v} J`, `${m * v} J`, `${num(0.5 * m * v)} J`], (k) => `${num(0.5 * m * v * v + k)} J`),
        steps: ["KE = ½mv².", `½ × ${m} × ${v * v} = ${num(0.5 * m * v * v)} J.`],
      };
    },
    (rng) => {
      const m = rng.int(20, 80);
      const h = rng.int(3, 15);
      const t = rng.int(5, 20);
      return {
        prompt: `A pupil of mass ${m} kg climbs stairs ${h} m high in ${t} s. Find the average power. (g = 10 m/s²)`,
        options: options(`${num((m * G * h) / t, 2)} W`, [`${m * G * h} W`, `${num((m * h) / t, 2)} W`, `${num((m * G * t) / h, 2)} W`], (k) => `${num((m * G * h) / t + k, 2)} W`),
        steps: [`Work = mgh = ${m} × 10 × ${h} = ${m * G * h} J.`, `Power = ${m * G * h} ÷ ${t} = ${num((m * G * h) / t, 2)} W.`],
      };
    },
  ],
};

// ---------- Chapter 16: Projectiles ----------

const PROJ = [
  { u: 20, d: 30, s: 0.5, c: Math.sqrt(3) / 2 },
  { u: 40, d: 30, s: 0.5, c: Math.sqrt(3) / 2 },
  { u: 20, d: 90, s: 1, c: 0 },
  { u: 30, d: 30, s: 0.5, c: Math.sqrt(3) / 2 },
];

const ch16: ExtraMakers = {
  "16|Motion in two dimensions": [
    (rng) => {
      const u = rng.int(2, 8) * 10;
      const d = rng.pick([30, 60]);
      const ux = u * Math.cos((d * Math.PI) / 180);
      const uy = u * Math.sin((d * Math.PI) / 180);
      return {
        prompt: `A ball is projected at ${u} m/s at ${d}° to the horizontal. Find the horizontal and vertical components of its initial velocity (2 d.p.).`,
        options: options(`${num(ux, 2)} m/s and ${num(uy, 2)} m/s`, [`${num(uy, 2)} m/s and ${num(ux, 2)} m/s`, `${u} m/s and ${u} m/s`, `${u / 2} m/s and ${u / 2} m/s`], (k) => `${num(ux + k, 2)} m/s and ${num(uy, 2)} m/s`),
        steps: [`Horizontal = u cos ${d}° = ${num(ux, 2)} m/s.`, `Vertical = u sin ${d}° = ${num(uy, 2)} m/s.`],
      };
    },
    fact([
      { q: "Ignoring air resistance, the horizontal velocity of a projectile:", a: "stays constant", w: ["increases", "decreases to zero", "changes direction"] },
      { q: "The vertical acceleration of a projectile is:", a: "g downwards throughout", w: ["zero", "g upwards", "zero at the top only"] },
    ]),
  ],
  "16|Greatest height": [
    (rng) => {
      const p = rng.pick(PROJ.filter((x) => x.d !== 90));
      const H = (p.u * p.s) ** 2 / (2 * G);
      return {
        prompt: `A particle is projected at ${p.u} m/s at ${p.d}° to the horizontal. Find the greatest height. (g = 10 m/s²)`,
        options: options(`${num(H)} m`, [`${num((p.u * p.u) / (2 * G))} m`, `${num(H * 2)} m`, `${num((p.u * p.s) / G)} m`], (k) => `${num(H + k)} m`),
        steps: ["H = (u sin α)² ÷ 2g.", `(${p.u} × ${p.s})² ÷ 20 = ${num(H)} m.`],
      };
    },
    (rng) => {
      const uy = rng.int(2, 6) * 10;
      return {
        prompt: `A projectile's initial vertical velocity is ${uy} m/s. How long does it take to reach its greatest height? (g = 10 m/s²)`,
        options: options(`${uy / G} s`, [`${(2 * uy) / G} s`, `${uy} s`, `${(uy * uy) / (2 * G)} s`], (k) => `${uy / G + k} s`),
        steps: ["At the top the vertical velocity is 0.", `t = ${uy} ÷ 10 = ${uy / G} s.`],
      };
    },
  ],
  "16|Time of flight": [
    (rng) => {
      const p = rng.pick(PROJ);
      const T = (2 * p.u * p.s) / G;
      return {
        prompt: `A particle is projected at ${p.u} m/s at ${p.d}° to the horizontal from level ground. Find its time of flight. (g = 10 m/s²)`,
        options: options(`${num(T)} s`, [`${num(T / 2)} s`, `${num((2 * p.u) / G)} s`, `${num(T + 1)} s`].filter((o) => o !== `${num(T)} s`), (k) => `${num(T + k + 1)} s`),
        steps: ["T = 2u sin α ÷ g.", `2 × ${p.u} × ${p.s} ÷ 10 = ${num(T)} s.`],
      };
    },
    (rng) => {
      const h = rng.pick([20, 45, 80]);
      const u = rng.int(5, 20);
      const t = Math.sqrt((2 * h) / G);
      return {
        prompt: `A ball is thrown horizontally at ${u} m/s from the top of a ${h} m cliff. How long is it in the air? (g = 10 m/s²)`,
        options: options(`${t} s`, [`${num(h / u, 2)} s`, `${t * 2} s`, `${num((2 * u) / G, 2)} s`].filter((o) => o !== `${t} s`), (k) => `${t + k} s`),
        steps: ["Vertical motion starts from 0: h = ½gt².", `${h} = 5t², t = ${t} s (the horizontal speed does not matter).`],
      };
    },
  ],
  "16|Range": [
    (rng) => {
      const u = rng.int(2, 6) * 10;
      return {
        prompt: `A ball is projected at ${u} m/s at 45° from level ground. Find its range. (g = 10 m/s²)`,
        options: options(`${(u * u) / G} m`, [`${(u * u) / (2 * G)} m`, `${u} m`, `${(2 * u * u) / G} m`], (k) => `${(u * u) / G + 10 * k} m`),
        steps: ["R = u² sin 2α ÷ g; sin 90° = 1.", `${u}² ÷ 10 = ${(u * u) / G} m.`],
      };
    },
    fact([
      { q: "For a given speed on level ground, the range is greatest when the angle of projection is:", a: "45°", w: ["30°", "60°", "90°"] },
      { q: "Projections at 30° and 60° with the same speed have:", a: "the same range", w: ["the same greatest height", "the same time of flight", "different ranges always"], why: "sin 60° = sin 120°." },
    ]),
  ],
  "16|Equation of the trajectory": [
    fact([
      { q: "The path of a projectile (no air resistance) is a:", a: "parabola", w: ["circle", "straight line", "ellipse"] },
      { q: "The equation of a trajectory is: y = x tan α − gx²/(2u²cos²α). It comes from eliminating:", a: "t", w: ["g", "u", "α"] },
    ]),
    (rng) => {
      const u = rng.pick([10, 20]);
      const x = rng.int(1, 4) * 5;
      const y = x - (G * x * x) / (2 * u * u);
      return {
        prompt: `A particle is projected at ${u}√2 m/s at 45°. Using y = x tan α − gx²/(2u²cos²α), find y when x = ${x} m. (g = 10 m/s²)`,
        options: options(`${num(y, 2)} m`, [`${x} m`, `${num(x - (G * x * x) / (u * u), 2)} m`, `${num(x - (G * x * x) / (4 * u * u), 2)} m`], (k) => `${num(y + k, 2)} m`),
        steps: [`Speed² = (${u}√2)² = ${2 * u * u}, cos²45° = ½, tan 45° = 1, so 2u²cos²α = ${2 * u * u}.`, `y = ${x} − 10 × ${x * x} ÷ ${2 * u * u} = ${x} − ${num((G * x * x) / (2 * u * u), 2)} = ${num(y, 2)} m.`],
      };
    },
  ],
  "16|Projectiles on an inclined plane": [
    fact([
      { q: "For projectiles on an inclined plane it is easiest to resolve motion:", a: "along and perpendicular to the plane", w: ["only horizontally", "only vertically", "along the string"] },
      { q: "A particle projected up an inclined plane lands when its displacement perpendicular to the plane is:", a: "zero", w: ["greatest", "equal to the range", "g"] },
    ]),
    fact([
      { q: "Perpendicular to a plane inclined at β, the acceleration of a projectile is:", a: "g cos β towards the plane", w: ["g", "g sin β", "zero"] },
      { q: "Along a plane inclined at β (upwards), the acceleration of a projectile is:", a: "g sin β down the plane", w: ["g cos β", "g up the plane", "zero"] },
    ]),
  ],
};

// ---------- Chapter 17: Inventory and replacement ----------

const ch17: ExtraMakers = {
  "17|Inventory": [
    fact([
      { q: "Inventory means:", a: "stock of goods kept for future use or sale", w: ["money in the bank", "the number of workers", "a type of graph"] },
      { q: "A business keeps inventory mainly to:", a: "meet demand without delay", w: ["avoid paying tax", "reduce sales", "increase waste"] },
    ]),
    fact([
      { q: "Holding too much stock leads to:", a: "high holding (storage) costs", w: ["stock-outs", "zero cost", "more customers always"] },
      { q: "Holding too little stock leads to:", a: "shortages (stock-outs)", w: ["high storage costs", "free goods", "lower demand"] },
    ]),
  ],
  "17|Terms used in inventory": [
    fact([
      { q: "Lead time is:", a: "the time between placing an order and receiving it", w: ["the time goods stay in store", "the time to sell the stock", "the time to make a product"] },
      { q: "The stock level at which a new order is placed is the:", a: "re-order level", w: ["buffer stock", "lead time", "maximum stock"] },
      { q: "Extra stock kept to guard against delays is called:", a: "buffer (safety) stock", w: ["lead time", "order cost", "demand"] },
    ]),
    (rng) => {
      const d = rng.int(5, 30);
      const l = rng.int(2, 8);
      const b = rng.int(10, 50);
      return {
        prompt: `Daily usage is ${d} units, lead time ${l} days and buffer stock ${b} units. Find the re-order level.`,
        options: options(String(d * l + b), [String(d * l), String(d + l + b), String(d * (l + b))], (k) => String(d * l + b + k)),
        steps: ["Re-order level = usage × lead time + buffer stock.", `${d} × ${l} + ${b} = ${d * l + b}.`],
      };
    },
  ],
  "17|Economic order quantity": [
    (rng) => {
      const D = rng.pick([1000, 2000, 3200, 5000]);
      const Co = rng.pick([20, 25, 40, 50]);
      const Ch = rng.pick([1, 2, 4, 5]);
      const q = Math.sqrt((2 * D * Co) / Ch);
      return {
        prompt: `Annual demand D = ${commas(D)}, order cost ₦${Co} per order and holding cost ₦${Ch} per unit per year. Find the EOQ = √(2DCₒ/Cₕ) to the nearest unit.`,
        options: options(String(Math.round(q)), [String(Math.round(Math.sqrt((D * Co) / Ch))), String(Math.round((2 * D * Co) / Ch)), String(Math.round(q) + 10)], (k) => String(Math.round(q) + k)),
        steps: [`2 × ${commas(D)} × ${Co} ÷ ${Ch} = ${commas((2 * D * Co) / Ch)}.`, `√${commas((2 * D * Co) / Ch)} ≈ ${Math.round(q)}.`],
      };
    },
    (rng) => {
      const D = rng.pick([1200, 2400, 3600]);
      const q = rng.pick([100, 200, 300]);
      return {
        prompt: `Annual demand is ${commas(D)} units and each order is for ${q} units. How many orders are placed in a year?`,
        options: options(String(D / q), [String(q / 100), String(D / q + 1), String(D * q)], (k) => String(D / q + k + 1)),
        steps: [`Orders = D ÷ Q = ${commas(D)} ÷ ${q} = ${D / q}.`],
      };
    },
  ],
  "17|Cost trade-off": [
    fact([
      { q: "At the economic order quantity:", a: "yearly ordering cost = yearly holding cost", w: ["ordering cost is zero", "holding cost is zero", "demand is zero"] },
      { q: "Ordering in larger quantities usually:", a: "lowers ordering cost but raises holding cost", w: ["raises both costs", "lowers both costs", "has no effect on cost"] },
    ]),
    (rng) => {
      const D = rng.pick([1000, 2000, 4000]);
      const Co = rng.pick([20, 50]);
      const Ch = rng.pick([2, 4]);
      const Q = rng.pick([100, 200, 400]);
      const total = (D / Q) * Co + (Q / 2) * Ch;
      return {
        prompt: `D = ${commas(D)} a year, order cost ₦${Co}, holding cost ₦${Ch} per unit per year, order size Q = ${Q}. Find the total yearly cost (D/Q)Cₒ + (Q/2)Cₕ.`,
        options: options(`₦${commas(total)}`, [`₦${commas((D / Q) * Co)}`, `₦${commas((Q / 2) * Ch)}`, `₦${commas((D / Q) * Co + Q * Ch)}`], (k) => `₦${commas(total + 10 * k)}`),
        steps: [`Ordering: ${D / Q} × ${Co} = ₦${commas((D / Q) * Co)}. Holding: ${Q / 2} × ${Ch} = ₦${commas((Q / 2) * Ch)}.`, `Total = ₦${commas(total)}.`],
      };
    },
  ],
  "17|The replacement model": [
    fact([
      { q: "Replacement models help to decide:", a: "the best time to replace equipment", w: ["how many workers to hire", "the price of goods", "the colour of a product"] },
      { q: "As a machine gets older, its running (maintenance) cost usually:", a: "increases", w: ["decreases", "stays zero", "becomes negative"] },
    ]),
    fact([
      { q: "Items such as light bulbs that work well then stop without warning are said to:", a: "fail suddenly", w: ["deteriorate gradually", "never fail", "appreciate"] },
      { q: "Machines whose efficiency falls slowly with age are said to:", a: "deteriorate gradually", w: ["fail suddenly", "never fail", "have zero cost"] },
    ]),
  ],
  "17|Replacement of items that deteriorate gradually": [
    (rng) => {
      const C = rng.pick([6000, 8000, 10000]);
      const run = [rng.int(5, 10) * 100, rng.int(11, 16) * 100, rng.int(17, 25) * 100, rng.int(26, 40) * 100];
      const avg = run.map((_, n) => (C + run.slice(0, n + 1).reduce((a, b) => a + b, 0)) / (n + 1));
      let best = 0;
      for (let i = 1; i < 4; i++) if (avg[i] < avg[best]) best = i;
      return {
        prompt: `A machine costs ₦${commas(C)}. Running costs in years 1–4 are ₦${run.map(commas).join(", ₦")} (no resale value). After how many years should it be replaced to make the average yearly cost least?`,
        options: options(`${best + 1} year${best ? "s" : ""}`, [1, 2, 3, 4].filter((y) => y !== best + 1).map((y) => `${y} year${y > 1 ? "s" : ""}`), () => "never"),
        steps: [`Average cost after n years = (cost + total running cost) ÷ n: ${avg.map((a, i) => `${i + 1}: ₦${commas(Math.round(a))}`).join(", ")}.`, `Least at ${best + 1} year${best ? "s" : ""}.`],
      };
    },
    (rng) => {
      const C = rng.pick([5000, 8000]);
      const r1 = rng.int(4, 8) * 100;
      const r2 = rng.int(9, 15) * 100;
      return {
        prompt: `A machine costs ₦${commas(C)}. Running costs are ₦${commas(r1)} in year 1 and ₦${commas(r2)} in year 2. Find the average yearly cost if it is replaced after 2 years.`,
        options: options(`₦${commas((C + r1 + r2) / 2)}`, [`₦${commas(C + r1 + r2)}`, `₦${commas((r1 + r2) / 2)}`, `₦${commas((C + r2) / 2)}`], (k) => `₦${commas((C + r1 + r2) / 2 + 100 * k)}`),
        steps: [`Total = ${commas(C)} + ${commas(r1)} + ${commas(r2)} = ₦${commas(C + r1 + r2)}.`, `÷ 2 = ₦${commas((C + r1 + r2) / 2)}.`],
      };
    },
  ],
  "17|Replacement of items that fail suddenly": [
    (rng) => {
      const n = rng.pick([500, 1000, 2000]);
      const pf = rng.pick([0.1, 0.2, 0.3]);
      return {
        prompt: `${commas(n)} bulbs are installed. The probability a bulb fails in the first month is ${pf}. How many failures are expected in the first month?`,
        options: options(commas(n * pf), [commas(n * (1 - pf)), commas(n * pf * 2), commas(pf * 100)], (k) => commas(n * pf + 10 * k)),
        steps: [`Expected = ${commas(n)} × ${pf} = ${commas(n * pf)}.`],
      };
    },
    fact([
      { q: "Group replacement means:", a: "replacing all items at fixed intervals, plus any that fail in between", w: ["replacing items only when they fail", "never replacing items", "replacing half the items"] },
      { q: "Group replacement is often cheaper because:", a: "replacing many items at once costs less per item", w: ["items never fail", "it needs no labour", "it lowers demand"] },
    ]),
  ],
};

export const FM2_EXTRA_C: ExtraMakers = { ...ch12, ...ch13, ...ch14, ...ch15, ...ch16, ...ch17 };
