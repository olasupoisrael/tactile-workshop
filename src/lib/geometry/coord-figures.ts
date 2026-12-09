// src/lib/geometry/coord-figures.ts
// Points and straight lines on x and y axes, for coordinate geometry questions
// and lessons. Coordinates are written beside points as notes; unknown points
// are tagged "?" and their position is drawn without tick numbers.
import type { P2, PlaneFigure, PlaneTone } from "./plane";

type Seg = NonNullable<PlaneFigure["segments"]>[number];
type Ang = NonNullable<PlaneFigure["angles"]>[number];

export type CoordSpec = {
  points?: readonly { name: string; at: P2; tag?: string }[];
  segments?: readonly Seg[];
  /** Lines y = mx + c drawn across the picture. */
  lines?: readonly { m: number; c: number; tone?: PlaneTone; label?: string; dashed?: boolean }[];
  /** A rise/run triangle on a line, starting at `from`. */
  slope?: { from: P2; run: number; m: number; labels?: { run: string; rise: string } };
  angles?: readonly Ang[];
  /** Write I, II, III, IV in the quarters. */
  quadrants?: boolean;
  /** Smallest half-width of the picture. */
  min?: number;
  alt: string;
};

export function coordFigure(spec: CoordSpec): PlaneFigure {
  const xs = [0, ...(spec.points ?? []).map((p) => p.at[0])];
  const ys = [0, ...(spec.points ?? []).map((p) => p.at[1])];
  if (spec.slope) {
    const run = Math.abs(spec.slope.run) < 2 ? 2 * Math.sign(spec.slope.run || 1) : spec.slope.run;
    xs.push(spec.slope.from[0], spec.slope.from[0] + run);
    ys.push(spec.slope.from[1], spec.slope.from[1] + spec.slope.m * run);
  }
  const m = spec.min ?? 3;
  const x0 = Math.min(-m, ...xs) - 1.2;
  const x1 = Math.max(m, ...xs) + 1.2;
  const y0 = Math.min(-m, ...ys) - 1.2;
  const y1 = Math.max(m, ...ys) + 1.2;
  const span = Math.max(x1 - x0, y1 - y0);
  const points: Record<string, P2> = { O: [0, 0], XA: [x0, 0], XB: [x1, 0], YA: [0, y0], YB: [0, y1] };
  const segments: Seg[] = [
    { a: "XA", b: "XB", arrow: true },
    { a: "YA", b: "YB", arrow: true },
  ];
  const named: string[] = [];
  const notes: { at: P2; text: string }[] = [
    { at: [x1 - span * 0.02, -span * 0.06], text: "x" },
    { at: [span * 0.05, y1 - span * 0.02], text: "y" },
  ];
  (spec.lines ?? []).forEach((ln, i) => {
    // Clip y = mx + c to the box.
    const cand: P2[] = [];
    for (const x of [x0, x1]) {
      const y = ln.m * x + ln.c;
      if (y >= y0 && y <= y1) cand.push([x, y]);
    }
    if (ln.m !== 0)
      for (const y of [y0, y1]) {
        const x = (y - ln.c) / ln.m;
        if (x > x0 && x < x1) cand.push([x, y]);
      }
    if (cand.length < 2) return;
    cand.sort((a, b) => a[0] - b[0]);
    points[`L${i}a`] = cand[0];
    points[`L${i}b`] = cand[cand.length - 1];
    segments.push({
      a: `L${i}a`,
      b: `L${i}b`,
      tone: ln.tone ?? "adire",
      label: ln.label,
      dashed: ln.dashed,
      labelAt: 0.82,
    });
  });
  for (const p of spec.points ?? []) {
    points[p.name] = p.at;
    named.push(p.name);
    // Name and coordinates together, pushed away from the origin.
    const text = !p.tag
      ? p.name
      : p.tag === "?"
        ? `${p.name} = ?`
        : `${p.name}${p.tag.startsWith("(") ? "" : ": "}${p.tag}`;
    const dx = (p.at[0] >= 0 ? 1 : -1) * span * 0.1;
    const dy = (p.at[1] >= 0 ? 1 : -1) * span * 0.065;
    notes.push({ at: [p.at[0] + dx, p.at[1] + dy], text });
  }
  if (spec.slope) {
    const { from, m: g } = spec.slope;
    // A small run is drawn bigger (same gradient) so the triangle can be seen.
    const run = Math.abs(spec.slope.run) < 2 ? 2 * Math.sign(spec.slope.run || 1) : spec.slope.run;
    points.R1 = from;
    points.R2 = [from[0] + run, from[1]];
    points.R3 = [from[0] + run, from[1] + g * run];
    segments.push(
      { a: "R1", b: "R2", dashed: true, tone: "leaf", label: spec.slope.labels?.run ?? "run", side: g > 0 ? 1 : -1 },
      { a: "R2", b: "R3", dashed: true, tone: "leaf", label: spec.slope.labels?.rise ?? "rise", side: -1 },
    );
  }
  segments.push(...(spec.segments ?? []));
  if (spec.quadrants) {
    const q = span * 0.22;
    notes.push(
      { at: [q, q], text: "I" },
      { at: [-q, q], text: "II" },
      { at: [-q, -q], text: "III" },
      { at: [q, -q], text: "IV" },
    );
  }
  return {
    kind: "plane",
    frame: { min: [x0, y0], max: [x1, y1] },
    points,
    named: [],
    dots: named,
    segments,
    angles: spec.angles ? [...spec.angles] : [],
    notes,
    alt: spec.alt,
  };
}

/** Two lines through the origin with gradients m1, m2 and the acute angle between them marked. */
export function twoLinesFigure(m1: number, m2: number, l1: string, l2: string, angle: string): PlaneFigure {
  const d1: P2 = [1, m1];
  let d2: P2 = [1, m2];
  const cos = (d1[0] * d2[0] + d1[1] * d2[1]) / (Math.hypot(...d1) * Math.hypot(...d2));
  if (cos < 0) d2 = [-1, -m2];
  const k = (d: P2) => 2.6 / Math.hypot(...d);
  const fig = coordFigure({
    lines: [
      { m: m1, c: 0, label: l1 },
      { m: m2, c: 0, tone: "leaf", label: l2 },
    ],
    alt: `Lines with gradients ${l1} and ${l2}; the acute angle between them is asked for.`,
  });
  return {
    ...fig,
    points: { ...fig.points, U: [d1[0] * k(d1), d1[1] * k(d1)], V: [d2[0] * k(d2), d2[1] * k(d2)] },
    angles: [{ at: "O", a: "U", b: "V", label: angle, tone: angle.includes("?") ? "ankara" : "adire", radius: 30 }],
  };
}
