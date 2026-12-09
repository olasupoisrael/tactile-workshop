// src/lib/geometry/mensuration-figures.ts
// Labelled diagrams for plane mensuration: areas of plane shapes, the area
// theorems (same base, same parallels), arcs, sectors, segments and the sector
// that folds into a cone. Unknowns are "?".
import { onCircle, type P2, type PlaneFigure } from "./plane";

type Seg = NonNullable<PlaneFigure["segments"]>[number];

const seg = (a: string, b: string, label?: string, extra: Partial<Seg> = {}): Seg => ({
  a,
  b,
  ...(label ? { label, tone: label.includes("?") ? "ankara" : undefined } : {}),
  ...extra,
});

/** Trapezium ABCD with AB (bottom) ∥ DC (top) and the height dashed. */
export function trapeziumFigure(
  top: number,
  bottom: number,
  h: number,
  labels: { top: string; bottom: string; h: string },
): PlaneFigure {
  const off = (bottom - top) * 0.35;
  const pts: Record<string, P2> = { A: [0, 0], B: [bottom, 0], C: [off + top, h], D: [off, h], H: [off, 0] };
  return {
    kind: "plane",
    points: pts,
    named: ["A", "B", "C", "D"],
    polygons: [{ pts: ["A", "B", "C", "D"], tone: "danfo" }],
    segments: [
      seg("A", "B", labels.bottom, { parallel: 1, side: 1 }),
      seg("B", "C"),
      seg("D", "C", labels.top, { parallel: 1, side: -1 }),
      seg("A", "D"),
      seg("D", "H", labels.h, { dashed: true, tone: "adire", side: 1 }),
    ],
    angles: [{ at: "H", a: "D", b: "B", right: true }],
    alt: `Trapezium with parallel sides ${labels.top} and ${labels.bottom}, ${labels.h} apart.`,
  };
}

/** A triangle or parallelogram on base b with its perpendicular height dashed. */
export function baseHeightFigure(
  kind: "triangle" | "parallelogram",
  b: number,
  h: number,
  labels: { b: string; h: string },
): PlaneFigure {
  const off = b * 0.3;
  const pts: Record<string, P2> =
    kind === "triangle"
      ? { A: [0, 0], B: [b, 0], C: [off, h], H: [off, 0] }
      : { A: [0, 0], B: [b, 0], C: [b + off, h], D: [off, h], H: [off, 0] };
  const ring = kind === "triangle" ? ["A", "B", "C"] : ["A", "B", "C", "D"];
  const top = kind === "triangle" ? "C" : "D";
  return {
    kind: "plane",
    points: pts,
    named: ring,
    polygons: [{ pts: ring, tone: "danfo" }],
    segments: [
      seg("A", "B", labels.b, { side: 1 }),
      ...ring.slice(1).map((n, i) => seg(n, ring[(i + 2) % ring.length])),
      seg(top, "H", labels.h, { dashed: true, tone: "adire", side: kind === "triangle" ? -1 : 1 }),
    ],
    angles: [{ at: "H", a: top, b: "B", right: true }],
    alt: `${kind === "triangle" ? "Triangle" : "Parallelogram"} on base ${labels.b} with height ${labels.h}.`,
  };
}

/** A circle with one radius drawn and labelled. */
export function circleRadiusFigure(label: string): PlaneFigure {
  return {
    kind: "plane",
    points: { O: [0, 0], A: onCircle(30) },
    named: ["O"],
    dots: ["O"],
    circles: [{ c: "O", r: 1 }],
    segments: [seg("O", "A", label, { tone: "adire" })],
    nameDir: { O: 210 },
    alt: `Circle with radius ${label}.`,
  };
}

/**
 * Two shapes on the same base AB between the same parallels (AB and the top line).
 * "tri-para": parallelogram ABCD with triangle ABE, E on DC.
 * "tri-tri": triangles ABC and ABD.
 * "para-para": parallelograms ABCD and ABEF; AF is the slanting side.
 */
export function sameBaseFigure(
  kind: "tri-para" | "tri-tri" | "para-para",
  b: number,
  h: number,
  labels: { b: string; h: string; slant?: string; slantRun?: number },
): PlaneFigure {
  // Very flat shapes are drawn a little taller so the labels have room.
  const stretch = Math.max(h, b * 0.35) / h;
  h *= stretch;
  const pts: Record<string, P2> = { A: [0, 0], B: [b, 0], H: [0, 0] };
  const L0: P2 = [-b * 0.25, 0];
  const L1: P2 = [b * 1.9, 0];
  pts.L0 = L0;
  pts.L1 = L1;
  pts.T0 = [-b * 0.25, h];
  pts.T1 = [b * 1.9, h];
  const segments: Seg[] = [
    seg("L0", "L1", undefined, { parallel: 1 }),
    seg("T0", "T1", undefined, { parallel: 1 }),
    seg("A", "B", labels.b, { side: 1 }),
  ];
  const polygons: NonNullable<PlaneFigure["polygons"]>[number][] = [];
  let named: string[] = ["A", "B"];
  let heightFrom = "A";
  if (kind === "tri-para") {
    pts.D = [b * 0.2, h];
    pts.C = [b * 1.2, h];
    pts.E = [b * 0.85, h];
    polygons.push({ pts: ["A", "B", "C", "D"], tone: "danfo" }, { pts: ["A", "B", "E"], tone: "leaf" });
    segments.push(
      seg("B", "C"),
      seg("A", "D"),
      seg("A", "E", undefined, { tone: "leaf" }),
      seg("B", "E", undefined, { tone: "leaf" }),
    );
    named = ["A", "B", "C", "D", "E"];
    heightFrom = "C";
  } else if (kind === "tri-tri") {
    pts.C = [b * 0.15, h];
    pts.D = [b * 1.45, h];
    polygons.push({ pts: ["A", "B", "C"], tone: "danfo" }, { pts: ["A", "B", "D"], tone: "leaf" });
    segments.push(
      seg("A", "C"),
      seg("B", "C"),
      seg("A", "D", undefined, { tone: "leaf" }),
      seg("B", "D", undefined, { tone: "leaf" }),
    );
    named = ["A", "B", "C", "D"];
    heightFrom = "D";
  } else {
    const run = (labels.slantRun ?? b * 0.5) * stretch;
    // ABCD leans half a base away from ABEF, so no two top corners meet.
    const dx = run - b * 0.5;
    pts.D = [dx, h];
    pts.C = [b + dx, h];
    pts.F = [run, h];
    pts.E = [b + run, h];
    const right = b + run + b * 0.2;
    const left = Math.min(0, dx) - b * 0.2;
    pts.L0 = [left, 0];
    pts.T0 = [left, h];
    pts.L1 = [right, 0];
    pts.T1 = [right, h];
    polygons.push({ pts: ["A", "B", "C", "D"], tone: "danfo" }, { pts: ["A", "B", "E", "F"], tone: "leaf" });
    segments.push(
      seg("A", "D"),
      seg("B", "C"),
      seg("A", "F", labels.slant, { tone: "leaf", side: -1 }),
      seg("B", "E", undefined, { tone: "leaf" }),
    );
    named = ["A", "B", "C", "D", "E", "F"];
    heightFrom = "E";
  }
  pts.H = [pts[heightFrom][0], 0];
  segments.push(seg(heightFrom, "H", labels.h, { dashed: true, tone: "adire", side: 1 }));
  return {
    kind: "plane",
    points: pts,
    named,
    polygons,
    segments,
    nameDir: Object.fromEntries(named.map((n) => [n, pts[n][1] > 0 ? 90 : 270])),
    alt: `Shapes on the same base AB = ${labels.b} between parallels ${labels.h} apart.`,
  };
}

/**
 * A sector OAB of a circle, opening upwards, angle t at the centre.
 * shade: "sector" shades the slice, "segment" draws chord AB and shades the part
 * between chord and arc, "none" just draws it. ghost: the rest of the circle dashed.
 */
export function sectorFigure(
  t: number,
  labels: { r?: string; angle?: string; arc?: string; chord?: string },
  opts: { shade?: "sector" | "segment" | "none"; ghost?: boolean; chord?: boolean; note?: string } = {},
): PlaneFigure {
  const shade = opts.shade ?? "sector";
  const s = 90 - t / 2;
  const arc: P2[] = [];
  const n = Math.max(8, Math.round(t / 6));
  for (let i = 0; i <= n; i++) arc.push(onCircle(s + (t * i) / n));
  const A = arc[0];
  const B = arc[n];
  const showChord = opts.chord || shade === "segment" || labels.chord !== undefined;
  const curves: NonNullable<PlaneFigure["curves"]>[number][] = [];
  if (shade === "sector") curves.push({ pts: [[0, 0], ...arc], fill: "danfo", width: 0 });
  if (shade === "segment") curves.push({ pts: arc, fill: "leaf", width: 0 });
  curves.push({ pts: arc, tone: "adire", width: 3 });
  const angleLabel = labels.angle ?? "";
  const mid = onCircle(90, 1.22);
  return {
    kind: "plane",
    // A fixed frame with room round the circle, so radius and arc labels never clip.
    frame: { min: [-1.55, opts.note && t > 180 ? -1.55 : -1.3], max: [1.55, labels.arc ? 1.6 : 1.35] },
    points: { O: [0, 0], A, B },
    named: ["O", "A", "B"],
    dots: ["O"],
    circles: opts.ghost ? [{ c: "O", r: 1, dashed: true }] : undefined,
    curves,
    segments: [
      seg("O", "A", labels.r, { side: t > 180 ? -1 : 1, labelAt: 0.62 }),
      seg("O", "B"),
      ...(showChord ? [seg("A", "B", labels.chord, { tone: "leaf", dashed: shade !== "segment" })] : []),
    ],
    angles: angleLabel
      ? [
          {
            at: "O",
            a: "A",
            b: "B",
            label: angleLabel,
            tone: angleLabel.includes("?") ? "ankara" : "adire",
            reflex: t > 180,
            radius: 20,
          },
        ]
      : [],
    notes: [
      ...(labels.arc ? [{ at: (t < 100 ? onCircle(90, 1.45) : mid) as P2, text: labels.arc }] : []),
      ...(opts.note ? [{ at: [0, t > 180 ? -1.35 : -0.45] as P2, text: opts.note }] : []),
    ],
    nameDir: { O: 270 },
    alt: `Sector of angle ${labels.angle ?? `${t}°`}${labels.r ? `, radius ${labels.r}` : ""}${labels.arc ? `, arc ${labels.arc}` : ""}.`,
  };
}
