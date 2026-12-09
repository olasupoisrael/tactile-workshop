// src/lib/geometry/plane-figures.ts
// Ready-made labelled diagrams for question makers: chords, circle theorems,
// triangles, elevation and bearings. Each builder takes the question's own
// numbers and letters, and marks the unknown with "?" in orange.
import { onCircle, walkBearing, type P2, type PlaneFigure, type PlaneTone } from "./plane";

type Seg = NonNullable<PlaneFigure["segments"]>[number];
type Ang = NonNullable<PlaneFigure["angles"]>[number];

const UNKNOWN = "?";
const toneFor = (label: string | undefined, known: PlaneTone = "adire"): PlaneTone => (label?.includes(UNKNOWN) ? "ankara" : known);
const seg = (a: string, b: string, label?: string, extra: Partial<Seg> = {}): Seg => ({
  a,
  b,
  ...(label ? { label, tone: label.includes(UNKNOWN) ? "ankara" : undefined } : {}),
  ...extra,
});
const ang = (at: string, a: string, b: string, label: string, extra: Partial<Ang> = {}): Ang => ({ at, a, b, label, tone: toneFor(label), ...extra });

// ---------- Chords ----------

/** Chord AB at distance d below the centre O of a circle of radius r; M is the midpoint. */
export function chordFigure(r: number, d: number, labels: { r?: string; d?: string; chord?: string; half?: string }): PlaneFigure {
  const h = Math.sqrt(Math.max(0, r * r - d * d));
  return {
    kind: "plane",
    points: { O: [0, 0], A: [-h, -d], B: [h, -d], M: [0, -d] },
    named: ["O", "A", "B"],
    dots: ["O", "A", "B"],
    circles: [{ c: "O", r }],
    segments: [
      seg("A", "B", labels.chord, { side: 1 }),
      seg("O", "M", labels.d, { dashed: true, side: -1 }),
      seg("O", "A", labels.r),
      ...(labels.half ? [seg("A", "M", labels.half)] : []),
    ],
    angles: [{ at: "M", a: "O", b: "B", right: true }],
    nameDir: { O: 90 },
    alt: "Circle with centre O and chord AB, with the perpendicular from O to AB.",
  };
}

/**
 * Chords AB and CD crossing at X (AX × XB must equal CX × XD). Drawn with each
 * part to the power 0.4, which keeps the products equal (so it is still a true
 * circle) but stops a 1 cm part next to a 49 cm part looking like a dot.
 */
export function crossingChordsFigure(
  rawAx: number,
  rawXb: number,
  rawCx: number,
  rawXd: number,
  labels: { ax?: string; xb?: string; cx?: string; xd?: string },
  soften = true,
): PlaneFigure {
  const k = soften ? 0.4 : 1;
  const [ax, xb, cx, xd] = [rawAx, rawXb, rawCx, rawXd].map((n) => n ** k);
  const R = (Math.max(ax + xb, cx + xd) / 2) * 1.12;
  const s = Math.sqrt(Math.max(0, R * R - ax * xb));
  const X: P2 = [s, 0];
  // Direction u with X·u = (xb − ax)/2 puts A at X + ax·u and B at X − xb·u.
  const dirAt = (p1: number, p2: number, side: 1 | -1): P2 => {
    const c = s > 1e-9 ? Math.max(-1, Math.min(1, (p2 - p1) / (2 * s))) : 0;
    const t = Math.acos(c) * side;
    return [Math.cos(t), Math.sin(t)];
  };
  const u = dirAt(ax, xb, 1);
  const w = dirAt(cx, xd, -1);
  const at = (d: P2, k: number): P2 => [X[0] + d[0] * k, X[1] + d[1] * k];
  return {
    kind: "plane",
    points: { O: [0, 0], A: at(u, ax), B: at(u, -xb), C: at(w, cx), D: at(w, -xd), X },
    named: ["A", "B", "C", "D", "X"],
    dots: ["A", "B", "C", "D", "X"],
    circles: [{ c: "O", r: R }],
    segments: [seg("A", "X", labels.ax), seg("X", "B", labels.xb), seg("C", "X", labels.cx), seg("X", "D", labels.xd)],
    alt: "Two chords AB and CD of a circle crossing at X.",
  };
}

/** Chord AB equal to the radius: triangle OAB with all three sides marked. */
export function chordEqualsRadiusFigure(label: string): PlaneFigure {
  return {
    kind: "plane",
    points: { O: [0, 0], A: onCircle(-120, 1), B: onCircle(-60, 1) },
    circles: [{ c: "O", r: 1 }],
    segments: [seg("O", "A", label), seg("O", "B", label), seg("A", "B", label)],
    angles: [ang("O", "A", "B", UNKNOWN)],
    nameDir: { O: 90 },
    alt: "Circle with centre O. Chord AB is as long as the radius.",
  };
}

/** Two equal chords (tick-marked) with their distances from the centre dashed. */
export function equalChordsFigure(): PlaneFigure {
  const P = onCircle(200);
  const Q = onCircle(290);
  const R = onCircle(70);
  const S = onCircle(-20);
  const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return {
    kind: "plane",
    points: { O: [0, 0], P, Q, R, S, M: mid(P, Q), N: mid(R, S) },
    named: ["O", "P", "Q", "R", "S"],
    circles: [{ c: "O", r: 1 }],
    segments: [
      { a: "P", b: "Q", ticks: 1 },
      { a: "R", b: "S", ticks: 1 },
      { a: "O", b: "M", dashed: true, label: "d₁", tone: "ankara" },
      { a: "O", b: "N", dashed: true, label: "d₂", tone: "ankara" },
    ],
    nameDir: { O: 135 },
    alt: "Circle with two equal chords PQ and RS, and their distances from the centre O.",
  };
}

// ---------- Circle theorems ----------

/** Arc AB at the bottom; angle at the centre O and at C on the major arc. */
export function centreAngleFigure(centre: string, edge: string): PlaneFigure {
  const half = 50;
  return {
    kind: "plane",
    points: { O: [0, 0], A: onCircle(-90 - half), B: onCircle(-90 + half), C: onCircle(105) },
    circles: [{ c: "O", r: 1 }],
    segments: [seg("O", "A"), seg("O", "B"), seg("C", "A"), seg("C", "B")],
    angles: [ang("O", "A", "B", centre), ang("C", "A", "B", edge)],
    nameDir: { O: 90 },
    alt: "Circle with centre O. Arc AB subtends angle AOB at the centre and angle ACB at C on the circle.",
  };
}

/** AB a diameter, C on the circle; angle at A given, angle at B asked. */
export function semicircleFigure(atA: string, atB: string): PlaneFigure {
  return {
    kind: "plane",
    points: { O: [0, 0], A: [-1, 0], B: [1, 0], C: onCircle(62) },
    dots: ["A", "B", "C", "O"],
    circles: [{ c: "O", r: 1 }],
    segments: [seg("A", "B"), seg("A", "C"), seg("B", "C")],
    angles: [ang("A", "B", "C", atA), ang("B", "C", "A", atB)],
    nameDir: { O: 270 },
    alt: "Circle with diameter AB and a point C on the circle.",
  };
}

/** C and D on the same arc above chord AB. */
export function sameSegmentFigure(atC: string, atD: string): PlaneFigure {
  return {
    kind: "plane",
    points: { O: [0, 0], A: onCircle(-155), B: onCircle(-25), C: onCircle(125), D: onCircle(50) },
    named: ["A", "B", "C", "D"],
    dots: ["A", "B", "C", "D"],
    circles: [{ c: "O", r: 1 }],
    segments: [seg("A", "B"), seg("C", "A"), seg("C", "B"), seg("D", "A"), seg("D", "B")],
    angles: [ang("C", "A", "B", atC), ang("D", "A", "B", atD)],
    alt: "A, B, C and D on a circle, with C and D on the same side of chord AB.",
  };
}

/** Cyclic quadrilateral with corner names in order; optionally the side from the 4th to the 3rd corner produced to E. */
export function cyclicQuadFigure(
  names: readonly [string, string, string, string],
  labels: { first?: string; third?: string; exterior?: string },
): PlaneFigure {
  const [p, q, r, s] = names;
  const pts: Record<string, P2> = { O: [0, 0], [p]: onCircle(200), [q]: onCircle(310), [r]: onCircle(30), [s]: onCircle(115) };
  const segments: Seg[] = [seg(p, q), seg(q, r), seg(r, s), seg(s, p)];
  const angles: Ang[] = [];
  if (labels.first) angles.push(ang(p, s, q, labels.first));
  if (labels.third) angles.push(ang(r, q, s, labels.third));
  if (labels.exterior) {
    const R = pts[r];
    const S = pts[s];
    pts.E = [R[0] + (R[0] - S[0]) * 0.55, R[1] + (R[1] - S[1]) * 0.55];
    segments.push({ a: r, b: "E", dashed: true });
    angles.push(ang(r, q, "E", labels.exterior));
  }
  return {
    kind: "plane",
    points: pts,
    named: [p, q, r, s, ...(labels.exterior ? ["E"] : [])],
    dots: [p, q, r, s],
    circles: [{ c: "O", r: 1 }],
    polygons: [{ pts: [p, q, r, s], tone: "danfo" }],
    segments,
    angles,
    alt: `Cyclic quadrilateral ${names.join("")} with all four corners on a circle.`,
  };
}

/** Tangent TS touching at A, chord AB, C in the alternate segment. */
export function tangentChordFigure(tangentAngle: string, atC: string, theta = 50): PlaneFigure {
  return {
    kind: "plane",
    points: { O: [0, 0], A: [0, -1], T: [1.35, -1], S: [-1.35, -1], B: onCircle(-90 + 2 * theta), C: onCircle(150) },
    named: ["A", "B", "C", "T"],
    dots: ["A", "B", "C"],
    circles: [{ c: "O", r: 1 }],
    segments: [seg("S", "T"), seg("A", "B"), seg("C", "A"), seg("C", "B")],
    angles: [ang("A", "T", "B", tangentAngle), ang("C", "A", "B", atC)],
    nameDir: { A: 270, T: 270 },
    alt: "TA is a tangent to the circle at A, AB is a chord and C is a point in the alternate segment.",
  };
}

/** Tangent from P touching at T: radius OT, distance OP, tangent PT. */
export function tangentLengthFigure(r: number, op: number, labels: { r?: string; op?: string; pt?: string }): PlaneFigure {
  const t = (Math.acos(r / op) * 180) / Math.PI;
  return {
    kind: "plane",
    points: { O: [0, 0], P: [op, 0], T: onCircle(t, r) },
    circles: [{ c: "O", r }],
    segments: [seg("O", "T", labels.r), seg("O", "P", labels.op, { side: 1 }), seg("P", "T", labels.pt)],
    nameDir: { O: 180, P: 0 },
    alt: "A tangent from P touches the circle with centre O at T.",
  };
}

/** Two tangents PA and PB from P. */
export function twoTangentsFigure(pa: string, pb: string): PlaneFigure {
  const op = 2.2;
  const t = (Math.acos(1 / op) * 180) / Math.PI;
  return {
    kind: "plane",
    points: { O: [0, 0], P: [op, 0], A: onCircle(t), B: onCircle(-t) },
    circles: [{ c: "O", r: 1 }],
    segments: [seg("P", "A", pa), seg("P", "B", pb)],
    nameDir: { O: 180, P: 0 },
    alt: "Two tangents PA and PB drawn from the point P to a circle with centre O.",
  };
}

// ---------- Trigonometry ----------

/** Angle θ on the unit circle with its acute angle α to the x-axis. */
export function unitAngleFigure(theta: number, thetaLabel: string): PlaneFigure {
  const t = ((theta % 360) + 360) % 360;
  const q = Math.floor(t / 90) + 1;
  const P = onCircle(t);
  return {
    kind: "plane",
    points: { O: [0, 0], X: [1.3, 0], Xm: [-1.3, 0], Y: [0, 1.3], Ym: [0, -1.3], P, N: [P[0], 0] },
    named: ["O", "P"],
    dots: ["O", "P"],
    circles: [{ c: "O", r: 1, dashed: true }],
    segments: [
      { a: "Xm", b: "X", arrow: true },
      { a: "Ym", b: "Y", arrow: true },
      { a: "O", b: "P", tone: "adire" },
      { a: "P", b: "N", dashed: true },
    ],
    angles: [
      { at: "O", a: "X", b: "P", label: thetaLabel, tone: "adire", radius: 28, reflex: t > 180 },
      ...(q > 1 ? [{ at: "O", a: q === 4 ? "X" : "Xm", b: "P", label: "α", tone: "ankara" as const, radius: 14 }] : []),
    ],
    notes: [
      { at: [0.92, 1.15], text: "A" },
      { at: [-0.92, 1.15], text: "S" },
      { at: [-0.92, -1.15], text: "T" },
      { at: [0.92, -1.15], text: "C" },
    ],
    nameDir: { O: 225 },
    alt: `An angle of ${t} degrees measured anticlockwise from the positive x-axis, with its acute angle α to the x-axis.`,
  };
}

/**
 * Triangle ABC from its corners. Sides: a = BC, b = CA, c = AB. Any label with
 * "?" is the unknown.
 */
export function triangleFigure(
  pts: { A: P2; B: P2; C: P2 },
  labels: { a?: string; b?: string; c?: string; A?: string; B?: string; C?: string },
  names: readonly [string, string, string] = ["A", "B", "C"],
): PlaneFigure {
  const [nA, nB, nC] = names;
  const angles: Ang[] = [];
  if (labels.A) angles.push(ang(nA, nB, nC, labels.A));
  if (labels.B) angles.push(ang(nB, nC, nA, labels.B));
  if (labels.C) angles.push(ang(nC, nA, nB, labels.C));
  return {
    kind: "plane",
    points: { [nA]: pts.A, [nB]: pts.B, [nC]: pts.C },
    polygons: [{ pts: [nA, nB, nC], tone: "danfo" }],
    segments: [seg(nB, nC, labels.a), seg(nC, nA, labels.b), seg(nA, nB, labels.c)],
    angles,
    alt: `Triangle ${names.join("")}.`,
  };
}

// ---------- Elevation, depression and bearings ----------

/** Observer E on level ground, distance d from a tree FT. */
export function elevationFigure(dist: number, angle: number, labels: { d: string; h: string; angle: string }): PlaneFigure {
  const h = dist * Math.tan((angle * Math.PI) / 180);
  return {
    kind: "plane",
    points: { E: [0, 0], F: [dist, 0], T: [dist, h] },
    segments: [
      seg("E", "F", labels.d, { side: -1 }),
      { ...seg("F", "T", labels.h), side: 1 },
      { a: "E", b: "T", dashed: true },
    ],
    angles: [ang("E", "F", "T", labels.angle), { at: "F", a: "T", b: "E", right: true }],
    nameDir: { E: 225, F: 315, T: 45 },
    alt: "Angle of elevation from a point E on the ground to the top T of a tree FT.",
  };
}

/** Cliff FT of height h; boat B seen from T. */
export function depressionFigure(h: number, angle: number, labels: { h: string; d: string; angle: string }): PlaneFigure {
  const d = h / Math.tan((angle * Math.PI) / 180);
  return {
    kind: "plane",
    points: { T: [0, h], F: [0, 0], B: [d, 0], R: [d * 1.05 + 2, h] },
    named: ["T", "F", "B"],
    dots: ["T", "F", "B"],
    segments: [seg("F", "T", labels.h, { side: 1 }), seg("F", "B", labels.d, { side: -1 }), { a: "T", b: "R", dashed: true }, { a: "T", b: "B", dashed: true }],
    angles: [ang("T", "R", "B", labels.angle), { at: "F", a: "B", b: "T", right: true }],
    nameDir: { T: 135, F: 225, B: 315 },
    alt: "Angle of depression from the top T of a cliff FT to a boat B.",
  };
}

/** A direction from P: N/S line with the angle turned towards E/W (compass bearing). */
export function compassBearingFigure(ns: "N" | "S", ew: "E" | "W", label: string, a: number): PlaneFigure {
  const bearing = ns === "N" ? (ew === "E" ? a : 360 - a) : ew === "E" ? 180 - a : 180 + a;
  const Q = walkBearing([0, 0], bearing, 1);
  return {
    kind: "plane",
    points: { P: [0, 0], N: [0, 1.15], S: [0, -1.15], E: [1.15, 0], W: [-1.15, 0], Q },
    named: ["N", "S", "E", "W", "Q"],
    dots: ["P", "Q"],
    segments: [
      { a: "S", b: "N", tone: "leaf", arrow: true },
      { a: "W", b: "E", dashed: true },
      { a: "P", b: "Q", tone: "ankara", arrow: true },
    ],
    angles: [{ at: "P", a: ns, b: "Q", label, tone: "adire", radius: 24 }],
    nameDir: { N: 90, S: 270, E: 0, W: 180 },
    alt: `A direction ${a} degrees from ${ns === "N" ? "North" : "South"} towards ${ew === "E" ? "East" : "West"}.`,
  };
}

/** Q from P on a bearing, North lines at both points; the angle at Q is the back bearing. */
export function backBearingFigure(bearing: number, label: string, backLabel: string): PlaneFigure {
  const Q = walkBearing([0, 0], bearing, 1);
  return {
    kind: "plane",
    points: { P: [0, 0], Q, Pn: [0, 0.55], Qn: [Q[0], Q[1] + 0.55] },
    named: ["P", "Q"],
    north: ["P", "Q"],
    segments: [{ a: "P", b: "Q" }],
    angles: [
      { at: "P", a: "Pn", b: "Q", label, tone: "adire", reflex: bearing > 180, radius: 16 },
      { at: "Q", a: "Qn", b: "P", label: backLabel, tone: "ankara", reflex: (bearing + 180) % 360 > 180, radius: 16 },
    ],
    alt: "Q is on a bearing from P. North lines are drawn at both P and Q.",
  };
}

/** A two-leg journey from A through B to C, with the distance AC dashed. */
export function journeyFigure(
  legs: readonly [{ bearing: number; dist: number; label: string }, { bearing: number; dist: number; label: string }],
  ac: string,
): PlaneFigure {
  const B = walkBearing([0, 0], legs[0].bearing, legs[0].dist);
  const C = walkBearing(B, legs[1].bearing, legs[1].dist);
  return {
    kind: "plane",
    points: { A: [0, 0], B, C },
    north: ["A", "B"],
    segments: [
      seg("A", "B", legs[0].label, { arrow: true }),
      seg("B", "C", legs[1].label, { arrow: true }),
      { a: "A", b: "C", dashed: true, label: ac, tone: toneFor(ac) },
    ],
    alt: "A journey from A to B and then to C. The straight distance AC is dashed.",
  };
}

/** Ship from O on a bearing; how far east it has gone. */
export function eastwardFigure(bearing: number, dist: number, labels: { d: string; bearing: string; east: string }): PlaneFigure {
  const S = walkBearing([0, 0], bearing, dist);
  return {
    kind: "plane",
    points: { O: [0, 0], S, F: [0, S[1]], On: [0, dist * 0.4] },
    named: ["O", "S"],
    dots: ["O", "S"],
    north: ["O"],
    segments: [seg("O", "S", labels.d, { arrow: true }), seg("F", "S", labels.east, { dashed: true }), { a: "O", b: "F", dashed: true }],
    angles: [{ at: "O", a: "On", b: "S", label: labels.bearing, tone: "adire", radius: 18 }],
    nameDir: { O: 180 },
    alt: "A ship sails from O to S on a bearing. The dashed line shows how far east it is.",
  };
}

/** Two roads leaving a junction J at an angle. */
export function twoRoadsFigure(p: number, q: number, angle: number, labels: { p: string; q: string; angle: string; d: string }): PlaneFigure {
  const t = (angle * Math.PI) / 180;
  return {
    kind: "plane",
    points: { J: [0, 0], A: [p, 0], B: [q * Math.cos(t), q * Math.sin(t)] },
    segments: [seg("J", "A", labels.p), seg("J", "B", labels.q), { a: "A", b: "B", dashed: true, label: labels.d, tone: toneFor(labels.d) }],
    angles: [ang("J", "A", "B", labels.angle)],
    alt: "Two roads leave a junction J. A and B are where the two walkers stop.",
  };
}
