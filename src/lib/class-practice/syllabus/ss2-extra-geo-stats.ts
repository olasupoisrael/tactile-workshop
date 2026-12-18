// src/lib/class-practice/syllabus/ss2-extra-geo-stats.ts
// More kinds of question for SSS 2 Chapters 12–18 (sine and cosine rules,
// bearings, histograms, statistics, probability), so every section has at
// least three. Trig and bearing questions with numbers carry a diagram.
import type { Rng } from "@/lib/curriculum/types";
import { triangleFromAngles, triangleFromSides } from "@/lib/geometry/plane";
import { journeyFigure, triangleFigure, unitAngleFigure } from "@/lib/geometry/plane-figures";
import { rightTrigFigure } from "@/lib/geometry/trig-figures";
import type { ExtraMakers } from "./extras";
import { fixed, frac, num, options } from "./helpers";
import type { MadeQuestion } from "./types";

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const three = (b: number) => `${String(((Math.round(b) % 360) + 360) % 360).padStart(3, "0")}°`;
const four = (answer: string, others: readonly string[]): [string, string, string, string] =>
  [answer, ...others.filter((o) => o !== answer).slice(0, 3)] as [string, string, string, string];

// ---------- Chapter 12: Sine and cosine rules ----------

const ch12: ExtraMakers = {
  "12|Trigonometric ratios from 0° to 360°": [
    (rng) => {
      const c = rng.pick([
        { eq: "sin θ = −1/2", a: [210, 330], why: "sin is negative in quadrants 3 and 4; the acute angle is 30°" },
        { eq: "cos θ = −1/2", a: [120, 240], why: "cos is negative in quadrants 2 and 3; the acute angle is 60°" },
        { eq: "tan θ = −1", a: [135, 315], why: "tan is negative in quadrants 2 and 4; the acute angle is 45°" },
        { eq: "sin θ = √3/2", a: [60, 120], why: "sin is positive in quadrants 1 and 2; the acute angle is 60°" },
        { eq: "cos θ = 1/√2", a: [45, 315], why: "cos is positive in quadrants 1 and 4; the acute angle is 45°" },
      ]);
      const [x, y] = c.a;
      return {
        prompt: `Solve ${c.eq} for θ from 0° to 360°.`,
        figure: unitAngleFigure(x, "θ"),
        options: four(`θ = ${x}° or ${y}°`, [`θ = ${(x + 180) % 360}° or ${(y + 180) % 360}°`, `θ = ${x}° only`, `θ = ${180 - x < 0 ? 360 - x : 180 - x}° or ${360 - y}°`]),
        steps: [`${c.why.charAt(0).toUpperCase()}${c.why.slice(1)}.`, `θ = ${x}° or ${y}°.`],
      };
    },
    (rng) => {
      const t = rng.pick([120, 135, 150, 210, 225, 240, 300, 315, 330]);
      const fn = rng.pick(["sin", "cos", "tan"] as const);
      const q = Math.floor(t / 90) + 1;
      const ref = q === 2 ? 180 - t : q === 3 ? t - 180 : 360 - t;
      const pos = (q === 2 && fn === "sin") || (q === 3 && fn === "tan") || (q === 4 && fn === "cos");
      const ans = `${pos ? "" : "−"}${fn} ${ref}°`;
      return {
        prompt: `Express ${fn} ${t}° in terms of the same ratio of an acute angle.`,
        figure: unitAngleFigure(t, `${t}°`),
        options: options(ans, [`${pos ? "−" : ""}${fn} ${ref}°`, `${pos ? "" : "−"}${fn} ${90 - ref}°`, `${fn} ${t - 90}°`], (k) => `${fn} ${ref + 10 * k}°`),
        steps: [`${t}° is in quadrant ${q}; its acute angle to the x-axis is ${ref}°.`, `${fn} is ${pos ? "positive" : "negative"} there, so ${fn} ${t}° = ${ans}.`],
      };
    },
  ],
  "12|The sine rule": [
    (rng) => {
      const A = rng.int(35, 75);
      const B = rng.int(35, 75);
      const C = 180 - A - B;
      const a = rng.int(6, 20);
      const c = (a * Math.sin(rad(C))) / Math.sin(rad(A));
      return {
        prompt: `In triangle ABC, A = ${A}°, B = ${B}° and a = ${a} cm. Find c, to 1 decimal place.`,
        figure: triangleFigure(triangleFromAngles(1, A, B), { a: `${a} cm`, c: "?", A: `${A}°`, B: `${B}°` }),
        options: options(`${fixed(c, 1)} cm`, [`${fixed((a * Math.sin(rad(B))) / Math.sin(rad(A)), 1)} cm`, `${fixed((a * Math.sin(rad(A))) / Math.sin(rad(C)), 1)} cm`, `${fixed(c + 1, 1)} cm`], (k) => `${fixed(c + 2 * k, 1)} cm`),
        steps: [`First C = 180° − ${A}° − ${B}° = ${C}°.`, "Sine rule: a/sin A = c/sin C.", `So c = ${a} × sin ${C}° ÷ sin ${A}° ≈ ${fixed(c, 1)} cm.`],
      };
    },
  ],
  "12|The cosine rule": [
    (rng) => {
      let a = 0, b = 0, c = 0;
      do {
        [a, b, c] = [rng.int(4, 12), rng.int(4, 12), rng.int(6, 15)];
      } while (!(c > a && c > b && c < a + b) || a * a + b * b === c * c);
      const C = deg(Math.acos((a * a + b * b - c * c) / (2 * a * b)));
      return {
        prompt: `A triangle has sides ${a} cm, ${b} cm and ${c} cm. Find its largest angle, to the nearest degree.`,
        figure: triangleFigure(triangleFromSides(a, b, c), { a: `${a} cm`, b: `${b} cm`, c: `${c} cm`, C: "?" }),
        options: options(`${Math.round(C)}°`, [`${Math.round(180 - C)}°`, `${Math.round(deg(Math.acos((b * b + c * c - a * a) / (2 * b * c))))}°`, `${Math.round(C) + 10}°`], (k) => `${Math.round(C) + 4 * k}°`),
        steps: ["The largest angle is opposite the longest side.", "Cosine rule for an angle: cos C = (a² + b² − c²) ÷ 2ab.", `cos C = (${a}² + ${b}² − ${c}²) ÷ (2 × ${a} × ${b}) = ${fixed((a * a + b * b - c * c) / (2 * a * b), 4)}.`, `C ≈ ${Math.round(C)}°.`],
        tip: "A negative cosine means the angle is obtuse.",
      };
    },
  ],
  "12|Application of sine and cosine rules": [
    (rng) => {
      const a = rng.int(5, 14);
      const b = rng.int(5, 14);
      const C = rng.pick([30, 45, 60, 90]);
      const area = 0.5 * a * b * Math.sin(rad(C));
      const shown = fixed(area, 2);
      return {
        prompt: `A triangle has sides ${a} cm and ${b} cm and an area of ${shown} cm². Find the acute angle between those sides.`,
        figure: triangleFigure({ C: [0, 0], B: [a, 0], A: [b * Math.cos(rad(C)), b * Math.sin(rad(C))] }, { a: `${a} cm`, b: `${b} cm`, C: "?" }),
        options: four(`${C}°`, ["30°", "45°", "60°", "90°", "15°"].filter((o) => o !== `${C}°`)),
        steps: ["Area = ½ab sin C, so sin C = 2 × area ÷ (ab).", `sin C = ${fixed((2 * area) / (a * b), 4)}, so C = ${C}°.`],
      };
    },
  ],
};

// ---------- Chapter 13: Bearings ----------

const ch13: ExtraMakers = {
  "13|Angles of elevation and depression": [
    (rng) => {
      const L = rng.int(20, 80);
      const t = rng.pick([30, 35, 40, 50, 55, 60]);
      const h = L * Math.sin(rad(t));
      return {
        prompt: `A kite string ${L} m long is pulled tight and makes an angle of elevation of ${t}° with the ground. How high is the kite, to 1 decimal place?`,
        figure: rightTrigFigure(L * Math.cos(rad(t)), h, { hyp: `${L} m`, opp: "?", theta: `${t}°` }),
        options: options(`${fixed(h, 1)} m`, [`${fixed(L * Math.cos(rad(t)), 1)} m`, `${fixed(L * Math.tan(rad(t)), 1)} m`, `${fixed(L / Math.sin(rad(t)), 1)} m`], (k) => `${fixed(h + 2 * k, 1)} m`),
        steps: ["The string is the hypotenuse and the height is opposite the angle.", `h = ${L} × sin ${t}° ≈ ${fixed(h, 1)} m.`],
      };
    },
  ],
  "13|The cardinal points and bearing notation": [
    (rng) => {
      const c = rng.pick([
        { d: "North-East", b: 45 },
        { d: "South-East", b: 135 },
        { d: "South-West", b: 225 },
        { d: "North-West", b: 315 },
        { d: "due West", b: 270 },
        { d: "due South", b: 180 },
      ]);
      return {
        prompt: `What is the three-figure bearing of the direction ${c.d}?`,
        options: options(three(c.b), [three(360 - c.b), three(c.b + 90), three(c.b + 180)], (k) => three(c.b + 45 * (k + 1))),
        steps: ["Three-figure bearings are measured clockwise from North.", `${c.d} is ${three(c.b)}.`],
      };
    },
  ],
  "13|Practical problems on bearings and distances": [
    (rng) => {
      const [a, b, c] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]] as const);
      const t = deg(Math.atan(b / a));
      return {
        prompt: `Town C is ${a} km north and ${b} km east of town A. Find the bearing of C from A, to the nearest degree.`,
        figure: journeyFigure([{ bearing: 0, dist: a, label: `${a} km` }, { bearing: 90, dist: b, label: `${b} km` }], "AC"),
        options: options(three(t), [three(90 - t), three(180 - t), three(t + 180)], (k) => three(t + 5 * (k + 1))),
        steps: [`tan θ = east ÷ north = ${b}/${a}, measured from North.`, `θ ≈ ${Math.round(t)}°, so the bearing is ${three(t)}.`],
        tip: `AC is ${c} km, but a bearing needs the angle, not the distance.`,
      };
    },
  ],
};

// ---------- Chapters 14–17: Statistics ----------

function freqTable(rng: Rng, n = 5) {
  const w = rng.pick([5, 10]);
  const lo = rng.pick([0, 10, 20, 30]) + (w === 10 ? 1 : 1);
  const classes = Array.from({ length: n }, (_, i) => ({ lo: lo + i * w, hi: lo + (i + 1) * w - 1, f: rng.int(2, 12) }));
  return { w, classes };
}
const ct = (c: { lo: number; hi: number }) => `${c.lo}–${c.hi}`;

const ch14: ExtraMakers = {
  "14|Grouping of data: class intervals, boundaries and marks": [
    (rng) => {
      const xs = Array.from({ length: 20 }, () => rng.int(10, 59));
      const lo = rng.pick([10, 20, 30, 40, 50]);
      const f = xs.filter((x) => x >= lo && x <= lo + 9).length;
      return {
        prompt: `Marks: ${xs.join(", ")}. How many marks fall in the class ${lo}–${lo + 9}?`,
        options: options(String(f), [String(f + 1), String(Math.max(0, f - 1)), String(xs.filter((x) => x >= lo && x < lo + 9).length + 2)], (k) => String(f + k + 2)),
        steps: [`Tally every mark from ${lo} to ${lo + 9}, both included.`, `There are ${f}.`],
      };
    },
  ],
  "14|Histogram": [
    (rng) => {
      const w = rng.pick([5, 10, 20]);
      const h = rng.int(2, 9);
      return {
        prompt: `In a histogram, a bar of width ${w} (class width) has frequency density ${h}. What is the frequency of that class?`,
        options: options(String(w * h), [String(h), String(w + h), num(w / h, 2)], (k) => String(w * h + k)),
        steps: ["Frequency density = frequency ÷ class width.", `Frequency = ${h} × ${w} = ${w * h}.`],
      };
    },
  ],
};

const ch15: ExtraMakers = {
  "15|The median": [
    (rng) => {
      const xs = [0, 1, 2, 3, 4, 5];
      const fs = xs.map(() => rng.int(1, 8));
      const n = fs.reduce((a, b) => a + b, 0);
      const pos = (k: number) => {
        let c = 0;
        for (let i = 0; i < fs.length; i++) {
          c += fs[i];
          if (c >= k) return xs[i];
        }
        return xs[xs.length - 1];
      };
      const med = n % 2 ? pos((n + 1) / 2) : (pos(n / 2) + pos(n / 2 + 1)) / 2;
      return {
        prompt: `Number of children in families: 0, 1, 2, 3, 4, 5 with frequencies ${fs.join(", ")}. Find the median.`,
        options: options(num(med), [num(fs.indexOf(Math.max(...fs))), num(n / 2), num(med + 1)], (k) => num(med + k + 1)),
        steps: [`Total frequency n = ${n}.`, n % 2 ? `The median is the ${(n + 1) / 2}th value: ${num(med)}.` : `The median is the average of the ${n / 2}th and ${n / 2 + 1}th values: ${num(med)}.`],
      };
    },
    (rng) => {
      const xs = Array.from({ length: 5 }, () => rng.int(10, 60)).sort((a, b) => a - b);
      const extra = rng.int(61, 90);
      const all = [...xs, extra].sort((a, b) => a - b);
      const med = (all[2] + all[3]) / 2;
      return {
        prompt: `The marks ${xs.join(", ")} have median ${xs[2]}. A sixth mark, ${extra}, is added. What is the new median?`,
        options: options(num(med), [String(xs[2]), String(xs[3]), num((xs[2] + extra) / 2)], (k) => num(med + k + 0.5)),
        steps: [`In order: ${all.join(", ")}.`, `Six values: median = (${all[2]} + ${all[3]}) ÷ 2 = ${num(med)}.`],
      };
    },
  ],
  "15|The mode": [
    (rng) => {
      const xs = [1, 2, 3, 4, 5, 6];
      let fs: number[] = [];
      do fs = xs.map(() => rng.int(2, 12));
      while (fs.filter((f) => f === Math.max(...fs)).length > 1);
      const mode = xs[fs.indexOf(Math.max(...fs))];
      return {
        prompt: `A die was thrown and the scores 1 to 6 came up with frequencies ${fs.join(", ")}. What is the mode?`,
        options: options(String(mode), [String(Math.max(...fs)), String(xs[fs.indexOf(Math.min(...fs))]), String((mode % 6) + 1)], (k) => String(((mode + k) % 6) + 1)),
        steps: ["The mode is the score with the highest frequency.", `The highest frequency is ${Math.max(...fs)}, for the score ${mode}.`],
        tip: "The mode is the value, not its frequency.",
      };
    },
    (rng) => {
      const a = rng.int(2, 9);
      const b = rng.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== a));
      const xs = rng.shuffle([a, a, a, b, b, b, rng.int(10, 15), rng.int(16, 20)]);
      return {
        prompt: `Find the mode of ${xs.join(", ")}.`,
        options: four(`${Math.min(a, b)} and ${Math.max(a, b)} (bimodal)`, [String(a), String(b), "There is no mode"]),
        steps: [`${a} and ${b} each appear three times, more than any other value.`, "So the data has two modes: it is bimodal."],
      };
    },
  ],
  "15|Mixtures and average rate": [
    (rng) => {
      const [n1, n2] = [rng.int(10, 30), rng.int(10, 30)];
      const [m1, m2] = [rng.int(40, 70), rng.int(40, 70)];
      const mean = (n1 * m1 + n2 * m2) / (n1 + n2);
      return {
        prompt: `Class A has ${n1} students with mean mark ${m1}. Class B has ${n2} students with mean mark ${m2}. Find the mean mark of both classes together, to 1 decimal place.`,
        options: options(fixed(mean, 1), [fixed((m1 + m2) / 2, 1) === fixed(mean, 1) ? fixed(mean + 1, 1) : fixed((m1 + m2) / 2, 1), fixed(mean + 2, 1), fixed((n1 * m2 + n2 * m1) / (n1 + n2), 1)], (k) => fixed(mean - k - 1, 1)),
        steps: [`Total marks = ${n1} × ${m1} + ${n2} × ${m2} = ${n1 * m1 + n2 * m2}.`, `Mean = ${n1 * m1 + n2 * m2} ÷ ${n1 + n2} ≈ ${fixed(mean, 1)}.`],
        tip: "Don't just average the two means unless the classes are the same size.",
      };
    },
  ],
  "15|Measures of dispersion: range, variance and standard deviation": [
    (rng) => {
      const xs = Array.from({ length: 6 }, () => rng.int(5, 40));
      const k = rng.int(2, 9);
      const range = Math.max(...xs) - Math.min(...xs);
      return {
        prompt: `The range of ${xs.join(", ")} is ${range}. If ${k} is added to every number, what is the new range?`,
        options: options(String(range), [String(range + k), String(range + 2 * k), String(range * k)], (j) => String(range + j * k + 1)),
        steps: ["Adding the same number to every value moves them all together; the spread does not change.", `The range stays ${range}.`],
        tip: "Adding a constant leaves range, variance and standard deviation unchanged.",
      };
    },
    (rng) => {
      const v = rng.pick([4, 9, 16, 25, 36, 49]);
      return {
        prompt: `The variance of a set of data is ${v}. What is its standard deviation?`,
        options: options(String(Math.sqrt(v)), [String(v * v), String(v / 2), String(v)], (k) => String(Math.sqrt(v) + k)),
        steps: ["Standard deviation = √variance.", `√${v} = ${Math.sqrt(v)}.`],
      };
    },
  ],
};

const ch16: ExtraMakers = {
  "16|Mean of grouped data": [
    (rng) => {
      const { classes } = freqTable(rng);
      const c = rng.pick(classes);
      const mid = (c.lo + c.hi) / 2;
      return {
        prompt: `To find the mean of grouped data with classes ${classes.map(ct).join(", ")}, which x value is used for the class ${ct(c)}?`,
        options: options(num(mid), [String(c.lo), String(c.hi), String(c.hi - c.lo + 1)], (k) => num(mid + k + 0.5)),
        steps: ["Each class is represented by its class mark (mid-value).", `(${c.lo} + ${c.hi}) ÷ 2 = ${num(mid)}.`],
      };
    },
    (rng) => {
      const A = rng.pick([25, 35, 45]);
      const d = rng.pick([-3, -2, -1, 1, 2, 3]);
      const n = rng.int(20, 40);
      const sum = d * n;
      return {
        prompt: `Using an assumed mean of ${A}, the deviations d = x − ${A} give Σfd = ${sum} with Σf = ${n}. Find the mean.`,
        options: options(num(A + sum / n), [num(A - sum / n), num(sum / n), num(A + sum)], (k) => num(A + sum / n + k + 0.5)),
        steps: ["Mean = A + Σfd ÷ Σf.", `= ${A} + ${sum} ÷ ${n} = ${num(A + sum / n)}.`],
      };
    },
  ],
  "16|Median of grouped data": [
    (rng) => {
      const { classes } = freqTable(rng);
      const n = classes.reduce((a, c) => a + c.f, 0);
      let cum = 0;
      const mc = classes.find((c) => (cum += c.f) >= n / 2)!;
      return {
        prompt: `Frequencies for ${classes.map(ct).join(", ")} are ${classes.map((c) => c.f).join(", ")}. Which class contains the median?`,
        options: four(ct(mc), classes.map(ct).filter((x) => x !== ct(mc))),
        steps: [`n = ${n}, so the median is about the ${num(n / 2)}th value.`, `Running totals: ${classes.map((c, i) => classes.slice(0, i + 1).reduce((a, k) => a + k.f, 0)).join(", ")}. The first to reach ${num(n / 2)} is the class ${ct(mc)}.`],
      };
    },
    (rng) => {
      const L = rng.pick([19.5, 29.5, 39.5]);
      const c = 10;
      const F = rng.int(5, 15);
      const fm = rng.int(6, 14);
      const n = 2 * (F + rng.int(1, fm - 1));
      const med = L + ((n / 2 - F) / fm) * c;
      return {
        prompt: `For grouped data, n = ${n}, the median class has lower boundary ${L}, width ${c} and frequency ${fm}, and the cumulative frequency before it is ${F}. Find the median, to 1 decimal place.`,
        options: options(fixed(med, 1), [fixed(L + ((n - F) / fm) * c, 1), fixed(L + (n / 2 / fm) * c, 1), fixed(med + 1, 1)], (k) => fixed(med + 2 * k, 1)),
        steps: ["Median = L + ((n/2 − F) ÷ f) × c.", `= ${L} + ((${n / 2} − ${F}) ÷ ${fm}) × ${c} ≈ ${fixed(med, 1)}.`],
      };
    },
  ],
  "16|Mode of grouped data": [
    (rng) => {
      const { classes } = freqTable(rng);
      let fs = classes.map((c) => c.f);
      while (fs.filter((f) => f === Math.max(...fs)).length > 1) fs = fs.map((f) => f + rng.int(0, 3));
      const mc = classes[fs.indexOf(Math.max(...fs))];
      return {
        prompt: `Frequencies for ${classes.map(ct).join(", ")} are ${fs.join(", ")}. Which is the modal class?`,
        options: four(ct(mc), classes.map(ct).filter((x) => x !== ct(mc))),
        steps: ["The modal class has the highest frequency.", `Highest frequency ${Math.max(...fs)}: class ${ct(mc)}.`],
      };
    },
    (rng) => {
      const L = rng.pick([9.5, 19.5, 29.5]);
      const c = 10;
      const d1 = rng.int(2, 8);
      const d2 = rng.int(2, 8);
      const mode = L + (d1 / (d1 + d2)) * c;
      return {
        prompt: `The modal class has lower boundary ${L} and width ${c}. Its frequency is ${d1} more than the class before and ${d2} more than the class after. Estimate the mode, to 1 decimal place.`,
        options: options(fixed(mode, 1), [fixed(L + (d2 / (d1 + d2)) * c, 1), fixed(L + c / 2, 1), fixed(L + d1, 1)], (k) => fixed(mode + 1.5 * k, 1)),
        steps: ["Mode = L + (Δ₁ ÷ (Δ₁ + Δ₂)) × c.", `= ${L} + (${d1} ÷ ${d1 + d2}) × ${c} ≈ ${fixed(mode, 1)}.`],
      };
    },
  ],
  "16|Variance and standard deviation of grouped data": [
    (rng) => {
      const n = rng.int(10, 30);
      const mean = rng.int(5, 15);
      const v = rng.pick([4, 9, 16, 25]);
      const sfx2 = n * (v + mean * mean);
      return {
        prompt: `For ${n} values, Σfx = ${n * mean} and Σfx² = ${sfx2}. Find the variance.`,
        options: options(String(v), [String(sfx2 / n), String(Math.sqrt(v)), String(v + mean)], (k) => String(v + k + 1)),
        steps: [`Mean = ${n * mean} ÷ ${n} = ${mean}.`, `Variance = Σfx²/Σf − (mean)² = ${sfx2 / n} − ${mean * mean} = ${v}.`],
      };
    },
    (rng) => {
      const n = rng.int(10, 20);
      const sfd2 = n * rng.pick([4, 9, 16, 25, 36]);
      const sd = Math.sqrt(sfd2 / n);
      return {
        prompt: `In a frequency table with Σf = ${n}, the squared deviations from the mean give Σf(x − x̄)² = ${sfd2}. Find the standard deviation.`,
        options: options(String(sd), [String(sfd2 / n), num(Math.sqrt(sfd2), 2), String(sd + 1)], (k) => String(sd + k + 2)),
        steps: [`Variance = ${sfd2} ÷ ${n} = ${sfd2 / n}.`, `Standard deviation = √${sfd2 / n} = ${sd}.`],
      };
    },
  ],
};

const ch17: ExtraMakers = {
  "17|Cumulative frequency": [
    (rng) => {
      const { classes } = freqTable(rng);
      const cum = classes.map((_, i) => classes.slice(0, i + 1).reduce((a, k) => a + k.f, 0));
      const k = rng.int(1, classes.length - 1);
      return {
        prompt: `The cumulative frequencies for ${classes.map(ct).join(", ")} are ${cum.join(", ")}. What is the frequency of the class ${ct(classes[k])}?`,
        options: options(String(classes[k].f), [String(cum[k]), String(cum[k - 1]), String(cum[k] + cum[k - 1])], (j) => String(classes[k].f + j + 1)),
        steps: ["Frequency of a class = its cumulative frequency − the one before.", `${cum[k]} − ${cum[k - 1]} = ${classes[k].f}.`],
      };
    },
    (rng) => {
      const { classes } = freqTable(rng);
      return {
        prompt: `When drawing a cumulative frequency curve (ogive) for the classes ${classes.map(ct).join(", ")}, against which value is the cumulative frequency of ${ct(classes[1])} plotted?`,
        options: options(num(classes[1].hi + 0.5), [String(classes[1].hi), num((classes[1].lo + classes[1].hi) / 2), num(classes[1].lo - 0.5)], (k) => num(classes[1].hi + 0.5 + k)),
        steps: ["An ogive plots each cumulative frequency at the upper class boundary.", `Upper boundary of ${ct(classes[1])} = ${num(classes[1].hi + 0.5)}.`],
      };
    },
  ],
  "17|Quartiles and percentiles": [
    (rng) => {
      const q1 = rng.int(20, 40);
      const q3 = q1 + rng.int(10, 30);
      return {
        prompt: `From an ogive, the lower quartile is ${q1} and the upper quartile is ${q3}. Find the interquartile range.`,
        options: options(String(q3 - q1), [String((q3 - q1) / 2), String(q1 + q3), num((q1 + q3) / 2)], (k) => String(q3 - q1 + k + 1)),
        steps: ["Interquartile range = Q₃ − Q₁.", `${q3} − ${q1} = ${q3 - q1}.`],
      };
    },
  ],
  "17|Cumulative percentage curve": [
    (rng) => {
      const n = rng.pick([40, 50, 80, 200]);
      const p = rng.pick([10, 25, 60, 75, 90]);
      return {
        prompt: `A cumulative percentage curve is drawn for ${n} candidates. Up to which cumulative frequency does the ${p}th percentile correspond?`,
        options: options(num((p / 100) * n), [String(p), num((p / 100) * n + 1), num(n - (p / 100) * n)], (k) => num((p / 100) * n + k + 2)),
        steps: [`The ${p}th percentile is ${p}% of the way up: ${p}% of ${n} = ${num((p / 100) * n)}.`],
      };
    },
    (rng) => {
      const n = rng.pick([40, 50, 80]);
      const below = rng.int(5, n - 5);
      const pct = (below / n) * 100;
      return {
        prompt: `${below} of ${n} students scored below the pass mark. What cumulative percentage is read at the pass mark?`,
        options: options(`${num(pct, 1)}%`, [`${num(100 - pct, 1)}%`, `${below}%`, `${num(pct / 2, 1)}%`], (k) => `${num(pct + k + 1, 1)}%`),
        steps: [`${below} ÷ ${n} × 100 = ${num(pct, 1)}%.`],
      };
    },
  ],
};

// ---------- Chapter 18: Probability ----------

const ch18: ExtraMakers = {
  "18|Experimental and theoretical probability": [
    (rng) => {
      const n = rng.pick([50, 100, 200]);
      const r = rng.int(5, n / 2);
      return {
        prompt: `A drawing pin was dropped ${n} times and landed point up ${r} times. Estimate the probability that it lands point down.`,
        options: options(frac(n - r, n), [frac(r, n), "1/2", frac(n - r, r)], (k) => frac(n - r + k, n)),
        steps: [`Point down = ${n} − ${r} = ${n - r} times.`, `Experimental probability = ${n - r}/${n} = ${frac(n - r, n)}.`],
      };
    },
  ],
  "18|Equally likely events": [
    (rng) => {
      const n = rng.int(10, 30);
      const m = rng.pick([2, 3, 5]);
      const count = Math.floor(n / m);
      return {
        prompt: `A number is picked at random from 1 to ${n}. Find the probability that it is a multiple of ${m}.`,
        options: options(frac(count, n), [frac(1, m), frac(count + 1, n), frac(n - count, n)], (k) => frac(count + k + 2, n)),
        steps: [`Multiples of ${m} up to ${n}: ${count} of them.`, `P = ${count}/${n} = ${frac(count, n)}.`],
      };
    },
  ],
  "18|Mutually exclusive events (addition law)": [
    (rng) => {
      const a = rng.int(1, 4);
      const b = rng.int(1, 4);
      const d = rng.pick([10, 12]);
      return {
        prompt: `In a race, P(Ada wins) = ${frac(a, d)} and P(Bisi wins) = ${frac(b, d)}. Only one person can win. Find P(Ada or Bisi wins).`,
        options: options(frac(a + b, d), [frac(a * b, d * d), frac(a + b, 2 * d), frac(d - a - b, d)], (k) => frac(a + b + k, d)),
        steps: ["Only one can win, so the events are mutually exclusive: add.", `${frac(a, d)} + ${frac(b, d)} = ${frac(a + b, d)}.`],
      };
    },
    bank18([
      { q: "Which pair of events is mutually exclusive when one card is drawn from a pack?", a: "Drawing a heart and drawing a spade", bad: ["Drawing a heart and drawing a king", "Drawing a red card and drawing a heart", "Drawing a queen and drawing a red card"] },
      { q: "Which pair of events is mutually exclusive when a die is thrown once?", a: "Getting a 2 and getting an odd number", bad: ["Getting a 2 and getting an even number", "Getting a 3 and getting an odd number", "Getting a 6 and getting a number bigger than 4"] },
    ]),
  ],
  "18|Independent events (multiplication law)": [
    (rng) => {
      const p = rng.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5]] as const);
      const q = rng.pick([[1, 2], [1, 4], [3, 5], [1, 3]] as const);
      const n = (p[1] - p[0]) * (q[1] - q[0]);
      const d = p[1] * q[1];
      return {
        prompt: `P(it rains on Monday) = ${p[0]}/${p[1]} and P(it rains on Tuesday) = ${q[0]}/${q[1]}, independently. Find the probability that it rains on neither day.`,
        options: options(frac(n, d), [frac(p[0] * q[0], d), frac(d - n, d), frac(p[1] - p[0] + q[1] - q[0], p[1] + q[1])], (k) => frac(n + k, d)),
        steps: [`P(no rain Monday) = ${frac(p[1] - p[0], p[1])}, P(no rain Tuesday) = ${frac(q[1] - q[0], q[1])}.`, `Independent: multiply: ${frac(n, d)}.`],
      };
    },
  ],
  "18|Probability with and without replacement": [
    (rng) => {
      const r = rng.int(2, 6);
      const b = rng.int(2, 6);
      const t = r + b;
      return {
        prompt: `A bag has ${r} red and ${b} blue balls. Two are drawn without replacement. Find P(one of each colour).`,
        options: options(frac(2 * r * b, t * (t - 1)), [frac(r * b, t * (t - 1)), frac(2 * r * b, t * t), frac(r * b, t * t)], (k) => frac(2 * r * b + k, t * (t - 1))),
        steps: [`Red then blue: ${r}/${t} × ${b}/${t - 1}. Blue then red: ${b}/${t} × ${r}/${t - 1}.`, `Add: ${frac(2 * r * b, t * (t - 1))}.`],
      };
    },
    (rng) => {
      const r = rng.int(2, 6);
      const b = rng.int(2, 6);
      const t = r + b;
      return {
        prompt: `A bag has ${r} red and ${b} blue balls. A ball is drawn, its colour noted, and it is put back. Then a second ball is drawn. Find P(both blue).`,
        options: options(frac(b * b, t * t), [frac(b * (b - 1), t * (t - 1)), frac(2 * b, t), frac(b, t)], (k) => frac(b * b + k, t * t)),
        steps: ["With replacement, the bag is the same for the second draw.", `${b}/${t} × ${b}/${t} = ${frac(b * b, t * t)}.`],
      };
    },
  ],
  "18|Probability tree and complementary events": [
    (rng) => {
      const [a, d] = rng.pick([[1, 4], [2, 5], [3, 8], [1, 6], [3, 10]] as const);
      return {
        prompt: `The probability that a bus is late is ${a}/${d}. What is the probability that it is not late?`,
        options: options(frac(d - a, d), [frac(a, d), frac(d, d - a), frac(1, d)], (k) => frac(d - a + k, d)),
        steps: ["P(not A) = 1 − P(A).", `1 − ${a}/${d} = ${frac(d - a, d)}.`],
      };
    },
    (rng) => {
      const [a, d] = rng.pick([[1, 3], [2, 5], [1, 4], [3, 5]] as const);
      const lose = d - a;
      const n = d * d;
      const exactlyOne = 2 * a * lose;
      return {
        prompt: `A team wins a match with probability ${a}/${d}. Using a tree diagram for two matches, find the probability that it wins exactly one.`,
        options: options(frac(exactlyOne, n), [frac(a * lose, n), frac(a * a, n), frac(a, d)], (k) => frac(exactlyOne + k, n)),
        steps: [`Win then lose: ${a}/${d} × ${lose}/${d}. Lose then win: ${lose}/${d} × ${a}/${d}.`, `Add the two branches: ${frac(exactlyOne, n)}.`],
      };
    },
  ],
};

function bank18(items: readonly { q: string; a: string; bad: readonly string[] }[]) {
  return (rng: Rng): MadeQuestion => {
    const it = rng.pick(items);
    return { prompt: it.q, options: four(it.a, it.bad), steps: ["Mutually exclusive events cannot happen at the same time.", `${it.a} cannot both happen.`] };
  };
}

export const SS2_EXTRA_GEO_STATS: ExtraMakers = { ...ch12, ...ch13, ...ch14, ...ch15, ...ch16, ...ch17, ...ch18 };
