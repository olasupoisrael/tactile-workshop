// src/lib/geometry/globe.ts
// The earth drawn flat: a turning globe (orthographic view, back half dashed),
// the slice through the poles, and the view from above the North Pole. All are
// PlaneFigures, so lessons and questions draw them with PlaneView.
import type { P2, PlaneFigure, PlaneTone } from "./plane";

type Curve = NonNullable<PlaneFigure["curves"]>[number];
type Seg = NonNullable<PlaneFigure["segments"]>[number];
type Ang = NonNullable<PlaneFigure["angles"]>[number];

const rad = (d: number) => (d * Math.PI) / 180;

export type GlobeView = { yaw: number; tilt: number };

/** Screen position of (lat, lon) on a unit globe, and whether it faces us. */
export function globePoint(lat: number, lon: number, v: GlobeView): { p: P2; front: boolean } {
  const f = rad(lat);
  const l = rad(lon + v.yaw);
  const x = Math.cos(f) * Math.sin(l);
  const y = Math.sin(f);
  const z = Math.cos(f) * Math.cos(l);
  const a = rad(v.tilt);
  const y2 = y * Math.cos(a) - z * Math.sin(a);
  const z2 = y * Math.sin(a) + z * Math.cos(a);
  return { p: [x, y2], front: z2 >= -1e-9 };
}

/** A curve over the globe split into the part we see (solid) and the back (faint, dashed). */
function globeCurve(samples: { p: P2; front: boolean }[], tone: PlaneTone | undefined, width: number): Curve[] {
  const out: Curve[] = [];
  let run: P2[] = [];
  let front = samples[0]?.front ?? true;
  const flush = () => {
    if (run.length > 1) out.push(front ? { pts: run, tone, width } : { pts: run, tone, width: 1, dashed: true });
  };
  for (const s of samples) {
    if (s.front !== front) {
      run.push(s.p);
      flush();
      run = [s.p];
      front = s.front;
    } else run.push(s.p);
  }
  flush();
  return out;
}

export function parallelCurve(
  lat: number,
  v: GlobeView,
  opts: { from?: number; to?: number; tone?: PlaneTone; width?: number } = {},
): Curve[] {
  const from = opts.from ?? -180;
  const to = opts.to ?? 180;
  const n = Math.max(8, Math.round(Math.abs(to - from) / 4));
  const s = Array.from({ length: n + 1 }, (_, i) => globePoint(lat, from + ((to - from) * i) / n, v));
  return globeCurve(s, opts.tone, opts.width ?? 1.4);
}

export function meridianCurve(
  lon: number,
  v: GlobeView,
  opts: { from?: number; to?: number; tone?: PlaneTone; width?: number } = {},
): Curve[] {
  const from = opts.from ?? -90;
  const to = opts.to ?? 90;
  const n = Math.max(8, Math.round(Math.abs(to - from) / 4));
  const s = Array.from({ length: n + 1 }, (_, i) => globePoint(from + ((to - from) * i) / n, lon, v));
  return globeCurve(s, opts.tone, opts.width ?? 1.4);
}

export type GlobeSpec = {
  view?: GlobeView;
  /** Faint background grid. */
  meridians?: readonly number[];
  parallels?: readonly number[];
  /** Thick coloured paths: a parallel or meridian between two values. */
  paths?: readonly { kind: "parallel" | "meridian"; at: number; from: number; to: number; tone: PlaneTone }[];
  places?: readonly { name: string; lat: number; lon: number }[];
  /** Lines from the centre O to these places (to show angles at the centre). */
  radii?: readonly string[];
  axis?: boolean;
  alt: string;
};

export const DEFAULT_GLOBE: GlobeView = { yaw: -25, tilt: 22 };

export function globeFigure(spec: GlobeSpec): PlaneFigure {
  const v = spec.view ?? DEFAULT_GLOBE;
  const curves: Curve[] = [];
  for (const m of spec.meridians ?? [-60, 0, 60, 120]) curves.push(...meridianCurve(m, v, { width: 0.9 }));
  for (const p of spec.parallels ?? [-60, -30, 30, 60]) curves.push(...parallelCurve(p, v, { width: 0.9 }));
  curves.push(...parallelCurve(0, v, { tone: "adire", width: 1.8 }));
  curves.push(...meridianCurve(0, v, { tone: "leaf", width: 1.8 }));
  for (const p of spec.paths ?? []) {
    const c =
      p.kind === "parallel"
        ? parallelCurve(p.at, v, { from: p.from, to: p.to, tone: p.tone, width: 3.4 })
        : meridianCurve(p.at, v, { from: p.from, to: p.to, tone: p.tone, width: 3.4 });
    curves.push(...c.map((x) => (x.dashed ? { ...x, tone: p.tone, width: 2 } : x)));
  }
  const points: Record<string, P2> = { O: [0, 0], N: globePoint(90, 0, v).p, S: globePoint(-90, 0, v).p };
  const named = ["N", "S"];
  for (const pl of spec.places ?? []) {
    points[pl.name] = globePoint(pl.lat, pl.lon, v).p;
    named.push(pl.name);
  }
  const segments: Seg[] = [];
  if (spec.axis) {
    points.N2 = [points.N[0] * 1.18, points.N[1] * 1.18];
    points.S2 = [points.S[0] * 1.18, points.S[1] * 1.18];
    segments.push({ a: "N2", b: "S2", dashed: true });
  }
  for (const r of spec.radii ?? []) segments.push({ a: "O", b: r, tone: "ankara" });
  if (spec.radii?.length) named.push("O");
  return {
    kind: "plane",
    frame: { min: [-1.3, -1.3], max: [1.3, 1.3] },
    points,
    named,
    dots: named.filter((n) => n !== "N" && n !== "S"),
    circles: [{ c: "O", r: 1 }],
    curves,
    segments,
    nameDir: { N: 90, S: 270, O: 200 },
    alt: spec.alt,
  };
}

/**
 * The slice through the poles: a circle with N at the top and the equator across.
 * Places are given by latitude, on the right (east side of the slice) or the left.
 */
export function earthSliceFigure(spec: {
  places?: readonly { name: string; lat: number; side?: 1 | -1 }[];
  /** Angle marks at the centre between two places (or a place and the equator, "E" / "W"). */
  angles?: readonly { a: string; b: string; label: string }[];
  /** Draw the parallel of latitude through a place as a chord, with its radius r. */
  parallelAt?: { name: string; r?: string; R?: string; theta?: string };
  /** Thick arc over the circle between two latitudes on one side (side 1 = right). */
  arcs?: readonly { from: number; to: number; side?: 1 | -1; tone?: PlaneTone }[];
  /** Words beside a place, e.g. its latitude. */
  tags?: readonly { name: string; text: string }[];
  alt: string;
}): PlaneFigure {
  const pos = (lat: number, side: 1 | -1 = 1): P2 => [side * Math.cos(rad(lat)), Math.sin(rad(lat))];
  const points: Record<string, P2> = { O: [0, 0], N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] };
  const named = ["O", "N", "S"];
  for (const p of spec.places ?? []) {
    points[p.name] = pos(p.lat, p.side);
    named.push(p.name);
  }
  const segments: Seg[] = [
    { a: "W", b: "E", dashed: true },
    { a: "N", b: "S", dashed: true },
  ];
  const angles: Ang[] = [];
  const curves: Curve[] = [];
  for (const a of spec.arcs ?? []) {
    const n = Math.max(6, Math.round(Math.abs(a.to - a.from) / 4));
    const side = a.side ?? 1;
    curves.push({
      pts: Array.from({ length: n + 1 }, (_, i) => pos(a.from + ((a.to - a.from) * i) / n, side)),
      tone: a.tone ?? "ankara",
      width: 3.4,
    });
  }
  for (const p of spec.places ?? []) segments.push({ a: "O", b: p.name, tone: "adire" });
  for (const g of spec.angles ?? [])
    angles.push({
      at: "O",
      a: g.a,
      b: g.b,
      label: g.label,
      tone: g.label.includes("?") ? "ankara" : "adire",
      radius: 26,
    });
  if (spec.parallelAt) {
    const P = points[spec.parallelAt.name];
    points.C = [0, P[1]];
    points.P2 = [-P[0], P[1]];
    segments.push(
      { a: "P2", b: spec.parallelAt.name, dashed: true, tone: "leaf" },
      {
        a: "C",
        b: spec.parallelAt.name,
        label: spec.parallelAt.r,
        tone: spec.parallelAt.r?.includes("?") ? "ankara" : "leaf",
        side: 1,
        labelAt: 0.68,
      },
    );
    if (spec.parallelAt.R) segments.push({ a: "O", b: "E", label: spec.parallelAt.R, side: 1 });
    angles.push({ at: "C", a: "O", b: spec.parallelAt.name, right: true });
    if (spec.parallelAt.theta)
      angles.push({
        at: "O",
        a: "E",
        b: spec.parallelAt.name,
        label: spec.parallelAt.theta,
        tone: "adire",
        radius: 26,
      });
  }
  return {
    kind: "plane",
    frame: { min: [-1.4, spec.tags?.length ? -1.5 : -1.3], max: [1.4, 1.3] },
    points,
    named,
    dots: ["O"],
    circles: [{ c: "O", r: 1 }],
    curves,
    segments,
    angles,
    nameDir: { N: 90, S: 270, O: 225 },
    notes: spec.tags?.length
      ? [{ at: [0, -1.38] as P2, text: spec.tags.map((t) => `${t.name} ${t.text}`).join(" · ") }]
      : [],
    alt: spec.alt,
  };
}

/**
 * Looking down on the North Pole: meridians are rays from N. Greenwich points
 * down the page; east is anticlockwise.
 */
export function polarViewFigure(spec: {
  rays: readonly { name: string; lon: number }[];
  angles?: readonly { a: string; b: string; label: string }[];
  tags?: readonly { name: string; text: string }[];
  alt: string;
}): PlaneFigure {
  const dir = (lon: number): P2 => [Math.sin(rad(lon)), -Math.cos(rad(lon))];
  const points: Record<string, P2> = { N: [0, 0], G: dir(0) };
  const segments: Seg[] = [{ a: "N", b: "G", tone: "leaf" }];
  for (const r of spec.rays) {
    points[r.name] = dir(r.lon);
    segments.push({ a: "N", b: r.name, tone: "adire" });
  }
  return {
    kind: "plane",
    frame: { min: [-1.5, -1.6], max: [1.5, 1.5] },
    points,
    named: ["N", ...spec.rays.map((r) => r.name)],
    dots: ["N"],
    circles: [{ c: "N", r: 1, dashed: true }],
    segments,
    angles: (spec.angles ?? []).map((g) => ({
      at: "N",
      a: g.a,
      b: g.b,
      label: g.label,
      tone: g.label.includes("?") ? ("ankara" as const) : ("adire" as const),
      radius: 28,
    })),
    notes: [
      { at: [0, -1.42], text: "Greenwich 0°" },
      ...(spec.tags?.length
        ? [{ at: [0, 1.3] as P2, text: spec.tags.map((t) => `${t.name} ${t.text}`).join(" · ") }]
        : []),
    ],
    nameDir: { N: 90 },
    alt: spec.alt,
  };
}
