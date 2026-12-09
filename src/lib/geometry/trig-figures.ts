// src/lib/geometry/trig-figures.ts
// Labelled diagrams for SSS 1 trigonometry: right-angled triangles with θ
// marked, the two special-angle triangles, a unit circle cut by a line
// (solving sin θ = k), and sine and cosine graphs.
import { onCircle, type P2, type PlaneFigure } from "./plane";

type Seg = NonNullable<PlaneFigure["segments"]>[number];

const unknown = (l?: string) => Boolean(l && (l.includes("?") || l.includes("θ") || /x/.test(l)));
const seg = (a: string, b: string, label?: string, extra: Partial<Seg> = {}): Seg => ({
  a,
  b,
  ...(label ? { label, tone: label.includes("?") ? "ankara" : undefined } : {}),
  ...extra,
});

/**
 * Right-angled triangle ABC with the right angle at B and θ at A.
 * Opposite θ is BC, adjacent is AB, hypotenuse is AC.
 */
export function rightTrigFigure(
  adj: number,
  opp: number,
  labels: { opp?: string; adj?: string; hyp?: string; theta: string; other?: string },
): PlaneFigure {
  return {
    kind: "plane",
    points: { A: [0, 0], B: [adj, 0], C: [adj, opp] },
    polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
    segments: [seg("B", "C", labels.opp), seg("A", "B", labels.adj), seg("A", "C", labels.hyp)],
    angles: [
      { at: "B", a: "C", b: "A", right: true },
      { at: "A", a: "B", b: "C", label: labels.theta, tone: unknown(labels.theta) ? "ankara" : "adire" },
      ...(labels.other
        ? [
            {
              at: "C",
              a: "A",
              b: "B",
              label: labels.other,
              tone: unknown(labels.other) ? ("ankara" as const) : ("adire" as const),
            },
          ]
        : []),
    ],
    alt: "Right-angled triangle ABC with the right angle at B and the angle θ at A.",
  };
}

/** The half-square (45°) and half-equilateral (30°, 60°) triangles with their exact sides. */
export function specialTrianglesFigure(): PlaneFigure {
  const r3 = Math.sqrt(3);
  return {
    kind: "plane",
    reference: true,
    points: { P: [0, 0], Q: [2, 0], R: [2, 2], A: [3.2, 0], B: [3.2 + r3, 0], C: [3.2 + r3, 1] },
    named: [],
    dots: [],
    polygons: [
      { pts: ["P", "Q", "R"], tone: "leaf" },
      { pts: ["A", "B", "C"], tone: "danfo" },
    ],
    segments: [
      seg("P", "Q", "1"),
      seg("Q", "R", "1"),
      seg("P", "R", "√2"),
      seg("A", "B", "√3"),
      seg("B", "C", "1"),
      seg("A", "C", "2"),
    ],
    angles: [
      { at: "Q", a: "R", b: "P", right: true },
      { at: "P", a: "Q", b: "R", label: "45°", tone: "leaf" },
      { at: "B", a: "C", b: "A", right: true },
      { at: "A", a: "B", b: "C", label: "30°", tone: "adire" },
      { at: "C", a: "A", b: "B", label: "60°", tone: "adire" },
    ],
    alt: "The special triangles: a right isosceles triangle with sides 1, 1 and root 2, and half an equilateral triangle with sides 1, root 3 and 2.",
  };
}

/** Unit circle cut by y = k (sin), x = k (cos) or the line through O at 45° (tan = ±1). */
export function ratioLineFigure(r: "sin" | "cos" | "tan", k: number, lineLabel: string): PlaneFigure {
  const pts: Record<string, P2> = { O: [0, 0], X: [1.35, 0], Xm: [-1.35, 0], Y: [0, 1.35], Ym: [0, -1.35] };
  let hits: P2[];
  if (r === "sin") {
    const x = Math.sqrt(1 - k * k);
    pts.L1 = [-1.3, k];
    pts.L2 = [1.3, k];
    hits = [
      [x, k],
      [-x, k],
    ];
  } else if (r === "cos") {
    const y = Math.sqrt(1 - k * k);
    pts.L1 = [k, -1.3];
    pts.L2 = [k, 1.3];
    hits = [
      [k, y],
      [k, -y],
    ];
  } else {
    const t = k > 0 ? 45 : 135;
    pts.L1 = onCircle(t + 180, 1.3);
    pts.L2 = onCircle(t, 1.3);
    hits = [onCircle(t), onCircle(t + 180)];
  }
  pts.P = hits[0];
  pts.Q = hits[1];
  return {
    kind: "plane",
    points: pts,
    named: ["P", "Q"],
    dots: ["O", "P", "Q"],
    circles: [{ c: "O", r: 1 }],
    segments: [
      { a: "Xm", b: "X", arrow: true },
      { a: "Ym", b: "Y", arrow: true },
      { a: "L1", b: "L2", tone: "ankara", dashed: true, label: lineLabel, labelAt: 0.88 },
      { a: "O", b: "P", tone: "adire" },
      { a: "O", b: "Q", tone: "adire" },
    ],
    alt: `A circle of radius 1 cut by the line ${lineLabel} at two points P and Q.`,
  };
}

/** Graph of y = a·sin x + c or a·cos x + c for 0° ≤ x ≤ 360°, x drawn 60° per unit. */
export function trigGraphFigure(
  f: "sin" | "cos",
  a: number,
  c: number,
  opts: { mark?: number; markLabel?: string; label?: string; sy?: number } = {},
): PlaneFigure {
  const fn = (x: number) => a * (f === "sin" ? Math.sin((x * Math.PI) / 180) : Math.cos((x * Math.PI) / 180)) + c;
  const sy = opts.sy ?? 0.55; // drawing units per unit of y
  const curve: P2[] = [];
  for (let x = 0; x <= 360; x += 7.5) curve.push([x / 60, fn(x) * sy]);
  const top = Math.max(Math.abs(a) + Math.abs(c), 1) * sy + 0.4;
  const pts: Record<string, P2> = { O: [0, 0], X: [6.5, 0], Y: [0, top], Ym: [0, -top] };
  const segments: Seg[] = [
    { a: "O", b: "X", arrow: true },
    { a: "Ym", b: "Y", arrow: true },
  ];
  if (opts.mark !== undefined) {
    pts.M = [opts.mark / 60, fn(opts.mark) * sy];
    pts.F = [opts.mark / 60, 0];
    segments.push({ a: "F", b: "M", dashed: true, tone: "ankara", label: opts.markLabel ?? "?" });
  }
  return {
    kind: "plane",
    points: pts,
    named: [],
    dots: opts.mark !== undefined ? ["M"] : [],
    curves: [{ pts: curve, tone: "adire", width: 2.4 }],
    segments,
    notes: [{ at: [6.5, -0.32], text: "x" }, ...(opts.label ? [{ at: [3, top + 0.2] as P2, text: opts.label }] : [])],
    alt: `Graph of ${opts.label ?? `y = ${f} x`} from 0 to 360 degrees.`,
  };
}

/** y = tan x from 0° to 360°, cut off at ±3, with the asymptotes at 90° and 270° dashed. */
export function tanGraphFigure(opts: { mark?: number; markLabel?: string } = {}): PlaneFigure {
  const sy = 0.6;
  const cap = 3;
  const branches: P2[][] = [[], [], []];
  for (let x = 0; x <= 360; x += 2.5) {
    if (Math.abs((x % 180) - 90) < 1e-9) continue;
    const y = Math.tan((x * Math.PI) / 180);
    if (Math.abs(y) > cap) continue;
    branches[x < 90 ? 0 : x < 270 ? 1 : 2].push([x / 60, y * sy]);
  }
  const top = cap * sy + 0.3;
  const pts: Record<string, P2> = {
    O: [0, 0],
    X: [6.5, 0],
    Y: [0, top],
    Ym: [0, -top],
    A1: [1.5, top],
    A2: [1.5, -top],
    B1: [4.5, top],
    B2: [4.5, -top],
  };
  const segments: Seg[] = [
    { a: "O", b: "X", arrow: true },
    { a: "Ym", b: "Y", arrow: true },
    { a: "A1", b: "A2", dashed: true, tone: "ankara" },
    { a: "B1", b: "B2", dashed: true, tone: "ankara" },
  ];
  if (opts.mark !== undefined) {
    const y = Math.max(-cap, Math.min(cap, Math.tan((opts.mark * Math.PI) / 180)));
    pts.M = [opts.mark / 60, y * sy];
    pts.F = [opts.mark / 60, 0];
    segments.push({ a: "F", b: "M", dashed: true, tone: "ankara", label: opts.markLabel ?? "?" });
  }
  return {
    kind: "plane",
    points: pts,
    named: [],
    dots: opts.mark !== undefined ? ["M"] : [],
    curves: branches.filter((b) => b.length > 1).map((b) => ({ pts: b, tone: "adire" as const, width: 2.4 })),
    segments,
    notes: [
      { at: [6.5, -0.32], text: "x" },
      { at: [1.5, -top - 0.25], text: "90°" },
      { at: [4.5, -top - 0.25], text: "270°" },
      { at: [3, top + 0.25], text: "y = tan x" },
    ],
    alt: "Graph of y = tan x from 0° to 360°, with breaks at 90° and 270°.",
  };
}

/** y = sin x and y = cos x on the same axes, 0° to 360°. */
export function sinCosFigure(): PlaneFigure {
  const sy = 1.1;
  const curve = (f: (r: number) => number): P2[] => {
    const out: P2[] = [];
    for (let x = 0; x <= 360; x += 7.5) out.push([x / 60, f((x * Math.PI) / 180) * sy]);
    return out;
  };
  return {
    kind: "plane",
    points: { O: [0, 0], X: [6.5, 0], Y: [0, 1.6], Ym: [0, -1.6] },
    named: [],
    curves: [
      { pts: curve(Math.sin), tone: "adire", width: 2.4 },
      { pts: curve(Math.cos), tone: "leaf", width: 2.4 },
    ],
    segments: [
      { a: "O", b: "X", arrow: true },
      { a: "Ym", b: "Y", arrow: true },
    ],
    notes: [
      { at: [6.5, -0.32], text: "x" },
      { at: [1.5, 1.45], text: "sin x" },
      { at: [0.55, 1.45], text: "cos x" },
    ],
    alt: "Graphs of y = sin x and y = cos x from 0° to 360°.",
  };
}
