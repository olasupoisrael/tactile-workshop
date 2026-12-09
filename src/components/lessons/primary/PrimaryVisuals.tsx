// src/components/lessons/primary/PrimaryVisuals.tsx
// Pictures for primary shapes and measures: measuring a stick with hand spans,
// pencils or a ruler; counting sides and corners; folding shapes for symmetry;
// counting squares for area; and filling a measuring jug.
"use client";

import { useMemo, useState } from "react";
import { v } from "@/config/palette";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { onCircle, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { SOLID_H, SOLID_W } from "@/components/geometry/SolidView";
import { Choice, Note, Readout, Slider, Stage, SvgText } from "../VisualKit";

type Curve = NonNullable<PlaneFigure["curves"]>[number];
type Seg = NonNullable<PlaneFigure["segments"]>[number];

const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(".0", "");

// ---------- Measuring a length ----------

type Unit = "span" | "pencil" | "cm";
const UNITS: Record<Unit, { size: number; name: string; plural: string }> = {
  span: { size: 18, name: "hand span", plural: "hand spans" },
  pencil: { size: 15, name: "pencil", plural: "pencils" },
  cm: { size: 1, name: "cm", plural: "cm" },
};

export function MeasureLengthVisual() {
  const [unit, setUnit] = useState<Unit>("span");
  const [len, setLen] = useState(72); // stick length in cm
  const u = UNITS[unit];
  const count = len / u.size;
  const fig = useMemo((): PlaneFigure => {
    // Drawing units are 10 cm, so the picture is not a thin strip.
    const L = len / 10;
    const curves: Curve[] = [
      {
        pts: [
          [0, 0.9],
          [L, 0.9],
          [L, 1.6],
          [0, 1.6],
          [0, 0.9],
        ],
        fill: "laterite",
        tone: "laterite",
        width: 1,
      },
    ];
    const segments: Seg[] = [];
    const points: Record<string, P2> = {};
    if (unit === "cm") {
      points.R0 = [0, 0];
      points.R1 = [10, 0];
      segments.push({ a: "R0", b: "R1", tone: "adire" });
      for (let x = 0; x <= 100; x += 5)
        curves.push({
          pts: [
            [x / 10, 0],
            [x / 10, x % 10 === 0 ? 0.5 : 0.3],
          ],
          tone: "adire",
          width: x % 10 === 0 ? 1 : 0.6,
        });
    } else {
      const w = u.size / 10;
      for (let i = 0; i * w < L - 1e-9; i++) {
        const x0 = i * w;
        const x1 = Math.min(L, x0 + w);
        const tone = i % 2 ? "leaf" : "danfo";
        curves.push({
          pts: [
            [x0 + 0.05, 0.1],
            [x1 - 0.05, 0.1],
            [x1 - 0.05, 0.6],
            [x0 + 0.05, 0.6],
            [x0 + 0.05, 0.1],
          ],
          fill: tone,
          width: 1,
          tone,
        });
      }
    }
    const notes =
      unit === "cm" ? [0, 20, 40, 60, 80, 100].map((x) => ({ at: [x / 10, -0.45] as P2, text: String(x) })) : [];
    return {
      kind: "plane",
      frame: { min: [-0.4, -0.9], max: [10.4, 1.9] },
      points,
      named: [],
      dots: [],
      curves,
      segments,
      notes,
    };
  }, [unit, len, u.size]);
  return (
    <Stage testId="vis-measure-length">
      <Choice
        label="Measure with"
        testId="measure-unit"
        value={unit}
        onChange={setUnit}
        options={[
          { id: "span", text: "Hand spans" },
          { id: "pencil", text: "Pencils" },
          { id: "cm", text: "Ruler (cm)" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={120}
        label={`A stick measured in ${u.plural}: about ${f1(count)}.`}
        testId="measure-svg"
      />
      <Slider
        label="Length of the stick"
        value={len}
        min={20}
        max={100}
        step={1}
        onChange={setLen}
        testId="measure-len"
        left="Short"
        right="Long"
      />
      <Readout
        testId="measure-readout"
        rows={[["The stick is about", `${unit === "cm" ? len : f1(count)} ${u.plural}`]]}
      />
      <Note>
        Hands and pencils are not all the same size, so two people can get different answers. A ruler in centimetres
        gives everyone the same answer.
      </Note>
    </Stage>
  );
}

// ---------- Sides and corners ----------

type Flat = "square" | "rectangle" | "triangle" | "circle";

function flatPoints(s: Flat, stretch: number): P2[] {
  if (s === "square")
    return [
      [0, 0],
      [3, 0],
      [3, 3],
      [0, 3],
    ];
  if (s === "rectangle")
    return [
      [0, 0],
      [3 + stretch, 0],
      [3 + stretch, 2],
      [0, 2],
    ];
  return [
    [0, 0],
    [4, 0],
    [1 + stretch, 3],
  ];
}

export function ShapeSidesVisual() {
  const [shape, setShape] = useState<Flat>("square");
  const [stretch, setStretch] = useState(1.5);
  const fig = useMemo((): PlaneFigure => {
    if (shape === "circle") {
      return {
        kind: "plane",
        frame: { min: [-2.2, -2.2], max: [2.2, 2.2] },
        points: { O: [0, 0], A: [1.6, 0], B: [-1.6, 0], C: onCircle(120, 1.6) },
        named: ["O"],
        dots: ["O"],
        circles: [{ c: "O", r: 1.6 }],
        segments: [
          { a: "B", b: "A", label: "diameter", tone: "danfo", side: -1 },
          { a: "O", b: "C", label: "radius", tone: "leaf" },
        ],
        nameDir: { O: 270 },
      };
    }
    const pts = flatPoints(shape, stretch);
    const names = pts.map((_, i) => String.fromCharCode(65 + i));
    return {
      kind: "plane",
      frame: { min: [-0.8, -0.8], max: [7.6, 3.8] },
      points: Object.fromEntries(pts.map((p, i) => [names[i], p])),
      named: [],
      dots: names,
      polygons: [{ pts: names, tone: "danfo" }],
      segments: names.map((n, i) => ({
        a: n,
        b: names[(i + 1) % names.length],
        ticks: shape === "square" ? (1 as const) : undefined,
      })),
      angles:
        shape === "triangle"
          ? []
          : names.map((n, i) => ({
              at: n,
              a: names[(i + 1) % names.length],
              b: names[(i + names.length - 1) % names.length],
              right: true,
            })),
    };
  }, [shape, stretch]);
  const info: Record<Flat, [string, string, string]> = {
    square: [
      "4 straight sides, all the same length",
      "4 corners, all square corners",
      "A square is a special rectangle.",
    ],
    rectangle: [
      "4 straight sides, opposite sides equal",
      "4 corners, all square corners",
      "Stretch it: it stays a rectangle.",
    ],
    triangle: ["3 straight sides", "3 corners", "Move the top: still 3 sides, still a triangle."],
    circle: [
      "1 curved edge, no straight sides",
      "No corners",
      "Every point on the edge is the same distance (the radius) from the centre.",
    ],
  };
  const [sides, corners, note] = info[shape];
  return (
    <Stage testId="vis-shape-sides">
      <Choice
        label="Shape"
        testId="flat-shape"
        value={shape}
        onChange={setShape}
        options={[
          { id: "square", text: "Square" },
          { id: "rectangle", text: "Rectangle" },
          { id: "triangle", text: "Triangle" },
          { id: "circle", text: "Circle" },
        ]}
      />
      <PlaneCanvas fig={fig} height={210} label={`A ${shape}: ${sides}; ${corners}.`} testId="shape-sides-svg" />
      {shape === "rectangle" || shape === "triangle" ? (
        <Slider
          label="Change the shape"
          value={stretch}
          min={0}
          max={3}
          step={0.5}
          onChange={setStretch}
          testId="flat-stretch"
          left="Less"
          right="More"
        />
      ) : null}
      <Readout
        testId="shape-sides-readout"
        rows={[
          ["Sides", sides],
          ["Corners", corners],
        ]}
      />
      <Note>{note}</Note>
    </Stage>
  );
}

// ---------- Lines of symmetry ----------

type Sym = "square" | "rectangle" | "isosceles" | "equilateral" | "hexagon" | "circle";
const SYM: Record<Sym, { text: string; n: number | "many"; pts?: P2[] }> = {
  square: {
    text: "Square",
    n: 4,
    pts: [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
  },
  rectangle: {
    text: "Rectangle",
    n: 2,
    pts: [
      [-1.5, -0.9],
      [1.5, -0.9],
      [1.5, 0.9],
      [-1.5, 0.9],
    ],
  },
  isosceles: {
    text: "Isosceles",
    n: 1,
    pts: [
      [-1, -1],
      [1, -1],
      [0, 1.4],
    ],
  },
  equilateral: { text: "Equilateral", n: 3, pts: [onCircle(270, 1.3), onCircle(30, 1.3), onCircle(150, 1.3)] },
  hexagon: { text: "Hexagon", n: 6, pts: [0, 60, 120, 180, 240, 300].map((d) => onCircle(d, 1.3)) },
  circle: { text: "Circle", n: "many" },
};

/** Directions (degrees) of the lines of symmetry through the centre. */
function symLines(s: Sym): number[] {
  if (s === "square") return [0, 45, 90, 135];
  if (s === "rectangle") return [0, 90];
  if (s === "isosceles") return [90];
  if (s === "equilateral") return [30, 90, 150];
  if (s === "hexagon") return [0, 30, 60, 90, 120, 150];
  return [0, 30, 60, 90, 120, 150];
}

export function SymmetryVisual() {
  const [shape, setShape] = useState<Sym>("square");
  const [shown, setShown] = useState(1);
  const lines = symLines(shape);
  const k = Math.min(shown, lines.length);
  const fig = useMemo((): PlaneFigure => {
    const s = SYM[shape];
    const points: Record<string, P2> = { O: [0, 0] };
    const segments: Seg[] = [];
    lines.slice(0, k).forEach((d, i) => {
      points[`L${i}`] = onCircle(d, 1.85);
      points[`M${i}`] = onCircle(d + 180, 1.85);
      segments.push({ a: `L${i}`, b: `M${i}`, dashed: true, tone: "ankara" });
    });
    if (!s.pts) {
      return {
        kind: "plane",
        frame: { min: [-2, -2], max: [2, 2] },
        points,
        named: [],
        dots: [],
        circles: [{ c: "O", r: 1.4 }],
        segments,
      };
    }
    const names = s.pts.map((_, i) => `P${i}`);
    s.pts.forEach((p, i) => (points[names[i]] = p));
    return {
      kind: "plane",
      frame: { min: [-1.9, -1.9], max: [1.9, 1.9] },
      points,
      named: [],
      dots: [],
      polygons: [{ pts: names, tone: "danfo" }],
      segments: [...names.map((a, i) => ({ a, b: names[(i + 1) % names.length] })), ...segments],
    };
  }, [shape, lines, k]);
  const total = SYM[shape].n;
  return (
    <Stage testId="vis-symmetry">
      <Choice
        label="Shape"
        testId="sym-shape"
        value={shape}
        onChange={(id) => {
          setShape(id);
          setShown(1);
        }}
        options={(Object.keys(SYM) as Sym[]).map((id) => ({ id, text: SYM[id].text }))}
      />
      <PlaneCanvas
        fig={fig}
        height={220}
        label={`A ${SYM[shape].text.toLowerCase()} with ${k} fold lines drawn.`}
        testId="symmetry-svg"
      />
      <Slider
        label={`Fold lines shown: ${k}`}
        value={shown}
        min={1}
        max={6}
        step={1}
        onChange={setShown}
        testId="sym-shown"
        left="1"
        right="All"
      />
      <Readout
        testId="sym-readout"
        rows={[["Lines of symmetry", total === "many" ? "As many as you like (every diameter)" : String(total)]]}
      />
      <Note>A line of symmetry is a fold line: fold along it and the two halves fit exactly on top of each other.</Note>
    </Stage>
  );
}

// ---------- Area by counting squares ----------

type Region = "rectangle" | "lshape" | "triangle";

export function CountSquaresVisual() {
  const [region, setRegion] = useState<Region>("rectangle");
  const [l, setL] = useState(5);
  const [w, setW] = useState(3);
  const cells: { x: number; y: number; half?: boolean }[] = [];
  const L = region === "triangle" ? Math.min(l, 6) : l;
  const rows = region === "triangle" ? L : w;
  for (let x = 0; x < L; x++)
    for (let y = 0; y < rows; y++) {
      if (region === "lshape" && x >= Math.ceil(l / 2) && y >= Math.ceil(w / 2)) continue;
      if (region === "triangle") {
        // Staircase under the line from (0, l) to (l, 0): whole squares below it, halves on it.
        if (x + y < L - 1) cells.push({ x, y });
        else if (x + y === L - 1) cells.push({ x, y, half: true });
        continue;
      }
      cells.push({ x, y });
    }
  const whole = cells.filter((c) => !c.half).length;
  const halves = cells.length - whole;
  const area = whole + halves / 2;
  const s = 32;
  const ox = Math.round((SOLID_W - 7 * s) / 2);
  const oy = 210;
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy - y * s;
  return (
    <Stage testId="vis-count-squares">
      <Choice
        label="Shape"
        testId="area-region"
        value={region}
        onChange={(id) => {
          setRegion(id);
        }}
        options={[
          { id: "rectangle", text: "Rectangle" },
          { id: "lshape", text: "L-shape" },
          { id: "triangle", text: "Triangle" },
        ]}
      />
      <svg
        viewBox={`0 0 ${SOLID_W} ${SOLID_H}`}
        className="w-full max-w-[420px] h-auto"
        role="img"
        aria-label={`A ${region} covering ${area} squares.`}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={`v${i}`}
            x1={X(i)}
            y1={Y(0)}
            x2={X(i)}
            y2={Y(6)}
            stroke={v("adire")}
            strokeOpacity={0.25}
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line
            key={`h${i}`}
            x1={X(0)}
            y1={Y(i)}
            x2={X(7)}
            y2={Y(i)}
            stroke={v("adire")}
            strokeOpacity={0.25}
            strokeWidth={1}
          />
        ))}
        {cells.map((c, i) =>
          c.half ? (
            <polygon
              key={i}
              points={`${X(c.x)},${Y(c.y)} ${X(c.x + 1)},${Y(c.y)} ${X(c.x)},${Y(c.y + 1)}`}
              fill={v("leaf")}
              fillOpacity={0.7}
              stroke={v("ink")}
              strokeWidth={1}
            />
          ) : (
            <g key={i}>
              <rect
                x={X(c.x)}
                y={Y(c.y + 1)}
                width={s}
                height={s}
                fill={v("danfo")}
                fillOpacity={0.6}
                stroke={v("ink")}
                strokeWidth={1}
              />
              <SvgText x={X(c.x) + s / 2} y={Y(c.y) - s / 2 + 4} size={11}>
                {String(i + 1 - cells.slice(0, i).filter((q) => q.half).length)}
              </SvgText>
            </g>
          ),
        )}
      </svg>
      <Slider
        label={`Length: ${L} squares`}
        value={l}
        min={2}
        max={region === "triangle" ? 6 : 7}
        step={1}
        onChange={setL}
        testId="area-l"
        left="2"
        right="7"
      />
      {region !== "triangle" ? (
        <Slider
          label={`Width: ${w} squares`}
          value={w}
          min={2}
          max={6}
          step={1}
          onChange={setW}
          testId="area-w"
          left="2"
          right="6"
        />
      ) : null}
      <Readout
        testId="area-readout"
        rows={[
          ["Whole squares", String(whole)],
          ...(halves ? ([["Half squares", `${halves} halves = ${halves / 2}`]] as [string, string][]) : []),
          ["Area", `${area} squares${region === "rectangle" ? ` = ${l} × ${w}` : ""}`],
        ]}
      />
      <Note>
        Area is how many squares cover the shape. For a rectangle, count one row and multiply by the number of rows:
        length × width.
      </Note>
    </Stage>
  );
}

// ---------- Filling a measuring jug ----------

export function FillJugVisual() {
  const [ml, setMl] = useState(500);
  const top = 30;
  const bottom = 210;
  const h = bottom - top;
  const level = bottom - (ml / 1000) * h;
  return (
    <Stage testId="vis-fill-jug">
      <svg
        viewBox={`0 0 ${SOLID_W} ${SOLID_H}`}
        className="w-full max-w-[420px] h-auto"
        role="img"
        aria-label={`A measuring jug holding ${ml} millilitres.`}
      >
        <rect x={110} y={level} width={100} height={bottom - level} fill={v("adire")} fillOpacity={0.35} />
        <path
          d={`M110,${top - 10} L110,${bottom} L210,${bottom} L210,${top - 10}`}
          fill="none"
          stroke={v("ink")}
          strokeWidth={2.5}
        />
        {Array.from({ length: 11 }, (_, i) => {
          const y = bottom - (i / 10) * h;
          return (
            <g key={i}>
              <line x1={110} y1={y} x2={i % 5 === 0 ? 138 : 126} y2={y} stroke={v("ink")} strokeWidth={1.2} />
              {i % 2 === 0 ? (
                <SvgText x={100} y={y + 4} anchor="end" size={11}>
                  {`${i * 100}`}
                </SvgText>
              ) : null}
            </g>
          );
        })}
        <SvgText x={100} y={top - 14} anchor="end" size={11}>
          ml
        </SvgText>
        <line x1={210} y1={level} x2={236} y2={level} stroke={v("ankara")} strokeWidth={2} />
        <SvgText x={240} y={level + 4} anchor="start">{`${ml} ml`}</SvgText>
      </svg>
      <Slider
        label={`Pour in: ${ml} ml`}
        value={ml}
        min={0}
        max={1000}
        step={50}
        onChange={setMl}
        testId="jug-ml"
        left="Empty"
        right="1 litre"
      />
      <Readout
        testId="jug-readout"
        rows={[
          ["Millilitres", `${ml} ml`],
          ["Litres", `${ml} ÷ 1000 = ${ml / 1000} l`],
          ["Cubic centimetres", `${ml} cm³`],
        ]}
      />
      <Note>Read the level at eye height. 1000 ml make 1 litre, and 1 ml of water fills 1 cm³.</Note>
    </Stage>
  );
}
