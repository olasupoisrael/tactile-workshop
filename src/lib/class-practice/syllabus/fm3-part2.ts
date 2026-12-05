// src/lib/class-practice/syllabus/fm3-part2.ts
// SSS 3 Further Mathematics, chapters 7–11 (Second Term), in the section order
// of New Further Mathematics Project 3 (contents page only). SabiMaths originals.
import type { BoardWorking } from "@/lib/past-questions/types";
import { fixed, frac, lead, lin, nonZero, num, round, signed, term } from "./helpers";
import { mk } from "./jss1";
import type { MadeQuestion, Maker, SyllabusChapter } from "./types";

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const nCr = (n: number, r: number) => Math.round(fact(n) / (fact(r) * fact(n - r)));

function withBoard(q: MadeQuestion, board: BoardWorking): MadeQuestion {
  return { ...q, board };
}

// ---------------- Chapter 7: Application of integration ----------------

const areaUnderCurve: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // ∫_a^b (3k x² + c) dx = [k x³ + cx]_a^b
    const k = rng.pick([1, 2]);
    const c = rng.int(1, 5);
    const lo = rng.pick([0, 1]);
    const hi = lo + rng.pick([2, 3]);
    const F = (x: number) => k * x ** 3 + c * x;
    const area = F(hi) - F(lo);
    const expr = `${lead(3 * k, "x²")}${term(c)}`;
    return mk(
      `Find the area bounded by the curve y = ${expr}, the x-axis, and the lines x = ${lo} and x = ${hi}.`,
      `${area} sq. units`,
      [
        `${F(hi) + F(lo) === area ? area + 4 : F(hi) + F(lo)} sq. units`,
        `${3 * k * (hi ** 2 - lo ** 2)} sq. units`,
        `${3 * k * (hi ** 3 - lo ** 3) + c * (hi - lo)} sq. units`,
      ],
      [
        `Area = ∫_${lo}^${hi} (${expr}) dx = [${lead(k, "x³")}${term(c, "x")}] from ${lo} to ${hi}.`,
        `Upper limit: ${F(hi)}. Lower limit: ${F(lo)}. Area = ${F(hi)} − ${F(lo)} = ${area} sq. units.`,
      ],
      (n) => `${area + n + 2} sq. units`,
      "For a curve above the x-axis, area = ∫ₐᵇ y dx: integrate first, then evaluate (upper − lower).",
    );
  }
  // Area enclosed between y = mx and y = x² (meets at x = 0 and x = m): ∫_0^m (mx − x²) dx = m³/6
  const m = rng.pick([3, 4, 6, 9]);
  const ans = frac(m ** 3, 6);
  const wrongHalf = frac(m ** 3, 3);
  const wrongSq = frac(m ** 3, 2);
  return mk(
    `Find the area enclosed between the line y = ${m}x and the curve y = x².`,
    `${ans} sq. units`,
    [`${wrongHalf} sq. units`, `${wrongSq} sq. units`, `${m * m} sq. units`],
    [
      `Find where they meet: x² = ${m}x gives x = 0 and x = ${m}.`,
      `On [0, ${m}], ${m}x ≥ x², so Area = ∫₀^${m} (${m}x − x²) dx = [${m}x²/2 − x³/3]₀^${m}.`,
      `= ${frac(m ** 3, 2)} − ${frac(m ** 3, 3)} = ${ans} sq. units.`,
    ],
    (n) => `${frac(m ** 3 + 6 * n, 6)} sq. units`,
    "Area between two curves = ∫(upper − lower) dx between their points of intersection.",
  );
};

const definiteIntegralProps: Maker = (rng) => {
  const mode = rng.int(0, 2);
  if (mode === 0) {
    // Split interval + reversed limits
    const a = rng.int(1, 3);
    const b = a + rng.int(2, 4);
    const c = b + rng.int(2, 4);
    const v1 = rng.int(3, 12);
    const v2 = rng.int(2, 10);
    const reverse = rng.int(0, 1) === 1;
    const ans = reverse ? -(v1 + v2) : v1 + v2;
    return mk(
      `Given ∫_${a}^${b} f(x) dx = ${v1} and ∫_${b}^${c} f(x) dx = ${v2}, find ${reverse ? `∫_${c}^${a}` : `∫_${a}^${c}`} f(x) dx.`,
      signed(ans),
      [signed(-ans), signed(v1 - v2), signed(v2 - v1)],
      [
        `By additivity, ∫_${a}^${c} f(x) dx = ∫_${a}^${b} f(x) dx + ∫_${b}^${c} f(x) dx = ${v1} + ${v2} = ${v1 + v2}.`,
        reverse ? `Reversing the limits changes the sign: ∫_${c}^${a} f(x) dx = −${v1 + v2}.` : `So the value is ${v1 + v2}.`,
      ],
      (k) => signed(ans + k + 2),
      "Swapping the upper and lower limits reverses the sign of a definite integral.",
    );
  }
  if (mode === 1) {
    // Linearity ∫ (p f(x) − q g(x)) dx
    const p = rng.pick([2, 3, 4]);
    const q = rng.pick([1, 2, 3]);
    const F = rng.int(2, 8);
    const G = rng.int(2, 7);
    const val = p * F - q * G;
    return mk(
      `If ∫₁^5 f(x) dx = ${F} and ∫₁^5 g(x) dx = ${G}, evaluate ∫₁^5 [${p}f(x) − ${q === 1 ? "" : q}g(x)] dx.`,
      signed(val),
      [signed(p * F + q * G), signed(F - G), signed(p * G - q * F)],
      [
        `By linearity, ∫[${p}f(x) − ${q === 1 ? "" : q}g(x)] dx = ${p}∫f(x) dx − ${q === 1 ? "" : q}∫g(x) dx.`,
        `= ${p}(${F}) − ${q}(${G}) = ${signed(val)}.`,
      ],
      (k) => signed(val + k + 3),
      "Constants pull outside the integral sign, and sums/differences split term by term.",
    );
  }
  // Odd vs even function on [−a, a]
  const a = rng.int(2, 6);
  const k = rng.pick([1, 2, 3, 5]);
  const odd = rng.int(0, 1) === 0;
  if (odd) {
    return mk(
      `Without expanding, evaluate ∫_(−${a})^${a} (${lead(k, "x³")} + ${a}x) dx.`,
      "0",
      [signed(2 * k * a ** 3), signed(k * a ** 4 / 2), signed(2 * a * a)],
      [
        `Check f(−x) = −f(x): every term has an odd power of x, so the integrand is an odd function.`,
        `Over any symmetric interval [−${a}, ${a}], the positive and negative areas cancel exactly to 0.`,
      ],
      (n) => signed(n * a),
      "Quick trick: ∫_(−a)^a (odd function) dx = 0 immediately!",
    );
  }
  const halfVal = rng.int(4, 15);
  return mk(
    `f(x) is an even function with ∫₀^${a} f(x) dx = ${halfVal}. Find ∫_(−${a})^${a} f(x) dx.`,
    String(2 * halfVal),
    ["0", String(halfVal), String(halfVal * a)],
    [
      `An even function satisfies f(−x) = f(x), so the graph is symmetric about the y-axis.`,
      `Therefore ∫_(−${a})^${a} f(x) dx = 2 × ∫₀^${a} f(x) dx = 2 × ${halfVal} = ${2 * halfVal}.`,
    ],
    (n) => String(2 * halfVal + n + 1),
    "On [−a, a]: odd functions integrate to 0; even functions double the integral on [0, a].",
  );
};

const kinematicsIntegration: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // v(t) = 3a t² + 2b t + c -> displacement from t = 0 to t = T
    const a = rng.pick([1, 2]);
    const b = rng.int(1, 3);
    const c = rng.int(1, 4);
    const T = rng.pick([2, 3]);
    const s = a * T ** 3 + b * T ** 2 + c * T;
    const vAtT = 3 * a * T ** 2 + 2 * b * T + c;
    return mk(
      `A particle moves with velocity v = ${3 * a}t² + ${2 * b}t + ${c} m/s. Find the distance covered between t = 0 s and t = ${T} s.`,
      `${s} m`,
      [`${vAtT} m`, `${vAtT * T} m`, `${a * T ** 3 + b * T ** 2} m`],
      [
        `Displacement s = ∫₀^${T} (${3 * a}t² + ${2 * b}t + ${c}) dt = [${lead(a, "t³")} + ${lead(b, "t²")} + ${c}t]₀^${T}.`,
        `At t = ${T}: ${a}(${T ** 3}) + ${b}(${T ** 2}) + ${c}(${T}) = ${s} m.`,
      ],
      (k) => `${s + k + 2} m`,
      "Acceleration → integrate → velocity → integrate → displacement.",
    );
  }
  // a(t) = 2k t + m, initial velocity u at t = 0 -> find v(T)
  const k = rng.pick([1, 2, 3]);
  const m = rng.int(1, 4);
  const u = rng.int(3, 10);
  const T = rng.pick([2, 3, 4]);
  const v = k * T ** 2 + m * T + u;
  return mk(
    `A particle starts at t = 0 with velocity ${u} m/s and has acceleration a = ${2 * k}t + ${m} m/s². Find its velocity at t = ${T} s.`,
    `${v} m/s`,
    [`${k * T ** 2 + m * T} m/s`, `${2 * k * T + m + u} m/s`, `${2 * k * T + m} m/s`],
    [
      `Integrate acceleration: v(t) = ∫(${2 * k}t + ${m}) dt = ${lead(k, "t²")} + ${m}t + c.`,
      `At t = 0, v = ${u}, so c = ${u}.`,
      `At t = ${T}: v = ${k}(${T ** 2}) + ${m}(${T}) + ${u} = ${v} m/s.`,
    ],
    (n) => `${v + n + 2} m/s`,
    "Never drop the constant of integration in kinematics: when t = 0, c is the initial velocity u.",
  );
};

const volumeRevolution: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // Rotate y = kx from x = 0 to x = b about x-axis: V = π k² b³ / 3
    const k = rng.pick([1, 2, 3]);
    const b = rng.pick([3, 6]);
    const vol = (k * k * b ** 3) / 3;
    const forgotSq = (k * b ** 2) / 2;
    return mk(
      `The region under y = ${k === 1 ? "x" : `${k}x`} from x = 0 to x = ${b} is rotated completely about the x-axis. Find the volume of the solid formed.`,
      `${vol}π`,
      [`${vol}`, `${num(forgotSq)}π`, `${k * k * b ** 3}π`],
      [
        `Volume about the x-axis is V = π ∫₀^${b} y² dx = π ∫₀^${b} ${k * k === 1 ? "x²" : `${k * k}x²`} dx.`,
        `= π [${k * k === 1 ? "x³/3" : `${k * k}x³/3`}]₀^${b} = ${vol}π.`,
      ],
      (n) => `${vol + 3 * n}π`,
      "Always square y FIRST, then integrate, and keep the factor π: V = π ∫ y² dx.",
    );
  }
  // Rotate y = √(2a x + c) from x = 0 to x = b about x-axis: V = π (a b² + c b)
  const a = rng.pick([1, 2, 3]);
  const c = rng.int(1, 5);
  const b = rng.pick([2, 3, 4]);
  const vol = a * b * b + c * b;
  return mk(
    `The region bounded by y = √(${2 * a}x + ${c}), the x-axis, x = 0 and x = ${b} is rotated 360° about the x-axis. Find the volume.`,
    `${vol}π`,
    [`${vol}`, `${2 * a * b + c}π`, `${2 * a * b * b + c * b}π`],
    [
      `y² = ${2 * a}x + ${c}, so V = π ∫₀^${b} (${2 * a}x + ${c}) dx.`,
      `= π [${lead(a, "x²")} + ${c}x]₀^${b} = π(${a * b * b} + ${c * b}) = ${vol}π.`,
    ],
    (n) => `${vol + n + 1}π`,
    "When y has a square root, squaring y inside V = π ∫ y² dx removes the root cleanly!",
  );
};

const trapezoidalRule: Maker = (rng) => {
  const h = rng.pick([1, 2]);
  const y0 = rng.int(1, 5);
  const y1 = rng.int(2, 7);
  const y2 = rng.int(3, 9);
  const y3 = rng.int(2, 8);
  const y4 = rng.int(1, 6);
  const ends = y0 + y4;
  const mids = y1 + y2 + y3;
  const sum = ends + 2 * mids;
  const ans = num((h * sum) / 2);
  const noFactor2 = num((h * (ends + mids)) / 2);
  const wrongDiv = num((h * sum) / 3);
  const allDouble = num(h * (ends + mids));
  return withBoard(
    mk(
      `Use the trapezoidal rule with 4 equal strips (h = ${h}) to approximate ∫ y dx from the ordinates y = ${y0}, ${y1}, ${y2}, ${y3}, ${y4}.`,
      ans,
      [noFactor2, wrongDiv, allDouble].filter((x) => x !== ans),
      [
        `Trapezoidal rule: Area ≈ (h/2) [(y₀ + y₄) + 2(y₁ + y₂ + y₃)].`,
        `Ends: ${y0} + ${y4} = ${ends}. Middle sum: ${y1} + ${y2} + ${y3} = ${mids}.`,
        `Area ≈ (${h}/2) × (${ends} + 2 × ${mids}) = (${h}/2) × ${sum} = ${ans}.`,
      ],
      (k) => num((h * sum) / 2 + k),
      "Trapezoidal weights are 1, 2, 2, …, 2, 1 — only the first and last ordinates are NOT doubled.",
    ),
    {
      kind: "table",
      headers: ["Ordinate", "y", "Weight", "Weight × y"],
      rows: [
        { c: ["y₀", String(y0), "1", String(y0)] },
        { c: ["y₁", String(y1), "2", String(2 * y1)] },
        { c: ["y₂", String(y2), "2", String(2 * y2)] },
        { c: ["y₃", String(y3), "2", String(2 * y3)] },
        { c: ["y₄", String(y4), "1", String(y4)] },
        { c: ["Total × h/2", `h = ${h}`, `Sum = ${sum}`, ans], line: true, answer: true },
      ],
    },
  );
};

const simpsonsRule: Maker = (rng) => {
  const h = rng.pick([1, 3]);
  const y0 = rng.int(1, 5);
  const y1 = rng.int(2, 7);
  const y2 = rng.int(3, 9);
  const y3 = rng.int(2, 7);
  const y4 = rng.int(1, 5);
  const sum = y0 + y4 + 4 * (y1 + y3) + 2 * y2;
  const swapped = y0 + y4 + 2 * (y1 + y3) + 4 * y2;
  const ans = frac(h * sum, 3);
  const swapAns = frac(h * swapped, 3);
  const trapAns = frac(h * (y0 + y4 + 2 * (y1 + y2 + y3)), 2);
  return withBoard(
    mk(
      `Use Simpson's rule with 4 strips (h = ${h}) to approximate ∫ y dx from y = ${y0}, ${y1}, ${y2}, ${y3}, ${y4}.`,
      ans,
      [swapAns, trapAns, frac(h * sum, 2)].filter((x) => x !== ans),
      [
        `Simpson's rule: Area ≈ (h/3)[(y₀ + y₄) + 4(y₁ + y₃) + 2y₂].`,
        `Weighted sum = (${y0} + ${y4}) + 4(${y1} + ${y3}) + 2(${y2}) = ${sum}.`,
        `Multiply by h/3 = ${h}/3: ${ans}.`,
      ],
      (k) => frac(h * sum + 3 * k, 3),
      "Simpson's multipliers are 1, 4, 2, 4, …, 4, 1 (requires an EVEN number of strips, divided by 3).",
    ),
    {
      kind: "table",
      headers: ["Ordinate", "y", "Mult", "Product"],
      rows: [
        { c: ["y₀", String(y0), "1", String(y0)] },
        { c: ["y₁", String(y1), "4", String(4 * y1)] },
        { c: ["y₂", String(y2), "2", String(2 * y2)] },
        { c: ["y₃", String(y3), "4", String(4 * y3)] },
        { c: ["y₄", String(y4), "1", String(y4)] },
        { c: ["Total × h/3", `h = ${h}`, `Sum = ${sum}`, ans], line: true, answer: true },
      ],
    },
  );
};

const C7: SyllabusChapter = {
  n: 7,
  title: "Application of integration",
  term: 2,
  world: "football",
  sections: [
    { title: "The area under a curve", makers: [areaUnderCurve] },
    { title: "Properties of definite integral", makers: [definiteIntegralProps] },
    { title: "Application to kinematics", makers: [kinematicsIntegration] },
    { title: "Volume of solid of revolution", makers: [volumeRevolution] },
    { title: "Approximate integration", makers: [trapezoidalRule, simpsonsRule] },
  ],
};

// ---------------- Chapter 8: Conic sections ----------------

const parabolaFeatures: Maker = (rng) => {
  const mode = rng.int(0, 2);
  const a = rng.int(2, 8);
  if (mode === 0) {
    return mk(
      `Find the focus and directrix of the parabola y² = ${4 * a}x.`,
      `Focus (${a}, 0), directrix x = −${a}`,
      [
        `Focus (${4 * a}, 0), directrix x = −${4 * a}`,
        `Focus (0, ${a}), directrix y = −${a}`,
        `Focus (−${a}, 0), directrix x = ${a}`,
      ],
      [
        `Match y² = ${4 * a}x with standard form y² = 4ax: 4a = ${4 * a}, so a = ${a}.`,
        `Focus is (a, 0) = (${a}, 0) and directrix is x = −a, i.e. x = −${a}.`,
      ],
      (k) => `Focus (${a + k}, 0), directrix x = −${a + k}`,
      "Divide the coefficient of x by 4 to get a; the focus is (a, 0) and the latus rectum has length 4a.",
    );
  }
  if (mode === 1) {
    // Shifted vertex (y - k)² = 4a(x - h)
    const h = nonZero(rng, -4, 5);
    const k = nonZero(rng, -4, 5);
    const aSmall = rng.int(1, 5);
    const yPart = k > 0 ? `(y − ${k})²` : `(y + ${Math.abs(k)})²`;
    const xPart = h > 0 ? `(x − ${h})` : `(x + ${Math.abs(h)})`;
    return mk(
      `Find the focus of the parabola ${yPart} = ${4 * aSmall}${xPart}.`,
      `(${signed(h + aSmall)}, ${signed(k)})`,
      [`(${signed(h)}, ${signed(k)})`, `(${signed(h - aSmall)}, ${signed(k)})`, `(${signed(h)}, ${signed(k + aSmall)})`],
      [
        `Vertex is (${signed(h)}, ${signed(k)}) and 4a = ${4 * aSmall}, so a = ${aSmall}.`,
        `Shift the focus (a, 0) by the vertex: (${signed(h)} + ${aSmall}, ${signed(k)}) = (${signed(h + aSmall)}, ${signed(k)}).`,
      ],
      (n) => `(${signed(h + aSmall + n)}, ${signed(k)})`,
      "For (y − k)² = 4a(x − h): vertex (h, k), focus (h + a, k), directrix x = h − a.",
    );
  }
  // Tangent to y² = 4ax at (at², 2at): ty = x + at²
  const t = rng.pick([1, 2, 3]);
  const aSmall = rng.pick([1, 2, 3]);
  const px = aSmall * t * t;
  const py = 2 * aSmall * t;
  const ans = `${t === 1 ? "" : t}y = x + ${px}`;
  return mk(
    `Find the equation of the tangent to the parabola y² = ${4 * aSmall}x at the point (${px}, ${py}).`,
    ans,
    [`${t === 1 ? "" : t}y = x − ${px}`, `y = ${t}x + ${px}`, `${py}y = ${2 * aSmall}x − ${px}`],
    [
      `Differentiate y² = ${4 * aSmall}x: 2y(dy/dx) = ${4 * aSmall}, so gradient m = ${2 * aSmall}/${py} = 1/${t}.`,
      `Line through (${px}, ${py}) with gradient 1/${t}: ${t === 1 ? "" : t}(y − ${py}) = x − ${px}, which simplifies to ${ans}.`,
    ],
    (n) => `${t === 1 ? "" : t}y = x + ${px + n + 1}`,
    "At (at², 2at) on y² = 4ax, the tangent is always ty = x + at².",
  );
};

const ellipseFeatures: Maker = (rng) => {
  const triples: readonly [number, number, number][] = [
    [5, 4, 3],
    [5, 3, 4],
    [10, 8, 6],
    [10, 6, 8],
    [13, 12, 5],
    [13, 5, 12],
    [15, 12, 9],
    [17, 15, 8],
    [25, 24, 7],
  ];
  const [a, b, c] = rng.pick(triples);
  const kind = rng.int(0, 2);
  if (kind === 0) {
    return mk(
      `Find the foci of the ellipse x²/${a * a} + y²/${b * b} = 1.`,
      `(±${c}, 0)`,
      [`(±${a}, 0)`, `(±${b}, 0)`, `(0, ±${c})`],
      [
        `Here a² = ${a * a} and b² = ${b * b} (a > b, so major axis is along the x-axis).`,
        `c² = a² − b² = ${a * a} − ${b * b} = ${c * c}, so c = ${c} and the foci are (±${c}, 0).`,
      ],
      (k) => `(±${c + k}, 0)`,
      "Ellipse: c² = a² − b² (MINUS). Hyperbola: c² = a² + b² (PLUS).",
    );
  }
  if (kind === 1) {
    const e = frac(c, a);
    return mk(
      `Find the eccentricity e of the ellipse x²/${a * a} + y²/${b * b} = 1.`,
      e,
      [frac(b, a), frac(c, b), frac(a, c)].filter((x) => x !== e),
      [
        `a = ${a}, b = ${b}, and c = √(a² − b²) = √${c * c} = ${c}.`,
        `Eccentricity e = c/a = ${c}/${a} = ${e}.`,
      ],
      (k) => frac(c + k, a + 1),
      "For every ellipse, 0 < e < 1 (because c < a).",
    );
  }
  const lr = frac(2 * b * b, a);
  return mk(
    `Find the length of the latus rectum of the ellipse x²/${a * a} + y²/${b * b} = 1.`,
    lr,
    [frac(b * b, a), frac(2 * a * a, b), String(2 * b)].filter((x) => x !== lr),
    [
      `a = ${a} and b = ${b}.`,
      `Length of latus rectum = 2b² ÷ a = ${2 * b * b} ÷ ${a} = ${lr}.`,
    ],
    (k) => frac(2 * b * b + k, a),
    "Latus rectum of an ellipse (and hyperbola) is 2b²/a.",
  );
};

const hyperbolaFeatures: Maker = (rng) => {
  const triples: readonly [number, number, number][] = [
    [3, 4, 5],
    [4, 3, 5],
    [5, 12, 13],
    [12, 5, 13],
    [6, 8, 10],
    [8, 6, 10],
    [8, 15, 17],
    [15, 8, 17],
  ];
  const [a, b, c] = rng.pick(triples);
  const kind = rng.int(0, 2);
  if (kind === 0) {
    return mk(
      `Find the foci of the hyperbola x²/${a * a} − y²/${b * b} = 1.`,
      `(±${c}, 0)`,
      [`(±${a}, 0)`, `(±${b}, 0)`, `(0, ±${c})`],
      [
        `a² = ${a * a} and b² = ${b * b}.`,
        `For a hyperbola, c² = a² + b² = ${a * a} + ${b * b} = ${c * c}, so c = ${c} and foci are (±${c}, 0).`,
      ],
      (k) => `(±${c + k}, 0)`,
      "Notice the minus sign in the equation gives a PLUS sign in c² = a² + b², so foci sit outside the vertices.",
    );
  }
  if (kind === 1) {
    const e = frac(c, a);
    return mk(
      `Find the eccentricity e of the hyperbola x²/${a * a} − y²/${b * b} = 1.`,
      e,
      [frac(a, c), frac(b, a), frac(c, b)].filter((x) => x !== e),
      [
        `c = √(a² + b²) = √(${a * a} + ${b * b}) = ${c}.`,
        `Eccentricity e = c/a = ${c}/${a} = ${e}.`,
      ],
      (k) => frac(c + k, a),
      "For every hyperbola, e > 1 (and for a rectangular hyperbola where a = b, e = √2).",
    );
  }
  const slope = frac(b, a);
  const flipSlope = frac(a, b);
  return mk(
    `Find the equations of the asymptotes of the hyperbola x²/${a * a} − y²/${b * b} = 1.`,
    `y = ±(${slope})x`,
    [`y = ±(${flipSlope})x`, `y = ±(${frac(c, a)})x`, `x = ±${a}`],
    [
      `Replace the 1 on the right by 0: x²/${a * a} − y²/${b * b} = 0.`,
      `y² = (${b * b}/${a * a})x², so y = ±(${slope})x.`,
    ],
    (k) => `y = ±(${frac(b + k, a)})x`,
    "Quick trick for asymptotes: set the right-hand side of x²/a² − y²/b² = 1 to 0 and solve for y.",
  );
};

const C8: SyllabusChapter = {
  n: 8,
  title: "Conic sections",
  term: 2,
  world: "motor-park",
  sections: [
    { title: "The parabola", makers: [parabolaFeatures] },
    { title: "The ellipse", makers: [ellipseFeatures] },
    { title: "The hyperbola", makers: [hyperbolaFeatures] },
  ],
};

// ---------------- Chapter 9: Correlation and regression ----------------

const bivariateDataMaker: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const xBar = rng.int(3, 8);
    const yBar = rng.int(5, 14);
    const xs = [xBar - 2, xBar - 1, xBar + 1, xBar + 2];
    const ys = [yBar - 3, yBar - 1, yBar + 1, yBar + 3];
    const pairs = xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ");
    return mk(
      `Four bivariate observations are ${pairs}. Find the mean point (x̄, ȳ) through which the regression line must pass.`,
      `(${xBar}, ${yBar})`,
      [`(${yBar}, ${xBar})`, `(${xBar * 4}, ${yBar * 4})`, `(${xBar + 1}, ${yBar - 1})`],
      [
        `x̄ = (${xs.join(" + ")}) ÷ 4 = ${xBar * 4} ÷ 4 = ${xBar}.`,
        `ȳ = (${ys.join(" + ")}) ÷ 4 = ${yBar * 4} ÷ 4 = ${yBar}.`,
        `Every least-squares regression line passes through (x̄, ȳ) = (${xBar}, ${yBar}).`,
      ],
      (k) => `(${xBar + k}, ${yBar + k})`,
      "Bivariate data pairs two variables (x, y); the centroid (x̄, ȳ) always lies on both regression lines.",
    );
  }
  const slope = rng.pick([2, 3, -2, -3]);
  const c = rng.int(4, 15);
  const xs = [1, 2, 3, 4];
  const ys = xs.map((x) => slope * x + c);
  const pos = slope > 0;
  return mk(
    `As x takes values 1, 2, 3, 4, y takes values ${ys.join(", ")}. What kind of linear correlation exists between x and y?`,
    pos ? "Perfect positive correlation (r = +1)" : "Perfect negative correlation (r = −1)",
    [
      pos ? "Perfect negative correlation (r = −1)" : "Perfect positive correlation (r = +1)",
      "Zero correlation (r = 0)",
      "Weak nonlinear correlation",
    ],
    [
      `Each unit step in x changes y by a constant ${signed(slope)}.`,
      `All points lie on one straight line with ${pos ? "positive" : "negative"} gradient, so r = ${pos ? "+1" : "−1"}.`,
    ],
    (k) => `Correlation r = ${k + 2}`,
    "Positive correlation: y rises as x rises. Negative correlation: y falls as x rises.",
  );
};

const regressionLineMaker: Maker = (rng) => {
  const b = rng.pick([2, 3, -2, -1, 4]);
  const xBar = rng.int(2, 7);
  const yBar = rng.int(6, 18);
  const a = yBar - b * xBar;
  const sxx = rng.pick([10, 12, 15, 20]);
  const sxy = b * sxx;
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const eq = `y = ${lin(b, a)}`;
    const wrongA = `y = ${lin(b, yBar + b * xBar)}`;
    const swapped = `y = ${lin(a === 0 ? 1 : a, b)}`;
    return withBoard(
      mk(
        `For a bivariate dataset, x̄ = ${xBar}, ȳ = ${yBar}, Sₓₓ = ${sxx} and Sₓᵧ = ${signed(sxy)}. Find the regression line of y on x.`,
        eq,
        [wrongA, swapped, `y = ${lin(b, yBar)}`].filter((x) => x !== eq),
        [
          `Gradient b = Sₓᵧ ÷ Sₓₓ = ${signed(sxy)} ÷ ${sxx} = ${signed(b)}.`,
          `Intercept a = ȳ − bx̄ = ${yBar} − (${signed(b)})(${xBar}) = ${signed(a)}.`,
          `Regression line: ${eq}.`,
        ],
        (k) => `y = ${lin(b, a + k + 1)}`,
        "Compute b = Sₓᵧ/Sₓₓ first, then pin the line through (x̄, ȳ) using a = ȳ − bx̄.",
      ),
      {
        kind: "table",
        headers: ["Quantity", "Formula", "Value"],
        rows: [
          { c: ["Slope b", `Sₓᵧ ÷ Sₓₓ = ${signed(sxy)} ÷ ${sxx}`, signed(b)] },
          { c: ["Intercept a", `ȳ − bx̄ = ${yBar} − (${signed(b)})(${xBar})`, signed(a)] },
          { c: ["Line y on x", "y = a + bx", eq], line: true, answer: true },
        ],
      },
    );
  }
  const xPred = xBar + rng.pick([2, 3, 4]);
  const yPred = a + b * xPred;
  return mk(
    `The regression line of y on x is y = ${lin(b, a)}. Estimate y when x = ${xPred}.`,
    signed(yPred),
    [signed(a - b * xPred), signed(b * xPred), signed(yPred + b)],
    [`Substitute x = ${xPred} into y = ${lin(b, a)}.`, `y = ${signed(b)}(${xPred})${term(a)} = ${signed(yPred)}.`],
    (k) => signed(yPred + k + 2),
    "Use the regression line of y on x to predict y from x — never the x on y line.",
  );
};

const pearsonR: Maker = (rng) => {
  const presets: readonly [number, number, number, string][] = [
    [16, 25, 16, "0.8"],
    [16, 25, -16, "−0.8"],
    [25, 16, 15, "0.75"],
    [25, 16, -12, "−0.6"],
    [9, 16, 6, "0.5"],
    [9, 25, -12, "−0.8"],
    [36, 25, 27, "0.9"],
    [16, 100, 24, "0.6"],
    [25, 4, -7, "−0.7"],
  ];
  const [sxx, syy, sxy, ans] = rng.pick(presets);
  const denom = Math.sqrt(sxx * syy);
  const forgotRoot = fixed(sxy / (sxx * syy), 3);
  const flipped = ans.startsWith("−") ? ans.slice(1) : `−${ans}`;
  const wrongDiv = num(round(sxy / sxx, 2));
  return mk(
    `For a set of paired measurements, Sₓₓ = ${sxx}, Sᵧᵧ = ${syy} and Sₓᵧ = ${signed(sxy)}. Find Pearson's product-moment correlation coefficient r.`,
    ans,
    [flipped, forgotRoot, wrongDiv].filter((x) => x !== ans),
    [
      `r = Sₓᵧ ÷ √(Sₓₓ Sᵧᵧ) = ${signed(sxy)} ÷ √(${sxx} × ${syy}).`,
      `√(${sxx * syy}) = ${denom}, so r = ${signed(sxy)} ÷ ${denom} = ${ans}.`,
    ],
    (k) => num(round(Number(ans.replace("−", "-")) + 0.05 * k, 2)),
    "Pearson's r always lies between −1 and +1; if you get |r| > 1, you forgot the square root in the denominator!",
  );
};

const spearmanRank: Maker = (rng) => {
  // 5 items: n(n² - 1) = 120, so 6 Σd² / 120 = Σd² / 20 (clean decimal!)
  const perms: readonly (readonly [number, number, number, number, number])[] = [
    [1, 2, 4, 3, 5], // Σd² = 2 -> r = 0.9
    [1, 3, 2, 5, 4], // Σd² = 4 -> r = 0.8
    [2, 1, 4, 3, 5], // Σd² = 4 -> r = 0.8
    [2, 3, 1, 4, 5], // Σd² = 6 -> r = 0.7
    [1, 4, 3, 2, 5], // Σd² = 8 -> r = 0.6
    [3, 1, 2, 5, 4], // Σd² = 8 -> r = 0.6
    [3, 2, 1, 5, 4], // Σd² = 10 -> r = 0.5
    [5, 4, 2, 3, 1], // Σd² = 38 -> r = -0.9
    [5, 3, 4, 1, 2], // Σd² = 36 -> r = -0.8
    [4, 5, 3, 2, 1], // Σd² = 36 -> r = -0.8
  ];
  const rx = [1, 2, 3, 4, 5];
  const ry = rng.pick(perms);
  const ds = rx.map((x, i) => x - ry[i]);
  const d2s = ds.map((d) => d * d);
  const sumD2 = d2s.reduce((a, b) => a + b, 0);
  const r = round(1 - (6 * sumD2) / 120, 2);
  const ans = signed(num(r));
  const forgotOneMinus = num(round((6 * sumD2) / 120, 2));
  const forgotSix = num(round(1 - sumD2 / 120, 2));
  return withBoard(
    mk(
      `Five students are ranked in Maths as (1, 2, 3, 4, 5) and in Physics as (${ry.join(", ")}). Find Spearman's rank correlation coefficient rₛ.`,
      ans,
      [forgotOneMinus, forgotSix, signed(num(-r))].filter((x) => x !== ans),
      [
        `Differences d = Rₓ − Rᵧ: ${ds.map(signed).join(", ")} (check: Σd = 0).`,
        `Squares d²: ${d2s.join(", ")}, giving Σd² = ${sumD2}.`,
        `rₛ = 1 − 6Σd² ÷ [n(n² − 1)] = 1 − (6 × ${sumD2}) ÷ 120 = 1 − ${forgotOneMinus} = ${ans}.`,
      ],
      (k) => signed(num(round(r - 0.1 * k, 2))),
      "Check your d column before squaring: Σd must ALWAYS equal 0.",
    ),
    {
      kind: "table",
      headers: ["Rank X", "Rank Y", "d = X − Y", "d²"],
      rows: [
        ...rx.map((x, i) => ({ c: [String(x), String(ry[i]), signed(ds[i]), String(d2s[i])] })),
        { c: ["Total", "n = 5", "Σd = 0", `Σd² = ${sumD2}`], line: true, answer: true },
      ],
      note: `rₛ = 1 − 6(${sumD2}) ÷ [5(24)] = ${ans}.`,
    },
  );
};

const tiedRanks: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // Tied rank average
    const pos = rng.int(2, 6);
    const count = rng.pick([2, 3]);
    const avg = count === 2 ? `${pos}.5` : String(pos + 1);
    const span = count === 2 ? `${pos} and ${pos + 1}` : `${pos}, ${pos + 1} and ${pos + 2}`;
    return mk(
      `When ranking test scores from highest to lowest, ${count} identical scores share positions ${span}. What rank should each tied score be given?`,
      avg,
      [String(pos), String(pos + count - 1), `${pos + count}`].filter((x) => x !== avg),
      [
        `Tied values share the average of the positions they occupy.`,
        count === 2
          ? `Average of ${pos} and ${pos + 1} = (${pos} + ${pos + 1}) ÷ 2 = ${avg}.`
          : `Average of ${pos}, ${pos + 1} and ${pos + 2} = ${avg}.`,
      ],
      (k) => `${pos + k}.5`,
      "Always assign tied items the mean of their rank positions, then jump to the next unused rank.",
    );
  }
  // Tie correction m(m² - 1)/12
  const m = rng.pick([2, 3, 4, 5]);
  const corr = frac(m * (m * m - 1), 12);
  return mk(
    `In Spearman's rank correlation with ties, ${m} observations tie for the same value. Find the tie correction m(m² − 1) ÷ 12 added to Σd².`,
    corr,
    [frac(m * (m - 1), 12), frac(m * (m * m - 1), 6), String(m)].filter((x) => x !== corr),
    [
      `Each group of m tied scores adds m(m² − 1) ÷ 12 to Σd².`,
      `For m = ${m}: ${m}(${m * m} − 1) ÷ 12 = ${m * (m * m - 1)} ÷ 12 = ${corr}.`,
    ],
    (k) => frac(m * (m * m - 1) + 6 * k, 12),
    "Memorise the quick tie adjustments: m = 2 adds 1/2; m = 3 adds 2; m = 4 adds 5.",
  );
};

const C9: SyllabusChapter = {
  n: 9,
  title: "Correlation and regression",
  term: 2,
  world: "clinic",
  sections: [
    { title: "Bivariate data", makers: [bivariateDataMaker] },
    { title: "Scatter diagram and regression line", makers: [regressionLineMaker] },
    { title: "Correlation coefficient", makers: [pearsonR] },
    { title: "Rank correlation", makers: [spearmanRank] },
    { title: "Data with tied ranks", makers: [tiedRanks] },
  ],
};

// ---------------- Chapter 10: Probability distributions ----------------

const discreteProbTable: Maker = (rng) => {
  const c1 = rng.int(1, 3);
  const c2 = rng.int(1, 4);
  const c3 = rng.int(2, 5);
  const c4 = rng.int(1, 3);
  const total = c1 + c2 + c3 + c4;
  const askK = rng.int(0, 1) === 0;
  const ans = askK ? frac(1, total) : frac(c3 + c4, total);
  return withBoard(
    mk(
      `A discrete random variable X takes values 1, 2, 3, 4 with probabilities ${c1}k, ${c2}k, ${c3}k, ${c4}k. Find ${askK ? "the constant k" : "P(X ≥ 3)"}.`,
      ans,
      askK
        ? [frac(1, total - 1), String(total), frac(1, 4)].filter((x) => x !== ans)
        : [frac(c4, total), frac(c1 + c2, total), frac(c3, total)].filter((x) => x !== ans),
      [
        `Probabilities must sum to 1: (${c1} + ${c2} + ${c3} + ${c4})k = ${total}k = 1, so k = 1/${total}.`,
        askK ? `Thus k = ${ans}.` : `P(X ≥ 3) = P(X = 3) + P(X = 4) = (${c3} + ${c4})k = ${c3 + c4}/${total} = ${ans}.`,
      ],
      (n) => frac(n + 1, total + 1),
      "For every valid probability distribution: every P(x) ≥ 0 and ΣP(x) = 1.",
    ),
    {
      kind: "table",
      layout: "place",
      headers: ["x", "1", "2", "3", "4", "Sum"],
      rows: [
        { c: ["P(X = x)", `${c1}k`, `${c2}k`, `${c3}k`, `${c4}k`, `${total}k = 1`], answer: true },
      ],
    },
  );
};

const binomialProb: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const n = rng.pick([3, 4, 5]);
    const r = rng.int(1, n - 1);
    const pChoice = rng.pick([
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 3],
    ] as const);
    const [pNum, pDen] = pChoice;
    const qNum = pDen - pNum;
    const comb = nCr(n, r);
    const numVal = comb * pNum ** r * qNum ** (n - r);
    const denVal = pDen ** n;
    const ans = frac(numVal, denVal);
    const forgotComb = frac(pNum ** r * qNum ** (n - r), denVal);
    const swappedPQ = frac(comb * qNum ** r * pNum ** (n - r), denVal);
    return mk(
      `X follows a binomial distribution with n = ${n} and p = ${pNum}/${pDen}. Find P(X = ${r}).`,
      ans,
      [forgotComb, swappedPQ, frac(r, n)].filter((x) => x !== ans),
      [
        `P(X = r) = ⁿCᵣ pʳ qⁿ⁻ʳ with q = 1 − ${pNum}/${pDen} = ${qNum}/${pDen}.`,
        `^${n}C_${r} = ${comb}. Multiply: ${comb} × (${pNum}/${pDen})${r === 1 ? "" : `^${r}`} × (${qNum}/${pDen})${n - r === 1 ? "" : `^${n - r}`} = ${ans}.`,
      ],
      (k) => frac(numVal + k, denVal),
      "Never leave out the ⁿCᵣ factor — it counts all the orders in which r successes can happen.",
    );
  }
  const n = rng.pick([3, 4]);
  const pDen = rng.pick([2, 3, 4]);
  const qNum = pDen - 1;
  const zeroNum = qNum ** n;
  const den = pDen ** n;
  const ans = frac(den - zeroNum, den);
  return mk(
    `In ${n} independent trials, the probability of success on each trial is 1/${pDen}. Find P(at least 1 success).`,
    ans,
    [frac(zeroNum, den), frac(1, den), frac(n, pDen)].filter((x) => x !== ans),
    [
      `Use the complement: P(at least 1) = 1 − P(0 successes).`,
      `P(0) = (${qNum}/${pDen})^${n} = ${zeroNum}/${den}, so P(at least 1) = 1 − ${zeroNum}/${den} = ${ans}.`,
    ],
    (k) => frac(den - zeroNum - k, den),
    "Quick trick: “at least one” is almost always fastest via 1 − P(none).",
  );
};

const poissonProb: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const lam = rng.pick([2, 3, 4, 5]);
    const r = rng.pick([0, 1, 2, 3]);
    const coef = frac(lam ** r, fact(r));
    const ans = coef === "1" ? `e^(−${lam})` : `(${coef})e^(−${lam})`;
    const forgotFact = r >= 2 ? `${lam ** r}e^(−${lam})` : `${lam * 2}e^(−${lam})`;
    const wrongSign = coef === "1" ? `e^${lam}` : `(${coef})e^${lam}`;
    return mk(
      `X follows a Poisson distribution with mean λ = ${lam}. Express P(X = ${r}) in terms of e^(−${lam}).`,
      ans,
      [forgotFact, wrongSign, `(${frac(lam, Math.max(1, r))})e^(−${lam})`].filter((x) => x !== ans),
      [
        `P(X = r) = e^(−λ) λʳ ÷ r!.`,
        `Put λ = ${lam} and r = ${r}: e^(−${lam}) × ${lam}^${r} ÷ ${r}! = ${ans}.`,
      ],
      (k) => `(${frac(lam ** r + k, Math.max(1, fact(r)))})e^(−${lam})`,
      "Poisson formula: e^(−λ) λʳ / r! — remember 0! = 1, so P(X = 0) = e^(−λ).",
    );
  }
  // Poisson approximation to binomial
  const n = rng.pick([100, 150, 200, 250]);
  const pPct = rng.pick([1, 2, 3]);
  const p = pPct / 100;
  const lam = num(n * p);
  return mk(
    `A factory makes ${n} bulbs and each has probability ${p} of being faulty. Using the Poisson approximation to the binomial, what is the parameter λ?`,
    lam,
    [num(n * (1 - p)), num(p), num(n / pPct)].filter((x) => x !== lam),
    [
      `When n is large and p is small, B(n, p) is approximated by Poisson(λ) with λ = np.`,
      `λ = ${n} × ${p} = ${lam}.`,
    ],
    (k) => num(n * p + k),
    "Poisson approximates Binomial when n is large and p is small, setting λ = np.",
  );
};

const normalSymmetry: Maker = (rng) => {
  const table: readonly [string, number][] = [
    ["1.0", 0.8413],
    ["1.2", 0.8849],
    ["1.5", 0.9332],
    ["1.64", 0.9495],
    ["1.96", 0.975],
    ["2.0", 0.9772],
  ];
  const [zStr, phi] = rng.pick(table);
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const ans = fixed(1 - phi, 4);
    return mk(
      `For the standard normal variable Z, Φ(${zStr}) = P(Z < ${zStr}) = ${fixed(phi, 4)}. Find P(Z > ${zStr}).`,
      ans,
      [fixed(phi, 4), fixed(phi - 0.5, 4), fixed(2 * phi - 1, 4)],
      [
        `Total area under the standard normal curve is 1.`,
        `P(Z > ${zStr}) = 1 − P(Z < ${zStr}) = 1 − ${fixed(phi, 4)} = ${ans}.`,
      ],
      (k) => fixed(1 - phi + 0.01 * k, 4),
      "The table gives left-tail area Φ(z) = P(Z < z); for a right tail, subtract from 1.",
    );
  }
  if (kind === 1) {
    const ans = fixed(1 - phi, 4);
    return mk(
      `Given Φ(${zStr}) = ${fixed(phi, 4)}, find P(Z < −${zStr}).`,
      ans,
      [fixed(phi, 4), `−${fixed(phi, 4)}`, fixed(phi - 0.5, 4)],
      [
        `By symmetry about 0, the left tail below −${zStr} equals the right tail above +${zStr}.`,
        `P(Z < −${zStr}) = 1 − Φ(${zStr}) = 1 − ${fixed(phi, 4)} = ${ans}.`,
      ],
      (k) => fixed(1 - phi + 0.02 * k, 4),
      "Symmetry rule: Φ(−z) = 1 − Φ(z). A probability is never negative!",
    );
  }
  const ans = fixed(2 * phi - 1, 4);
  return mk(
    `Given Φ(${zStr}) = ${fixed(phi, 4)}, find P(−${zStr} < Z < ${zStr}).`,
    ans,
    [fixed(phi, 4), fixed(1 - phi, 4), fixed(phi - 0.5, 4)],
    [
      `P(−z < Z < z) = Φ(z) − Φ(−z) = Φ(z) − (1 − Φ(z)) = 2Φ(z) − 1.`,
      `2(${fixed(phi, 4)}) − 1 = ${ans}.`,
    ],
    (k) => fixed(2 * phi - 1 - 0.02 * k, 4),
    "Symmetric central band: P(−z < Z < z) = 2Φ(z) − 1.",
  );
};

const zScoreConvert: Maker = (rng) => {
  const mu = rng.pick([50, 60, 65, 70, 75, 80]);
  const sd = rng.pick([4, 5, 8, 10]);
  const z = rng.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5]);
  const x = mu + z * sd;
  const forward = rng.int(0, 1) === 0;
  if (forward) {
    return mk(
      `Exam marks are normally distributed with mean μ = ${mu} and standard deviation σ = ${sd}. Find the z-score of a mark of ${num(x)}.`,
      signed(num(z)),
      [signed(num(-z)), signed(num(x - mu)), signed(num(round((x - mu) / (sd * sd), 2)))].filter((v) => v !== signed(num(z))),
      [
        `Standardise using z = (x − μ) ÷ σ.`,
        `z = (${num(x)} − ${mu}) ÷ ${sd} = ${signed(num(x - mu))} ÷ ${sd} = ${signed(num(z))}.`,
      ],
      (k) => signed(num(z + 0.5 * k)),
      "z measures how many standard deviations a score lies above (+) or below (−) the mean.",
    );
  }
  return mk(
    `A normal distribution has mean ${mu} and standard deviation ${sd}. What raw score x corresponds to a z-score of ${signed(num(z))}?`,
    num(x),
    [num(mu - z * sd), num(mu + z), num(mu + z * sd * sd)].filter((v) => v !== num(x)),
    [
      `Rearrange z = (x − μ) ÷ σ to get x = μ + zσ.`,
      `x = ${mu} + (${signed(num(z))})(${sd}) = ${num(x)}.`,
    ],
    (k) => num(x + k * sd),
    "To reverse a z-score back to a raw score, use x = μ + zσ.",
  );
};

const C10: SyllabusChapter = {
  n: 10,
  title: "Probability distributions",
  term: 2,
  world: "clinic",
  sections: [
    { title: "Probability distributions", makers: [discreteProbTable] },
    { title: "The binomial distribution", makers: [binomialProb] },
    { title: "Poisson distribution", makers: [poissonProb] },
    { title: "Normal distribution", makers: [normalSymmetry] },
    { title: "Z-scores", makers: [zScoreConvert] },
  ],
};

// ---------------- Chapter 11: Variance ----------------

const discreteVarTable: Maker = (rng) => {
  const mode = rng.int(0, 2);
  if (mode < 2) {
    // 3 values x = 0, 1, 2 or 1, 2, 3 with denominator 10 (exact decimals!)
    const start = rng.pick([0, 1]);
    const xs = [start, start + 1, start + 2];
    const p1 = rng.pick([2, 3, 4]);
    const p2 = rng.pick([3, 4, 5]);
    const p3 = 10 - p1 - p2;
    const ps = [p1 / 10, p2 / 10, p3 / 10];
    const ex = round(xs.reduce((s, x, i) => s + x * ps[i], 0), 4);
    const ex2 = round(xs.reduce((s, x, i) => s + x * x * ps[i], 0), 4);
    const variance = round(ex2 - ex * ex, 4);
    const ans = num(variance);
    return withBoard(
      mk(
        `A discrete random variable X takes values ${xs.join(", ")} with probabilities ${ps.map((p) => num(p)).join(", ")}. Find Var(X).`,
        ans,
        [num(ex2), num(ex), num(round(ex2 + ex * ex, 4))].filter((v) => v !== ans),
        [
          `E(X) = Σ x P(x) = ${num(ex)}.`,
          `E(X²) = Σ x² P(x) = ${num(ex2)}.`,
          `Var(X) = E(X²) − [E(X)]² = ${num(ex2)} − (${num(ex)})² = ${ans}.`,
        ],
        (k) => num(round(variance + 0.1 * k, 2)),
        "Var(X) = E(X²) − [E(X)]² (“mean of squares minus square of mean”). Variance can never be negative!",
      ),
      {
        kind: "table",
        headers: ["x", "P(x)", "x P(x)", "x² P(x)"],
        rows: [
          ...xs.map((x, i) => ({ c: [String(x), num(ps[i]), num(round(x * ps[i], 3)), num(round(x * x * ps[i], 3))] })),
          { c: ["Sum", "1", `E(X) = ${num(ex)}`, `E(X²) = ${num(ex2)}`], line: true, answer: true },
        ],
        note: `Var(X) = ${num(ex2)} − (${num(ex)})² = ${ans}.`,
      },
    );
  }
  // Continuous PDF f(x) = kx on [0, b] => ∫_0^b kx dx = kb²/2 = 1 => k = 2/b²
  const b = rng.pick([2, 3, 4, 5, 6]);
  const ans = frac(2, b * b);
  return mk(
    `A continuous random variable has probability density function f(x) = kx for 0 ≤ x ≤ ${b} (and 0 elsewhere). Find k.`,
    ans,
    [frac(1, b * b), frac(1, b), frac(2, b)].filter((v) => v !== ans),
    [
      `The total area under a probability density function equals 1: ∫₀^${b} kx dx = 1.`,
      `[kx²/2]₀^${b} = k(${b * b}/2) = 1, so k = 2 ÷ ${b * b} = ${ans}.`,
    ],
    (n) => frac(2, b * b + n),
    "For a continuous PDF, ∫ f(x) dx = 1 over its entire domain.",
  );
};

const expectedValueLinear: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const mu = rng.int(2, 9);
    const v = rng.int(2, 8);
    const a = rng.pick([2, 3, 4, -2, -3]);
    const b = nonZero(rng, -5, 7);
    const askVar = rng.int(0, 1) === 1;
    const expr = lin(a, b, "X");
    if (askVar) {
      const ans = a * a * v;
      return mk(
        `A random variable X has E(X) = ${mu} and Var(X) = ${v}. Find Var(${expr}).`,
        String(ans),
        [String(Math.abs(a) * v), String(a * a * v + Math.abs(b)), signed(a * v + b)].filter((s) => s !== String(ans)),
        [
          `Adding a constant (${signed(b)}) shifts the distribution without changing its spread.`,
          `Scaling by ${signed(a)} multiplies variance by a²: Var(${expr}) = (${signed(a)})² × ${v} = ${ans}.`,
        ],
        (k) => String(ans + k + 1),
        "Var(aX + b) = a² Var(X): the constant b vanishes and a gets squared!",
      );
    }
    const ans = a * mu + b;
    return mk(
      `A random variable X has E(X) = ${mu}. Find E(${expr}).`,
      signed(ans),
      [signed(a * mu), signed(a * a * mu + b), signed(a * mu - b)].filter((s) => s !== signed(ans)),
      [
        `Expectation is linear: E(aX + b) = a E(X) + b.`,
        `E(${expr}) = ${signed(a)}(${mu})${term(b)} = ${signed(ans)}.`,
      ],
      (k) => signed(ans + k + 2),
      "E(aX + b) = a E(X) + b — unlike variance, adding b shifts the mean by b.",
    );
  }
  // Expected payout of a simple game
  const win = rng.pick([12, 18, 24, 30]);
  const lose = rng.pick([6, 12]);
  const exp = win / 6 - (5 * lose) / 6;
  const ans = signed(num(round(exp, 2)));
  return mk(
    `A player rolls a fair six-sided die. Rolling a 6 wins ₦${win}; any other roll loses ₦${lose}. Find the expected gain per throw.`,
    `₦${ans}`,
    [`₦${signed(num(round((win - lose) / 2, 2)))}`, `₦${win / 6}`, `₦${signed(win - lose)}`].filter((s) => s !== `₦${ans}`),
    [
      `P(6) = 1/6 and P(not 6) = 5/6.`,
      `E(gain) = (1/6)(${win}) + (5/6)(−${lose}) = ${win / 6} − ${(5 * lose) / 6} = ₦${ans}.`,
    ],
    (k) => `₦${signed(k + 3)}`,
    "Expected value = Σ (outcome × probability); a game is fair when E(gain) = 0.",
  );
};

const binomialMeanVar: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // Choose n, p so npq is a perfect square!
    const sets: readonly [number, string, number, number, number][] = [
      [16, "0.5", 8, 4, 2],
      [36, "0.5", 18, 9, 3],
      [64, "0.5", 32, 16, 4],
      [100, "0.2", 20, 16, 4],
      [25, "0.2", 5, 4, 2],
      [48, "0.25", 12, 9, 3],
      [45, "1/3", 15, 10, 0], // use only perfect square below
    ];
    const [n, pStr, mean, variance, sd] = rng.pick(sets.slice(0, 6));
    const askSd = rng.int(0, 1) === 1;
    const ans = String(askSd ? sd : variance);
    return mk(
      `X ~ B(${n}, ${pStr}). Find the ${askSd ? "standard deviation" : "variance"} of X.`,
      ans,
      [String(mean), String(askSd ? variance : sd), String(n)].filter((s) => s !== ans),
      [
        `Mean = np = ${mean}; Variance = npq = ${mean} × (1 − ${pStr}) = ${variance}.`,
        askSd ? `Standard deviation σ = √${variance} = ${sd}.` : `So Var(X) = ${variance}.`,
      ],
      (k) => String((askSd ? sd : variance) + k + 1),
      "For X ~ B(n, p): Mean = np, Variance = np(1 − p), SD = √(np(1 − p)).",
    );
  }
  // Recover n and p from mean and variance
  const cases: readonly [number, number, string, string][] = [
    [6, 4, "1/3", "18"],
    [8, 6, "1/4", "32"],
    [10, 6, "2/5", "25"],
    [12, 9, "1/4", "48"],
    [15, 6, "3/5", "25"],
    [9, 6, "1/3", "27"],
  ];
  const [mean, variance, pAns, nAns] = rng.pick(cases);
  const askN = rng.int(0, 1) === 0;
  const qStr = frac(variance, mean);
  return mk(
    `A binomial distribution has mean ${mean} and variance ${variance}. Find ${askN ? "the number of trials n" : "the probability of success p"}.`,
    askN ? nAns : pAns,
    askN
      ? [String(mean + variance), String(mean * 2), String(Number(nAns) / 2)]
      : [qStr, frac(mean, Number(nAns) + 2), frac(1, mean)].filter((s) => s !== pAns),
    [
      `Divide variance by mean: npq ÷ np = q = ${variance}/${mean} = ${qStr}.`,
      `So p = 1 − q = ${pAns}.`,
      askN ? `From np = ${mean}: n = ${mean} ÷ (${pAns}) = ${nAns}.` : `Hence p = ${pAns}.`,
    ],
    (k) => (askN ? String(Number(nAns) + k + 2) : frac(k + 1, 10)),
    "Quick binomial trick: q = Variance ÷ Mean, then p = 1 − q and n = Mean ÷ p.",
  );
};

const poissonMeanVar: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    const lam = rng.pick([2, 3, 4, 5, 6, 7]);
    const ex2 = lam + lam * lam;
    return mk(
      `X follows a Poisson distribution with mean ${lam}. Find E(X²).`,
      String(ex2),
      [String(lam * lam), String(lam), String(2 * lam)],
      [
        `For a Poisson distribution, Mean = Variance = λ = ${lam}.`,
        `Since Var(X) = E(X²) − [E(X)]², we have E(X²) = Var(X) + [E(X)]² = ${lam} + ${lam}² = ${ex2}.`,
      ],
      (k) => String(ex2 + k + 2),
      "Poisson hallmark: Mean = Variance = λ, so E(X²) = λ + λ².",
    );
  }
  const sd = rng.pick([2, 3, 4, 5]);
  const lam = sd * sd;
  const a = rng.pick([2, 3]);
  const ans = a * a * lam;
  return mk(
    `X follows a Poisson distribution with standard deviation ${sd}. Find Var(${a}X + 5).`,
    String(ans),
    [String(a * lam), String(a * a * sd), String(ans + 5)],
    [
      `Var(X) = σ² = ${sd}² = ${lam}.`,
      `Var(${a}X + 5) = ${a}² Var(X) = ${a * a} × ${lam} = ${ans}.`,
    ],
    (k) => String(ans + k + 3),
    "First square the standard deviation to get Var(X) = λ, then apply Var(aX + b) = a² Var(X).",
  );
};

const normalParamsVar: Maker = (rng) => {
  const mode = rng.int(0, 1);
  if (mode === 0) {
    // Independent normal variables: Var(X - Y) = Var(X) + Var(Y) (classic trap!)
    const v1 = rng.pick([4, 9, 16, 25]);
    const v2 = rng.pick([3, 5, 7, 11]);
    const sub = rng.int(0, 1) === 1;
    const ans = v1 + v2;
    return mk(
      `X ~ N(20, ${v1}) and Y ~ N(12, ${v2}) are independent normal variables (second number is variance). Find Var(X ${sub ? "−" : "+"} Y).`,
      String(ans),
      [String(Math.abs(v1 - v2)), num(round(Math.sqrt(v1) + Math.sqrt(v2), 2)), String(v1 * v2)],
      [
        `For independent variables, variances ALWAYS ADD — even when subtracting variables: Var(X ± Y) = Var(X) + Var(Y).`,
        `Var(X ${sub ? "−" : "+"} Y) = ${v1} + ${v2} = ${ans}.`,
      ],
      (k) => String(ans + k + 2),
      "Never subtract variances! Var(X − Y) = Var(X) + Var(Y) because uncertainty accumulates either way.",
    );
  }
  // Find variance σ² from mean μ, raw score x and z-score
  const mu = rng.pick([40, 50, 60, 70]);
  const sd = rng.pick([3, 4, 5, 6]);
  const z = rng.pick([2, 3, -2]);
  const x = mu + z * sd;
  return mk(
    `A normal distribution has mean ${mu}. A score of ${x} has a z-score of ${signed(z)}. Find the variance σ² of the distribution.`,
    String(sd * sd),
    [String(sd), String(Math.abs(x - mu)), String(sd * sd * 2)],
    [
      `From z = (x − μ) ÷ σ: ${signed(z)} = (${x} − ${mu}) ÷ σ = ${signed(x - mu)} ÷ σ, so σ = ${sd}.`,
      `Variance σ² = ${sd}² = ${sd * sd}.`,
    ],
    (k) => String(sd * sd + k + 1),
    "Watch whether the question asks for standard deviation σ or variance σ² — square σ to get variance.",
  );
};

const C11: SyllabusChapter = {
  n: 11,
  title: "Variance",
  term: 2,
  world: "clinic",
  sections: [
    { title: "Probability distribution functions", makers: [discreteVarTable] },
    { title: "Expected value of a random experiment", makers: [expectedValueLinear] },
    { title: "The binomial probability distribution function", makers: [binomialMeanVar] },
    { title: "The Poisson probability distribution function", makers: [poissonMeanVar] },
    { title: "Normal distribution", makers: [normalParamsVar] },
  ],
};

export const FM3_PART2: SyllabusChapter[] = [C7, C8, C9, C10, C11];
