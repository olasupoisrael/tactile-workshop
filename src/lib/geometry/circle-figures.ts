// src/lib/geometry/circle-figures.ts
// Circle-theorem diagrams drawn to the question's own numbers. Points sit on a
// unit circle at given positions (degrees, 0 = east, anticlockwise), so an
// angle of 34° in the question really is 34° on the picture. The unknown is
// labelled "?" and drawn orange.
import { onCircle, type P2, type PlaneFigure, type PlaneTone } from "./plane";

type Seg = NonNullable<PlaneFigure["segments"]>[number];
type Ang = NonNullable<PlaneFigure["angles"]>[number];

const UNKNOWN = "?";

/** Angle mark at `at` between rays to a and b. */
export function mark(at: string, a: string, b: string, label: string, extra: Partial<Ang> = {}): Ang {
  const tone: PlaneTone = label.includes(UNKNOWN) ? "ankara" : "adire";
  return { at, a, b, label, tone, ...extra };
}

/** Right-angle mark. */
export const square = (at: string, a: string, b: string): Ang => ({ at, a, b, right: true });

/** Line from a to b, with an optional length label. */
export function line(a: string, b: string, label?: string, extra: Partial<Seg> = {}): Seg {
  return { a, b, ...(label ? { label, ...(label.includes(UNKNOWN) ? { tone: "ankara" as const } : {}) } : {}), ...extra };
}

/** Ends of the tangent at the point `deg` on the unit circle, `len` either side. */
export function tangentEnds(deg: number, len = 1.3): [P2, P2] {
  const [x, y] = onCircle(deg);
  const t = (deg * Math.PI) / 180;
  const d: P2 = [-Math.sin(t), Math.cos(t)];
  return [
    [x + d[0] * len, y + d[1] * len],
    [x - d[0] * len, y - d[1] * len],
  ];
}

/**
 * Long labels such as "(3x + 10)°" in a narrow angle would sit on top of the
 * two arms. Push the arc out until the label fits between them.
 */
function roomForLabel(g: Ang, points: Record<string, P2>): Ang {
  if (g.radius !== undefined || g.right || !g.label || g.label.length <= 3) return g;
  const at = points[g.at];
  const t1 = Math.atan2(points[g.a][1] - at[1], points[g.a][0] - at[0]);
  const t2 = Math.atan2(points[g.b][1] - at[1], points[g.b][0] - at[0]);
  let d = Math.abs(t1 - t2);
  if (d > Math.PI) d = 2 * Math.PI - d;
  const halfWidth = g.label.length * 3.4;
  const needed = halfWidth / Math.max(Math.sin(d / 2), 0.15) - 14;
  return needed > 18 ? { ...g, radius: Math.min(Math.round(needed), 28) } : g;
}

export type CircleSpec = {
  /** Points on the circle, by position in degrees. */
  on: Readonly<Record<string, number>>;
  /** Points off the circle (tangent ends, outside points). */
  off?: Readonly<Record<string, P2>>;
  /** Show and name the centre O. */
  centre?: boolean;
  segments?: readonly Seg[];
  angles?: readonly Ang[];
  /** Shade this polygon (e.g. a cyclic quadrilateral). */
  shade?: readonly string[];
  /** Points to name but not dot (tangent ends). */
  plain?: readonly string[];
  nameDir?: Readonly<Record<string, number>>;
  alt: string;
};

export function circleFigure(s: CircleSpec): PlaneFigure {
  const points: Record<string, P2> = { O: [0, 0] };
  for (const [k, d] of Object.entries(s.on)) points[k] = onCircle(d);
  for (const [k, p] of Object.entries(s.off ?? {})) points[k] = p;
  const onNames = Object.keys(s.on);
  const offNames = Object.keys(s.off ?? {});
  const named = [...(s.centre ? ["O"] : []), ...onNames, ...offNames];
  const plain = new Set(s.plain ?? []);
  return {
    kind: "plane",
    points,
    named,
    dots: [...(s.centre ? ["O"] : []), ...onNames, ...offNames.filter((k) => !plain.has(k))],
    circles: [{ c: "O", r: 1 }],
    ...(s.shade ? { polygons: [{ pts: s.shade, tone: "danfo" as const }] } : {}),
    segments: s.segments ?? [],
    angles: (s.angles ?? []).map((g) => roomForLabel(g, points)),
    ...(s.nameDir ? { nameDir: s.nameDir } : {}),
    alt: s.alt,
  };
}
