// src/lib/class-practice/syllabus/fm3-extra-c.ts
// More kinds of question for SSS 3 Further Mathematics Chapters 12–16
// (coplanar forces, equilibrium, friction, mathematical modelling, game
// theory), so every section has at least three. g = 10 m/s². SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import type { ExtraMakers } from "./extras";
import { commas, fixed, frac, num, options, signed } from "./helpers";
import type { MadeQuestion } from "./types";

type Fact = { q: string; a: string; w: [string, string, string]; why?: string };
const fact =
  (list: Fact[]) =>
  (rng: Rng): MadeQuestion => {
    const f = rng.pick(list);
    return { prompt: f.q, options: [f.a, ...f.w], steps: [f.why ?? `Answer: ${f.a}.`] };
  };
const G = 10;
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]] as const;
const vec = (x: number, y: number) => `(${signed(x)}i ${y < 0 ? "−" : "+"} ${Math.abs(y)}j)`;

// ---------- Chapter 12: Composition and resolution of coplanar forces ----------

const ch12: ExtraMakers = {
  "12|Basic concepts": [
    fact([
      { q: "The SI unit of force is the:", a: "newton (N)", w: ["joule (J)", "watt (W)", "kilogram (kg)"] },
      { q: "Forces whose lines of action all pass through one point are:", a: "concurrent", w: ["parallel", "coplanar only", "resultant"] },
      { q: "Force is a vector because it has:", a: "magnitude and direction", w: ["magnitude only", "direction only", "mass and speed"] },
      { q: "Forces that all lie in one plane are called:", a: "coplanar", w: ["collinear", "concurrent", "equal"] },
    ]),
    (rng) => {
      const m = rng.int(2, 20);
      return {
        prompt: `Find the weight of a body of mass ${m} kg. (g = 10 m/s²)`,
        options: options(`${m * G} N`, [`${m} N`, `${m / G} N`, `${m * G} kg`], (k) => `${m * G + k} N`),
        steps: ["Weight W = mg.", `${m} × 10 = ${m * G} N.`],
      };
    },
  ],
  "12|Composition of forces": [
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      return {
        prompt: `Forces of ${a} N and ${b} N act at a point at right angles to each other. Find the magnitude of their resultant.`,
        options: options(`${c} N`, [`${a + b} N`, `${Math.abs(b - a)} N`, `${a * b} N`], (k) => `${c + k} N`),
        steps: ["At right angles, use Pythagoras.", `R = √(${a}² + ${b}²) = √${c * c} = ${c} N.`],
      };
    },
    (rng) => {
      const a = rng.int(2, 15);
      const b = rng.int(2, 15);
      const same = rng.int(0, 1) === 0;
      const r = same ? a + b : Math.abs(a - b);
      return {
        prompt: `Forces of ${a} N and ${b} N act along the same line in ${same ? "the same direction" : "opposite directions"}. Find the resultant.`,
        options: options(`${r} N`, [`${same ? Math.abs(a - b) : a + b} N`, `${num(Math.sqrt(a * a + b * b), 2)} N`, `${a * b} N`], (k) => `${r + k} N`),
        steps: [same ? "Same direction: add." : "Opposite directions: subtract.", `Resultant = ${r} N.`],
      };
    },
  ],
  "12|Resolution of forces": [
    (rng) => {
      const F = rng.int(2, 10) * 2;
      return {
        prompt: `A force of ${F} N acts at 30° above the horizontal. Find its horizontal and vertical components.`,
        options: options(`${num(F * Math.cos(Math.PI / 6), 2)} N, ${F / 2} N`, [`${F / 2} N, ${num(F * Math.cos(Math.PI / 6), 2)} N`, `${F} N, ${F / 2} N`, `${F / 2} N, ${F / 2} N`], (k) => `${num(F * Math.cos(Math.PI / 6) + k, 2)} N, ${F / 2} N`),
        steps: [`Horizontal = F cos 30° = ${F} × 0.866 = ${num(F * Math.cos(Math.PI / 6), 2)} N.`, `Vertical = F sin 30° = ${F} × 0.5 = ${F / 2} N.`],
      };
    },
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      return {
        prompt: `A force has components ${a} N (east) and ${b} N (north). Find tan θ, where θ is the angle the force makes with east.`,
        options: options(`${b}/${a}`, [`${a}/${b}`, `${b}/${c}`, `${a}/${c}`], (k) => `${b + k}/${a}`),
        steps: ["tan θ = opposite ÷ adjacent = north ÷ east.", `tan θ = ${b}/${a}; the magnitude is ${c} N.`],
      };
    },
  ],
  "12|Resultant of several concurrent forces": [
    (rng) => {
      const xs = [rng.int(-6, 8), rng.int(-6, 8), rng.int(-6, 8)];
      const ys = [rng.int(-6, 8), rng.int(-6, 8), rng.int(-6, 8)];
      const X = xs[0] + xs[1] + xs[2];
      const Y = ys[0] + ys[1] + ys[2];
      return {
        prompt: `Find the resultant of the forces ${vec(xs[0], ys[0])} N, ${vec(xs[1], ys[1])} N and ${vec(xs[2], ys[2])} N.`,
        options: options(`${vec(X, Y)} N`, [`${vec(Y, X)} N`, `${vec(X, -Y)} N`, `${vec(xs[0] + xs[1], ys[0] + ys[1])} N`], (k) => `${vec(X + k, Y)} N`),
        steps: ["Add the i parts and the j parts separately.", `i: ${X}; j: ${Y}. Resultant ${vec(X, Y)} N.`],
      };
    },
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      const e = rng.int(1, 6);
      const n = rng.int(1, 6);
      // forces: (a+e) east, e west → net a east; (b+n) north, n south → net b north
      return {
        prompt: `Four forces act at a point: ${a + e} N east, ${e} N west, ${b + n} N north and ${n} N south. Find the magnitude of the resultant.`,
        options: options(`${c} N`, [`${a + b} N`, `${a + 2 * e + b + 2 * n} N`, `${num(Math.sqrt((a + e) ** 2 + (b + n) ** 2), 2)} N`], (k) => `${c + k} N`),
        steps: [`East: ${a + e} − ${e} = ${a}. North: ${b + n} − ${n} = ${b}.`, `R = √(${a}² + ${b}²) = ${c} N.`],
      };
    },
  ],
};

// ---------- Chapter 13: Equilibrium ----------

const ch13: ExtraMakers = {
  "13|Translational equilibrium": [
    (rng) => {
      const x1 = rng.int(-6, 8);
      const y1 = rng.int(-6, 8);
      const x2 = rng.int(-6, 8);
      const y2 = rng.int(-6, 8);
      return {
        prompt: `Forces ${vec(x1, y1)} N, ${vec(x2, y2)} N and F are in equilibrium. Find F.`,
        options: options(`${vec(-(x1 + x2), -(y1 + y2))} N`, [`${vec(x1 + x2, y1 + y2)} N`, `${vec(-(x1 + x2), y1 + y2)} N`, `${vec(x1 - x2, y1 - y2)} N`], (k) => `${vec(-(x1 + x2) + k, -(y1 + y2))} N`),
        steps: ["In equilibrium the forces add to zero.", `F = −(${vec(x1 + x2, y1 + y2)}) = ${vec(-(x1 + x2), -(y1 + y2))} N.`],
      };
    },
    fact([
      { q: "A body is in translational equilibrium when:", a: "the resultant force on it is zero", w: ["it is moving fast", "only one force acts", "its weight is zero"] },
      { q: "A body moving in a straight line at constant velocity has resultant force:", a: "zero", w: ["equal to its weight", "in the direction of motion", "increasing"] },
      { q: "For equilibrium of coplanar concurrent forces, ΣX = 0 and:", a: "ΣY = 0", w: ["ΣY = W", "ΣX = ΣY", "ΣM = 1"] },
    ]),
  ],
  "13|Triangle of forces": [
    fact([
      { q: "Three forces in equilibrium can be drawn, in order, as the sides of a:", a: "closed triangle", w: ["square", "straight line", "circle"] },
      { q: "Lami's theorem: for three forces in equilibrium, each force is proportional to:", a: "the sine of the angle between the other two", w: ["the cosine of its own angle", "its own magnitude squared", "the sum of the others"] },
      { q: "Three non-parallel forces in equilibrium must be:", a: "concurrent", w: ["parallel", "equal", "perpendicular"] },
    ]),
    (rng) => {
      const W = rng.int(2, 10) * 10;
      // weight hanging by two strings at 60° each to horizontal → equal tensions, angle between strings 60°
      // Lami: T/sin(150) = W/sin(60) → T = W * 0.5 / 0.866
      const T = (W * 0.5) / Math.sin(Math.PI / 3);
      return {
        prompt: `A weight of ${W} N hangs from two strings, each making 60° with the horizontal. Find the tension in each string (2 d.p.).`,
        options: options(`${fixed(T, 2)} N`, [`${W / 2} N`, `${W} N`, `${fixed(W / Math.sin(Math.PI / 3), 2)} N`], (k) => `${fixed(T + k, 2)} N`),
        steps: [`Vertically: 2T sin 60° = ${W}.`, `T = ${W} ÷ (2 × 0.866) = ${fixed(T, 2)} N.`],
      };
    },
  ],
  "13|Polygon of forces": [
    fact([
      { q: "If several forces drawn head to tail form a closed polygon, the forces are:", a: "in equilibrium", w: ["all equal", "parallel", "increasing"] },
      { q: "In a polygon of forces that does not close, the closing side (from start to end) represents the:", a: "resultant", w: ["equilibrant reversed", "largest force", "smallest force"] },
      { q: "The equilibrant of a set of forces is:", a: "equal and opposite to their resultant", w: ["equal to their resultant", "always zero", "the largest force"] },
    ]),
    (rng) => {
      const [a, b, c] = rng.pick(TRIPLES);
      return {
        prompt: `Forces of ${a} N east and ${b} N north act on a body. Find the magnitude and direction of the equilibrant.`,
        options: options(`${c} N, pointing south-west of the body`, [`${c} N, pointing north-east`, `${a + b} N, pointing south-west`, `${c} N, pointing north-west`], (k) => `${c + k} N, pointing south-west of the body`),
        steps: [`Resultant = √(${a}² + ${b}²) = ${c} N towards north-east.`, `The equilibrant is ${c} N in the opposite direction (south-west).`],
      };
    },
  ],
  "13|Rotational equilibrium": [
    (rng) => {
      const F = rng.int(2, 12) * 5;
      const d = rng.int(2, 8) / 10;
      const m = F * d;
      return {
        prompt: `A force of ${F} N acts at right angles to a spanner, ${num(d * 100)} cm from the nut. Find the moment about the nut.`,
        options: options(`${num(m, 2)} N m`, [`${num(F * d * 100)} N m`, `${num(F / d, 2)} N m`, `${F} N m`], (k) => `${num(m + k, 2)} N m`),
        steps: ["Moment = force × perpendicular distance.", `${F} × ${num(d)} = ${num(m, 2)} N m.`],
      };
    },
    (rng) => {
      const w1 = rng.int(2, 9) * 10;
      const d1 = rng.int(1, 4);
      const d2 = rng.pick([1, 2, 4, 5].filter((x) => (w1 * d1) % x === 0));
      const w2 = (w1 * d1) / d2;
      return {
        prompt: `A light rod balances on a pivot. A ${w1} N load is ${d1} m to the left. How large a load must be placed ${d2} m to the right?`,
        options: options(`${w2} N`, [`${w1} N`, `${num((w1 * d2) / d1, 2)} N`, `${w1 + d1 + d2} N`], (k) => `${w2 + 5 * k} N`),
        steps: ["Clockwise moments = anticlockwise moments.", `W × ${d2} = ${w1} × ${d1}, so W = ${w2} N.`],
      };
    },
  ],
};

// ---------- Chapter 14: Friction ----------

const ch14: ExtraMakers = {
  "14|Basic concept": [
    fact([
      { q: "Friction always acts:", a: "to oppose motion or the tendency to move", w: ["in the direction of motion", "upwards", "towards the centre"] },
      { q: "The normal reaction on a body resting on a horizontal floor equals its:", a: "weight", w: ["mass", "friction", "acceleration"] },
      { q: "Friction between two surfaces that are not sliding is called:", a: "static friction", w: ["kinetic friction", "air resistance", "tension"] },
    ]),
    (rng) => {
      const m = rng.int(2, 15);
      return {
        prompt: `A box of weight ${m * G} N rests on a horizontal floor. A horizontal force of ${rng.int(1, 3)} N fails to move it. What is the normal reaction?`,
        options: options(`${m * G} N`, [`${m} N`, `0 N`, `${m * G * 2} N`], (k) => `${m * G + k} N`),
        steps: ["Vertically the body is in equilibrium.", `R = weight = ${m * G} N.`],
      };
    },
  ],
  "14|Characteristics of frictional forces": [
    fact([
      { q: "Limiting friction depends on the normal reaction and the:", a: "nature of the surfaces", w: ["area of contact", "speed of the body", "colour of the body"] },
      { q: "Kinetic (sliding) friction is usually ______ limiting static friction.", a: "slightly less than", w: ["much greater than", "exactly double", "unrelated to"] },
      { q: "Up to the limiting value, static friction is:", a: "equal to the applied force", w: ["always μR", "zero", "greater than the applied force"] },
    ]),
    (rng) => {
      const m = rng.int(2, 10);
      const mu = rng.pick([0.2, 0.3, 0.4, 0.5]);
      const lim = mu * m * G;
      const P = Math.max(1, Math.floor(lim) - rng.int(1, 3));
      return {
        prompt: `A block of mass ${m} kg is on a rough floor, μ = ${mu}. A horizontal pull of ${P} N is applied. Find the friction acting. (g = 10 m/s²)`,
        options: options(`${P} N`, [`${num(lim)} N`, "0 N", `${num(lim - P)} N`], (k) => `${P + k} N`),
        steps: [`Limiting friction = μmg = ${num(lim)} N.`, `${P} N is less than this, so the block stays put and friction = ${P} N.`],
      };
    },
  ],
  "14|Coefficient of limiting friction": [
    (rng) => {
      const m = rng.int(2, 10);
      const mu = rng.pick([0.2, 0.25, 0.4, 0.5]);
      const F = mu * m * G;
      return {
        prompt: `A force of ${num(F)} N just starts a block of mass ${m} kg moving on a rough horizontal floor. Find μ. (g = 10 m/s²)`,
        options: options(String(mu), [num(F / m, 2), num((m * G) / F, 2), num(F / 100, 2)], (k) => num(mu + k / 10, 2)),
        steps: ["μ = F ÷ R, and R = mg.", `${num(F)} ÷ ${m * G} = ${mu}.`],
      };
    },
    (rng) => {
      const t = rng.pick([
        { deg: 30, mu: "1/√3 ≈ 0.58" },
        { deg: 45, mu: "1" },
        { deg: 60, mu: "√3 ≈ 1.73" },
      ]);
      return {
        prompt: `A block is about to slide down a rough plane when the angle of the plane is ${t.deg}°. Find μ.`,
        options: options(t.mu, ["1/2", "√3/2 ≈ 0.87", "1/√2 ≈ 0.71", "2"], (k) => String(k)),
        steps: ["On the point of sliding, μ = tan θ (the angle of friction).", `μ = tan ${t.deg}° = ${t.mu}.`],
      };
    },
  ],
  "14|Forces acting on a body placed on a rough inclined plane": [
    (rng) => {
      const m = rng.int(2, 10);
      return {
        prompt: `A block of mass ${m} kg rests on a rough plane inclined at 30°. Find the normal reaction. (g = 10 m/s², cos 30° = 0.866)`,
        options: options(`${num(m * G * 0.866, 2)} N`, [`${m * G * 0.5} N`, `${m * G} N`, `${num(m * 0.866, 2)} N`], (k) => `${num(m * G * 0.866 + k, 2)} N`),
        steps: ["Perpendicular to the plane: R = mg cos θ.", `${m} × 10 × 0.866 = ${num(m * G * 0.866, 2)} N.`],
      };
    },
    (rng) => {
      const m = rng.int(2, 10);
      return {
        prompt: `A block of mass ${m} kg rests without slipping on a rough plane inclined at 30°. Find the friction force. (g = 10 m/s²)`,
        options: options(`${m * 5} N`, [`${num(m * G * 0.866, 2)} N`, `${m * G} N`, "0 N"], (k) => `${m * 5 + k} N`),
        steps: ["Along the plane, friction balances the component of weight down the plane.", `F = mg sin 30° = ${m} × 10 × 0.5 = ${m * 5} N.`],
      };
    },
  ],
};

// ---------- Chapter 15: Mathematical modelling ----------

const ch15: ExtraMakers = {
  "15|Concept of mathematical modelling": [
    fact([
      { q: "A mathematical model is:", a: "a mathematical description of a real situation", w: ["a toy made of paper", "a calculator program only", "an exact copy of reality"] },
      { q: "The first stage of modelling is to:", a: "identify the real problem", w: ["solve the equations", "draw a graph", "check the answer"] },
      { q: "After solving a model, the results must be:", a: "interpreted and checked against the real situation", w: ["thrown away", "changed to whole numbers", "kept secret"] },
    ]),
    (rng) => {
      const steps = ["state the problem", "make assumptions", "form the equations", "solve", "interpret and validate"];
      const i = rng.int(1, 4);
      return {
        prompt: `In the modelling cycle, which stage comes straight after "${steps[i - 1]}"?`,
        options: options(steps[i], steps.filter((_, j) => j !== i && j !== i - 1), (k) => `stage ${k}`),
        steps: [`The cycle: ${steps.join(" → ")}.`],
      };
    },
  ],
  "15|Uses of mathematical modelling": [
    fact([
      { q: "Which is a use of mathematical modelling?", a: "predicting population growth", w: ["painting a house", "learning a song", "naming a pet"] },
      { q: "Engineers use models of bridges mainly to:", a: "test designs before building", w: ["choose paint colours", "avoid any calculation", "replace the bridge"] },
      { q: "A weather forecast is produced with the help of:", a: "mathematical models", w: ["guesswork only", "the calendar", "a compass"] },
    ]),
    (rng) => {
      const p = rng.int(10, 50) * 100;
      const r = rng.pick([2, 3, 5]);
      const n = rng.int(2, 3);
      const v = p * Math.pow(1 + r / 100, n);
      return {
        prompt: `A model says a town's population P = ${p}(1.0${r})ⁿ after n years. Predict P after ${n} years.`,
        options: options(num(Math.round(v)), [num(p + (p * r * n) / 100), num(p * (1 + r / 100)), num(Math.round(p * Math.pow(1 + r / 10, n)))], (k) => num(Math.round(v) + k * 10)),
        steps: [`P = ${p} × 1.0${r}${n === 2 ? "²" : "³"}.`, `≈ ${num(Math.round(v))}.`],
      };
    },
  ],
  "15|Examples of mathematical models": [
    (rng) => {
      const fixedCost = rng.int(5, 20) * 100;
      const per = rng.int(2, 9) * 10;
      const n = rng.int(10, 60);
      return {
        prompt: `A printer charges ₦${commas(fixedCost)} plus ₦${per} per copy. Using the model C = ${fixedCost} + ${per}n, find the cost of ${n} copies.`,
        options: options(`₦${commas(fixedCost + per * n)}`, [`₦${commas((fixedCost + per) * n)}`, `₦${commas(per * n)}`, `₦${commas(fixedCost * n)}`], (k) => `₦${commas(fixedCost + per * n + 10 * k)}`),
        steps: [`C = ${fixedCost} + ${per} × ${n}.`, `= ₦${commas(fixedCost + per * n)}.`],
      };
    },
    fact([
      { q: "s = ut + ½at² is an example of a model in:", a: "kinematics (motion)", w: ["genetics", "economics", "music"] },
      { q: "A model of the form y = abˣ (b > 1) describes:", a: "exponential growth", w: ["linear decay", "constant value", "a circle"] },
      { q: "A linear model y = mx + c has a constant:", a: "rate of change", w: ["acceleration", "ratio of y to x always", "curvature"] },
    ]),
  ],
  "15|Variables in mathematical models": [
    (rng) => {
      const c = rng.pick([
        { s: "the cost C of n bags of rice", ind: "n (number of bags)", dep: "C" },
        { s: "the distance d covered after t hours", ind: "t (time)", dep: "d" },
        { s: "the area A of a square of side x", ind: "x (side)", dep: "A" },
      ]);
      return {
        prompt: `In a model for ${c.s}, which is the independent variable?`,
        options: options(c.ind, [c.dep, "a constant", "the answer"], (k) => `variable ${k}`),
        steps: [`The independent variable is the one we choose: ${c.ind}. ${c.dep} depends on it.`],
      };
    },
    fact([
      { q: "In C = 500 + 20n, the number 500 is a:", a: "constant (parameter)", w: ["dependent variable", "independent variable", "rate"] },
      { q: "A quantity in a model whose value depends on another is the:", a: "dependent variable", w: ["independent variable", "constant", "parameter"] },
      { q: "Simplifying a real problem by ignoring small effects (like air resistance) is making:", a: "assumptions", w: ["predictions", "errors", "variables"] },
    ]),
  ],
  "15|Application of mathematical modelling": [
    (rng) => {
      const price = rng.int(5, 15) * 10;
      const cost = rng.int(2, 4) * 10;
      const fixedC = rng.int(10, 40) * 100;
      const unit = price - cost;
      const be = Math.ceil(fixedC / unit);
      return {
        prompt: `A shop sells snacks at ₦${price} each. Each costs ₦${cost} to make, and rent is ₦${commas(fixedC)}. Using P = ${price}n − ${cost}n − ${fixedC}, find the least n for no loss.`,
        options: options(String(be), [String(Math.ceil(fixedC / price)), String(Math.floor(fixedC / unit) - 1), String(Math.ceil(fixedC / cost))], (k) => String(be + k)),
        steps: [`P ≥ 0 when ${unit}n ≥ ${fixedC}.`, `n ≥ ${num(fixedC / unit, 2)}, so n = ${be}.`],
      };
    },
    (rng) => {
      const u = rng.int(2, 6) * 10;
      return {
        prompt: `A ball is kicked straight up at ${u} m/s. Model its height as h = ${u}t − 5t². When does it land?`,
        options: options(`${u / 5} s`, [`${u / 10} s`, `${u} s`, `${u / 5 + 1} s`], (k) => `${u / 5 + k} s`),
        steps: [`h = 0: t(${u} − 5t) = 0.`, `t = 0 (start) or t = ${u / 5} s.`],
      };
    },
  ],
};

// ---------- Chapter 16: Game theory ----------

function matrix3(rng: Rng) {
  for (;;) {
    const m = [0, 1, 2].map(() => [0, 1, 2].map(() => rng.int(-5, 9)));
    const rowMins = m.map((r) => Math.min(...r));
    const colMaxs = [0, 1, 2].map((j) => Math.max(m[0][j], m[1][j], m[2][j]));
    const maximin = Math.max(...rowMins);
    const minimax = Math.min(...colMaxs);
    const rowBest = rowMins.filter((v) => v === maximin).length;
    if (rowBest === 1) return { m, rowMins, colMaxs, maximin, minimax };
  }
}
const showRows = (m: number[][]) => m.map((r, i) => `A${i + 1} = (${r.map((v) => signed(v)).join(", ")})`).join("; ");

const ch16: ExtraMakers = {
  "16|Introduction to game theory": [
    fact([
      { q: "Game theory studies:", a: "decision making when players compete", w: ["only football matches", "how to cheat", "random number tables"] },
      { q: "In a two-person zero-sum game, one player's gain equals:", a: "the other player's loss", w: ["the other player's gain", "zero always", "twice the loss"] },
      { q: "Game theory is used in business to:", a: "choose strategies against competitors", w: ["count stock", "pay salaries", "print receipts"] },
    ]),
    (rng) => {
      const g = rng.int(2, 9) * 100;
      return {
        prompt: `In a two-person zero-sum game, player A wins ₦${g}. What is player B's payoff?`,
        options: options(`−₦${g}`, [`₦${g}`, "₦0", `₦${g * 2}`], (k) => `−₦${g + k * 100}`),
        steps: ["Zero-sum: the payoffs add to zero.", `B's payoff = −₦${g}.`],
      };
    },
  ],
  "16|Definition of terms": [
    fact([
      { q: "A complete plan of action a player follows is a:", a: "strategy", w: ["payoff", "saddle point", "value"] },
      { q: "The value of a game is:", a: "the expected payoff when both players play their best strategies", w: ["the largest number in the matrix", "the number of strategies", "always zero"] },
      { q: "A saddle point is an entry that is:", a: "the least in its row and the greatest in its column", w: ["the greatest in its row and column", "the least in the matrix", "on the diagonal"] },
    ]),
    (rng) => {
      const r = rng.int(2, 4);
      const c = rng.int(2, 4);
      return {
        prompt: `Player A has ${r} strategies and player B has ${c}. What is the order of the payoff matrix (A's strategies as rows)?`,
        options: options(`${r} × ${c}`, [`${c} × ${r}`, `${r + c} × ${r + c}`, `${r * c} × 1`], (k) => `${r + k} × ${c}`),
        steps: ["Rows = A's strategies, columns = B's strategies.", `Order ${r} × ${c}.`],
      };
    },
  ],
  "16|Types of games": [
    fact([
      { q: "A game in which the players' payoffs do not add to zero is a:", a: "non-zero-sum game", w: ["zero-sum game", "fair game", "pure game"] },
      { q: "A game with value 0 is called:", a: "fair", w: ["biased", "mixed", "strictly determined only"] },
      { q: "A game that has a saddle point is called:", a: "strictly determined", w: ["mixed", "unfair", "non-zero-sum"] },
      { q: "A game where each player has only two strategies is a:", a: "2 × 2 game", w: ["2 × 1 game", "4 × 4 game", "zero game"] },
    ]),
    (rng) => {
      const v = rng.int(-3, 3);
      const ans = v === 0 ? "fair" : v > 0 ? "favours player A (row player)" : "favours player B (column player)";
      return {
        prompt: `A zero-sum game (payoffs to player A) has value ${signed(v)}. Describe the game.`,
        options: options(ans, ["fair", "favours player A (row player)", "favours player B (column player)", "has no solution"], (k) => `type ${k}`),
        steps: ["Value 0 → fair; positive → A is ahead; negative → B is ahead.", `Here: ${ans}.`],
      };
    },
  ],
  "16|Payoff matrix": [
    (rng) => {
      const { m } = matrix3(rng);
      const i = rng.int(0, 2);
      const j = rng.int(0, 2);
      return {
        prompt: `Payoff matrix to A: ${showRows(m)} (columns B1, B2, B3). What does A get if A plays A${i + 1} and B plays B${j + 1}?`,
        options: options(signed(m[i][j]), [signed(m[j][i]), signed(-m[i][j]), signed(m[i][(j + 1) % 3])], (k) => signed(m[i][j] + k)),
        steps: [`Read row A${i + 1}, column B${j + 1}.`, `Payoff = ${signed(m[i][j])}.`],
      };
    },
    fact([
      { q: "In a payoff matrix for a zero-sum game, each entry shows:", a: "the gain to the row player", w: ["the gain to both players", "the number of moves", "the probability of winning"] },
      { q: "A negative entry in A's payoff matrix means:", a: "A loses that amount to B", w: ["A wins that amount", "the game is fair", "the entry is a mistake"] },
    ]),
  ],
  "16|Maximin and minimax principles": [
    (rng) => {
      const { m, rowMins, maximin } = matrix3(rng);
      return {
        prompt: `Payoff matrix to A: ${showRows(m)}. Find A's maximin value.`,
        options: options(signed(maximin), [signed(Math.min(...rowMins)), signed(Math.max(...m.flat())), signed(Math.min(...m.flat()) - 1)], (k) => signed(maximin + k)),
        steps: [`Row minimums: ${rowMins.map((v) => signed(v)).join(", ")}.`, `Maximin = the largest of these = ${signed(maximin)}.`],
      };
    },
    (rng) => {
      const { m, colMaxs, minimax } = matrix3(rng);
      return {
        prompt: `Payoff matrix to A (columns B1, B2, B3): ${showRows(m)}. Find B's minimax value.`,
        options: options(signed(minimax), [signed(Math.max(...colMaxs)), signed(Math.min(...m.flat())), signed(minimax + 1)], (k) => signed(minimax - k - 1)),
        steps: [`Column maximums: ${colMaxs.map((v) => signed(v)).join(", ")}.`, `Minimax = the smallest of these = ${signed(minimax)}.`],
      };
    },
  ],
  "16|Solution of games": [
    (rng) => {
      // m[0][0] = v is the least in row A1 and the greatest in column B1: a saddle point.
      const v = rng.int(-2, 6);
      const m = [
        [v, v + rng.int(1, 5)],
        [v - rng.int(1, 5), v + rng.int(-6, 6)],
      ];
      return {
        prompt: `A 2 × 2 game (payoffs to A) has rows A1 = (${signed(m[0][0])}, ${signed(m[0][1])}) and A2 = (${signed(m[1][0])}, ${signed(m[1][1])}). Find the saddle point value.`,
        options: options(signed(v), [signed(m[0][1]), signed(m[1][0]), signed(m[1][1] === v ? v + 7 : m[1][1])], (k) => signed(v + k)),
        steps: [`Row minimums: ${signed(Math.min(...m[0]))}, ${signed(Math.min(...m[1]))}; maximin = ${signed(v)}.`, `Column maximums: ${signed(Math.max(m[0][0], m[1][0]))}, ${signed(Math.max(m[0][1], m[1][1]))}; minimax = ${signed(v)}. They agree: value ${signed(v)}.`],
      };
    },
    fact([
      { q: "A game has a saddle point when:", a: "maximin = minimax", w: ["maximin > minimax", "all entries are positive", "the matrix is square"] },
      { q: "If a game has a saddle point, each player should use:", a: "a single (pure) strategy", w: ["a mixed strategy", "random choices", "every strategy equally"] },
      { q: "A row is dominated when every entry in it is:", a: "less than or equal to the matching entry of another row", w: ["greater than another row", "zero", "negative"] },
    ]),
  ],
  "16|Games with mixed strategies": [
    (rng) => {
      // rows (a, b) and (c, d) with no saddle: a > b, c < d, a > c, d > b
      const b = rng.int(-3, 2);
      const c = rng.int(-3, 2);
      const a = Math.max(b, c) + rng.int(2, 5);
      const d = Math.max(b, c) + rng.int(2, 5);
      const den = a - b - c + d;
      const p = (d - c) / den;
      const value = (a * d - b * c) / den;
      return {
        prompt: `A game has rows A1 = (${signed(a)}, ${signed(b)}) and A2 = (${signed(c)}, ${signed(d)}), no saddle point. Find the value of the game.`,
        options: options(frac(a * d - b * c, den), [frac(a * d + b * c, den), frac(a + d, 2), frac(a * d - b * c, a + d)], (k) => frac(a * d - b * c + k * den, den)),
        steps: [`A plays A1 with probability p = (d − c) ÷ (a − b − c + d) = ${frac(d - c, den)}.`, `Value = (ad − bc) ÷ (a − b − c + d) = ${frac(a * d - b * c, den)} (≈ ${num(value, 2)}; p ≈ ${num(p, 2)}).`],
      };
    },
    fact([
      { q: "A mixed strategy means a player:", a: "chooses between strategies with fixed probabilities", w: ["always plays the same strategy", "changes the rules", "plays both strategies at once"] },
      { q: "Mixed strategies are needed when a game:", a: "has no saddle point", w: ["has a saddle point", "is fair", "has only one strategy each"] },
    ]),
  ],
};

export const FM3_EXTRA_C: ExtraMakers = { ...ch12, ...ch13, ...ch14, ...ch15, ...ch16 };
