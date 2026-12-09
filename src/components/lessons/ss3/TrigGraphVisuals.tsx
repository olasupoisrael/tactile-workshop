// src/components/lessons/ss3/TrigGraphVisuals.tsx
// Pictures for SSS 3 graphs of trigonometrical ratios: the tangent graph as
// sin ÷ cos, and solving an equation by drawing a flat line across a graph.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import type { P2, PlaneFigure } from "@/lib/geometry/plane";
import { tanGraphFigure, trigGraphFigure } from "@/lib/geometry/trig-figures";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

const rad = (d: number) => (d * Math.PI) / 180;
const f2 = (n: number) => {
  const s = (Math.round(n * 100) / 100).toFixed(2);
  return s === "-0.00" ? "0.00" : s.replace("-", "−");
};

export function TanGraphVisual() {
  const [x, setX] = useState(45);
  const fig = useMemo(() => tanGraphFigure({ mark: x % 180 === 90 ? undefined : x, markLabel: "" }), [x]);
  const s = Math.sin(rad(x));
  const c = Math.cos(rad(x));
  const undef = Math.abs(c) < 1e-9;
  return (
    <Stage testId="vis-tan-graph">
      <PlaneCanvas fig={fig} height={250} label={`Graph of y = tan x with x = ${x} degrees marked.`} testId="tan-svg" />
      <Slider label={`x = ${x}°`} value={x} min={0} max={360} step={5} onChange={setX} testId="tan-x" left="0°" right="360°" />
      <Readout
        testId="tan-readout"
        rows={[
          ["sin x", f2(s)],
          ["cos x", f2(c)],
          ["tan x = sin x ÷ cos x", undef ? "cos x = 0, so tan x is not defined" : f2(s / c)],
        ]}
      />
      <Note>
        As cos x shrinks towards 0 near 90° and 270°, sin ÷ cos shoots off to ±∞: the graph breaks there. It repeats
        every 180°.
      </Note>
    </Stage>
  );
}

export function GraphSolveVisual() {
  const [f, setF] = useState<"sin" | "cos">("sin");
  const [k, setK] = useState(0.5);
  const sols = useMemo(() => {
    const a = (Math.asin(Math.abs(k)) * 180) / Math.PI;
    const b = (Math.acos(Math.abs(k)) * 180) / Math.PI;
    if (f === "sin") return k >= 0 ? [a, 180 - a] : [180 + a, 360 - a];
    return k >= 0 ? [b, 360 - b] : [180 - b, 180 + b];
  }, [f, k]);
  const fig = useMemo((): PlaneFigure => {
    const g = trigGraphFigure(f, 1, 0, { label: `y = ${f} x`, sy: 1.1 });
    const pts: Record<string, P2> = { ...g.points, K0: [0, k * 1.1], K1: [6.2, k * 1.1] };
    sols.forEach((x, i) => {
      pts[`S${i}`] = [x / 60, k * 1.1];
      pts[`F${i}`] = [x / 60, 0];
    });
    return {
      ...g,
      frame: { min: [-0.4, -1.6], max: [6.7, 1.7] },
      points: pts,
      dots: ["S0", "S1"],
      segments: [
        ...(g.segments ?? []),
        { a: "K0", b: "K1", dashed: true, tone: "ankara" },
        { a: "S0", b: "F0", dashed: true, tone: "leaf" },
        { a: "S1", b: "F1", dashed: true, tone: "leaf" },
      ],
    };
  }, [f, k, sols]);
  const show = (n: number) => `${Math.round(n * 10) / 10}°`;
  return (
    <Stage testId="vis-graph-solve">
      <Choice
        label="Graph"
        testId="gs-f"
        value={f}
        onChange={setF}
        options={[
          { id: "sin", text: "y = sin x" },
          { id: "cos", text: "y = cos x" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={240}
        label={`The line y = ${k} cuts y = ${f} x at ${show(sols[0])} and ${show(sols[1])}.`}
        testId="gs-svg"
      />
      <Slider
        label="The line y = k"
        value={k}
        min={-0.95}
        max={0.95}
        step={0.05}
        onChange={(n) => setK(Math.round(n * 100) / 100)}
        testId="gs-k"
        left="−1"
        right="1"
      />
      <Readout
        testId="gs-readout"
        rows={[
          ["Solve", `${f} x = ${f2(k)}`],
          ["Read down from each crossing", `x = ${show(sols[0])} or ${show(sols[1])}`],
        ]}
      />
      <Note>Draw y = k across the graph. Each crossing is an answer: read straight down to the x-axis.</Note>
    </Stage>
  );
}
