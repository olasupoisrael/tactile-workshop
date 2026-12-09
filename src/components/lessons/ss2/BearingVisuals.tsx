// src/components/lessons/ss2/BearingVisuals.tsx
// Pictures for SSS 2 bearings: angles of elevation and depression, a compass
// that turns clockwise from North (with the back bearing), and a two-leg
// journey that splits each leg into east and north parts.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { walkBearing, type PlaneFigure } from "@/lib/geometry/plane";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

const rad = (d: number) => (d * Math.PI) / 180;
const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
export const threeFigure = (b: number) => `${String(((Math.round(b) % 360) + 360) % 360).padStart(3, "0")}°`;

/** N 30° E style. */
export function compassForm(b: number): string {
  const x = ((Math.round(b) % 360) + 360) % 360;
  if (x === 0) return "due North";
  if (x === 90) return "due East";
  if (x === 180) return "due South";
  if (x === 270) return "due West";
  if (x < 90) return `N ${x}° E`;
  if (x < 180) return `S ${180 - x}° E`;
  if (x < 270) return `S ${x - 180}° W`;
  return `N ${360 - x}° W`;
}

// ---------- Elevation and depression ----------

export function ElevationVisual() {
  const [mode, setMode] = useState<"up" | "down">("up");
  const [angle, setAngle] = useState(35);
  const d = 40;
  const h = 30;
  const fig = useMemo((): PlaneFigure => {
    if (mode === "up") {
      const height = d * Math.tan(rad(angle));
      return {
        kind: "plane",
        frame: { min: [-4, -3], max: [54, Math.max(36, height + 3)] },
        points: { E: [0, 0], F: [d, 0], T: [d, height], G: [d + 4, 0], Z: [-4, 0] },
        named: ["E", "F", "T"],
        dots: ["E", "T"],
        segments: [
          { a: "Z", b: "G", tone: "leaf" },
          { a: "E", b: "F", label: `${d} m`, dashed: true, side: -1 },
          { a: "F", b: "T", label: `h = ${f1(height)} m`, tone: "leaf", side: 1 },
          { a: "E", b: "T", tone: "ankara", arrow: true },
        ],
        angles: [{ at: "E", a: "F", b: "T", label: `${angle}°`, tone: "ankara" }, { at: "F", a: "T", b: "E", right: true }],
        nameDir: { E: 225, F: 315, T: 45 },
      };
    }
    const dist = h / Math.tan(rad(angle));
    return {
      kind: "plane",
      frame: { min: [-8, -4], max: [Math.max(60, dist + 6), 36] },
      points: { T: [0, h], F: [0, 0], B: [dist, 0], R: [Math.max(dist, 20) + 4, h], W: [-8, 0], G: [Math.max(60, dist + 6), 0], Ft: [-8, h] },
      named: ["T", "F", "B"],
      dots: ["T", "B"],
      polygons: [{ pts: ["Ft", "T", "F", "W"], tone: "laterite" }],
      segments: [
        { a: "W", b: "G", tone: "adire" },
        { a: "T", b: "F", label: `${h} m`, side: -1 },
        { a: "T", b: "R", dashed: true },
        { a: "T", b: "B", tone: "ankara", arrow: true },
        { a: "F", b: "B", label: `${f1(dist)} m`, side: -1 },
      ],
      angles: [
        { at: "T", a: "R", b: "B", label: `${angle}°`, tone: "ankara" },
        { at: "B", a: "T", b: "F", label: `${angle}°`, tone: "leaf" },
      ],
      nameDir: { T: 135, F: 225, B: 300 },
    };
  }, [angle, mode]);
  return (
    <Stage testId="vis-elevation">
      <Choice
        label="Looking up or down"
        testId="elev-mode"
        value={mode}
        onChange={setMode}
        options={[
          { id: "up", text: "Elevation (look up)" },
          { id: "down", text: "Depression (look down)" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={240}
        label={
          mode === "up"
            ? `From E on the ground, 40 m from a tree, the top T is seen at an angle of elevation of ${angle} degrees.`
            : `From the top T of a 30 m cliff, a boat B is seen at an angle of depression of ${angle} degrees.`
        }
        testId="elev-svg"
      />
      <Slider label={mode === "up" ? "Angle of elevation" : "Angle of depression"} value={angle} min={15} max={60} step={1} onChange={setAngle} testId="elev-angle" />
      <Readout
        testId="elev-readout"
        rows={
          mode === "up"
            ? [["tan " + angle + "° = h ÷ 40", `h = 40 × tan ${angle}° = ${f1(d * Math.tan(rad(angle)))} m`]]
            : [
                ["Depression at T = elevation at B", `${angle}° (alternate angles)`],
                ["tan " + angle + "° = 30 ÷ FB", `FB = 30 ÷ tan ${angle}° = ${f1(h / Math.tan(rad(angle)))} m`],
              ]
        }
      />
      <Note>
        {mode === "up"
          ? "Elevation is measured UP from the flat (horizontal) line at your eye."
          : "Depression is measured DOWN from the flat line at the top, not from the cliff face. It equals the elevation from the boat."}
      </Note>
    </Stage>
  );
}

// ---------- Compass: three-figure bearings and back bearings ----------

export function CompassVisual() {
  const [b, setB] = useState(120);
  const [back, setBack] = useState<"no" | "yes">("no");
  const bb = (b + 180) % 360;
  const fig = useMemo<PlaneFigure>(() => {
    const Q = walkBearing([0, 0], b, 0.95);
    const showBack = back === "yes";
    return {
      kind: "plane",
      frame: { min: [-1.3, -1.3], max: [1.3, 1.3] },
      points: {
        P: [0, 0],
        N: [0, 1.22],
        E: [1.22, 0],
        S: [0, -1.22],
        W: [-1.22, 0],
        Q,
        QN: [Q[0], Q[1] + 0.5],
        R: [0, 0.01],
      },
      named: ["P", "Q", "N", "E", "S", "W"],
      dots: ["P", "Q"],
      circles: [{ c: "R", r: 1.0, dashed: true }],
      segments: [
        { a: "P", b: "N", tone: "leaf", arrow: true },
        { a: "P", b: "Q", tone: "ankara", arrow: !showBack },
        ...(showBack ? [{ a: "Q", b: "QN", tone: "leaf" as const, arrow: true }] : []),
      ],
      angles: [
        ...(b > 0 ? [{ at: "P", a: "N", b: "Q", label: threeFigure(b), tone: "ankara" as const, reflex: b > 180, radius: 22 }] : []),
        ...(showBack ? [{ at: "Q", a: "QN", b: "P", label: threeFigure(bb), tone: "adire" as const, reflex: bb > 180, radius: 14 }] : []),
      ],
      nameDir: { N: 90, E: 0, S: 270, W: 180, P: 225 },
    };
  }, [b, back, bb]);
  return (
    <Stage testId="vis-compass">
      <PlaneCanvas
        fig={fig}
        height={280}
        label={`The bearing of Q from P is ${threeFigure(b)}, measured clockwise from North.`}
        testId="compass-svg"
        handles={[
          {
            id: "Q",
            at: fig.points.Q,
            onDrag: (p) => setB(Math.round((((Math.atan2(p[0], p[1]) * 180) / Math.PI) % 360 + 360) % 360)),
          },
        ]}
      />
      <Slider label="Bearing of Q from P" value={b} min={0} max={359} step={1} onChange={setB} testId="compass-b" left="000°" right="359°" />
      <Choice
        label="Back bearing"
        testId="compass-back"
        value={back}
        onChange={setBack}
        options={[
          { id: "no", text: "From P" },
          { id: "yes", text: "Show back bearing" },
        ]}
      />
      <Readout
        testId="compass-readout"
        rows={[
          ["Three-figure bearing", threeFigure(b)],
          ["Compass bearing", compassForm(b)],
          ...(back === "yes" ? ([["Bearing of P from Q", `${b} ${b < 180 ? "+" : "−"} 180 = ${threeFigure(bb)}`]] as const) : []),
        ]}
      />
      <Note>Always start at North and turn CLOCKWISE. Write three figures: 45° is 045°.</Note>
    </Stage>
  );
}

// ---------- A two-leg journey ----------

export function JourneyVisual() {
  const [b1, setB1] = useState(60);
  const [b2, setB2] = useState(150);
  const d1 = 6;
  const d2 = 8;
  const B = useMemo(() => walkBearing([0, 0], b1, d1), [b1]);
  const C = useMemo(() => walkBearing(B, b2, d2), [B, b2]);
  const dist = Math.hypot(C[0], C[1]);
  const bearAC = ((((Math.atan2(C[0], C[1]) * 180) / Math.PI) % 360) + 360) % 360;
  const fig = useMemo<PlaneFigure>(
    () => ({
      kind: "plane",
      points: { A: [0, 0], B, C, An: [0, 1], Bn: [B[0], B[1] + 1] },
      named: ["A", "B", "C"],
      north: ["A", "B"],
      segments: [
        { a: "A", b: "B", label: `${d1} km`, tone: "adire", arrow: true },
        { a: "B", b: "C", label: `${d2} km`, tone: "adire", arrow: true },
        { a: "A", b: "C", label: `${f1(dist)} km`, tone: "ankara", dashed: true },
      ],
      angles: [
        { at: "A", a: "An", b: "B", label: threeFigure(b1), tone: "leaf", reflex: b1 > 180, radius: 16 },
        { at: "B", a: "Bn", b: "C", label: threeFigure(b2), tone: "leaf", reflex: b2 > 180, radius: 16 },
      ],
    }),
    [B, C, b1, b2, dist],
  );
  const e1 = d1 * Math.sin(rad(b1));
  const n1 = d1 * Math.cos(rad(b1));
  const e2 = d2 * Math.sin(rad(b2));
  const n2 = d2 * Math.cos(rad(b2));
  const signed = (x: number, pos: string, neg: string) => `${f1(Math.abs(x))} km ${x >= 0 ? pos : neg}`;
  return (
    <Stage testId="vis-journey">
      <PlaneCanvas
        fig={fig}
        height={260}
        label={`Walk 6 km on ${threeFigure(b1)} from A to B, then 8 km on ${threeFigure(b2)} to C. C is ${f1(dist)} km from A.`}
        testId="journey-svg"
      />
      <Slider label="First leg bearing (A to B)" value={b1} min={0} max={359} step={1} onChange={setB1} testId="journey-b1" />
      <Slider label="Second leg bearing (B to C)" value={b2} min={0} max={359} step={1} onChange={setB2} testId="journey-b2" />
      <Readout
        testId="journey-readout"
        rows={[
          ["Leg 1", `${signed(e1, "E", "W")}, ${signed(n1, "N", "S")}`],
          ["Leg 2", `${signed(e2, "E", "W")}, ${signed(n2, "N", "S")}`],
          ["A to C", `${f1(dist)} km on a bearing of ${threeFigure(bearAC)}`],
        ]}
      />
      <Note>Each leg splits into an east part (d sin bearing) and a north part (d cos bearing). Add the parts, then use Pythagoras. Try 060° then 150°: a right angle, so 6, 8, 10.</Note>
    </Stage>
  );
}
