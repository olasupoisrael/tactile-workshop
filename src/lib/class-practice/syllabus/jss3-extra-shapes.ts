// src/lib/class-practice/syllabus/jss3-extra-shapes.ts
// More kinds of question for JSS 3 Chapters 12–19 (similar shapes,
// trigonometry, area, constructions, averages and data), so every section
// has at least three.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, fixed, num, options } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const rad = (d: number) => (d * Math.PI) / 180;
const t4 = (f: (x: number) => number, d: number) => fixed(f(rad(d)), 4);

// ---------- Chapter 12: Similar shapes ----------

const ch12: ExtraMakers = {
  "12|Similar figures": [
    (rng) => {
      const l = rng.int(3, 9);
      const w = rng.int(2, l - 1);
      const k = rng.int(2, 4);
      return {
        prompt: `A photo is ${l} cm by ${w} cm. It is enlarged so the long side is ${l * k} cm. How wide is the enlarged photo (the shapes are similar)?`,
        options: options(`${w * k} cm`, [`${w + (l * k - l)} cm`, `${w} cm`, `${l * k * w} cm`], (j) => `${w * k + j} cm`),
        steps: [`Scale factor = ${l * k} ÷ ${l} = ${k}.`, `Width = ${w} × ${k} = ${w * k} cm.`],
      };
    },
    fact([
      { q: "Which two shapes are ALWAYS similar?", a: "any two squares", w: ["any two rectangles", "any two triangles", "any two rhombuses"], why: "All squares have the same angles and their sides are in the same ratio." },
      { q: "Similar figures have:", a: "equal angles and sides in the same ratio", w: ["equal sides only", "equal areas", "equal perimeters"] },
      { q: "Any two circles are:", a: "similar", w: ["congruent", "never similar", "similar only if they have the same radius"] },
    ]),
  ],
  "12|Similar triangles": [
    (rng) => {
      const a = rng.int(3, 8);
      const b = rng.int(3, 8);
      const k = rng.pick([2, 3, 1.5]);
      return {
        prompt: `Triangles ABC and PQR are similar. AB = ${a} cm, BC = ${b} cm and PQ = ${num(a * k)} cm. Find QR.`,
        options: options(`${num(b * k)} cm`, [`${num(b + a * k - a)} cm`, `${num((b * a) / (a * k), 2)} cm`, `${num(a * k)} cm`], (j) => `${num(b * k + j)} cm`),
        steps: [`Scale factor = PQ ÷ AB = ${num(a * k)} ÷ ${a} = ${k}.`, `QR = ${b} × ${k} = ${num(b * k)} cm.`],
      };
    },
  ],
  "12|Enlargement and scale factors": [
    (rng) => {
      const x = rng.int(1, 5);
      const y = rng.int(1, 5);
      const k = rng.int(2, 4);
      return {
        prompt: `The point (${x}, ${y}) is enlarged from the origin with scale factor ${k}. Where is its image?`,
        options: options(`(${x * k}, ${y * k})`, [`(${x + k}, ${y + k})`, `(${x * k}, ${y})`, `(${y * k}, ${x * k})`], (j) => `(${x * k + j}, ${y * k})`),
        steps: ["From the origin, multiply each coordinate by the scale factor.", `(${x} × ${k}, ${y} × ${k}) = (${x * k}, ${y * k}).`],
      };
    },
  ],
};

// ---------- Chapter 13: Area and volume of similar shapes ----------

const ch13: ExtraMakers = {
  "13|Areas of similar shapes": [
    (rng) => {
      const a = rng.int(2, 5);
      const b = a + rng.int(1, 4);
      const area = rng.int(2, 9) * a * a;
      const big = (area * b * b) / (a * a);
      return {
        prompt: `Two similar triangles have corresponding sides ${a} cm and ${b} cm. The smaller has area ${area} cm². Find the area of the larger.`,
        options: options(`${num(big)} cm²`, [`${num((area * b) / a, 2)} cm²`, `${num((area * b ** 3) / a ** 3, 2)} cm²`, `${area + b - a} cm²`], (k) => `${num(big + k)} cm²`),
        steps: [`Area ratio = (${b}/${a})² = ${b * b}/${a * a}.`, `${area} × ${b * b}/${a * a} = ${num(big)} cm².`],
      };
    },
  ],
  "13|Volumes of similar solids": [
    (rng) => {
      const k = rng.pick([2, 3]);
      const v = rng.int(5, 40);
      return {
        prompt: `A small bottle holds ${v} cl. A similar bottle is ${k} times as tall. How much does it hold?`,
        options: options(`${v * k ** 3} cl`, [`${v * k} cl`, `${v * k * k} cl`, `${v + k ** 3} cl`], (j) => `${v * k ** 3 + j * 10} cl`),
        steps: [`Volume ratio = ${k}³ = ${k ** 3}.`, `${v} × ${k ** 3} = ${v * k ** 3} cl.`],
      };
    },
  ],
};

// ---------- Chapter 14: Trigonometry: tangent ----------

const ch14: ExtraMakers = {
  "14|Finding the tangent of an angle": [
    (rng) => {
      const [o, a] = rng.pick([[3, 4], [5, 12], [8, 15], [7, 24], [4, 3], [12, 5]]);
      return {
        prompt: `In a right-angled triangle, the side opposite angle θ is ${o} cm and the side adjacent to θ is ${a} cm. Find tan θ as a fraction.`,
        options: options(`${o}/${a}`, [`${a}/${o}`, `${o}/${Math.round(Math.hypot(o, a))}`, `${a}/${Math.round(Math.hypot(o, a))}`], (k) => `${o + k}/${a}`),
        steps: ["tan θ = opposite ÷ adjacent.", `= ${o}/${a}.`],
      };
    },
    (rng) => {
      const d = rng.pick([10, 20, 25, 35, 40, 50, 55, 65, 70]);
      return {
        prompt: `From tables, tan ${d}° = ${t4(Math.tan, d)}. What is tan ${90 - d}° (to 4 d.p.)?`,
        options: options(fixed(1 / Math.tan(rad(d)), 4), [t4(Math.tan, d), fixed(1 - Math.tan(rad(d)), 4), t4(Math.sin, 90 - d)], (k) => fixed(1 / Math.tan(rad(d)) + k / 100, 4)),
        steps: [`tan(90° − θ) = 1 ÷ tan θ.`, `1 ÷ ${t4(Math.tan, d)} = ${fixed(1 / Math.tan(rad(d)), 4)}.`],
      };
    },
  ],
  "14|Using tangent to find sides": [
    (rng) => {
      const d = rng.pick([20, 30, 35, 40, 50, 55, 60]);
      const adj = rng.int(5, 20);
      const opp = adj * Math.tan(rad(d));
      return {
        prompt: `In a right-angled triangle, angle θ = ${d}° and the adjacent side is ${adj} cm. Find the opposite side to 1 d.p. (tan ${d}° = ${t4(Math.tan, d)}).`,
        options: options(`${fixed(opp, 1)} cm`, [`${fixed(adj / Math.tan(rad(d)), 1)} cm`, `${fixed(adj * Math.sin(rad(d)), 1)} cm`, `${fixed(opp + 1, 1)} cm`], (k) => `${fixed(opp + k + 1, 1)} cm`),
        steps: [`opposite = adjacent × tan θ = ${adj} × ${t4(Math.tan, d)}.`, `≈ ${fixed(opp, 1)} cm.`],
      };
    },
    (rng) => {
      const opp = rng.int(5, 20);
      return {
        prompt: `In a right-angled triangle, angle θ = 45° and the opposite side is ${opp} cm. How long is the adjacent side?`,
        options: options(`${opp} cm`, [`${opp * 2} cm`, `${fixed(opp * Math.SQRT2, 1)} cm`, `${num(opp / 2)} cm`], (k) => `${opp + k} cm`),
        steps: ["tan 45° = 1, so opposite = adjacent.", `Adjacent = ${opp} cm.`],
      };
    },
  ],
  "14|Practical problems: heights and distances": [
    (rng) => {
      const d = rng.pick([30, 35, 40, 50, 60]);
      const dist = rng.int(10, 40);
      const eye = rng.pick([0, 1.5]);
      const h = dist * Math.tan(rad(d)) + eye;
      return {
        prompt: `A boy whose eye is ${eye} m above the ground stands ${dist} m from a tree. The angle of elevation of the top is ${d}°. Find the height of the tree to 1 d.p. (tan ${d}° = ${t4(Math.tan, d)}).`.replace("eye is 0 m above the ground", "eye is at ground level"),
        options: options(`${fixed(h, 1)} m`, [`${fixed(h - eye + (eye ? 0 : 2), 1)} m`, `${fixed(dist / Math.tan(rad(d)) + eye, 1)} m`, `${fixed(dist * Math.sin(rad(d)) + eye, 1)} m`], (k) => `${fixed(h + k, 1)} m`),
        steps: [`Height above eye = ${dist} × ${t4(Math.tan, d)} = ${fixed(h - eye, 2)} m.`, eye ? `Add eye height: ${fixed(h, 1)} m.` : `Height ≈ ${fixed(h, 1)} m.`],
      };
    },
  ],
};

// ---------- Chapter 15: Sine and cosine ----------

const ch15: ExtraMakers = {
  "15|Sine and cosine of an angle": [
    (rng) => {
      const [o, a, h] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
      const which = rng.pick(["sin", "cos"] as const);
      const ans = which === "sin" ? `${o}/${h}` : `${a}/${h}`;
      return {
        prompt: `A right-angled triangle has sides ${o} cm (opposite θ), ${a} cm (adjacent to θ) and ${h} cm (hypotenuse). Find ${which} θ.`,
        options: options(ans, [which === "sin" ? `${a}/${h}` : `${o}/${h}`, `${o}/${a}`, `${h}/${which === "sin" ? o : a}`], (k) => `${o + k}/${h}`),
        steps: [which === "sin" ? "sin θ = opposite ÷ hypotenuse." : "cos θ = adjacent ÷ hypotenuse.", `= ${ans}.`],
      };
    },
    fact([
      { q: "sin 30° is exactly:", a: "1/2", w: ["√3/2", "1", "0"] },
      { q: "cos 60° is exactly:", a: "1/2", w: ["√3/2", "0", "1"] },
      { q: "sin 90° is:", a: "1", w: ["0", "1/2", "90"] },
      { q: "For an acute angle θ, sin θ = cos(?)", a: "90° − θ", w: ["θ", "180° − θ", "90° + θ"] },
    ]),
  ],
  "15|Sine and cosine tables": [
    (rng) => {
      const d = rng.int(10, 80);
      const which = rng.pick(["sin", "cos"] as const);
      const f = which === "sin" ? Math.sin : Math.cos;
      const g = which === "sin" ? Math.cos : Math.sin;
      return {
        prompt: `Use tables: ${which} ${d}° = ? (to 4 d.p.)`,
        options: options(t4(f, d), [t4(g, d), t4(Math.tan, d), t4(f, d + 10)], (k) => fixed(f(rad(d)) + k / 1000, 4)),
        steps: [`Read along the ${d}° row of the ${which === "sin" ? "sine" : "cosine"} table.`, `${which} ${d}° = ${t4(f, d)}.`],
      };
    },
    (rng) => {
      const d = rng.int(15, 75);
      const v = t4(Math.sin, d);
      return {
        prompt: `From tables, sin θ = ${v}. Find θ.`,
        options: options(`${d}°`, [`${90 - d}°`, `${d + 5}°`, `${d - 5}°`], (k) => `${d + k}°`),
        steps: [`Look for ${v} inside the sine table.`, `It is in the ${d}° row, so θ = ${d}°.`],
      };
    },
  ],
  "15|Word problems on sine and cosine": [
    (rng) => {
      const L = rng.int(6, 15);
      const d = rng.pick([50, 60, 65, 70, 75]);
      const h = L * Math.sin(rad(d));
      return {
        prompt: `A ladder ${L} m long makes an angle of ${d}° with the ground. How high up the wall does it reach, to 1 d.p.? (sin ${d}° = ${t4(Math.sin, d)})`,
        options: options(`${fixed(h, 1)} m`, [`${fixed(L * Math.cos(rad(d)), 1)} m`, `${fixed(L / Math.sin(rad(d)), 1)} m`, `${fixed(h + 1, 1)} m`], (k) => `${fixed(h + k + 1, 1)} m`),
        steps: ["Height is opposite the angle; the ladder is the hypotenuse.", `h = ${L} × sin ${d}° = ${fixed(h, 1)} m.`],
      };
    },
    (rng) => {
      const L = rng.int(10, 30);
      const d = rng.pick([20, 30, 40, 50]);
      const x = L * Math.cos(rad(d));
      return {
        prompt: `A rope ${L} m long is tied from the top of a pole to a peg. It makes ${d}° with the ground. How far is the peg from the foot of the pole, to 1 d.p.? (cos ${d}° = ${t4(Math.cos, d)})`,
        options: options(`${fixed(x, 1)} m`, [`${fixed(L * Math.sin(rad(d)), 1)} m`, `${fixed(L / Math.cos(rad(d)), 1)} m`, `${fixed(x - 1, 1)} m`], (k) => `${fixed(x + k, 1)} m`),
        steps: ["The ground distance is adjacent to the angle; the rope is the hypotenuse.", `${L} × cos ${d}° = ${fixed(x, 1)} m.`],
      };
    },
  ],
};

// ---------- Chapter 16: Area of plane figures ----------

const ch16: ExtraMakers = {
  "16|Area of a triangle using ½ab sin C": [
    (rng) => {
      const a = rng.int(4, 12);
      const b = rng.int(4, 12);
      return {
        prompt: `Find the area of a triangle with sides ${a} cm and ${b} cm and an angle of 30° between them.`,
        options: options(`${num((a * b) / 4)} cm²`, [`${num((a * b) / 2)} cm²`, `${a * b} cm²`, `${num((a * b * Math.sqrt(3)) / 4, 1)} cm²`], (k) => `${num((a * b) / 4) + k} cm²`),
        steps: ["Area = ½ab sin C, and sin 30° = ½.", `½ × ${a} × ${b} × ½ = ${num((a * b) / 4)} cm².`],
      };
    },
    (rng) => {
      const a = rng.int(5, 12);
      const b = rng.int(5, 12);
      const C = rng.pick([40, 50, 60, 70, 80]);
      const area = 0.5 * a * b * Math.sin(rad(C));
      return {
        prompt: `Triangle PQR has PQ = ${a} cm, QR = ${b} cm and angle Q = ${C}°. Find its area to 1 d.p. (sin ${C}° = ${t4(Math.sin, C)})`,
        options: options(`${fixed(area, 1)} cm²`, [`${fixed(a * b * Math.sin(rad(C)), 1)} cm²`, `${fixed(0.5 * a * b * Math.cos(rad(C)), 1)} cm²`, `${fixed(0.5 * a * b, 1)} cm²`], (k) => `${fixed(area + k, 1)} cm²`),
        steps: [`Area = ½ × ${a} × ${b} × sin ${C}°.`, `= ${fixed(area, 1)} cm².`],
      };
    },
  ],
  "16|Concentric circles (rings) and sectors": [
    (rng) => {
      const r = rng.pick([7, 14, 21]);
      const deg = rng.pick([45, 90, 120, 180]);
      const area = (deg / 360) * (22 / 7) * r * r;
      return {
        prompt: `Find the area of a sector of radius ${r} cm and angle ${deg}°. (Take π = 22/7.)`,
        options: options(`${num(area, 2)} cm²`, [`${num((deg / 360) * 2 * (22 / 7) * r, 2)} cm²`, `${num((22 / 7) * r * r, 2)} cm²`, `${num(area * 2, 2)} cm²`], (k) => `${num(area + k * 7, 2)} cm²`),
        steps: [`Area = ${deg}/360 × πr².`, `= ${deg}/360 × 22/7 × ${r} × ${r} = ${num(area, 2)} cm².`],
      };
    },
  ],
  "16|Areas in real life": [
    (rng) => {
      const l = rng.int(4, 9);
      const w = rng.int(3, 6);
      const tile = rng.pick([0.25, 0.5]);
      const n = (l * w) / (tile * tile);
      return {
        prompt: `A floor ${l} m by ${w} m is covered with square tiles of side ${tile * 100} cm. How many tiles are needed?`,
        options: options(commas(n), [commas((l * w) / tile), commas(l * w), commas(n * 2)], (k) => commas(n + 10 * k)),
        steps: [`Floor area = ${l * w} m². One tile = ${tile} × ${tile} = ${tile * tile} m².`, `${l * w} ÷ ${tile * tile} = ${commas(n)} tiles.`],
      };
    },
  ],
};

// ---------- Chapter 17: Constructions ----------

const ch17: ExtraMakers = {
  "17|Construction of quadrilaterals": [
    fact([
      { q: "To construct a rectangle ABCD with AB = 7 cm and BC = 4 cm, after drawing AB you:", a: "construct 90° at B and mark BC = 4 cm", w: ["construct 60° at B", "bisect AB", "draw a circle of radius 7 cm at A"] },
      { q: "To construct a parallelogram from two sides and the angle between them, the fourth vertex is found by:", a: "arcs equal to the opposite sides from the two free ends", w: ["bisecting the angle", "drawing a perpendicular bisector", "a circle through all three vertices"] },
      { q: "To construct a rhombus with side 5 cm and one angle 60°, all four sides are:", a: "5 cm", w: ["5 cm and 10 cm", "6 cm", "different lengths"] },
    ]),
  ],
  "17|Construction of polygons": [
    (rng) => {
      const n = rng.pick([5, 6, 8, 10, 12]);
      const name = { 5: "pentagon", 6: "hexagon", 8: "octagon", 10: "decagon", 12: "dodecagon" }[n]!;
      return {
        prompt: `To construct a regular ${name} inside a circle, you mark angles at the centre of:`,
        options: options(`${360 / n}°`, [`${180 - 360 / n}°`, `${(n - 2) * 180}°`, `${180 / n}°`], (k) => `${360 / n + 5 * k}°`),
        steps: [`The ${n} equal angles at the centre add up to 360°.`, `360° ÷ ${n} = ${360 / n}°.`],
      };
    },
  ],
};

// ---------- Chapter 18: Averages ----------

const ch18: ExtraMakers = {
  "18|Mean from a frequency table": [
    (rng) => {
      const xs = [1, 2, 3, 4, 5];
      const fs = xs.map(() => rng.int(1, 8));
      const n = fs.reduce((s, f) => s + f, 0);
      const sum = xs.reduce((s, x, i) => s + x * fs[i], 0);
      return {
        prompt: `Marks out of 5: ${xs.map((x, i) => `${x} (×${fs[i]})`).join(", ")}. Find the mean mark to 2 d.p.`,
        options: options(fixed(sum / n, 2), [fixed(sum / 5, 2), fixed(n / 5, 2), fixed(3, 2) === fixed(sum / n, 2) ? fixed(sum / n + 0.4, 2) : "3.00"], (k) => fixed(sum / n + k / 10, 2)),
        steps: [`Σfx = ${xs.map((x, i) => `${x}×${fs[i]}`).join(" + ")} = ${sum}.`, `Σf = ${n}. Mean = ${sum} ÷ ${n} = ${fixed(sum / n, 2)}.`],
      };
    },
    (rng) => {
      const m = rng.int(10, 20);
      const n = rng.int(4, 9);
      const newMean = m + rng.int(2, 5);
      const t = newMean * (n + 1) - m * n;
      return {
        prompt: `The mean age of ${n} children is ${m} years. When their teacher joins them, the mean age becomes ${newMean} years. How old is the teacher?`,
        options: options(`${t} years`, [`${newMean} years`, `${(newMean - m) * n} years`, `${t + newMean} years`], (k) => `${t + k} years`),
        steps: [`Total before = ${n} × ${m} = ${n * m}.`, `Total after = ${n + 1} × ${newMean} = ${(n + 1) * newMean}.`, `Teacher = ${(n + 1) * newMean} − ${n * m} = ${t} years.`],
      };
    },
  ],
  "18|Median": [
    (rng) => {
      const xs = Array.from({ length: 6 }, () => rng.int(1, 30));
      const s = [...xs].sort((a, b) => a - b);
      const med = (s[2] + s[3]) / 2;
      return {
        prompt: `Find the median of ${xs.join(", ")}.`,
        options: options(num(med), [num((xs[2] + xs[3]) / 2), num(s[2]), num(xs.reduce((a, b) => a + b, 0) / 6, 2)], (k) => num(med + k)),
        steps: [`In order: ${s.join(", ")}.`, `Six numbers: median = (${s[2]} + ${s[3]}) ÷ 2 = ${num(med)}.`],
      };
    },
    (rng) => {
      const xs = [0, 1, 2, 3, 4];
      const fs = xs.map(() => rng.int(1, 6));
      const n = fs.reduce((s, f) => s + f, 0);
      const list: number[] = [];
      xs.forEach((x, i) => { for (let j = 0; j < fs[i]; j++) list.push(x); });
      const med = n % 2 ? list[(n - 1) / 2] : (list[n / 2 - 1] + list[n / 2]) / 2;
      return {
        prompt: `Number of goals per match: 0 (×${fs[0]}), 1 (×${fs[1]}), 2 (×${fs[2]}), 3 (×${fs[3]}), 4 (×${fs[4]}). Find the median.`,
        options: options(num(med), ["2", num(med + 1), num(Math.max(0, med - 1))].filter((v) => v !== num(med)), (k) => num(med + k / 2 + 1)),
        steps: [`There are ${n} matches.`, n % 2 ? `The middle one is number ${(n + 1) / 2}: ${num(med)}.` : `Middle two are numbers ${n / 2} and ${n / 2 + 1}: median = ${num(med)}.`],
      };
    },
  ],
  "18|Mode": [
    (rng) => {
      const sizes = [36, 37, 38, 39, 40, 41];
      const fs = sizes.map(() => rng.int(1, 9));
      const max = Math.max(...fs);
      const i = fs.indexOf(max);
      fs[i] = max + 1;
      return {
        prompt: `Shoe sizes sold: ${sizes.map((s, j) => `${s} (×${fs[j]})`).join(", ")}. What is the modal size?`,
        options: options(String(sizes[i]), [String(fs[i]), String(sizes[(i + 2) % 6]), String(sizes[(i + 4) % 6])], (k) => String(sizes[(i + k) % 6])),
        steps: [`The highest frequency is ${fs[i]}.`, `It belongs to size ${sizes[i]}, so the mode is ${sizes[i]}.`],
      };
    },
    fact([
      { q: "The set 2, 3, 3, 5, 5, 7 has:", a: "two modes, 3 and 5", w: ["no mode", "mode 5 only", "mode 4.17"] },
      { q: "Which average is best for the most popular shirt colour?", a: "the mode", w: ["the mean", "the median", "the range"] },
      { q: "The set 1, 2, 3, 4, 5 has:", a: "no mode", w: ["mode 3", "mode 5", "mode 1"], why: "Every value appears once." },
    ]),
  ],
  "18|Range": [
    (rng) => {
      const xs = Array.from({ length: 7 }, () => rng.int(-8, 12));
      const r = Math.max(...xs) - Math.min(...xs);
      return {
        prompt: `Night temperatures in °C: ${xs.join(", ")}. Find the range.`,
        options: options(`${r}°C`, [`${Math.max(...xs) + Math.min(...xs)}°C`, `${Math.max(...xs)}°C`, `${r + 2}°C`], (k) => `${r + k}°C`),
        steps: [`Highest = ${Math.max(...xs)}, lowest = ${Math.min(...xs)}.`, `Range = ${Math.max(...xs)} − ${Math.min(...xs) < 0 ? `(${Math.min(...xs)})` : Math.min(...xs)} = ${r}°C.`],
      };
    },
    (rng) => {
      const lo = rng.int(20, 50);
      const r = rng.int(15, 45);
      return {
        prompt: `The range of a set of marks is ${r}. The lowest mark is ${lo}. What is the highest mark?`,
        options: options(String(lo + r), [String(r), String(lo - r), String(lo + r + 1)], (k) => String(lo + r + k + 1)),
        steps: ["Range = highest − lowest.", `Highest = ${lo} + ${r} = ${lo + r}.`],
      };
    },
  ],
};

// ---------- Chapter 19: Data presentation ----------

const ch19: ExtraMakers = {
  "19|Bar charts and line graphs": [
    (rng) => {
      const items = ["Rice", "Beans", "Yam", "Garri"];
      const vals = items.map(() => rng.int(3, 20) * 5);
      const total = vals.reduce((a, b) => a + b, 0);
      const i = rng.int(0, 3);
      return {
        prompt: `A bar chart shows bags sold: ${items.map((t, j) => `${t} ${vals[j]}`).join(", ")}. What percentage of the bags were ${items[i]}, to the nearest whole number?`,
        options: options(`${Math.round((vals[i] / total) * 100)}%`, [`${vals[i]}%`, `${Math.round((vals[i] / Math.max(...vals)) * 100) === Math.round((vals[i] / total) * 100) ? 50 : Math.round((vals[i] / Math.max(...vals)) * 100)}%`, `${Math.round(100 / 4)}%`], (k) => `${Math.round((vals[i] / total) * 100) + k}%`),
        steps: [`Total = ${total}.`, `${vals[i]} ÷ ${total} × 100 ≈ ${Math.round((vals[i] / total) * 100)}%.`],
      };
    },
  ],
};

export const JSS3_EXTRA_SHAPES: ExtraMakers = { ...ch12, ...ch13, ...ch14, ...ch15, ...ch16, ...ch17, ...ch18, ...ch19 };
