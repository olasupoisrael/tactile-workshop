// src/lib/class-practice/syllabus/fm2-part2.ts
// SSS 2 Further Mathematics, chapters 10–17, in the section order of New
// Further Mathematics Project 2 (contents page only). SabiMaths originals.
import { frac, nonZero, num, signed } from "./helpers";
import { evalPoly, poly } from "./fm2-part1";
import { facts, mk, pick } from "./jss1";
import { SS2_PROBABILITY } from "./ss2-statistics";
import { SS3_DIFFERENTIATION } from "./ss3-part2";
import type { Maker, SyllabusChapter } from "./types";

const bracket = (x: number) => (x < 0 ? `(${signed(x)})` : String(x));
const lineText = (m: string, c: number) => `y = ${m}x${c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`}`;

// ---------------- Chapter 10: Application of differential calculus ----------------

const tangentNormal: Maker = (rng) => {
  const a = nonZero(rng, -2, 3);
  const b = rng.int(-5, 5);
  const c = rng.int(-6, 6);
  const x0 = rng.int(-3, 3);
  const y0 = evalPoly([a, b, c], x0);
  const m = 2 * a * x0 + b;
  if (m === 0 || rng.next() < 0.5) {
    const cc = y0 - m * x0;
    const ans = m === 0 ? `y = ${signed(y0)}` : lineText(m === 1 ? "" : m === -1 ? "−" : signed(m), cc);
    return mk(
      `Find the equation of the tangent to y = ${poly([a, b, c])} at the point where x = ${signed(x0)}.`,
      ans,
      [
        lineText(signed(m + 1), cc),
        lineText(m === 1 ? "" : m === -1 ? "−" : signed(m), cc + 2),
        lineText(signed(-m || 2), y0 + m * x0),
      ].filter((v) => v !== ans),
      [
        `dy/dx = ${poly([2 * a, b])}; at x = ${signed(x0)} the gradient is ${signed(m)} and y = ${signed(y0)}.`,
        `y − ${bracket(y0)} = ${signed(m)}(x − ${bracket(x0)}), so ${ans}.`,
      ],
      (k) => lineText(signed(m), cc + k + 3),
      "The tangent's gradient is dy/dx at that point; the normal's gradient is −1 ÷ (that gradient).",
    );
  }
  const nm = frac(-1, m);
  return mk(
    `Find the gradient of the normal to y = ${poly([a, b, c])} at x = ${signed(x0)}.`,
    nm,
    [signed(m), frac(1, m), signed(-m)].filter((v) => v !== nm),
    [
      `dy/dx = ${poly([2 * a, b])} = ${signed(m)} at x = ${signed(x0)} (tangent gradient).`,
      `Normal gradient = −1 ÷ ${bracket(m)} = ${nm}.`,
    ],
    (k) => frac(-1, m + k + 2),
    "Tangent and normal are perpendicular: m₁ × m₂ = −1.",
  );
};

const incDec: Maker = (rng) => {
  const a = rng.pick([1, -1]);
  const h = rng.int(-4, 4);
  // y = a x² − 2 a h x + c, dy/dx = 2a(x − h)
  const c = rng.int(-5, 5);
  const inc = a > 0 ? `x > ${signed(h)}` : `x < ${signed(h)}`;
  return mk(
    `For which values of x is y = ${poly([a, -2 * a * h, c])} increasing?`,
    inc,
    [a > 0 ? `x < ${signed(h)}` : `x > ${signed(h)}`, `x > ${signed(-h)}`, `x = ${signed(h)}`].filter((v) => v !== inc),
    [`dy/dx = ${poly([2 * a, -2 * a * h])}.`, `Increasing where dy/dx > 0: ${inc}.`],
    (k) => `x > ${signed(h + k + 1)}`,
    "dy/dx > 0 → increasing; dy/dx < 0 → decreasing; dy/dx = 0 → stationary.",
  );
};

const smallChange: Maker = (rng) => {
  const r = rng.int(2, 10);
  const dr = rng.pick([0.01, 0.02, 0.05, 0.1]);
  if (rng.next() < 0.5) {
    const dA = Math.round(2 * r * dr * 1000) / 1000;
    return mk(
      `The radius of a circle increases from ${r} cm to ${num(r + dr)} cm. Use calculus to find the approximate increase in area (in terms of π).`,
      `${num(dA)}π cm²`,
      [`${num(r * dr)}π cm²`, `${num(2 * dr)}π cm²`, `${num(r * r * dr)}π cm²`].filter((v) => v !== `${num(dA)}π cm²`),
      [`A = πr², so dA/dr = 2πr.`, `δA ≈ (dA/dr) δr = 2π × ${r} × ${dr} = ${num(dA)}π cm².`],
      (k) => `${num(dA + k + 1)}π cm²`,
      "Small changes: δy ≈ (dy/dx) × δx.",
    );
  }
  const x = rng.pick([4, 9, 16, 25, 36, 49]);
  const s = Math.sqrt(x);
  const approx = s + dr / (2 * s);
  return mk(
    `Use calculus to estimate √${num(x + dr)} to 4 decimal places.`,
    approx.toFixed(4),
    [(s + dr).toFixed(4), (s + dr / s).toFixed(4), (s + dr / 2).toFixed(4)].filter((v) => v !== approx.toFixed(4)),
    [
      `y = √x, dy/dx = 1/(2√x) = 1/${2 * s} at x = ${x}.`,
      `δy ≈ ${dr} ÷ ${2 * s} = ${num(dr / (2 * s), 6)}; √${num(x + dr)} ≈ ${s} + ${num(dr / (2 * s), 6)} = ${approx.toFixed(4)}.`,
    ],
    (k) => (approx + (k + 1) * 0.001).toFixed(4),
    "Small changes: δy ≈ (dy/dx) × δx.",
  );
};

const rateChange: Maker = (rng) => {
  const r = rng.int(2, 9);
  const k = rng.int(2, 6);
  const v = 2 * r * k;
  return mk(
    `The radius of a circular ripple grows at ${k} cm/s. How fast is its area growing when the radius is ${r} cm? (Answer in terms of π.)`,
    `${v}π cm²/s`,
    [`${r * k}π cm²/s`, `${r * r * k}π cm²/s`, `${2 * r}π cm²/s`].filter((x) => x !== `${v}π cm²/s`),
    [`dA/dt = dA/dr × dr/dt = 2πr × ${k}.`, `= 2π × ${r} × ${k} = ${v}π cm²/s.`],
    (j) => `${v + j + 1}π cm²/s`,
    "Connected rates: chain the derivatives so the units cancel.",
  );
};

const maxMinProblem: Maker = (rng) => {
  const P = rng.pick([20, 24, 28, 32, 36, 40, 44, 48]);
  const side = P / 4;
  return mk(
    `A rectangular plot has a perimeter of ${P} m. Find the greatest possible area.`,
    `${side * side} m²`,
    [`${(side - 1) * (side + 1)} m²`, `${P * P} m²`, `${(P / 2) * (P / 2)} m²`],
    [
      `Let the sides be x and ${P / 2} − x: A = x(${P / 2} − x) = ${P / 2}x − x².`,
      `dA/dx = ${P / 2} − 2x = 0, so x = ${side}. d²A/dx² = −2 < 0, so it is a maximum.`,
      `A = ${side} × ${side} = ${side * side} m².`,
    ],
    (k) => `${side * side + k + 1} m²`,
    "Write the quantity in ONE variable, differentiate, set to zero, then check with the second derivative.",
  );
};

const curveSketch: Maker = (rng) => {
  const p = rng.int(1, 3);
  // y = x³ − 3p²x: turning points at x = ±p
  const yMax = 2 * p ** 3;
  return mk(
    `Find the turning points of y = x³ − ${3 * p * p}x and say which is the maximum.`,
    `maximum (${signed(-p)}, ${yMax}), minimum (${p}, ${signed(-yMax)})`,
    [
      `maximum (${p}, ${signed(-yMax)}), minimum (${signed(-p)}, ${yMax})`,
      `maximum (${signed(-p)}, ${yMax}) only`,
      `maximum (0, 0), minimum (${p}, ${signed(-yMax)})`,
    ],
    [
      `dy/dx = 3x² − ${3 * p * p} = 0 gives x = ±${p}.`,
      `d²y/dx² = 6x: negative at x = ${signed(-p)} (maximum), positive at x = ${p} (minimum).`,
      `y(${signed(-p)}) = ${yMax}, y(${p}) = ${signed(-yMax)}.`,
    ],
    (k) => `maximum (${signed(-p)}, ${yMax + k + 1}), minimum (${p}, ${signed(-yMax)})`,
    "Curve sketching: intercepts, turning points and their nature, then the behaviour for large x.",
  );
};

const C10: SyllabusChapter = {
  n: 10,
  title: "Application of differential calculus",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Tangents and normals", makers: [tangentNormal] },
    { title: "Increasing and decreasing functions", makers: [incDec] },
    { title: "Approximations and small changes", makers: [smallChange] },
    { title: "Rate of change", makers: [rateChange] },
    { title: "Rectilinear motion", makers: pick(SS3_DIFFERENTIATION, 4) },
    { title: "Maximum and minimum points", makers: pick(SS3_DIFFERENTIATION, 3) },
    { title: "Maximum and minimum problems", makers: [maxMinProblem] },
    { title: "Curve sketching", makers: [curveSketch] },
  ],
};

// ---------------- Chapter 11: The circle ----------------

const circleEq: Maker = (rng) => {
  const a = rng.int(-5, 5);
  const b = rng.int(-5, 5);
  const r = rng.int(2, 7);
  const c = a * a + b * b - r * r;
  const eq = `x² + y²${a ? ` ${a > 0 ? "−" : "+"} ${2 * Math.abs(a)}x` : ""}${b ? ` ${b > 0 ? "−" : "+"} ${2 * Math.abs(b)}y` : ""}${c ? ` ${c > 0 ? "+" : "−"} ${Math.abs(c)}` : ""} = 0`;
  if (rng.next() < 0.5)
    return mk(
      `Find the centre and radius of the circle ${eq}.`,
      `centre (${signed(a)}, ${signed(b)}), radius ${r}`,
      [
        `centre (${signed(-a)}, ${signed(-b)}), radius ${r}`,
        `centre (${signed(a)}, ${signed(b)}), radius ${r * r}`,
        `centre (${signed(2 * a)}, ${signed(2 * b)}), radius ${r}`,
      ],
      [
        `Compare with x² + y² − 2ax − 2by + c = 0: centre (a, b) = (${signed(a)}, ${signed(b)}).`,
        `r² = a² + b² − c = ${a * a} + ${b * b} − ${bracket(c)} = ${r * r}, so r = ${r}.`,
      ],
      (k) => `centre (${signed(a)}, ${signed(b)}), radius ${r + k + 1}`,
      "Halve the x and y coefficients and change their signs to get the centre.",
    );
  return mk(
    `Find the equation of the circle with centre (${signed(a)}, ${signed(b)}) and radius ${r}.`,
    eq,
    [
      eq.replace(/([−+]) (\d+)x/, (_, s, n) => `${s === "−" ? "+" : "−"} ${n}x`),
      `x² + y² = ${r * r}`,
      eq.replace(/ [−+] \d+ = 0$/, ` ${c >= 0 ? "−" : "+"} ${Math.abs(c) + 1} = 0`).replace(/ = 0 = 0$/, " = 0"),
    ].filter((v) => v !== eq),
    [
      `(x − a)² + (y − b)² = r²: (x ${a > 0 ? "−" : "+"} ${Math.abs(a)})² + (y ${b > 0 ? "−" : "+"} ${Math.abs(b)})² = ${r * r}.`,
      `Expand: ${eq}.`,
    ],
    (k) => `x² + y² = ${r * r + k + 1}`,
    "Circle with centre (a, b), radius r: (x − a)² + (y − b)² = r².",
  );
};

const TRI = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [6, 8, 10],
] as const;

const tangentCircle: Maker = (rng) => {
  const [x, y, r] = rng.pick(TRI);
  const sx = rng.pick([1, -1]);
  const sy = rng.pick([1, -1]);
  const X = x * sx;
  const Y = y * sy;
  const tangent = `${signed(X)}x ${Y > 0 ? "+" : "−"} ${Math.abs(Y)}y = ${r * r}`
    .replace(/^1x/, "x")
    .replace(/^−1x/, "−x");
  if (rng.next() < 0.5)
    return mk(
      `Find the equation of the tangent to x² + y² = ${r * r} at (${signed(X)}, ${signed(Y)}).`,
      tangent,
      [
        `${signed(Y)}x ${X > 0 ? "+" : "−"} ${Math.abs(X)}y = ${r * r}`,
        `${signed(X)}x ${Y > 0 ? "−" : "+"} ${Math.abs(Y)}y = ${r * r}`,
        `${signed(X)}x ${Y > 0 ? "+" : "−"} ${Math.abs(Y)}y = ${r}`,
      ],
      [`For x² + y² = r², the tangent at (x₁, y₁) is x₁x + y₁y = r².`, `${tangent}.`],
      (k) => `${signed(X)}x ${Y > 0 ? "+" : "−"} ${Math.abs(Y)}y = ${r * r + k + 1}`,
      "The tangent is perpendicular to the radius at the point of contact.",
    );
  const m = frac(Y, X);
  return mk(
    `Find the gradient of the normal to x² + y² = ${r * r} at (${signed(X)}, ${signed(Y)}).`,
    m,
    [frac(-X, Y), frac(X, Y), frac(-Y, X)].filter((v) => v !== m),
    [`The normal passes through the centre (0, 0) and the point.`, `Gradient = ${signed(Y)} ÷ ${bracket(X)} = ${m}.`],
    (k) => frac(Y + k + 1, X),
    "Every normal to a circle passes through its centre.",
  );
};

const parametric: Maker = (rng) => {
  const r = rng.int(2, 9);
  const a = rng.int(-4, 4);
  const b = rng.int(-4, 4);
  const xs = a === 0 ? `${r} cos θ` : `${a} + ${r} cos θ`.replace("+ -", "− ");
  const ys = b === 0 ? `${r} sin θ` : `${b} + ${r} sin θ`.replace("+ -", "− ");
  return mk(
    `A circle has parametric equations x = ${xs}, y = ${ys}. Find its centre and radius.`,
    `centre (${signed(a)}, ${signed(b)}), radius ${r}`,
    [
      `centre (${signed(-a)}, ${signed(-b)}), radius ${r}`,
      `centre (${signed(a)}, ${signed(b)}), radius ${r * r}`,
      `centre (0, 0), radius ${r}`,
    ].filter((v) => v !== `centre (${signed(a)}, ${signed(b)}), radius ${r}`),
    [
      `cos²θ + sin²θ = 1 gives (x − ${bracket(a)})² + (y − ${bracket(b)})² = ${r * r}.`,
      `Centre (${signed(a)}, ${signed(b)}), radius ${r}.`,
    ],
    (k) => `centre (${signed(a)}, ${signed(b)}), radius ${r + k + 1}`,
    "x = a + r cos θ, y = b + r sin θ is the circle with centre (a, b) and radius r.",
  );
};

const C11: SyllabusChapter = {
  n: 11,
  title: "The circle",
  term: 2,
  world: "workshop",
  sections: [
    { title: "Equation of a circle", makers: [circleEq] },
    { title: "Tangent to a circle at a point", makers: [tangentCircle] },
    { title: "Normal to a circle", makers: [tangentCircle] },
    { title: "Parametric equations of a circle", makers: [parametric] },
  ],
};

// ---------------- Chapter 12: Probability ----------------

const conditional: Maker = (rng) => {
  const total = rng.pick([30, 40, 50, 60]);
  const a = rng.int(10, total - 10);
  const both = rng.int(3, Math.min(a, total - a) - 1);
  const ans = frac(both, a);
  return mk(
    `In a class of ${total}, ${a} students offer Further Maths, and ${both} of these also offer Physics. A student who offers Further Maths is picked. Find the probability that the student also offers Physics.`,
    ans,
    [frac(both, total), frac(a, total), frac(a - both, a)].filter((v) => v !== ans),
    [`P(Physics | Further Maths) = P(both) ÷ P(Further Maths).`, `= (${both}/${total}) ÷ (${a}/${total}) = ${ans}.`],
    (k) => frac(both + k + 1, a),
    "P(A | B) = P(A ∩ B) ÷ P(B): the given event becomes the new sample space.",
  );
};

const C12: SyllabusChapter = {
  n: 12,
  title: "Probability",
  term: 2,
  world: "market",
  sections: [
    { title: "Relative frequency", makers: pick(SS2_PROBABILITY, 0) },
    { title: "Sample space and events", makers: pick(SS2_PROBABILITY, 1) },
    { title: "Equiprobable sample space", makers: pick(SS2_PROBABILITY, 1, 0) },
    { title: "Combination of events", makers: pick(SS2_PROBABILITY, 2, 5) },
    { title: "Independent and dependent events", makers: pick(SS2_PROBABILITY, 3, 4) },
    { title: "Conditional probability", makers: [conditional] },
    { title: "Tree diagrams", makers: pick(SS2_PROBABILITY, 5, 4) },
  ],
};

// ---------------- Chapter 13: Vectors III ----------------

const vec3 = (v: readonly number[]) => {
  const parts = ["i", "j", "k"];
  let out = "";
  v.forEach((c, i) => {
    if (c === 0) return;
    const body = `${Math.abs(c) === 1 ? "" : Math.abs(c)}${parts[i]}`;
    out += out === "" ? (c < 0 ? `−${body}` : body) : c < 0 ? ` − ${body}` : ` + ${body}`;
  });
  return out || "0";
};
const cross = (a: readonly number[], b: readonly number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const crossMaker: Maker = (rng) => {
  const a = [rng.int(-3, 3), rng.int(-3, 3), nonZero(rng, -3, 3)];
  const b = [nonZero(rng, -3, 3), rng.int(-3, 3), rng.int(-3, 3)];
  let c = cross(a, b);
  if (c.every((x) => x === 0)) {
    b[1] += 1;
    c = cross(a, b);
  }
  const ans = vec3(c);
  return mk(
    `a = ${vec3(a)} and b = ${vec3(b)}. Find a × b.`,
    ans,
    [vec3(c.map((x) => -x)), vec3([c[0], -c[1], c[2]]), vec3([a[0] * b[0], a[1] * b[1], a[2] * b[2]])].filter(
      (v) => v !== ans,
    ),
    [
      `a × b = (a₂b₃ − a₃b₂)i − (a₁b₃ − a₃b₁)j + (a₁b₂ − a₂b₁)k (the 3 × 3 determinant).`,
      `i: ${bracket(a[1])} × ${bracket(b[2])} − ${bracket(a[2])} × ${bracket(b[1])} = ${signed(c[0])}; j: −[${bracket(a[0])} × ${bracket(b[2])} − ${bracket(a[2])} × ${bracket(b[0])}] = ${signed(c[1])}; k: ${bracket(a[0])} × ${bracket(b[1])} − ${bracket(a[1])} × ${bracket(b[0])} = ${signed(c[2])}.`,
      `So a × b = ${ans}.`,
    ],
    (k) => vec3([c[0] + k + 1, c[1], c[2]]),
    "a × b is perpendicular to both a and b, and b × a = −(a × b).",
  );
};

const crossProps: Maker = facts([
  { q: "i × j equals:", a: "k", w: ["−k", "0", "1"] },
  { q: "j × i equals:", a: "−k", w: ["k", "0", "1"] },
  { q: "i × i equals:", a: "0 (the zero vector)", w: ["1", "i", "k"] },
  { q: "b × a equals:", a: "−(a × b)", w: ["a × b", "a · b", "0"], why: "The vector product is not commutative." },
  {
    q: "If a × b = 0 for non-zero a and b, then a and b are:",
    a: "parallel",
    w: ["perpendicular", "unit vectors", "equal in length"],
  },
  { q: "|a × b| equals:", a: "|a||b| sin θ", w: ["|a||b| cos θ", "|a| + |b|", "a · b"] },
]);

const areaParallelogram: Maker = (rng) => {
  const T = rng.pick([
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
  ] as const);
  const a = [T[0], 0, 0];
  const b = [0, T[1], 0];
  const kind = rng.int(0, 1);
  const area = T[0] * T[1];
  const ans = kind === 0 ? String(area) : num(area / 2);
  return mk(
    `Find the area of the ${kind === 0 ? "parallelogram" : "triangle"} with sides given by a = ${vec3(a)} and b = ${vec3(b)}${kind === 1 ? " from a common vertex" : ""}.`,
    `${ans} square units`,
    [
      `${kind === 0 ? num(area / 2) : String(area)} square units`,
      `${T[0] + T[1]} square units`,
      `${T[2]} square units`,
    ],
    [
      `a × b = ${vec3(cross(a, b))}, so |a × b| = ${area}.`,
      kind === 0 ? `Parallelogram area = |a × b| = ${area}.` : `Triangle area = ½|a × b| = ${ans}.`,
    ],
    (k) => `${area + k + 1} square units`,
    "Area of parallelogram = |a × b|; area of triangle = ½|a × b|.",
  );
};

const C13: SyllabusChapter = {
  n: 13,
  title: "Vectors III",
  term: 3,
  world: "workshop",
  sections: [
    { title: "The vector product", makers: [crossMaker] },
    { title: "Properties of the vector product", makers: [crossProps] },
    { title: "Applications of the vector product", makers: [areaParallelogram] },
  ],
};

// ---------------- Chapter 14: Equations of motion (g = 10 m/s²) ----------------

const suvat: Maker = (rng) => {
  const u = rng.int(0, 10);
  const a = rng.int(1, 5);
  const t = rng.int(2, 8);
  const kind = rng.int(0, 2);
  const v = u + a * t;
  const s = u * t + (a * t * t) / 2;
  if (kind === 0)
    return mk(
      `A body starts with velocity ${u} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`,
      `${v} m/s`,
      [`${a * t} m/s`, `${u + a} m/s`, `${num(s)} m/s`].filter((x) => x !== `${v} m/s`),
      [`v = u + at.`, `v = ${u} + ${a} × ${t} = ${v} m/s.`],
      (k) => `${v + k + 1} m/s`,
      "v = u + at, s = ut + ½at², v² = u² + 2as, s = ½(u + v)t.",
    );
  if (kind === 1)
    return mk(
      `A body starts with velocity ${u} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Find the distance covered.`,
      `${num(s)} m`,
      [`${num(u * t + a * t * t)} m`, `${v * t} m`, `${num((a * t * t) / 2)} m`].filter((x) => x !== `${num(s)} m`),
      [`s = ut + ½at².`, `s = ${u} × ${t} + ½ × ${a} × ${t}² = ${num(s)} m.`],
      (k) => `${num(s + k + 1)} m`,
      "v = u + at, s = ut + ½at², v² = u² + 2as, s = ½(u + v)t.",
    );
  return mk(
    `A car slows uniformly from ${v} m/s to ${u} m/s in ${t} s. Find its retardation.`,
    `${a} m/s²`,
    [`${num(v / t, 2)} m/s²`, `${v - u} m/s²`, `${num((u + v) / t, 2)} m/s²`].filter((x) => x !== `${a} m/s²`),
    [`a = (v − u) ÷ t = (${u} − ${v}) ÷ ${t} = −${a} m/s².`, `The retardation is ${a} m/s².`],
    (k) => `${a + k + 1} m/s²`,
    "Retardation is a negative acceleration; give its size.",
  );
};

const gravity: Maker = (rng) => {
  const u = rng.pick([10, 20, 30, 40, 50]);
  const kind = rng.int(0, 2);
  const H = (u * u) / 20;
  if (kind === 0)
    return mk(
      `A ball is thrown vertically upwards at ${u} m/s. Find the greatest height reached. (g = 10 m/s²)`,
      `${H} m`,
      [`${(u * u) / 10} m`, `${u / 10} m`, `${u * 2} m`].filter((x) => x !== `${H} m`),
      [`At the top v = 0: v² = u² − 2gh.`, `0 = ${u}² − 20h, so h = ${u * u} ÷ 20 = ${H} m.`],
      (k) => `${H + 5 * (k + 1)} m`,
      "Going up, g acts against the motion: use −10 m/s².",
    );
  if (kind === 1)
    return mk(
      `A ball is thrown vertically upwards at ${u} m/s. How long does it take to return to the thrower's hand? (g = 10 m/s²)`,
      `${u / 5} s`,
      [`${u / 10} s`, `${u / 20} s`, `${u} s`].filter((x) => x !== `${u / 5} s`),
      [`Time to the top: t = u ÷ g = ${u / 10} s.`, `Up and down take equal times: ${u / 5} s.`],
      (k) => `${u / 5 + k + 1} s`,
      "Time up = time down when the ball lands at the level it was thrown from.",
    );
  const t = rng.int(2, 5);
  return mk(
    `A stone is dropped from rest from a tall tower. How far does it fall in ${t} s? (g = 10 m/s²)`,
    `${5 * t * t} m`,
    [`${10 * t} m`, `${10 * t * t} m`, `${5 * t} m`],
    [`s = ut + ½gt² with u = 0.`, `s = ½ × 10 × ${t}² = ${5 * t * t} m.`],
    (k) => `${5 * t * t + k + 1} m`,
    "'Dropped' means u = 0.",
  );
};

const motionGraph: Maker = (rng) => {
  const v = rng.int(4, 20);
  const t1 = rng.int(2, 6);
  const t2 = rng.int(4, 10);
  const t3 = rng.int(2, 6);
  const d = (v * t1) / 2 + v * t2 + (v * t3) / 2;
  return mk(
    `A velocity–time graph shows a car accelerating from rest to ${v} m/s in ${t1} s, moving steadily for ${t2} s, then stopping uniformly in ${t3} s. Find the total distance.`,
    `${num(d)} m`,
    [`${v * (t1 + t2 + t3)} m`, `${v * t2} m`, `${num(d / 2)} m`].filter((x) => x !== `${num(d)} m`),
    [
      `Distance = area under the velocity–time graph (a trapezium).`,
      `½ × ${v} × ${t1} + ${v} × ${t2} + ½ × ${v} × ${t3} = ${num(d)} m.`,
    ],
    (k) => `${num(d + k + 1)} m`,
    "On a v–t graph: gradient = acceleration, area = distance.",
  );
};

const C14: SyllabusChapter = {
  n: 14,
  title: "Equations of motion",
  term: 3,
  world: "motor-park",
  sections: [
    {
      title: "Derivation of the equations of motion",
      makers: [
        suvat,
        facts([
          {
            q: "Which equation has no time t in it?",
            a: "v² = u² + 2as",
            w: ["v = u + at", "s = ut + ½at²", "s = ½(u + v)t"],
          },
          {
            q: "Which equation has no acceleration a in it?",
            a: "s = ½(u + v)t",
            w: ["v = u + at", "v² = u² + 2as", "s = ut + ½at²"],
          },
          {
            q: "The equations of motion hold only when the acceleration is:",
            a: "uniform (constant)",
            w: ["zero", "increasing", "negative"],
          },
        ]),
      ],
    },
    { title: "Motion under gravity", makers: [gravity] },
    { title: "Graphs of motion", makers: [motionGraph] },
  ],
};

// ---------------- Chapter 15: Newton's laws ----------------

const fma: Maker = (rng) => {
  const m = rng.int(2, 20);
  const a = rng.int(1, 6);
  const F = m * a;
  if (rng.next() < 0.5)
    return mk(
      `A resultant force of ${F} N acts on a body of mass ${m} kg. Find its acceleration.`,
      `${a} m/s²`,
      [`${F * m} m/s²`, `${num(m / F, 2)} m/s²`, `${F - m} m/s²`].filter((x) => x !== `${a} m/s²`),
      [`Newton's second law: F = ma.`, `a = F ÷ m = ${F} ÷ ${m} = ${a} m/s².`],
      (k) => `${a + k + 1} m/s²`,
      "F = ma uses the RESULTANT force, mass in kg and acceleration in m/s².",
    );
  const R = rng.int(2, 10);
  const P = F + R;
  return mk(
    `A ${m} kg box is pulled along a floor by a horizontal force of ${P} N against a resistance of ${R} N. Find its acceleration.`,
    `${a} m/s²`,
    [`${num(P / m, 2)} m/s²`, `${num((P + R) / m, 2)} m/s²`, `${P - R} m/s²`].filter((x) => x !== `${a} m/s²`),
    [`Resultant force = ${P} − ${R} = ${F} N.`, `a = ${F} ÷ ${m} = ${a} m/s².`],
    (k) => `${a + k + 1} m/s²`,
    "F = ma uses the RESULTANT force, mass in kg and acceleration in m/s².",
  );
};

const inclined: Maker = (rng) => {
  const m = rng.int(2, 10);
  const ang = rng.pick([30, 30, 60] as const);
  const s = ang === 30 ? 0.5 : Math.sqrt(3) / 2;
  const a = 10 * s;
  return mk(
    `A ${m} kg block slides down a smooth plane inclined at ${ang}° to the horizontal. Find its acceleration. (g = 10 m/s²)`,
    ang === 30 ? "5 m/s²" : "5√3 m/s²",
    ang === 30 ? ["5√3 m/s²", "10 m/s²", `${num(a * m)} m/s²`] : ["5 m/s²", "10 m/s²", `${5 * m}√3 m/s²`],
    [
      `Along the smooth plane the only force is mg sin ${ang}°.`,
      `a = g sin ${ang}° = 10 × ${ang === 30 ? "½ = 5" : "√3/2 = 5√3"} m/s² (the mass cancels).`,
    ],
    (k) => `${k + 6} m/s²`,
    "On a smooth incline a = g sin θ; the normal reaction is mg cos θ.",
  );
};

const connected: Maker = (rng) => {
  const m1 = rng.int(2, 8);
  let m2 = rng.int(2, 8);
  if (m2 === m1) m2 += 1;
  const big = Math.max(m1, m2);
  const small = Math.min(m1, m2);
  const a = (10 * (big - small)) / (big + small);
  const T = (2 * 10 * big * small) / (big + small);
  return mk(
    `Masses of ${big} kg and ${small} kg hang at the ends of a light string over a smooth pulley. Find the acceleration of the system. (g = 10 m/s²)`,
    `${num(a, 2)} m/s²`,
    [
      `${num((10 * (big + small)) / (big - small), 2)} m/s²`,
      `${num(10 * (big - small), 2)} m/s²`,
      `${num(T, 2)} m/s²`,
    ].filter((x) => x !== `${num(a, 2)} m/s²`),
    [
      `Net pulling force = (${big} − ${small}) × 10 = ${10 * (big - small)} N; total mass = ${big + small} kg.`,
      `a = ${10 * (big - small)} ÷ ${big + small} = ${num(a, 2)} m/s².`,
    ],
    (k) => `${num(a + k + 1, 2)} m/s²`,
    "Treat connected particles as one system for acceleration, then one particle at a time for the tension.",
  );
};

const workEnergy: Maker = (rng) => {
  const kind = rng.int(0, 2);
  const m = rng.int(2, 20);
  if (kind === 0) {
    const v = rng.int(2, 10);
    const ke = (m * v * v) / 2;
    return mk(
      `Find the kinetic energy of a ${m} kg body moving at ${v} m/s.`,
      `${num(ke)} J`,
      [`${m * v} J`, `${m * v * v} J`, `${num((m * v) / 2)} J`].filter((x) => x !== `${num(ke)} J`),
      [`K.E. = ½mv².`, `½ × ${m} × ${v}² = ${num(ke)} J.`],
      (k) => `${num(ke + k + 1)} J`,
      "K.E. = ½mv²; P.E. = mgh; work = force × distance; power = work ÷ time.",
    );
  }
  if (kind === 1) {
    const h = rng.int(2, 15);
    return mk(
      `How much work is done in lifting a ${m} kg load through ${h} m? (g = 10 m/s²)`,
      `${m * 10 * h} J`,
      [`${m * h} J`, `${(m * 10) / h} J`.replace(/\.\d+/, ""), `${m * 10 + h} J`].filter(
        (x) => x !== `${m * 10 * h} J`,
      ),
      [
        `Work = force × distance, and the force needed is the weight mg = ${m * 10} N.`,
        `${m * 10} × ${h} = ${m * 10 * h} J.`,
      ],
      (k) => `${m * 10 * h + 10 * (k + 1)} J`,
      "K.E. = ½mv²; P.E. = mgh; work = force × distance; power = work ÷ time.",
    );
  }
  const h = rng.int(2, 10);
  const t = rng.pick([2, 4, 5, 10]);
  const P = (m * 10 * h) / t;
  return mk(
    `A pump lifts ${m} kg of water through ${h} m in ${t} s. Find its power. (g = 10 m/s²)`,
    `${num(P)} W`,
    [`${m * 10 * h * t} W`, `${num((m * h) / t)} W`, `${m * 10 * h} W`].filter((x) => x !== `${num(P)} W`),
    [`Work = mgh = ${m} × 10 × ${h} = ${m * 10 * h} J.`, `Power = work ÷ time = ${m * 10 * h} ÷ ${t} = ${num(P)} W.`],
    (k) => `${num(P + k + 1)} W`,
    "K.E. = ½mv²; P.E. = mgh; work = force × distance; power = work ÷ time.",
  );
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Newton's laws and their consequences",
  term: 3,
  world: "motor-park",
  sections: [
    {
      title: "Basic concepts",
      makers: [
        facts([
          { q: "The SI unit of force is the:", a: "newton (N)", w: ["joule (J)", "watt (W)", "kilogram (kg)"] },
          {
            q: "Momentum is:",
            a: "mass × velocity",
            w: ["mass × acceleration", "force × time²", "½ × mass × velocity²"],
          },
          { q: "The weight of a 6 kg mass is (g = 10 m/s²):", a: "60 N", w: ["6 N", "0.6 N", "16 N"] },
          {
            q: "Inertia is a body's:",
            a: "resistance to a change in its motion",
            w: ["speed", "weight on the moon", "energy store"],
          },
        ]),
      ],
    },
    {
      title: "Newton's laws of motion",
      makers: [
        fma,
        facts([
          {
            q: "'Every action has an equal and opposite reaction' is Newton's:",
            a: "third law",
            w: ["first law", "second law", "law of gravitation"],
          },
          {
            q: "A body stays at rest or moves with uniform velocity unless a force acts: this is Newton's:",
            a: "first law",
            w: ["second law", "third law", "law of energy"],
          },
        ]),
      ],
    },
    { title: "Motion on an inclined plane", makers: [inclined] },
    { title: "Connected particles", makers: [connected] },
    { title: "Work, power and energy", makers: [workEnergy] },
  ],
};

// ---------------- Chapter 16: Projectiles (g = 10 m/s²) ----------------

const PROJ = [
  { ang: 30, s: "1/2", c: "√3/2", sv: 0.5, cv: Math.sqrt(3) / 2, s2: "√3/2" },
  { ang: 45, s: "1/√2", c: "1/√2", sv: Math.SQRT1_2, cv: Math.SQRT1_2, s2: "1" },
  { ang: 60, s: "√3/2", c: "1/2", sv: Math.sqrt(3) / 2, cv: 0.5, s2: "√3/2" },
] as const;

const projectile =
  (part: "H" | "T" | "R"): Maker =>
  (rng) => {
    const p = rng.pick(PROJ);
    const u = rng.pick([20, 40]);
    const H = (u * u * p.sv * p.sv) / 20;
    const T = (2 * u * p.sv) / 10;
    const R = (u * u * 2 * p.sv * p.cv) / 10;
    const show = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(1));
    const vals = {
      H: [H, "m", `H = u² sin²θ ÷ 2g = ${u}² × (${p.s})² ÷ 20`],
      T: [T, "s", `T = 2u sin θ ÷ g = 2 × ${u} × ${p.s} ÷ 10`],
      R: [R, "m", `R = u² sin 2θ ÷ g = ${u}² × ${p.s2} ÷ 10`],
    } as const;
    const [v, unit, work] = vals[part];
    const name = { H: "greatest height reached", T: "time of flight", R: "horizontal range" }[part];
    const others = (["H", "T", "R"] as const).filter((x) => x !== part).map((x) => `${show(vals[x][0])} ${unit}`);
    return mk(
      `A ball is projected from level ground at ${u} m/s at ${p.ang}° to the horizontal. Find the ${name}. (g = 10 m/s²)`,
      `${show(v)} ${unit}`,
      [...others, `${show(v * 2)} ${unit}`].filter((x) => x !== `${show(v)} ${unit}`),
      [
        `Initial components: ${u} cos ${p.ang}° horizontally, ${u} sin ${p.ang}° vertically.`,
        `${work} = ${show(v)} ${unit}.`,
      ],
      (k) => `${show(v + k + 1)} ${unit}`,
      "Horizontal velocity stays constant; only the vertical motion feels gravity.",
    );
  };

const twoD: Maker = (rng) => {
  const u = rng.int(5, 20);
  const h = rng.pick([5, 20, 45, 80]);
  const t = Math.sqrt(h / 5);
  return mk(
    `A stone is thrown horizontally at ${u} m/s from the top of a ${h} m cliff. How far from the foot of the cliff does it land? (g = 10 m/s²)`,
    `${u * t} m`,
    [`${u * h} m`, `${h} m`, `${u * t * 2} m`].filter((x) => x !== `${u * t} m`),
    [`Vertically: ${h} = ½ × 10 × t², so t = ${t} s.`, `Horizontally: distance = ${u} × ${t} = ${u * t} m.`],
    (k) => `${u * t + k + 1} m`,
    "Treat the horizontal and vertical motions separately; time links them.",
  );
};

const C16: SyllabusChapter = {
  n: 16,
  title: "Projectiles",
  term: 3,
  world: "football",
  sections: [
    { title: "Motion in two dimensions", makers: [twoD] },
    { title: "Greatest height", makers: [projectile("H")] },
    { title: "Time of flight", makers: [projectile("T")] },
    { title: "Range", makers: [projectile("R")] },
    {
      title: "Equation of the trajectory",
      makers: [
        facts([
          {
            q: "The path of a projectile (ignoring air resistance) is a:",
            a: "parabola",
            w: ["circle", "straight line", "hyperbola"],
          },
          {
            q: "The trajectory equation is y = x tan θ − gx² ÷ (2u² cos²θ). At what angle is the range greatest for a given speed?",
            a: "45°",
            w: ["30°", "60°", "90°"],
            why: "R = u² sin 2θ ÷ g is largest when sin 2θ = 1, i.e. θ = 45°.",
          },
          {
            q: "Projections at 30° and 60° with the same speed have:",
            a: "the same range",
            w: ["the same greatest height", "the same time of flight", "nothing in common"],
            why: "sin 60° = sin 120°, so sin 2θ is equal for complementary angles.",
          },
        ]),
      ],
    },
    {
      title: "Projectiles on an inclined plane",
      makers: [
        facts([
          {
            q: "For a projectile on an inclined plane, it is easiest to resolve velocity and g:",
            a: "along and perpendicular to the plane",
            w: ["horizontally and vertically only", "along the plane only", "towards the origin"],
          },
          {
            q: "On a plane inclined at α, the component of g perpendicular to the plane is:",
            a: "g cos α",
            w: ["g sin α", "g", "g tan α"],
          },
          {
            q: "On a plane inclined at α, the component of g along the plane is:",
            a: "g sin α",
            w: ["g cos α", "g", "0"],
          },
        ]),
      ],
    },
  ],
};

// ---------------- Chapter 17: Operations research II ----------------

const eoq: Maker = (rng) => {
  const Q = rng.pick([100, 200, 300, 400, 500, 600]);
  const H = rng.pick([2, 4, 5, 8, 10]);
  const S = rng.pick([20, 25, 40, 50, 100]);
  // choose D so that Q = √(2DS/H)
  const D = (Q * Q * H) / (2 * S);
  return mk(
    `A shop sells ${D.toLocaleString("en-GB")} units a year. Each order costs ₦${S} and holding one unit for a year costs ₦${H}. Find the economic order quantity.`,
    `${Q} units`,
    [
      `${Math.round(Math.sqrt((D * S) / H))} units`,
      `${Math.round(Math.sqrt((2 * D * H) / S))} units`,
      `${Q * 2} units`,
    ].filter((x) => x !== `${Q} units`),
    [`EOQ = √(2DS ÷ H) with D = ${D}, S = ${S}, H = ${H}.`, `= √(${2 * D * S} ÷ ${H}) = √${Q * Q} = ${Q} units.`],
    (k) => `${Q + 10 * (k + 1)} units`,
    "At the EOQ, the yearly ordering cost equals the yearly holding cost.",
  );
};

const costTrade: Maker = (rng) => {
  const D = rng.pick([1200, 2400, 3600, 4800]);
  const S = rng.pick([20, 30, 50]);
  const H = rng.pick([2, 3, 4]);
  const Q = rng.pick([100, 200, 300, 400]);
  const total = (D / Q) * S + (Q / 2) * H;
  return mk(
    `Yearly demand is ${D} units, each order costs ₦${S} and holding costs ₦${H} per unit per year. Find the total yearly inventory cost if ${Q} units are ordered each time.`,
    `₦${num(total)}`,
    [`₦${num((D / Q) * S)}`, `₦${num(Q * H)}`, `₦${num((D / Q) * S + Q * H)}`].filter((x) => x !== `₦${num(total)}`),
    [
      `Ordering cost = (D/Q) × S = ${D / Q} × ${S} = ₦${num((D / Q) * S)}.`,
      `Holding cost = (Q/2) × H = ${Q / 2} × ${H} = ₦${num((Q / 2) * H)}. Total ₦${num(total)}.`,
    ],
    (k) => `₦${num(total + 10 * (k + 1))}`,
    "Ordering often raises ordering cost; ordering a lot raises holding cost. The EOQ balances the two.",
  );
};

const gradualReplace: Maker = (rng) => {
  const C = rng.pick([6000, 8000, 9000, 12000]);
  const m0 = rng.pick([500, 1000]);
  const step = rng.pick([1000, 1500, 2000]);
  // average cost per year if replaced after n years: (C + Σ maintenance) / n
  const avg = (n: number) => (C + Array.from({ length: n }, (_, i) => m0 + i * step).reduce((a, b) => a + b, 0)) / n;
  let best = 1;
  for (let n = 2; n <= 8; n++) if (avg(n) < avg(best)) best = n;
  return mk(
    `A machine costs ₦${C.toLocaleString("en-GB")}. Its running cost is ₦${m0} in year 1 and rises by ₦${step} each year. Its resale value is nil. After how many years should it be replaced?`,
    `${best} years`,
    [`${best + 1} years`, `${Math.max(1, best - 1)} years`, `${best + 2} years`].filter((x) => x !== `${best} years`),
    [
      `Average yearly cost after n years = (cost + total running cost) ÷ n.`,
      `n = ${best - 1 || 1}: ₦${num(avg(best - 1 || 1), 0)}; n = ${best}: ₦${num(avg(best), 0)}; n = ${best + 1}: ₦${num(avg(best + 1), 0)}.`,
      `Replace when the average is least: after ${best} years.`,
    ],
    (k) => `${best + 3 + k} years`,
    "Replace when the average yearly cost stops falling and starts to rise.",
  );
};

const C17: SyllabusChapter = {
  n: 17,
  title: "Operations research II",
  term: 3,
  world: "market",
  sections: [
    {
      title: "Inventory",
      makers: [
        facts([
          {
            q: "Inventory is:",
            a: "stock of goods kept for future use or sale",
            w: ["a list of workers", "a type of graph", "money in the bank"],
          },
          {
            q: "One reason for keeping inventory is to:",
            a: "meet demand without delay",
            w: ["increase the number of orders", "avoid paying any costs", "stop production"],
          },
        ]),
      ],
    },
    {
      title: "Terms used in inventory",
      makers: [
        facts([
          {
            q: "The cost of storing goods until they are used is the:",
            a: "holding (carrying) cost",
            w: ["ordering cost", "shortage cost", "purchase cost"],
          },
          {
            q: "The time between placing an order and receiving it is the:",
            a: "lead time",
            w: ["reorder level", "safety stock", "cycle"],
          },
          {
            q: "Extra stock kept to guard against running out is the:",
            a: "safety (buffer) stock",
            w: ["lead time", "EOQ", "holding cost"],
          },
          {
            q: "The stock level at which a new order is placed is the:",
            a: "reorder level",
            w: ["lead time", "maximum stock", "EOQ"],
          },
        ]),
      ],
    },
    { title: "Economic order quantity", makers: [eoq] },
    { title: "Cost trade-off", makers: [costTrade] },
    {
      title: "The replacement model",
      makers: [
        facts([
          {
            q: "Replacement models decide:",
            a: "when to replace equipment at least cost",
            w: ["how many workers to hire", "where to build a factory", "how to price goods"],
          },
          {
            q: "Items like machines and vehicles usually fail by:",
            a: "gradual deterioration",
            w: ["sudden failure only", "never failing", "becoming cheaper to run"],
          },
        ]),
      ],
    },
    { title: "Replacement of items that deteriorate gradually", makers: [gradualReplace] },
    {
      title: "Replacement of items that fail suddenly",
      makers: [
        facts([
          {
            q: "Bulbs and fuses are examples of items that:",
            a: "fail suddenly",
            w: ["deteriorate gradually", "never fail", "gain value with age"],
          },
          {
            q: "Replacing ALL items of a kind at fixed intervals, plus any that fail in between, is called:",
            a: "group replacement",
            w: ["individual replacement", "gradual replacement", "no replacement"],
          },
          {
            q: "Group replacement is usually cheaper because:",
            a: "replacing many items at once costs less per item",
            w: ["items never fail", "it needs no planning", "labour is free"],
          },
        ]),
      ],
    },
  ],
};

export const FM2_PART2: SyllabusChapter[] = [C10, C11, C12, C13, C14, C15, C16, C17];
