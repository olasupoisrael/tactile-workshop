// src/components/lessons/jss/Jss3Visuals.tsx
// Pictures for JSS 3: enlarging a triangle from a centre, how area and volume
// grow with the scale factor, and the area of a ring between two circles.
"use client";

import { useMemo, useState } from "react";
import { v } from "@/config/palette";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { onCircle, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { SOLID_H, SOLID_W } from "@/components/geometry/SolidView";
import { Choice, Note, Readout, Slider, Stage, SvgText } from "../VisualKit";

const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(".0", "");
const f2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2).replace(/\.?0+$/, "");

// ---------- Enlargement from a centre ----------

export function EnlargeVisual() {
  const [k, setK] = useState(2);
  const fig = useMemo((): PlaneFigure => {
    const O: P2 = [0, 0];
    const A: P2 = [1, 1];
    const B: P2 = [2, 1];
    const C: P2 = [1, 1.8];
    const s = (p: P2): P2 => [p[0] * k, p[1] * k];
    return {
      kind: "plane",
      frame: { min: [-0.4, -0.4], max: [5.6, 5] },
      points: { O, A, B, C, "A′": s(A), "B′": s(B), "C′": s(C) },
      named: ["O", "A", "B", "C", "A′", "B′", "C′"],
      polygons: [
        { pts: ["A′", "B′", "C′"], tone: "leaf" },
        { pts: ["A", "B", "C"], tone: "danfo" },
      ],
      segments: [
        { a: "O", b: "A′", dashed: true, tone: "adire" },
        { a: "O", b: "B′", dashed: true, tone: "adire" },
        { a: "O", b: "C′", dashed: true, tone: "adire" },
        { a: "A", b: "B", label: "3" },
        { a: "A′", b: "B′", label: f1(3 * k) },
      ],
      angles: [
        { at: "A", a: "B", b: "C", right: true },
        { at: "A′", a: "B′", b: "C′", right: true },
        { at: "B", a: "C", b: "A", tone: "ankara" },
        { at: "B′", a: "C′", b: "A′", tone: "ankara" },
      ],
      nameDir: { O: 225 },
    };
  }, [k]);
  return (
    <Stage testId="vis-enlarge">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`Triangle ABC enlarged from O by scale factor ${k}.`}
        testId="enlarge-svg"
      />
      <Slider
        label={`Scale factor k = ${f2(k)}`}
        value={k}
        min={0.5}
        max={2.5}
        step={0.25}
        onChange={setK}
        testId="enlarge-k"
        left="½ (smaller)"
        right="2½ (bigger)"
      />
      <Readout
        testId="enlarge-readout"
        rows={[
          ["A′B′ ÷ AB", `${f1(3 * k)} ÷ 3 = ${f2(k)}`],
          ["OA′ ÷ OA", f2(k)],
          ["Angles", "unchanged"],
        ]}
      />
      <Note>
        Every length is multiplied by k, but every angle stays the same. That is what similar means: same shape,
        different size.
      </Note>
    </Stage>
  );
}

// ---------- How area and volume grow ----------

type Grow = "area" | "volume";

export function ScaleGrowVisual() {
  const [mode, setMode] = useState<Grow>("area");
  const [k, setK] = useState(2);
  const u = mode === "area" ? 44 : 30;
  const dx = mode === "area" ? 0 : u * 0.5;
  const dy = mode === "area" ? 0 : u * 0.35;
  const left = Math.round((SOLID_W - k * (u + dx)) / 2);
  const P = (x: number, y: number, z: number): [number, number] => [
    Math.round((left + x * u + z * dx) * 10) / 10,
    Math.round((212 - y * u - z * dy) * 10) / 10,
  ];
  const poly = (pts: [number, number][]) => pts.map((p) => p.join(",")).join(" ");
  const tone = (i: number) => v(i % 2 ? "leaf" : "danfo");
  return (
    <Stage testId="vis-scale-grow">
      <Choice
        label="What grows"
        testId="grow-mode"
        value={mode}
        onChange={setMode}
        options={[
          { id: "area", text: "Area" },
          { id: "volume", text: "Volume" },
        ]}
      />
      <svg
        viewBox={`0 0 ${SOLID_W} ${SOLID_H}`}
        className="w-full max-w-[420px] h-auto"
        role="img"
        aria-label={`A unit ${mode === "area" ? "square" : "cube"} grown by scale factor ${k} holds ${mode === "area" ? k * k : k * k * k} of the small ones.`}
      >
        {mode === "area"
          ? Array.from({ length: k * k }, (_, i) => {
              const x = i % k;
              const y = Math.floor(i / k);
              return (
                <polygon
                  key={i}
                  points={poly([P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)])}
                  fill={tone(x + y)}
                  fillOpacity={0.7}
                  stroke={v("ink")}
                  strokeWidth={1}
                />
              );
            })
          : Array.from({ length: k * k * k }, (_, i) => {
              const x = i % k;
              const z = k - 1 - (Math.floor(i / k) % k);
              const y = Math.floor(i / (k * k));
              const t = tone(x + y + z);
              return (
                <g key={i} stroke={v("ink")} strokeWidth={0.8}>
                  <polygon
                    points={poly([P(x, y, z), P(x + 1, y, z), P(x + 1, y + 1, z), P(x, y + 1, z)])}
                    fill={t}
                    fillOpacity={0.75}
                  />
                  <polygon
                    points={poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)])}
                    fill={t}
                    fillOpacity={0.45}
                  />
                  <polygon
                    points={poly([P(x + 1, y, z), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z)])}
                    fill={t}
                    fillOpacity={0.95}
                  />
                </g>
              );
            })}
        <SvgText x={P(k / 2, 0, 0)[0]} y={232}>{`side ${k}`}</SvgText>
      </svg>
      <Slider
        label={`Scale factor k = ${k}`}
        value={k}
        min={1}
        max={4}
        step={1}
        onChange={setK}
        testId="grow-k"
        left="1"
        right="4"
      />
      <Readout
        testId="grow-readout"
        rows={[
          ["Lengths", `× ${k}`],
          [mode === "area" ? "Area" : "Volume", mode === "area" ? `× ${k}² = × ${k * k}` : `× ${k}³ = × ${k * k * k}`],
        ]}
      />
      <Note>
        Double every length and a square holds 4 small squares, a cube holds 8 small cubes. Areas grow by k², volumes by
        k³.
      </Note>
    </Stage>
  );
}

// ---------- Area of a ring ----------

export function RingAreaVisual() {
  const [R, setR] = useState(7);
  const [r, setr] = useState(4);
  const inner = Math.min(r, R - 1);
  const fig = useMemo((): PlaneFigure => {
    const outer: P2[] = [];
    const hole: P2[] = [];
    for (let d = 0; d <= 360; d += 6) outer.push(onCircle(d, R));
    for (let d = 360; d >= 0; d -= 6) hole.push(onCircle(d, inner));
    return {
      kind: "plane",
      frame: { min: [-8.5, -8.5], max: [8.5, 8.5] },
      points: { O: [0, 0], A: [R, 0], B: onCircle(120, inner) },
      named: ["O"],
      curves: [
        { pts: [...outer, ...hole], fill: "danfo", width: 0 },
        { pts: outer, tone: "adire", width: 1.5 },
        { pts: hole, tone: "adire", width: 1.5 },
      ],
      segments: [
        { a: "O", b: "A", label: `R = ${R}`, tone: "ankara" },
        { a: "O", b: "B", label: `r = ${inner}`, tone: "leaf", side: -1 },
      ],
      nameDir: { O: 270 },
    };
  }, [R, inner]);
  const area = (22 / 7) * (R * R - inner * inner);
  return (
    <Stage testId="vis-ring-area">
      <PlaneCanvas
        fig={fig}
        height={240}
        label={`A ring between circles of radius ${R} and ${inner}.`}
        testId="ring-svg"
      />
      <Slider
        label={`Outer radius R = ${R}`}
        value={R}
        min={3}
        max={8}
        step={1}
        onChange={setR}
        testId="ring-R"
        left="3"
        right="8"
      />
      <Slider
        label={`Inner radius r = ${inner}`}
        value={r}
        min={1}
        max={7}
        step={1}
        onChange={setr}
        testId="ring-r"
        left="1"
        right="7"
      />
      <Readout
        testId="ring-readout"
        rows={[
          ["Big circle − small circle", `πR² − πr²`],
          ["Ring area", `22/7 × (${R}² − ${inner}²) = ${f1(area)}`],
        ]}
      />
      <Note>
        A ring (like a washer or a running track) is a big circle with a small circle cut out: A = π(R² − r²).
      </Note>
    </Stage>
  );
}
