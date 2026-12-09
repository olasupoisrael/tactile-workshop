// src/components/lessons/ss3/CoordVisuals.tsx
// Pictures for SSS 3 coordinate geometry and the straight line: moving a point
// round the quadrants, plotting y = mx + c, distance as Pythagoras, the
// mid-point as an average, gradient as rise over run, parallel and
// perpendicular gradients, and the equation through a point or two points.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { coordFigure } from "@/lib/geometry/coord-figures";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

const s = (n: number) => (Math.round(n * 100) / 100).toString().replace("-", "−");
const pt = (x: number, y: number) => `(${s(x)}, ${s(y)})`;
const lin = (m: number, c: number) => {
  const mx = m === 0 ? "" : m === 1 ? "x" : m === -1 ? "−x" : `${s(m)}x`;
  if (!mx) return s(c);
  return c === 0 ? mx : `${mx} ${c > 0 ? "+" : "−"} ${s(Math.abs(c))}`;
};
const H = 250;

// ---------- The four quadrants ----------

export function CoordPlaneVisual() {
  const [x, setX] = useState(3);
  const [y, setY] = useState(2);
  const q = x === 0 || y === 0 ? "on an axis" : x > 0 ? (y > 0 ? "I" : "IV") : y > 0 ? "II" : "III";
  const fig = useMemo(
    () =>
      coordFigure({
        quadrants: true,
        min: 5,
        points: [{ name: "P", at: [x, y], tag: pt(x, y) }],
        segments: [],
        alt: `P${pt(x, y)}.`,
      }),
    [x, y],
  );
  return (
    <Stage testId="vis-coord-plane">
      <PlaneCanvas fig={fig} height={H} label={`The point P${pt(x, y)} in quadrant ${q}.`} testId="cp-svg" />
      <Slider label="x (across)" value={x} min={-5} max={5} step={1} onChange={setX} testId="cp-x" />
      <Slider label="y (up)" value={y} min={-5} max={5} step={1} onChange={setY} testId="cp-y" />
      <Readout
        testId="cp-readout"
        rows={[
          ["P", pt(x, y)],
          ["Quadrant", q],
          ["Signs", `x ${x > 0 ? "+" : x < 0 ? "−" : "0"}, y ${y > 0 ? "+" : y < 0 ? "−" : "0"}`],
        ]}
      />
      <Note>Go across first (x), then up or down (y). Quadrants are numbered anticlockwise from the top right.</Note>
    </Stage>
  );
}

// ---------- Plotting y = mx + c ----------

export function LinePlotVisual() {
  const [m, setM] = useState(2);
  const [c, setC] = useState(-1);
  const xs = [-2, -1, 0, 1, 2];
  const fig = useMemo(
    () =>
      coordFigure({
        min: 6,
        lines: [{ m, c }],
        points: xs
          .filter((x) => Math.abs(m * x + c) <= 6)
          .map((x) => ({ name: `p${x + 2}`, at: [x, m * x + c] as [number, number], tag: "" })),
        alt: `The line y = ${lin(m, c)}.`,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [m, c],
  );
  return (
    <Stage testId="vis-line-plot">
      <PlaneCanvas
        fig={{ ...fig, notes: fig.notes?.filter((n) => !/^p\d/.test(n.text)) }}
        height={H}
        label={`The line y = ${lin(m, c)}.`}
        testId="lp-svg"
      />
      <Slider label="Gradient, m" value={m} min={-3} max={3} step={0.5} onChange={setM} testId="lp-m" />
      <Slider label="y-intercept, c" value={c} min={-4} max={4} step={1} onChange={setC} testId="lp-c" />
      <Readout
        testId="lp-readout"
        rows={[
          ["Equation", `y = ${lin(m, c)}`],
          ["x", xs.map(s).join("   ")],
          ["y", xs.map((x) => s(m * x + c)).join("   ")],
        ]}
      />
      <Note>Each step of 1 in x adds m to y, so the points lie on a straight line. It crosses the y-axis at c.</Note>
    </Stage>
  );
}

// ---------- Distance: Pythagoras on the grid ----------

export function DistanceVisual() {
  const [bx, setBx] = useState(4);
  const [by, setBy] = useState(3);
  const A: [number, number] = [-2, -1];
  const dx = bx - A[0];
  const dy = by - A[1];
  const fig = useMemo(
    () =>
      coordFigure({
        min: 5,
        points: [
          { name: "A", at: A, tag: pt(...A) },
          { name: "B", at: [bx, by], tag: pt(bx, by) },
        ],
        segments: [{ a: "A", b: "B", tone: "ankara" }],
        slope: dx !== 0 ? { from: A, run: dx, m: dy / dx, labels: { run: `${s(dx)}`, rise: `${s(dy)}` } } : undefined,
        alt: `A${pt(...A)} and B${pt(bx, by)}.`,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bx, by, dx, dy],
  );
  return (
    <Stage testId="vis-distance">
      <PlaneCanvas fig={fig} height={H} label={`Distance from A${pt(...A)} to B${pt(bx, by)}.`} testId="dist-svg" />
      <Slider label="x of B" value={bx} min={-5} max={5} step={1} onChange={setBx} testId="dist-x" />
      <Slider label="y of B" value={by} min={-5} max={5} step={1} onChange={setBy} testId="dist-y" />
      <Readout
        testId="dist-readout"
        rows={[
          ["Across, x₂ − x₁", s(dx)],
          ["Up, y₂ − y₁", s(dy)],
          ["AB", `√(${s(dx)}² + ${s(dy)}²) = ${s(Math.hypot(dx, dy))}`],
        ]}
      />
      <Note>AB is the hypotenuse of a right-angled triangle whose sides are the change in x and the change in y.</Note>
    </Stage>
  );
}

// ---------- Mid-point: the average ----------

export function MidpointVisual() {
  const [mode, setMode] = useState<"M" | "B">("M");
  const [x, setX] = useState(4);
  const [y, setY] = useState(3);
  const A: [number, number] = [-2, -1];
  // Find M: the slider moves B. Find B: the slider moves M.
  const B: [number, number] = mode === "M" ? [x, y] : [2 * x - A[0], 2 * y - A[1]];
  const M: [number, number] = mode === "M" ? [(A[0] + x) / 2, (A[1] + y) / 2] : [x, y];
  const fig = useMemo(
    () =>
      coordFigure({
        min: 6,
        points: [
          { name: "A", at: A, tag: pt(...A) },
          { name: "B", at: B, tag: pt(...B) },
          { name: "M", at: M, tag: pt(...M) },
        ],
        segments: [
          { a: "A", b: "M", ticks: 1, tone: "adire" },
          { a: "M", b: "B", ticks: 1, tone: "adire" },
        ],
        alt: `A${pt(...A)}, B${pt(...B)} and the mid-point M${pt(...M)}.`,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [B[0], B[1], M[0], M[1]],
  );
  return (
    <Stage testId="vis-midpoint">
      <Choice
        label="Find"
        testId="mid-mode"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setX(m === "M" ? 4 : 1);
          setY(m === "M" ? 3 : 1);
        }}
        options={[
          { id: "M", text: "Find the mid-point" },
          { id: "B", text: "Find the other end" },
        ]}
      />
      <PlaneCanvas fig={fig} height={H} label={`Mid-point M of A and B.`} testId="mid-svg" />
      <Slider
        label={mode === "M" ? "x of B" : "x of M"}
        value={x}
        min={-3}
        max={mode === "M" ? 6 : 3}
        step={1}
        onChange={setX}
        testId="mid-x"
      />
      <Slider
        label={mode === "M" ? "y of B" : "y of M"}
        value={y}
        min={-3}
        max={mode === "M" ? 6 : 3}
        step={1}
        onChange={setY}
        testId="mid-y"
      />
      <Readout
        testId="mid-readout"
        rows={
          mode === "M"
            ? [
                ["x of M", `(${s(A[0])} + ${s(B[0])}) ÷ 2 = ${s(M[0])}`],
                ["y of M", `(${s(A[1])} + ${s(B[1])}) ÷ 2 = ${s(M[1])}`],
              ]
            : [
                ["x of B", `2 × ${s(M[0])} − ${s(A[0])} = ${s(B[0])}`],
                ["y of B", `2 × ${s(M[1])} − ${s(A[1])} = ${s(B[1])}`],
              ]
        }
      />
      <Note>
        The mid-point is half-way in x and half-way in y: the average of the ends. To go past M to B, take the same step
        again.
      </Note>
    </Stage>
  );
}

// ---------- Gradient: rise over run ----------

export function GradientVisual() {
  const [m, setM] = useState(1.5);
  const [c, setC] = useState(1);
  const fig = useMemo(
    () =>
      coordFigure({
        min: 5,
        lines: [{ m, c }],
        points: [{ name: "C", at: [0, c], tag: `(0, ${s(c)})` }],
        slope: { from: [0, c], run: 2, m, labels: { run: "run 2", rise: `rise ${s(2 * m)}` } },
        alt: `The line y = ${lin(m, c)} with a rise and run of 2.`,
      }),
    [m, c],
  );
  return (
    <Stage testId="vis-gradient">
      <PlaneCanvas fig={fig} height={H} label={`The line y = ${lin(m, c)}.`} testId="gr-svg" />
      <Slider label="Steepness, m" value={m} min={-2} max={2} step={0.5} onChange={setM} testId="gr-m" />
      <Slider label="Where it cuts the y-axis, c" value={c} min={-3} max={3} step={1} onChange={setC} testId="gr-c" />
      <Readout
        testId="gr-readout"
        rows={[
          ["Gradient", `rise ÷ run = ${s(2 * m)} ÷ 2 = ${s(m)}`],
          ["y-intercept", s(c)],
          ["Equation", `y = ${lin(m, c)}`],
        ]}
      />
      <Note>
        Uphill to the right: positive gradient. Downhill: negative. Flat: 0. To read m and c, make y the subject first.
      </Note>
    </Stage>
  );
}

// ---------- Parallel and perpendicular ----------

export function PerpLinesVisual() {
  const [m, setM] = useState(2);
  const [kind, setKind] = useState<"parallel" | "perpendicular">("perpendicular");
  const m2 = kind === "parallel" ? m : -1 / m;
  const fig = useMemo(
    () =>
      coordFigure({
        min: 4,
        lines: [
          { m, c: 0, label: `m = ${s(m)}` },
          { m: m2, c: kind === "parallel" ? 2 : 0, tone: "ankara", label: `m = ${s(m2)}` },
        ],
        alt: `A line of gradient ${s(m)} and a ${kind} line of gradient ${s(m2)}.`,
      }),
    [m, m2, kind],
  );
  return (
    <Stage testId="vis-perp-lines">
      <Choice
        label="Second line"
        testId="perp-kind"
        value={kind}
        onChange={setKind}
        options={[
          { id: "parallel", text: "Parallel" },
          { id: "perpendicular", text: "Perpendicular" },
        ]}
      />
      <PlaneCanvas fig={fig} height={H} label={`Two ${kind} lines.`} testId="perp-svg" />
      <Slider
        label="Gradient of the first line"
        value={m}
        min={-3}
        max={3}
        step={0.5}
        onChange={(v) => setM(v === 0 ? 0.5 : v)}
        testId="perp-m"
      />
      <Readout
        testId="perp-readout"
        rows={
          kind === "parallel"
            ? [["m₁ = m₂", `${s(m)} = ${s(m2)}`]]
            : [
                ["m₂ = −1 ÷ m₁", `−1 ÷ ${s(m)} = ${s(m2)}`],
                ["m₁ × m₂", `${s(m)} × ${s(m2)} = −1`],
              ]
        }
      />
      <Note>
        Parallel lines climb at the same rate. Turn a line through 90°: rise and run swap and one changes sign, so m
        becomes −1/m.
      </Note>
    </Stage>
  );
}

// ---------- Equation through a point, or through two points ----------

export function PointGradientVisual() {
  const [mode, setMode] = useState<"one" | "two">("one");
  const [x1, setX1] = useState(1);
  const [y1, setY1] = useState(2);
  const [k, setK] = useState(2); // gradient, or x of the second point
  const [y2, setY2] = useState(-2);
  const one = mode === "one";
  const x2 = one ? x1 + 1 : k;
  const m = one ? k : x2 === x1 ? NaN : (y2 - y1) / (x2 - x1);
  const c = y1 - m * x1;
  const ok = Number.isFinite(m);
  const fig = useMemo(
    () =>
      coordFigure({
        min: 5,
        lines: ok ? [{ m, c }] : [],
        points: [
          { name: "A", at: [x1, y1], tag: pt(x1, y1) },
          ...(one ? [] : [{ name: "B", at: [x2, y2] as [number, number], tag: pt(x2, y2) }]),
        ],
        slope: ok && one ? { from: [x1, y1], run: 2, m, labels: { run: "2", rise: s(2 * m) } } : undefined,
        segments: !ok && !one ? [{ a: "A", b: "B" }] : [],
        alt: ok ? `The line y = ${lin(m, c)}.` : "A vertical line.",
      }),
    [ok, m, c, x1, y1, x2, y2, one],
  );
  return (
    <Stage testId="vis-point-gradient">
      <Choice
        label="Given"
        testId="pg-mode"
        value={mode}
        onChange={(v) => {
          setMode(v);
          setK(v === "one" ? 2 : 4);
        }}
        options={[
          { id: "one", text: "A point and m" },
          { id: "two", text: "Two points" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={H}
        label={ok ? `The line y = ${lin(m, c)}.` : "A vertical line."}
        testId="pg-svg"
      />
      <Slider label="x of A" value={x1} min={-4} max={4} step={1} onChange={setX1} testId="pg-x1" />
      <Slider label="y of A" value={y1} min={-4} max={4} step={1} onChange={setY1} testId="pg-y1" />
      {one ? (
        <Slider label="Gradient, m" value={k} min={-3} max={3} step={0.5} onChange={setK} testId="pg-m" />
      ) : (
        <>
          <Slider label="x of B" value={k} min={-4} max={4} step={1} onChange={setK} testId="pg-x2" />
          <Slider label="y of B" value={y2} min={-4} max={4} step={1} onChange={setY2} testId="pg-y2" />
        </>
      )}
      <Readout
        testId="pg-readout"
        rows={
          !ok
            ? [["Same x", `a vertical line, x = ${s(x1)}`]]
            : [
                ...(one ? [] : [["m", `(${s(y2)} − ${s(y1)}) ÷ (${s(x2)} − ${s(x1)}) = ${s(m)}`] as [string, string]]),
                ["y − y₁ = m(x − x₁)", `y − ${s(y1)} = ${s(m)}(x − ${s(x1)})`],
                ["So", `y = ${lin(m, c)}`],
              ]
        }
      />
      <Note>
        Any point (x, y) on the line makes the same gradient with A: (y − y₁) ÷ (x − x₁) = m. Multiply across and that
        is the equation.
      </Note>
    </Stage>
  );
}
