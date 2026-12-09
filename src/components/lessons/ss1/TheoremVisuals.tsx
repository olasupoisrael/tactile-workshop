// src/components/lessons/ss1/TheoremVisuals.tsx
// Pictures for SSS 1 basic theorems: crossing lines, the angle sum of a
// triangle, squares on Pythagoras' triangle, isosceles triangles, polygon
// angles, congruence conditions, parallelograms, the mid-point theorem and
// equal intercepts. Points can be dragged or moved with sliders.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { onCircle, triangleFromAngles, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { divideLineFigure } from "@/lib/geometry/theorem-figures";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
const degOf = (p: P2) => (((Math.atan2(p[1], p[0]) * 180) / Math.PI) + 360) % 360;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const along = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// ---------- Two lines crossing ----------

export function CrossingLinesVisual() {
  const [a, setA] = useState(55);
  const fig = useMemo<PlaneFigure>(
    () => ({
      kind: "plane",
      frame: { min: [-1.45, -1.4], max: [1.45, 1.4] },
      points: { O: [0, 0], A: [1.35, 0], B: [-1.35, 0], C: onCircle(a, 1.35), D: onCircle(a + 180, 1.35) },
      segments: [
        { a: "A", b: "B" },
        { a: "C", b: "D" },
      ],
      angles: [
        { at: "O", a: "A", b: "C", label: `${a}°`, tone: "ankara" },
        { at: "O", a: "B", b: "D", label: `${a}°`, tone: "ankara" },
        { at: "O", a: "C", b: "B", label: `${180 - a}°`, tone: "leaf", radius: 22 },
        { at: "O", a: "D", b: "A", label: `${180 - a}°`, tone: "leaf", radius: 22 },
      ],
      nameDir: { O: 270 },
    }),
    [a],
  );
  return (
    <Stage testId="vis-crossing-lines">
      <PlaneCanvas
        fig={fig}
        height={260}
        label={`Two lines cross at O, making angles of ${a} and ${180 - a} degrees.`}
        testId="lines-svg"
        handles={[{ id: "C", at: fig.points.C, onDrag: (p) => setA(clamp(Math.round(degOf(p)), 10, 170)) }]}
      />
      <Slider label="Turn line CD" value={a} min={10} max={170} step={1} onChange={setA} testId="lines-a" />
      <Readout
        testId="lines-readout"
        rows={[
          ["On a straight line", `${a}° + ${180 - a}° = 180°`],
          ["Vertically opposite", `∠AOC = ∠BOD = ${a}°`],
          ["All round O", `${a} + ${180 - a} + ${a} + ${180 - a} = 360°`],
        ]}
      />
      <Note>Turn the line. Opposite angles stay equal, neighbours always make 180°, and all four make 360°.</Note>
    </Stage>
  );
}

// ---------- Angle sum and exterior angle ----------

export function TriangleSumVisual() {
  const [A, setA] = useState(55);
  const [B, setB] = useState(65);
  const [proof, setProof] = useState<"no" | "yes">("no");
  const C = 180 - A - B;
  const fig = useMemo<PlaneFigure>(() => {
    const t = triangleFromAngles(5, A, B);
    const show = proof === "yes";
    return {
      kind: "plane",
      points: { A: t.A, B: t.B, C: t.C, D: [7, 0], P: [t.C[0] - 2.2, t.C[1]], Q: [t.C[0] + 2.2, t.C[1]] },
      named: ["A", "B", "C", "D"],
      dots: ["A", "B", "C"],
      polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
      segments: [
        { a: "A", b: "B" },
        { a: "B", b: "C" },
        { a: "C", b: "A" },
        { a: "B", b: "D", dashed: true },
        ...(show ? [{ a: "P", b: "Q", dashed: true, tone: "adire" as const, parallel: 1 as const }] : []),
      ],
      angles: [
        { at: "A", a: "B", b: "C", label: `${A}°`, tone: "ankara" },
        { at: "B", a: "C", b: "A", label: `${B}°`, tone: "adire" },
        { at: "C", a: "A", b: "B", label: `${C}°`, tone: "laterite" },
        { at: "B", a: "D", b: "C", label: `${A + C}°`, tone: "leaf", radius: 24 },
        ...(show
          ? [
              { at: "C", a: "P", b: "A", label: `${A}°`, tone: "ankara" as const, radius: 22 },
              { at: "C", a: "B", b: "Q", label: `${B}°`, tone: "adire" as const, radius: 22 },
            ]
          : []),
      ],
    };
  }, [A, B, C, proof]);
  return (
    <Stage testId="vis-triangle-sum">
      <PlaneCanvas fig={fig} height={250} label={`Triangle with angles ${A}, ${B} and ${C} degrees. The exterior angle at B is ${A + C} degrees.`} testId="tri-svg" />
      <Slider label="Angle A" value={A} min={20} max={100} step={1} onChange={(n) => setA(Math.min(n, 160 - B))} testId="tri-a" />
      <Slider label="Angle B" value={B} min={20} max={100} step={1} onChange={(n) => setB(Math.min(n, 160 - A))} testId="tri-b" />
      <Choice
        label="Show why"
        testId="tri-proof"
        value={proof}
        onChange={setProof}
        options={[
          { id: "no", text: "The angles" },
          { id: "yes", text: "Why 180°?" },
        ]}
      />
      <Readout
        testId="tri-readout"
        rows={[
          ["A + B + C", `${A}° + ${B}° + ${C}° = 180°`],
          ["Exterior ∠CBD", `${A + C}° = ${A}° + ${C}°`],
        ]}
      />
      <Note>
        {proof === "yes"
          ? "Draw a line through C parallel to AB. Alternate angles copy A and B up to C, and the three angles at C sit on a straight line: 180°."
          : "Change the angles. They always add to 180°, and the outside angle at B equals the two inside angles opposite it."}
      </Note>
    </Stage>
  );
}

// ---------- Pythagoras: squares on the sides ----------

export function PythagorasSquaresVisual() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const fig = useMemo<PlaneFigure>(
    () => ({
      kind: "plane",
      points: {
        B: [0, 0],
        A: [0, a],
        C: [b, 0],
        s1: [-a, 0],
        s2: [-a, a],
        t1: [b, -b],
        t2: [0, -b],
        u1: [b + a, b],
        u2: [a, a + b],
      },
      named: ["A", "B", "C"],
      dots: ["A", "B", "C"],
      polygons: [
        { pts: ["B", "A", "s2", "s1"], tone: "leaf" },
        { pts: ["B", "C", "t1", "t2"], tone: "adire" },
        { pts: ["A", "C", "u1", "u2"], tone: "ankara" },
      ],
      segments: [
        { a: "A", b: "B", label: `${a}` },
        { a: "B", b: "C", label: `${b}`, side: -1 },
        { a: "A", b: "C" },
        { a: "A", b: "s2" },
        { a: "s2", b: "s1" },
        { a: "s1", b: "B" },
        { a: "C", b: "t1" },
        { a: "t1", b: "t2" },
        { a: "t2", b: "B" },
        { a: "C", b: "u1" },
        { a: "u1", b: "u2" },
        { a: "u2", b: "A" },
      ],
      angles: [{ at: "B", a: "C", b: "A", right: true }],
      notes: [
        { at: [-a / 2, a / 2], text: `${a * a}` },
        { at: [b / 2, -b / 2], text: `${b * b}` },
        { at: [(b + a) / 2, (a + b) / 2], text: `${a * a + b * b}` },
      ],
      nameDir: { B: 225 },
    }),
    [a, b],
  );
  const c = Math.sqrt(a * a + b * b);
  return (
    <Stage testId="vis-pythagoras">
      <PlaneCanvas fig={fig} height={280} label={`Right-angled triangle with sides ${a} and ${b}. Squares on the sides have areas ${a * a}, ${b * b} and ${a * a + b * b}.`} testId="pyth-svg" />
      <Slider label="Side AB" value={a} min={1} max={8} step={1} onChange={setA} testId="pyth-a" />
      <Slider label="Side BC" value={b} min={1} max={8} step={1} onChange={setB} testId="pyth-b" />
      <Readout
        testId="pyth-readout"
        rows={[
          ["Small squares", `${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}`],
          ["Big square", `AC² = ${a * a + b * b}, so AC = ${Number.isInteger(c) ? c : f1(c)}`],
        ]}
      />
      <Note>The two smaller squares together have exactly the area of the square on the longest side. Try 3 and 4, then 6 and 8.</Note>
    </Stage>
  );
}

// ---------- Isosceles and equilateral ----------

export function IsoscelesVisual() {
  const [apex, setApex] = useState(40);
  const base = (180 - apex) / 2;
  const fig = useMemo<PlaneFigure>(() => {
    const h = 1 / Math.tan((apex * Math.PI) / 360);
    return {
      kind: "plane",
      points: { P: [0, h], Q: [-1, 0], R: [1, 0], M: [0, 0] },
      named: ["P", "Q", "R"],
      dots: ["P", "Q", "R"],
      polygons: [{ pts: ["P", "Q", "R"], tone: "danfo" }],
      segments: [
        { a: "P", b: "Q", ticks: 1 },
        { a: "P", b: "R", ticks: 1 },
        { a: "Q", b: "R", ticks: apex === 60 ? 1 : undefined },
        { a: "P", b: "M", dashed: true, tone: "leaf" },
      ],
      angles: [
        { at: "P", a: "Q", b: "R", label: `${apex}°`, tone: "adire" },
        { at: "Q", a: "R", b: "P", label: `${base}°`, tone: "ankara" },
        { at: "R", a: "P", b: "Q", label: `${base}°`, tone: "ankara" },
      ],
    };
  }, [apex, base]);
  return (
    <Stage testId="vis-isosceles">
      <PlaneCanvas fig={fig} height={260} label={`Isosceles triangle with apex angle ${apex} degrees and base angles ${base} degrees each.`} testId="iso-svg" />
      <Slider label="Angle at the top" value={apex} min={20} max={150} step={2} onChange={setApex} testId="iso-apex" />
      <Choice
        label="Shape"
        testId="iso-kind"
        value={apex === 60 ? "eq" : "iso"}
        onChange={(k) => setApex(k === "eq" ? 60 : 40)}
        options={[
          { id: "iso", text: "Isosceles" },
          { id: "eq", text: "Equilateral" },
        ]}
      />
      <Readout
        testId="iso-readout"
        rows={[
          ["Base angles", `${base}° and ${base}°`],
          ["Check", `${apex}° + ${base}° + ${base}° = 180°`],
        ]}
      />
      <Note>Fold along the dashed line: the two halves fit exactly, so the base angles are equal. With all sides equal, every angle is 60°.</Note>
    </Stage>
  );
}

// ---------- Polygon angles ----------

export function PolygonAnglesVisual() {
  const [n, setN] = useState(6);
  const [mode, setMode] = useState<"in" | "out">("in");
  const sum = (n - 2) * 180;
  const fig = useMemo<PlaneFigure>(() => {
    const pts: Record<string, P2> = {};
    const keys: string[] = [];
    for (let i = 0; i < n; i++) {
      pts[`V${i}`] = onCircle(-90 - 180 / n + (360 * i) / n);
      keys.push(`V${i}`);
    }
    const out = mode === "out";
    for (let i = 0; i < n; i++) pts[`E${i}`] = along(pts[keys[(i + n - 1) % n]], pts[keys[i]], 1.55);
    return {
      kind: "plane",
      frame: { min: [-1.5, -1.5], max: [1.5, 1.5] },
      points: pts,
      named: [],
      dots: keys,
      polygons: out
        ? [{ pts: keys, tone: "danfo" }]
        : keys.slice(1, -1).map((k, i) => ({ pts: ["V0", k, keys[i + 2]], tone: i % 2 === 0 ? ("danfo" as const) : ("leaf" as const) })),
      segments: [
        ...keys.map((k, i) => ({ a: k, b: keys[(i + 1) % n] })),
        ...(out ? keys.map((k, i) => ({ a: k, b: `E${i}`, dashed: true })) : keys.slice(2, -1).map((k) => ({ a: "V0", b: k, dashed: true }))),
      ],
      angles: out
        ? keys.map((k, i) => ({ at: k, a: `E${i}`, b: keys[(i + 1) % n], tone: "ankara" as const, label: i === 0 ? `${f1(360 / n).replace(".0", "")}°` : undefined, radius: 13 }))
        : [],
    };
  }, [mode, n]);
  const each = sum / n;
  return (
    <Stage testId="vis-polygon">
      <PlaneCanvas fig={fig} height={260} label={`A regular polygon with ${n} sides.`} testId="poly-svg" />
      <Slider label="Number of sides" value={n} min={3} max={12} step={1} onChange={setN} testId="poly-n" />
      <Choice
        label="Inside or outside"
        testId="poly-mode"
        value={mode}
        onChange={setMode}
        options={[
          { id: "in", text: "Cut into triangles" },
          { id: "out", text: "Walk round outside" },
        ]}
      />
      <Readout
        testId="poly-readout"
        rows={
          mode === "in"
            ? [
                ["Triangles", `${n} − 2 = ${n - 2}`],
                ["Sum of inside angles", `${n - 2} × 180° = ${sum}°`],
                ["Each (regular)", `${sum}° ÷ ${n} = ${f1(each).replace(".0", "")}°`],
              ]
            : [
                ["Outside angles add to", "360° (one full turn)"],
                ["Each (regular)", `360° ÷ ${n} = ${f1(360 / n).replace(".0", "")}°`],
              ]
        }
      />
      <Note>
        {mode === "in"
          ? "From one corner, the diagonals cut the shape into (n − 2) triangles, each worth 180°."
          : "Walk round the edge: at each corner you turn through the outside angle. One lap is one full turn, 360°."}
      </Note>
    </Stage>
  );
}

// ---------- Congruence conditions ----------

type Cond = "SSS" | "SAS" | "ASA" | "RHS" | "AAA";

export function CongruenceVisual() {
  const [cond, setCond] = useState<Cond>("SAS");
  const fig = useMemo<PlaneFigure>(() => {
    const right = cond === "RHS";
    const T: Record<string, P2> = right ? { A: [0, 0], B: [2.8, 0], C: [0, 2] } : { A: [0, 0], B: [3, 0], C: [1, 2] };
    const k = cond === "AAA" ? 1.35 : 1;
    // Second triangle: mirror image, so learners see that turning or flipping doesn't matter.
    const mirror = (p: P2): P2 => [7.8 - p[0] * k, p[1] * k];
    const pts: Record<string, P2> = { ...T, P: mirror(T.A), Q: mirror(T.B), R: mirror(T.C) };
    type S = NonNullable<PlaneFigure["segments"]>[number];
    type G = NonNullable<PlaneFigure["angles"]>[number];
    const sides: Record<string, [1 | 2 | 3 | undefined, 1 | 2 | 3 | undefined, 1 | 2 | 3 | undefined]> = {
      SSS: [1, 2, 3],
      SAS: [1, 2, undefined],
      ASA: [1, undefined, undefined],
      RHS: [undefined, undefined, 2],
      AAA: [undefined, undefined, undefined],
    };
    const [tAB, tAC, tBC] = sides[cond];
    const segs: S[] = [
      { a: "A", b: "B", ticks: tAB },
      { a: "A", b: "C", ticks: tAC },
      { a: "B", b: "C", ticks: tBC },
      { a: "P", b: "Q", ticks: tAB },
      { a: "P", b: "R", ticks: tAC },
      { a: "Q", b: "R", ticks: tBC },
    ];
    const angs: G[] = [];
    const both = (g: Omit<G, "at" | "a" | "b">, x: [string, string, string], y: [string, string, string]) => {
      angs.push({ ...g, at: x[0], a: x[1], b: x[2] }, { ...g, at: y[0], a: y[2], b: y[1] });
    };
    if (cond === "SAS") both({ tone: "ankara" }, ["A", "B", "C"], ["P", "Q", "R"]);
    if (cond === "ASA" || cond === "AAA") {
      both({ tone: "ankara" }, ["A", "B", "C"], ["P", "Q", "R"]);
      both({ tone: "adire" }, ["B", "C", "A"], ["Q", "R", "P"]);
    }
    if (cond === "AAA") both({ tone: "leaf" }, ["C", "A", "B"], ["R", "P", "Q"]);
    if (right) both({ right: true }, ["A", "B", "C"], ["P", "Q", "R"]);
    return {
      kind: "plane",
      points: pts,
      polygons: [
        { pts: ["A", "B", "C"], tone: "danfo" },
        { pts: ["P", "Q", "R"], tone: "danfo" },
      ],
      segments: segs,
      angles: angs,
    };
  }, [cond]);
  const notes: Record<Cond, string> = {
    SSS: "Three sides equal: only one triangle can be built, so they are congruent.",
    SAS: "Two sides and the angle BETWEEN them: congruent.",
    ASA: "Two angles and the side between them: congruent.",
    RHS: "Right angle, hypotenuse and one other side: congruent.",
    AAA: "Same three angles but different sizes: similar, NOT congruent.",
  };
  return (
    <Stage testId="vis-congruence">
      <Choice
        label="Condition"
        testId="cong"
        value={cond}
        onChange={setCond}
        options={(["SSS", "SAS", "ASA", "RHS", "AAA"] as const).map((c) => ({ id: c, text: c }))}
      />
      <PlaneCanvas fig={fig} height={220} label={`Two triangles marked for ${cond}. ${notes[cond]}`} testId="cong-svg" />
      <Note>{notes[cond]} Matching marks show the equal parts; the second triangle is flipped, which doesn&apos;t matter.</Note>
    </Stage>
  );
}

// ---------- Parallelogram ----------

export function ParallelogramVisual() {
  const [theta, setTheta] = useState(65);
  const [mode, setMode] = useState<"sides" | "diag">("sides");
  const w = 4;
  const s = 2.6;
  const fig = useMemo<PlaneFigure>(() => {
    const D = onCircle(theta, s);
    const C: P2 = [w + D[0], D[1]];
    const O = along([0, 0], C, 0.5);
    const diag = mode === "diag";
    return {
      kind: "plane",
      frame: { min: [-1.3, -0.5], max: [w + 1.3, 2.9] },
      points: { A: [0, 0], B: [w, 0], C, D, O },
      named: diag ? ["A", "B", "C", "D", "O"] : ["A", "B", "C", "D"],
      dots: diag ? ["A", "B", "C", "D", "O"] : ["A", "B", "C", "D"],
      polygons: [{ pts: ["A", "B", "C", "D"], tone: "danfo" }],
      segments: diag
        ? [
            { a: "A", b: "B" },
            { a: "B", b: "C" },
            { a: "C", b: "D" },
            { a: "D", b: "A" },
            { a: "A", b: "O", ticks: 1, tone: "ankara" },
            { a: "O", b: "C", ticks: 1, tone: "ankara" },
            { a: "B", b: "O", ticks: 2, tone: "adire" },
            { a: "O", b: "D", ticks: 2, tone: "adire" },
          ]
        : [
            { a: "A", b: "B", ticks: 1, parallel: 1 },
            { a: "D", b: "C", ticks: 1, parallel: 1 },
            { a: "B", b: "C", ticks: 2, parallel: 2 },
            { a: "A", b: "D", ticks: 2, parallel: 2 },
          ],
      angles: diag
        ? []
        : [
            { at: "A", a: "B", b: "D", label: `${theta}°`, tone: "ankara" },
            { at: "C", a: "D", b: "B", label: `${theta}°`, tone: "ankara" },
            { at: "B", a: "C", b: "A", label: `${180 - theta}°`, tone: "adire" },
            { at: "D", a: "A", b: "C", label: `${180 - theta}°`, tone: "adire" },
          ],
      nameDir: { O: 270 },
    };
  }, [mode, theta]);
  const C: P2 = [w + s * Math.cos((theta * Math.PI) / 180), s * Math.sin((theta * Math.PI) / 180)];
  const ac = Math.hypot(C[0], C[1]);
  const bd = Math.hypot(w - s * Math.cos((theta * Math.PI) / 180), s * Math.sin((theta * Math.PI) / 180));
  return (
    <Stage testId="vis-parallelogram">
      <PlaneCanvas
        fig={fig}
        height={230}
        label={`Parallelogram ABCD with angle A = ${theta} degrees.`}
        testId="para-svg"
        handles={[{ id: "D", at: fig.points.D, onDrag: (p) => setTheta(clamp(Math.round(degOf(p)), 35, 145)) }]}
      />
      <Slider label="Lean the parallelogram" value={theta} min={35} max={145} step={1} onChange={setTheta} testId="para-theta" />
      <Choice
        label="What to show"
        testId="para-mode"
        value={mode}
        onChange={setMode}
        options={[
          { id: "sides", text: "Sides and angles" },
          { id: "diag", text: "Diagonals" },
        ]}
      />
      <Readout
        testId="para-readout"
        rows={
          mode === "sides"
            ? [
                ["Opposite sides", "AB = DC = 4 cm, AD = BC = 2.6 cm"],
                ["Opposite angles", `∠A = ∠C = ${theta}°, ∠B = ∠D = ${180 - theta}°`],
                ["Next-door angles", `${theta}° + ${180 - theta}° = 180°`],
              ]
            : [
                ["AO = OC", `${f1(ac / 2)} cm each (AC = ${f1(ac)} cm)`],
                ["BO = OD", `${f1(bd / 2)} cm each (BD = ${f1(bd)} cm)`],
              ]
        }
      />
      <Note>
        {mode === "sides"
          ? "Drag D. A diagonal cuts it into two congruent triangles, so opposite sides and opposite angles are equal."
          : "The diagonals cut each other in half. They are only equal in a rectangle."}
      </Note>
    </Stage>
  );
}

// ---------- Mid-point theorem ----------

export function MidpointVisual() {
  const [A, setA] = useState<P2>([2.2, 3.4]);
  const bc = 8;
  const fig = useMemo<PlaneFigure>(
    () => ({
      kind: "plane",
      frame: { min: [-1.6, -0.6], max: [9.6, 5.6] },
      points: { A, B: [0, 0], C: [bc, 0], M: along(A, [0, 0], 0.5), N: along(A, [bc, 0], 0.5) },
      polygons: [
        { pts: ["A", "B", "C"], tone: "danfo" },
        { pts: ["A", "M", "N"], tone: "ankara" },
      ],
      segments: [
        { a: "A", b: "M", ticks: 1 },
        { a: "M", b: "B", ticks: 1 },
        { a: "A", b: "N", ticks: 2 },
        { a: "N", b: "C", ticks: 2 },
        { a: "B", b: "C", label: `${bc} cm`, parallel: 1 },
        { a: "M", b: "N", label: `${bc / 2} cm`, tone: "ankara", parallel: 1 },
      ],
      nameDir: { M: 180, N: 0 },
    }),
    [A],
  );
  return (
    <Stage testId="vis-midpoint">
      <PlaneCanvas
        fig={fig}
        height={240}
        label="Triangle ABC with M and N the mid-points of AB and AC. MN is parallel to BC and half its length."
        testId="mid-svg"
        handles={[{ id: "A", at: A, onDrag: (p) => setA([clamp(p[0], -1, 9), clamp(p[1], 1.2, 5.2)]) }]}
      />
      <Slider label="Move A" value={A[0]} min={-1} max={9} step={0.1} onChange={(x) => setA([x, A[1]])} testId="mid-a" />
      <Readout
        testId="mid-readout"
        rows={[
          ["BC", `${bc} cm`],
          ["MN", `${bc / 2} cm, parallel to BC`],
        ]}
      />
      <Note>Drag A anywhere. MN always stays parallel to BC and exactly half as long: the small triangle AMN is the big one at half size.</Note>
    </Stage>
  );
}

// ---------- Equal intercepts ----------

export function EqualInterceptsVisual() {
  const [mode, setMode] = useState<"gaps" | "split">("gaps");
  const [lean, setLean] = useState(1.2);
  const [parts, setParts] = useState(5);
  const gaps = useMemo<PlaneFigure>(() => {
    const pts: Record<string, P2> = {};
    const ys = [3, 2, 1, 0];
    ys.forEach((y, i) => {
      pts[`L${i}`] = [-0.5, y];
      pts[`R${i}`] = [6.5, y];
      pts[`A${i}`] = [1 + (0.3 * (3 - y)) / 3, y];
      pts[`B${i}`] = [3 + (lean * (3 - y)) / 3, y];
    });
    return {
      kind: "plane",
      frame: { min: [-0.6, -0.4], max: [6.6, 3.4] },
      points: pts,
      named: [],
      dots: ["A0", "A1", "A2", "A3", "B0", "B1", "B2", "B3"],
      segments: [
        ...[0, 1, 2, 3].map((i) => ({ a: `L${i}`, b: `R${i}`, parallel: 1 as const })),
        ...[0, 1, 2].map((i) => ({ a: `A${i}`, b: `A${i + 1}`, ticks: 1 as const, tone: "adire" as const })),
        ...[0, 1, 2].map((i) => ({ a: `B${i}`, b: `B${i + 1}`, ticks: 2 as const, tone: "ankara" as const })),
      ],
    };
  }, [lean]);
  const fig = mode === "gaps" ? gaps : divideLineFigure(parts, "AB");
  const seg = Math.hypot(lean / 3, 1);
  return (
    <Stage testId="vis-intercepts">
      <Choice
        label="What to show"
        testId="int-mode"
        value={mode}
        onChange={setMode}
        options={[
          { id: "gaps", text: "Equal gaps" },
          { id: "split", text: "Split a line" },
        ]}
      />
      <PlaneCanvas fig={fig} height={220} label={mode === "gaps" ? "Four equally spaced parallel lines cut two slanting lines into equal pieces." : `Line AB split into ${parts} equal parts.`} testId="int-svg" />
      {mode === "gaps" ? (
        <>
          <Slider label="Lean the orange line" value={lean} min={-2.5} max={3} step={0.1} onChange={setLean} testId="int-lean" />
          <Readout testId="int-readout" rows={[["Each orange piece", `${f1(seg)} units (all three equal)`]]} />
          <Note>Equally spaced parallel lines cut ANY slanting line into equal pieces, even though the pieces differ from line to line.</Note>
        </>
      ) : (
        <>
          <Slider label="Number of equal parts" value={parts} min={2} max={8} step={1} onChange={setParts} testId="int-parts" />
          <Note>Step off equal lengths along a slanting line, join the last mark to B, then draw parallels through the other marks. AB is split into equal parts.</Note>
        </>
      )}
    </Stage>
  );
}
