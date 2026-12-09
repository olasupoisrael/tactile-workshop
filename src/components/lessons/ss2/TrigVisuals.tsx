// src/components/lessons/ss2/TrigVisuals.tsx
// Pictures for SSS 2 trigonometry: a point going round the unit circle (sin,
// cos and tan from 0° to 360°), a triangle in its circumcircle (sine rule), a
// triangle whose angle opens up (cosine rule) and the height behind ½ab sin C.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { onCircle, triangleFromAngles, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { Note, Readout, Slider, Stage } from "../VisualKit";

const rad = (d: number) => (d * Math.PI) / 180;
const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
const f4 = (n: number) => {
  const s = (Math.round(n * 10000) / 10000).toFixed(4);
  return s === "-0.0000" ? "0.0000" : s.replace("-", "−");
};

// ---------- 0° to 360°: All, Sin, Tan, Cos ----------

const QUAD_TINT: Record<number, P2[]> = {
  1: [[0, 0], [1.25, 0], [1.25, 1.25], [0, 1.25]],
  2: [[0, 0], [0, 1.25], [-1.25, 1.25], [-1.25, 0]],
  3: [[0, 0], [-1.25, 0], [-1.25, -1.25], [0, -1.25]],
  4: [[0, 0], [0, -1.25], [1.25, -1.25], [1.25, 0]],
};

export function UnitCircleVisual() {
  const [theta, setTheta] = useState(150);
  const t = ((theta % 360) + 360) % 360;
  const onAxis = t % 90 === 0;
  const q = onAxis ? 0 : Math.floor(t / 90) + 1;
  const ref = q === 1 ? t : q === 2 ? 180 - t : q === 3 ? t - 180 : q === 4 ? 360 - t : 0;
  const fig = useMemo<PlaneFigure>(() => {
    const P = onCircle(theta);
    const tint = q ? QUAD_TINT[q] : [];
    const xSide = q === 2 || q === 3 ? "Xm" : "X";
    return {
      kind: "plane",
      frame: { min: [-1.3, -1.3], max: [1.3, 1.3] },
      points: {
        O: [0, 0],
        X: [1.28, 0],
        Xm: [-1.28, 0],
        Y: [0, 1.28],
        Ym: [0, -1.28],
        P,
        N: [P[0], 0],
        q1: tint[0] ?? [0, 0],
        q2: tint[1] ?? [0, 0],
        q3: tint[2] ?? [0, 0],
        q4: tint[3] ?? [0, 0],
      },
      named: ["P"],
      dots: ["O", "P"],
      polygons: q ? [{ pts: ["q1", "q2", "q3", "q4"], tone: "danfo" }] : [],
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "Xm", b: "X", arrow: true },
        { a: "Ym", b: "Y", arrow: true },
        { a: "O", b: "P", tone: "adire" },
        ...(Math.abs(P[1]) > 0.02 ? [{ a: "P", b: "N", tone: "leaf" as const, dashed: true }] : []),
        ...(Math.abs(P[0]) > 0.02 ? [{ a: "O", b: "N", tone: "ankara" as const }] : []),
      ],
      angles: [
        ...(t > 0 ? [{ at: "O", a: "X", b: "P", label: "θ", tone: "adire" as const, radius: 30, reflex: t > 180 }] : []),
        ...(q > 1 ? [{ at: "O", a: xSide, b: "P", label: `${ref}°`, tone: "ankara" as const, radius: 15 }] : []),
      ],
      notes: [
        { at: [0.9, 1.12], text: "A" },
        { at: [-0.9, 1.12], text: "S" },
        { at: [-0.9, -1.12], text: "T" },
        { at: [0.9, -1.12], text: "C" },
      ],
    };
  }, [q, ref, t, theta]);
  const s = Math.sin(rad(t));
  const c = Math.cos(rad(t));
  const positive = ["All three", "sin only", "tan only", "cos only"][q - 1];
  return (
    <Stage testId="vis-unit-circle">
      <PlaneCanvas
        fig={fig}
        height={280}
        label={`A point P on a circle of radius 1 at ${t} degrees. Its across distance is cos ${t} and its up distance is sin ${t}.`}
        testId="unit-svg"
        handles={[
          {
            id: "P",
            at: fig.points.P,
            onDrag: (p) => setTheta(Math.round(((((Math.atan2(p[1], p[0]) * 180) / Math.PI) % 360) + 360) % 360)),
          },
        ]}
      />
      <Slider label="Angle θ" value={t} min={0} max={360} step={1} onChange={setTheta} testId="unit-theta" left="0°" right="360°" />
      <Readout
        testId="unit-readout"
        rows={[
          ["θ", `${t}°${q ? ` (quadrant ${q}, acute angle ${ref}°)` : " (on an axis)"}`],
          ["sin θ (up, green)", f4(s)],
          ["cos θ (across, orange)", f4(c)],
          ["tan θ = sin ÷ cos", Math.abs(c) < 1e-9 ? "undefined (cos θ = 0)" : f4(s / c)],
          ...(q ? ([["Positive here", positive]] as const) : []),
        ]}
      />
      <Note>Drag P round. sin θ is how far up P is, cos θ how far across. Below the x-axis sin is negative; left of the y-axis cos is negative. Going round: All, Sin, Tan, Cos.</Note>
    </Stage>
  );
}

// ---------- Sine rule: every side over the sine of its angle is the same ----------

function circumcentre(A: P2, B: P2, C: P2): P2 {
  const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  const a2 = A[0] ** 2 + A[1] ** 2;
  const b2 = B[0] ** 2 + B[1] ** 2;
  const c2 = C[0] ** 2 + C[1] ** 2;
  return [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d];
}

export function SineRuleVisual() {
  const [angA, setAngA] = useState(64);
  const [angB, setAngB] = useState(48);
  const c = 10;
  const angC = 180 - angA - angB;
  const a = (c * Math.sin(rad(angA))) / Math.sin(rad(angC));
  const b = (c * Math.sin(rad(angB))) / Math.sin(rad(angC));
  const fig = useMemo<PlaneFigure>(() => {
    const t = triangleFromAngles(c, angA, angB);
    const K = circumcentre(t.A, t.B, t.C);
    const R = Math.hypot(t.A[0] - K[0], t.A[1] - K[1]);
    return {
      kind: "plane",
      points: { A: t.A, B: t.B, C: t.C, K },
      named: ["A", "B", "C"],
      dots: ["A", "B", "C"],
      circles: [{ c: "K", r: R, dashed: true }],
      polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
      segments: [
        { a: "A", b: "B", label: `c = ${c}` },
        { a: "B", b: "C", label: `a = ${f1(a)}`, tone: "ankara" },
        { a: "C", b: "A", label: `b = ${f1(b)}`, tone: "adire" },
      ],
      angles: [
        { at: "A", a: "B", b: "C", label: `${angA}°`, tone: "ankara" },
        { at: "B", a: "C", b: "A", label: `${angB}°`, tone: "adire" },
        { at: "C", a: "A", b: "B", label: `${angC}°` },
      ],
    };
  }, [a, angA, angB, angC, b]);
  const twoR = c / Math.sin(rad(angC));
  return (
    <Stage testId="vis-sine-rule">
      <PlaneCanvas fig={fig} height={260} label={`Triangle ABC with angles ${angA}, ${angB} and ${angC} degrees, drawn inside its circumcircle.`} testId="sine-svg" />
      <Slider label="Angle A" value={angA} min={25} max={110} step={1} onChange={(n) => setAngA(Math.min(n, 155 - angB))} testId="sine-a" />
      <Slider label="Angle B" value={angB} min={25} max={110} step={1} onChange={(n) => setAngB(Math.min(n, 155 - angA))} testId="sine-b" />
      <Readout
        testId="sine-readout"
        rows={[
          ["a ÷ sin A", `${f1(a)} ÷ sin ${angA}° = ${f1(twoR)}`],
          ["b ÷ sin B", `${f1(b)} ÷ sin ${angB}° = ${f1(twoR)}`],
          ["c ÷ sin C", `${c} ÷ sin ${angC}° = ${f1(twoR)}`],
        ]}
      />
      <Note>Change the angles: the three answers stay equal to each other. Each is the width (diameter) of the dashed circle through A, B and C.</Note>
    </Stage>
  );
}

// ---------- Cosine rule: Pythagoras with a correction ----------

export function CosineRuleVisual() {
  const [angA, setAngA] = useState(60);
  const b = 6;
  const c = 8;
  const cosA = Math.cos(rad(angA));
  const a2 = b * b + c * c - 2 * b * c * cosA;
  const fig = useMemo<PlaneFigure>(() => {
    const C: P2 = [b * cosA, b * Math.sin(rad(angA))];
    const H: P2 = [C[0], 0];
    const right = Math.abs(angA - 90) > 0.5;
    return {
      kind: "plane",
      frame: { min: [-5.4, -0.9], max: [8.6, 6.4] },
      points: { A: [0, 0], B: [c, 0], C, H },
      named: right ? ["A", "B", "C", "H"] : ["A", "B", "C"],
      dots: ["A", "B", "C"],
      polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
      segments: [
        { a: "A", b: "B", label: `c = ${c}`, labelAt: angA < 90 ? 0.86 : 0.5 },
        { a: "A", b: "C", label: `b = ${b}`, tone: "adire" },
        { a: "B", b: "C", label: `a = ${f1(Math.sqrt(a2))}`, tone: "ankara" },
        ...(right ? [{ a: "C", b: "H", dashed: true }] : []),
        ...(angA > 90.5 ? [{ a: "A", b: "H", dashed: true }] : []),
      ],
      angles: [
        { at: "A", a: "B", b: "C", label: `${angA}°`, tone: "adire" },
        ...(right ? [{ at: "H", a: "C", b: "B", right: true }] : []),
      ],
      nameDir: { H: 270, A: angA > 90 ? 300 : 225 },
    };
  }, [a2, angA, cosA]);
  const status =
    Math.abs(angA - 90) < 0.5
      ? "A = 90°: cos A = 0, so a² = b² + c² (Pythagoras)."
      : angA < 90
        ? "A is acute: cos A is positive, so a² is LESS than b² + c²."
        : "A is obtuse: cos A is negative, so a² is MORE than b² + c².";
  return (
    <Stage testId="vis-cosine-rule">
      <PlaneCanvas fig={fig} height={240} label={`Triangle with b = 6, c = 8 and angle A = ${angA} degrees.`} testId="cosine-svg" />
      <Slider label="Open angle A" value={angA} min={20} max={160} step={1} onChange={setAngA} testId="cosine-a" left="narrow" right="wide" />
      <Readout
        testId="cosine-readout"
        rows={[
          ["b² + c²", `${b * b} + ${c * c} = ${b * b + c * c}`],
          ["2bc cos A", `${2 * b * c} × ${f4(cosA)} = ${f1(2 * b * c * cosA).replace("-", "−")}`],
          ["a² = b² + c² − 2bc cos A", `${f1(a2)}, so a = ${f1(Math.sqrt(a2))}`],
        ]}
      />
      <Note>{status}</Note>
    </Stage>
  );
}

// ---------- Area = ½ab sin C ----------

export function AreaSineVisual() {
  const [angC, setAngC] = useState(50);
  const a = 8;
  const b = 6;
  const h = b * Math.sin(rad(angC));
  const fig = useMemo<PlaneFigure>(() => {
    const A: P2 = [b * Math.cos(rad(angC)), h];
    const F: P2 = [A[0], 0];
    const right = Math.abs(angC - 90) > 0.5;
    return {
      kind: "plane",
      frame: { min: [-5.4, -0.9], max: [8.6, 6.4] },
      points: { C: [0, 0], B: [a, 0], A, F },
      named: right ? ["A", "B", "C", "F"] : ["A", "B", "C"],
      dots: ["A", "B", "C"],
      polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
      segments: [
        { a: "C", b: "B", label: `a = ${a}`, labelAt: angC < 90 ? 0.86 : 0.5 },
        { a: "C", b: "A", label: `b = ${b}`, tone: "adire" },
        { a: "A", b: "B" },
        { a: "A", b: "F", label: "h", dashed: true, tone: "leaf" },
        ...(angC > 90.5 ? [{ a: "C", b: "F", dashed: true }] : []),
      ],
      angles: [
        { at: "C", a: "B", b: "A", label: `${angC}°`, tone: "adire" },
        ...(right ? [{ at: "F", a: "A", b: "B", right: true }] : []),
      ],
      nameDir: { F: 270, C: angC > 90 ? 300 : 225 },
    };
  }, [angC, h]);
  return (
    <Stage testId="vis-area-sine">
      <PlaneCanvas fig={fig} height={240} label={`Triangle with sides 8 and 6 and the angle ${angC} degrees between them. The dashed height is 6 sin ${angC}.`} testId="area-svg" />
      <Slider label="Angle C between the two sides" value={angC} min={15} max={165} step={1} onChange={setAngC} testId="area-c" />
      <Readout
        testId="area-readout"
        rows={[
          ["Height h = b sin C", `${b} × sin ${angC}° = ${f1(h)}`],
          ["Area = ½ × base × height", `½ × ${a} × ${f1(h)} = ${f1(0.5 * a * h)}`],
          ["Same as ½ab sin C", `½ × ${a} × ${b} × sin ${angC}°`],
        ]}
      />
      <Note>You don&apos;t need the height: b sin C gives it. Notice 30° and 150° give the same area, because sin 150° = sin 30°.</Note>
    </Stage>
  );
}
