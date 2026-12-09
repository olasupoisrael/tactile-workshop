// src/components/lessons/jss/Jss1Visuals.tsx
// Pictures for JSS 1 shapes, measurement and angles: turning an arm to make an
// angle, clock hands, triangle types, unit ladders, walking round a shape,
// rolling a wheel, counting faces/edges/vertices and filling a box with cubes.
"use client";

import { useMemo, useState } from "react";
import { v } from "@/config/palette";
import { ConvexSolidLayer, SOLID_H, SOLID_W, TurnableFrame, useTurn } from "@/components/geometry/SolidView";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { transversalFigure } from "@/lib/geometry/construction-figures";
import { angleAt, onCircle, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { cone, cuboid, cylinder, fitFrame, prism, pyramid, type Mesh } from "@/lib/geometry/solid-mesh";
import { Choice, Note, Readout, Slider, Stage, SvgText } from "../VisualKit";

const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(".0", "");
const f2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

// ---------- Angle as a turn ----------

function angleType(a: number): string {
  if (a === 0) return "No turn yet";
  if (a < 90) return "Acute (less than 90°)";
  if (a === 90) return "Right angle (exactly 90°)";
  if (a < 180) return "Obtuse (between 90° and 180°)";
  if (a === 180) return "Straight angle (exactly 180°)";
  if (a < 360) return "Reflex (between 180° and 360°)";
  return "Full turn (360°)";
}

export function AngleTurnVisual() {
  const [a, setA] = useState(50);
  const fig = useMemo((): PlaneFigure => {
    const ring: P2[] = [];
    for (let d = 0; d <= 360; d += 5) ring.push(onCircle(d, 1.25));
    const ticks = [0, 90, 180, 270].map((d) => ({ at: onCircle(d, 1.55), text: `${d}°` }));
    return {
      kind: "plane",
      frame: { min: [-1.8, -1.8], max: [1.8, 1.8] },
      points: { O: [0, 0], A: [1.1, 0], B: onCircle(a, 1.1) },
      named: ["O"],
      dots: ["O"],
      curves: [{ pts: ring, tone: "adire", dashed: true, width: 1 }],
      segments: [
        { a: "O", b: "A", tone: "adire" },
        { a: "O", b: "B", tone: "danfo", arrow: true },
      ],
      angles:
        a > 0 && a < 360
          ? [{ at: "O", a: "A", b: "B", label: `${a}°`, right: a === 90, reflex: a > 180, radius: 26 }]
          : [],
      notes: ticks,
      nameDir: { O: 225 },
    };
  }, [a]);
  return (
    <Stage testId="vis-angle-turn">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`An arm turned ${a} degrees from the start line.`}
        testId="angle-turn-svg"
      />
      <Slider
        label={`Turn: ${a}°`}
        value={a}
        min={0}
        max={360}
        step={5}
        onChange={setA}
        testId="angle-turn-slider"
        left="0°"
        right="360°"
      />
      <Readout
        testId="angle-turn-readout"
        rows={[
          ["Type", angleType(a)],
          ["Part of a full turn", `${a} ÷ 360 = ${f2(a / 360)}`],
        ]}
      />
      <Note>
        An angle is how far a line turns about a point. A protractor measures it in degrees: a full turn is 360°.
      </Note>
    </Stage>
  );
}

// ---------- Clock hands ----------

export function ClockVisual() {
  const [m, setM] = useState(3 * 60);
  const hr = Math.floor(m / 60) % 12;
  const mm = m % 60;
  const hourDeg = 30 * hr + 0.5 * mm; // clockwise from 12
  const minDeg = 6 * mm;
  let gap = Math.abs(hourDeg - minDeg);
  if (gap > 180) gap = 360 - gap;
  const fig = useMemo((): PlaneFigure => {
    const toPlane = (clock: number, r: number) => onCircle(90 - clock, r);
    const ring: P2[] = [];
    for (let d = 0; d <= 360; d += 5) ring.push(onCircle(d, 1.2));
    const notes = Array.from({ length: 12 }, (_, i) => ({ at: toPlane(i * 30, 1.0), text: String(i === 0 ? 12 : i) }));
    return {
      kind: "plane",
      frame: { min: [-1.45, -1.45], max: [1.45, 1.45] },
      points: { O: [0, 0], H: toPlane(hourDeg, 0.55), M: toPlane(minDeg, 0.8) },
      named: [],
      dots: ["O"],
      curves: [{ pts: ring, tone: "adire", width: 1.5 }],
      segments: [
        { a: "O", b: "H", tone: "danfo" },
        { a: "O", b: "M", tone: "leaf" },
      ],
      angles: gap > 0.4 ? [{ at: "O", a: "H", b: "M", label: `${f1(gap)}°`, radius: 22, tone: "ankara" }] : [],
      notes,
    };
  }, [hourDeg, minDeg, gap]);
  const time = `${hr === 0 ? 12 : hr}:${String(mm).padStart(2, "0")}`;
  return (
    <Stage testId="vis-clock">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`A clock showing ${time}. The hands are ${f1(gap)} degrees apart.`}
        testId="clock-svg"
      />
      <Slider
        label={`Time ${time}`}
        value={m}
        min={0}
        max={715}
        step={5}
        onChange={setM}
        testId="clock-slider"
        left="12:00"
        right="11:55"
      />
      <Readout
        testId="clock-readout"
        rows={[
          ["Minute hand from 12", `6 × ${mm} = ${minDeg}°`],
          ["Hour hand from 12", `30 × ${hr} + ½ × ${mm} = ${f1(hourDeg)}°`],
          ["Angle between", `${f1(gap)}°`],
        ]}
      />
      <Note>
        Each hour mark is 360 ÷ 12 = 30° apart. The minute hand turns 6° a minute; the hour hand creeps ½° a minute.
      </Note>
    </Stage>
  );
}

// ---------- Types of triangle ----------

export function TriangleTypesVisual() {
  const [x, setX] = useState(2);
  const [h, setH] = useState(3.5);
  const A: P2 = [0, 0];
  const B: P2 = [4, 0];
  const C: P2 = [x, h];
  const dist = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const a = dist(B, C);
  const b = dist(A, C);
  const c = 4;
  const angA = Math.round(angleAt(B, A, C));
  const angB = Math.round(angleAt(A, B, C));
  const angC = 180 - angA - angB;
  const near = (p: number, q: number) => Math.abs(p - q) < 0.08;
  const bySides =
    near(a, b) && near(b, c)
      ? "Equilateral: 3 equal sides"
      : near(a, b) || near(b, c) || near(a, c)
        ? "Isosceles: 2 equal sides"
        : "Scalene: no equal sides";
  const big = Math.max(angA, angB, angC);
  const byAngles =
    big === 90
      ? "Right-angled: one angle is 90°"
      : big > 90
        ? "Obtuse-angled: one angle is more than 90°"
        : "Acute-angled: every angle is less than 90°";
  const tick = (p: number, q: number) => (near(p, q) ? 1 : undefined);
  const fig: PlaneFigure = {
    kind: "plane",
    frame: { min: [-1.6, -0.8], max: [5.6, 4.4] },
    points: { A, B, C },
    polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
    segments: [
      { a: "A", b: "B", label: f1(c), ticks: tick(c, a) || tick(c, b) },
      { a: "B", b: "C", label: f1(a), ticks: tick(a, b) || tick(a, c) },
      { a: "C", b: "A", label: f1(b), ticks: tick(b, a) || tick(b, c) },
    ],
    angles: [
      { at: "A", a: "B", b: "C", label: `${angA}°`, right: angA === 90 },
      { at: "B", a: "C", b: "A", label: `${angB}°`, right: angB === 90 },
      { at: "C", a: "A", b: "B", label: `${angC}°`, right: angC === 90 },
    ],
  };
  return (
    <Stage testId="vis-triangle-types">
      <PlaneCanvas
        fig={fig}
        height={240}
        label={`Triangle ABC. ${bySides}. ${byAngles}.`}
        testId="triangle-types-svg"
      />
      <Slider
        label="Move C sideways"
        value={x}
        min={-1}
        max={5}
        step={0.5}
        onChange={setX}
        testId="tri-x"
        left="Left"
        right="Right"
      />
      <Slider
        label="Move C up"
        value={h}
        min={1}
        max={4}
        step={0.25}
        onChange={setH}
        testId="tri-h"
        left="Low"
        right="High"
      />
      <Readout
        testId="triangle-types-readout"
        rows={[
          ["By sides", bySides],
          ["By angles", byAngles],
        ]}
      />
      <Note>
        Try C straight above A, then right in the middle as high as it goes. The angles always add up to 180°.
      </Note>
    </Stage>
  );
}

// ---------- Unit ladders ----------

type UnitKind = "length" | "area" | "volume";
const LADDERS: Record<UnitKind, { units: string[]; steps: number[]; note: string }> = {
  length: {
    units: ["km", "m", "cm", "mm"],
    steps: [1000, 100, 10],
    note: "1 cm = 10 mm, 1 m = 100 cm, 1 km = 1000 m.",
  },
  area: {
    units: ["km²", "m²", "cm²", "mm²"],
    steps: [1000000, 10000, 100],
    note: "A square 1 cm by 1 cm holds 10 × 10 = 100 squares of 1 mm². Square the length step.",
  },
  volume: {
    units: ["m³", "litres", "cm³ (ml)", "mm³"],
    steps: [1000, 1000, 1000],
    note: "A cube 1 cm each way holds 10 × 10 × 10 = 1000 mm³. 1 litre = 1000 cm³, and 1 m³ = 1000 litres.",
  },
};

export function UnitLadderVisual() {
  const [kind, setKind] = useState<UnitKind>("length");
  const [n, setN] = useState(2);
  const lad = LADDERS[kind];
  const fig = useMemo((): PlaneFigure => {
    const points: Record<string, P2> = {};
    const segments: NonNullable<PlaneFigure["segments"]>[number][] = [];
    const notes: { at: P2; text: string }[] = [];
    lad.units.forEach((u, i) => {
      points[`S${i}`] = [i * 1.6, 3 - i];
      points[`E${i}`] = [i * 1.6 + 1.6, 3 - i];
      segments.push({ a: `S${i}`, b: `E${i}`, tone: "adire" });
      notes.push({ at: [i * 1.6 + 0.8, 3.35 - i], text: u });
      if (i < lad.steps.length) {
        points[`D${i}`] = [i * 1.6 + 1.6, 2 - i];
        segments.push({ a: `E${i}`, b: `D${i}`, tone: "danfo", arrow: true });
        notes.push({ at: [i * 1.6 + 0.85, 2.45 - i], text: `× ${lad.steps[i].toLocaleString("en")}` });
      }
    });
    return {
      kind: "plane",
      frame: { min: [-0.3, -0.6], max: [6.9, 3.8] },
      points,
      named: [],
      dots: [],
      segments,
      notes,
    };
  }, [lad]);
  let val = n;
  const rows: [string, string][] = [[lad.units[0], String(n)]];
  lad.steps.forEach((s, i) => {
    val *= s;
    rows.push([lad.units[i + 1], val.toLocaleString("en")]);
  });
  return (
    <Stage testId="vis-unit-ladder">
      <Choice
        label="Kind of unit"
        testId="unit-kind"
        value={kind}
        onChange={setKind}
        options={[
          { id: "length", text: "Length" },
          { id: "area", text: "Area" },
          { id: "volume", text: "Volume" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={200}
        label={`Steps from ${lad.units[0]} down to ${lad.units[3]}.`}
        testId="unit-ladder-svg"
      />
      <Slider
        label={`Start with ${n} ${lad.units[0]}`}
        value={n}
        min={1}
        max={9}
        step={1}
        onChange={setN}
        testId="unit-n"
        left="1"
        right="9"
      />
      <Readout testId="unit-readout" rows={rows} />
      <Note>Going down a step (to a smaller unit) multiply; going up, divide. {lad.note}</Note>
    </Stage>
  );
}

// ---------- Walking round a shape ----------

type Walk = "rectangle" | "lshape" | "triangle";
const WALKS: Record<Walk, { pts: P2[]; frame: { min: P2; max: P2 } }> = {
  rectangle: {
    pts: [
      [0, 0],
      [6, 0],
      [6, 3],
      [0, 3],
    ],
    frame: { min: [-1, -1], max: [7, 4] },
  },
  lshape: {
    pts: [
      [0, 0],
      [6, 0],
      [6, 2],
      [2, 2],
      [2, 4],
      [0, 4],
    ],
    frame: { min: [-1, -1], max: [7, 5] },
  },
  triangle: {
    pts: [
      [0, 0],
      [6, 0],
      [0, 4.5],
    ],
    frame: { min: [-1, -1], max: [7, 5.5] },
  },
};

export function PerimeterWalkVisual() {
  const [shape, setShape] = useState<Walk>("rectangle");
  const [t, setT] = useState(0.4);
  const { pts, frame } = WALKS[shape];
  const lens = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
  const total = lens.reduce((s, x) => s + x, 0);
  let left = t * total;
  const path: P2[] = [pts[0]];
  for (let i = 0; i < pts.length && left > 0; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    const k = Math.min(1, left / lens[i]);
    path.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
    left -= lens[i];
  }
  const here = path[path.length - 1];
  const names = pts.map((_, i) => `P${i}`);
  const fig: PlaneFigure = {
    kind: "plane",
    frame,
    points: { ...Object.fromEntries(pts.map((p, i) => [names[i], p])), X: here },
    named: [],
    dots: ["X"],
    polygons: [{ pts: names, tone: "adire" }],
    segments: names.map((n, i) => ({
      a: n,
      b: names[(i + 1) % names.length],
      label: `${f1(lens[i])} m`,
      side: -1 as const,
    })),
    curves: [{ pts: path, tone: "danfo", width: 5 }],
  };
  return (
    <Stage testId="vis-perimeter-walk">
      <Choice
        label="Shape"
        testId="walk-shape"
        value={shape}
        onChange={setShape}
        options={[
          { id: "rectangle", text: "Rectangle" },
          { id: "lshape", text: "L-shape" },
          { id: "triangle", text: "Triangle" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={230}
        label={`Walking round the ${shape}. Perimeter ${f1(total)} metres.`}
        testId="perimeter-walk-svg"
      />
      <Slider
        label="Walk round"
        value={t}
        min={0}
        max={1}
        step={0.05}
        onChange={setT}
        testId="walk-t"
        left="Start"
        right="Back to start"
      />
      <Readout
        testId="walk-readout"
        rows={[
          ["Walked so far", `${f1(t * total)} m`],
          ["Perimeter (all the way round)", `${lens.map(f1).join(" + ")} = ${f1(total)} m`],
        ]}
      />
      <Note>
        Perimeter is the distance all the way round the edge. Add every side, including the short ones in an L-shape.
      </Note>
    </Stage>
  );
}

// ---------- Rolling a wheel ----------

export function CircleRollVisual() {
  const [t, setT] = useState(0.5);
  const [d, setD] = useState(1.5);
  const r = d / 2;
  const dist = t * Math.PI * d;
  const fig = useMemo((): PlaneFigure => {
    const cx = r + dist;
    const turn = (dist / r) * (180 / Math.PI);
    const rim = onCircle(-90 - turn, r, [cx, r]);
    const trace: P2[] = [];
    for (let k = 0; k <= 40; k++) {
      const s = (k / 40) * dist;
      const tu = s / r;
      trace.push([r + s - r * Math.sin(tu), r - r * Math.cos(tu)]);
    }
    return {
      kind: "plane",
      frame: { min: [-0.3, -0.7], max: [Math.PI * d + d + 0.3, d + 0.3] },
      points: {
        G0: [-0.2, 0],
        G1: [Math.PI * d + d + 0.2, 0],
        S: [r, 0],
        E: [r + dist, 0],
        C: [cx, r],
        R: rim,
        T: [cx, 0],
      },
      named: [],
      dots: ["R"],
      circles: [{ c: "C", r }],
      segments: [
        { a: "G0", b: "G1", tone: "adire" },
        ...(dist > 0.05 ? [{ a: "S", b: "E", tone: "danfo" as const, label: f2(dist), side: -1 as const }] : []),
        { a: "C", b: "R", tone: "ankara" },
      ],
      curves: dist > 0.05 ? [{ pts: trace, tone: "ankara", dashed: true, width: 1 }] : [],
    };
  }, [r, d, dist]);
  return (
    <Stage testId="vis-circle-roll">
      <PlaneCanvas
        fig={fig}
        height={200}
        label={`A wheel of diameter ${d} rolled ${f2(dist)} along the ground.`}
        testId="circle-roll-svg"
      />
      <Slider
        label="Roll the wheel"
        value={t}
        min={0}
        max={1}
        step={0.05}
        onChange={setT}
        testId="roll-t"
        left="Start"
        right="One full turn"
      />
      <Slider
        label={`Diameter ${d}`}
        value={d}
        min={1}
        max={2}
        step={0.25}
        onChange={setD}
        testId="roll-d"
        left="1"
        right="2"
      />
      <Readout
        testId="roll-readout"
        rows={[
          ["Turns made", f2(t)],
          ["Ground covered", f2(dist)],
          ["One full turn ÷ diameter", `${f2(Math.PI * d)} ÷ ${d} = ${f2(Math.PI)}`],
        ]}
      />
      <Note>
        One full turn lays the whole rim on the ground. It is always about 3.14 (π) diameters long: C = πd = 2πr.
      </Note>
    </Stage>
  );
}

// ---------- Faces, edges and vertices ----------

type SolidKind = "cube" | "cuboid" | "prism" | "pyramid" | "cylinder" | "cone";
const SOLIDS: Record<SolidKind, { mesh: () => Mesh; f: number; e: number; vtx: number; text: string; extra?: string }> =
  {
    cube: { mesh: () => cuboid(2, 2, 2), f: 6, e: 12, vtx: 8, text: "Cube" },
    cuboid: { mesh: () => cuboid(3, 1.6, 1.4), f: 6, e: 12, vtx: 8, text: "Cuboid" },
    prism: {
      mesh: () =>
        prism(
          [
            [-1.2, 0],
            [1.2, 0],
            [0, 1.6],
          ],
          2.6,
        ),
      f: 5,
      e: 9,
      vtx: 6,
      text: "Prism",
    },
    pyramid: { mesh: () => pyramid(2.2, 2.2, 2), f: 5, e: 8, vtx: 5, text: "Pyramid" },
    cylinder: {
      mesh: () => cylinder(1, 2.2),
      f: 3,
      e: 2,
      vtx: 0,
      text: "Cylinder",
      extra: "2 flat faces + 1 curved face",
    },
    cone: { mesh: () => cone(1.1, 2.2), f: 2, e: 1, vtx: 1, text: "Cone", extra: "1 flat face + 1 curved face" },
  };

export function SolidFacesVisual() {
  const [kind, setKind] = useState<SolidKind>("cube");
  const [view, setView] = useTurn({ yaw: -30, pitch: 22 });
  const s = SOLIDS[kind];
  const mesh = useMemo(() => s.mesh(), [s]);
  const frame = useMemo(() => fitFrame([mesh], SOLID_W, SOLID_H, 30), [mesh]);
  const flat = kind !== "cylinder" && kind !== "cone";
  return (
    <Stage testId="vis-solid-faces">
      <Choice
        label="Solid"
        testId="solid-kind"
        value={kind}
        onChange={setKind}
        options={(Object.keys(SOLIDS) as SolidKind[]).slice(0, 3).map((id) => ({ id, text: SOLIDS[id].text }))}
      />
      <Choice
        label="Solid"
        testId="solid-kind2"
        value={kind}
        onChange={setKind}
        options={(Object.keys(SOLIDS) as SolidKind[]).slice(3).map((id) => ({ id, text: SOLIDS[id].text }))}
      />
      <TurnableFrame
        view={view}
        setView={setView}
        label={`A ${s.text.toLowerCase()} you can turn. It has ${s.f} faces, ${s.e} edges and ${s.vtx} vertices.`}
        testId="solid-faces-svg"
      >
        <ConvexSolidLayer mesh={mesh} view={view} frame={frame} />
      </TurnableFrame>
      <Readout
        testId="solid-faces-readout"
        rows={[
          ["Faces (F)", s.extra ? `${s.f}: ${s.extra}` : String(s.f)],
          ["Edges (E)", String(s.e)],
          ["Vertices (V)", String(s.vtx)],
          ...(flat ? ([["F + V − E", `${s.f} + ${s.vtx} − ${s.e} = ${s.f + s.vtx - s.e}`]] as [string, string][]) : []),
        ]}
      />
      <Note>
        Turn it round and count the hidden ones too. A face is a flat (or curved) surface, an edge is where two faces
        meet, a vertex is a corner.
      </Note>
    </Stage>
  );
}

// ---------- Filling a box with unit cubes ----------

export function CubeFillVisual() {
  const [l, setL] = useState(4);
  const [b, setB] = useState(3);
  const [h, setH] = useState(3);
  const [layers, setLayers] = useState(2);
  const shown = Math.min(layers, h);
  const u = 32; // pixels per cube
  const dx = u * 0.5; // depth slant
  const dy = u * 0.35;
  const ox = Math.round((SOLID_W - (l * u + b * dx)) / 2);
  const oy = Math.round(SOLID_H - (SOLID_H - (h * u + b * dy)) / 2 + 4);
  const P = (x: number, y: number, z: number): [number, number] => [
    Math.round((ox + x * u + z * dx) * 10) / 10,
    Math.round((oy - y * u - z * dy) * 10) / 10,
  ];
  const poly = (pts: [number, number][]) => pts.map((p) => p.join(",")).join(" ");
  const cubes: { x: number; y: number; z: number }[] = [];
  for (let y = 0; y < shown; y++) for (let z = b - 1; z >= 0; z--) for (let x = 0; x < l; x++) cubes.push({ x, y, z });
  const box = [P(0, 0, 0), P(l, 0, 0), P(l, 0, b), P(l, h, b), P(0, h, b), P(0, h, 0)];
  return (
    <Stage testId="vis-cube-fill">
      <svg
        viewBox={`0 0 ${SOLID_W} ${SOLID_H}`}
        className="w-full max-w-[420px] h-auto"
        role="img"
        aria-label={`A box ${l} by ${b} by ${h} with ${shown} layers of unit cubes in it.`}
      >
        <polygon points={poly(box)} fill="none" stroke={v("ink")} strokeWidth={1.2} strokeDasharray="4 3" />
        {cubes.map(({ x, y, z }) => (
          <g key={`${x}-${y}-${z}`} stroke={v("ink")} strokeWidth={0.8}>
            <polygon
              points={poly([P(x, y, z), P(x + 1, y, z), P(x + 1, y + 1, z), P(x, y + 1, z)])}
              fill={v(y % 2 ? "leaf" : "danfo")}
              fillOpacity={0.75}
            />
            <polygon
              points={poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)])}
              fill={v(y % 2 ? "leaf" : "danfo")}
              fillOpacity={0.45}
            />
            <polygon
              points={poly([P(x + 1, y, z), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z)])}
              fill={v(y % 2 ? "leaf" : "danfo")}
              fillOpacity={0.95}
            />
          </g>
        ))}
        <SvgText x={(P(0, 0, 0)[0] + P(l, 0, 0)[0]) / 2} y={oy + 15}>{`l = ${l}`}</SvgText>
        <SvgText x={P(l, 0, 0)[0] + dx * b * 0.5 + 24} y={oy - dy * b * 0.5 + 8}>{`b = ${b}`}</SvgText>
        <SvgText x={ox - 24} y={oy - (h * u) / 2}>{`h = ${h}`}</SvgText>
      </svg>
      <Slider
        label={`Length ${l}`}
        value={l}
        min={1}
        max={5}
        step={1}
        onChange={setL}
        testId="fill-l"
        left="1"
        right="5"
      />
      <Slider
        label={`Breadth ${b}`}
        value={b}
        min={1}
        max={4}
        step={1}
        onChange={setB}
        testId="fill-b"
        left="1"
        right="4"
      />
      <Slider
        label={`Height ${h}`}
        value={h}
        min={1}
        max={4}
        step={1}
        onChange={setH}
        testId="fill-h"
        left="1"
        right="4"
      />
      <Slider
        label={`Layers in: ${shown}`}
        value={layers}
        min={0}
        max={4}
        step={1}
        onChange={setLayers}
        testId="fill-layers"
        left="Empty"
        right="Full"
      />
      <Readout
        testId="fill-readout"
        rows={[
          ["Cubes in one layer", `${l} × ${b} = ${l * b}`],
          ["Cubes so far", `${l * b} × ${shown} = ${l * b * shown}`],
          ["Full box", `l × b × h = ${l} × ${b} × ${h} = ${l * b * h} unit cubes`],
        ]}
      />
      <Note>Volume counts how many unit cubes fit inside. One layer is l × b cubes, and there are h layers.</Note>
    </Stage>
  );
}

// ---------- Angles made by parallel lines ----------

type Pair = "corresponding" | "alternate" | "co-interior";
const PAIR_NOTE: Record<Pair, string> = {
  corresponding: "Corresponding angles sit in the same corner at each crossing (an F shape). They are equal.",
  alternate:
    "Alternate angles sit on opposite sides of the cutting line, between the parallels (a Z shape). They are equal.",
  "co-interior": "Co-interior angles sit on the same side, between the parallels (a C shape). They add up to 180°.",
};

export function ParallelAnglesVisual() {
  const [kind, setKind] = useState<Pair>("corresponding");
  const [a, setA] = useState(60);
  const other = kind === "co-interior" ? 180 - a : a;
  const fig = useMemo((): PlaneFigure => {
    const base = transversalFigure(a, kind, `${a}°`);
    return {
      ...base,
      frame: { min: [-4.3, -1.3], max: [4.3, 3.3] },
      angles: base.angles?.map((g, i) => (i === 1 ? { ...g, label: `${other}°`, tone: "leaf" as const } : g)),
    };
  }, [a, kind, other]);
  return (
    <Stage testId="vis-parallel-angles">
      <Choice
        label="Pair of angles"
        testId="pair-kind"
        value={kind}
        onChange={setKind}
        options={[
          { id: "corresponding", text: "Corresponding" },
          { id: "alternate", text: "Alternate" },
          { id: "co-interior", text: "Co-interior" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={220}
        label={`Two parallel lines cut by a line. ${kind} angles: ${a} and ${other} degrees.`}
        testId="parallel-angles-svg"
      />
      <Slider
        label={`Tilt the cutting line: ${a}°`}
        value={a}
        min={45}
        max={135}
        step={5}
        onChange={setA}
        testId="pair-a"
        left="45°"
        right="135°"
      />
      <Note>{PAIR_NOTE[kind]}</Note>
    </Stage>
  );
}
