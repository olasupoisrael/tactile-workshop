// src/lib/class-practice/syllabus/ss3-part3.ts
// SSS 3 Chapters 15–21 (New Concept Mathematics SS 3, third term): functions,
// then the WAEC revision chapters on numbers, algebraic graphs, plane and
// solid shapes, constructions and theorems, mensuration, and statistics and
// probability. Revision sections reuse the SSS 1–2 makers, so every topic
// keeps getting fresh numbers.
import { fixed, frac, gcd, lin, nonZero, num, options, quad, signed, term } from "./helpers";
import { SS1_CONSTRUCTIONS, SS1_QUADS_LOCI, SS1_TRIANGLES_POLYGONS } from "./ss1-logic-geometry";
import { SS1_INDICES, SS1_QUADRATICS, SS1_VARIATION } from "./ss1-number";
import { SS1_PLANE_MENSURATION, SS1_SOLIDS, SS1_STATISTICS_1, SS1_STATISTICS_2 } from "./ss1-trig-mensuration";
import { SS2_APPROXIMATION, SS2_SEQUENCES, SS2_SIMULTANEOUS } from "./ss2-algebra";
import { SS2_CHORDS, SS2_CIRCLE_THEOREMS } from "./ss2-geometry";
import { SS2_CUMULATIVE, SS2_DISCRETE_STATS, SS2_GROUPED_STATS, SS2_PROBABILITY } from "./ss2-statistics";
import { SS3_LOGARITHMS, SS3_SOLIDS } from "./ss3-part1";
import { SS3_COORDINATES } from "./ss3-part2";
import type { SyllabusChapter } from "./types";

const PI = 22 / 7;
/**
 * Borrow the makers of other syllabus sections, by section title (preferred:
 * it survives sections being added) or by index.
 */
const pick = (ch: SyllabusChapter, ...refs: (number | string)[]) =>
  refs.flatMap((r) => {
    const sec = typeof r === "number" ? ch.sections[r] : ch.sections.find((s) => s.title === r);
    if (!sec) throw new Error(`pick: no section ${JSON.stringify(r)} in ${ch.title}`);
    return sec.makers;
  });

// ---------- Functions ----------

export const SS3_FUNCTIONS: SyllabusChapter = {
  n: 15,
  title: "Functions (mapping)",
  term: 3,
  world: "solar-lab",
  sections: [
    {
      title: "Meaning of a function",
      makers: [
        (rng) => {
          const xs = rng.shuffle([1, 2, 3, 4]);
          const ys = xs.map(() => rng.int(1, 9));
          const good = `{${xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ")}}`;
          const bad = (k: number) => {
            const r = [...xs.map((x, i) => `(${x}, ${ys[i]})`)];
            r[k] = `(${xs[0]}, ${ys[0] + k + 1})`;
            return `{${r.join(", ")}}`;
          };
          return {
            prompt: "Which of these relations is a function?",
            options: [good, bad(1), bad(2), bad(3)],
            steps: [
              "A function maps every element of the domain to exactly ONE image.",
              `In the others, ${xs[0]} is mapped to two different numbers.`,
            ],
            tip: "Many-to-one is allowed in a function; one-to-many is not.",
          };
        },
      ],
    },
    {
      title: "Notation for functions",
      makers: [
        (rng) => {
          const [a, b, c] = [nonZero(rng, -3, 4), rng.int(-5, 5), rng.int(-9, 9)];
          const x = rng.int(-4, 4);
          const v = a * x * x + b * x + c;
          return {
            prompt: `f(x) = ${quad(a, b, c)}. Find f(${signed(x)}).`,
            options: options(
              signed(v),
              [signed(a * x * x - b * x + c), signed(-a * x * x + b * x + c), signed(v + 1)],
              (k) => signed(v + k + 2),
            ),
            steps: [
              `Replace x with (${signed(x)}): ${a === 1 ? "" : a === -1 ? "−" : signed(a)}(${signed(x)})²${term(b, `(${signed(x)})`)}${term(c)}.`,
              `= ${signed(v)}.`,
            ],
          };
        },
        (rng) => {
          const [m, c] = [nonZero(rng, -5, 5), rng.int(-9, 9)];
          const x = rng.int(-6, 8);
          const v = m * x + c;
          return {
            prompt: `g(x) = ${lin(m, c)}. Find x if g(x) = ${signed(v)}.`,
            options: options(signed(x), [signed(m * v + c), signed(-x), frac(v + c, m)], (k) => signed(x + k)),
            steps: [
              `${lin(m, c)} = ${signed(v)}.`,
              m === 1
                ? `x = ${signed(v)} ${c >= 0 ? "−" : "+"} ${Math.abs(c)} = ${signed(x)}.`
                : `${lead1(m)}x = ${signed(v - c)}, so x = ${signed(x)}.`,
            ],
          };
        },
      ],
    },
    {
      title: "Types of functions: one-to-one, onto and many-to-one",
      makers: [
        (rng) => {
          const f = rng.pick([
            {
              f: "f(x) = x² on the real numbers",
              a: "Many-to-one",
              why: "f(2) = f(−2) = 4, so two inputs share one image.",
            },
            {
              f: "f(x) = 2x + 1 on the real numbers",
              a: "One-to-one",
              why: "Different inputs always give different outputs.",
            },
            { f: "f(x) = x³ on the real numbers", a: "One-to-one", why: "Each output comes from exactly one input." },
            { f: "f(x) = |x| on the integers", a: "Many-to-one", why: "f(3) = f(−3) = 3." },
            {
              f: "f(x) = 5 for every x",
              a: "Many-to-one",
              why: "Every input maps to the same image (a constant function).",
            },
          ]);
          return {
            prompt: `What type of mapping is ${f.f}?`,
            options: [
              f.a,
              f.a === "One-to-one" ? "Many-to-one" : "One-to-one",
              "One-to-many (not a function)",
              "It is not a mapping",
            ],
            steps: [f.why, `So it is ${f.a.toLowerCase()}.`],
          };
        },
      ],
    },
    {
      title: "Composite functions",
      makers: [
        (rng) => {
          const [a, b, c, d] = [nonZero(rng, -4, 4), rng.int(-6, 6), nonZero(rng, -4, 4), rng.int(-6, 6)];
          const x = rng.int(-3, 4);
          const gx = c * x + d;
          const fgx = a * gx + b;
          const gfx = c * (a * x + b) + d;
          return {
            prompt: `f(x) = ${lin(a, b)} and g(x) = ${lin(c, d)}. Find f(g(${signed(x)})).`,
            options: options(
              signed(fgx),
              [signed(gfx === fgx ? fgx + 3 : gfx), signed(gx), signed((a * x + b) * gx)],
              (k) => signed(fgx + k),
            ),
            steps: [
              `Work from the inside: g(${signed(x)}) = ${signed(gx)}.`,
              `f(${signed(gx)}) = ${signed(a)}(${signed(gx)})${term(b)} = ${signed(fgx)}.`,
            ],
            tip: "f(g(x)) means do g first, then f.",
          };
        },
        (rng) => {
          const [a, b, c, d] = [nonZero(rng, -4, 4), rng.int(-6, 6), nonZero(rng, -4, 4), rng.int(-6, 6)];
          return {
            prompt: `f(x) = ${lin(a, b)} and g(x) = ${lin(c, d)}. Find fg(x).`,
            options: options(
              lin(a * c, a * d + b),
              [lin(a * c, c * b + d), lin(a + c, b + d), lin(a * c, b * d)],
              (k) => lin(a * c, a * d + b + k),
            ),
            steps: [`fg(x) = f(${lin(c, d)}) = ${signed(a)}(${lin(c, d)})${term(b)}.`, `= ${lin(a * c, a * d + b)}.`],
          };
        },
      ],
    },
    {
      title: "Inverse functions",
      makers: [
        (rng) => {
          const a = nonZero(rng, -5, 5);
          const b = nonZero(rng, -9, 9);
          const ans = a === 1 ? lin(1, -b) : `(${lin(1, -b)})/${signed(a)}`;
          return {
            prompt: `Find f⁻¹(x) if f(x) = ${lin(a, b)}.`,
            options: options(
              ans,
              [a === 1 ? lin(1, b) : `(${lin(1, b)})/${signed(a)}`, lin(a, -b), `${lin(1, 0)}/${signed(a)}${term(-b)}`],
              (k) => `(${lin(1, -b + k)})/${signed(a)}`,
            ),
            steps: [
              `Let y = ${lin(a, b)} and make x the subject: x = (y ${b >= 0 ? "−" : "+"} ${Math.abs(b)}) ÷ ${signed(a)}.`,
              `Swap the letters: f⁻¹(x) = ${ans}.`,
            ],
            tip: "To find an inverse: write y = f(x), make x the subject, then swap x and y.",
          };
        },
        (rng) => {
          const a = nonZero(rng, -5, 5);
          const b = rng.int(-9, 9);
          const y = rng.int(-4, 6);
          const k = a * y + b;
          return {
            prompt: `f(x) = ${lin(a, b)}. Find f⁻¹(${signed(k)}).`,
            options: options(signed(y), [signed(a * k + b), signed(-y), signed(k)], (j) => signed(y + j + 1)),
            steps: [
              `f⁻¹(${signed(k)}) is the x with f(x) = ${signed(k)}.`,
              `${lin(a, b)} = ${signed(k)} gives x = ${signed(y)}.`,
            ],
          };
        },
      ],
    },
  ],
};

function lead1(m: number) {
  return m === 1 ? "" : m === -1 ? "−" : signed(m);
}

// ---------- Numbers and numeration (revision) ----------

export const SS3_NUMBERS: SyllabusChapter = {
  n: 16,
  title: "Numbers and numeration",
  term: 3,
  world: "market",
  sections: [
    { title: "Indices and logarithms", makers: [...pick(SS1_INDICES, 1, 2, 3), ...pick(SS3_LOGARITHMS, 2)] },
    {
      title: "Fractions, decimals, percentages and approximations",
      makers: [
        ...pick(SS2_APPROXIMATION, 2, 4),
        (rng) => {
          const cost = 500 * rng.int(2, 40);
          const p = rng.pick([5, 10, 12.5, 15, 20, 25, 30, 40]);
          const gain = rng.next() < 0.6;
          const sp = cost * (1 + ((gain ? 1 : -1) * p) / 100);
          return {
            prompt: `A trader buys a radio for ₦${cost.toLocaleString("en-NG")} and sells it for ₦${sp.toLocaleString("en-NG")}. Find the percentage ${gain ? "profit" : "loss"}.`,
            options: options(
              `${p}%`,
              [`${num((Math.abs(sp - cost) / sp) * 100, 1)}%`, `${num(p / 2, 1)}%`, `${num(p + 5, 1)}%`],
              (k) => `${num(p + 2.5 * k, 1)}%`,
            ),
            steps: [
              `${gain ? "Profit" : "Loss"} = ₦${Math.abs(sp - cost).toLocaleString("en-NG")}.`,
              `Percentage = ${Math.abs(sp - cost)} ÷ ${cost} × 100 = ${p}%.`,
            ],
            tip: "Profit or loss percent is always worked on the COST price.",
          };
        },
        (rng) => {
          const [a, b, c, d] = [rng.int(1, 5), rng.int(2, 9), rng.int(1, 5), rng.int(2, 9)];
          const n = a * d + c * b;
          const dd = b * d;
          return {
            prompt: `Simplify ${a}/${b} + ${c}/${d}.`,
            options: options(frac(n, dd), [frac(a + c, b + d), frac(a * c, b * d), frac(n + dd, dd)], (k) =>
              frac(n + k, dd),
            ),
            steps: [`L.C.M. of the denominators: use ${dd}.`, `${a * d}/${dd} + ${c * b}/${dd} = ${frac(n, dd)}.`],
          };
        },
      ],
    },
    { title: "Algebraic processes", makers: [...pick(SS1_QUADRATICS, 2, 3), ...pick(SS1_VARIATION, 0)] },
    { title: "Variation: direct, inverse, joint and partial", makers: pick(SS1_VARIATION, 2, 3, 4, 5) },
    { title: "Arithmetic progression (A.P.)", makers: pick(SS2_SEQUENCES, "The nth term of an arithmetic progression", "Sum of terms of an AP") },
    { title: "Geometric progression (G.P.)", makers: pick(SS2_SEQUENCES, "The nth term of a GP", "Sum of a GP", "The sum of a GP to infinity") },
  ],
};

// ---------- Algebraic graphs ----------

export const SS3_GRAPHS: SyllabusChapter = {
  n: 17,
  title: "Algebraic graphs",
  term: 3,
  world: "football",
  sections: [
    { title: "Linear graphs", makers: pick(SS3_COORDINATES, 1) },
    {
      title: "Graphs of simultaneous linear equations",
      makers: [
        (rng) => {
          const [x, y] = [rng.int(-4, 5), rng.int(-4, 5)];
          const m1 = nonZero(rng, -3, 3);
          let m2 = nonZero(rng, -3, 3);
          if (m2 === m1) m2 = -m1 || 2;
          const [c1, c2] = [y - m1 * x, y - m2 * x];
          return {
            prompt: `The graphs of y = ${lin(m1, c1)} and y = ${lin(m2, c2)} are drawn. At which point do they cross?`,
            options: options(
              `(${signed(x)}, ${signed(y)})`,
              [`(${signed(y)}, ${signed(x)})`, `(0, ${signed(c1)})`, `(${signed(-x)}, ${signed(y)})`],
              (k) => `(${signed(x + k)}, ${signed(y)})`,
            ),
            steps: [
              `The crossing point satisfies both: ${lin(m1, c1)} = ${lin(m2, c2)}.`,
              `${signed(m1 - m2)}x = ${signed(c2 - c1)}, so x = ${signed(x)} and y = ${signed(y)}.`,
            ],
            tip: "The solution of two simultaneous equations is where their graphs cross.",
          };
        },
      ],
    },
    {
      title: "Quadratic graphs",
      makers: [
        ...pick(SS1_QUADRATICS, 5),
        (rng) => {
          const a = nonZero(rng, -3, 3);
          const h = rng.int(-4, 4);
          const k = rng.int(-6, 6);
          const b = -2 * a * h;
          const c = a * h * h + k;
          return {
            prompt: `For the graph of y = ${quad(a, b, c)}, find the line of symmetry and the ${a > 0 ? "minimum" : "maximum"} value of y.`,
            options: options(
              `x = ${signed(h)}; ${a > 0 ? "minimum" : "maximum"} ${signed(k)}`,
              [
                `x = ${signed(-h)}; ${a > 0 ? "minimum" : "maximum"} ${signed(k)}`,
                `x = ${signed(h)}; ${a > 0 ? "minimum" : "maximum"} ${signed(c)}`,
                `x = ${signed(h)}; ${a > 0 ? "maximum" : "minimum"} ${signed(k)}`,
              ],
              (j) => `x = ${signed(h)}; ${a > 0 ? "minimum" : "maximum"} ${signed(k + j)}`,
            ),
            steps: [
              `Line of symmetry: x = −b/(2a) = ${signed(-b)}/(${signed(2 * a)}) = ${signed(h)}.`,
              `y at x = ${signed(h)} is ${signed(k)}; the curve opens ${a > 0 ? "upwards, so this is a minimum" : "downwards, so this is a maximum"}.`,
            ],
          };
        },
      ],
    },
    { title: "Graphical solution of quadratic and linear equations", makers: pick(SS2_SIMULTANEOUS, 2) },
  ],
};

// ---------- Plane and solid shapes ----------

export const SS3_SHAPES: SyllabusChapter = {
  n: 18,
  title: "Plane and solid shapes",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Plane shapes: properties, areas and perimeters",
      makers: [
        ...pick(SS1_PLANE_MENSURATION, "Perimeter and area of plane shapes"),
        (rng) => {
          const [p, q] = [2 * rng.int(3, 12), 2 * rng.int(3, 12)];
          return {
            prompt: `The diagonals of a rhombus are ${p} cm and ${q} cm. Find its area.`,
            options: options(
              `${(p * q) / 2} cm²`,
              [`${p * q} cm²`, `${p + q} cm²`, `${(p * q) / 4} cm²`],
              (k) => `${(p * q) / 2 + k} cm²`,
            ),
            steps: [
              "Area of a rhombus (or kite) = ½ × product of the diagonals.",
              `½ × ${p} × ${q} = ${(p * q) / 2} cm².`,
            ],
          };
        },
      ],
    },
    { title: "Solid shapes: properties, surface areas and volumes", makers: pick(SS1_SOLIDS, 0, 1, 2, 3, 4) },
    {
      title: "Compound (composite) shapes",
      makers: [
        ...pick(SS1_SOLIDS, 6),
        (rng) => {
          const d = 7 * rng.int(1, 3);
          const l = rng.int(10, 30);
          const area = l * d + 0.5 * PI * (d / 2) ** 2;
          return {
            prompt: `A window is a rectangle ${l} cm long and ${d} cm wide with a semicircle on the ${d} cm side. Find its total area. (Take π = 22/7)`,
            options: options(
              `${num(area, 2)} cm²`,
              [`${num(l * d + PI * (d / 2) ** 2, 2)} cm²`, `${num(l * d + 0.5 * PI * d * d, 2)} cm²`, `${l * d} cm²`],
              (k) => `${num(area + 11 * k, 2)} cm²`,
            ),
            steps: [
              `Rectangle = ${l} × ${d} = ${l * d} cm².`,
              `Semicircle of radius ${num(d / 2)}: ½ × 22/7 × ${num(d / 2)}² = ${num(0.5 * PI * (d / 2) ** 2, 2)} cm².`,
              `Total = ${num(area, 2)} cm².`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Constructions and theorems ----------

export const SS3_CONSTRUCTIONS: SyllabusChapter = {
  n: 19,
  title: "Constructions and geometric theorems",
  term: 3,
  world: "tailor",
  sections: [
    { title: "Construction of lines, angles and plane shapes", makers: pick(SS1_CONSTRUCTIONS, 1, 2, 3) },
    { title: "Constructing and bisecting angles", makers: pick(SS1_CONSTRUCTIONS, 4) },
    { title: "Construction of triangles", makers: pick(SS1_CONSTRUCTIONS, 5) },
    {
      title: "Inscribed circle and circumcircle of a triangle",
      makers: [
        (rng) => {
          const inc = rng.next() < 0.5;
          return {
            prompt: `To construct the ${inc ? "inscribed circle (incircle)" : "circumscribed circle (circumcircle)"} of a triangle, its centre is found where:`,
            options: inc
              ? [
                  "the bisectors of the angles meet",
                  "the perpendicular bisectors of the sides meet",
                  "the medians meet",
                  "the altitudes meet",
                ]
              : [
                  "the perpendicular bisectors of the sides meet",
                  "the bisectors of the angles meet",
                  "the medians meet",
                  "the altitudes meet",
                ],
            steps: [
              inc
                ? "The incentre is the same distance from all three SIDES, so it lies on every angle bisector."
                : "The circumcentre is the same distance from all three VERTICES, so it lies on every perpendicular bisector.",
            ],
            tip: "Incircle: angle bisectors, touches the sides. Circumcircle: perpendicular bisectors, passes through the vertices.",
          };
        },
        (rng) => {
          const [a, b, c] = rng.pick([
            [3, 4, 5],
            [5, 12, 13],
            [6, 8, 10],
            [8, 15, 17],
            [9, 12, 15],
            [7, 24, 25],
          ] as const);
          const circ = rng.next() < 0.5;
          const ans = circ ? num(c / 2) : num((a + b - c) / 2);
          return {
            prompt: `A right-angled triangle has sides ${a} cm, ${b} cm and ${c} cm. Find the radius of its ${circ ? "circumcircle" : "inscribed circle"}.`,
            options: options(
              `${ans} cm`,
              [circ ? `${num((a + b - c) / 2)} cm` : `${num(c / 2)} cm`, `${c} cm`, `${num((a + b) / 2)} cm`],
              (k) => `${num(Number(ans) + k)} cm`,
            ),
            steps: circ
              ? [
                  "In a right-angled triangle the hypotenuse is a diameter of the circumcircle (angle in a semicircle).",
                  `R = ${c} ÷ 2 = ${ans} cm.`,
                ]
              : [
                  "For a right-angled triangle the inradius is r = (a + b − c) ÷ 2.",
                  `r = (${a} + ${b} − ${c}) ÷ 2 = ${ans} cm.`,
                ],
          };
        },
      ],
    },
    { title: "Polygons", makers: pick(SS1_TRIANGLES_POLYGONS, 4) },
    { title: "Loci and their applications", makers: pick(SS1_QUADS_LOCI, 2, 3) },
    {
      title: "Geometric theorems",
      makers: [
        ...pick(
          SS2_CIRCLE_THEOREMS,
          "Angles at the centre of a circle",
          "Angle in a semicircle",
          "Angles in the same segment of a circle",
          "Cyclic quadrilaterals",
          "Tangents and angles in the alternate segment",
        ),
        ...pick(SS1_TRIANGLES_POLYGONS, 1),
      ],
    },
  ],
};

// ---------- Further mensuration ----------

export const SS3_MENSURATION: SyllabusChapter = {
  n: 20,
  title: "Further mensuration",
  term: 3,
  world: "workshop",
  sections: [
    {
      title: "Circular arcs, sectors, chords and segments",
      makers: [...pick(SS1_PLANE_MENSURATION, "Length of an arc", "Perimeter of sectors and segments", "Area of a sector", "Area of a segment"), ...pick(SS2_CHORDS, 0)],
    },
    { title: "Surface areas and volumes of spheres and hemispheres", makers: pick(SS3_SOLIDS, 1) },
    {
      title: "Addition and subtraction of areas and volumes",
      makers: [
        (rng) => {
          const r = 7 * rng.int(1, 2);
          const t = rng.int(1, 3);
          const h = rng.int(10, 40);
          const R = r + t;
          const v = PI * (R * R - r * r) * h;
          return {
            prompt: `A pipe ${h} cm long has inner radius ${r} cm and thickness ${t} cm. Find the volume of material in it, to the nearest cm³. (Take π = 22/7)`,
            options: options(
              `${Math.round(v)} cm³`,
              [
                `${Math.round(PI * R * R * h)} cm³`,
                `${Math.round(PI * t * t * h)} cm³`,
                `${Math.round(PI * (R - r) ** 2 * h + PI * r * r * h)} cm³`,
              ],
              (k) => `${Math.round(v) + 22 * k} cm³`,
            ),
            steps: [
              `Outer radius = ${r} + ${t} = ${R} cm.`,
              `Volume = π(R² − r²)h = 22/7 × (${R * R} − ${r * r}) × ${h} = ${Math.round(v)} cm³.`,
            ],
          };
        },
        (rng) => {
          const [l, w] = [rng.int(10, 40), rng.int(6, 25)];
          const p = rng.int(1, 3);
          const area = (l + 2 * p) * (w + 2 * p) - l * w;
          return {
            prompt: `A rectangular lawn ${l} m by ${w} m has a path ${p} m wide all round it. Find the area of the path.`,
            options: options(
              `${area} m²`,
              [`${(l + p) * (w + p) - l * w} m²`, `${2 * p * (l + w)} m²`, `${(l + 2 * p) * (w + 2 * p)} m²`],
              (k) => `${area + 2 * k} m²`,
            ),
            steps: [
              `Outer rectangle: ${l + 2 * p} m by ${w + 2 * p} m = ${(l + 2 * p) * (w + 2 * p)} m².`,
              `Path = outer − lawn = ${(l + 2 * p) * (w + 2 * p)} − ${l * w} = ${area} m².`,
            ],
            tip: "A path all round adds its width on BOTH sides: length + 2 × width of path.",
          };
        },
      ],
    },
    {
      title: "Change of shape: melting and recasting",
      makers: [
        (rng) => {
          const r = rng.pick([3, 6]);
          const R = rng.pick([2, 3, 4, 6]);
          const h = (4 * r ** 3) / (3 * R * R);
          return {
            prompt: `A solid metal sphere of radius ${r} cm is melted and recast into a cylinder of radius ${R} cm. Find the height of the cylinder${Number.isInteger(h) ? "" : ", to 2 d.p."}.`,
            options: options(
              `${num(h, 2)} cm`,
              [
                `${num((4 * r ** 3) / (R * R), 2)} cm`,
                `${num(r ** 3 / (R * R), 2)} cm`,
                `${num((4 * r * r) / (3 * R), 2)} cm`,
              ],
              (k) => `${num(h + k, 2)} cm`,
            ),
            steps: [
              "The volume stays the same when the metal is recast.",
              `⁴⁄₃π × ${r}³ = π × ${R}² × h.`,
              `h = 4 × ${r ** 3} ÷ (3 × ${R * R}) = ${num(h, 2)} cm.`,
            ],
            tip: "When a solid is melted and reshaped, the VOLUME is unchanged; π cancels out.",
          };
        },
        (rng) => {
          const s = rng.pick([6, 9, 12, 18]);
          const r = rng.pick([1.5, 3]);
          const n = Math.floor(s ** 3 / ((4 / 3) * PI * r ** 3));
          return {
            prompt: `A cube of lead of side ${s} cm is melted to make small spheres of radius ${r} cm. How many complete spheres can be made? (Take π = 22/7)`,
            options: options(
              String(n),
              [
                String(n + 1),
                String(Math.floor(s ** 3 / (PI * r ** 3))),
                String(Math.floor((s * s) / (4 * PI * r * r))),
              ],
              (k) => String(n - k),
            ),
            steps: [
              `Volume of cube = ${s}³ = ${s ** 3} cm³.`,
              `Volume of one sphere = ⁴⁄₃ × 22/7 × ${r}³ = ${fixed((4 / 3) * PI * r ** 3, 2)} cm³.`,
              `${s ** 3} ÷ ${fixed((4 / 3) * PI * r ** 3, 2)} = ${fixed(s ** 3 / ((4 / 3) * PI * r ** 3), 2)}, so ${n} complete spheres.`,
            ],
          };
        },
        (rng) => {
          const r = 7;
          const h = rng.int(10, 30);
          const [l, w] = [rng.pick([20, 22, 28, 35]), rng.pick([10, 11, 14])];
          const v = PI * r * r * h;
          const depth = v / (l * w);
          return {
            prompt: `Water fills a cylinder of radius ${r} cm to a depth of ${h} cm. It is poured into a rectangular tank ${l} cm by ${w} cm. How deep is the water in the tank, to 2 d.p.? (Take π = 22/7)`,
            options: options(
              `${num(depth, 2)} cm`,
              [`${num(v / (l * w * 2), 2)} cm`, `${num((PI * r * h) / (l * w), 2)} cm`, `${num(depth + 1, 2)} cm`],
              (k) => `${num(depth + k + 2, 2)} cm`,
            ),
            steps: [
              `Volume of water = 22/7 × ${r}² × ${h} = ${num(v)} cm³.`,
              `Depth = volume ÷ base area = ${num(v)} ÷ (${l} × ${w}) = ${num(depth, 2)} cm.`,
            ],
          };
        },
      ],
    },
  ],
};

// ---------- Statistics and probability ----------

export const SS3_STATISTICS: SyllabusChapter = {
  n: 21,
  title: "Statistics and probability",
  term: 3,
  world: "clinic",
  sections: [
    {
      title: "Data presentation: bar chart, pie chart, histogram, frequency polygon and ogive",
      makers: [...pick(SS1_STATISTICS_1, 2, 3), ...pick(SS1_STATISTICS_2, 0, 1, 2), ...pick(SS2_CUMULATIVE, 0)],
    },
    {
      title: "Mean, mode and median",
      makers: [...pick(SS2_DISCRETE_STATS, 0, 1, 2), ...pick(SS2_GROUPED_STATS, 0, 1, 2)],
    },
    {
      title: "Range, mean deviation and standard deviation",
      makers: [
        ...pick(SS2_DISCRETE_STATS, 4),
        ...pick(SS2_GROUPED_STATS, 3),
        (rng) => {
          let xs: number[] = [];
          for (;;) {
            xs = Array.from({ length: 5 }, () => rng.int(1, 15));
            if (xs.reduce((s, v) => s + v, 0) % 5 === 0) break;
          }
          const mean = xs.reduce((s, v) => s + v, 0) / 5;
          const md = xs.reduce((s, v) => s + Math.abs(v - mean), 0) / 5;
          return {
            prompt: `Find the mean deviation of ${xs.join(", ")}.`,
            options: options(
              num(md, 2),
              [
                num(Math.max(...xs) - Math.min(...xs), 2),
                num(Math.sqrt(xs.reduce((s, v) => s + (v - mean) ** 2, 0) / 5), 2),
                num(mean, 2),
              ],
              (k) => num(md + k, 2),
            ),
            steps: [
              `Mean = ${num(mean)}.`,
              `Distances from the mean: ${xs.map((v) => num(Math.abs(v - mean))).join(", ")}.`,
              `Mean deviation = ${num(xs.reduce((s, v) => s + Math.abs(v - mean), 0))} ÷ 5 = ${num(md, 2)}.`,
            ],
            tip: "Mean deviation uses the size of each distance from the mean, ignoring signs.",
          };
        },
      ],
    },
    {
      title: "Axioms of probability",
      makers: [
        (rng) => {
          const d = rng.int(9, 20);
          let n = rng.int(1, 8);
          while (gcd(n, d) !== 1) n += 1;
          return {
            prompt: `The probability that it rains tomorrow is ${n}/${d}. What is the probability that it does not rain?`,
            options: options(frac(d - n, d), [frac(n, d), frac(d, n), frac(d - n, n)], (k) => frac(d - n + k, d)),
            steps: ["P(A′) = 1 − P(A).", `= 1 − ${n}/${d} = ${frac(d - n, d)}.`],
          };
        },
        (rng) => {
          const bad = rng.pick(["1.2", "−0.3", "5/4", "−1/2"]);
          const good = rng.shuffle(["0", "1", "0.75", "3/8", "0.05"]).slice(0, 3);
          return {
            prompt: "Which of these CANNOT be a probability?",
            options: [bad, good[0], good[1], good[2]],
            steps: ["Every probability lies from 0 (impossible) to 1 (certain).", `${bad} lies outside that range.`],
            tip: "0 ≤ P(A) ≤ 1, and the probabilities of all possible outcomes add up to 1.",
          };
        },
      ],
    },
    { title: "Addition and multiplication laws of probability", makers: pick(SS2_PROBABILITY, 2, 3) },
    { title: "Tree diagrams", makers: pick(SS2_PROBABILITY, 4, 5) },
  ],
};
