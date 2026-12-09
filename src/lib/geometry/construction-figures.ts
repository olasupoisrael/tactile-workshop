// src/lib/geometry/construction-figures.ts
// Labelled diagrams for constructions, quadrilaterals and loci (SSS 1
// Chapters 11 and 12), plus `arcPts` for drawing compass arcs. Unknowns are "?".
import { onCircle, triangleFromSides, type P2, type PlaneFigure } from "./plane";

type Seg = NonNullable<PlaneFigure["segments"]>[number];
type Ang = NonNullable<PlaneFigure["angles"]>[number];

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
  tone: label.includes("?") ? "ankara" : "adire",
  ...extra,
});
const add = (p: P2, q: P2, k = 1): P2 => [p[0] + q[0] * k, p[1] + q[1] * k];

/** Points along a compass arc round c, radius r, from one angle to another (degrees). */
export function arcPts(c: P2, r: number, from: number, to: number): P2[] {
  const n = Math.max(6, Math.round(Math.abs(to - from) / 5));
  return Array.from({ length: n + 1 }, (_, i) => onCircle(from + ((to - from) * i) / n, r, c));
}

/**
 * Two parallel lines cut by a transversal. The given angle sits at P (top line,
 * between the line going right and the transversal going down to Q). The asked
 * angle is at Q.
 */
export function transversalFigure(
  a: number,
  kind: "corresponding" | "alternate" | "co-interior",
  given: string,
): PlaneFigure {
  const v: P2 = [Math.cos((a * Math.PI) / 180), -Math.sin((a * Math.PI) / 180)];
  const P: P2 = [0, 2];
  const Q = add(P, v, 2 / Math.sin((a * Math.PI) / 180));
  const left = Math.min(P[0], Q[0]) - 2;
  const right = Math.max(P[0], Q[0]) + 2;
  const pts: Record<string, P2> = {
    P,
    Q,
    L1: [left, 2],
    R1: [right, 2],
    L2: [left, 0],
    R2: [right, 0],
    U: add(P, v, -0.9),
    D: add(Q, v, 0.9),
    PR: [P[0] + 1, 2],
    QR: [Q[0] + 1, 0],
    QL: [Q[0] - 1, 0],
  };
  const asked =
    kind === "corresponding"
      ? ang("Q", "QR", "D", "?")
      : kind === "alternate"
        ? ang("Q", "QL", "P", "?")
        : ang("Q", "QR", "P", "?");
  return {
    kind: "plane",
    points: pts,
    named: ["P", "Q"],
    segments: [
      seg("L1", "R1", undefined, { parallel: 1 }),
      seg("L2", "R2", undefined, { parallel: 1 }),
      seg("U", "D", undefined, { tone: "adire" }),
    ],
    angles: [ang("P", "PR", "Q", given), asked],
    nameDir: { P: 135, Q: 225 },
    alt: `Two parallel lines cut by a transversal; ${given} at P, the ${kind} angle at Q is asked for.`,
  };
}

/** Perpendicular PN from P to the line AB, with PA and AN labelled. */
export function perpendicularFigure(
  an: number,
  pn: number,
  labels: { pa: string; an: string; pn: string },
): PlaneFigure {
  return {
    kind: "plane",
    points: { A: [0, 0], N: [an, 0], B: [an + Math.max(an * 0.6, 2), 0], P: [an, pn] },
    named: ["A", "N", "B", "P"],
    dots: ["P"],
    segments: [
      seg("A", "B"),
      seg("A", "N", labels.an, { side: 1 }),
      seg("P", "A", labels.pa),
      seg("P", "N", labels.pn, { dashed: true, side: 1 }),
    ],
    angles: [{ at: "N", a: "P", b: "B", right: true }],
    alt: `Perpendicular from P to AB meeting it at N; PA = ${labels.pa}, AN = ${labels.an}.`,
  };
}

/** P on the perpendicular bisector of AB, h above the mid-point M. */
export function bisectorPointFigure(ab: number, h: number, labels: { ab: string; h: string; pa: string }): PlaneFigure {
  return {
    kind: "plane",
    points: { A: [0, 0], B: [ab, 0], M: [ab / 2, 0], P: [ab / 2, h], Mb: [ab / 2, -Math.max(h * 0.25, 1)] },
    named: ["A", "B", "M", "P"],
    dots: ["P", "M"],
    segments: [
      seg("A", "M", undefined, { ticks: 1 }),
      seg("M", "B", undefined, { ticks: 1 }),
      seg("P", "Mb", undefined, { dashed: true, tone: "adire" }),
      seg("P", "M", labels.h, { side: 1, labelAt: 0.4 }),
      seg("P", "A", labels.pa),
      seg("P", "B", undefined, { dashed: true }),
    ],
    angles: [{ at: "M", a: "P", b: "B", right: true }],
    notes: [{ at: [ab / 2, -1.3 * Math.max(h * 0.25, 1)], text: `AB = ${labels.ab}` }],
    nameDir: { M: 225 },
    alt: `AB = ${labels.ab}; P is ${labels.h} above the mid-point M on the perpendicular bisector.`,
  };
}

/** A triangle with two sides given and the third side asked for. */
export function twoSidesFigure(a: number, b: number, labels: { a: string; b: string }): PlaneFigure {
  const c = (Math.abs(a - b) + a + b) / 2; // middle of the possible range, so the drawing gives nothing away
  const { A, B, C } = triangleFromSides(a, b, c);
  return {
    kind: "plane",
    points: { A, B, C },
    named: ["A", "B", "C"],
    polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
    segments: [seg("B", "C", labels.a), seg("C", "A", labels.b), seg("A", "B", "?")],
    alt: `Triangle with two sides ${labels.a} and ${labels.b}; the third side is unknown.`,
  };
}

/** One angle AOB of the given size. */
export function singleAngleFigure(deg: number, label: string): PlaneFigure {
  return {
    kind: "plane",
    points: { O: [0, 0], A: [2, 0], B: onCircle(deg, 2) },
    named: ["O", "A", "B"],
    segments: [seg("O", "A"), seg("O", "B")],
    angles: [ang("O", "A", "B", label, { radius: 24 })],
    alt: `An angle of ${label}.`,
  };
}

/** A quadrilateral ABCD with interior angles a, b, c (the fourth follows). */
export function quadAnglesFigure(
  a: number,
  b: number,
  c: number,
  labels: readonly [string, string, string, string],
): PlaneFigure {
  const dir = (t: number): P2 => [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)];
  const A: P2 = [0, 0];
  const B: P2 = [4, 0];
  let best: { C: P2; D: P2 } | undefined;
  for (const bc of [3, 2.5, 3.5, 2, 4, 1.5, 5]) {
    const C = add(B, dir(180 - b), bc);
    const dC = dir(360 - b - c); // direction C → D
    const dA = dir(a); // direction A → D
    // Solve A + s·dA = C + t·dC.
    const det = dA[0] * -dC[1] - dA[1] * -dC[0];
    if (Math.abs(det) < 1e-6) continue;
    const rx = C[0] - A[0];
    const ry = C[1] - A[1];
    const s = (rx * -dC[1] - ry * -dC[0]) / det;
    const t = (dA[0] * ry - dA[1] * rx) / det;
    if (s > 0.8 && t > 0.8 && s < 9 && t < 9) {
      best = { C, D: add(A, dA, s) };
      break;
    }
  }
  const { C, D } = best ?? { C: [4.5, 3] as P2, D: [0.5, 3] as P2 };
  return {
    kind: "plane",
    points: { A, B, C, D },
    named: ["A", "B", "C", "D"],
    polygons: [{ pts: ["A", "B", "C", "D"], tone: "danfo" }],
    segments: [seg("A", "B"), seg("B", "C"), seg("C", "D"), seg("D", "A")],
    angles: [
      ang("A", "B", "D", labels[0]),
      ang("B", "C", "A", labels[1]),
      ang("C", "D", "B", labels[2]),
      ang("D", "A", "C", labels[3]),
    ].filter((g) => g.label),
    alt: `Quadrilateral ABCD with angles ${labels.join(", ")}.`,
  };
}

/** Rectangle ABCD (AB along the bottom) with the diagonal AC dashed. */
export function rectangleFigure(ab: number, bc: number, labels: { ab: string; bc: string; ac: string }): PlaneFigure {
  return {
    kind: "plane",
    points: { A: [0, 0], B: [ab, 0], C: [ab, bc], D: [0, bc] },
    named: ["A", "B", "C", "D"],
    polygons: [{ pts: ["A", "B", "C", "D"], tone: "danfo" }],
    segments: [
      seg("A", "B", labels.ab, { side: 1 }),
      seg("B", "C", labels.bc, { side: 1 }),
      seg("C", "D"),
      seg("D", "A"),
      seg("A", "C", labels.ac, { dashed: true }),
    ],
    angles: [{ at: "B", a: "C", b: "A", right: true }],
    alt: `Rectangle with AB = ${labels.ab}, BC = ${labels.bc}; diagonal AC asked for.`,
  };
}

/** Rhombus ABCD with side s and angle at A; the shorter diagonal dashed. */
export function rhombusFigure(angA: number, labels: { side: string; angle: string; diag: string }): PlaneFigure {
  const D = onCircle(angA, 3);
  const pts: Record<string, P2> = { A: [0, 0], B: [3, 0], D, C: add(D, [3, 0]) };
  const short = angA < 90 ? (["B", "D"] as const) : (["A", "C"] as const);
  return {
    kind: "plane",
    points: pts,
    named: ["A", "B", "C", "D"],
    polygons: [{ pts: ["A", "B", "C", "D"], tone: "danfo" }],
    segments: [
      seg("A", "B", labels.side, { side: 1, ticks: 1 }),
      seg("B", "C", undefined, { ticks: 1 }),
      seg("C", "D", undefined, { ticks: 1 }),
      seg("D", "A", undefined, { ticks: 1 }),
      seg(short[0], short[1], labels.diag, { dashed: true }),
    ],
    angles: [ang("A", "B", "D", labels.angle)],
    alt: `Rhombus of side ${labels.side} with angle ${labels.angle}; shorter diagonal asked for.`,
  };
}

/** Two points A and B a distance apart, with the distance r marked from each. */
export function twoPointsFigure(ab: number, r: number, labels: { ab: string; r: string }): PlaneFigure {
  return {
    kind: "plane",
    points: { A: [0, 0], B: [ab, 0], RA: onCircle(115, r), RB: onCircle(65, r, [ab, 0]) },
    named: ["A", "B"],
    dots: ["A", "B"],
    segments: [
      seg("A", "B", labels.ab, { side: 1 }),
      seg("A", "RA", labels.r, { dashed: true, tone: "adire" }),
      seg("B", "RB", labels.r, { dashed: true, tone: "adire" }),
    ],
    alt: `A and B are ${labels.ab} apart; points ${labels.r} from each are wanted.`,
  };
}
