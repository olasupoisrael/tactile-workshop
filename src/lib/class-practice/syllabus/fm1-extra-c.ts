// src/lib/class-practice/syllabus/fm1-extra-c.ts
// More kinds of question for SSS 1 Further Mathematics Chapters 15–20
// (relative velocity, the dot product, statistics, operations research),
// so every section has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { fixed, num, options, signed } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const vec = (x: number, y: number) => {
  const parts = ([[x, "i"], [y, "j"]] as const).filter(([c]) => c !== 0);
  if (!parts.length) return "0";
  return parts.map(([c, u], i) => `${i === 0 ? (c < 0 ? "−" : "") : c < 0 ? " − " : " + "}${Math.abs(c) === 1 ? "" : Math.abs(c)}${u}`).join("");
};
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]];
const deg = (r: number) => (r * 180) / Math.PI;

// ---------- Chapter 15: Relative velocity ----------

const ch15: ExtraMakers = {
  "15|Displacement": [
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      const k = rng.pick([1, 2]);
      return {
        prompt: `A man walks ${a * k} km east and then ${b * k} km north. Find the size of his displacement.`,
        options: options(`${c * k} km`, [`${(a + b) * k} km`, `${Math.abs(b - a) * k} km`, `${c * k * c * k} km`], (j) => `${c * k + j} km`),
        steps: ["Displacement is the straight line from start to finish.", `√(${a * k}² + ${b * k}²) = ${c * k} km.`],
      };
    },
    fact([
      { q: "A girl runs once round a 400 m track and stops where she started. Her displacement is:", a: "0 m", w: ["400 m", "200 m", "800 m"] },
      { q: "Distance differs from displacement because displacement:", a: "has a direction", w: ["is always larger", "has no unit", "is measured in seconds"] },
    ]),
  ],
  "15|Velocity": [
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      const t = rng.pick([1, 2, 4]);
      return {
        prompt: `A particle moves from (0, 0) to (${a * t}, ${b * t}) metres in ${t} s at constant velocity. Find its velocity vector.`,
        options: options(`${vec(a, b)} m/s`, [`${vec(a * t, b * t)} m/s`, `${vec(b, a)} m/s`, `${c} m/s`], (k) => `${vec(a + k, b)} m/s`),
        steps: [`Velocity = displacement ÷ time = (${vec(a * t, b * t)}) ÷ ${t}.`, `= ${vec(a, b)} m/s (speed ${c} m/s).`],
      };
    },
    (rng) => {
      const v = rng.pick([36, 54, 72, 90, 108]);
      return {
        prompt: `Convert ${v} km/h to m/s.`,
        options: options(`${v / 3.6} m/s`, [`${v * 3.6} m/s`, `${num(v / 60, 2)} m/s`, `${v / 3.6 + 5} m/s`], (k) => `${v / 3.6 + k} m/s`),
        steps: ["1 km/h = 1000 m ÷ 3600 s = 1/3.6 m/s.", `${v} ÷ 3.6 = ${v / 3.6} m/s.`],
      };
    },
  ],
  "15|Relative velocity": [
    (rng) => {
      const a = rng.int(40, 90);
      const b = rng.int(30, 80);
      const same = rng.pick([true, false]);
      const r = same ? Math.abs(a - b) : a + b;
      return {
        prompt: `Car A travels at ${a} km/h and car B at ${b} km/h on a straight road, in ${same ? "the same direction" : "opposite directions (towards each other)"}. Find the speed of A relative to B.`,
        options: options(`${r} km/h`, [`${same ? a + b : Math.abs(a - b)} km/h`, `${a} km/h`, `${num((a + b) / 2)} km/h`], (k) => `${r + 5 * k} km/h`),
        steps: [same ? "Same direction: subtract the speeds." : "Opposite directions: add the speeds.", `${r} km/h.`],
      };
    },
    (rng) => {
      const va = [rng.int(-6, 6), rng.int(-6, 6)];
      const vb = [rng.int(-6, 6), rng.int(-6, 6)];
      return {
        prompt: `v_A = ${vec(va[0], va[1])} m/s and v_B = ${vec(vb[0], vb[1])} m/s. Find the velocity of A relative to B.`,
        options: options(`${vec(va[0] - vb[0], va[1] - vb[1])} m/s`, [`${vec(vb[0] - va[0], vb[1] - va[1])} m/s`, `${vec(va[0] + vb[0], va[1] + vb[1])} m/s`, `${vec(va[0] - vb[0], vb[1] - va[1])} m/s`], (k) => `${vec(va[0] - vb[0] + k, va[1] - vb[1])} m/s`),
        steps: ["v_A relative to B = v_A − v_B.", `= ${vec(va[0] - vb[0], va[1] - vb[1])} m/s.`],
      };
    },
  ],
  "15|Acceleration": [
    (rng) => {
      const u = rng.int(0, 10);
      const a = rng.int(1, 5);
      const t = rng.int(2, 8);
      return {
        prompt: `A car moving at ${u} m/s accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`,
        options: options(`${u + a * t} m/s`, [`${(u + a) * t} m/s`, `${a * t} m/s`, `${u * t + a} m/s`], (k) => `${u + a * t + k} m/s`),
        steps: ["v = u + at.", `= ${u} + ${a} × ${t} = ${u + a * t} m/s.`],
      };
    },
    (rng) => {
      const u = rng.int(10, 30);
      const t = rng.int(2, 5);
      const v = u - t * rng.int(1, Math.floor(u / t));
      const a = (v - u) / t;
      return {
        prompt: `A cyclist slows from ${u} m/s to ${v} m/s in ${t} s. Find the acceleration.`,
        options: options(`${signed(a)} m/s²`, [`${signed(-a)} m/s²`, `${num((u + v) / t, 2)} m/s²`, `${u - v} m/s²`], (k) => `${signed(a - k)} m/s²`),
        steps: ["a = (v − u) ÷ t.", `= (${v} − ${u}) ÷ ${t} = ${signed(a)} m/s² (a retardation).`],
      };
    },
  ],
  "15|Motion of aircraft and boat": [
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      const k = rng.pick([2, 5, 10]);
      return {
        prompt: `A boat heads straight across a river at ${b * k} m/min while the current flows at ${a * k} m/min. Find the boat's resultant speed.`,
        options: options(`${c * k} m/min`, [`${(a + b) * k} m/min`, `${(b - a) * k} m/min`, `${b * k} m/min`], (j) => `${c * k + j} m/min`),
        steps: [`The two velocities are at right angles.`, `√(${b * k}² + ${a * k}²) = ${c * k} m/min.`],
      };
    },
    (rng) => {
      const v = rng.int(200, 500);
      const w = rng.int(20, 80);
      const head = rng.pick([true, false]);
      return {
        prompt: `An aircraft flies at ${v} km/h in still air. Find its ground speed when there is a ${w} km/h ${head ? "headwind (wind blowing against it)" : "tailwind (wind blowing behind it)"}.`,
        options: options(`${head ? v - w : v + w} km/h`, [`${head ? v + w : v - w} km/h`, `${v} km/h`, `${Math.round(Math.sqrt(v * v + w * w))} km/h`], (k) => `${(head ? v - w : v + w) + 10 * k} km/h`),
        steps: [head ? "A headwind slows the plane: subtract." : "A tailwind speeds it up: add.", `${head ? v - w : v + w} km/h.`],
      };
    },
  ],
};

// ---------- Chapter 16: Vectors II (scalar product) ----------

const ch16: ExtraMakers = {
  "16|The scalar product of two vectors": [
    (rng) => {
      const a = [rng.int(-5, 5), rng.int(-5, 5)];
      const b = [rng.int(-5, 5), rng.int(-5, 5)];
      const d = a[0] * b[0] + a[1] * b[1];
      return {
        prompt: `Find a · b when a = ${vec(a[0], a[1])} and b = ${vec(b[0], b[1])}.`,
        options: options(signed(d), [signed(a[0] * b[1] + a[1] * b[0]), signed(a[0] * b[0] - a[1] * b[1]), signed(-d)], (k) => signed(d + k)),
        steps: ["a · b = a₁b₁ + a₂b₂.", `= ${signed(a[0])} × ${signed(b[0])} + ${signed(a[1])} × ${signed(b[1])} = ${signed(d)}.`],
      };
    },
    (rng) => {
      const A = rng.int(2, 8);
      const B = rng.int(2, 8);
      const t = rng.pick([60, 90, 120]);
      const d = A * B * Math.cos((t * Math.PI) / 180);
      return {
        prompt: `|a| = ${A}, |b| = ${B} and the angle between them is ${t}°. Find a · b.`,
        options: options(signed(num(d)), [String(A * B), signed(num(-d || A * B / 2)), String(A + B)], (k) => signed(num(d + k))),
        steps: ["a · b = |a||b| cos θ.", `= ${A} × ${B} × cos ${t}° = ${signed(num(d))}.`],
      };
    },
  ],
  "16|Projections": [
    (rng) => {
      const [p, q, r] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
      const a = [rng.int(1, 9), rng.int(1, 9)];
      const d = a[0] * p + a[1] * q;
      return {
        prompt: `Find the scalar projection of a = ${vec(a[0], a[1])} on b = ${vec(p, q)}.`,
        options: options(num(d / r, 2), [String(d), num(d / (r * r), 2), num(d / Math.hypot(a[0], a[1]), 2)], (k) => num(d / r + k, 2)),
        steps: [`a · b = ${d}; |b| = ${r}.`, `Projection = a · b ÷ |b| = ${num(d / r, 2)}.`],
      };
    },
    (rng) => {
      const A = rng.int(4, 12);
      const t = rng.pick([30, 45, 60]);
      const v = A * Math.cos((t * Math.PI) / 180);
      return {
        prompt: `A vector of length ${A} makes ${t}° with a line. Find the length of its projection on the line (to 2 d.p.).`,
        options: options(num(v, 2), [num(A * Math.sin((t * Math.PI) / 180), 2), String(A), num(A / 2 === v ? A : A / 2, 2)], (k) => num(v + k, 2)),
        steps: ["Projection = |a| cos θ.", `${A} × cos ${t}° = ${num(v, 2)}.`],
      };
    },
  ],
  "16|Basic properties of the dot product": [
    fact([
      { q: "i · i = ?", a: "1", w: ["0", "i", "−1"] },
      { q: "i · j = ?", a: "0", w: ["1", "k", "−1"], why: "i and j are perpendicular." },
      { q: "a · b = b · a is called the:", a: "commutative property", w: ["associative property", "distributive property", "closure property"] },
      { q: "a · a = ?", a: "|a|²", w: ["|a|", "0", "2a"] },
    ]),
    (rng) => {
      const a = [rng.int(-6, 6), rng.int(-6, 6)];
      return {
        prompt: `a = ${vec(a[0], a[1])}. Find a · a.`,
        options: options(String(a[0] ** 2 + a[1] ** 2), [String(a[0] + a[1]), String(2 * (a[0] + a[1])), num(Math.hypot(a[0], a[1]), 2)], (k) => String(a[0] ** 2 + a[1] ** 2 + k)),
        steps: ["a · a = |a|².", `${a[0]}² + ${a[1]}² = ${a[0] ** 2 + a[1] ** 2}.`],
      };
    },
  ],
  "16|Some trigonometric applications of the dot product": [
    (rng) => {
      const pairs: [number[], number[], number][] = [[[1, 0], [1, 1], 45], [[1, 0], [0, 1], 90], [[3, 4], [4, -3], 90], [[1, 1], [-1, 1], 90], [[2, 0], [-1, 0], 180]];
      const [a, b, t] = rng.pick(pairs);
      return {
        prompt: `Find the angle between ${vec(a[0], a[1])} and ${vec(b[0], b[1])}.`,
        options: options(`${t}°`, ["0°", "30°", "60°", "45°", "90°", "180°"].filter((x) => x !== `${t}°`).slice(0, 3), () => "120°"),
        steps: [`a · b = ${a[0] * b[0] + a[1] * b[1]}, |a||b| = ${num(Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]), 3)}.`, `cos θ = ${num((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1])), 3)}, so θ = ${t}°.`],
      };
    },
    (rng) => {
      const a = [rng.int(1, 6), rng.int(1, 6)];
      const b = [rng.int(-6, 6), rng.int(1, 6)];
      const c = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]));
      const t = deg(Math.acos(c));
      return {
        prompt: `Find, to the nearest degree, the angle between ${vec(a[0], a[1])} and ${vec(b[0], b[1])}.`,
        options: options(`${Math.round(t)}°`, [`${Math.round(180 - t)}°`, `${Math.round(90 - t) || 45}°`, `${Math.round(t) + 10}°`].filter((x) => x !== `${Math.round(t)}°`), (k) => `${Math.round(t) + k}°`),
        steps: [`cos θ = ${a[0] * b[0] + a[1] * b[1]} ÷ (${num(Math.hypot(a[0], a[1]), 3)} × ${num(Math.hypot(b[0], b[1]), 3)}) = ${fixed(c, 4)}.`, `θ ≈ ${Math.round(t)}°.`],
      };
    },
  ],
  "16|Some geometrical applications of the dot product": [
    (rng) => {
      const a = rng.int(1, 6);
      const b = rng.int(1, 6);
      return {
        prompt: `Find k if ${vec(a, b)} and ${b}i + kj are perpendicular.`,
        options: options(signed(-a), [signed(a), signed(num(-b / a, 2)), signed(num(b / a, 2))], (k) => signed(-a - k)),
        steps: ["Perpendicular means the dot product is 0.", `${a} × ${b} + ${b}k = 0, so k = ${signed(-a)}.`],
      };
    },
    fact([
      { q: "If a · b = 0 and neither vector is zero, then a and b are:", a: "perpendicular", w: ["parallel", "equal", "in the same direction"] },
      { q: "The dot product can be used to show that the angle in a semicircle is:", a: "90°", w: ["60°", "180°", "45°"] },
      { q: "For the work done by a force F moving a body through displacement d, we use:", a: "F · d", w: ["|F| + |d|", "F − d", "|F|/|d|"] },
    ]),
  ],
};

// ---------- Chapter 17: Graphical representation of data ----------

const ch17: ExtraMakers = {
  "17|The subject of statistics": [
    fact([
      { q: "Statistics is the study of:", a: "collecting, organising, presenting and interpreting data", w: ["only drawing graphs", "only calculating averages", "shapes and angles"] },
      { q: "A sample is:", a: "a part of the population chosen to study", w: ["the whole population", "a type of graph", "the mean of the data"] },
      { q: "The whole group being studied is called the:", a: "population", w: ["sample", "frequency", "class"] },
    ]),
    fact([
      { q: "Data you collect yourself (for example by a survey) is called:", a: "primary data", w: ["secondary data", "grouped data", "discrete data"] },
      { q: "Data taken from newspapers or reports is called:", a: "secondary data", w: ["primary data", "raw data only", "continuous data"] },
    ]),
  ],
  "17|Classification of data": [
    fact([
      { q: "Which of these is continuous data?", a: "the heights of students", w: ["the number of goals scored", "shoe sizes", "the number of children in a family"] },
      { q: "Which of these is discrete data?", a: "the number of cars in a car park", w: ["the time taken to run 100 m", "the mass of a bag of rice", "the temperature at noon"] },
      { q: "Favourite colours of students is an example of:", a: "qualitative (categorical) data", w: ["continuous data", "discrete numerical data", "grouped data"] },
    ]),
    fact([
      { q: "Data in the order it was collected, not yet arranged, is called:", a: "raw data", w: ["grouped data", "cumulative data", "a frequency table"] },
      { q: "Age in years last birthday is usually treated as:", a: "discrete data", w: ["qualitative data", "continuous data that cannot be grouped", "not data"] },
    ]),
  ],
  "17|Grouped frequency distribution": [
    (rng) => {
      const lo = rng.int(1, 9) * 10;
      const w = rng.pick([5, 10]);
      return {
        prompt: `For the class ${lo} – ${lo + w - 1}, find the class mark (mid-value).`,
        options: options(num(lo + (w - 1) / 2), [String(lo + w), num(lo + w / 2 + 1), String(lo)], (k) => num(lo + (w - 1) / 2 + k)),
        steps: [`Class mark = (${lo} + ${lo + w - 1}) ÷ 2.`, `= ${num(lo + (w - 1) / 2)}.`],
      };
    },
  ],
  "17|Cumulative frequency distribution": [
    (rng) => {
      const fs = Array.from({ length: 5 }, () => rng.int(2, 12));
      const i = rng.int(1, 4);
      const cf = fs.slice(0, i + 1).reduce((a, b) => a + b, 0);
      return {
        prompt: `Frequencies of five classes are ${fs.join(", ")}. Find the cumulative frequency of class ${i + 1}.`,
        options: options(String(cf), [String(fs[i]), String(cf - fs[0]), String(fs.reduce((a, b) => a + b, 0))], (k) => String(cf + k)),
        steps: ["Cumulative frequency = running total.", `${fs.slice(0, i + 1).join(" + ")} = ${cf}.`],
      };
    },
    fact([
      { q: "A cumulative frequency curve is also called an:", a: "ogive", w: ["histogram", "pie chart", "frequency polygon"] },
      { q: "In a cumulative frequency curve, cumulative frequency is plotted against the:", a: "upper class boundary", w: ["class mark", "lower class limit", "class width"] },
    ]),
  ],
};

// ---------- Chapter 18: Measures of central tendency ----------

const ch18: ExtraMakers = {
  "18|Central tendency": [
    (rng) => {
      const xs = Array.from({ length: 5 }, () => rng.int(2, 20));
      const s = xs.reduce((a, b) => a + b, 0);
      return {
        prompt: `Find the mean of ${xs.join(", ")}.`,
        options: options(num(s / 5, 2), [String(s), num(s / 4, 2), num([...xs].sort((a, b) => a - b)[2])], (k) => num(s / 5 + k, 2)),
        steps: [`Sum = ${s}.`, `Mean = ${s} ÷ 5 = ${num(s / 5, 2)}.`],
      };
    },
    (rng) => {
      const n = rng.int(5, 10);
      const m = rng.int(10, 40);
      const x = m + rng.int(5, 20);
      const nm = (n * m + x) / (n + 1);
      return {
        prompt: `The mean of ${n} numbers is ${m}. A number ${x} is added. Find the new mean (to 2 d.p. where needed).`,
        options: options(num(nm, 2), [num((m + x) / 2, 2), String(m), num((n * m + x) / n, 2)], (k) => num(nm + k, 2)),
        steps: [`New total = ${n} × ${m} + ${x} = ${n * m + x}.`, `New mean = ${n * m + x} ÷ ${n + 1} = ${num(nm, 2)}.`],
      };
    },
  ],
  "18|The median": [
    (rng) => {
      const n = rng.pick([7, 9, 11]);
      const xs = Array.from({ length: n }, () => rng.int(1, 50));
      const s = [...xs].sort((a, b) => a - b);
      return {
        prompt: `Find the median of ${xs.join(", ")}.`,
        options: options(String(s[(n - 1) / 2]), [String(xs[(n - 1) / 2]), num(xs.reduce((a, b) => a + b, 0) / n, 1), String(s[(n + 1) / 2])], (k) => String(s[(n - 1) / 2] + k)),
        steps: [`In order: ${s.join(", ")}.`, `The middle (${(n + 1) / 2}th) value is ${s[(n - 1) / 2]}.`],
      };
    },
    (rng) => {
      const n = rng.int(20, 60) * 2;
      return {
        prompt: `On an ogive for ${n} students, which cumulative frequency do you read across from to find the median?`,
        options: options(String(n / 2), [String(n / 4), String((3 * n) / 4), String(n)], (k) => String(n / 2 + k)),
        steps: ["The median is the middle value.", `½ × ${n} = ${n / 2}.`],
      };
    },
  ],
  "18|The mode": [
    (rng) => {
      const base = rng.int(1, 20);
      const xs = [base, base + 2, base + 2, base + 5, base + 5, base + 5, base + 7, base + 1];
      return {
        prompt: `Find the mode of ${rng.shuffle(xs).join(", ")}.`,
        options: options(String(base + 5), [String(base + 2), num(xs.reduce((a, b) => a + b, 0) / 8, 2), String(base + 7)], (k) => String(base + 5 + k + 3)),
        steps: [`${base + 5} appears 3 times, more than any other value.`],
      };
    },
    (rng) => {
      const classes = ["10–19", "20–29", "30–39", "40–49", "50–59"];
      const fs = classes.map(() => rng.int(2, 9));
      const i = rng.int(0, 4);
      fs[i] = Math.max(...fs) + 2;
      return {
        prompt: `Frequencies: ${classes.map((c, j) => `${c}: ${fs[j]}`).join(", ")}. Which is the modal class?`,
        options: options(classes[i], classes.filter((_, j) => j !== i).slice(0, 3), () => "none"),
        steps: [`The highest frequency is ${fs[i]}.`, `Modal class = ${classes[i]}.`],
      };
    },
  ],
  "18|Median and mode from interpolation formulae": [
    (rng) => {
      const L = rng.pick([19.5, 29.5, 39.5]);
      const h = 10;
      const d1 = rng.int(2, 8);
      const d2 = rng.int(2, 8);
      const mode = L + (d1 / (d1 + d2)) * h;
      return {
        prompt: `For the modal class, L = ${L}, Δ₁ = ${d1}, Δ₂ = ${d2} and class width c = ${h}. Find the mode using L + (Δ₁/(Δ₁ + Δ₂))c, to 2 d.p.`,
        options: options(fixed(mode, 2), [fixed(L + (d2 / (d1 + d2)) * h, 2), fixed(L + d1, 2), fixed(L + h / 2, 2)], (k) => fixed(mode + k / 2, 2)),
        steps: [`${d1}/(${d1} + ${d2}) × ${h} = ${fixed((d1 / (d1 + d2)) * h, 2)}.`, `Mode = ${L} + ${fixed((d1 / (d1 + d2)) * h, 2)} = ${fixed(mode, 2)}.`],
      };
    },
  ],
  "18|Advantages and disadvantages of mean, median and mode": [
    fact([
      { q: "Which average is most affected by an extremely large value?", a: "the mean", w: ["the median", "the mode", "none of them"] },
      { q: "House prices often include a few very expensive houses. The best average to describe a typical price is the:", a: "median", w: ["mean", "range", "sum"] },
      { q: "The only average that can be used for non-numerical data (e.g. favourite colour) is the:", a: "mode", w: ["mean", "median", "range"] },
    ]),
    fact([
      { q: "An advantage of the mean is that it:", a: "uses every value in the data", w: ["is never affected by extreme values", "always is a data value", "works for colours"] },
      { q: "A disadvantage of the mode is that:", a: "there may be no mode or more than one mode", w: ["it uses every value", "it is hard to find", "it needs a formula"] },
    ]),
  ],
};

// ---------- Chapter 19: Measures of dispersion ----------

const ch19: ExtraMakers = {
  "19|Dispersion": [
    (rng) => {
      const xs = Array.from({ length: 6 }, () => rng.int(5, 60));
      const r = Math.max(...xs) - Math.min(...xs);
      return {
        prompt: `Find the range of ${xs.join(", ")}.`,
        options: options(String(r), [String(Math.max(...xs)), String(Math.max(...xs) + Math.min(...xs)), String(r + 1)], (k) => String(r + k + 1)),
        steps: [`Range = ${Math.max(...xs)} − ${Math.min(...xs)} = ${r}.`],
      };
    },
    fact([
      { q: "Measures of dispersion tell us:", a: "how spread out the data are", w: ["the middle value", "the most common value", "the total of the data"] },
      { q: "Which is NOT a measure of dispersion?", a: "the median", w: ["the range", "the standard deviation", "the mean deviation"] },
      { q: "Two classes have the same mean mark, but class A has a smaller standard deviation. This means class A's marks are:", a: "closer together (more consistent)", w: ["higher", "lower", "more spread out"] },
    ]),
  ],
  "19|The mean deviation": [
    (rng) => {
      const m = rng.int(5, 15);
      const ds = [rng.int(1, 4), rng.int(1, 4)];
      const xs = [m - ds[0], m + ds[0], m - ds[1], m + ds[1], m];
      const md = (2 * ds[0] + 2 * ds[1]) / 5;
      return {
        prompt: `Find the mean deviation of ${xs.join(", ")} (the mean is ${m}).`,
        options: options(num(md, 2), ["0", num((2 * ds[0] + 2 * ds[1]) / 4, 2), num(Math.sqrt((2 * ds[0] ** 2 + 2 * ds[1] ** 2) / 5), 2)], (k) => num(md + k, 2)),
        steps: [`|x − ${m}|: ${xs.map((x) => Math.abs(x - m)).join(", ")}.`, `Sum = ${2 * ds[0] + 2 * ds[1]}; ÷ 5 = ${num(md, 2)}.`],
      };
    },
    fact([
      { q: "In the mean deviation we use |x − x̄| because:", a: "otherwise the deviations add up to zero", w: ["it makes the answer bigger", "negative numbers are not allowed in data", "it gives the median"] },
      { q: "The mean deviation is the mean of the:", a: "absolute deviations from the mean", w: ["squared deviations", "data values", "frequencies"] },
    ]),
  ],
  "19|Variance and standard deviation": [
    (rng) => {
      const m = rng.int(5, 15);
      const d = rng.int(1, 5);
      const xs = [m - d, m, m + d];
      const v = (2 * d * d) / 3;
      return {
        prompt: `Find the variance of ${xs.join(", ")}.`,
        options: options(num(v, 2), [num(Math.sqrt(v), 2), num((2 * d) / 3, 2), num(2 * d * d, 2)], (k) => num(v + k, 2)),
        steps: [`Mean = ${m}. Squared deviations: ${d * d}, 0, ${d * d}.`, `Variance = ${2 * d * d} ÷ 3 = ${num(v, 2)}.`],
      };
    },
  ],
  "19|Coefficient of variation": [
    (rng) => {
      const m = rng.int(20, 80);
      const s = rng.int(2, 15);
      return {
        prompt: `A set of data has mean ${m} and standard deviation ${s}. Find the coefficient of variation (to 1 d.p.).`,
        options: options(`${fixed((s / m) * 100, 1)}%`, [`${fixed((m / s) * 100, 1)}%`, `${fixed(s / m, 1)}%`, `${s}%`], (k) => `${fixed((s / m) * 100 + k, 1)}%`),
        steps: ["CV = (σ ÷ x̄) × 100%.", `${s} ÷ ${m} × 100 = ${fixed((s / m) * 100, 1)}%.`],
      };
    },
    (rng) => {
      const m1 = rng.int(40, 70);
      const s1 = rng.int(5, 12);
      const m2 = rng.int(40, 70);
      const s2 = rng.int(5, 12);
      const c1 = s1 / m1;
      const c2 = s2 / m2;
      const more = c1 < c2 ? "Class A" : c1 > c2 ? "Class B" : "Both equally";
      return {
        prompt: `Class A: mean ${m1}, s.d. ${s1}. Class B: mean ${m2}, s.d. ${s2}. Which class is more consistent (smaller coefficient of variation)?`,
        options: options(more, ["Class A", "Class B", "Both equally", "Cannot tell"].filter((x) => x !== more), () => "Neither"),
        steps: [`CV A = ${fixed(c1 * 100, 1)}%, CV B = ${fixed(c2 * 100, 1)}%.`, `The smaller CV is more consistent: ${more}.`],
      };
    },
  ],
};

// ---------- Chapter 20: Operations research ----------

const ch20: ExtraMakers = {
  "20|Definition of operations research": [
    fact([
      { q: "Operations research uses mathematics mainly to:", a: "help managers make the best decisions", w: ["draw maps", "write computer games", "measure angles"] },
      { q: "In operations research, the \"best\" solution is called the:", a: "optimal solution", w: ["feasible region", "constraint", "variable"] },
      { q: "Operations research is also known as:", a: "operational research or management science", w: ["pure geometry", "number theory", "statistics only"] },
    ]),
    fact([
      { q: "Which problem is an operations research problem?", a: "choosing how many of two products to make for the most profit", w: ["finding the area of a circle", "solving x + 2 = 5", "converting 10 to binary"] },
      { q: "A limit such as \"at most 40 hours of labour\" is called a:", a: "constraint", w: ["objective", "variable", "optimal point"] },
    ]),
  ],
  "20|History and nature of operations research": [
    fact([
      { q: "Operations research began as a subject during:", a: "the Second World War", w: ["the Middle Ages", "the 1990s", "the time of Pythagoras"], why: "Teams of scientists helped plan military operations." },
      { q: "Operations research is usually done by:", a: "teams with people from different fields", w: ["one person only", "machines with no people", "only accountants"] },
    ]),
    fact([
      { q: "A key feature of operations research is that it:", a: "looks at the whole system, not one part alone", w: ["ignores costs", "uses no numbers", "avoids models"] },
      { q: "The simplex method, used in linear programming, was developed by:", a: "George Dantzig", w: ["Isaac Newton", "Euclid", "Pythagoras"] },
    ]),
  ],
  "20|Steps in operations research": [
    fact([
      { q: "The first step in an operations research study is to:", a: "define the problem", w: ["implement the solution", "test the model", "write the report"] },
      { q: "After building a model, the next step is usually to:", a: "solve the model and test it", w: ["define the problem again", "ignore the data", "stop the study"] },
      { q: "The last step in operations research is to:", a: "implement the solution and keep checking it", w: ["collect data", "define the problem", "build a model"] },
    ]),
    fact([
      { q: "Which comes first in operations research?", a: "collect data", w: ["implement the solution", "check the results in practice", "write the final report"] },
      { q: "Testing a model against real data is called:", a: "validation", w: ["implementation", "definition", "observation"] },
    ]),
  ],
  "20|Models in operations research": [
    fact([
      { q: "An equation or set of inequalities that describes a problem is a:", a: "mathematical (symbolic) model", w: ["physical model", "iconic model", "analogue model"] },
      { q: "A scale model of a building is an example of an:", a: "iconic (physical) model", w: ["mathematical model", "analogue model", "linear model"] },
      { q: "A model in which some values happen by chance is called:", a: "probabilistic (stochastic)", w: ["deterministic", "iconic", "linear"] },
    ]),
    fact([
      { q: "A model in which every value is known exactly is called:", a: "deterministic", w: ["probabilistic", "iconic", "stochastic"] },
      { q: "Which of these is a mathematical model?", a: "Maximise P = 5x + 3y subject to x + y ≤ 10", w: ["a toy car", "a globe", "a photograph of a factory"] },
    ]),
  ],
  "20|Simultaneous inequalities": [
    (rng) => {
      const a = rng.int(4, 10);
      const b = rng.int(4, 10);
      const pts: [number, number][] = [[1, 1], [a + 1, 1], [1, b + 1], [a, b]];
      return {
        prompt: `Which point satisfies x ≥ 0, y ≥ 0, x + y ≤ ${Math.min(a, b) + 2} and x < ${a}?`,
        options: options("(1, 1)", pts.slice(1).map(([x, y]) => `(${x}, ${y})`), (k) => `(${a + k}, ${b})`),
        steps: [`(1, 1): 1 + 1 = 2 ≤ ${Math.min(a, b) + 2} and 1 < ${a} ✓.`, "Each other point breaks at least one inequality."],
      };
    },
    (rng) => {
      const c = rng.int(3, 8);
      let n = 0;
      for (let x = 0; x <= c; x++) for (let y = 0; y <= c; y++) if (x + y <= c) n++;
      return {
        prompt: `How many points with whole-number coordinates satisfy x ≥ 0, y ≥ 0 and x + y ≤ ${c}?`,
        options: options(String(n), [String((c + 1) ** 2), String(c * c), String(n - c - 1)], (k) => String(n + k)),
        steps: [`For x = 0, 1, …, ${c} there are ${c + 1}, ${c}, …, 1 values of y.`, `Total = ${n}.`],
      };
    },
  ],
  "20|Linear programming": [
    (rng) => {
      const q = rng.int(2, 6);
      const verts: [number, number][] = [[0, 0], [rng.int(3, 8), 0], [0, rng.int(3, 8)], [rng.int(2, 5), rng.int(2, 5)]];
      let p = rng.int(2, 6);
      const valsFor = (pp: number) => verts.map(([x, y]) => pp * x + q * y);
      while (valsFor(p).filter((v) => v === Math.max(...valsFor(p))).length > 1) p++;
      const vals = valsFor(p);
      const best = Math.max(...vals);
      const at = verts[vals.indexOf(best)];
      return {
        prompt: `The corners of a feasible region are ${verts.map(([x, y]) => `(${x}, ${y})`).join(", ")}. Find the maximum of P = ${p}x + ${q}y.`,
        options: options(`${best} at (${at[0]}, ${at[1]})`, vals.filter((v) => v !== best).map((v) => `${v} at (${verts[vals.indexOf(v)][0]}, ${verts[vals.indexOf(v)][1]})`), (k) => `${best + k} at (${at[0]}, ${at[1]})`),
        steps: [verts.map(([x, y], i) => `(${x}, ${y}): ${vals[i]}`).join("; ") + ".", `The largest is ${best}.`],
      };
    },
  ],
  "20|Transportation model": [
    fact([
      { q: "A transportation problem is balanced when:", a: "total supply = total demand", w: ["all costs are equal", "there are two sources", "supply is greater than demand"] },
      { q: "The north-west corner method is used to find:", a: "a first (initial) feasible solution", w: ["the final optimal cost", "the mean cost", "the number of sources"] },
      { q: "With m sources and n destinations, a non-degenerate basic solution uses how many routes?", a: "m + n − 1", w: ["m × n", "m + n", "m − n"] },
    ]),
    (rng) => {
      const s = [rng.int(20, 50), rng.int(20, 50)];
      const d1 = rng.int(10, s[0] + s[1] - 10);
      const d2 = s[0] + s[1] - d1;
      const c = [[rng.int(2, 9), rng.int(2, 9)], [rng.int(2, 9), rng.int(2, 9)]];
      const x11 = Math.min(s[0], d1);
      const x12 = s[0] - x11;
      const x21 = d1 - x11;
      const x22 = d2 - x12;
      const cost = x11 * c[0][0] + x12 * c[0][1] + x21 * c[1][0] + x22 * c[1][1];
      return {
        prompt: `Supplies: S₁ = ${s[0]}, S₂ = ${s[1]}. Demands: D₁ = ${d1}, D₂ = ${d2}. Costs per unit: S₁→D₁ ₦${c[0][0]}, S₁→D₂ ₦${c[0][1]}, S₂→D₁ ₦${c[1][0]}, S₂→D₂ ₦${c[1][1]}. Find the total cost of the north-west corner allocation.`,
        options: options(`₦${cost}`, [`₦${s[0] * c[0][0] + s[1] * c[1][1]}`, `₦${(s[0] + s[1]) * Math.min(...c.flat())}`, `₦${cost + 10}`], (k) => `₦${cost + 5 * k}`),
        steps: [`S₁→D₁ = ${x11}, S₁→D₂ = ${x12}, S₂→D₁ = ${x21}, S₂→D₂ = ${x22}.`, `Cost = ${x11}×${c[0][0]} + ${x12}×${c[0][1]} + ${x21}×${c[1][0]} + ${x22}×${c[1][1]} = ₦${cost}.`],
      };
    },
  ],
  "20|Assignment models": [
    (rng) => {
      const c = [[rng.int(2, 9), rng.int(2, 9)], [rng.int(2, 9), rng.int(2, 9)]];
      const a = c[0][0] + c[1][1];
      const b = c[0][1] + c[1][0];
      const best = Math.min(a, b);
      const plan = a <= b ? "A→1, B→2" : "A→2, B→1";
      return {
        prompt: `Workers A and B can do jobs 1 and 2. Times (hours): A: job 1 ${c[0][0]}, job 2 ${c[0][1]}; B: job 1 ${c[1][0]}, job 2 ${c[1][1]}. Each does one job. Which assignment gives the least total time?`,
        options: options(`${plan}, ${best} hours`, [`${plan === "A→1, B→2" ? "A→2, B→1" : "A→1, B→2"}, ${Math.max(a, b)} hours`, `${plan}, ${Math.max(a, b)} hours`, `${plan}, ${best + 1} hours`], (k) => `${plan}, ${best + k + 1} hours`),
        steps: [`A→1, B→2: ${c[0][0]} + ${c[1][1]} = ${a}. A→2, B→1: ${c[0][1]} + ${c[1][0]} = ${b}.`, `Least: ${plan}, ${best} hours.`],
      };
    },
    fact([
      { q: "In an assignment problem, each worker is given:", a: "exactly one job", w: ["every job", "no job", "two jobs"] },
      { q: "The Hungarian method is used to solve:", a: "assignment problems", w: ["quadratic equations", "probability problems", "vector problems"] },
      { q: "In the Hungarian method, the first step is to:", a: "subtract the smallest number in each row from that row", w: ["add all the numbers", "find the mean of each row", "multiply each column by 2"] },
    ]),
  ],
};

export const FM1_EXTRA_C: ExtraMakers = { ...ch15, ...ch16, ...ch17, ...ch18, ...ch19, ...ch20 };
