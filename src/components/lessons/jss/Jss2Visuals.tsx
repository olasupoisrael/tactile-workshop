// src/components/lessons/jss/Jss2Visuals.tsx
// Pictures for JSS 2: a journey on a distance-time graph, reading a conversion
// graph, fitting tiles round a point, and drawing a room to scale.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { onCircle, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

type Curve = NonNullable<PlaneFigure["curves"]>[number];

const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(".0", "");

/** First-quarter axes with a light grid and tick numbers. xs/ys are tick values in drawing units. */
function axes(
  xMax: number,
  yMax: number,
  xTicks: { at: number; text: string }[],
  yTicks: { at: number; text: string }[],
  xName: string,
  yName: string,
) {
  const curves: Curve[] = [];
  for (const t of xTicks)
    curves.push({
      pts: [
        [t.at, 0],
        [t.at, yMax],
      ],
      tone: "adire",
      width: 0.4,
    });
  for (const t of yTicks)
    curves.push({
      pts: [
        [0, t.at],
        [xMax, t.at],
      ],
      tone: "adire",
      width: 0.4,
    });
  const notes = [
    ...xTicks.map((t) => ({ at: [t.at, -0.35] as P2, text: t.text })),
    ...yTicks.map((t) => ({ at: [-0.45, t.at] as P2, text: t.text })),
    { at: [xMax - 0.2, -0.8] as P2, text: xName },
    { at: [0.9, yMax + 0.45] as P2, text: yName },
  ];
  return {
    points: { O: [0, 0] as P2, XE: [xMax + 0.3, 0] as P2, YE: [0, yMax + 0.3] as P2 },
    segments: [
      { a: "O", b: "XE", arrow: true },
      { a: "O", b: "YE", arrow: true },
    ],
    curves,
    notes,
  };
}

// ---------- Distance-time graph ----------

export function DistanceTimeVisual() {
  const [speed, setSpeed] = useState(6);
  const [t, setT] = useState(1);
  // Out for 2 h, rest 1 h, back home in 2 h.
  const far = 2 * speed;
  const back = far / 2;
  const dAt = (x: number) => (x <= 2 ? speed * x : x <= 3 ? far : Math.max(0, far - back * (x - 3)));
  const part =
    t < 2
      ? `Going: ${speed} km every hour`
      : t < 3
        ? "Resting: distance stays the same"
        : `Coming back: ${f1(back)} km every hour`;
  const k = 4; // km per drawing unit up the page
  const hereY = dAt(t) / k;
  const fig = useMemo((): PlaneFigure => {
    const ax = axes(
      5,
      4.5,
      [1, 2, 3, 4, 5].map((h) => ({ at: h, text: String(h) })),
      [4, 8, 12, 16].map((d) => ({ at: d / k, text: String(d) })),
      "time (h)",
      "distance (km)",
    );
    const graph: P2[] = [
      [0, 0],
      [2, far / k],
      [3, far / k],
      [5, 0],
    ];
    const here: P2 = [t, hereY];
    return {
      kind: "plane",
      frame: { min: [-1, -1.1], max: [5.6, 5.1] },
      points: { ...ax.points, X: here, XB: [t, 0], XL: [0, here[1]] },
      named: [],
      dots: ["X"],
      segments: [
        ...ax.segments,
        { a: "XB", b: "X", dashed: true, tone: "ankara" },
        { a: "X", b: "XL", dashed: true, tone: "ankara" },
      ],
      curves: [...ax.curves, { pts: graph, tone: "danfo", width: 3 }],
      notes: ax.notes,
    };
  }, [t, far, hereY]);
  return (
    <Stage testId="vis-distance-time">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`Distance-time graph of a trip out at ${speed} km per hour, a rest, and the trip home.`}
        testId="distance-time-svg"
      />
      <Slider
        label={`Time: ${f1(t)} h`}
        value={t}
        min={0}
        max={5}
        step={0.25}
        onChange={setT}
        testId="dt-t"
        left="0 h"
        right="5 h"
      />
      <Slider
        label={`Speed going out: ${speed} km/h`}
        value={speed}
        min={2}
        max={8}
        step={1}
        onChange={setSpeed}
        testId="dt-speed"
        left="Slow"
        right="Fast"
      />
      <Readout
        testId="dt-readout"
        rows={[
          ["Distance from home", `${f1(dAt(t))} km`],
          ["What is happening", part],
        ]}
      />
      <Note>Steeper line = faster. A flat line means stopped. A line coming down means going back towards home.</Note>
    </Stage>
  );
}

// ---------- Conversion graph ----------

export function ConversionGraphVisual() {
  const [km, setKm] = useState(40);
  const miles = (km * 5) / 8;
  const fig = useMemo((): PlaneFigure => {
    const ax = axes(
      8,
      5.5,
      [2, 4, 6, 8].map((x) => ({ at: x, text: String(x * 10) })),
      [1, 2, 3, 4, 5].map((y) => ({ at: y, text: String(y * 10) })),
      "km",
      "miles",
    );
    const here: P2 = [km / 10, miles / 10];
    return {
      kind: "plane",
      frame: { min: [-1, -1.1], max: [8.6, 6.1] },
      points: { ...ax.points, X: here, XB: [here[0], 0], XL: [0, here[1]] },
      named: [],
      dots: ["X"],
      segments: [
        ...ax.segments,
        { a: "XB", b: "X", dashed: true, tone: "ankara", arrow: true },
        { a: "X", b: "XL", dashed: true, tone: "ankara", arrow: true },
      ],
      curves: [
        ...ax.curves,
        {
          pts: [
            [0, 0],
            [8, 5],
          ],
          tone: "danfo",
          width: 3,
        },
      ],
      notes: ax.notes,
    };
  }, [km, miles]);
  return (
    <Stage testId="vis-conversion-graph">
      <PlaneCanvas
        fig={fig}
        height={240}
        label={`Conversion graph: ${km} km is ${f1(miles)} miles.`}
        testId="conversion-svg"
      />
      <Slider
        label={`Kilometres: ${km}`}
        value={km}
        min={0}
        max={80}
        step={4}
        onChange={setKm}
        testId="conv-km"
        left="0"
        right="80"
      />
      <Readout
        testId="conv-readout"
        rows={[
          ["Go up from", `${km} km`],
          ["Read across", `${f1(miles)} miles`],
        ]}
      />
      <Note>
        8 km = 5 miles, so plot (0, 0) and (80, 50) and join them. Go up from one scale to the line, then across to the
        other.
      </Note>
    </Stage>
  );
}

// ---------- Tiles round a point ----------

type Tile = "3" | "4" | "5" | "6";

export function TessellateVisual() {
  const [n, setN] = useState<Tile>("6");
  const sides = Number(n);
  const interior = ((sides - 2) * 180) / sides;
  const fit = Math.floor(360 / interior + 1e-9);
  const gap = 360 - fit * interior;
  const fig = useMemo((): PlaneFigure => {
    const points: Record<string, P2> = { O: [0, 0] };
    const polygons: { pts: string[]; tone: "danfo" | "leaf" | "ankara" }[] = [];
    const tones = ["danfo", "leaf", "ankara"] as const;
    const edges: { a: string; b: string }[] = [];
    for (let k = 0; k < fit; k++) {
      // Polygon with one corner at O, its two sides leaving O at angles a0 and a0 + interior.
      const a0 = k * interior;
      const names = ["O"];
      let p: P2 = [0, 0];
      let dir = a0;
      for (let i = 1; i < sides; i++) {
        p = [p[0] + Math.cos((dir * Math.PI) / 180), p[1] + Math.sin((dir * Math.PI) / 180)];
        const nm = `T${k}_${i}`;
        points[nm] = p;
        names.push(nm);
        dir += 180 - interior;
      }
      polygons.push({ pts: names, tone: tones[k % 3] });
      names.forEach((a, i) => edges.push({ a, b: names[(i + 1) % names.length] }));
    }
    const notes = gap > 0.5 ? [{ at: onCircle(360 - gap / 2, 1.6), text: `gap ${f1(gap)}°` }] : [];
    return {
      kind: "plane",
      frame: { min: [-2.1, -2.1], max: [2.1, 2.1] },
      points,
      named: [],
      dots: ["O"],
      polygons,
      segments: edges,
      notes,
    };
  }, [sides, interior, fit, gap]);
  return (
    <Stage testId="vis-tessellate">
      <Choice
        label="Tile shape"
        testId="tile"
        value={n}
        onChange={setN}
        options={[
          { id: "3", text: "Triangle" },
          { id: "4", text: "Square" },
          { id: "5", text: "Pentagon" },
          { id: "6", text: "Hexagon" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={230}
        label={`${fit} regular ${sides}-sided tiles round a point${gap > 0.5 ? `, leaving a gap of ${f1(gap)} degrees` : ", fitting exactly"}.`}
        testId="tessellate-svg"
      />
      <Readout
        testId="tile-readout"
        rows={[
          ["Each corner", `${f1(interior)}°`],
          ["Tiles round the point", `${fit} × ${f1(interior)}° = ${f1(fit * interior)}°`],
          ["Fits with no gap?", gap > 0.5 ? `No, ${f1(gap)}° left over` : "Yes, exactly 360°"],
        ]}
      />
      <Note>Tiles cover a floor with no gaps only if their corners round a point add up to exactly 360°.</Note>
    </Stage>
  );
}

// ---------- Drawing a room to scale ----------

type Scale = "1" | "2" | "4";

export function ScaleDrawingVisual() {
  const [s, setS] = useState<Scale>("2");
  const [len, setLen] = useState(12);
  const per = Number(s); // metres per cm
  const wid = 8;
  const dl = len / per;
  const dw = wid / per;
  const fig = useMemo((): PlaneFigure => {
    const curves: Curve[] = [];
    for (let x = 0; x <= 12; x++)
      curves.push({
        pts: [
          [x, 0],
          [x, 8],
        ],
        tone: "adire",
        width: 0.35,
      });
    for (let y = 0; y <= 8; y++)
      curves.push({
        pts: [
          [0, y],
          [12, y],
        ],
        tone: "adire",
        width: 0.35,
      });
    return {
      kind: "plane",
      frame: { min: [-0.6, -1.2], max: [12.6, 8.6] },
      points: { A: [0, 0], B: [dl, 0], C: [dl, dw], D: [0, dw] },
      named: [],
      dots: [],
      curves,
      polygons: [{ pts: ["A", "B", "C", "D"], tone: "danfo" }],
      segments: [
        { a: "A", b: "B", label: `${f1(dl)} cm` },
        { a: "B", b: "C", label: `${f1(dw)} cm` },
      ],
      notes: [{ at: [10.5, 8.35], text: "1 square = 1 cm" }],
    };
  }, [dl, dw]);
  return (
    <Stage testId="vis-scale-drawing">
      <Choice
        label="Scale"
        testId="scale"
        value={s}
        onChange={setS}
        options={[
          { id: "1", text: "1 cm : 1 m" },
          { id: "2", text: "1 cm : 2 m" },
          { id: "4", text: "1 cm : 4 m" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={230}
        label={`A room ${len} m by ${wid} m drawn ${f1(dl)} cm by ${f1(dw)} cm.`}
        testId="scale-svg"
      />
      <Slider
        label={`Real room length: ${len} m`}
        value={len}
        min={4}
        max={12}
        step={2}
        onChange={setLen}
        testId="scale-len"
        left="4 m"
        right="12 m"
      />
      <Readout
        testId="scale-readout"
        rows={[
          ["Real room", `${len} m by ${wid} m`],
          ["Divide each by", `${per}`],
          ["On paper", `${f1(dl)} cm by ${f1(dw)} cm`],
          ["As a ratio", `1 : ${per * 100}`],
        ]}
      />
      <Note>
        Every length is divided by the same number, so the shape stays the same. Maps work the same way, e.g. 1 cm : 5
        km.
      </Note>
    </Stage>
  );
}
