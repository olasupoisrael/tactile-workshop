// src/lib/class-practice/syllabus/ss1-extra-trig.ts
// More kinds of question for SSS 1 Chapters 15–18 (trigonometry, graphs,
// plane mensuration, solids), so every section there has at least three. Any
// question with numbers carries a diagram drawn to scale.
import { sameBaseFigure, sectorFigure } from "@/lib/geometry/mensuration-figures";
import { depressionFigure, unitAngleFigure } from "@/lib/geometry/plane-figures";
import { rightTrigFigure, trigGraphFigure } from "@/lib/geometry/trig-figures";
import type { ExtraMakers } from "./extras";
import { frac, num, options } from "./helpers";
import { bank, four, TRIPLES } from "./ss1-extra-geometry";

const PI = 22 / 7;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const SIN4: Record<number, string> = { 20: "0.3420", 25: "0.4226", 35: "0.5736", 40: "0.6428", 50: "0.7660", 55: "0.8192", 65: "0.9063", 70: "0.9397" };
const TAN4: Record<number, string> = { 20: "0.3640", 25: "0.4663", 35: "0.7002", 40: "0.8391", 50: "1.1918", 55: "1.4281", 65: "2.1445", 70: "2.7475" };
const ACUTE = [20, 25, 35, 40, 50, 55, 65, 70];

// ---------- Chapter 15: Trigonometrical ratios ----------

const ch15: ExtraMakers = {
  "15|Sine, cosine and tangent of an acute angle": [
    bank(
      [
        { q: "In a right-angled triangle, what is tan θ?", a: "Opposite ÷ adjacent", why: "tan θ = opposite side ÷ adjacent side (TOA)." },
        { q: "In a right-angled triangle, what is sin θ?", a: "Opposite ÷ hypotenuse", why: "sin θ = opposite side ÷ hypotenuse (SOH)." },
        { q: "In a right-angled triangle, what is cos θ?", a: "Adjacent ÷ hypotenuse", why: "cos θ = adjacent side ÷ hypotenuse (CAH)." },
        { q: "Which side of a right-angled triangle is the hypotenuse?", a: "The side opposite the right angle", bad: ["The side next to θ", "The side opposite θ", "The shortest side"], why: "The hypotenuse is opposite the right angle, and it is always the longest side." },
      ],
      ["Opposite ÷ adjacent", "Opposite ÷ hypotenuse", "Adjacent ÷ hypotenuse", "Hypotenuse ÷ opposite", "Adjacent ÷ opposite"],
    ),
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      return {
        prompt: `In a right-angled triangle, the side opposite θ is ${a} cm and the hypotenuse is ${c} cm. Find cos θ.`,
        figure: rightTrigFigure(b, a, { opp: `${a} cm`, hyp: `${c} cm`, adj: "?", theta: "θ" }),
        options: options(frac(b, c), [frac(a, c), frac(a, b), frac(c, b)], (k) => frac(b + k, c)),
        steps: [`First find the adjacent side: ${c}² − ${a}² = ${b * b}, so it is ${b} cm.`, `cos θ = adjacent ÷ hypotenuse = ${b}/${c} = ${frac(b, c)}.`],
      };
    },
  ],
  "15|Finding sides using trigonometrical ratios": [
    (rng) => {
      const t = rng.pick(ACUTE);
      const o = rng.int(3, 12);
      const h = o / Number(SIN4[t]);
      return {
        prompt: `In a right-angled triangle, the side opposite an angle of ${t}° is ${o} cm. Find the hypotenuse, to 1 d.p. (sin ${t}° = ${SIN4[t]})`,
        figure: rightTrigFigure(o / Math.tan(rad(t)), o, { opp: `${o} cm`, hyp: "?", theta: `${t}°` }),
        options: options(`${num(h, 1)} cm`, [`${num(o * Number(SIN4[t]), 1)} cm`, `${num(o / Math.tan(rad(t)), 1)} cm`, `${num(h + 1, 1)} cm`], (k) => `${num(h + 2 * k, 1)} cm`),
        steps: [`sin ${t}° = opposite ÷ hypotenuse, so hypotenuse = ${o} ÷ sin ${t}°.`, `= ${o} ÷ ${SIN4[t]} ≈ ${num(h, 1)} cm.`],
      };
    },
  ],
  "15|Finding angles using trigonometrical ratios": [
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      const t = Math.round(deg(Math.acos(b / c)));
      return {
        prompt: `In a right-angled triangle, the side adjacent to θ is ${b} cm and the hypotenuse is ${c} cm. Find θ to the nearest degree.`,
        figure: rightTrigFigure(b, a, { adj: `${b} cm`, hyp: `${c} cm`, theta: "θ" }),
        options: options(`${t}°`, [`${90 - t}°`, `${Math.round(deg(Math.atan(b / c)))}°`, `${t + 5}°`], (k) => `${t + 3 * k}°`),
        steps: [`cos θ = adjacent ÷ hypotenuse = ${b}/${c} = ${num(b / c, 4)}.`, `θ = cos⁻¹ ${num(b / c, 4)} ≈ ${t}°.`],
      };
    },
  ],
  "15|Trigonometrical ratios of complementary angles": [
    (rng) => {
      const t = rng.pick(ACUTE);
      return {
        prompt: `Given that sin ${t}° = ${SIN4[t]}, find cos ${90 - t}° without tables.`,
        figure: rightTrigFigure(Math.cos(rad(t)), Math.sin(rad(t)), { theta: `${t}°`, other: `${90 - t}°` }),
        options: four(SIN4[t], [SIN4[90 - t] ?? "0.5000", TAN4[t], `−${SIN4[t]}`]),
        steps: [`${t}° and ${90 - t}° add up to 90°: they are complementary.`, `The side opposite ${t}° is the side next to ${90 - t}°, so cos ${90 - t}° = sin ${t}° = ${SIN4[t]}.`],
      };
    },
  ],
  "15|Trigonometrical ratios of special angles (30°, 45°, 60°)": [
    (rng) => {
      const L = rng.pick([4, 6, 8, 10, 12]);
      const t = rng.pick([30, 60]);
      const foot = t === 60 ? L / 2 : L * Math.cos(rad(30));
      const ans = t === 60 ? `${num(L / 2)} m` : `${num(L / 2)}√3 m`;
      return {
        prompt: `A ladder ${L} m long makes an angle of ${t}° with the ground. Find, exactly, how far its foot is from the wall.`,
        figure: rightTrigFigure(foot, L * Math.sin(rad(t)), { hyp: `${L} m`, adj: "?", theta: `${t}°` }),
        options: four(ans, t === 60 ? [`${num(L / 2)}√3 m`, `${L} m`, `${num(L / 2)}√2 m`] : [`${num(L / 2)} m`, `${L}√3 m`, `${num(L / 2)}√2 m`]),
        steps: [`Distance = ${L} × cos ${t}°.`, t === 60 ? `cos 60° = 1/2, so it is ${L} × 1/2 = ${num(L / 2)} m.` : `cos 30° = √3/2, so it is ${L} × √3/2 = ${num(L / 2)}√3 m.`],
      };
    },
  ],
  "15|Finding other ratios from one given ratio": [
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      return {
        prompt: `tan θ = ${frac(a, b)} and θ is acute. Find sin θ.`,
        figure: rightTrigFigure(b, a, { opp: `${a / gcd2(a, b)}`, adj: `${b / gcd2(a, b)}`, hyp: "?", theta: "θ" }),
        options: options(frac(a, c), [frac(b, c), frac(a, b), frac(c, a)], (k) => frac(a + k, c)),
        steps: [`Draw a right-angled triangle with opposite ${a / gcd2(a, b)} and adjacent ${b / gcd2(a, b)}.`, `Hypotenuse = √(${(a / gcd2(a, b)) ** 2} + ${(b / gcd2(a, b)) ** 2}) = ${c / gcd2(a, b)}.`, `sin θ = ${frac(a, c)}.`],
      };
    },
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      const g = gcd2(a, c);
      return {
        prompt: `sin θ = ${frac(a, c)} and θ is acute. Find cos θ + tan θ.`,
        figure: rightTrigFigure(b, a, { opp: `${a / g}`, hyp: `${c / g}`, adj: "?", theta: "θ" }),
        options: options(frac(b * b + a * c, b * c), [frac(b + a, c), frac(a + b, b), frac(b * b + a * c, a * c)], (k) => frac(b * b + a * c + k * b, b * c)),
        steps: [`Adjacent side = √(${c / g}² − ${a / g}²) = ${b / g}.`, `cos θ = ${frac(b, c)} and tan θ = ${frac(a, b)}.`, `cos θ + tan θ = ${frac(b, c)} + ${frac(a, b)} = ${frac(b * b + a * c, b * c)}.`],
      };
    },
  ],
  "15|Angles of elevation and depression": [
    (rng) => {
      const t = rng.pick([25, 35, 40, 50]);
      const h = rng.int(4, 12) * 10;
      const d = h / Number(TAN4[t]);
      return {
        prompt: `From the top of a cliff ${h} m high, the angle of depression of a boat is ${t}°. How far is the boat from the foot of the cliff, to the nearest metre? (tan ${t}° = ${TAN4[t]})`,
        figure: depressionFigure(h, t, { h: `${h} m`, d: "?", angle: `${t}°` }),
        options: options(`${Math.round(d)} m`, [`${Math.round(h * Number(TAN4[t]))} m`, `${Math.round(h / Number(SIN4[t]))} m`, `${Math.round(d) + 10} m`], (k) => `${Math.round(d) + 5 * k} m`),
        steps: ["The angle of depression equals the angle of elevation of the cliff top from the boat (alternate angles).", `tan ${t}° = ${h} ÷ distance, so distance = ${h} ÷ ${TAN4[t]} ≈ ${Math.round(d)} m.`],
      };
    },
  ],
};

function gcd2(a: number, b: number): number {
  return b === 0 ? a : gcd2(b, a % b);
}

// ---------- Chapter 16: General angles and graphs ----------

const EXACT_SIN: Record<number, number> = { 0: 0, 30: 0.5, 90: 1, 150: 0.5, 180: 0, 210: -0.5, 270: -1, 330: -0.5 };
const EXACT_COS: Record<number, number> = { 0: 1, 60: 0.5, 90: 0, 120: -0.5, 180: -1, 240: -0.5, 270: 0, 300: 0.5 };

const ch16: ExtraMakers = {
  "16|Angles between 0° and 360°: the four quadrants": [
    bank(
      [
        { q: "sin θ is positive and cos θ is negative. In which quadrant is θ?", a: "Second quadrant", why: "Only sin is positive in the second quadrant (90° to 180°)." },
        { q: "tan θ is positive and sin θ is negative. In which quadrant is θ?", a: "Third quadrant", why: "Only tan is positive in the third quadrant (180° to 270°)." },
        { q: "cos θ is positive and tan θ is negative. In which quadrant is θ?", a: "Fourth quadrant", why: "Only cos is positive in the fourth quadrant (270° to 360°)." },
        { q: "sin θ, cos θ and tan θ are all positive. In which quadrant is θ?", a: "First quadrant", why: "All the ratios are positive in the first quadrant (0° to 90°)." },
      ],
      ["First quadrant", "Second quadrant", "Third quadrant", "Fourth quadrant"],
    ),
    (rng) => {
      const t = rng.pick([110, 125, 160, 200, 235, 250, 290, 315, 340]);
      const q = Math.floor(t / 90) + 1;
      const ref = q === 2 ? 180 - t : q === 3 ? t - 180 : 360 - t;
      return {
        prompt: `Find the acute angle that ${t}° makes with the x-axis.`,
        figure: unitAngleFigure(t, `${t}°`),
        options: options(`${ref}°`, [`${Math.abs(180 - t)}°`, `${90 - ref}°`, `${t - 90}°`, `${360 - t}°`], (k) => `${ref + 5 * k}°`),
        steps: [`${t}° is in quadrant ${q}.`, q === 2 ? `Acute angle = 180° − ${t}° = ${ref}°.` : q === 3 ? `Acute angle = ${t}° − 180° = ${ref}°.` : `Acute angle = 360° − ${t}° = ${ref}°.`],
      };
    },
  ],
  "16|Trigonometrical ratios of obtuse and reflex angles": [
    (rng) => {
      const t = rng.pick(ACUTE);
      const big = 180 - t;
      return {
        prompt: `Given sin ${t}° = ${SIN4[t]}, which statement about the angle ${big}° is true?`,
        figure: unitAngleFigure(big, `${big}°`),
        options: [`sin ${big}° = ${SIN4[t]}, and cos ${big}° is negative`, `sin ${big}° = −${SIN4[t]}, and cos ${big}° is positive`, `sin ${big}° = −${SIN4[t]}, and cos ${big}° is negative`, `sin ${big}° = ${SIN4[t]}, and cos ${big}° is positive`],
        steps: [`${big}° is in the second quadrant, where only sin is positive.`, `sin ${big}° = sin (180° − ${big}°) = sin ${t}° = ${SIN4[t]}; cos ${big}° is negative.`],
      };
    },
  ],
  "16|Finding angles from 0° to 360° for a given ratio": [
    (rng) => {
      const c = rng.pick([
        { eq: "sin θ = 0.5", cond: "θ is obtuse", a: 150, why: "sin is positive in quadrant 2; the acute angle is 30°, so θ = 180° − 30°." },
        { eq: "cos θ = −0.5", cond: "θ is reflex", a: 240, why: "cos is negative in quadrants 2 and 3; the reflex one is 180° + 60°." },
        { eq: "tan θ = 1", cond: "θ is reflex", a: 225, why: "tan is positive in quadrants 1 and 3; the reflex one is 180° + 45°." },
        { eq: "sin θ = −0.5", cond: "θ is in the fourth quadrant", a: 330, why: "The acute angle is 30°; in quadrant 4, θ = 360° − 30°." },
        { eq: "cos θ = 0.5", cond: "θ is reflex", a: 300, why: "cos is positive in quadrants 1 and 4; the reflex one is 360° − 60°." },
      ]);
      return {
        prompt: `${c.eq} and ${c.cond}. Find θ.`,
        figure: unitAngleFigure(c.a, "θ"),
        options: options(`${c.a}°`, [`${(c.a + 90) % 360}°`, `${360 - c.a}°`, `${(c.a + 180) % 360}°`], (k) => `${c.a + 15 * k}°`),
        steps: [c.why, `θ = ${c.a}°.`],
      };
    },
    (rng) => {
      const c = rng.pick([
        { eq: "sin θ = 0.5", n: "2", f: "sin" as const },
        { eq: "cos θ = −0.5", n: "2", f: "cos" as const },
        { eq: "sin θ = −0.5", n: "2", f: "sin" as const },
        { eq: "sin θ = 1", n: "1", f: "sin" as const },
        { eq: "cos θ = −1", n: "1", f: "cos" as const },
      ]);
      return {
        prompt: `How many solutions has ${c.eq} for θ from 0° up to (not including) 360°?`,
        figure: trigGraphFigure(c.f, 1, 0, { label: `y = ${c.f} θ` }),
        options: four(c.n, ["0", "1", "2", "4"]),
        steps: [c.n === "2" ? "A value between −1 and 1 (other than ±1) is reached twice in one full turn." : "A greatest or least value (±1) is reached only once in one full turn.", `So ${c.eq} has ${c.n} solution${c.n === "1" ? "" : "s"}.`],
      };
    },
  ],
  "16|Graphs of sine and cosine": [
    (rng) => {
      const a = rng.int(2, 4);
      const f = rng.pick(["sin", "cos"] as const);
      const at = f === "sin" ? "90°" : "0° (and 360°)";
      return {
        prompt: `On the graph of y = ${a} ${f} x for 0° ≤ x ≤ 360°, where does y reach its greatest value?`,
        figure: trigGraphFigure(f, a, 0, { label: `y = ${a} ${f} x` }),
        options: four(`y = ${a}, at x = ${at}`, [`y = 1, at x = ${at}`, `y = ${a}, at x = 180°`, `y = ${a}, at x = 270°`]),
        steps: [`${f} x is never more than 1, so y = ${a} ${f} x is never more than ${a}.`, `${f} x = 1 at x = ${at}.`],
      };
    },
  ],
  "16|Tables of values and reading the graphs": [
    (rng) => {
      const a = rng.int(2, 4);
      const x = rng.pick(Object.keys(EXACT_COS).map(Number));
      const y = a * EXACT_COS[x];
      return {
        prompt: `In a table of values for y = ${a} cos x, what is y when x = ${x}°?`,
        figure: trigGraphFigure("cos", a, 0, { mark: x, label: `y = ${a} cos x` }),
        options: options(num(y), [num(-y === 0 ? a : -y), num(a), num(y + a / 2)], (k) => num(y + k)),
        steps: [`cos ${x}° = ${num(EXACT_COS[x])}.`, `y = ${a} × ${num(EXACT_COS[x])} = ${num(y)}.`],
      };
    },
    (rng) => {
      const c = rng.int(1, 3);
      const x = rng.pick(Object.keys(EXACT_SIN).map(Number));
      const y = EXACT_SIN[x] + c;
      return {
        prompt: `In a table of values for y = sin x + ${c}, what is y when x = ${x}°?`,
        figure: trigGraphFigure("sin", 1, c, { mark: x, label: `y = sin x + ${c}` }),
        options: options(num(y), [num(EXACT_SIN[x]), num(c - EXACT_SIN[x]), num(y + 1)], (k) => num(y + k / 2)),
        steps: [`sin ${x}° = ${num(EXACT_SIN[x])}.`, `y = ${num(EXACT_SIN[x])} + ${c} = ${num(y)}.`],
      };
    },
  ],
};

// ---------- Chapter 17: Plane mensuration ----------

const ch17: ExtraMakers = {
  "17|Theorems on areas": [
    (rng) => {
      const b = rng.int(5, 12);
      const h = rng.int(3, 8);
      const P = b * h;
      return {
        prompt: `Parallelogram ABCD has area ${P} cm². E is any point on DC. Find the area of triangle ABE.`,
        figure: sameBaseFigure("tri-para", b, h, { b: "AB", h: "h" }),
        options: options(`${num(P / 2)} cm²`, [`${P} cm²`, `${2 * P} cm²`, `${num(P / 4)} cm²`], (k) => `${num(P / 2 + k)} cm²`),
        steps: ["A triangle on the same base as a parallelogram and between the same parallels has half its area.", `Area of ABE = ½ × ${P} = ${num(P / 2)} cm².`],
      };
    },
    bank(
      [
        { q: "Triangles ABC and ABD stand on the same base AB and between the same parallels. What can you say about their areas?", a: "They are equal", bad: ["ABC is twice ABD", "ABD is twice ABC", "They cannot be compared"], why: "Same base and same height (the distance between the parallels), so ½ × base × height is the same." },
        { q: "Two parallelograms stand on the same base and between the same parallels. What can you say about their areas?", a: "They are equal", bad: ["The one with longer slanting sides is bigger", "The one with shorter slanting sides is bigger", "One is half of the other"], why: "Area = base × height, and both base and height are the same." },
        { q: "Why does the slanting side not change the area of a parallelogram on a fixed base between fixed parallels?", a: "Area depends only on the base and the perpendicular height", bad: ["The slanting sides are always equal", "All parallelograms are rectangles", "The angles are always 90°"], why: "Cutting a triangle off one end and moving it to the other end turns it into a rectangle with the same base and height." },
      ],
      [],
    ),
  ],
  "17|Length of an arc": [
    (rng) => {
      const r = 7 * rng.int(1, 4);
      const t = rng.pick([45, 60, 90, 120, 135, 180]);
      const L = (t / 360) * 2 * PI * r;
      return {
        prompt: `An arc of length ${num(L, 2)} cm subtends ${t}° at the centre of a circle. Find the radius. (Take π = 22/7)`,
        figure: sectorFigure(t, { r: "?", angle: `${t}°`, arc: `${num(L, 2)} cm` }, { ghost: true }),
        options: options(`${r} cm`, [`${2 * r} cm`, `${num(r / 2, 1)} cm`, `${r + 7} cm`], (k) => `${r + 7 * k} cm`),
        steps: [`Arc = (θ/360°) × 2πr, so r = arc × 360 ÷ (θ × 2π).`, `r = ${num(L, 2)} × 360 ÷ (${t} × 2 × 22/7) = ${r} cm.`],
      };
    },
  ],
  "17|Perimeter of sectors and segments": [
    (rng) => {
      const r = rng.int(3, 12);
      const arc = rng.int(4, Math.floor(4.5 * r)); // keeps the sector under about 260°
      const P = 2 * r + arc;
      const t = Math.min(300, Math.max(40, (arc / (2 * Math.PI * r)) * 360));
      return {
        prompt: `A sector of a circle of radius ${r} cm has a perimeter of ${P} cm. Find the length of its arc.`,
        figure: sectorFigure(t, { r: `${r} cm`, arc: "?" }),
        options: options(`${arc} cm`, [`${P - r} cm`, `${P} cm`, `${P + 2 * r} cm`], (k) => `${arc + k} cm`),
        steps: ["Perimeter of a sector = two radii + arc.", `Arc = ${P} − 2 × ${r} = ${arc} cm.`],
      };
    },
  ],
  "17|Area of a sector": [
    (rng) => {
      const r = 7 * rng.int(1, 3);
      const t = rng.pick([30, 45, 60, 72, 90, 120, 150]);
      const A = (t / 360) * PI * r * r;
      return {
        prompt: `A sector of a circle of radius ${r} cm has area ${num(A, 2)} cm². Find the angle of the sector. (Take π = 22/7)`,
        figure: sectorFigure(t, { r: `${r} cm`, angle: "?" }, { ghost: true }),
        options: options(`${t}°`, [`${t * 2}°`, `${num(t / 2)}°`, `${360 - t}°`], (k) => `${t + 15 * k}°`),
        steps: ["Area = (θ/360°) × πr², so θ = area × 360 ÷ (πr²).", `θ = ${num(A, 2)} × 360 ÷ (22/7 × ${r}²) = ${t}°.`],
      };
    },
    (rng) => {
      const r = 7 * rng.int(1, 3);
      const t = rng.pick([45, 60, 90, 120]);
      const A = (t / 360) * PI * r * r;
      return {
        prompt: `A sector of angle ${t}° has area ${num(A, 2)} cm². Find its radius. (Take π = 22/7)`,
        figure: sectorFigure(t, { r: "?", angle: `${t}°` }, { ghost: true }),
        options: options(`${r} cm`, [`${r * r} cm`, `${num(r / 2, 1)} cm`, `${r + 7} cm`], (k) => `${r + 7 * k} cm`),
        steps: ["r² = area × 360 ÷ (θ × π).", `r² = ${num(A, 2)} × 360 ÷ (${t} × 22/7) = ${r * r}, so r = ${r} cm.`],
      };
    },
  ],
  "17|Area of a segment": [
    (rng) => {
      const r = rng.int(4, 14);
      const t = rng.pick([30, 90, 150]);
      const tri = 0.5 * r * r * Math.sin(rad(t));
      return {
        prompt: `A chord AB subtends ${t}° at the centre O of a circle of radius ${r} cm. Find the area of triangle OAB.`,
        figure: sectorFigure(t, { r: `${r} cm`, angle: `${t}°` }, { shade: "none", chord: true }),
        options: options(`${num(tri, 1)} cm²`, [`${num(2 * tri, 1)} cm²`, `${num(tri / 2, 1)} cm²`, `${num(0.5 * r * r, 1)} cm²`, `${num(r * r, 1)} cm²`], (k) => `${num(tri + 2 * k, 1)} cm²`),
        steps: ["Area of triangle OAB = ½ r² sin θ.", `= ½ × ${r}² × sin ${t}° = ½ × ${r * r} × ${t === 90 ? "1" : "½"} = ${num(tri, 1)} cm².`],
      };
    },
    (rng) => {
      const r = 7 * rng.int(1, 3);
      const sector = (90 / 360) * PI * r * r;
      const tri = 0.5 * r * r;
      const seg = sector - tri;
      return {
        prompt: `A chord subtends a right angle at the centre of a circle of radius ${r} cm. Find the area of the minor segment. (Take π = 22/7)`,
        figure: sectorFigure(90, { r: `${r} cm` }, { shade: "segment", chord: true }),
        options: options(`${num(seg, 1)} cm²`, [`${num(sector, 1)} cm²`, `${num(tri, 1)} cm²`, `${num(sector + tri, 1)} cm²`], (k) => `${num(seg + 3 * k, 1)} cm²`),
        steps: [`Sector = ¼ × 22/7 × ${r}² = ${num(sector, 1)} cm².`, `Triangle = ½ × ${r} × ${r} = ${num(tri, 1)} cm².`, `Segment = ${num(sector, 1)} − ${num(tri, 1)} = ${num(seg, 1)} cm².`],
      };
    },
  ],
  "17|Forming a cone from a sector": [
    (rng) => {
      const l = rng.pick([10, 12, 15, 18, 20, 24]);
      const r = rng.pick([2, 3, 4, 5, 6].filter((v) => v < l && (360 * v) % l === 0));
      const t = (360 * r) / l;
      return {
        prompt: `A cone of base radius ${r} cm and slant height ${l} cm is made by folding a sector. Find the angle of the sector.`,
        figure: sectorFigure(t, { r: `${l} cm`, angle: "?" }),
        options: options(`${t}°`, [`${2 * t}°`, `${num((180 * r) / l)}°`, `${360 - t}°`], (k) => `${t + 12 * k}°`),
        steps: ["The arc of the sector becomes the base circle: (θ/360°) × 2πl = 2πr.", `θ = 360° × r ÷ l = 360° × ${r} ÷ ${l} = ${t}°.`],
      };
    },
  ],
};

// ---------- Chapter 18: Solids ----------

const ch18: ExtraMakers = {
  "18|Surface area of cubes, cuboids and prisms": [
    (rng) => {
      const a = rng.int(2, 12);
      const S = 6 * a * a;
      return {
        prompt: `The total surface area of a cube is ${S} cm². Find the length of one edge.`,
        figure: { solid: "cube", a, label: "?" },
        options: options(`${a} cm`, [`${num(S / 6)} cm`, `${num(S / 4, 1)} cm`, `${a + 1} cm`], (k) => `${a + k + 1} cm`),
        steps: ["A cube has 6 equal square faces.", `One face = ${S} ÷ 6 = ${a * a} cm², so the edge = √${a * a} = ${a} cm.`],
      };
    },
  ],
  "18|Surface area of cylinders and cones": [
    (rng) => {
      const r = 7 * rng.int(1, 2);
      const h = rng.int(5, 20);
      const S = 2 * PI * r * h + PI * r * r;
      return {
        prompt: `An open tank (no lid) is a cylinder of radius ${r} m and height ${h} m. Find the area of metal sheet needed to make it. (Take π = 22/7)`,
        figure: { solid: "cylinder", r, h, labels: { r: `${r} m`, h: `${h} m` } },
        options: options(`${num(S)} m²`, [`${num(S + PI * r * r)} m²`, `${num(2 * PI * r * h)} m²`, `${num(PI * r * r * h)} m²`], (k) => `${num(S + 22 * k)} m²`),
        steps: [`Curved side = 2πrh = ${num(2 * PI * r * h)} m².`, `One base only (no lid) = πr² = ${num(PI * r * r)} m².`, `Total = ${num(S)} m².`],
      };
    },
  ],
  "18|Volume of prisms and cylinders": [
    (rng) => {
      const r = 7 * rng.int(1, 2);
      const h = rng.int(3, 15);
      const V = PI * r * r * h;
      return {
        prompt: `A cylinder of radius ${r} cm holds ${num(V)} cm³. Find its height. (Take π = 22/7)`,
        figure: { solid: "cylinder", r, h, labels: { r: `${r} cm`, h: "?" } },
        options: options(`${h} cm`, [`${num(V / (PI * r))} cm`, `${num(V / (2 * PI * r * r), 1)} cm`, `${h + 2} cm`], (k) => `${h + k} cm`),
        steps: ["V = πr²h, so h = V ÷ (πr²).", `h = ${num(V)} ÷ (22/7 × ${r}²) = ${num(V)} ÷ ${num(PI * r * r)} = ${h} cm.`],
      };
    },
  ],
  "18|Volume of pyramids and cones": [
    (rng) => {
      const r = 7 * rng.int(1, 2);
      const h = 3 * rng.int(2, 8);
      const V = (PI * r * r * h) / 3;
      return {
        prompt: `A cone of base radius ${r} cm has volume ${num(V)} cm³. Find its height. (Take π = 22/7)`,
        figure: { solid: "cone", r, h, labels: { r: `${r} cm`, h: "?" } },
        options: options(`${h} cm`, [`${h / 3} cm`, `${num((V * 3) / (PI * r))} cm`, `${h + 3} cm`], (k) => `${h + 3 * k} cm`),
        steps: ["V = ⅓πr²h, so h = 3V ÷ (πr²).", `h = 3 × ${num(V)} ÷ ${num(PI * r * r)} = ${h} cm.`],
      };
    },
  ],
  "18|Spheres and hemispheres": [
    (rng) => {
      const r = 7 * rng.int(1, 3);
      const S = 3 * PI * r * r;
      return {
        prompt: `Find the total surface area of a solid hemisphere of radius ${r} cm (curved surface and flat face). (Take π = 22/7)`,
        figure: { solid: "hemisphere", r, label: `${r} cm` },
        options: options(`${num(S)} cm²`, [`${num(2 * PI * r * r)} cm²`, `${num(4 * PI * r * r)} cm²`, `${num(PI * r * r)} cm²`], (k) => `${num(S + 22 * k)} cm²`),
        steps: [`Curved surface = 2πr² = ${num(2 * PI * r * r)} cm².`, `Flat circular face = πr² = ${num(PI * r * r)} cm².`, `Total = 3πr² = ${num(S)} cm².`],
      };
    },
    (rng) => {
      const r = rng.pick([7, 14, 21]);
      const V = (2 / 3) * PI * r ** 3;
      return {
        prompt: `A bowl is a hemisphere of inner radius ${r} cm. How much water does it hold, in litres, to 1 d.p.? (Take π = 22/7; 1 litre = 1000 cm³)`,
        figure: { solid: "hemisphere", r, label: `${r} cm` },
        options: options(`${num(V / 1000, 1)} litres`, [`${num((2 * V) / 1000, 1)} litres`, `${num(V / 100, 1)} litres`, `${num((V / 1000) * 1.5, 1)} litres`], (k) => `${num(V / 1000 + k / 2, 1)} litres`),
        steps: [`V = ⅔πr³ = ⅔ × 22/7 × ${r}³ = ${num(V, 1)} cm³.`, `÷ 1000: ${num(V / 1000, 1)} litres.`],
      };
    },
  ],
  "18|Frustum of a cone and of a pyramid": [
    (rng) => {
      const R = rng.pick([6, 8, 10, 12]);
      const H = rng.pick([12, 16, 20, 24]);
      const cut = rng.pick([H / 4, H / 2]);
      const r = (R * (H - cut)) / H;
      return {
        prompt: `A cone of height ${H} cm and base radius ${R} cm is cut parallel to its base, ${cut} cm above the base, to leave a frustum. Find the radius of the top of the frustum.`,
        figure: { solid: "cone-frustum", R, r, h: cut, labels: { R: `${R} cm`, r: "?", h: `${cut} cm` } },
        options: options(`${num(r)} cm`, [`${num((R * cut) / H)} cm`, `${num(R - cut)} cm`.replace("-", "−"), `${num(R / 2 === r ? R / 4 : R / 2)} cm`], (k) => `${num(r + k)} cm`),
        steps: [`The small cone cut off has height ${H} − ${cut} = ${H - cut} cm.`, `It is similar to the whole cone: r/${R} = ${H - cut}/${H}.`, `r = ${R} × ${H - cut} ÷ ${H} = ${num(r)} cm.`],
      };
    },
  ],
  "18|Composite solids": [
    (rng) => {
      const r = 7;
      const h = rng.int(5, 15);
      const S = 2 * PI * r * h + PI * r * r + 2 * PI * r * r;
      return {
        prompt: `A solid is a cylinder of radius ${r} cm and height ${h} cm with a hemisphere of the same radius on top. Find its total surface area. (Take π = 22/7)`,
        figure: { solid: "cylinder-hemisphere", r, h, labels: { r: `${r} cm`, h: `${h} cm` } },
        options: options(`${num(S)} cm²`, [`${num(S + PI * r * r)} cm²`, `${num(2 * PI * r * h + 2 * PI * r * r)} cm²`, `${num(S - PI * r * r)} cm²`], (k) => `${num(S + 22 * k)} cm²`),
        steps: [`Curved side of the cylinder = 2πrh = ${num(2 * PI * r * h)} cm².`, `Flat base = πr² = ${num(PI * r * r)} cm². Hemisphere = 2πr² = ${num(2 * PI * r * r)} cm².`, `Total = ${num(S)} cm². (The joined faces are not on the outside.)`],
      };
    },
  ],
};

export const SS1_EXTRA_TRIG: ExtraMakers = { ...ch15, ...ch16, ...ch17, ...ch18 };
