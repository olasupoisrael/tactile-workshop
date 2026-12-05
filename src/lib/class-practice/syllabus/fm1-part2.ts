// src/lib/class-practice/syllabus/fm1-part2.ts
// SSS 1 Further Mathematics, chapters 11–20, in the section order of New
// Further Mathematics Project 1 (contents page only). SabiMaths originals.
import type { Rng } from "@/lib/curriculum/types";
import { commas, frac, lin, num, signed } from "./helpers";
import { facts, mk, pick } from "./jss1";
import { SS1_NUMBER_BASES } from "./ss1-number";
import { SS1_STATISTICS_2 } from "./ss1-trig-mensuration";
import { SS2_INEQUALITIES } from "./ss2-reasoning";
import { SS2_CUMULATIVE, SS2_DISCRETE_STATS, SS2_GROUPED_STATS, SS2_HISTOGRAMS } from "./ss2-statistics";
import { SS3_COORDINATES, SS3_STRAIGHT_LINE } from "./ss3-part2";
import type { Maker, SyllabusChapter } from "./types";

const SUBS: Record<number, string> = { 2: "₂", 8: "₈", 10: "₁₀", 16: "₁₆" };
const inBase = (n: number, b: number) => `${n.toString(b).toUpperCase()}${SUBS[b]}`;

// ---------------- Chapter 11: Calculating and processing devices II ----------------

/** Octal and hexadecimal to base ten, with expanded working. */
const toDenary =
  (base: 2 | 8 | 16): Maker =>
  (rng) => {
    const n = base === 2 ? rng.int(9, 60) : rng.int(base === 8 ? 20 : 40, base === 8 ? 500 : 3000);
    const ds = n.toString(base).toUpperCase().split("");
    const pw = ds.map((d, i) => `${d} × ${base}${"⁰¹²³⁴⁵⁶⁷"[ds.length - 1 - i]}`);
    return mk(
      `Convert ${inBase(n, base)} to base ten.`,
      String(n),
      [String(n + base), String(parseInt(n.toString(base), 10) || n + 1), String(n - 1)].filter((x) => x !== String(n)),
      [
        `${inBase(n, base)} = ${pw.join(" + ")}${base === 16 ? " (A = 10, B = 11, …, F = 15)" : ""}.`,
        `= ${ds.map((d, i) => parseInt(d, base) * base ** (ds.length - 1 - i)).join(" + ")} = ${n}.`,
      ],
      (k) => String(n + k + 2),
      "Multiply each digit by its place value (a power of the base) and add.",
    );
  };

/** Base ten to base 2, 8 or 16 by repeated division (ladder on the board). */
const fromDenary =
  (bases: readonly (2 | 8 | 16)[]): Maker =>
  (rng) => {
    const base = rng.pick(bases);
    const n = rng.int(base === 2 ? 20 : 60, base === 2 ? 120 : 900);
    const ans = inBase(n, base);
    const rev = `${n.toString(base).toUpperCase().split("").reverse().join("")}${SUBS[base]}`;
    return {
      ...mk(
        `Convert ${n} (base ten) to base ${base}.`,
        ans,
        [rev, inBase(n + 1, base), inBase(n - 1, base)].filter((x) => x !== ans),
        [
          `Divide by ${base} again and again, writing down the remainders.`,
          `Read the remainders from the bottom up: ${ans}.`,
        ],
        (k) => inBase(n + k + 2, base),
        base === 16
          ? "Remainders 10 to 15 are written A to F in base sixteen."
          : "Read the remainders from the bottom up.",
      ),
      board: { kind: "ladder", n, base },
    };
  };

/** Binary ↔ octal ↔ hexadecimal by grouping bits. */
const groupBits: Maker = (rng) => {
  const n = rng.int(40, 1000);
  const toOct = rng.next() < 0.5;
  const g = toOct ? 3 : 4;
  const bits = n.toString(2);
  const pad = bits.padStart(Math.ceil(bits.length / g) * g, "0");
  const groups = pad.match(new RegExp(`.{${g}}`, "g"))!;
  const ans = inBase(n, toOct ? 8 : 16);
  return mk(
    `Convert ${bits}₂ to base ${toOct ? "eight" : "sixteen"}.`,
    ans,
    [
      inBase(n, toOct ? 16 : 8).replace(/[₈₁₆]+$/, toOct ? "₈" : "₁₆"),
      inBase(n + 1, toOct ? 8 : 16),
      `${n}${toOct ? "₈" : "₁₆"}`,
    ].filter((x) => x !== ans),
    [
      `${toOct ? 8 : 16} = 2^${g}, so group the bits in ${g}s from the right: ${groups.join(" ")}.`,
      `Change each group: ${groups
        .map((x) =>
          parseInt(x, 2)
            .toString(toOct ? 8 : 16)
            .toUpperCase(),
        )
        .join(" ")}, so ${ans}.`,
    ],
    (k) => inBase(n + k + 2, toOct ? 8 : 16),
    "Octal digit = 3 bits; hex digit = 4 bits. Group from the right and pad with zeros on the left.",
  );
};

const C11: SyllabusChapter = {
  n: 11,
  title: "Calculating and processing devices II",
  term: 2,
  world: "solar-lab",
  sections: [
    { title: "Number systems", makers: pick(SS1_NUMBER_BASES, 0) },
    {
      title: "Decimal system",
      makers: [
        (rng) => {
          const ds = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9), rng.int(1, 9)];
          const n = Number(ds.join(""));
          const exp = ds.map((d, i) => `${d} × 10${["³", "²", "¹", "⁰"][i]}`).join(" + ");
          return mk(
            `Write ${commas(n)} in expanded form using powers of 10.`,
            exp,
            [
              ds.map((d, i) => `${d} × 10${["⁴", "³", "²", "¹"][i]}`).join(" + "),
              ds.map((d, i) => `${d} × ${["3", "2", "1", "0"][i]}`).join(" + "),
              ds.map((d, i) => `${d}${["³", "²", "¹", "⁰"][i]}`).join(" + "),
            ],
            [`Place values from the right: 10⁰, 10¹, 10², 10³.`, `${commas(n)} = ${exp}.`],
            () => `${n} × 10⁰ + 0`,
          );
        },
      ],
    },
    { title: "Binary system", makers: [toDenary(2), fromDenary([2])] },
    { title: "The octal system", makers: [toDenary(8), fromDenary([8])] },
    { title: "Hexadecimal system", makers: [toDenary(16), fromDenary([16])] },
    { title: "Conversion to base ten", makers: [toDenary(8), toDenary(16), ...pick(SS1_NUMBER_BASES, 1)] },
    {
      title: "Conversion from base ten to an arbitrary base",
      makers: [fromDenary([2, 8, 16]), ...pick(SS1_NUMBER_BASES, 3)],
    },
    { title: "Relationship between binary, octal and hexadecimal numbers", makers: [groupBits] },
  ],
};

// ---------------- Chapter 12: The straight line ----------------

const pt = (x: number, y: number) => `(${signed(x)}, ${signed(y)})`;

/** Point dividing AB internally in the ratio m : n. */
const divideRatio: Maker = (rng) => {
  const m = rng.int(1, 4);
  const n = rng.int(1, 4);
  const s = m + n;
  const x1 = rng.int(-6, 6);
  const y1 = rng.int(-6, 6);
  const x2 = x1 + s * rng.int(-2, 3) || x1 + s;
  const y2 = y1 + s * rng.int(-2, 3) || y1 - s;
  const X = (n * x1 + m * x2) / s;
  const Y = (n * y1 + m * y2) / s;
  const ans = pt(X, Y);
  return mk(
    `Find the point that divides the line from A${pt(x1, y1)} to B${pt(x2, y2)} internally in the ratio ${m} : ${n}.`,
    ans,
    [pt((m * x1 + n * x2) / s, (m * y1 + n * y2) / s), pt((x1 + x2) / 2, (y1 + y2) / 2), pt(X + 1, Y)].filter(
      (v) => v !== ans,
    ),
    [
      `P = ((n·x₁ + m·x₂)/(m + n), (n·y₁ + m·y₂)/(m + n)) with m = ${m}, n = ${n}.`,
      `x = (${n} × ${signed(x1)} + ${m} × ${signed(x2)}) ÷ ${s} = ${signed(X)}; y = (${n} × ${signed(y1)} + ${m} × ${signed(y2)}) ÷ ${s} = ${signed(Y)}.`,
    ],
    (k) => pt(X + k + 2, Y - 1),
    "In the ratio m : n the point is m parts from A and n parts from B, so A is weighted by n and B by m.",
  );
};

/** Point of intersection of two lines. */
const intersectLines: Maker = (rng) => {
  const x = rng.int(-4, 5);
  const y = rng.int(-4, 5);
  let m1 = rng.int(-3, 3);
  let m2 = rng.int(-3, 3);
  if (m1 === m2) m2 = m1 + 2;
  if (m1 === 0) m1 = 1;
  const c1 = y - m1 * x;
  const c2 = y - m2 * x;
  return mk(
    `Find where the lines y = ${lin(m1, c1)} and y = ${lin(m2, c2)} meet.`,
    pt(x, y),
    [pt(y, x), pt(x, -y), pt(-x, y)].filter((v) => v !== pt(x, y)),
    [
      `Set them equal: ${lin(m1, c1)} = ${lin(m2, c2)}, so ${lin(m1 - m2, 0)} = ${signed(c2 - c1)} and x = ${signed(x)}.`,
      `Put x = ${signed(x)} into y = ${lin(m1, c1)}: y = ${signed(y)}.`,
    ],
    (k) => pt(x + k + 1, y),
  );
};

/** Locus: points equidistant from two points (perpendicular bisector) or a fixed distance from a point. */
const locusMaker: Maker = (rng) => {
  if (rng.next() < 0.5) {
    const a = rng.int(-4, 4);
    const b = rng.int(-4, 4);
    const r = rng.int(2, 6);
    const ans = `x² + y²${a ? ` ${a > 0 ? "−" : "+"} ${2 * Math.abs(a)}x` : ""}${b ? ` ${b > 0 ? "−" : "+"} ${2 * Math.abs(b)}y` : ""} ${a * a + b * b - r * r >= 0 ? "+" : "−"} ${Math.abs(a * a + b * b - r * r)} = 0`;
    return mk(
      `Find the equation of the locus of a point P(x, y) that moves so that it is always ${r} units from ${pt(a, b)}.`,
      ans,
      [`x² + y² = ${r}`, `(x + ${a})² + (y + ${b})² = ${r * r}`.replace(/\+ -/g, "− "), `x² + y² = ${r * r}`].filter(
        (v) => v !== ans,
      ),
      [
        `Distance from ${pt(a, b)} is ${r}: (x − ${a})² + (y − ${b})² = ${r * r}.`.replace(/− -/g, "+ "),
        `Expand: ${ans}. (A circle, centre ${pt(a, b)}, radius ${r}.)`,
      ],
      (k) => `x² + y² = ${r * r + k + 1}`,
    );
  }
  const x1 = rng.int(-5, 0);
  const x2 = x1 + 2 * rng.int(1, 4);
  const y = rng.int(-3, 3);
  const mid = (x1 + x2) / 2;
  return mk(
    `Find the locus of points equidistant from A${pt(x1, y)} and B${pt(x2, y)}.`,
    `x = ${signed(mid)}`,
    [`y = ${signed(y)}`, `x = ${signed(x1 + x2)}`, `y = ${signed(mid)}`].filter((v) => v !== `x = ${signed(mid)}`),
    [
      `The locus is the perpendicular bisector of AB.`,
      `AB is horizontal, so the bisector is the vertical line through the mid-point x = (${x1} + ${x2})/2 = ${signed(mid)}.`,
    ],
    (k) => `x = ${signed(mid + k + 1)}`,
    "Equidistant from two points → perpendicular bisector; fixed distance from a point → circle.",
  );
};

/** Determination of law: y = ax + b from two readings, or y = axⁿ from logs. */
const determineLaw: Maker = (rng) => {
  if (rng.next() < 0.5) {
    const a = rng.int(2, 6);
    const b = rng.int(-5, 9);
    const p1 = rng.int(1, 4);
    const p2 = p1 + rng.int(2, 5);
    const v1 = a * p1 * p1 + b;
    const v2 = a * p2 * p2 + b;
    return mk(
      `y = ax² + b. When x = ${p1}, y = ${v1}; when x = ${p2}, y = ${v2}. Find a and b.`,
      `a = ${a}, b = ${signed(b)}`,
      [
        `a = ${b}, b = ${signed(a)}`,
        `a = ${a + 1}, b = ${signed(b - 3)}`,
        `a = ${frac(v2 - v1, p2 - p1)}, b = ${signed(b)}`,
      ],
      [
        `${v1} = ${p1 * p1}a + b and ${v2} = ${p2 * p2}a + b.`,
        `Subtract: ${v2 - v1} = ${p2 * p2 - p1 * p1}a, so a = ${a}. Then b = ${v1} − ${a * p1 * p1} = ${signed(b)}.`,
      ],
      (k) => `a = ${a + k + 2}, b = ${signed(b)}`,
      "Plot y against x² (not x) and the points lie on a straight line: gradient a, intercept b.",
    );
  }
  const n = rng.int(2, 3);
  const a = rng.int(2, 5);
  return mk(
    `Readings fit y = axⁿ. A graph of log y against log x is a straight line with gradient ${n} and intercept log ${a}. Find the law.`,
    `y = ${a}x${n === 2 ? "²" : "³"}`,
    [`y = ${n}x${a === 2 ? "²" : a === 3 ? "³" : `^${a}`}`, `y = ${a}x + ${n}`, `y = ${a * n}x`],
    [
      `log y = log a + n log x, so gradient = n = ${n} and intercept = log a, giving a = ${a}.`,
      `Law: y = ${a}x${n === 2 ? "²" : "³"}.`,
    ],
    () => `y = x + ${a}`,
    "Taking logs turns y = axⁿ into a straight line: log y = n log x + log a.",
  );
};

const C12: SyllabusChapter = {
  n: 12,
  title: "The straight line",
  term: 2,
  world: "workshop",
  sections: [
    { title: "Distance between two points", makers: pick(SS3_COORDINATES, 2) },
    { title: "The mid-point of a line segment", makers: pick(SS3_COORDINATES, 3) },
    { title: "Division of a line in a given ratio", makers: [divideRatio] },
    { title: "Gradients", makers: pick(SS3_STRAIGHT_LINE, 0, 1) },
    { title: "Equation of a line", makers: pick(SS3_STRAIGHT_LINE, 2, 3, 4) },
    { title: "Intersecting lines", makers: [intersectLines] },
    { title: "Locus of points", makers: [locusMaker] },
    { title: "Determination of law", makers: [determineLaw] },
  ],
};

// ---------------- Chapter 13: Calculating and processing devices III ----------------

/** Trace a simple counting loop (flowchart or BASIC). */
const loopTrace: Maker = (rng) => {
  const start = rng.int(1, 3);
  const end = start + rng.int(3, 6);
  const step = rng.pick([1, 2]);
  const sq = rng.next() < 0.4;
  let s = 0;
  const vals: number[] = [];
  for (let i = start; i <= end; i += step) {
    vals.push(sq ? i * i : i);
    s += sq ? i * i : i;
  }
  return mk(
    `What is printed?\n10 LET S = 0\n20 FOR I = ${start} TO ${end}${step > 1 ? ` STEP ${step}` : ""}\n30 LET S = S + I${sq ? " * I" : ""}\n40 NEXT I\n50 PRINT S\n60 END`,
    String(s),
    [String(s - vals[vals.length - 1]), String(vals[vals.length - 1]), String(s + (sq ? end * end : end))].filter(
      (x) => x !== String(s),
    ),
    [
      `I takes the values ${Array.from({ length: vals.length }, (_, j) => start + j * step).join(", ")}.`,
      `S = ${vals.join(" + ")} = ${s}.`,
    ],
    (k) => String(s + k + 1),
    "Trace a loop with a table: one row per pass, one column per variable.",
  );
};

/** Evaluate BASIC LET statements and expressions (^ for power, * for ×). */
const basicStatement: Maker = (rng) => {
  const a = rng.int(2, 6);
  const b = rng.int(2, 5);
  const c = rng.int(1, 9);
  const v = a ** 2 + b * c;
  return mk(
    `What does this BASIC program print?\n10 LET A = ${a}\n20 LET B = ${b}\n30 LET C = A ^ 2 + B * ${c}\n40 PRINT C\n50 END`,
    String(v),
    [String((a ** 2 + b) * c), String(a * 2 + b * c), String(a ** 2 + b + c)].filter((x) => x !== String(v)),
    [
      `^ means power and * means multiply; BASIC follows BODMAS.`,
      `C = ${a}² + ${b} × ${c} = ${a * a} + ${b * c} = ${v}.`,
    ],
    (k) => String(v + k + 1),
  );
};

const C13: SyllabusChapter = {
  n: 13,
  title: "Calculating and processing devices III",
  term: 2,
  world: "solar-lab",
  sections: [
    {
      title: "The flowchart",
      makers: [
        facts([
          {
            q: "In a flowchart, a decision (yes/no question) is drawn as a:",
            a: "diamond",
            w: ["rectangle", "oval", "parallelogram"],
          },
          {
            q: "In a flowchart, START and STOP are drawn as:",
            a: "ovals (terminals)",
            w: ["diamonds", "rectangles", "circles with arrows"],
          },
          {
            q: "In a flowchart, input and output are drawn as:",
            a: "parallelograms",
            w: ["diamonds", "ovals", "triangles"],
          },
          {
            q: "In a flowchart, a calculation or process is drawn as a:",
            a: "rectangle",
            w: ["diamond", "oval", "parallelogram"],
          },
        ]),
      ],
    },
    {
      title: "The computer language",
      makers: [
        facts([
          { q: "Which is a high-level programming language?", a: "BASIC", w: ["Machine code", "Binary", "Assembly"] },
          {
            q: "A program that translates a whole high-level program into machine code at once is a:",
            a: "compiler",
            w: ["interpreter", "monitor", "flowchart"],
          },
          {
            q: "The language a computer understands directly is:",
            a: "machine language (binary)",
            w: ["BASIC", "English", "FORTRAN"],
          },
        ]),
      ],
    },
    { title: "Computer programming statements", makers: [basicStatement] },
    {
      title: "Flowchart language",
      makers: [
        (rng) => {
          const x = rng.int(2, 9);
          const big = rng.int(5, 15);
          const out = x > big / 2 ? 3 * x : x + big;
          return mk(
            `A flowchart: input x = ${x}. Decision: "Is x > ${big / 2}?" If YES, output 3x; if NO, output x + ${big}. What is the output?`,
            String(out),
            [String(x > big / 2 ? x + big : 3 * x), String(x), String(3 * x + big)].filter((v) => v !== String(out)),
            [
              `${x} > ${big / 2} is ${x > big / 2 ? "true" : "false"}, so follow the ${x > big / 2 ? "YES" : "NO"} arrow.`,
              `Output = ${out}.`,
            ],
            (k) => String(out + k + 1),
          );
        },
      ],
    },
    { title: "Loops and counters", makers: [loopTrace] },
  ],
};

// ---------------- Chapter 14: Vectors I ----------------

const col = (x: number, y: number) => `(${signed(x)}, ${signed(y)})ᵀ`;

const vectorArith: Maker = (rng) => {
  const a = [rng.int(-5, 6), rng.int(-5, 6)];
  const b = [rng.int(-5, 6), rng.int(-5, 6)];
  const p = rng.int(2, 4);
  const q = rng.pick([1, -1, 2, -2]);
  const r = [p * a[0] + q * b[0], p * a[1] + q * b[1]];
  const qText = q === 1 ? "+ b" : q === -1 ? "− b" : q > 0 ? `+ ${q}b` : `− ${-q}b`;
  return mk(
    `a = ${col(a[0], a[1])} and b = ${col(b[0], b[1])}. Find ${p}a ${qText}.`,
    col(r[0], r[1]),
    [col(a[0] + q * b[0], a[1] + q * b[1]), col(p * a[0] - q * b[0], p * a[1] - q * b[1]), col(r[1], r[0])].filter(
      (v) => v !== col(r[0], r[1]),
    ),
    [
      `${p}a = ${col(p * a[0], p * a[1])} and ${q === 1 ? "" : q === -1 ? "−" : q}b = ${col(q * b[0], q * b[1])}.`,
      `Add the matching components: ${col(r[0], r[1])}.`,
    ],
    (k) => col(r[0] + k + 1, r[1]),
    "Work on the top numbers and bottom numbers separately.",
  );
};

const positionVector: Maker = (rng) => {
  const A = [rng.int(-5, 5), rng.int(-5, 5)];
  const B = [rng.int(-5, 5), rng.int(-5, 5)];
  if (A[0] === B[0] && A[1] === B[1]) B[0] += 3;
  const v = [B[0] - A[0], B[1] - A[1]];
  return mk(
    `A and B have position vectors ${col(A[0], A[1])} and ${col(B[0], B[1])}. Find AB→.`,
    col(v[0], v[1]),
    [col(-v[0], -v[1]), col(A[0] + B[0], A[1] + B[1]), col(v[1], v[0])].filter((x) => x !== col(v[0], v[1])),
    [`AB→ = OB→ − OA→ (end minus start).`, `= ${col(B[0], B[1])} − ${col(A[0], A[1])} = ${col(v[0], v[1])}.`],
    (k) => col(v[0] + k + 1, v[1]),
    "AB→ = b − a: 'where you go to' minus 'where you start'.",
  );
};

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [8, 15, 17],
  [7, 24, 25],
] as const;

/** Magnitude and direction in 2D, and resolving a vector into components. */
const components2D: Maker = (rng) => {
  if (rng.next() < 0.55) {
    const [x, y, m] = rng.pick(TRIPLES);
    const sx = rng.pick([1, -1]);
    const sy = rng.pick([1, -1]);
    return mk(
      `Find the magnitude of ${lin(sx * x, 0, "i").replace(/ ?[+−] 0$/, "")} ${sy > 0 ? "+" : "−"} ${y}j.`,
      String(m),
      [String(x + y), String(Math.abs(sx * x + sy * y)), String(m * m)].filter((v) => v !== String(m)),
      [`|xi + yj| = √(x² + y²).`, `√(${x * x} + ${y * y}) = √${m * m} = ${m}.`],
      (k) => String(m + k + 1),
    );
  }
  const F = rng.pick([10, 20, 40, 50, 100]);
  const th = rng.pick([30, 60]);
  const cosT = th === 30 ? "√3/2" : "1/2";
  const sinT = th === 30 ? "1/2" : "√3/2";
  const xs = th === 30 ? `${F / 2}√3` : `${F / 2}`;
  const ys = th === 30 ? `${F / 2}` : `${F / 2}√3`;
  return mk(
    `A force of ${F} N acts at ${th}° to the positive x-axis. Find its components.`,
    `${xs}i + ${ys}j`,
    [`${ys}i + ${xs}j`, `${F}i + ${F}j`, `${xs}i − ${ys}j`],
    [
      `x-component = ${F} cos ${th}° = ${F} × ${cosT} = ${xs}.`,
      `y-component = ${F} sin ${th}° = ${F} × ${sinT} = ${ys}.`,
    ],
    () => `${F / 2}i + ${F / 2}j`,
    "Component along the angle uses cos; the one across it uses sin.",
  );
};

const components3D: Maker = (rng) => {
  const [a, b, c, m] = rng.pick([
    [1, 2, 2, 3],
    [2, 3, 6, 7],
    [1, 4, 8, 9],
    [4, 4, 7, 9],
    [2, 6, 9, 11],
    [6, 6, 7, 11],
  ] as const);
  const s = [rng.pick([1, -1]), rng.pick([1, -1]), rng.pick([1, -1])];
  const one = (v: number) => (v === 1 ? "" : String(v));
  const t = `${s[0] < 0 ? "−" : ""}${one(a)}i ${s[1] > 0 ? "+" : "−"} ${one(b)}j ${s[2] > 0 ? "+" : "−"} ${one(c)}k`;
  return mk(
    `Find |r| for r = ${t}.`,
    String(m),
    [String(a + b + c), String(m * m), String(Math.round(Math.sqrt(a * a + b * b)))].filter((v) => v !== String(m)),
    [`|xi + yj + zk| = √(x² + y² + z²).`, `√(${a * a} + ${b * b} + ${c * c}) = √${m * m} = ${m}.`],
    (k) => String(m + k + 1),
  );
};

const C14: SyllabusChapter = {
  n: 14,
  title: "Vectors I",
  term: 2,
  world: "motor-park",
  sections: [
    {
      title: "Scalars and vectors",
      makers: [
        facts([
          {
            q: "Which of these is a vector quantity?",
            a: "Velocity",
            w: ["Speed", "Mass", "Time"],
            why: "Velocity has size and direction; the others have size only.",
          },
          { q: "Which of these is a scalar quantity?", a: "Distance", w: ["Displacement", "Force", "Acceleration"] },
          {
            q: "A vector is completely described by its:",
            a: "magnitude and direction",
            w: ["magnitude only", "direction only", "starting point only"],
          },
          {
            q: "Two vectors are equal when they have:",
            a: "the same magnitude and the same direction",
            w: ["the same starting point", "the same magnitude only", "opposite directions"],
          },
        ]),
      ],
    },
    { title: "Addition and subtraction of vectors", makers: [vectorArith] },
    { title: "Multiplication of a vector by a scalar", makers: [vectorArith] },
    { title: "Position vectors", makers: [positionVector] },
    { title: "Components of a vector in two dimensions", makers: [components2D] },
    { title: "Components of a vector in three dimensions", makers: [components3D] },
  ],
};

// ---------------- Third term ----------------
// ---------------- Chapter 15: Relative velocity ----------------

const displacementMaker: Maker = (rng) => {
  const [a, b, h] = rng.pick(TRIPLES);
  const k = rng.pick([1, 2]);
  return mk(
    `A man walks ${a * k} km due east and then ${b * k} km due north. How far is he from his starting point?`,
    `${h * k} km`,
    [`${(a + b) * k} km`, `${Math.abs(b - a) * k} km`, `${h * k + 1} km`],
    [`The two walks are at right angles: resultant = √(${a * k}² + ${b * k}²).`, `= √${(h * k) ** 2} = ${h * k} km.`],
    (j) => `${h * k + j + 2} km`,
    "Distance adds up the path; displacement is the straight line from start to finish.",
  );
};

const relativeVelocity: Maker = (rng) => {
  const kind = rng.int(0, 2);
  const u = rng.int(4, 18) * 5;
  const v = rng.int(4, 18) * 5;
  if (kind === 0)
    return mk(
      `Car A moves at ${u} km/h and car B at ${v} km/h in the same direction. Find the speed of A relative to B.`,
      `${Math.abs(u - v)} km/h${u === v ? "" : u > v ? " (A pulls away)" : " (B pulls away)"}`,
      [`${u + v} km/h`, `${Math.max(u, v)} km/h`, `${(u + v) / 2} km/h`].filter((x) => x !== `${Math.abs(u - v)} km/h`),
      [`Same direction: relative speed = difference of speeds.`, `|${u} − ${v}| = ${Math.abs(u - v)} km/h.`],
      (k) => `${Math.abs(u - v) + (k + 1) * 5} km/h`,
      "v(A relative to B) = v(A) − v(B).",
    );
  if (kind === 1)
    return mk(
      `Two trains approach each other at ${u} km/h and ${v} km/h. How fast is the gap between them closing?`,
      `${u + v} km/h`,
      [`${Math.abs(u - v)} km/h`, `${(u + v) / 2} km/h`, `${u * 2} km/h`].filter((x) => x !== `${u + v} km/h`),
      [`Opposite directions: relative speed = sum of speeds.`, `${u} + ${v} = ${u + v} km/h.`],
      (k) => `${u + v + (k + 1) * 5} km/h`,
      "v(A relative to B) = v(A) − v(B).",
    );
  const [a, b, h] = rng.pick(TRIPLES);
  return mk(
    `Ship P sails due east at ${a * 2} km/h and ship Q due north at ${b * 2} km/h. Find the speed of P relative to Q.`,
    `${h * 2} km/h`,
    [`${(a + b) * 2} km/h`, `${Math.abs(b - a) * 2} km/h`, `${h} km/h`],
    [`v(P) − v(Q) = ${a * 2}i − ${b * 2}j.`, `Magnitude = √(${(a * 2) ** 2} + ${(b * 2) ** 2}) = ${h * 2} km/h.`],
    (k) => `${h * 2 + k + 1} km/h`,
    "v(A relative to B) = v(A) − v(B).",
  );
};

const accelerationMaker: Maker = (rng) => {
  const u = rng.int(0, 10);
  const a = rng.int(1, 5);
  const t = rng.int(2, 10);
  const v = u + a * t;
  return mk(
    `A car's velocity changes from ${u} m/s to ${v} m/s in ${t} s. Find its acceleration.`,
    `${a} m/s²`,
    [`${num(v / t, 2)} m/s²`, `${v - u} m/s²`, `${num((u + v) / t, 2)} m/s²`].filter((x) => x !== `${a} m/s²`),
    [`a = (v − u) ÷ t.`, `(${v} − ${u}) ÷ ${t} = ${a} m/s².`],
    (k) => `${a + k + 1} m/s²`,
  );
};

const boatRiver: Maker = (rng) => {
  const [a, b, h] = rng.pick(TRIPLES.slice(0, 3));
  const w = rng.pick([60, 80, 120, 240]);
  if (rng.next() < 0.5)
    return mk(
      `A boat heads straight across a river at ${b} m/s while the current flows at ${a} m/s. Find the boat's resultant speed.`,
      `${h} m/s`,
      [`${a + b} m/s`, `${b - a} m/s`, `${b} m/s`].filter((x) => x !== `${h} m/s`),
      [`The two velocities are at right angles.`, `√(${b}² + ${a}²) = ${h} m/s.`],
      (k) => `${h + k + 1} m/s`,
    );
  return mk(
    `A river is ${w} m wide. A boat heads straight across at ${b} m/s; the current flows at ${a} m/s. How long does it take to cross?`,
    `${num(w / b)} s`,
    [`${num(w / h, 1)} s`, `${num(w / a, 1)} s`, `${num(w / (a + b), 1)} s`].filter((x) => x !== `${num(w / b)} s`),
    [`Only the across-river speed carries the boat to the far bank.`, `Time = ${w} ÷ ${b} = ${num(w / b)} s.`],
    (k) => `${num(w / b) + k + 1} s`,
    "The current pushes the boat downstream but does not change the crossing time.",
  );
};

const C15: SyllabusChapter = {
  n: 15,
  title: "Relative velocity",
  term: 3,
  world: "motor-park",
  sections: [
    { title: "Displacement", makers: [displacementMaker] },
    {
      title: "Velocity",
      makers: [
        (rng) => {
          const d = rng.int(4, 30) * 10;
          const t = rng.pick([2, 4, 5, 8, 10]);
          return mk(
            `A cyclist goes ${d} m due north in ${t} s. Find her velocity.`,
            `${num(d / t)} m/s due north`,
            [`${num(d / t)} m/s`, `${d * t} m/s due north`, `${num(d / t / 2, 2)} m/s due north`],
            [`Velocity = displacement ÷ time, with a direction.`, `${d} ÷ ${t} = ${num(d / t)} m/s due north.`],
            (k) => `${num(d / t) + k + 1} m/s due north`,
            "Velocity needs a direction; speed does not.",
          );
        },
      ],
    },
    { title: "Relative velocity", makers: [relativeVelocity] },
    { title: "Acceleration", makers: [accelerationMaker] },
    { title: "Motion of aircraft and boat", makers: [boatRiver] },
  ],
};

// ---------------- Chapter 16: Vectors II ----------------

type V3 = [number, number, number];
const vText = (v: V3) =>
  v
    .map((c, i) => [c, "ijk"[i]] as const)
    .filter(([c]) => c !== 0)
    .map(([c, u], i) =>
      i === 0
        ? `${c === 1 ? "" : c === -1 ? "−" : signed(c)}${u}`
        : ` ${c < 0 ? "−" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${u}`,
    )
    .join("") || "0";
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const randV = (rng: Rng, two: boolean): V3 => [rng.int(-5, 6), rng.int(-5, 6), two ? 0 : rng.int(-4, 5)];

const dotProduct: Maker = (rng) => {
  const two = rng.next() < 0.5;
  const a = randV(rng, two);
  const b = randV(rng, two);
  const d = dot(a, b);
  return mk(
    `a = ${vText(a)} and b = ${vText(b)}. Find a · b.`,
    signed(d),
    [signed(a[0] * b[0] - a[1] * b[1] + a[2] * b[2]), signed(a[0] * b[1] + a[1] * b[0]), signed(d + 2)].filter(
      (x) => x !== signed(d),
    ),
    [
      `a · b = a₁b₁ + a₂b₂ + a₃b₃.`,
      `= ${a
        .slice(0, two ? 2 : 3)
        .map((x, i) => `(${signed(x)})(${signed(b[i])})`)
        .join(" + ")} = ${signed(d)}.`,
    ],
    (k) => signed(d + k + 3),
    "The dot product of two vectors is a number (a scalar), not a vector.",
  );
};

const projection: Maker = (rng) => {
  const [x, y, m] = rng.pick(TRIPLES.slice(0, 4));
  const b: V3 = [x, y, 0];
  const a: V3 = [rng.int(-4, 8), rng.int(-4, 8), 0];
  const d = dot(a, b);
  return mk(
    `Find the scalar projection of a = ${vText(a)} on b = ${vText(b)}.`,
    frac(d, m),
    [frac(d, m * m), signed(d), frac(m, d || 1)].filter((v) => v !== frac(d, m)),
    [`Projection of a on b = (a · b) ÷ |b|.`, `a · b = ${d} and |b| = ${m}, so the projection = ${frac(d, m)}.`],
    (k) => frac(d + k + 1, m),
  );
};

const angleBetween: Maker = (rng) => {
  const pairs: [V3, V3, number][] = [
    [[1, 0, 0], [1, 1, 0], 45],
    [[1, 1, 0], [1, -1, 0], 90],
    [[3, 4, 0], [4, 3, 0], -1],
    [[1, 0, 0], [1, 1.7320508, 0], 60],
    [[2, 2, 0], [0, 3, 0], 45],
    [[1, 2, 2], [2, 1, -2], 90],
    [[1, 1, 0], [0, 1, 1], 60],
  ];
  const [a, b, ang] = rng.pick(pairs);
  if (ang === -1)
    return mk(
      `Find cos θ, where θ is the angle between ${vText(a)} and ${vText(b)}.`,
      "24/25",
      ["12/25", "7/25", "1"],
      [`a · b = 12 + 12 = 24; |a| = |b| = 5.`, `cos θ = 24 ÷ (5 × 5) = 24/25.`],
      () => "4/5",
      "cos θ = (a · b) ÷ (|a| |b|).",
    );
  if (ang === 60 && a[0] === 1 && a[1] === 0)
    return mk(
      `Find the angle between i and i + √3 j.`,
      "60°",
      ["30°", "45°", "90°"],
      [`a · b = 1; |a| = 1 and |b| = √(1 + 3) = 2.`, `cos θ = 1/2, so θ = 60°.`],
      () => "120°",
      "cos θ = (a · b) ÷ (|a| |b|).",
    );
  const d = dot(a, b);
  const ma = Math.sqrt(dot(a, a));
  const mb = Math.sqrt(dot(b, b));
  return mk(
    `Find the angle between ${vText(a)} and ${vText(b)}.`,
    `${ang}°`,
    [ang === 90 ? "0°" : "90°", ang === 45 ? "60°" : "45°", ang === 60 ? "30°" : "120°"],
    [
      `a · b = ${d}; |a| = ${num(ma, 3)}, |b| = ${num(mb, 3)}.`,
      `cos θ = ${d} ÷ (${num(ma, 3)} × ${num(mb, 3)}) = ${num(Math.cos((ang * Math.PI) / 180), 3)}, so θ = ${ang}°.`,
    ],
    () => "180°",
    "cos θ = (a · b) ÷ (|a| |b|). If a · b = 0 the vectors are perpendicular.",
  );
};

const perpendicularK: Maker = (rng) => {
  const a = rng.int(1, 6);
  const b = rng.int(1, 6);
  const c = rng.int(1, 4);
  const p = rng.int(-4, 4) || 2;
  // (a i + b j) · (c i + k j) = ac + bk = 0  ⇒ k = −ac/b
  const k = frac(-a * c * p, b);
  return mk(
    `Find k if ${vText([a, b, 0])} and ${vText([c * p, 0, 0])} + kj are perpendicular.`,
    `k = ${k}`,
    [`k = ${frac(a * c * p, b)}`, `k = ${frac(b, a * c * p)}`, `k = ${frac(-b, a * c * p)}`].filter(
      (v) => v !== `k = ${k}`,
    ),
    [`Perpendicular vectors have a dot product of 0.`, `${a} × ${signed(c * p)} + ${b}k = 0, so k = ${k}.`],
    (j) => `k = ${frac(-a * c * p + j + 1, b)}`,
  );
};

const C16: SyllabusChapter = {
  n: 16,
  title: "Vectors II",
  term: 3,
  world: "motor-park",
  sections: [
    { title: "The scalar product of two vectors", makers: [dotProduct] },
    { title: "Projections", makers: [projection] },
    {
      title: "Basic properties of the dot product",
      makers: [
        facts([
          { q: "i · i equals:", a: "1", w: ["0", "i", "k"] },
          { q: "i · j equals:", a: "0", w: ["1", "k", "−1"], why: "i and j are perpendicular unit vectors." },
          {
            q: "a · b = b · a shows that the dot product is:",
            a: "commutative",
            w: ["associative", "distributive", "not defined"],
          },
          { q: "a · a equals:", a: "|a|²", w: ["|a|", "0", "2a"] },
          {
            q: "If a · b = 0 and neither vector is zero, then a and b are:",
            a: "perpendicular",
            w: ["parallel", "equal", "in the same direction"],
          },
        ]),
      ],
    },
    { title: "Some trigonometric applications of the dot product", makers: [angleBetween] },
    { title: "Some geometrical applications of the dot product", makers: [perpendicularK] },
  ],
};

// ---------------- Chapter 17: Graphical representation of data ----------------

const C17: SyllabusChapter = {
  n: 17,
  title: "Graphical representation of data",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "The subject of statistics",
      makers: [
        facts([
          {
            q: "Statistics is the science of:",
            a: "collecting, organising, presenting and interpreting data",
            w: ["measuring angles", "solving equations only", "drawing shapes"],
          },
          {
            q: "A sample is:",
            a: "a part of the population chosen for study",
            w: ["the whole population", "a type of graph", "the average of the data"],
          },
          {
            q: "Data collected by the investigator directly is called:",
            a: "primary data",
            w: ["secondary data", "grouped data", "ranked data"],
          },
        ]),
      ],
    },
    {
      title: "Classification of data",
      makers: [
        facts([
          {
            q: "The number of children in a family is:",
            a: "discrete data",
            w: ["continuous data", "qualitative data", "nominal data"],
          },
          {
            q: "The heights of students are:",
            a: "continuous data",
            w: ["discrete data", "qualitative data", "ranked data"],
          },
          {
            q: "Favourite colours of students are:",
            a: "qualitative (categorical) data",
            w: ["discrete numerical data", "continuous data", "grouped data"],
          },
        ]),
      ],
    },
    { title: "Grouped frequency distribution", makers: pick(SS2_HISTOGRAMS, 0) },
    { title: "Cumulative frequency distribution", makers: pick(SS2_CUMULATIVE, 0) },
    {
      title: "Diagrammatic and graphical presentation of data",
      makers: [...pick(SS1_STATISTICS_2, 0, 1), ...pick(SS2_HISTOGRAMS, 1)],
    },
  ],
};

// ---------------- Chapter 18: Measures of central tendency ----------------

const C18: SyllabusChapter = {
  n: 18,
  title: "Measures of central tendency",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Central tendency",
      makers: [
        facts([
          {
            q: "Which of these is a measure of central tendency?",
            a: "The median",
            w: ["The range", "The standard deviation", "The interquartile range"],
          },
          {
            q: "A measure of central tendency describes:",
            a: "a typical or middle value of the data",
            w: ["how spread out the data are", "the largest value", "the number of values"],
          },
        ]),
      ],
    },
    { title: "The arithmetic mean", makers: [...pick(SS2_DISCRETE_STATS, 0), ...pick(SS2_GROUPED_STATS, 0)] },
    { title: "The median", makers: pick(SS2_DISCRETE_STATS, 1) },
    { title: "The mode", makers: pick(SS2_DISCRETE_STATS, 2) },
    { title: "Median and mode from interpolation formulae", makers: pick(SS2_GROUPED_STATS, 1, 2) },
    {
      title: "Advantages and disadvantages of mean, median and mode",
      makers: [
        facts([
          {
            q: "Which average is most affected by one very large value?",
            a: "The mean",
            w: ["The median", "The mode", "None of them"],
          },
          {
            q: "Which average can be used for qualitative data such as favourite colour?",
            a: "The mode",
            w: ["The mean", "The median", "The range"],
          },
          {
            q: "For house prices with a few very expensive houses, the best average is usually the:",
            a: "median",
            w: ["mean", "range", "sum"],
          },
          {
            q: "Which average uses every value in the data?",
            a: "The mean",
            w: ["The median", "The mode", "The middle class"],
          },
        ]),
      ],
    },
  ],
};

// ---------------- Chapter 19: Measures of dispersion ----------------

const meanDeviation: Maker = (rng) => {
  const n = rng.pick([4, 5, 6]);
  const m = rng.int(5, 15);
  const devs = Array.from({ length: n - 1 }, () => rng.int(-5, 5));
  devs.push(-devs.reduce((a, b) => a + b, 0));
  const xs = devs.map((d) => m + d);
  const md = devs.reduce((a, b) => a + Math.abs(b), 0) / n;
  return mk(
    `Find the mean deviation of ${xs.join(", ")}.`,
    num(md, 2),
    [num(devs.reduce((a, b) => a + b * b, 0) / n, 2), "0", num(md * 2, 2)].filter((v) => v !== num(md, 2)),
    [
      `Mean = ${xs.reduce((a, b) => a + b, 0)} ÷ ${n} = ${m}.`,
      `|x − mean|: ${devs.map((d) => Math.abs(d)).join(", ")}; total ${devs.reduce((a, b) => a + Math.abs(b), 0)}.`,
      `Mean deviation = ${devs.reduce((a, b) => a + Math.abs(b), 0)} ÷ ${n} = ${num(md, 2)}.`,
    ],
    (k) => num(md + k + 1, 2),
    "Use absolute values: without them the deviations from the mean always add up to 0.",
  );
};

const iqrList: Maker = (rng) => {
  const xs = Array.from({ length: 11 }, () => rng.int(10, 60)).sort((a, b) => a - b);
  const q1 = xs[2];
  const q3 = xs[8];
  const semi = rng.next() < 0.4;
  const v = semi ? (q3 - q1) / 2 : q3 - q1;
  return mk(
    `Find the ${semi ? "semi-interquartile range" : "interquartile range"} of: ${rng.shuffle(xs).join(", ")}.`,
    num(v),
    [num(xs[10] - xs[0]), num(semi ? q3 - q1 : (q3 - q1) / 2), num(xs[7] - xs[3])].filter((x) => x !== num(v)),
    [
      `In order: ${xs.join(", ")}. With 11 values, Q₁ is the 3rd value and Q₃ the 9th.`,
      `Q₁ = ${q1}, Q₃ = ${q3}; IQR = ${q3 - q1}${semi ? `, semi-IQR = ${num((q3 - q1) / 2)}` : ""}.`,
    ],
    (k) => num(v + k + 1),
  );
};

const coefVariation: Maker = (rng) => {
  const mean = rng.pick([20, 25, 40, 50, 80]);
  const sd = rng.int(2, 12);
  const cv = (sd / mean) * 100;
  return mk(
    `A set of marks has mean ${mean} and standard deviation ${sd}. Find the coefficient of variation.`,
    `${num(cv, 1)}%`,
    [`${num((mean / sd) * 100, 1)}%`, `${num(sd * mean, 1)}%`, `${num(cv / 100, 3)}%`],
    [`Coefficient of variation = (standard deviation ÷ mean) × 100%.`, `(${sd} ÷ ${mean}) × 100% = ${num(cv, 1)}%.`],
    (k) => `${num(cv + k + 1, 1)}%`,
    "A smaller coefficient of variation means the data are more consistent.",
  );
};

const C19: SyllabusChapter = {
  n: 19,
  title: "Measures of dispersion",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Dispersion",
      makers: [
        facts([
          { q: "Which of these measures dispersion (spread)?", a: "Standard deviation", w: ["Mean", "Median", "Mode"] },
          {
            q: "The range of a set of data is:",
            a: "highest value − lowest value",
            w: ["the middle value", "the most common value", "the sum ÷ the number of values"],
          },
        ]),
      ],
    },
    { title: "The mean deviation", makers: [meanDeviation] },
    { title: "Interquartile range and semi-interquartile range", makers: [iqrList, ...pick(SS2_CUMULATIVE, 1)] },
    {
      title: "Variance and standard deviation",
      makers: [...pick(SS2_DISCRETE_STATS, 4), ...pick(SS2_GROUPED_STATS, 3)],
    },
    { title: "Coefficient of variation", makers: [coefVariation] },
  ],
};

// ---------------- Chapter 20: Operations research ----------------

/** Linear programming: maximise/minimise at the corners of the feasible region. */
const linearProgramming: Maker = (rng) => {
  const X = rng.int(3, 8);
  const Y = rng.int(3, 8);
  const S = rng.int(Math.max(X, Y) + 1, X + Y - 1);
  const corners: [number, number][] = [
    [0, 0],
    [X, 0],
    [X, S - X],
    [S - Y, Y],
    [0, Y],
  ];
  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  const vals = corners.map(([x, y]) => a * x + b * y);
  const best = Math.max(...vals);
  const at = corners[vals.indexOf(best)];
  return mk(
    `Maximise P = ${a}x + ${b}y subject to x ≥ 0, y ≥ 0, x ≤ ${X}, y ≤ ${Y} and x + y ≤ ${S}.`,
    `${best} at ${pt(at[0], at[1])}`,
    [
      `${a * X + b * Y} at ${pt(X, Y)}`,
      `${vals[1]} at ${pt(X, 0)}`,
      `${vals[4]} at ${pt(0, Y)}`,
      `${vals[3]} at ${pt(S - Y, Y)}`,
    ].filter((v) => v !== `${best} at ${pt(at[0], at[1])}`),
    [
      `Corners of the feasible region: ${corners.map(([x, y]) => pt(x, y)).join(", ")}.`,
      `P at each: ${vals.join(", ")}.`,
      `The largest is ${best}, at ${pt(at[0], at[1])}.`,
    ],
    (k) => `${best + k + 1} at ${pt(at[0], at[1])}`,
    "The best value of a linear objective is always at a corner (vertex) of the feasible region.",
  );
};

/** Transportation: north-west corner rule for a 2 × 3 problem. */
const northWest: Maker = (rng) => {
  const supply = [rng.int(3, 8) * 10, rng.int(3, 8) * 10];
  const total = supply[0] + supply[1];
  const d1 = rng.int(2, Math.floor(total / 30)) * 10;
  const d2 = rng.int(1, Math.floor((total - d1) / 20)) * 10;
  const demand = [d1, d2, total - d1 - d2];
  const cost = [
    [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)],
    [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)],
  ];
  const s = supply.slice();
  const d = demand.slice();
  const alloc: [number, number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < 2 && j < 3) {
    const q = Math.min(s[i], d[j]);
    if (q > 0) alloc.push([i, j, q]);
    s[i] -= q;
    d[j] -= q;
    if (s[i] === 0) i++;
    else j++;
  }
  const tc = alloc.reduce((t, [r, c2, q]) => t + q * cost[r][c2], 0);
  return mk(
    `Two depots supply ${supply[0]} and ${supply[1]} bags; three shops need ${demand.join(", ")}. Unit costs (₦): depot 1 → ${cost[0].join(", ")}; depot 2 → ${cost[1].join(", ")}. Using the north-west corner rule, find the total cost.`,
    `₦${commas(tc)}`,
    [`₦${commas(tc + 10 * cost[0][0])}`, `₦${commas(total * Math.min(...cost.flat()))}`, `₦${commas(tc - 10)}`].filter(
      (v) => v !== `₦${commas(tc)}`,
    ),
    [
      `Start top-left and give each cell as much as it can take: ${alloc.map(([r, c2, q]) => `D${r + 1}→S${c2 + 1}: ${q}`).join("; ")}.`,
      `Cost = ${alloc.map(([r, c2, q]) => `${q} × ${cost[r][c2]}`).join(" + ")} = ₦${commas(tc)}.`,
    ],
    (k) => `₦${commas(tc + (k + 2) * 10)}`,
    "North-west corner: fill from the top-left, moving right when a shop is satisfied and down when a depot is empty.",
  );
};

/** Assignment: cheapest way to give 3 jobs to 3 workers (one each). */
const assignment: Maker = (rng) => {
  const c = [0, 1, 2].map(() => [rng.int(2, 15), rng.int(2, 15), rng.int(2, 15)]);
  const perms = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
  const costs = perms.map((p) => p.reduce((s, j, i) => s + c[i][j], 0));
  const best = Math.min(...costs);
  const p = perms[costs.indexOf(best)];
  const worst = Math.max(...costs);
  return mk(
    `Three workers A, B, C must each do one of jobs 1, 2, 3. Hours: A → ${c[0].join(", ")}; B → ${c[1].join(", ")}; C → ${c[2].join(", ")}. Find the least total time.`,
    `${best} hours`,
    [
      `${worst} hours`,
      `${c[0][0] + c[1][1] + c[2][2]} hours`,
      `${Math.min(...c[0]) + Math.min(...c[1]) + Math.min(...c[2])} hours`,
    ].filter((v) => v !== `${best} hours`),
    [
      `Try every one-to-one assignment (there are 3! = 6).`,
      `Totals: ${costs.join(", ")}.`,
      `Least: A→${p[0] + 1}, B→${p[1] + 1}, C→${p[2] + 1}, total ${best} hours.`,
    ],
    (k) => `${best + k + 1} hours`,
    "In an assignment, each worker gets exactly one job and each job exactly one worker.",
  );
};

const C20: SyllabusChapter = {
  n: 20,
  title: "Operations research",
  term: 3,
  world: "market",
  sections: [
    {
      title: "Definition of operations research",
      makers: [
        facts([
          {
            q: "Operations research is mainly about:",
            a: "using mathematics to make the best decisions with limited resources",
            w: ["building computers", "studying ancient history", "drawing maps"],
          },
          {
            q: "In operations research, the quantity to be maximised or minimised is the:",
            a: "objective function",
            w: ["constraint", "feasible region", "variable name"],
          },
        ]),
      ],
    },
    {
      title: "History and nature of operations research",
      makers: [
        facts([
          {
            q: "Operations research grew rapidly during:",
            a: "the Second World War",
            w: ["the Stone Age", "the 1990s only", "the colonial era"],
            why: "Teams of scientists used it to plan military operations, then industry adopted it.",
          },
          {
            q: "Operations research usually works with:",
            a: "teams from different disciplines",
            w: ["one person only", "no data", "guesswork only"],
          },
        ]),
      ],
    },
    {
      title: "Steps in operations research",
      makers: [
        facts([
          {
            q: "What is usually the first step in operations research?",
            a: "Define the problem",
            w: ["Implement the solution", "Test the model", "Write the report"],
          },
          {
            q: "After building and solving a model, you should:",
            a: "test the solution and then implement it",
            w: ["throw away the data", "stop at once", "change the objective"],
          },
        ]),
      ],
    },
    {
      title: "Models in operations research",
      makers: [
        facts([
          {
            q: "Which model shares goods from sources to destinations at least cost?",
            a: "Transportation model",
            w: ["Assignment model", "Inventory model", "Replacement model"],
          },
          {
            q: "Which model gives one job to each worker at least cost?",
            a: "Assignment model",
            w: ["Transportation model", "Queueing model", "Game model"],
          },
          {
            q: "A model that uses equations and inequalities is called a:",
            a: "mathematical (symbolic) model",
            w: ["physical model", "scale model", "verbal model"],
          },
        ]),
      ],
    },
    { title: "Simultaneous inequalities", makers: pick(SS2_INEQUALITIES, 3) },
    { title: "Linear programming", makers: [linearProgramming, ...pick(SS2_INEQUALITIES, 4)] },
    { title: "Transportation model", makers: [northWest] },
    { title: "Assignment models", makers: [assignment] },
  ],
};

export const FM1_PART2 = [C11, C12, C13, C14, C15, C16, C17, C18, C19, C20];

// Kept for later Further Maths parts.
