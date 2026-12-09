// src/lib/geometry/figures.ts
// Labelled solid diagrams for questions and lessons. A figure names the solid
// and its measurements; buildFigure turns it into a mesh plus the textbook
// labels (r, h, l, …) placed on the right lines. Drawing sizes are softened so a
// 20 cm × 2 cm box still looks like a box, but the labels show the real values.
import {
  add,
  cone,
  cuboid,
  cylinder,
  flipY,
  frustum,
  hemisphere,
  merge,
  prism,
  pyramid,
  pyramidFrustum,
  sphere,
  sphereZone,
  translate,
  type Mesh,
  type Vec3,
} from "./solid-mesh";
import type { PlaneFigure } from "./plane";

export type SolidFigure =
  | { solid: "cuboid"; l: number; b: number; h: number; labels?: { l?: string; b?: string; h?: string } }
  | { solid: "cube"; a: number; label?: string }
  | { solid: "tri-prism"; a: number; b: number; len: number; labels?: { a?: string; b?: string; c?: string; len?: string } }
  | { solid: "cylinder"; r: number; h: number; labels?: { r?: string; h?: string } }
  | { solid: "cone"; r: number; h: number; labels?: { r?: string; h?: string; l?: string } }
  | { solid: "pyramid"; s: number; h: number; labels?: { s?: string; h?: string } }
  | { solid: "sphere"; r: number; label?: string }
  | { solid: "hemisphere"; r: number; label?: string }
  | { solid: "cone-frustum"; R: number; r: number; h: number; labels?: { R?: string; r?: string; h?: string }; /** Wide end at the top, like a bucket. */ wideTop?: boolean }
  | { solid: "pyramid-frustum"; a: number; b: number; h: number; labels?: { a?: string; b?: string; h?: string } }
  | { solid: "cylinder-hemisphere"; r: number; h: number; labels?: { r?: string; h?: string } }
  | { solid: "cylinder-cone"; r: number; H: number; h: number; labels?: { r?: string; H?: string; h?: string } };

/** A measurement drawn on the figure. "line" draws its own (dashed when inside the solid); "edge" labels an edge already drawn. */
export type FigureLabel = { a: Vec3; b: Vec3; text: string; kind: "line" | "edge"; inside?: boolean; /** -1 puts a line label on the other side of its line. */ side?: 1 | -1 };

/** A circle drawn on a curved surface (e.g. a sphere's equator): front half solid, back half dashed. */
export type FigureRing = { centre: Vec3; points: Vec3[] };

export type BuiltFigure = {
  mesh: Mesh;
  labels: FigureLabel[];
  rings: FigureRing[];
  /** Right-angle marks: corner, and a point along each arm. */
  rightAngles: { at: Vec3; u: Vec3; v: Vec3 }[];
};

/** Keeps drawn proportions readable: no side is drawn shorter than a third of the longest. */
function soften(values: number[], ratio = 3): number[] {
  const max = Math.max(...values);
  return values.map((x) => Math.max(x, max / ratio));
}

function withoutGroup(m: Mesh, g: number): Mesh {
  return { vertices: m.vertices, faces: m.faces.filter((f) => f.g !== g) };
}

function ring(centre: Vec3, r: number, n = 48): FigureRing {
  return {
    centre,
    points: Array.from({ length: n + 1 }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return add(centre, [r * Math.cos(a), 0, r * Math.sin(a)]);
    }),
  };
}

const fmt = (n: number) => `${Math.round(n * 100) / 100}`;

export function buildFigure(fig: SolidFigure): BuiltFigure {
  switch (fig.solid) {
    case "cube":
    case "cuboid": {
      const [l, b, h] = fig.solid === "cube" ? [1, 1, 1] : soften([fig.l, fig.b, fig.h]);
      const L =
        fig.solid === "cube"
          ? { l: fig.label ?? `${fmt(fig.a)}`, b: fig.label ?? `${fmt(fig.a)}`, h: fig.label ?? `${fmt(fig.a)}` }
          : { l: fig.labels?.l ?? fmt(fig.l), b: fig.labels?.b ?? fmt(fig.b), h: fig.labels?.h ?? fmt(fig.h) };
      return {
        mesh: cuboid(l, b, h),
        labels: [
          { a: [-l / 2, 0, b / 2], b: [l / 2, 0, b / 2], text: L.l, kind: "edge" },
          { a: [l / 2, 0, b / 2], b: [l / 2, 0, -b / 2], text: L.b, kind: "edge" },
          { a: [l / 2, 0, b / 2], b: [l / 2, h, b / 2], text: L.h, kind: "edge" },
        ],
        rings: [],
        rightAngles: [],
      };
    }
    case "tri-prism": {
      const [a, b, len] = soften([fig.a, fig.b, fig.len], 1.8);
      const sec: [number, number][] = [
        [-a / 2, 0],
        [a / 2, 0],
        [-a / 2, b],
      ];
      const z = len / 2;
      const L = fig.labels ?? {};
      const labels: FigureLabel[] = [
        { a: [-a / 2, 0, z], b: [a / 2, 0, z], text: L.a ?? fmt(fig.a), kind: "edge" },
        { a: [-a / 2, 0, z], b: [-a / 2, b, z], text: L.b ?? fmt(fig.b), kind: "edge" },
        { a: [-a / 2, 0, z], b: [-a / 2, 0, -z], text: L.len ?? fmt(fig.len), kind: "edge" },
      ];
      if (L.c) labels.push({ a: [a / 2, 0, z], b: [-a / 2, b, z], text: L.c, kind: "edge" });
      return {
        mesh: prism(sec, len),
        labels,
        rings: [],
        rightAngles: [{ at: [-a / 2, 0, z], u: [-a / 2 + 0.14 * a, 0, z], v: [-a / 2, 0.14 * b, z] }],
      };
    }
    case "cylinder": {
      const [r, h] = soften([fig.r, fig.h]);
      return {
        mesh: cylinder(r, h),
        labels: [
          { a: [0, h, 0], b: [r, h, 0], text: fig.labels?.r ?? fmt(fig.r), kind: "line" },
          { a: [0, 0, 0], b: [0, h, 0], text: fig.labels?.h ?? fmt(fig.h), kind: "line", inside: true },
        ],
        rings: [],
        rightAngles: [],
      };
    }
    case "cone": {
      const [r, h] = soften([fig.r, fig.h]);
      const labels: FigureLabel[] = [
        { a: [0, 0, 0], b: [r, 0, 0], text: fig.labels?.r ?? fmt(fig.r), kind: "line", inside: true },
        { a: [0, 0, 0], b: [0, h, 0], text: fig.labels?.h ?? fmt(fig.h), kind: "line", inside: true },
      ];
      // Slant height along the right-hand outline in the starting view.
      if (fig.labels?.l) labels.push({ a: [0, h, 0], b: [r * 0.848, 0, -r * 0.53], text: fig.labels.l, kind: "line" });
      return {
        mesh: cone(r, h),
        labels,
        rings: [],
        rightAngles: [{ at: [0, 0, 0], u: [0.16 * r, 0, 0], v: [0, 0.16 * r, 0] }],
      };
    }
    case "pyramid": {
      const [s, h] = soften([fig.s, fig.h]);
      return {
        mesh: pyramid(s, s, h),
        labels: [
          { a: [-s / 2, 0, s / 2], b: [s / 2, 0, s / 2], text: fig.labels?.s ?? fmt(fig.s), kind: "edge" },
          { a: [0, 0, 0], b: [0, h, 0], text: fig.labels?.h ?? fmt(fig.h), kind: "line", inside: true },
        ],
        rings: [],
        rightAngles: [],
      };
    }
    case "sphere": {
      const r = 1;
      return {
        mesh: sphere(r),
        labels: [{ a: [0, r, 0], b: [r, r, 0], text: fig.label ?? fmt(fig.r), kind: "line", inside: true }],
        rings: [ring([0, r, 0], r)],
        rightAngles: [],
      };
    }
    case "hemisphere": {
      const r = 1;
      return {
        mesh: hemisphere(r),
        labels: [{ a: [0, 0, 0], b: [r, 0, 0], text: fig.label ?? fmt(fig.r), kind: "line", inside: true }],
        rings: [],
        rightAngles: [],
      };
    }
    case "cone-frustum": {
      const [R, h] = soften([fig.R, fig.h]);
      const r = (R * fig.r) / fig.R;
      if (fig.wideTop) {
        return {
          mesh: flipY(frustum(R, r, h), h),
          labels: [
            { a: [0, h, 0], b: [R, h, 0], text: fig.labels?.R ?? fmt(fig.R), kind: "line" },
            { a: [0, 0, 0], b: [-r, 0, 0], text: fig.labels?.r ?? fmt(fig.r), kind: "line", inside: true },
            { a: [0, 0, 0], b: [0, h, 0], text: fig.labels?.h ?? fmt(fig.h), kind: "line", inside: true, side: -1 },
          ],
          rings: [],
          rightAngles: [],
        };
      }
      return {
        mesh: frustum(R, r, h),
        labels: [
          { a: [0, h, 0], b: [r, h, 0], text: fig.labels?.r ?? fmt(fig.r), kind: "line" },
          { a: [0, 0, 0], b: [-R, 0, 0], text: fig.labels?.R ?? fmt(fig.R), kind: "line", inside: true },
          { a: [0, 0, 0], b: [0, h, 0], text: fig.labels?.h ?? fmt(fig.h), kind: "line", inside: true, side: -1 },
        ],
        rings: [],
        rightAngles: [],
      };
    }
    case "pyramid-frustum": {
      const [a, h] = soften([fig.a, fig.h]);
      const b = (a * fig.b) / fig.a;
      return {
        mesh: pyramidFrustum(a, b, h),
        labels: [
          { a: [-a / 2, 0, a / 2], b: [a / 2, 0, a / 2], text: fig.labels?.a ?? fmt(fig.a), kind: "edge" },
          { a: [-b / 2, h, b / 2], b: [b / 2, h, b / 2], text: fig.labels?.b ?? fmt(fig.b), kind: "edge" },
          { a: [0, 0, 0], b: [0, h, 0], text: fig.labels?.h ?? fmt(fig.h), kind: "line", inside: true, side: -1 },
        ],
        rings: [],
        rightAngles: [],
      };
    }
    case "cylinder-hemisphere": {
      const [r, h] = soften([fig.r, fig.h]);
      const body = withoutGroup(cylinder(r, h), 1);
      const dome = sphereZone(r, 0, 90, [0, h, 0], 8, 48, false);
      return {
        mesh: merge(body, dome),
        labels: [
          { a: [0, 0, 0], b: [r, 0, 0], text: fig.labels?.r ?? fmt(fig.r), kind: "line", inside: true },
          { a: [-r, 0, 0], b: [-r, h, 0], text: fig.labels?.h ?? fmt(fig.h), kind: "edge" },
        ],
        rings: [],
        rightAngles: [],
      };
    }
    case "cylinder-cone": {
      const [r, H, h] = soften([fig.r, fig.H, fig.h]);
      const body = withoutGroup(cylinder(r, H), 1);
      const tip = translate(withoutGroup(cone(r, h), 0), [0, H, 0]);
      return {
        mesh: merge(body, tip),
        labels: [
          { a: [0, 0, 0], b: [r, 0, 0], text: fig.labels?.r ?? fmt(fig.r), kind: "line", inside: true },
          { a: [-r, 0, 0], b: [-r, H, 0], text: fig.labels?.H ?? fmt(fig.H), kind: "edge" },
          { a: [0, H, 0], b: [0, H + h, 0], text: fig.labels?.h ?? fmt(fig.h), kind: "line", inside: true },
        ],
        rings: [],
        rightAngles: [],
      };
    }
  }
}

/** Starting angle that shows the measured faces best. */
export function startView(fig: SolidFigure): { yaw: number; pitch: number } {
  if (fig.solid === "tri-prism") return { yaw: 38, pitch: 16 };
  return { yaw: -32, pitch: 22 };
}

/** Plain-language description for screen readers. */
export function describeFigure(fig: SolidFigure): string {
  switch (fig.solid) {
    case "cube":
      return `Diagram of a cube with edge ${fig.label ?? fig.a}.`;
    case "cuboid":
      return `Diagram of a cuboid, ${fig.labels?.l ?? fig.l} by ${fig.labels?.b ?? fig.b} by ${fig.labels?.h ?? fig.h}.`;
    case "tri-prism":
      return `Diagram of a triangular prism with a right-angled cross-section, sides ${fig.labels?.a ?? fig.a} and ${fig.labels?.b ?? fig.b}, length ${fig.labels?.len ?? fig.len}.`;
    case "cylinder":
      return `Diagram of a cylinder, radius ${fig.labels?.r ?? fig.r}, height ${fig.labels?.h ?? fig.h}.`;
    case "cone":
      return `Diagram of a cone, base radius ${fig.labels?.r ?? fig.r}, vertical height ${fig.labels?.h ?? fig.h}${fig.labels?.l ? `, slant height ${fig.labels.l}` : ""}.`;
    case "pyramid":
      return `Diagram of a square-based pyramid, base side ${fig.labels?.s ?? fig.s}, height ${fig.labels?.h ?? fig.h}.`;
    case "sphere":
      return `Diagram of a sphere of radius ${fig.label ?? fig.r}.`;
    case "hemisphere":
      return `Diagram of a hemisphere of radius ${fig.label ?? fig.r}.`;
    case "cone-frustum":
      return `Diagram of a frustum of a cone, radii ${fig.labels?.R ?? fig.R} and ${fig.labels?.r ?? fig.r}, height ${fig.labels?.h ?? fig.h}.`;
    case "pyramid-frustum":
      return `Diagram of a frustum of a square pyramid, base side ${fig.labels?.a ?? fig.a}, top side ${fig.labels?.b ?? fig.b}, height ${fig.labels?.h ?? fig.h}.`;
    case "cylinder-hemisphere":
      return `Diagram of a cylinder of radius ${fig.labels?.r ?? fig.r} and height ${fig.labels?.h ?? fig.h} with a hemisphere on top.`;
    case "cylinder-cone":
      return `Diagram of a cylinder of radius ${fig.labels?.r ?? fig.r} and length ${fig.labels?.H ?? fig.H} with a cone of height ${fig.labels?.h ?? fig.h} on top.`;
  }
}

/** Any labelled diagram a question can carry: a solid or a flat figure. */
export type QuestionFigure = SolidFigure | PlaneFigure;

export function isPlaneFigure(fig: QuestionFigure): fig is PlaneFigure {
  return "kind" in fig && fig.kind === "plane";
}
