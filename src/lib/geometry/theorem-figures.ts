// src/lib/geometry/theorem-figures.ts
// Labelled diagrams for angle, triangle, polygon and parallelogram questions
// (SSS 1 basic geometrical theorems; JSS reuses them). Unknowns are "?".
import { onCircle, triangleFromAngles, type P2, type PlaneFigure } from "./plane";

type Seg = NonNullable<PlaneFigure["segments"]>[number];
type Ang = NonNullable<PlaneFigure["angles"]>[number];

const isUnknown = (l?: string) => Boolean(l && (l.includes("?") || /^[a-z]$|x/.test(l)));
const seg = (a: string, b: string, label?: string, extra: Partial<Seg> = {}): Seg => ({
  a,
  b,
  ...(label ? { label, tone: label.includes("?") ? "ankara" : undefined } : {}),
  ...extra,
});
const ang = (at: string, a: string, b: string, label: string, extra: Partial<Ang> = {}): Ang => ({
  at,
  a,
  b,
  label,
  tone: isUnknown(label) ? "ankara" : "adire",
  ...extra,
});
const along = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** Angles side by side on a straight line LR at O, in degrees from the right. */
export function lineAnglesFigure(sizes: readonly number[], labels: readonly string[]): PlaneFigure {
  const pts: Record<string, P2> = { O: [0, 0], R: [1.3, 0], L: [-1.3, 0] };
  const rays: string[] = ["R"];
  let t = 0;
  sizes.slice(0, -1).forEach((s, i) => {
    t += s;
    pts[`P${i}`] = onCircle(t, 1.15);
    rays.push(`P${i}`);
  });
  rays.push("L");
  return {
    kind: "plane",
    points: pts,
    named: ["O"],
    dots: ["O"],
    segments: [{ a: "L", b: "R" }, ...rays.slice(1, -1).map((r) => ({ a: "O", b: r }))],
    angles: labels.map((l, i) => ang("O", rays[i], rays[i + 1], l, { radius: 22 + (i % 2) * 6 })),
    nameDir: { O: 270 },
    alt: "Angles next to each other on a straight line.",
  };
}

/** Two straight lines AB and CD crossing at O; the angle AOC is `a`. */
export function crossingLinesFigure(a: number, labels: { aoc: string; bod?: string; cob?: string }): PlaneFigure {
  return {
    kind: "plane",
    points: { O: [0, 0], A: [1.3, 0], B: [-1.3, 0], C: onCircle(a, 1.3), D: onCircle(a + 180, 1.3) },
    segments: [seg("A", "B"), seg("C", "D")],
    angles: [
      ang("O", "A", "C", labels.aoc),
      ...(labels.bod ? [ang("O", "B", "D", labels.bod)] : []),
      ...(labels.cob ? [ang("O", "C", "B", labels.cob, { radius: 26 })] : []),
    ],
    nameDir: { O: 270 },
    alt: "Two straight lines AB and CD crossing at O.",
  };
}

/** Triangle ABC with angles A and B; optional exterior angle at C (AC produced to D). */
export function triangleAnglesFigure(A: number, B: number, labels: { A: string; B: string; C?: string; ext?: string }): PlaneFigure {
  const t = triangleFromAngles(6, A, B);
  const pts: Record<string, P2> = { A: t.A, B: t.B, C: t.C };
  const angles: Ang[] = [ang("A", "B", "C", labels.A), ang("B", "C", "A", labels.B)];
  const segments: Seg[] = [seg("A", "B"), seg("B", "C"), seg("C", "A")];
  if (labels.C) angles.push(ang("C", "A", "B", labels.C));
  if (labels.ext) {
    pts.D = along(t.A, t.C, 1.45);
    segments.push({ a: "C", b: "D", dashed: true });
    angles.push(ang("C", "B", "D", labels.ext));
  }
  return {
    kind: "plane",
    points: pts,
    polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
    segments,
    angles,
    alt: labels.ext ? "Triangle ABC with side AC produced to D." : "Triangle ABC.",
  };
}

/** Right-angled triangle with the right angle at B: legs AB (vertical) and BC. */
export function rightTriangleFigure(ab: number, bc: number, labels: { ab?: string; bc?: string; ac?: string }): PlaneFigure {
  return {
    kind: "plane",
    points: { A: [0, ab], B: [0, 0], C: [bc, 0] },
    polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
    segments: [seg("A", "B", labels.ab), seg("B", "C", labels.bc), seg("A", "C", labels.ac)],
    angles: [{ at: "B", a: "C", b: "A", right: true }],
    alt: "Right-angled triangle ABC with the right angle at B.",
  };
}

/** Isosceles triangle with apex `names[0]` and equal sides tick-marked; optional base produced. */
export function isoscelesFigure(
  apex: number,
  names: readonly [string, string, string],
  labels: { apex: string; base?: string; ext?: string },
): PlaneFigure {
  const [p, q, r] = names;
  const half = (apex * Math.PI) / 360;
  const h = 1 / Math.tan(half);
  const pts: Record<string, P2> = { [p]: [0, h], [q]: [-1, 0], [r]: [1, 0] };
  const segments: Seg[] = [seg(p, q, undefined, { ticks: 1 }), seg(p, r, undefined, { ticks: 1 }), seg(q, r)];
  const angles: Ang[] = [ang(p, q, r, labels.apex)];
  if (labels.base) angles.push(ang(q, r, p, labels.base));
  if (labels.ext) {
    pts.D = [2.1, 0];
    segments.push({ a: r, b: "D", dashed: true });
    angles.push(ang(r, p, "D", labels.ext));
  }
  return {
    kind: "plane",
    points: pts,
    polygons: [{ pts: [p, q, r], tone: "danfo" }],
    segments,
    angles,
    alt: `Isosceles triangle ${names.join("")} with ${p}${q} = ${p}${r}.`,
  };
}

/** A whole regular polygon (when its name is given, counting sides gives nothing away). */
export function regularPolygonFigure(n: number): PlaneFigure {
  const pts: Record<string, P2> = {};
  const names: string[] = [];
  for (let i = 0; i < n; i++) {
    const k = `V${i}`;
    pts[k] = onCircle(-90 - 180 / n + (360 * i) / n);
    names.push(k);
  }
  return {
    kind: "plane",
    points: pts,
    named: [],
    dots: names,
    polygons: [{ pts: names, tone: "danfo" }],
    segments: names.map((k, i) => ({ a: k, b: names[(i + 1) % n] })),
    alt: `A polygon with ${n} sides.`,
  };
}

/**
 * Part of a regular polygon (a few corners, so the number of sides can't be
 * counted) with one interior or exterior angle marked.
 */
export function polygonCornerFigure(n: number, label: string, which: "interior" | "exterior"): PlaneFigure {
  const step = 360 / n;
  const pts: Record<string, P2> = {};
  const keys: string[] = [];
  for (let i = -2; i <= 2; i++) {
    const k = `V${i + 2}`;
    pts[k] = onCircle(90 + i * step, 3);
    keys.push(k);
  }
  pts.E = along(pts.V3, pts.V2, 1.7);
  return {
    kind: "plane",
    points: pts,
    named: [],
    dots: keys,
    segments: [
      ...keys.slice(0, -1).map((k, i) => ({ a: k, b: keys[i + 1] })),
      ...(which === "exterior" ? [{ a: "V2", b: "E", dashed: true }] : []),
    ],
    angles: [which === "exterior" ? ang("V2", "E", "V1", label) : ang("V2", "V3", "V1", label)],
    alt: `Part of a regular polygon with one ${which} angle marked.`,
  };
}

/** Triangles ABC and PQR with two sides and the included angle marked equal. */
export function sasPairFigure(ab: string, ac: string, angle: string): PlaneFigure {
  const t = { A: [0, 0] as P2, B: [3.2, 0] as P2, C: [1.1, 2.2] as P2 };
  const shift = (p: P2): P2 => [p[0] + 4.6, p[1]];
  return {
    kind: "plane",
    points: { A: t.A, B: t.B, C: t.C, P: shift(t.A), Q: shift(t.B), R: shift(t.C) },
    polygons: [
      { pts: ["A", "B", "C"], tone: "danfo" },
      { pts: ["P", "Q", "R"], tone: "danfo" },
    ],
    segments: [
      seg("A", "B", ab, { ticks: 1 }),
      seg("A", "C", ac, { ticks: 2 }),
      seg("B", "C"),
      seg("P", "Q", ab, { ticks: 1 }),
      seg("P", "R", ac, { ticks: 2 }),
      seg("Q", "R"),
    ],
    angles: [ang("A", "B", "C", angle), ang("P", "Q", "R", angle)],
    alt: "Triangles ABC and PQR with AB = PQ, AC = PR and angle A = angle P.",
  };
}

/** Parallelogram (names in order round it) with optional side, angle and diagonal labels. */
export function parallelogramFigure(
  names: readonly [string, string, string, string],
  labels: {
    sides?: readonly [string?, string?, string?, string?];
    angles?: readonly [string?, string?, string?, string?];
    diagonals?: { ao?: string; oc?: string };
  },
): PlaneFigure {
  const [a, b, c, d] = names;
  const pts: Record<string, P2> = { [a]: [0, 0], [b]: [4, 0], [c]: [5.3, 2.4], [d]: [1.3, 2.4] };
  const ring = [a, b, c, d];
  const segments: Seg[] = ring.map((n, i) =>
    seg(n, ring[(i + 1) % 4], labels.sides?.[i], { parallel: i % 2 === 0 ? 1 : 2, side: 1 }),
  );
  const angles: Ang[] = [];
  labels.angles?.forEach((l, i) => {
    if (l) angles.push(ang(ring[i], ring[(i + 1) % 4], ring[(i + 3) % 4], l));
  });
  if (labels.diagonals) {
    pts.O = along(pts[a], pts[c], 0.5);
    segments.push(seg(a, "O", labels.diagonals.ao, { tone: "adire" }), seg("O", c, labels.diagonals.oc, { tone: "adire" }), { a: b, b: d, dashed: true });
  }
  return {
    kind: "plane",
    points: pts,
    named: [...ring, ...(labels.diagonals ? ["O"] : [])],
    polygons: [{ pts: ring, tone: "danfo" }],
    segments,
    angles,
    nameDir: labels.diagonals ? { O: 270 } : undefined,
    alt: `Parallelogram ${names.join("")}.`,
  };
}

/** Triangle ABC with M, N the mid-points of AB and AC joined. */
export function midpointFigure(labels: { bc?: string; mn?: string; ab?: string; ac?: string }): PlaneFigure {
  const A: P2 = [1.6, 3];
  const B: P2 = [0, 0];
  const C: P2 = [5, 0];
  return {
    kind: "plane",
    points: { A, B, C, M: along(A, B, 0.5), N: along(A, C, 0.5) },
    polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
    segments: [
      seg("A", "M", undefined, { ticks: 1 }),
      seg("M", "B", undefined, { ticks: 1 }),
      seg("A", "N", undefined, { ticks: 2 }),
      seg("N", "C", undefined, { ticks: 2 }),
      // Whole-side lengths, printed beside the full side.
      ...(labels.ab ? [{ ...seg("A", "B", labels.ab), labelAt: 0.3 }] : []),
      ...(labels.ac ? [{ ...seg("A", "C", labels.ac), labelAt: 0.3 }] : []),
      seg("B", "C", labels.bc, { parallel: 1 }),
      { ...seg("M", "N", labels.mn, { parallel: 1 }), tone: labels.mn?.includes("?") ? "ankara" : "adire" },
    ],
    nameDir: { M: 180, N: 0 },
    alt: "Triangle ABC with M and N the mid-points of AB and AC, joined by MN.",
  };
}

/** Three parallel lines cutting two transversals; intercept labels on each. */
export function interceptFigure(first: readonly [string, string], second: readonly [string, string], ratio: number): PlaneFigure {
  const ys = [2.6, 1.3, 0];
  const pts: Record<string, P2> = {};
  ys.forEach((y, i) => {
    pts[`L${i}`] = [-0.6, y];
    pts[`R${i}`] = [6.2, y];
  });
  // First transversal steep, second leaning, so the second's intercepts are longer.
  const xa = [0.6, 1.0, 1.4];
  const xb = [3.4, 3.4 + 1.3 * ratio * 0.9, 3.4 + 2.6 * ratio * 0.9];
  ys.forEach((y, i) => {
    pts[`A${i}`] = [xa[i], y];
    pts[`B${i}`] = [Math.min(xb[i], 6), y];
  });
  return {
    kind: "plane",
    points: pts,
    named: [],
    dots: ["A0", "A1", "A2", "B0", "B1", "B2"],
    segments: [
      ...[0, 1, 2].map((i) => ({ a: `L${i}`, b: `R${i}`, parallel: 1 as const })),
      seg("A0", "A1", first[0], { tone: "adire" }),
      seg("A1", "A2", first[1], { tone: "adire" }),
      seg("B0", "B1", second[0], { tone: "adire" }),
      seg("B1", "B2", second[1], { tone: "adire" }),
    ],
    alt: "Three parallel lines cut two transversals.",
  };
}

/** A line AB split into n equal parts by the equal intercept construction. */
export function divideLineFigure(n: number, abLabel: string, mark?: { at: number; label: string }): PlaneFigure {
  const L = 6;
  const pts: Record<string, P2> = { A: [0, 0], B: [L, 0] };
  const segs: Seg[] = [seg("A", "B", abLabel, { side: 1, labelAt: mark ? 0.72 : 0.5 })];
  const dir: P2 = [Math.cos(0.55), Math.sin(0.55)];
  const unit = 5.4 / n;
  for (let i = 1; i <= n; i++) pts[`S${i}`] = [dir[0] * unit * i, dir[1] * unit * i];
  for (let i = 1; i < n; i++) pts[`T${i}`] = [(L * i) / n, 0];
  segs.push({ a: "A", b: `S${n}`, dashed: true }, { a: `S${n}`, b: "B", tone: "leaf" });
  for (let i = 1; i < n; i++) segs.push({ a: `S${i}`, b: `T${i}`, dashed: true });
  const named = ["A", "B"];
  if (mark) {
    pts.P = [(L * mark.at) / n, 0];
    named.push("P");
    segs.push(seg("A", "P", mark.label, { side: 1, tone: "ankara" }));
  }
  return {
    kind: "plane",
    points: pts,
    named,
    dots: [...named, ...Array.from({ length: n }, (_, i) => `S${i + 1}`)],
    segments: segs,
    nameDir: { A: 180, B: 0, P: 270 },
    alt: `Line AB divided into ${n} equal parts using parallel lines.`,
  };
}
