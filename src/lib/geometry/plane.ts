// src/lib/geometry/plane.ts
// Flat (2D) labelled diagrams for questions: triangles, circles with chords
// and tangents, polygons, bearings. A figure lists named points in maths
// coordinates (y up) and what to draw between them; layoutPlane() scales it
// into the SVG box and works out where each label and angle mark goes.

export type P2 = readonly [number, number];
export type PlaneTone = "danfo" | "adire" | "leaf" | "ankara" | "laterite";

export type PlaneFigure = {
  kind: "plane";
  points: Readonly<Record<string, P2>>;
  /** Point names to print. Default: every point. */
  named?: readonly string[];
  /** Points to mark with a dot. Default: every named point. */
  dots?: readonly string[];
  segments?: readonly {
    a: string;
    b: string;
    label?: string;
    dashed?: boolean;
    /** Equal-length marks (1–3 small strokes). */
    ticks?: 1 | 2 | 3;
    /** Arrow head at b (for parallel-line arrows use `parallel`). */
    arrow?: boolean;
    /** Arrow marks showing the line is parallel to another with the same count. */
    parallel?: 1 | 2;
    tone?: PlaneTone;
    /** -1 prints the label on the other side of the line. */
    side?: 1 | -1;
    /** Where along the line the label sits, 0 (at a) to 1 (at b). Default ½. */
    labelAt?: number;
  }[];
  polygons?: readonly { pts: readonly string[]; tone?: PlaneTone }[];
  circles?: readonly { c: string; r: number; dashed?: boolean }[];
  angles?: readonly {
    at: string;
    a: string;
    b: string;
    label?: string;
    right?: boolean;
    /** Draw the larger (reflex) angle instead of the smaller one. */
    reflex?: boolean;
    tone?: PlaneTone;
    /** Arc size in pixels (default 17), to tell two marks at one point apart. */
    radius?: number;
  }[];
  /** North arrows drawn at these points (bearings). */
  north?: readonly string[];
  notes?: readonly { at: P2; text: string }[];
  /** Direction (degrees, 0 = east, anticlockwise) to print a point's name, where the automatic spot is poor. */
  nameDir?: Readonly<Record<string, number>>;
  /** Fixed drawing window, so a moving picture doesn't rescale as points move. */
  frame?: { min: P2; max: P2 };
  /** Short description for screen readers. */
  alt?: string;
  /** Free curves (graphs, arcs) as lists of points in figure coordinates. */
  curves?: readonly {
    pts: readonly P2[];
    tone?: PlaneTone;
    dashed?: boolean;
    /** 0 = no outline (a filled shape only). */
    width?: number;
    /** Close the curve and shade inside it (sectors, segments). */
    fill?: PlaneTone;
  }[];
  /** A reference picture (e.g. the special-angle triangles) whose numbers are facts, not the question's data. */
  reference?: boolean;
};

export type Pt = readonly [number, number];

export type PlaneLayout = {
  width: number;
  height: number;
  /** Screen position of each point. */
  at: Record<string, Pt>;
  toScreen: (p: P2) => Pt;
  fromScreen: (p: Pt) => P2;
  scale: number;
};

/** Scale a figure to fit width × height with room for labels. */
export function layoutPlane(fig: PlaneFigure, width = 320, height = 240, pad = 34): PlaneLayout {
  const xs: number[] = [];
  const ys: number[] = [];
  const fitted = fig.frame ? [fig.frame.min, fig.frame.max] : Object.values(fig.points);
  for (const p of fitted) {
    xs.push(p[0]);
    ys.push(p[1]);
  }
  for (const c of fig.frame ? [] : (fig.circles ?? [])) {
    const p = fig.points[c.c];
    if (!p) continue;
    xs.push(p[0] - c.r, p[0] + c.r);
    ys.push(p[1] - c.r, p[1] + c.r);
  }
  for (const cv of fig.frame ? [] : (fig.curves ?? [])) {
    for (const p of cv.pts) {
      xs.push(p[0]);
      ys.push(p[1]);
    }
  }
  for (const n of fig.frame ? [] : (fig.notes ?? [])) {
    xs.push(n.at[0]);
    ys.push(n.at[1]);
  }
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const northRoom = (fig.north?.length ?? 0) > 0 ? 26 : 0;
  const w = Math.max(maxX - minX, 1e-6);
  const h = Math.max(maxY - minY, 1e-6);
  // A long label beside an upright line near the left or right edge needs extra side room.
  let padX = pad;
  for (const sg of fig.frame ? [] : (fig.segments ?? [])) {
    const a = fig.points[sg.a];
    const b = fig.points[sg.b];
    if (!sg.label || !a || !b) continue;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const steep = Math.abs(b[1] - a[1]) / len;
    const mx = (a[0] + b[0]) / 2;
    const nearEdge = mx - minX < 0.2 * w || maxX - mx < 0.2 * w;
    if (nearEdge) padX = Math.max(padX, Math.min(64, 14 + 2 * steep * sg.label.length * 3.8));
  }
  const scale = Math.min((width - 2 * padX) / w, (height - 2 * pad - northRoom) / h);
  const ox = (width - w * scale) / 2;
  const oy = (height - h * scale + northRoom) / 2;
  const toScreen = (p: P2): Pt => [ox + (p[0] - minX) * scale, oy + (maxY - p[1]) * scale];
  const fromScreen = (p: Pt): P2 => [minX + (p[0] - ox) / scale, maxY - (p[1] - oy) / scale];
  const at: Record<string, Pt> = {};
  for (const [k, p] of Object.entries(fig.points)) at[k] = toScreen(p);
  return { width, height, at, toScreen, fromScreen, scale };
}

const TAU = Math.PI * 2;
const norm = (a: number) => ((a % TAU) + TAU) % TAU;

/**
 * Angle mark at `at` between rays to a and b, in screen space. Returns the arc
 * path, where the label goes, and the size of the angle in degrees.
 */
export function angleMark(
  at: Pt,
  a: Pt,
  b: Pt,
  opts: { radius?: number; reflex?: boolean; right?: boolean } = {},
): { path: string; label: Pt; degrees: number } {
  const r = opts.radius ?? 18;
  // Screen y points down; use maths angles by flipping y.
  const ta = Math.atan2(-(a[1] - at[1]), a[0] - at[0]);
  const tb = Math.atan2(-(b[1] - at[1]), b[0] - at[0]);
  let sweep = norm(tb - ta); // counter-clockwise from a to b
  let start = ta;
  if ((sweep > Math.PI) !== Boolean(opts.reflex)) {
    start = tb;
    sweep = TAU - sweep;
  }
  const P = (t: number, rr = r): Pt => [at[0] + rr * Math.cos(t), at[1] - rr * Math.sin(t)];
  const mid = start + sweep / 2;
  const degrees = (sweep * 180) / Math.PI;
  if (opts.right) {
    const s = r * 0.62;
    const u = P(start, s);
    const v = P(start + sweep, s);
    const c: Pt = [u[0] + v[0] - at[0], u[1] + v[1] - at[1]];
    return { path: `M${f(u)}L${f(c)}L${f(v)}`, label: P(mid, r + 14), degrees };
  }
  const p0 = P(start);
  const p1 = P(start + sweep);
  const large = sweep > Math.PI ? 1 : 0;
  // Sweep flag 0: counter-clockwise on screen (y down) = counter-clockwise in maths.
  return { path: `M${f(p0)}A${r},${r} 0 ${large} 0 ${f(p1)}`, label: P(mid, r + 14), degrees };
}

const f = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Where to print a point's name: pushed away from the figure's middle. */
export function pointLabelPos(p: Pt, centre: Pt, gap = 13): Pt {
  let dx = p[0] - centre[0];
  let dy = p[1] - centre[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) {
    dx = 0;
    dy = -1;
  } else {
    dx /= len;
    dy /= len;
  }
  return [p[0] + dx * gap, p[1] + dy * gap];
}

/** A point on a circle of radius r about c, at `deg` degrees (0 = east, anticlockwise). */
export function onCircle(deg: number, r = 1, c: P2 = [0, 0]): P2 {
  const t = (deg * Math.PI) / 180;
  return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
}

/** Interior angle at B of the path A–B–C, in degrees. */
export function angleAt(a: P2, b: P2, c: P2): number {
  const t1 = Math.atan2(a[1] - b[1], a[0] - b[0]);
  const t2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
  let d = Math.abs(t1 - t2);
  if (d > Math.PI) d = TAU - d;
  return (d * 180) / Math.PI;
}

/** Triangle with base AB on the x-axis and the given angles at A and B (degrees). */
export function triangleFromAngles(base: number, angA: number, angB: number): { A: P2; B: P2; C: P2 } {
  const a = (angA * Math.PI) / 180;
  const b = (angB * Math.PI) / 180;
  // C = A + t(cos a, sin a), meeting the ray from B at angle π − b.
  const t = (base * Math.sin(b)) / Math.sin(a + b);
  return { A: [0, 0], B: [base, 0], C: [t * Math.cos(a), t * Math.sin(a)] };
}

/** Triangle from its three sides (a opposite A, etc.), base AB on the x-axis. */
export function triangleFromSides(a: number, b: number, c: number): { A: P2; B: P2; C: P2 } {
  const x = (b * b + c * c - a * a) / (2 * c);
  const y = Math.sqrt(Math.max(0, b * b - x * x));
  return { A: [0, 0], B: [c, 0], C: [x, y] };
}

/** Point reached by walking `dist` on a bearing (degrees clockwise from north). */
export function walkBearing(from: P2, bearing: number, dist: number): P2 {
  const t = (bearing * Math.PI) / 180;
  return [from[0] + dist * Math.sin(t), from[1] + dist * Math.cos(t)];
}
