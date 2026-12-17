// src/lib/class-practice/syllabus/ss3-extra-graphs.ts
// More kinds of question for SSS 3 Chapters 17–21 (algebraic graphs,
// constructions, further mensuration, statistics and probability), so every
// section has at least three.
import type { ExtraMakers } from "./extras";
import { frac, lin, nonZero, num, options, quad, rootsText, signed, term } from "./helpers";


// ---------- Chapter 17: Algebraic graphs ----------

const ch17: ExtraMakers = {
  "17|Linear graphs": [
    (rng) => {
      const m = nonZero(rng, -3, 3);
      const c = rng.int(-4, 4);
      const xs = [-2, -1, 0, 1, 2];
      const ys = xs.map((x) => m * x + c);
      const gap = rng.int(0, 4);
      const shown = ys.map((y, i) => (i === gap ? "?" : signed(y)));
      return {
        prompt: `A table of values for a straight line reads x: −2, −1, 0, 1, 2 and y: ${shown.join(", ")}. Find the missing value.`,
        options: options(signed(ys[gap]), [signed(-ys[gap]), signed(ys[gap] + m), signed(ys[gap] - 2 * m)], (k) => signed(ys[gap] + k)),
        steps: [`y goes up by ${signed(m)} each time x goes up by 1 (the gradient).`, `So the missing y is ${signed(ys[gap])}; the line is y = ${lin(m, c)}.`],
      };
    },
  ],
  "17|Graphs of simultaneous linear equations": [
    (rng) => {
      const m = nonZero(rng, -3, 3);
      const c1 = rng.int(-4, 4);
      let c2 = rng.int(-4, 4);
      if (c2 === c1) c2 = c1 + 2;
      return {
        prompt: `The lines y = ${lin(m, c1)} and y = ${lin(m, c2)} are drawn on the same axes. How many solutions do the simultaneous equations have?`,
        options: ["None: the lines are parallel", "Exactly one", "Two", "Infinitely many"],
        steps: [`Both lines have gradient ${signed(m)} but different intercepts, so they never meet.`, "No meeting point means no solution."],
        tip: "Same gradient, different intercept: parallel lines, no solution.",
      };
    },
    (rng) => {
      const x = nonZero(rng, -4, 4);
      const y = rng.int(-4, 4);
      const m1 = nonZero(rng, -3, 3);
      let m2 = nonZero(rng, -3, 3);
      if (m2 === m1) m2 = -m1;
      const c1 = y - m1 * x;
      const c2 = y - m2 * x;
      return {
        prompt: `On a graph, the lines y = ${lin(m1, c1)} and y = ${lin(m2, c2)} meet. What does the x-coordinate of the meeting point give?`,
        options: [`The x that solves ${lin(m1, c1)} = ${lin(m2, c2)}`, "The y-intercept of the first line", "The gradient of the first line", "The sum of the two gradients"],
        steps: ["Where the lines meet, both give the same y.", `So ${lin(m1, c1)} = ${lin(m2, c2)}, giving x = ${signed(x)} (and y = ${signed(y)}).`],
      };
    },
  ],
  "17|Quadratic graphs": [
    (rng) => {
      const p = rng.int(-4, 2);
      const q = p + rng.int(1, 5);
      const b = -(p + q);
      const c = p * q;
      return {
        prompt: `Where does the graph of y = ${quad(1, b, c)} cut the x-axis?`,
        options: options(`x = ${signed(p)} and x = ${signed(q)}`, [`x = ${signed(-p)} and x = ${signed(-q)}`, `y = ${signed(c)} only`, `x = ${signed(b)} and x = ${signed(c)}`], (k) => `x = ${signed(p + k)} and x = ${signed(q + k)}`),
        steps: ["The graph cuts the x-axis where y = 0.", `${quad(1, b, c)} = 0 → (x${term(-p)})(x${term(-q)}) = 0.`.replace(/\(x\)/g, "x"), `x = ${signed(p)} or x = ${signed(q)}.`],
      };
    },
  ],
  "17|Graphical solution of quadratic and linear equations": [
    (rng) => {
      const b = rng.int(-3, 3);
      const c = rng.int(-6, 0);
      const k = rng.int(1, 5);
      return {
        prompt: `The graph of y = ${quad(1, b, c)} has been drawn. Which line should be drawn on it to solve ${quad(1, b, c - k)} = 0?`,
        options: options(`y = ${k}`, [`y = ${-k}`, `y = ${c - k}`, "y = 0"], (j) => `y = ${k + j}`),
        steps: [`${quad(1, b, c - k)} = 0 is the same as ${quad(1, b, c)} = ${k}.`, `So read off where the curve meets the line y = ${k}.`],
        tip: "Rearrange so the left side is the curve already drawn; the right side is the line to add.",
      };
    },
    (rng) => {
      const p = rng.int(-3, 1);
      const q = p + rng.int(2, 5);
      const m = p + q;
      const c = -p * q;
      return {
        prompt: `The curve y = x² and the line y = ${lin(m, c)} are drawn. Which equation do their meeting points solve?`,
        options: options(`${quad(1, -m, -c)} = 0`, [`${quad(1, m, c)} = 0`, `${quad(1, -m, c)} = 0`, `${quad(1, m, -c)} = 0`], (k) => `${quad(1, -m, -c + k)} = 0`),
        steps: [`At the meeting points x² = ${lin(m, c)}.`, `So ${quad(1, -m, -c)} = 0, whose roots are ${rootsText(p, q)}.`],
      };
    },
  ],
};

// ---------- Chapter 19: Constructions ----------

const ch19: ExtraMakers = {
  "19|Construction of triangles": [
    (rng) => {
      const sides = rng.pick([
        { s: [3, 4, 8], ok: false },
        { s: [5, 6, 12], ok: false },
        { s: [4, 5, 7], ok: true },
        { s: [6, 7, 9], ok: true },
        { s: [2, 3, 5], ok: false },
      ]);
      const [a, b, c] = sides.s;
      return {
        prompt: `Can a triangle be constructed with sides ${a} cm, ${b} cm and ${c} cm?`,
        options: sides.ok
          ? [`Yes: ${a} + ${b} > ${c}`, `No: ${a} + ${b} < ${c}`, "No: the sides must all be equal", "Yes: any three lengths work"]
          : [`No: ${a} + ${b} ${a + b === c ? "=" : "<"} ${c}`, `Yes: ${a} + ${b} > ${c}`, "Yes: any three lengths work", "No: the sides must all be equal"],
        steps: ["Triangle inequality: the two shorter sides together must be longer than the longest side.", `${a} + ${b} = ${a + b}, ${sides.ok ? "more" : a + b === c ? "equal to" : "less"} than ${c}, so ${sides.ok ? "it can" : "it cannot"} be drawn.`],
        tip: "When the two arcs don't meet, the triangle can't be drawn.",
      };
    },
  ],
  "19|Inscribed circle and circumcircle of a triangle": [
    (rng) => {
      const kind = rng.pick([
        { t: "right-angled", a: "the mid-point of the hypotenuse", w: ["inside the triangle, near the right angle", "outside the triangle", "at the right-angle vertex"] },
        { t: "obtuse-angled", a: "outside the triangle", w: ["inside the triangle", "on the longest side", "at the obtuse-angle vertex"] },
        { t: "acute-angled", a: "inside the triangle", w: ["outside the triangle", "on the longest side", "at a vertex"] },
      ]);
      return {
        prompt: `Where is the centre of the circumcircle of ${kind.t === "right-angled" ? "a" : "an"} ${kind.t} triangle?`,
        options: [kind.a, ...kind.w] as [string, string, string, string],
        steps: ["The circumcentre is where the perpendicular bisectors of the sides meet.", `For a ${kind.t} triangle it is ${kind.a}.`],
      };
    },
  ],
  "19|Polygons": [
    (rng) => {
      const n = rng.pick([5, 6, 8, 9, 10, 12]);
      const ext = 360 / n;
      return {
        prompt: `To construct a regular ${n}-sided polygon inside a circle, what angle must be marked at the centre between neighbouring vertices?`,
        options: options(`${num(ext)}°`, [`${num(180 - ext)}°`, `${num(ext / 2)}°`, `${num(ext * 2)}°`], (k) => `${num(ext + 5 * k)}°`),
        steps: [`The ${n} vertices share 360° at the centre.`, `360° ÷ ${n} = ${num(ext)}°.`],
      };
    },
  ],
};

// ---------- Chapter 20: Further mensuration ----------

const ch20: ExtraMakers = {
  "20|Surface areas and volumes of spheres and hemispheres": [
    (rng) => {
      const k = rng.pick([2, 3, 4]);
      return {
        prompt: `The radius of a ball is multiplied by ${k}. By what factor is its surface area multiplied, and its volume?`,
        options: [`Surface area × ${k * k}, volume × ${k ** 3}`, `Surface area × ${k}, volume × ${k}`, `Surface area × ${k * 2}, volume × ${k * 3}`, `Surface area × ${k ** 3}, volume × ${k * k}`],
        steps: [`Surface area 4πr² depends on r²: factor ${k}² = ${k * k}.`, `Volume (4/3)πr³ depends on r³: factor ${k}³ = ${k ** 3}.`],
      };
    },
  ],
  "20|Addition and subtraction of areas and volumes": [
    (rng) => {
      const R = rng.pick([7, 14, 21]);
      const r = R - 3.5;
      const A = (22 / 7) * (R * R - r * r);
      return {
        prompt: `A circular pond of radius ${r} m is surrounded by a path, so that the outer radius is ${R} m. Find the area of the path. (Take π = 22/7)`,
        options: options(`${num(A, 2)} m²`, [`${num((22 / 7) * (R - r) ** 2, 2)} m²`, `${num((22 / 7) * R * R, 2)} m²`, `${num(2 * (22 / 7) * (R - r), 2)} m²`], (k) => `${num(A + 11 * k, 2)} m²`),
        steps: ["Area of path = outer circle − inner circle = π(R² − r²).", `= 22/7 × (${R}² − ${r}²) = 22/7 × ${num(R * R - r * r, 2)} = ${num(A, 2)} m².`],
        tip: "Subtract the areas, not the radii: π(R − r)² is wrong.",
      };
    },
  ],
};

// ---------- Chapter 21: Statistics and probability ----------

const ch21: ExtraMakers = {
  "21|Axioms of probability": [
    (rng) => {
      const d = rng.pick([8, 10, 12, 20]);
      const a = rng.int(1, Math.floor(d / 3));
      const b = rng.int(1, Math.floor(d / 3));
      const c = d - a - b;
      return {
        prompt: `A bag has only red, blue and green beads. P(red) = ${frac(a, d)} and P(blue) = ${frac(b, d)}. Find P(green).`,
        options: options(frac(c, d), [frac(a + b, d), frac(1, 3), frac(Math.abs(a - b) || 1, d)], (k) => frac(c + k, d)),
        steps: ["The probabilities of all the possible outcomes add up to 1.", `P(green) = 1 − ${frac(a, d)} − ${frac(b, d)} = ${frac(c, d)}.`],
      };
    },
  ],
  "21|Tree diagrams": [
    (rng) => {
      const r = rng.int(2, 6);
      const b = rng.int(2, 6);
      const n = r + b;
      const pr = (r * (r - 1)) / (n * (n - 1));
      return {
        prompt: `A box has ${r} red and ${b} blue pens. Two are taken out one after the other WITHOUT replacement. Find the probability that both are red.`,
        options: options(frac(r * (r - 1), n * (n - 1)), [frac(r * r, n * n), frac(r * (r - 1), n * n), frac(r, n)], (k) => frac(r * (r - 1) + k, n * (n - 1))),
        steps: [`First pen red: ${r}/${n}. Then ${r - 1} red are left out of ${n - 1}: ${r - 1}/${n - 1}.`, `Multiply along the branch: ${r}/${n} × ${r - 1}/${n - 1} = ${frac(r * (r - 1), n * (n - 1))}.`, `(≈ ${num(pr, 3)})`],
        board: {
          kind: "table",
          headers: ["1st pen", "2nd pen", "Probability"],
          rows: [
            { c: ["Red (" + `${r}/${n}` + ")", "Red (" + `${r - 1}/${n - 1}` + ")", frac(r * (r - 1), n * (n - 1))], answer: true },
            { c: ["Red", "Blue (" + `${b}/${n - 1}` + ")", frac(r * b, n * (n - 1))] },
            { c: ["Blue (" + `${b}/${n}` + ")", "Red (" + `${r}/${n - 1}` + ")", frac(b * r, n * (n - 1))] },
            { c: ["Blue", "Blue (" + `${b - 1}/${n - 1}` + ")", frac(b * (b - 1), n * (n - 1))] },
          ],
        },
      };
    },
  ],
};

export const SS3_EXTRA_GRAPHS: ExtraMakers = { ...ch17, ...ch19, ...ch20, ...ch21 };
