// src/components/lessons/ss2/CircleVisuals.tsx
// Pictures for SSS 2 chords and circle theorems. Every point that moves can be
// dragged round the circle or moved with a slider, and the angles update live,
// so the learner sees each theorem hold for every position.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { onCircle, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

const H = 280;
const CIRCLE_FRAME = { min: [-1.2, -1.2] as P2, max: [1.2, 1.2] as P2 };

const deg = (p: P2) => (((Math.atan2(p[1], p[0]) * 180) / Math.PI) + 360) % 360;
const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
/** Angle (degrees) of a dragged point, kept inside [lo, hi] going anticlockwise. */
function clampArc(a: number, lo: number, hi: number): number {
  const span = (((hi - lo) % 360) + 360) % 360;
  const off = (((a - lo) % 360) + 360) % 360;
  if (off <= span) return lo + off;
  // Outside the arc: snap to the nearer end.
  return off - span < 360 - off ? lo + span : lo;
}

// ---------- Chord: the perpendicular from the centre bisects it ----------

export function ChordBisectorVisual() {
  const [d, setD] = useState(0.6);
  const [phi, setPhi] = useState(-90);
  const r = 5;
  const fig = useMemo<PlaneFigure>(() => {
    const u: P2 = [Math.cos((phi * Math.PI) / 180), Math.sin((phi * Math.PI) / 180)];
    const h = Math.sqrt(1 - d * d);
    const M: P2 = [u[0] * d, u[1] * d];
    const A: P2 = [M[0] - u[1] * h, M[1] + u[0] * h];
    const B: P2 = [M[0] + u[1] * h, M[1] - u[0] * h];
    return {
      kind: "plane",
      frame: CIRCLE_FRAME,
      points: { O: [0, 0], A, B, M },
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "A", b: "M", tone: "ankara", ticks: 1 },
        { a: "M", b: "B", tone: "ankara", ticks: 1 },
        { a: "O", b: "M", label: "d", dashed: d < 0.08 },
        { a: "O", b: "A", label: "r", tone: "adire" },
      ],
      angles: d > 0.08 ? [{ at: "M", a: "O", b: "B", right: true }] : [],
    };
  }, [d, phi]);
  const half = r * Math.sqrt(1 - d * d);
  return (
    <Stage testId="vis-chord-bisector">
      <PlaneCanvas
        fig={fig}
        height={H}
        label="A circle with centre O and chord AB. The line OM from the centre meets the chord at right angles at M, its midpoint."
        testId="chord-svg"
        handles={[
          {
            id: "M",
            at: fig.points.M,
            onDrag: (p) => {
              setD(Math.min(0.92, Math.hypot(p[0], p[1])));
              setPhi(deg(p));
            },
          },
        ]}
      />
      <Slider label="Distance from the centre, d" value={d} min={0} max={0.92} step={0.01} onChange={setD} testId="chord-d" left="through O" right="near the edge" />
      <Readout
        testId="chord-readout"
        rows={[
          ["Radius r", `${r} cm`],
          ["d = OM", `${f1(r * d)} cm`],
          ["AM = MB", `√(${r}² − ${f1(r * d)}²) = ${f1(half)} cm`],
          ["Chord AB", `2 × ${f1(half)} = ${f1(2 * half)} cm`],
        ]}
      />
      <Note>Drag M or use the slider. OM always meets the chord at 90° and cuts it into two equal halves. The nearer the chord is to O, the longer it is.</Note>
    </Stage>
  );
}

// ---------- Two chords crossing: AX × XB = CX × XD ----------

function chordThrough(X: P2, dirDeg: number): [P2, P2, number, number] {
  const u: P2 = [Math.cos((dirDeg * Math.PI) / 180), Math.sin((dirDeg * Math.PI) / 180)];
  const xu = X[0] * u[0] + X[1] * u[1];
  const disc = Math.sqrt(Math.max(0, xu * xu - (X[0] * X[0] + X[1] * X[1]) + 1));
  const t1 = -xu + disc;
  const t2 = -xu - disc;
  return [[X[0] + t1 * u[0], X[1] + t1 * u[1]], [X[0] + t2 * u[0], X[1] + t2 * u[1]], t1, -t2];
}

export function CrossingChordsVisual() {
  const [X, setX] = useState<P2>([0.25, 0.2]);
  const [turn, setTurn] = useState(115);
  const r = 6;
  const { fig, ax, xb, cx, xd } = useMemo(() => {
    const [A, B, ax, xb] = chordThrough(X, 200);
    const [C, D, cx, xd] = chordThrough(X, turn);
    const fig: PlaneFigure = {
      kind: "plane",
      frame: CIRCLE_FRAME,
      points: { O: [0, 0], A, B, C, D, X },
      named: ["A", "B", "C", "D", "X"],
      dots: ["A", "B", "C", "D", "X", "O"],
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "A", b: "B", tone: "adire" },
        { a: "C", b: "D", tone: "ankara" },
      ],
    };
    return { fig, ax: ax * r, xb: xb * r, cx: cx * r, xd: xd * r };
  }, [X, turn]);
  return (
    <Stage testId="vis-crossing-chords">
      <PlaneCanvas
        fig={fig}
        height={H}
        label="Two chords AB and CD of a circle crossing at X."
        testId="chords-svg"
        handles={[
          {
            id: "X",
            at: X,
            onDrag: (p) => {
              const len = Math.hypot(p[0], p[1]);
              setX(len > 0.8 ? [(p[0] * 0.8) / len, (p[1] * 0.8) / len] : p);
            },
          },
        ]}
      />
      <Slider label="Move X across the circle" value={X[0]} min={-0.7} max={0.7} step={0.01} onChange={(x) => setX([x, Math.sign(X[1]) * Math.min(Math.abs(X[1]), Math.sqrt(0.64 - x * x))])} testId="chords-x" />
      <Slider label="Turn chord CD" value={turn} min={40} max={170} step={1} onChange={setTurn} testId="chords-turn" />
      <Readout
        testId="chords-readout"
        rows={[
          ["AX × XB", `${f1(ax)} × ${f1(xb)} ≈ ${f1(ax * xb)}`],
          ["CX × XD", `${f1(cx)} × ${f1(xd)} ≈ ${f1(cx * xd)}`],
        ]}
      />
      <Note>Drag X anywhere inside, or turn CD. The two products stay equal. Multiply the two parts of the SAME chord.</Note>
    </Stage>
  );
}

// ---------- Angle at the centre = 2 × angle at the circumference ----------

export function CentreAngleVisual() {
  const [arc, setArc] = useState(100);
  const [c, setC] = useState(110);
  const lo = -90 + arc / 2 + 12;
  const hi = 270 - arc / 2 - 12;
  const cc = clampArc(c, lo, hi);
  const fig = useMemo<PlaneFigure>(() => {
    const diameter = arc >= 180;
    return {
      kind: "plane",
      frame: CIRCLE_FRAME,
      points: { O: [0, 0], A: onCircle(-90 - arc / 2), B: onCircle(-90 + arc / 2), C: onCircle(cc) },
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "O", b: "A", tone: "adire" },
        { a: "O", b: "B", tone: "adire" },
        { a: "C", b: "A", tone: "ankara" },
        { a: "C", b: "B", tone: "ankara" },
      ],
      angles: [
        { at: "O", a: "A", b: "B", label: `${arc}°`, tone: "adire" },
        diameter ? { at: "C", a: "A", b: "B", right: true, tone: "ankara" } : { at: "C", a: "A", b: "B", label: `${arc / 2}°`, tone: "ankara" },
      ],
      nameDir: { O: 90 },
    };
  }, [arc, cc]);
  return (
    <Stage testId="vis-centre-angle">
      <PlaneCanvas
        fig={fig}
        height={H}
        label={`Arc AB makes ${arc} degrees at the centre O and ${arc / 2} degrees at C on the circle.`}
        testId="centre-svg"
        handles={[{ id: "C", at: fig.points.C, onDrag: (p) => setC(deg(p)) }]}
      />
      <Slider label="Size of arc AB" value={arc} min={40} max={180} step={2} onChange={setArc} testId="centre-arc" left="small" right="half the circle" />
      <Slider label="Move C round the circle" value={cc} min={lo} max={hi} step={1} onChange={setC} testId="centre-c" />
      <Readout
        testId="centre-readout"
        rows={[
          ["At the centre, ∠AOB", `${arc}°`],
          ["On the circle, ∠ACB", `${arc / 2}°`],
          ...(arc >= 180 ? ([["AB is a diameter", "∠ACB = 90°"]] as const) : []),
        ]}
      />
      <Note>Drag C anywhere on the big arc: ∠ACB stays half of ∠AOB. Push the arc to half the circle and AB becomes a diameter: the angle at C is 90°.</Note>
    </Stage>
  );
}

// ---------- Angle in a semicircle is 90° ----------

export function SemicircleVisual() {
  // C anywhere on the upper arc; whole degrees so every angle shown is exact.
  const [c, setC] = useState(64);
  const cc = Math.round(clampArc(c, 12, 168));
  const atA = cc / 2;
  const atB = 90 - atA;
  const fig = useMemo<PlaneFigure>(
    () => ({
      kind: "plane",
      frame: CIRCLE_FRAME,
      points: { O: [0, 0], A: [-1, 0], B: [1, 0], C: onCircle(cc) },
      dots: ["A", "B", "C", "O"],
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "A", b: "B", tone: "adire" },
        { a: "C", b: "A", tone: "ankara" },
        { a: "C", b: "B", tone: "ankara" },
        { a: "O", b: "C", dashed: true },
      ],
      angles: [
        { at: "C", a: "A", b: "B", right: true, tone: "ankara" },
        { at: "A", a: "B", b: "C", label: `${atA}°`, tone: "leaf" },
        { at: "B", a: "C", b: "A", label: `${atB}°`, tone: "leaf" },
      ],
      nameDir: { O: 270 },
    }),
    [cc, atA, atB],
  );
  return (
    <Stage testId="vis-semicircle">
      <PlaneCanvas
        fig={fig}
        height={H}
        label={`AB is a diameter. C is on the circle. Angle ACB is 90 degrees; the angles at A and B are ${atA} and ${atB} degrees.`}
        testId="semicircle-svg"
        handles={[{ id: "C", at: fig.points.C, onDrag: (p) => setC(deg(p)) }]}
      />
      <Slider label="Move C round the circle" value={cc} min={12} max={168} step={1} onChange={setC} testId="semicircle-c" />
      <Readout
        testId="semicircle-readout"
        rows={[
          ["∠ACB", "90°"],
          ["∠CAB + ∠CBA", `${atA}° + ${atB}° = 90°`],
        ]}
      />
      <Note>Drag C anywhere on the circle. The angles at A and B change, but the angle at C stays a right angle, because AB is a diameter.</Note>
    </Stage>
  );
}

// ---------- Angles in the same segment are equal ----------

export function SameSegmentVisual() {
  const [arc, setArc] = useState(110);
  const [c, setC] = useState(60);
  const [d, setD] = useState(150);
  const lo = -90 + arc / 2 + 10;
  const hi = 270 - arc / 2 - 10;
  const cc = clampArc(c, lo, hi);
  const dd = clampArc(d, lo, hi);
  const fig = useMemo<PlaneFigure>(
    () => ({
      kind: "plane",
      frame: CIRCLE_FRAME,
      points: { O: [0, 0], A: onCircle(-90 - arc / 2), B: onCircle(-90 + arc / 2), C: onCircle(cc), D: onCircle(dd) },
      named: ["A", "B", "C", "D"],
      dots: ["A", "B", "C", "D", "O"],
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "A", b: "B" },
        { a: "C", b: "A", tone: "ankara" },
        { a: "C", b: "B", tone: "ankara" },
        { a: "D", b: "A", tone: "leaf" },
        { a: "D", b: "B", tone: "leaf" },
      ],
      angles: [
        { at: "C", a: "A", b: "B", label: `${arc / 2}°`, tone: "ankara" },
        { at: "D", a: "A", b: "B", label: `${arc / 2}°`, tone: "leaf" },
      ],
    }),
    [arc, cc, dd],
  );
  return (
    <Stage testId="vis-same-segment">
      <PlaneCanvas
        fig={fig}
        height={H}
        label={`C and D are on the same side of chord AB. Both angles ACB and ADB are ${arc / 2} degrees.`}
        testId="segment-svg"
        handles={[
          { id: "C", at: fig.points.C, onDrag: (p) => setC(deg(p)) },
          { id: "D", at: fig.points.D, onDrag: (p) => setD(deg(p)) },
        ]}
      />
      <Slider label="Move C" value={cc} min={lo} max={hi} step={1} onChange={setC} testId="segment-c" />
      <Slider label="Move D" value={dd} min={lo} max={hi} step={1} onChange={setD} testId="segment-d" />
      <Slider label="Length of chord AB" value={arc} min={50} max={170} step={2} onChange={setArc} testId="segment-arc" />
      <Readout
        testId="segment-readout"
        rows={[
          ["∠ACB", `${arc / 2}°`],
          ["∠ADB", `${arc / 2}°`],
          ["Both are half of ∠AOB", `${arc}° ÷ 2`],
        ]}
      />
      <Note>Move C and D anywhere on the same side of AB. The two angles never change, because both are half of the same angle at the centre.</Note>
    </Stage>
  );
}

// ---------- Cyclic quadrilateral: opposite angles add to 180° ----------

export function CyclicQuadVisual() {
  // Even whole degrees, so every angle in the picture is a whole number.
  const [pos, setPos] = useState<[number, number, number, number]>([206, 316, 30, 110]);
  const [exterior, setExterior] = useState<"no" | "yes">("no");
  const [a, b, c, d] = pos;
  const even = (n: number) => Math.round(n / 2) * 2;
  const move = (i: number, to: number) => {
    const prev = pos[(i + 3) % 4];
    const next = pos[(i + 1) % 4];
    const v = even(clampArc(to, prev + 16, next - 16));
    const copy = [...pos] as [number, number, number, number];
    copy[i] = ((v % 360) + 360) % 360;
    setPos(copy);
  };
  const arc = (from: number, to: number) => (((to - from) % 360) + 360) % 360;
  // Angle at a vertex = half the arc opposite it.
  const angA = arc(b, d) / 2;
  const angB = arc(c, a) / 2;
  const angC = arc(d, b) / 2;
  const angD = arc(a, c) / 2;
  const fig = useMemo<PlaneFigure>(() => {
    const D = onCircle(d);
    const C = onCircle(c);
    const E: P2 = [C[0] + (C[0] - D[0]) * 0.45, C[1] + (C[1] - D[1]) * 0.45];
    return {
      kind: "plane",
      frame: { min: [-1.2, -1.2], max: [1.35, 1.2] },
      points: { O: [0, 0], A: onCircle(a), B: onCircle(b), C, D, E },
      named: exterior === "yes" ? ["A", "B", "C", "D", "E"] : ["A", "B", "C", "D"],
      dots: exterior === "yes" ? ["A", "B", "C", "D", "E"] : ["A", "B", "C", "D"],
      circles: [{ c: "O", r: 1 }],
      polygons: [{ pts: ["A", "B", "C", "D"], tone: "danfo" }],
      segments: [
        { a: "A", b: "B" },
        { a: "B", b: "C" },
        { a: "C", b: "D" },
        { a: "D", b: "A" },
        ...(exterior === "yes" ? [{ a: "C", b: "E", dashed: true, tone: "leaf" as const }] : []),
      ],
      angles: [
        { at: "A", a: "D", b: "B", label: `${angA}°`, tone: "ankara" },
        { at: "C", a: "B", b: "D", label: `${angC}°`, tone: "ankara" },
        { at: "B", a: "A", b: "C", label: `${angB}°`, tone: "adire" },
        { at: "D", a: "C", b: "A", label: `${angD}°`, tone: "adire" },
        ...(exterior === "yes" ? [{ at: "C", a: "B", b: "E", label: `${180 - angC}°`, tone: "leaf" as const, radius: 24 }] : []),
      ],
    };
  }, [a, b, c, d, angA, angB, angC, angD, exterior]);
  return (
    <Stage testId="vis-cyclic-quad">
      <PlaneCanvas
        fig={fig}
        height={H}
        label={`Cyclic quadrilateral ABCD. Angle A is ${angA} and angle C is ${angC} degrees; angle B is ${angB} and angle D is ${angD} degrees.`}
        testId="cyclic-svg"
        handles={(["A", "B", "C", "D"] as const).map((n, i) => ({ id: n, at: fig.points[n], onDrag: (p: P2) => move(i, deg(p)) }))}
      />
      <Slider label="Move A" value={a} min={0} max={358} step={2} onChange={(n) => move(0, n)} testId="cyclic-a" />
      <Slider label="Move C" value={c} min={0} max={358} step={2} onChange={(n) => move(2, n)} testId="cyclic-c" />
      <Choice
        label="Exterior angle"
        testId="cyclic-ext"
        value={exterior}
        onChange={setExterior}
        options={[
          { id: "no", text: "Inside angles" },
          { id: "yes", text: "Show exterior angle" },
        ]}
      />
      <Readout
        testId="cyclic-readout"
        rows={[
          ["∠A + ∠C", `${angA}° + ${angC}° = ${angA + angC}°`],
          ["∠B + ∠D", `${angB}° + ${angD}° = ${angB + angD}°`],
          ...(exterior === "yes" ? ([["Exterior ∠BCE", `${180 - angC}° = ∠A`]] as const) : []),
        ]}
      />
      <Note>Drag any corner round the circle. Opposite angles always make 180°. Produce DC to E: the outside angle at C equals the inside angle at A.</Note>
    </Stage>
  );
}

// ---------- Tangents from a point: equal, and at 90° to the radius ----------

export function TangentLengthsVisual() {
  const [p, setP] = useState(2.1);
  const r = 5;
  const fig = useMemo<PlaneFigure>(() => {
    const t = (Math.acos(1 / p) * 180) / Math.PI;
    return {
      kind: "plane",
      frame: { min: [-1.2, -1.25], max: [2.75, 1.25] },
      points: { O: [0, 0], P: [p, 0], A: onCircle(t), B: onCircle(-t) },
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "P", b: "A", tone: "ankara", ticks: 1 },
        { a: "P", b: "B", tone: "ankara", ticks: 1 },
        { a: "O", b: "A", label: "r", tone: "adire" },
        { a: "O", b: "B", tone: "adire" },
        { a: "O", b: "P", dashed: true },
      ],
      angles: [
        { at: "A", a: "O", b: "P", right: true },
        { at: "B", a: "P", b: "O", right: true },
      ],
      nameDir: { O: 180, P: 0 },
    };
  }, [p]);
  const tan = r * Math.sqrt(p * p - 1);
  return (
    <Stage testId="vis-tangent-lengths">
      <PlaneCanvas
        fig={fig}
        height={H}
        label="Two tangents PA and PB from an outside point P. Each meets its radius at 90 degrees, and PA equals PB."
        testId="tangent-svg"
        handles={[{ id: "P", at: [p, 0], onDrag: (q) => setP(Math.max(1.25, Math.min(2.6, q[0]))) }]}
      />
      <Slider label="Move P away from the circle" value={p} min={1.25} max={2.6} step={0.01} onChange={setP} testId="tangent-p" />
      <Readout
        testId="tangent-readout"
        rows={[
          ["OP", `${f1(r * p)} cm (radius ${r} cm)`],
          ["PA = PB", `√(${f1(r * p)}² − ${r}²) = ${f1(tan)} cm`],
        ]}
      />
      <Note>The radius meets each tangent at 90°, so OAP and OBP are right-angled triangles with the same hypotenuse OP. That makes PA = PB.</Note>
    </Stage>
  );
}

// ---------- Alternate segment theorem ----------

export function AlternateSegmentVisual() {
  const [theta, setTheta] = useState(50);
  const [c, setC] = useState(140);
  const lo = -90 + 2 * theta + 12;
  const hi = 258;
  const cc = clampArc(c, lo, hi);
  const fig = useMemo<PlaneFigure>(
    () => ({
      kind: "plane",
      frame: { min: [-1.35, -1.25], max: [1.35, 1.2] },
      points: { O: [0, 0], A: [0, -1], T: [-1.3, -1], S: [1.3, -1], B: onCircle(-90 + 2 * theta), C: onCircle(cc) },
      named: ["A", "B", "C", "T", "S"],
      dots: ["A", "B", "C", "O"],
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "T", b: "S", tone: "adire" },
        { a: "A", b: "B" },
        { a: "C", b: "A", tone: "ankara" },
        { a: "C", b: "B", tone: "ankara" },
      ],
      angles: [
        { at: "A", a: "S", b: "B", label: `${theta}°`, tone: "ankara" },
        { at: "C", a: "A", b: "B", label: `${theta}°`, tone: "ankara" },
      ],
      nameDir: { A: 270, T: 270, S: 270 },
    }),
    [cc, theta],
  );
  return (
    <Stage testId="vis-alternate-segment">
      <PlaneCanvas
        fig={fig}
        height={H}
        label={`TS touches the circle at A. The angle between the tangent and chord AB is ${theta} degrees, the same as the angle at C in the other segment.`}
        testId="alt-svg"
        handles={[{ id: "C", at: fig.points.C, onDrag: (p) => setC(deg(p)) }]}
      />
      <Slider label="Angle between tangent and chord" value={theta} min={16} max={80} step={1} onChange={setTheta} testId="alt-theta" />
      <Slider label="Move C in the other segment" value={cc} min={lo} max={hi} step={1} onChange={setC} testId="alt-c" />
      <Readout
        testId="alt-readout"
        rows={[
          ["Tangent and chord, ∠SAB", `${theta}°`],
          ["Alternate segment, ∠ACB", `${theta}°`],
        ]}
      />
      <Note>The angle between the tangent and the chord equals the angle in the segment on the OTHER side of the chord.</Note>
    </Stage>
  );
}
