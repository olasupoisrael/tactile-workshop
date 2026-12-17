// src/lib/geometry/grid-figures.ts
// Cartesian-plane diagrams for vectors and transformations: x and y axes with
// numbered ticks, named points, mirror lines and arrows, all at true
// coordinates.
import type { P2, PlaneFigure } from "./plane";

type Seg = NonNullable<PlaneFigure["segments"]>[number];

export type GridSpec = {
  /** Named points at their coordinates. */
  points: Readonly<Record<string, P2>>;
  /** Arrows from one named point to another (vectors). */
  arrows?: readonly (readonly [string, string])[];
  /** Plain lines between named points (shape sides). */
  joins?: readonly (readonly [string, string])[];
  /** A dashed line through two coordinates (mirror line), with a label. */
  mirror?: { from: P2; to: P2; label: string };
  alt: string;
};

export function gridFigure(s: GridSpec): PlaneFigure {
  const coords = [...Object.values(s.points), ...(s.mirror ? [s.mirror.from, s.mirror.to] : [])];
  const R = Math.max(3, ...coords.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)])) + 2;
  const step = R > 5 ? 2 : 1;
  const pts: Record<string, P2> = {
    __x0: [-R, 0],
    __x1: [R, 0],
    __y0: [0, -R],
    __y1: [0, R],
  };
  const segs: Seg[] = [
    { a: "__x0", b: "__x1", arrow: true },
    { a: "__y0", b: "__y1", arrow: true },
  ];
  const notes: { at: P2; text: string }[] = [
    { at: [R - 0.1, -0.55], text: "x" },
    { at: [0.45, R - 0.2], text: "y" },
  ];
  for (let k = -R + 1; k <= R - 1; k++) {
    if (k === 0) continue;
    pts[`__tx${k}`] = [k, -0.12];
    pts[`__tX${k}`] = [k, 0.12];
    pts[`__ty${k}`] = [-0.12, k];
    pts[`__tY${k}`] = [0.12, k];
    segs.push({ a: `__tx${k}`, b: `__tX${k}` }, { a: `__ty${k}`, b: `__tY${k}` });
    if (k % step !== 0) continue;
    // Leave a number out where a named point (or its name) would sit on it.
    const crowdedX = coords.some(([x, y]) => Math.abs(x - k) < 0.9 && y < 0.3 && y > -1.6);
    const crowdedY = coords.some(([x, y]) => Math.abs(y - k) < 0.7 && x < 0.3 && x > -1.8);
    if (!crowdedX) notes.push({ at: [k, -0.55], text: String(k).replace("-", "−") });
    if (!crowdedY) notes.push({ at: [-0.6, k], text: String(k).replace("-", "−") });
  }
  if (s.mirror) {
    pts.__m0 = s.mirror.from;
    pts.__m1 = s.mirror.to;
    segs.push({ a: "__m0", b: "__m1", dashed: true, tone: "adire", label: s.mirror.label, labelAt: 0.85 });
  }
  for (const [a, b] of s.joins ?? []) segs.push({ a, b, tone: "danfo" });
  for (const [a, b] of s.arrows ?? []) segs.push({ a, b, arrow: true, tone: "ankara" });
  for (const [k, p] of Object.entries(s.points)) pts[k] = p;
  return {
    kind: "plane",
    points: pts,
    named: Object.keys(s.points),
    dots: Object.keys(s.points),
    segments: segs,
    notes,
    frame: { min: [-R, -R], max: [R, R] },
    alt: s.alt,
  };
}
