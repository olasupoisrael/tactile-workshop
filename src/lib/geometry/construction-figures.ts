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

// ---------- 135° = 90° + 45°, built one compass move at a time ----------

type Curve = NonNullable<PlaneFigure["curves"]>[number];

/** One stage of a construction: what it adds to the drawing, and the words for it. */
export type ConstructionStage = {
  say: string;
  /** The same move in a few words (used as an answer option). */
  short?: string;
  pts?: Record<string, P2>;
  named?: string[];
  arcs?: Curve[];
  segs?: Seg[];
  angles?: Ang[];
  /** Where to print point names that would sit on an arc or line. */
  nameDir?: Record<string, number>;
};

export const compassArc = (c: P2, r: number, from: number, to: number): Curve => ({
  pts: arcPts(c, r, from, to),
  tone: "adire",
  width: 1.4,
});
/** Direction from c to p, in degrees. */
export const towards = (p: P2, c: P2) => (Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI;

/** First compass opening (OP = OQ = OR), and the crossing point Y of the perpendicular. */
const R1 = 1.4;
const Y135: P2 = [0, 2.5];
const P135: P2 = [R1, 0];
const Q135: P2 = [-R1, 0];
const R135: P2 = [0, R1];
/** Equal arcs of radius R1 from Q and R meet on the bisector of ∠YOB. */
const Z135: P2 = [-R1, R1];
const WIDE = Math.hypot(R1, Y135[1]);

/**
 * Constructing ∠AOZ = 135° at O on the straight line AOB, the way the textbook
 * lays it out: a perpendicular OY (90°), then bisect the right angle YOB on the
 * other side of OY (45°), so ∠AOZ = 90° + 45°.
 */
export const ANGLE_135_STAGES: readonly ConstructionStage[] = [
  {
    say: "Draw a straight line AB and mark the point O on it.",
    short: "Draw the line AB and mark O on it.",
    pts: { O: [0, 0], A: [3, 0], B: [-3, 0] },
    named: ["O", "A", "B"],
    segs: [seg("B", "A")],
  },
  {
    say: "With centre O, draw arcs to cut OA at P and OB at Q.",
    short: "With centre O, draw arcs to cut OA at P and OB at Q.",
    pts: { P: P135, Q: Q135 },
    named: ["P", "Q"],
    arcs: [compassArc([0, 0], R1, -15, 15), compassArc([0, 0], R1, 165, 195)],
  },
  {
    say: "Open the compasses wider. With centres P and Q, draw arcs to meet at Y above O.",
    short: "With centres P and Q, draw wider arcs to meet at Y.",
    pts: { Y: Y135 },
    named: ["Y"],
    nameDir: { Y: 20 },
    arcs: [
      compassArc(P135, WIDE, towards(Y135, P135) - 12, towards(Y135, P135) + 12),
      compassArc(Q135, WIDE, towards(Y135, Q135) - 12, towards(Y135, Q135) + 12),
    ],
  },
  {
    say: "Join OY. ∠AOY = 90°, so the angle on the other side, ∠YOB, is also 90°.",
    short: "Join OY, making ∠AOY = 90°.",
    pts: { Yt: [0, 3.2] },
    segs: [seg("O", "Yt", undefined, { tone: "leaf" })],
    angles: [{ at: "O", a: "A", b: "Y", right: true }],
  },
  {
    say: "Now bisect ∠YOB. With centre O and the first opening, draw an arc from Q to cut OY at R.",
    short: "With centre O, draw an arc from Q to cut OY at R.",
    pts: { R: R135 },
    named: ["R"],
    nameDir: { R: 150 },
    arcs: [compassArc([0, 0], R1, 82, 188)],
  },
  {
    say: "With centres Q and R and the same opening, draw arcs to meet at Z.",
    short: "With centres Q and R, draw equal arcs to meet at Z.",
    pts: { Z: Z135 },
    named: ["Z"],
    nameDir: { Z: 200 },
    arcs: [
      compassArc(Q135, R1, towards(Z135, Q135) - 14, towards(Z135, Q135) + 14),
      compassArc(R135, R1, towards(Z135, R135) - 14, towards(Z135, R135) + 14),
    ],
  },
  {
    say: "Join OZ. ∠YOZ = 90° ÷ 2 = 45°, so ∠AOZ = 90° + 45° = 135°.",
    short: "Join OZ, making ∠AOZ = 135°.",
    pts: { Zt: onCircle(135, 3.1) },
    segs: [seg("O", "Zt", undefined, { tone: "ankara" })],
    angles: [
      { at: "O", a: "Y", b: "Z", label: "45°", tone: "adire", radius: 30 },
      { at: "O", a: "A", b: "Z", label: "135°", tone: "ankara", radius: 56 },
    ],
  },
];

/** Put stages 0..upto together into one drawing. */
export function stagesFigure(
  stages: readonly ConstructionStage[],
  upto: number,
  frame?: PlaneFigure["frame"],
): PlaneFigure {
  const points: Record<string, P2> = {};
  const named: string[] = [];
  const curves: Curve[] = [];
  const segments: Seg[] = [];
  const angles: Ang[] = [];
  const nameDir: Record<string, number> = {};
  for (const m of stages.slice(0, upto + 1)) {
    Object.assign(points, m.pts);
    Object.assign(nameDir, m.nameDir);
    named.push(...(m.named ?? []));
    curves.push(...(m.arcs ?? []));
    segments.push(...(m.segs ?? []));
    angles.push(...(m.angles ?? []));
  }
  return { kind: "plane", ...(frame ? { frame } : {}), points, named, dots: named, curves, segments, angles, nameDir };
}

/** Frame that fits every stage of the 135° construction. */
export const ANGLE_135_FRAME: NonNullable<PlaneFigure["frame"]> = { min: [-3.2, -0.6], max: [3.2, 3.4] };

/**
 * The 135° construction drawn up to a stage, for questions. `ask` swaps the
 * finished angle marks for one "?" (∠AOZ, ∠YOZ or ∠BOZ), with nothing else
 * numbered, so the drawing never gives the answer away.
 */
export function angle135Figure(upto: number, ask?: "AOZ" | "YOZ" | "BOZ"): PlaneFigure {
  const fig = stagesFigure(ANGLE_135_STAGES, upto, ANGLE_135_FRAME);
  if (!ask) return { ...fig, alt: `Constructing 135° at O on the line AB: ${ANGLE_135_STAGES[upto].say}` };
  const [a, b] = ask === "AOZ" ? ["A", "Z"] : ask === "YOZ" ? ["Y", "Z"] : ["B", "Z"];
  return {
    ...fig,
    angles: [
      { at: "O", a: "A", b: "Y", right: true },
      { at: "O", a, b, label: "?", tone: "ankara", radius: ask === "AOZ" ? 56 : 30 },
    ],
    alt: `AOB is a straight line, OY is perpendicular to it and OZ bisects angle YOB. Angle ${ask} is asked for.`,
  };
}
