// src/components/lessons/ss1/MensurationVisuals.tsx
// Pictures for SSS 1 plane mensuration: cutting and moving pieces to get each
// area formula, a triangle sliding between parallels, and a sector whose arc,
// perimeter, area and segment are read off as its angle changes.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { sectorFigure } from "@/lib/geometry/mensuration-figures";
import { onCircle, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

const rad = (d: number) => (d * Math.PI) / 180;
const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(".0", "");
const f2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
const PI = 22 / 7;

const rotate = (p: P2, c: P2, a: number): P2 => {
  const t = rad(a);
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(t) - dy * Math.sin(t), c[1] + dx * Math.sin(t) + dy * Math.cos(t)];
};

// ---------- Where the area formulas come from ----------

type Shape = "parallelogram" | "triangle" | "trapezium" | "circle";

function areaFigure(shape: Shape, t: number, slices: number): PlaneFigure {
  if (shape === "parallelogram") {
    // Cut the triangle off the left and slide it to the right: a rectangle.
    const s = t * 6;
    return {
      kind: "plane",
      frame: { min: [-0.6, -1], max: [8.2, 3.8] },
      points: {
        A: [0, 0],
        H: [1.5, 0],
        B: [6, 0],
        C: [7.5, 3],
        D: [1.5, 3],
        P: [s, 0],
        Q: [1.5 + s, 0],
        R: [1.5 + s, 3],
      },
      named: [],
      polygons: [
        { pts: ["H", "B", "C", "D"], tone: "danfo" },
        { pts: ["P", "Q", "R"], tone: "leaf" },
      ],
      segments: [
        { a: "H", b: "B", label: "b", side: 1 },
        { a: "B", b: "C" },
        { a: "C", b: "D" },
        { a: "D", b: "H", label: "h", dashed: true, tone: "adire" },
        { a: "P", b: "Q", tone: "leaf" },
        { a: "Q", b: "R", tone: "leaf" },
        { a: "R", b: "P", tone: "leaf" },
      ],
    };
  }
  if (shape === "circle") {
    // Cut the circle into slices and lay them head to tail.
    const r = 1.6;
    const th = 360 / slices;
    const s = (2 * Math.PI * r) / slices;
    const curves: NonNullable<PlaneFigure["curves"]>[number][] = [];
    for (let i = 0; i < slices; i++) {
      const up = i % 2 === 0;
      const cx = (i * s) / 2 + s / 2;
      const apex: P2 = up ? [cx, r] : [cx, 0];
      const mid = up ? 270 : 90;
      const arc: P2[] = [];
      for (let k = 0; k <= 6; k++) arc.push(onCircle(mid - th / 2 + (th * k) / 6, r, apex));
      curves.push({ pts: [apex, ...arc], fill: i % 4 < 2 ? "danfo" : "leaf", width: 1 });
    }
    const w = (slices * s) / 2 + s / 2;
    return {
      kind: "plane",
      frame: { min: [-0.3, -0.9], max: [Math.max(w, 5.6) + 0.3, r + 0.5] },
      points: { L: [s / 2, -0.35], R: [w - s / 2 + s / 2, -0.35], U: [-0.15, 0], V: [-0.15, r] },
      named: [],
      curves,
      segments: [
        { a: "L", b: "R", label: "≈ πr", tone: "adire" },
        { a: "U", b: "V", label: "r", tone: "adire", side: -1 },
      ],
    };
  }
  // Triangle or trapezium: a turned copy fits on to make a parallelogram.
  const tri = shape === "triangle";
  const A: P2 = [0, 0];
  const B: P2 = tri ? [4, 0] : [5, 0];
  const C: P2 = tri ? [1.3, 2.6] : [3.4, 2.6];
  const D: P2 = [1.3, 2.6];
  const M: P2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  const ang = 180 * t;
  const pts: Record<string, P2> = {
    A,
    B,
    C,
    D,
    A2: rotate(A, M, ang),
    B2: rotate(B, M, ang),
    C2: rotate(C, M, ang),
    D2: rotate(D, M, ang),
  };
  const ring = tri ? ["A", "B", "C"] : ["A", "B", "C", "D"];
  const ring2 = ring.map((n) => `${n}2`);
  return {
    kind: "plane",
    frame: { min: [-0.6, -1.2], max: [tri ? 6.2 : 9, 4.6] },
    points: { ...pts, H: [1.3, 0] },
    named: [],
    polygons: [
      { pts: ring, tone: "danfo" },
      { pts: ring2, tone: "leaf" },
    ],
    segments: [
      ...ring.map((n, i) => ({
        a: n,
        b: ring[(i + 1) % ring.length],
        ...(i === 0 ? { label: tri ? "b" : "b", side: 1 as const } : {}),
      })),
      ...(!tri ? [{ a: "C", b: "D", label: "a", side: -1 as const }] : []),
      ...ring2.map((n, i) => ({ a: n, b: ring2[(i + 1) % ring2.length], tone: "leaf" as const })),
      { a: "D", b: "H", label: "h", dashed: true, tone: "adire" as const },
    ],
  };
}

export function AreaShapesVisual() {
  const [shape, setShape] = useState<Shape>("parallelogram");
  const [t, setT] = useState(0);
  const [slices, setSlices] = useState(8);
  const fig = useMemo(() => areaFigure(shape, t / 100, slices), [shape, t, slices]);
  const rows: [string, string][] =
    shape === "parallelogram"
      ? [
          ["Slide the green piece across", "it becomes a rectangle"],
          ["Area", "b × h"],
        ]
      : shape === "triangle"
        ? [
            ["Two equal triangles", "make a parallelogram"],
            ["Area of triangle", "½ × b × h"],
          ]
        : shape === "trapezium"
          ? [
              ["Two equal trapeziums", "make a parallelogram, base a + b"],
              ["Area of trapezium", "½ × (a + b) × h"],
            ]
          : [
              ["Slices", `${slices}`],
              ["Laid head to tail", "almost a rectangle, πr by r"],
              ["Area of circle", "πr × r = πr²"],
            ];
  return (
    <Stage testId="vis-area-shapes">
      <Choice
        label="Shape"
        testId="area-shape"
        value={shape}
        onChange={(s) => {
          setShape(s);
          setT(0);
        }}
        options={[
          { id: "parallelogram", text: "Parallelogram" },
          { id: "triangle", text: "Triangle" },
          { id: "trapezium", text: "Trapezium" },
          { id: "circle", text: "Circle" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={230}
        label={`How the area of a ${shape} is found by moving pieces.`}
        testId="area-svg"
      />
      {shape === "circle" ? (
        <Slider
          label="Number of slices"
          value={slices}
          min={6}
          max={24}
          step={2}
          onChange={setSlices}
          testId="area-slices"
        />
      ) : (
        <Slider
          label={shape === "parallelogram" ? "Slide the piece" : "Turn the copy round"}
          value={t}
          min={0}
          max={100}
          step={5}
          onChange={setT}
          testId="area-t"
          left="start"
          right="done"
        />
      )}
      <Readout testId="area-readout" rows={rows} />
      <Note>
        Nothing is added or lost when a piece moves, so the area stays the same. Height is always measured at right
        angles to the base.
      </Note>
    </Stage>
  );
}

// ---------- Same base, same parallels ----------

export function SameParallelsVisual() {
  const [e, setE] = useState(40);
  const b = 6;
  const h = 3.5;
  const ex = -1 + (e / 100) * 9;
  const fig = useMemo(
    (): PlaneFigure => ({
      kind: "plane",
      frame: { min: [-1.6, -1], max: [8.6, 4.6] },
      points: {
        A: [0, 0],
        B: [b, 0],
        C: [b + 1.5, h],
        D: [1.5, h],
        E: [ex, h],
        H: [ex, 0],
        L0: [-1.5, 0],
        L1: [8.5, 0],
        T0: [-1.5, h],
        T1: [8.5, h],
      },
      named: ["A", "B", "C", "D", "E"],
      nameDir: { A: 270, B: 270, C: 90, D: 90, E: 90 },
      polygons: [
        { pts: ["A", "B", "C", "D"], tone: "danfo" },
        { pts: ["A", "B", "E"], tone: "leaf" },
      ],
      segments: [
        { a: "L0", b: "L1", parallel: 1 },
        { a: "T0", b: "T1", parallel: 1 },
        { a: "A", b: "D" },
        { a: "B", b: "C" },
        { a: "A", b: "E", tone: "leaf" },
        { a: "B", b: "E", tone: "leaf" },
        { a: "E", b: "H", dashed: true, tone: "adire", label: "h" },
      ],
    }),
    [ex],
  );
  return (
    <Stage testId="vis-same-parallels">
      <PlaneCanvas
        fig={fig}
        height={220}
        label="Triangle ABE and parallelogram ABCD on the same base AB between the same parallels."
        testId="sp-svg"
      />
      <Slider
        label="Move E along the top line"
        value={e}
        min={0}
        max={100}
        step={1}
        onChange={setE}
        testId="sp-e"
        left="left"
        right="right"
      />
      <Readout
        testId="sp-readout"
        rows={[
          ["Parallelogram ABCD", `${b} × ${h} = ${f1(b * h)} cm²`],
          ["Triangle ABE", `½ × ${b} × ${h} = ${f1((b * h) / 2)} cm²`],
        ]}
      />
      <Note>
        Wherever E goes on the top line, the triangle keeps the same base and the same height, so its area never
        changes. It is always half the parallelogram.
      </Note>
    </Stage>
  );
}

// ---------- One sector, four questions ----------

type SectorMode = "arc" | "perimeter" | "area" | "segment";

function SectorLab({ mode }: { mode: SectorMode }) {
  const [t, setT] = useState(mode === "segment" ? 120 : 90);
  const [r, setR] = useState(14);
  const [part, setPart] = useState<"sector" | "segment">("sector");
  const seg = mode === "segment" || (mode === "perimeter" && part === "segment");
  const maxT = seg ? 180 : 330;
  const angle = Math.min(t, maxT);
  const fig = useMemo(
    () =>
      sectorFigure(
        angle,
        { r: `${r} cm`, angle: `${angle}°`, arc: mode === "arc" || mode === "perimeter" ? "arc" : undefined },
        { shade: mode === "arc" ? "none" : seg ? "segment" : "sector", ghost: true },
      ),
    [angle, r, mode, seg],
  );
  const arc = (angle / 360) * 2 * PI * r;
  const chord = 2 * r * Math.sin(rad(angle / 2));
  const sector = (angle / 360) * PI * r * r;
  const tri = 0.5 * r * r * Math.sin(rad(angle));
  const frac = `${angle}/360`;
  const rows: [string, string][] =
    mode === "arc"
      ? [
          ["Fraction of the circle", frac],
          ["Whole circumference", `2 × 22/7 × ${r} = ${f2(2 * PI * r)} cm`],
          ["Arc", `${frac} × ${f2(2 * PI * r)} = ${f2(arc)} cm`],
        ]
      : mode === "perimeter"
        ? part === "sector"
          ? [
              ["Arc", `${f2(arc)} cm`],
              ["Two radii", `2 × ${r} = ${2 * r} cm`],
              ["Perimeter", `${f2(arc + 2 * r)} cm`],
            ]
          : [
              ["Arc", `${f2(arc)} cm`],
              ["Chord", `2 × ${r} × sin ${angle / 2}° = ${f2(chord)} cm`],
              ["Perimeter", `${f2(arc + chord)} cm`],
            ]
        : mode === "area"
          ? [
              ["Fraction of the circle", frac],
              ["Whole circle", `22/7 × ${r}² = ${f2(PI * r * r)} cm²`],
              ["Sector", `${frac} × ${f2(PI * r * r)} = ${f2(sector)} cm²`],
            ]
          : [
              ["Sector", `${f2(sector)} cm²`],
              ["Triangle", `½ × ${r}² × sin ${angle}° = ${f2(tri)} cm²`],
              ["Segment", `${f2(sector)} − ${f2(tri)} = ${f2(sector - tri)} cm²`],
            ];
  const notes: Record<SectorMode, string> = {
    arc: "An arc is a fraction of the whole circumference. The fraction is the angle out of 360°.",
    perimeter:
      part === "sector"
        ? "A sector has three edges: the arc and two radii."
        : "A segment has two edges: the arc and the chord. The chord is a straight line, not a radius.",
    area: "A sector is the same fraction of the circle's area as its angle is of 360°.",
    segment: "Take the triangle OAB away from the sector. What is left between the chord and the arc is the segment.",
  };
  return (
    <Stage testId={`vis-sector-${mode}`}>
      {mode === "perimeter" ? (
        <Choice
          label="Shape"
          testId="sector-part"
          value={part}
          onChange={setPart}
          options={[
            { id: "sector", text: "Sector" },
            { id: "segment", text: "Segment" },
          ]}
        />
      ) : null}
      <PlaneCanvas
        fig={fig}
        height={240}
        label={`Sector of a circle of radius ${r} cm with angle ${angle} degrees.`}
        testId={`sector-${mode}-svg`}
      />
      <Slider
        label="Angle at the centre"
        value={angle}
        min={20}
        max={maxT}
        step={10}
        onChange={setT}
        testId={`sector-${mode}-t`}
      />
      <Slider label="Radius (cm)" value={r} min={7} max={28} step={7} onChange={setR} testId={`sector-${mode}-r`} />
      <Readout testId={`sector-${mode}-readout`} rows={rows} />
      <Note>{notes[mode]}</Note>
    </Stage>
  );
}

export const ArcLengthVisual = () => <SectorLab mode="arc" />;
export const SectorPerimeterVisual = () => <SectorLab mode="perimeter" />;
export const SectorAreaVisual = () => <SectorLab mode="area" />;
export const SegmentAreaVisual = () => <SectorLab mode="segment" />;
