// src/lib/class-practice/syllabus/fm3-part2.ts
// SSS 3 Further Mathematics, Term 2 (chapters 7–11), in the chapter and section
// order of New Further Mathematics Project 3 (contents page only).
// Every question is a SabiMaths original; the book sets the order only.
import type { Rng } from "@/lib/curriculum/types";
import type { BoardWorking } from "@/lib/past-questions/types";
import { fixed, frac, lead, lin, nonZero, num, options, signed, sup, term } from "./helpers";
import { mk } from "./jss1";
import type { MadeQuestion, Maker, SyllabusChapter } from "./types";

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const nCr = (n: number, r: number) => Math.round(fact(n) / (fact(r) * fact(n - r)));

function mkBoard(
  prompt: string,
  answer: string,
  wrong: string[],
  steps: string[],
  extra: (k: number) => string,
  board: BoardWorking,
  tip?: string,
): MadeQuestion {
  return { prompt, options: options(answer, wrong, extra), steps, board, ...(tip ? { tip } : {}) };
}

const tableBoard = (
  headers: readonly string[],
  rows: readonly { c: readonly string[]; line?: boolean; answer?: boolean }[],
  note?: string,
): BoardWorking => ({
  kind: "table",
  headers,
  rows,
  ...(note ? { note } : {}),
});

// ---------------- Chapter 7: Application of integration ----------------

const areaUnderCurve: Maker = (rng) => {
  const k = rng.pick([1, 2, 3]);
  const c = rng.int(0, 4);
  const a = rng.pick([0, 1]);
  const b = a + rng.pick([2, 3]);
  // y = 3k x² + c => F(x) = k x³ + c x
  const val = (x: number) => k * x ** 3 + c * x;
  const area = val(b) - val(a);
  const expr = `${lead(3 * k, "x²")}${term(c)}`;
  const antideriv = `${lead(k, "x³")}${term(c, "x")}`;
  return mk(
    `Find the area bounded by the curve y = ${expr}, the x-axis, and the lines x = ${a} and x = ${b}.`,
    `${area} sq. units`,
    [
      `${3 * k * b * b + c - (3 * k * a * a + c)} sq. units`,
      `${3 * area} sq. units`,
      `${Math.max(1, area - c * (b - a) || area + 2)} sq. units`,
    ],
    [
      `Area = ∫ from ${a} to ${b} of (${expr}) dx = [${antideriv}] from ${a} to ${b}.`,
      `= (${val(b)}) − (${val(a)}) = ${area} sq. units.`,
    ],
    (n) => `${area + n + 1} sq. units`,
    "Check whether the curve crosses the x-axis inside the interval; here y ≥ 0 throughout.",
  );
};

const defIntegralProps: Maker = (rng) => {
  const mode = rng.int(0, 2);
  if (mode === 0) {
    const a = rng.int(0, 2);
    const b = a + rng.int(2, 4);
    const c = b + rng.int(2, 4);
    const i1 = rng.int(3, 12);
    const i2 = rng.int(4, 15);
    const total = i1 + i2;
    return mk(
      `Given ∫ from ${a} to ${b} of f(x) dx = ${i1} and ∫ from ${b} to ${c} of f(x) dx = ${i2}, find ∫ from ${a} to ${c} of f(x) dx.`,
      signed(total),
      [signed(i2 - i1), signed(i1 * i2), signed(-total)],
      [
        `By the additive interval property: ∫ₐᶜ f(x) dx = ∫ₐᵇ f(x) dx + ∫ᵇᶜ f(x) dx.`,
        `= ${i1} + ${i2} = ${total}.`,
      ],
      (k) => signed(total + k + 1),
      "Splitting or joining definite integrals works whenever the upper limit of one matches the lower limit of the next.",
    );
  }
  if (mode === 1) {
    const p = rng.int(2, 5);
    const q = rng.int(2, 4);
    const I = rng.int(3, 9);
    const J = rng.int(2, 8);
    const val = p * I - q * J;
    return mk(
      `If ∫₁⁴ f(x) dx = ${I} and ∫₁⁴ g(x) dx = ${J}, evaluate ∫₁⁴ [${p}f(x) − ${q}g(x)] dx.`,
      signed(val),
      [signed(p * I + q * J), signed(I - J), signed(q * I - p * J)],
      [
        `Use linearity: ${p}∫₁⁴ f(x) dx − ${q}∫₁⁴ g(x) dx.`,
        `= ${p}(${I}) − ${q}(${J}) = ${p * I} − ${q * J} = ${signed(val)}.`,
      ],
      (k) => signed(val + k + 1),
      "Constants pull straight outside a definite integral, and sums/differences split term by term.",
    );
  }
  const a = rng.int(2, 6);
  const k = rng.int(2, 5);
  return mk(
    `Evaluate ∫ from −${a} to ${a} of ${k}x³ dx.`,
    "0",
    [signed((k * a ** 4) / 2), signed(k * a ** 4), signed(2 * k * a ** 3)],
    [
      `f(x) = ${k}x³ is an odd function because f(−x) = −f(x).`,
      `The signed areas on [−${a}, 0] and [0, ${a}] cancel exactly, so the integral is 0.`,
    ],
    (n) => signed(n * a),
    "Quick trick: over symmetric limits [−a, a], every odd power of x integrates to 0.",
  );
};

const kinematicsIntegral: Maker = (rng) => {
  if (rng.int(0, 1) === 0) {
    const a = rng.pick([1, 2]);
    const b = rng.int(1, 4);
    const c = rng.int(1, 5);
    const t2 = rng.pick([2, 3]);
    // v(t) = 3a t² + 2b t + c => s(t) = a t³ + b t² + c t
    const dist = a * t2 ** 3 + b * t2 ** 2 + c * t2;
    const vExpr = `${lead(3 * a, "t²")}${term(2 * b, "t")}${term(c)}`;
    return mk(
      `A particle moves in a straight line with velocity v = (${vExpr}) m/s. Find the distance covered from t = 0 to t = ${t2} s.`,
      `${dist} m`,
      [
        `${3 * a * t2 * t2 + 2 * b * t2 + c} m`,
        `${6 * a * t2 + 2 * b} m`,
        `${dist + c} m`,
      ],
      [
        `Displacement s = ∫₀${sup(t2)} (${vExpr}) dt = [${lead(a, "t³")}${term(b, "t²")}${term(c, "t")}] from 0 to ${t2}.`,
        `= ${a}(${t2 ** 3}) + ${b}(${t2 ** 2}) + ${c}(${t2}) = ${dist} m.`,
      ],
      (k) => `${dist + k + 2} m`,
      "Acceleration → velocity → displacement: integrate one step each time.",
    );
  }
  const k = rng.int(2, 5);
  const u = rng.int(2, 10);
  const t = rng.int(2, 4);
  // a(t) = 2k t => v(t) = k t² + u
  const v = k * t * t + u;
  return mk(
    `A particle starts with velocity ${u} m/s at t = 0 and has acceleration a = ${2 * k}t m/s². Find its velocity at t = ${t} s.`,
    `${v} m/s`,
    [`${k * t * t} m/s`, `${2 * k * t + u} m/s`, `${2 * k * t * t + u} m/s`],
    [
      `v = ∫ ${2 * k}t dt = ${k}t² + c.`,
      `At t = 0, v = ${u}, so c = ${u}.`,
      `At t = ${t}: v = ${k}(${t}²) + ${u} = ${v} m/s.`,
    ],
    (n) => `${v + n + 1} m/s`,
    "Do not drop the constant of integration — it equals the initial velocity at t = 0.",
  );
};

const volumeRevolution: Maker = (rng) => {
  if (rng.int(0, 1) === 0) {
    // Rotate y = k x from 0 to h about x-axis: V = π ∫₀^h k² x² dx = π k² h³ / 3
    const k = rng.pick([1, 2, 3]);
    const h = rng.pick([3, 6]);
    const volNum = (k * k * h ** 3) / 3;
    const ans = `${volNum}π`;
    return mk(
      `The region bounded by y = ${lead(k, "x")}, the x-axis, and x = ${h} is rotated 360° about the x-axis. Find the volume generated.`,
      ans,
      [`${(k * h * h) / 2}π`, `${volNum}`, `${k * k * h ** 3}π`],
      [
        `V = π ∫₀${sup(h)} y² dx = π ∫₀${sup(h)} ${k * k}x² dx.`,
        `= π [${frac(k * k, 3) === "1" ? "" : `${frac(k * k, 3)}`}x³] from 0 to ${h} = ${ans}.`,
      ],
      (n) => `${volNum + n * 3}π`,
      "Volume about the x-axis is π ∫ y² dx — remember both π and squaring y.",
    );
  }
  // Rotate y = √(2a x) from x = 0 to b: y² = 2a x => V = π [a x²]₀^b = π a b²
  const a = rng.int(1, 4);
  const b = rng.int(2, 5);
  const volNum = a * b * b;
  const ans = `${volNum}π`;
  return mk(
    `The curve y = √(${2 * a}x) from x = 0 to x = ${b} is rotated completely about the x-axis. Find the volume of the solid formed.`,
    ans,
    [`${2 * a * b * b}π`, `${volNum}`, `${2 * a * b}π`],
    [
      `Square y first: y² = ${2 * a}x.`,
      `V = π ∫₀${sup(b)} ${2 * a}x dx = π [${lead(a, "x²")}] from 0 to ${b} = ${ans}.`,
    ],
    (n) => `${volNum + n + 1}π`,
    "Squaring y = √(f(x)) removes the square root cleanly before integrating.",
  );
};

const approxIntegration: Maker = (rng) => {
  const k = rng.int(1, 4);
  const useSimpson = rng.int(0, 1) === 0;
  // Function y = x² + k on [0, 4] with 4 strips (h = 1)
  const xs = [0, 1, 2, 3, 4];
  const ys = xs.map((x) => x * x + k);
  if (!useSimpson) {
    // Trapezoidal: (1/2)[y0 + y4 + 2(y1 + y2 + y3)]
    const inner = ys[1]! + ys[2]! + ys[3]!;
    const sum = ys[0]! + ys[4]! + 2 * inner;
    const ans = num(sum / 2);
    const board = tableBoard(
      ["x", "y = x² + " + k, "Weight", "Weight × y"],
      [
        { c: ["0", String(ys[0]), "1", String(ys[0])] },
        { c: ["1", String(ys[1]), "2", String(2 * ys[1]!)] },
        { c: ["2", String(ys[2]), "2", String(2 * ys[2]!)] },
        { c: ["3", String(ys[3]), "2", String(2 * ys[3]!)] },
        { c: ["4", String(ys[4]), "1", String(ys[4])] },
        { c: ["Sum", "", "× h/2 = 1/2", `${sum} ÷ 2 = ${ans}`], line: true, answer: true },
      ],
    );
    return mkBoard(
      `Use the trapezoidal rule with 4 strips (h = 1) to approximate ∫₀⁴ (x² + ${k}) dx.`,
      ans,
      [num(sum), num((ys[0]! + ys[4]! + inner) / 2), num(sum / 3)],
      [
        `Ordinates at x = 0, 1, 2, 3, 4 are ${ys.join(", ")}.`,
        `Area ≈ (h/2)[y₀ + y₄ + 2(y₁ + y₂ + y₃)] = (1/2)[${ys[0]} + ${ys[4]} + 2(${inner})] = ${ans}.`,
      ],
      (n) => num(sum / 2 + n),
      board,
      "Trapezoidal weights are 1, 2, 2, …, 2, 1, then multiply the total by h/2.",
    );
  }
  // Simpson's rule on [0, 4] with 4 strips (h = 1), y = x² + k (gives exact value = 64/3 + 4k, choose c = 3k to keep neat or display frac!)
  // Even better: y = 3x² + k on [0, 4] => exact integral = [x³ + kx]₀⁴ = 64 + 4k (exact integer!)
  const ysS = xs.map((x) => 3 * x * x + k);
  const wSum = ysS[0]! + 4 * ysS[1]! + 2 * ysS[2]! + 4 * ysS[3]! + ysS[4]!;
  const area = wSum / 3;
  const ans = num(area);
  const board = tableBoard(
    ["x", `y = 3x² + ${k}`, "Mult", "Mult × y"],
    [
      { c: ["0", String(ysS[0]), "1", String(ysS[0])] },
      { c: ["1", String(ysS[1]), "4", String(4 * ysS[1]!)] },
      { c: ["2", String(ysS[2]), "2", String(2 * ysS[2]!)] },
      { c: ["3", String(ysS[3]), "4", String(4 * ysS[3]!)] },
      { c: ["4", String(ysS[4]), "1", String(ysS[4])] },
      { c: ["Total", "", "× h/3 = 1/3", `${wSum} ÷ 3 = ${ans}`], line: true, answer: true },
    ],
  );
  return mkBoard(
    `Use Simpson's rule with 4 strips (h = 1) to evaluate ∫₀⁴ (3x² + ${k}) dx.`,
    ans,
    [
      num(wSum / 2),
      num((ysS[0]! + 2 * ysS[1]! + 4 * ysS[2]! + 2 * ysS[3]! + ysS[4]!) / 3),
      num(wSum),
    ],
    [
      `Ordinates at x = 0, 1, 2, 3, 4 are ${ysS.join(", ")}.`,
      `Simpson's rule: (h/3)[y₀ + y₄ + 4(y₁ + y₃) + 2y₂] = (1/3)(${wSum}) = ${ans}.`,
    ],
    (n) => num(area + n + 1),
    board,
    "Simpson's rule needs an even number of strips; multipliers run 1, 4, 2, 4, …, 4, 1, then × h/3.",
  );
};

const C7: SyllabusChapter = {
  n: 7,
  title: "Application of integration",
  term: 2,
  world: "football",
  sections: [
    { title: "The area under a curve", makers: [areaUnderCurve] },
    { title: "Properties of definite integral", makers: [defIntegralProps] },
    { title: "Application to kinematics", makers: [kinematicsIntegral] },
    { title: "Volume of solid of revolution", makers: [volumeRevolution] },
    { title: "Approximate integration", makers: [approxIntegration] },
  ],
};

// ---------------- Chapter 8: Conic sections ----------------

const parabolaMaker: Maker = (rng) => {
  const a = rng.int(2, 9);
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const ans = `(${a}, 0)`;
    return mk(
      `Find the coordinates of the focus of the parabola y² = ${4 * a}x.`,
      ans,
      [`(${4 * a}, 0)`, `(0, ${a})`, `(−${a}, 0)`],
      [`Compare y² = ${4 * a}x with y² = 4ax: 4a = ${4 * a}, so a = ${a}.`, `Focus is (a, 0) = ${ans}.`],
      (k) => `(${a + k}, 0)`,
      "Divide the x-coefficient by 4 to get a: focus (a, 0), directrix x = −a, latus rectum 4a.",
    );
  }
  if (kind === 1) {
    const ans = `x = −${a}`;
    return mk(
      `State the equation of the directrix of the parabola y² = ${4 * a}x.`,
      ans,
      [`x = ${a}`, `y = −${a}`, `x = −${4 * a}`],
      [`Match with y² = 4ax: 4a = ${4 * a} ⇒ a = ${a}.`, `Directrix is x = −a, i.e. ${ans}.`],
      (k) => `x = −${a + k}`,
      "Focus and directrix sit at equal distance a on opposite sides of the vertex.",
    );
  }
  const h = nonZero(rng, -4, 5);
  const k = nonZero(rng, -4, 5);
  const f1 = k > 0 ? `(y − ${k})` : `(y + ${Math.abs(k)})`;
  const f2 = h > 0 ? `(x − ${h})` : `(x + ${Math.abs(h)})`;
  const ans = `(${signed(h + a)}, ${signed(k)})`;
  return mk(
    `Find the focus of the parabola ${f1}² = ${4 * a}${f2}.`,
    ans,
    [
      `(${signed(h)}, ${signed(k)})`,
      `(${signed(h - a)}, ${signed(k)})`,
      `(${signed(h)}, ${signed(k + a)})`,
    ],
    [
      `Vertex is (${signed(h)}, ${signed(k)}) and 4a = ${4 * a}, so a = ${a}.`,
      `Shift the standard focus (a, 0) by (${signed(h)}, ${signed(k)}): (${signed(h + a)}, ${signed(k)}).`,
    ],
    (n) => `(${signed(h + a + n)}, ${signed(k)})`,
    "For (y − k)² = 4a(x − h), vertex is (h, k) and focus is (h + a, k).",
  );
};

const ELLIPSE_TRIPLES: readonly [number, number, number][] = [
  [5, 3, 4],
  [5, 4, 3],
  [10, 6, 8],
  [13, 5, 12],
  [13, 12, 5],
  [15, 9, 12],
  [17, 8, 15],
];

const ellipseMaker: Maker = (rng) => {
  const [a, b, c] = rng.pick(ELLIPSE_TRIPLES);
  const kind = rng.int(0, 2);
  const eq = `x²/${a * a} + y²/${b * b} = 1`;
  if (kind === 0) {
    const ans = `(±${c}, 0)`;
    return mk(
      `Find the coordinates of the foci of the ellipse ${eq}.`,
      ans,
      [`(±${a}, 0)`, `(0, ±${c})`, `(±${b}, 0)`],
      [
        `Here a² = ${a * a} and b² = ${b * b} (a > b, so major axis lies on the x-axis).`,
        `c² = a² − b² = ${a * a} − ${b * b} = ${c * c}, so c = ${c} and foci are ${ans}.`,
      ],
      (k) => `(±${c + k}, 0)`,
      "Ellipse: c² = a² − b² (minus sign), and the foci lie on the longer axis.",
    );
  }
  if (kind === 1) {
    const ans = frac(c, a);
    return mk(
      `Find the eccentricity e of the ellipse ${eq}.`,
      ans,
      [frac(b, a), frac(a, c), frac(c, b)],
      [
        `a = ${a}, b = ${b}, and c = √(a² − b²) = ${c}.`,
        `Eccentricity e = c/a = ${c}/${a} = ${ans}.`,
      ],
      (k) => frac(c + k, a + k),
      "For every ellipse, eccentricity satisfies 0 < e < 1.",
    );
  }
  const ans = frac(2 * b * b, a);
  return mk(
    `Find the length of the latus rectum of the ellipse ${eq}.`,
    ans,
    [frac(b * b, a), frac(2 * a * a, b), String(2 * b)],
    [
      `For x²/a² + y²/b² = 1 (a > b), latus rectum = 2b²/a.`,
      `= 2(${b * b}) ÷ ${a} = ${ans}.`,
    ],
    (k) => frac(2 * b * b + k, a),
    "Latus rectum of an ellipse (or hyperbola) is always 2b²/a.",
  );
};

const HYPERBOLA_TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [6, 8, 10],
  [8, 15, 17],
];

const hyperbolaMaker: Maker = (rng) => {
  const [a, b, c] = rng.pick(HYPERBOLA_TRIPLES);
  const kind = rng.int(0, 2);
  const eq = `x²/${a * a} − y²/${b * b} = 1`;
  if (kind === 0) {
    const ans = `(±${c}, 0)`;
    return mk(
      `Find the foci of the hyperbola ${eq}.`,
      ans,
      [`(±${a}, 0)`, `(0, ±${c})`, `(±${Math.abs(a - b) || 1}, 0)`],
      [
        `For a hyperbola, c² = a² + b² = ${a * a} + ${b * b} = ${c * c}.`,
        `So c = ${c}, and the foci are ${ans}.`,
      ],
      (k) => `(±${c + k}, 0)`,
      "Hyperbola uses + in c² = a² + b², so its foci lie outside the vertices.",
    );
  }
  if (kind === 1) {
    const ans = frac(c, a);
    return mk(
      `Find the eccentricity of the hyperbola ${eq}.`,
      ans,
      [frac(a, c), frac(b, a), frac(c, b)],
      [
        `a = ${a}, b = ${b}, and c = √(a² + b²) = ${c}.`,
        `e = c/a = ${c}/${a} = ${ans}.`,
      ],
      (k) => frac(c + k, a),
      "For every hyperbola, e > 1 (and for a rectangular hyperbola, e = √2).",
    );
  }
  const slope = frac(b, a);
  const ans = `y = ±(${slope})x`;
  return mk(
    `Write the equations of the asymptotes of the hyperbola ${eq}.`,
    ans,
    [`y = ±(${frac(a, b)})x`, `y = ±(${frac(c, a)})x`, `y = ±(${frac(b * b, a * a)})x`],
    [
      `Set the right-hand side to 0: x²/${a * a} − y²/${b * b} = 0.`,
      `y² = (${b * b}/${a * a})x², giving ${ans}.`,
    ],
    (k) => `y = ±(${frac(b + k, a)})x`,
    "Quick trick: replace the 1 by 0 in x²/a² − y²/b² = 1 to get the asymptotes immediately.",
  );
};

const C8: SyllabusChapter = {
  n: 8,
  title: "Conic sections",
  term: 2,
  world: "motor-park",
  sections: [
    { title: "The parabola", makers: [parabolaMaker] },
    { title: "The ellipse", makers: [ellipseMaker] },
    { title: "The hyperbola", makers: [hyperbolaMaker] },
  ],
};

// ---------------- Chapter 9: Correlation and regression ----------------

const bivariateDataMaker: Maker = (rng) => {
  const x0 = rng.int(2, 6);
  const y0 = rng.int(10, 20);
  const stepX = rng.pick([1, 2]);
  const slope = rng.pick([2, 3, -2, -3]);
  const xs = [x0, x0 + stepX, x0 + 2 * stepX, x0 + 3 * stepX];
  const ys = xs.map((x) => y0 + slope * (x - x0));
  const mx = (xs[0]! + xs[3]!) / 2;
  const my = (ys[0]! + ys[3]!) / 2;
  const pairs = xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ");
  if (rng.int(0, 1) === 0) {
    const ans = `(${num(mx)}, ${num(my)})`;
    return mk(
      `Find the mean point (x̄, ȳ) of the bivariate dataset ${pairs}.`,
      ans,
      [`(${num(my)}, ${num(mx)})`, `(${num(mx + 1)}, ${num(my)})`, `(${xs[1]}, ${ys[1]})`],
      [
        `x̄ = (${xs.join(" + ")}) ÷ 4 = ${num(mx)}.`,
        `ȳ = (${ys.join(" + ")}) ÷ 4 = ${num(my)}, so (x̄, ȳ) = ${ans}.`,
      ],
      (k) => `(${num(mx + k + 1)}, ${num(my)})`,
      "The regression line of y on x always passes through the mean point (x̄, ȳ).",
    );
  }
  const ans = slope > 0 ? "positive correlation" : "negative correlation";
  return mk(
    `In the paired data ${pairs}, what type of correlation exists between x and y?`,
    ans,
    [slope > 0 ? "negative correlation" : "positive correlation", "zero correlation", "curved correlation only"],
    [
      slope > 0
        ? `As x increases from ${xs[0]} to ${xs[3]}, y rises steadily from ${ys[0]} to ${ys[3]}.`
        : `As x increases from ${xs[0]} to ${xs[3]}, y falls steadily from ${ys[0]} to ${ys[3]}.`,
      `Therefore the variables show ${ans}.`,
    ],
    () => "no link at all",
    "When y rises with x, correlation is positive; when y falls as x rises, it is negative.",
  );
};

const regressionMaker: Maker = (rng) => {
  const xBar = rng.int(3, 8);
  const yBar = rng.int(10, 24);
  const b = rng.pick([1.5, 2, 2.5, 3, -2, -1.5]);
  const sxx = rng.pick([10, 20, 40]);
  const sxy = b * sxx;
  const a = yBar - b * xBar;
  if (rng.int(0, 1) === 0) {
    const ans = `y = ${signed(num(a))}${b > 0 ? ` + ${num(b)}x` : ` − ${num(Math.abs(b))}x`}`;
    return mk(
      `For a bivariate set, x̄ = ${xBar}, ȳ = ${yBar}, Sₓₓ = ${sxx} and Sₓᵧ = ${signed(sxy)}. Find the regression line of y on x.`,
      ans,
      [
        `y = ${signed(num(yBar))}${b > 0 ? ` + ${num(b)}x` : ` − ${num(Math.abs(b))}x`}`,
        `y = ${signed(num(a))}${b > 0 ? ` − ${num(b)}x` : ` + ${num(Math.abs(b))}x`}`,
        `y = ${signed(num(b))}${a >= 0 ? ` + ${num(a)}x` : ` − ${num(Math.abs(a))}x`}`,
      ],
      [
        `Slope b = Sₓᵧ ÷ Sₓₓ = ${signed(sxy)} ÷ ${sxx} = ${signed(num(b))}.`,
        `Intercept a = ȳ − bx̄ = ${yBar} − (${signed(num(b))})(${xBar}) = ${signed(num(a))}.`,
        `Line: ${ans}.`,
      ],
      (k) => `y = ${num(a + k)} + ${num(b)}x`,
      "Find the gradient b = Sₓᵧ/Sₓₓ first, then pin the line through (x̄, ȳ) using a = ȳ − bx̄.",
    );
  }
  const xNew = xBar + rng.pick([2, 4]);
  const yPred = a + b * xNew;
  const eqText = `y = ${signed(num(a))}${b > 0 ? ` + ${num(b)}x` : ` − ${num(Math.abs(b))}x`}`;
  return mk(
    `The regression line of y on x is ${eqText}. Estimate y when x = ${xNew}.`,
    signed(num(yPred)),
    [signed(num(a - b * xNew)), signed(num(b * xNew)), signed(num(yBar))],
    [`Substitute x = ${xNew} into ${eqText}.`, `y = ${signed(num(a))} + (${signed(num(b))})(${xNew}) = ${signed(num(yPred))}.`],
    (k) => signed(num(yPred + k + 1)),
    "Use the regression line of y on x to estimate y from x.",
  );
};

const pearsonMaker: Maker = (rng) => {
  const triples: readonly [number, number, number][] = [
    [16, 25, 20],
    [9, 16, 12],
    [25, 36, 30],
    [4, 25, 10],
    [16, 100, 40],
  ];
  const [sxx, syy, denom] = rng.pick(triples);
  const sign = rng.pick([1, -1]);
  const numer = sign * rng.pick([Math.round(denom * 0.6), Math.round(denom * 0.8), Math.round(denom * 0.5)]);
  const r = numer / denom;
  const ans = signed(num(r, 4));
  return mk(
    `For a dataset, Sₓₓ = ${sxx}, Sᵧᵧ = ${syy} and Sₓᵧ = ${signed(numer)}. Calculate Pearson's correlation coefficient r.`,
    ans,
    [signed(num(-r, 4)), signed(num(numer / (sxx + syy), 3)), frac(numer, sxx)],
    [
      `r = Sₓᵧ ÷ √(Sₓₓ × Sᵧᵧ) = ${signed(numer)} ÷ √(${sxx} × ${syy}).`,
      `√(${sxx * syy}) = ${denom}, so r = ${signed(numer)} ÷ ${denom} = ${ans}.`,
    ],
    (k) => signed(num(r + k * 0.05, 3)),
    "Pearson's r always lies between −1 and +1; if you get |r| > 1, recheck your square root.",
  );
};

const spearmanMaker: Maker = (rng) => {
  // Choose 5-item permutations with distinct Σd²
  const cases: readonly { ry: readonly number[]; sumD2: number }[] = [
    { ry: [1, 2, 3, 5, 4], sumD2: 2 },
    { ry: [1, 3, 2, 5, 4], sumD2: 4 },
    { ry: [2, 1, 4, 3, 5], sumD2: 4 },
    { ry: [1, 3, 4, 2, 5], sumD2: 6 },
    { ry: [2, 3, 1, 5, 4], sumD2: 8 },
    { ry: [3, 1, 2, 4, 5], sumD2: 6 },
    { ry: [3, 2, 1, 5, 4], sumD2: 10 },
    { ry: [4, 2, 3, 1, 5], sumD2: 18 },
    { ry: [5, 4, 3, 2, 1], sumD2: 40 },
    { ry: [5, 3, 4, 2, 1], sumD2: 38 },
  ];
  const pickC = rng.pick(cases);
  const rx = [1, 2, 3, 4, 5];
  const n = 5;
  const denom = n * (n * n - 1); // 120
  const rs = 1 - (6 * pickC.sumD2) / denom;
  const ans = signed(num(rs, 2));
  const board = tableBoard(
    ["Rank X", "Rank Y", "d = X − Y", "d²"],
    [
      ...rx.map((x, i) => {
        const y = pickC.ry[i]!;
        const d = x - y;
        return { c: [String(x), String(y), signed(d), String(d * d)] };
      }),
      { c: ["Total", "", "Σd = 0", `Σd² = ${pickC.sumD2}`], line: true, answer: true },
    ],
  );
  return mkBoard(
    `Five scripts are ranked X: (${rx.join(", ")}) and Y: (${pickC.ry.join(", ")}). Find Spearman's rank correlation coefficient.`,
    ans,
    [
      signed(num((6 * pickC.sumD2) / denom, 2)),
      signed(num(1 - pickC.sumD2 / denom, 2)),
      signed(num(-rs, 2)),
    ],
    [
      `Find differences d = Rank X − Rank Y and square them: Σd² = ${pickC.sumD2}.`,
      `rₛ = 1 − 6Σd² ÷ [n(n² − 1)] = 1 − ${6 * pickC.sumD2} ÷ ${denom} = ${ans}.`,
    ],
    (k) => signed(num(rs - k * 0.1, 2)),
    board,
    "Check Σd = 0 before squaring; n(n² − 1) for n = 5 is always 120.",
  );
};

const tiedRanksMaker: Maker = (rng) => {
  if (rng.int(0, 1) === 0) {
    const startPos = rng.int(1, 5);
    const count = rng.pick([2, 3]);
    const avgRank = startPos + (count - 1) / 2;
    const ans = num(avgRank);
    const posList = Array.from({ length: count }, (_, i) => startPos + i).join(", ");
    return mk(
      `When ranking exam scores from highest to lowest, ${count} students tie for positions ${posList}. What rank should each of those ${count} students receive?`,
      ans,
      [String(startPos), String(startPos + count - 1), num(avgRank + 0.5)],
      [
        `Average the tied positions: (${posList.replace(/, /g, " + ")}) ÷ ${count}.`,
        `= ${ans} for each tied student.`,
      ],
      (k) => num(avgRank + k),
      "Tied scores share the mean of the rank positions they occupy.",
    );
  }
  const m = rng.pick([2, 3, 4]);
  const corr = (m * (m * m - 1)) / 12;
  const ans = num(corr);
  return mk(
    `In Spearman's rank correlation with ties, a group of ${m} observations have the same score. What is the tie-correction term m(m² − 1) ÷ 12 added to Σd²?`,
    ans,
    [num((m * (m - 1)) / 12, 3), num(m * (m * m - 1)), num((m * m - 1) / 12, 3)],
    [
      `Substitute m = ${m} into m(m² − 1) ÷ 12.`,
      `${m}(${m * m - 1}) ÷ 12 = ${m * (m * m - 1)} ÷ 12 = ${ans}.`,
    ],
    (k) => num(corr + k * 0.5),
    "Add m(m² − 1)/12 to Σd² for each group of m tied values.",
  );
};

const C9: SyllabusChapter = {
  n: 9,
  title: "Correlation and regression",
  term: 2,
  world: "clinic",
  sections: [
    { title: "Bivariate data", makers: [bivariateDataMaker] },
    { title: "Scatter diagram and regression line", makers: [regressionMaker] },
    { title: "Correlation coefficient", makers: [pearsonMaker] },
    { title: "Rank correlation", makers: [spearmanMaker] },
    { title: "Data with tied ranks", makers: [tiedRanksMaker] },
  ],
};

// ---------------- Chapter 10: Probability distributions ----------------

const discreteProbMaker: Maker = (rng) => {
  const c1 = rng.int(1, 3);
  const c2 = rng.int(2, 4);
  const c3 = rng.int(1, 3);
  const c4 = rng.int(1, 4);
  const total = c1 + c2 + c3 + c4;
  const askProb = rng.int(0, 1) === 1;
  const ans = askProb ? frac(c3 + c4, total) : frac(1, total);
  const board = tableBoard(
    ["x", "1", "2", "3", "4"],
    [
      { c: ["P(X = x)", `${c1}k`, `${c2}k`, `${c3}k`, `${c4}k`] },
      { c: ["Sum = 1", `${total}k = 1`, `k = 1/${total}`, "", askProb ? `P(X ≥ 3) = ${ans}` : `k = ${ans}`], line: true, answer: true },
    ],
  );
  return mkBoard(
    askProb
      ? `A discrete random variable X has P(X = 1) = ${c1}k, P(X = 2) = ${c2}k, P(X = 3) = ${c3}k, P(X = 4) = ${c4}k. Find P(X ≥ 3).`
      : `A discrete random variable X takes values 1, 2, 3, 4 with probabilities ${c1}k, ${c2}k, ${c3}k, ${c4}k. Find k.`,
    ans,
    askProb
      ? [frac(c4, total), frac(c1 + c2, total), frac(1, total)]
      : [String(total), frac(1, total - 1 || 2), frac(c1, total)],
    [
      `Probabilities in a distribution add up to 1: (${c1} + ${c2} + ${c3} + ${c4})k = 1 ⇒ ${total}k = 1, so k = 1/${total}.`,
      askProb ? `P(X ≥ 3) = (${c3} + ${c4})k = ${c3 + c4}/${total} = ${ans}.` : `Hence k = ${ans}.`,
    ],
    (n) => frac(n, total + 1),
    board,
    "Every valid discrete distribution satisfies P(x) ≥ 0 and ΣP(x) = 1.",
  );
};

const binomialProbMaker: Maker = (rng) => {
  const n = rng.pick([3, 4, 5]);
  const r = rng.int(1, n - 1);
  const pDen = rng.pick([2, 3, 4]);
  const pNum = 1;
  const qNum = pDen - 1;
  const coeff = nCr(n, r);
  const top = coeff * pNum ** r * qNum ** (n - r);
  const bot = pDen ** n;
  const ans = frac(top, bot);
  return mk(
    `X follows a binomial distribution with n = ${n} and p = 1/${pDen}. Find P(X = ${r}).`,
    ans,
    [frac(pNum ** r * qNum ** (n - r), bot), frac(coeff * qNum ** r * pNum ** (n - r), bot), frac(coeff, bot)],
    [
      `P(X = r) = ⁿCᵣ pʳ qⁿ⁻ʳ with n = ${n}, r = ${r}, p = 1/${pDen}, q = ${qNum}/${pDen}.`,
      `C(${n}, ${r}) = ${coeff}; P(X = ${r}) = ${coeff} × (1/${pDen})${sup(r)} × (${qNum}/${pDen})${sup(n - r)} = ${top}/${bot} = ${ans}.`,
    ],
    (k) => frac(top + k, bot),
    "Do not omit the binomial coefficient ⁿCᵣ — it counts the different orders of successes.",
  );
};

const poissonProbMaker: Maker = (rng) => {
  if (rng.int(0, 1) === 0) {
    const lam = rng.pick([2, 3, 4, 5]);
    const r = rng.pick([0, 1, 2, 3]);
    const coeff = frac(lam ** r, fact(r));
    const ans = coeff === "1" ? `e${sup(-lam)}` : `${coeff} e${sup(-lam)}`;
    return mk(
      `X follows a Poisson distribution with mean λ = ${lam}. Express P(X = ${r}) in terms of e${sup(-lam)}.`,
      ans,
      [
        `${lam ** r} e${sup(-lam)}`,
        `${frac(lam * r || 1, fact(r))} e${sup(-lam)}`,
        `${frac(lam ** (r + 1), fact(r + 1))} e${sup(-lam)}`,
      ],
      [
        `For a Poisson variable, P(X = r) = e⁻λ λʳ ÷ r!.`,
        `With λ = ${lam} and r = ${r}: (${lam}${sup(r)} ÷ ${r}!) e${sup(-lam)} = ${ans}.`,
      ],
      (k) => `${lam ** r + k} e${sup(-lam)}`,
      "Remember 0! = 1, so P(X = 0) = e⁻λ.",
    );
  }
  const n = rng.pick([100, 200, 250, 500]);
  const lam = rng.pick([2, 3, 4, 5]);
  const p = lam / n;
  return mk(
    `In a binomial experiment with n = ${n} and p = ${num(p, 4)}, find the parameter λ for the Poisson approximation.`,
    String(lam),
    [num(p, 4), String(n), num(lam * (1 - p), 2)],
    [`When n is large and p is small, Poisson approximates binomial with λ = np.`, `λ = ${n} × ${num(p, 4)} = ${lam}.`],
    (k) => String(lam + k),
    "Poisson approximation to B(n, p) uses λ = np when n is large and p is very small.",
  );
};

const NORMAL_TABLE: readonly [number, number][] = [
  [0.5, 0.6915],
  [1.0, 0.8413],
  [1.2, 0.8849],
  [1.5, 0.9332],
  [1.96, 0.975],
  [2.0, 0.9772],
];

const normalDistMaker: Maker = (rng) => {
  const [z, phi] = rng.pick(NORMAL_TABLE);
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const ans = fixed(1 - phi, 4);
    return mk(
      `For a standard normal variable Z, Φ(${z}) = ${fixed(phi, 4)}. Find P(Z > ${z}).`,
      ans,
      [fixed(phi, 4), fixed(phi - 0.5, 4), fixed(2 * (1 - phi), 4)],
      [`Total area under the normal curve is 1.`, `P(Z > ${z}) = 1 − Φ(${z}) = 1 − ${fixed(phi, 4)} = ${ans}.`],
      (k) => fixed(1 - phi + k * 0.01, 4),
      "Sketch the bell curve and shade the tail — right-tail area is always 1 − Φ(z).",
    );
  }
  if (kind === 1) {
    const ans = fixed(1 - phi, 4);
    return mk(
      `Given Φ(${z}) = ${fixed(phi, 4)} for standard normal Z, find P(Z < −${z}).`,
      ans,
      [fixed(phi, 4), fixed(2 * phi - 1, 4), fixed(0.5 - (1 - phi), 4)],
      [`By symmetry of the normal curve about 0, P(Z < −${z}) = P(Z > ${z}).`, `= 1 − ${fixed(phi, 4)} = ${ans}.`],
      (k) => fixed(1 - phi + k * 0.01, 4),
      "Symmetry rule: Φ(−z) = 1 − Φ(z).",
    );
  }
  const ans = fixed(2 * phi - 1, 4);
  return mk(
    `Given Φ(${z}) = ${fixed(phi, 4)} for standard normal Z, find P(−${z} < Z < ${z}).`,
    ans,
    [fixed(phi, 4), fixed(1 - phi, 4), fixed(phi - 0.5, 4)],
    [
      `P(−${z} < Z < ${z}) = Φ(${z}) − Φ(−${z}) = 2Φ(${z}) − 1.`,
      `= 2(${fixed(phi, 4)}) − 1 = ${ans}.`,
    ],
    (k) => fixed(2 * phi - 1 - k * 0.02, 4),
    "Symmetric middle area between −z and +z is always 2Φ(z) − 1.",
  );
};

const zScoreMaker: Maker = (rng) => {
  const mu = rng.pick([40, 50, 60, 65, 70, 75]);
  const sigma = rng.pick([4, 5, 8, 10]);
  const z = rng.pick([-2, -1.5, -1, 0.5, 1, 1.5, 2, 2.5]);
  const x = mu + z * sigma;
  if (rng.int(0, 1) === 0) {
    const ans = signed(num(z));
    return mk(
      `Test marks are normally distributed with mean ${mu} and standard deviation ${sigma}. Find the z-score of a mark of ${num(x)}.`,
      ans,
      [signed(num(-z)), signed(num(x - mu)), signed(num(sigma / (x - mu || 1), 2))],
      [`z = (x − μ) ÷ σ.`, `= (${num(x)} − ${mu}) ÷ ${sigma} = ${signed(num(x - mu))} ÷ ${sigma} = ${ans}.`],
      (k) => signed(num(z + k * 0.5)),
      "Positive z means above the mean; negative z means below the mean.",
    );
  }
  const ans = num(x);
  return mk(
    `A normal distribution has mean ${mu} and standard deviation ${sigma}. Find the raw score x whose z-score is ${signed(num(z))}.`,
    ans,
    [num(mu - z * sigma), num(mu + z), num(z * sigma)],
    [`From z = (x − μ)/σ, rearrange to x = μ + zσ.`, `x = ${mu} + (${signed(num(z))})(${sigma}) = ${ans}.`],
    (k) => num(x + k * 2),
    "Unstandardising: x = μ + zσ.",
  );
};

const C10: SyllabusChapter = {
  n: 10,
  title: "Probability distributions",
  term: 2,
  world: "clinic",
  sections: [
    { title: "Probability distributions", makers: [discreteProbMaker] },
    { title: "The binomial distribution", makers: [binomialProbMaker] },
    { title: "Poisson distribution", makers: [poissonProbMaker] },
    { title: "Normal distribution", makers: [normalDistMaker] },
    { title: "Z-scores", makers: [zScoreMaker] },
  ],
};

// ---------------- Chapter 11: Variance ----------------

const pdfVarianceMaker: Maker = (rng) => {
  // 3-point discrete distribution with denominator 10 for clean exact decimals
  const pSets: readonly [number, number, number][] = [
    [2, 5, 3],
    [3, 4, 3],
    [1, 6, 3],
    [2, 6, 2],
    [4, 4, 2],
    [1, 5, 4],
  ];
  const [w1, w2, w3] = rng.pick(pSets);
  const shift = rng.int(0, 3);
  const xs = [shift + 1, shift + 2, shift + 3];
  const ps = [w1 / 10, w2 / 10, w3 / 10];
  const ex = xs[0]! * ps[0]! + xs[1]! * ps[1]! + xs[2]! * ps[2]!;
  const ex2 = xs[0]! ** 2 * ps[0]! + xs[1]! ** 2 * ps[1]! + xs[2]! ** 2 * ps[2]!;
  const variance = ex2 - ex * ex;
  const ans = num(variance, 4);
  const board = tableBoard(
    ["x", "P(x)", "x P(x)", "x² P(x)"],
    [
      ...xs.map((x, i) => ({
        c: [String(x), fixed(ps[i]!, 1), num(x * ps[i]!, 2), num(x * x * ps[i]!, 2)],
      })),
      { c: ["Sum", "1.0", `E(X) = ${num(ex, 2)}`, `E(X²) = ${num(ex2, 2)}`], line: true },
      { c: ["Var(X)", "", "E(X²) − [E(X)]²", ans], answer: true },
    ],
  );
  return mkBoard(
    `A random variable X takes values ${xs[0]}, ${xs[1]}, ${xs[2]} with probabilities ${fixed(ps[0]!, 1)}, ${fixed(ps[1]!, 1)}, ${fixed(ps[2]!, 1)}. Find Var(X).`,
    ans,
    [num(ex2, 4), num(ex, 4), num(ex2 - ex, 4)],
    [
      `E(X) = Σ xP(x) = ${num(ex, 2)}; E(X²) = Σ x²P(x) = ${num(ex2, 2)}.`,
      `Var(X) = E(X²) − [E(X)]² = ${num(ex2, 2)} − (${num(ex, 2)})² = ${ans}.`,
    ],
    (k) => num(variance + k * 0.25, 4),
    board,
    "Var(X) = E(X²) − [E(X)]²: mean of squares minus square of the mean.",
  );
};

const expectedValueMaker: Maker = (rng) => {
  if (rng.int(0, 1) === 0) {
    const ex = rng.int(3, 12);
    const vx = rng.int(2, 9);
    const a = rng.pick([2, 3, 4, -2, -3]);
    const b = nonZero(rng, -5, 8);
    const askVar = rng.int(0, 1) === 0;
    const ans = askVar ? String(a * a * vx) : signed(a * ex + b);
    const expr = lin(a, b, "X");
    return mk(
      `Given E(X) = ${ex} and Var(X) = ${vx}, find ${askVar ? `Var(${expr})` : `E(${expr})`}.`,
      ans,
      askVar
        ? [signed(a * vx + b), signed(Math.abs(a) * vx), signed(a * a * vx + b)]
        : [signed(a * ex), signed(a * a * ex + b), signed(ex + b)],
      askVar
        ? [
            `Adding a constant b does not change spread, and multiplying by a scales variance by a².`,
            `Var(${expr}) = (${signed(a)})² × Var(X) = ${a * a} × ${vx} = ${ans}.`,
          ]
        : [`E(aX + b) = aE(X) + b.`, `= (${signed(a)})(${ex}) + (${signed(b)}) = ${ans}.`],
      (k) => signed((askVar ? a * a * vx : a * ex + b) + k + 1),
      "Expectation keeps + b; variance drops + b and squares the multiplier a.",
    );
  }
  const ex = rng.int(3, 9);
  const v = rng.int(2, 12);
  const ex2 = ex * ex + v;
  return mk(
    `For a random experiment, E(X) = ${ex} and E(X²) = ${ex2}. Find Var(X).`,
    String(v),
    [String(ex2 - ex), String(ex2 + ex * ex), String(ex)],
    [`Var(X) = E(X²) − [E(X)]².`, `= ${ex2} − ${ex}² = ${ex2} − ${ex * ex} = ${v}.`],
    (k) => String(v + k + 1),
    "Always square E(X) before subtracting from E(X²).",
  );
};

const binomialVarMaker: Maker = (rng) => {
  const pSets: readonly [number, number, number][] = [
    [16, 1, 2], // np=8, npq=4, sd=2
    [36, 1, 2], // np=18, npq=9, sd=3
    [18, 1, 3], // np=6, npq=4, sd=2
    [45, 1, 3], // np=15, npq=10
    [25, 1, 5], // np=5, npq=4, sd=2
    [50, 1, 5], // np=10, npq=8
    [20, 2, 5], // np=8, npq=4.8
    [40, 1, 4], // np=10, npq=7.5
  ];
  const [n, pNum, pDen] = rng.pick(pSets);
  const p = pNum / pDen;
  const q = 1 - p;
  const mean = n * p;
  const variance = n * p * q;
  if (rng.int(0, 1) === 0) {
    const ans = num(variance, 2);
    return mk(
      `X ~ B(${n}, ${pNum}/${pDen}). Find the variance of X.`,
      ans,
      [num(mean, 2), num(n * q, 2), num(p * q, 3)],
      [
        `For a binomial distribution, Var(X) = npq with q = 1 − p = ${pDen - pNum}/${pDen}.`,
        `Var(X) = ${n} × (${pNum}/${pDen}) × (${pDen - pNum}/${pDen}) = ${ans}.`,
      ],
      (k) => num(variance + k, 2),
      "Binomial shortcuts: Mean = np, Variance = npq, SD = √(npq).",
    );
  }
  // Recover p from given mean and variance
  const ans = frac(pNum, pDen);
  return mk(
    `A binomial random variable has mean ${num(mean, 2)} and variance ${num(variance, 2)}. Find the probability of success p.`,
    ans,
    [frac(pDen - pNum, pDen), frac(pNum, pDen + 1), num(variance / mean, 2)],
    [
      `Divide variance by mean: npq ÷ np = q = ${num(variance, 2)} ÷ ${num(mean, 2)} = ${frac(pDen - pNum, pDen)}.`,
      `So p = 1 − q = ${ans}.`,
    ],
    (k) => frac(pNum + k, pDen + k + 1),
    "Quick trick: Variance ÷ Mean = q, then p = 1 − q and n = Mean ÷ p.",
  );
};

const poissonVarMaker: Maker = (rng) => {
  const lam = rng.pick([4, 9, 16, 25, 3, 5, 6]);
  const kind = rng.int(0, 2);
  if (kind === 0) {
    return mk(
      `A Poisson random variable X has mean ${lam}. What is its variance?`,
      String(lam),
      [String(lam * lam), num(Math.sqrt(lam), 2), String(2 * lam)],
      [`For a Poisson distribution, the mean and the variance are both equal to λ.`, `So Var(X) = ${lam}.`],
      (k) => String(lam + k),
      "Signature Poisson property: Mean = Variance = λ.",
    );
  }
  if (kind === 1) {
    const ex2 = lam + lam * lam;
    return mk(
      `If X follows a Poisson distribution with parameter λ = ${lam}, find E(X²).`,
      String(ex2),
      [String(lam * lam), String(lam), String(lam * lam - lam)],
      [
        `For Poisson(λ), E(X) = λ and Var(X) = λ.`,
        `Since Var(X) = E(X²) − [E(X)]², E(X²) = λ + λ² = ${lam} + ${lam * lam} = ${ex2}.`,
      ],
      (k) => String(ex2 + k),
      "Rearrange Var(X) = E(X²) − [E(X)]² to get E(X²) = Var(X) + [E(X)]² = λ + λ².",
    );
  }
  const sq = rng.pick([4, 9, 16, 25]);
  const sd = Math.sqrt(sq);
  return mk(
    `A Poisson random variable has mean ${sq}. Find its standard deviation.`,
    String(sd),
    [String(sq), String(sq * sq), String(sd * 2)],
    [`For Poisson(λ), Variance = λ = ${sq}.`, `Standard deviation = √Var(X) = √${sq} = ${sd}.`],
    (k) => String(sd + k),
    "Take the square root of λ to get the standard deviation of a Poisson variable.",
  );
};

const normalVarMaker: Maker = (rng) => {
  if (rng.int(0, 1) === 0) {
    const s1 = rng.pick([3, 4, 5, 6]);
    const s2 = rng.pick([4, 3, 12, 8]);
    const v1 = s1 * s1;
    const v2 = s2 * s2;
    const op = rng.pick(["X + Y", "X − Y"]);
    const ans = String(v1 + v2);
    return mk(
      `Independent normal variables X and Y have variances ${v1} and ${v2}. Find Var(${op}).`,
      ans,
      [String(Math.abs(v1 - v2) || 1), String(s1 + s2), String((s1 + s2) ** 2)],
      [
        `For independent variables, variances ALWAYS add — even for X − Y.`,
        `Var(${op}) = Var(X) + Var(Y) = ${v1} + ${v2} = ${ans}.`,
      ],
      (k) => String(v1 + v2 + k),
      "Independent variables: Var(X − Y) = Var(X) + Var(Y) — never subtract variances.",
    );
  }
  const mu = rng.pick([50, 60, 70]);
  const sigma = rng.pick([4, 5, 6, 8]);
  const z = rng.pick([1.5, 2, 2.5]);
  const x = mu + z * sigma;
  const variance = sigma * sigma;
  return mk(
    `X is normally distributed with mean ${mu}. The value x = ${num(x)} has z-score ${num(z)}. Find the variance σ² of X.`,
    String(variance),
    [String(sigma), num(x - mu), String(variance * 2)],
    [
      `Use z = (x − μ)/σ: ${num(z)} = (${num(x)} − ${mu}) ÷ σ = ${num(x - mu)} ÷ σ.`,
      `So σ = ${sigma}, and variance σ² = ${sigma}² = ${variance}.`,
    ],
    (k) => String(variance + k * 2),
    "Read carefully whether the question asks for standard deviation σ or variance σ².",
  );
};

const C11: SyllabusChapter = {
  n: 11,
  title: "Variance",
  term: 2,
  world: "clinic",
  sections: [
    { title: "Probability distribution functions", makers: [pdfVarianceMaker] },
    { title: "Expected value of a random experiment", makers: [expectedValueMaker] },
    { title: "The binomial probability distribution function", makers: [binomialVarMaker] },
    { title: "The Poisson probability distribution function", makers: [poissonVarMaker] },
    { title: "Normal distribution", makers: [normalVarMaker] },
  ],
};

export const FM3_PART2: SyllabusChapter[] = [C7, C8, C9, C10, C11];
