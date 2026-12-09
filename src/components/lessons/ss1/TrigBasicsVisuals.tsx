// src/components/lessons/ss1/TrigBasicsVisuals.tsx
// Pictures for SSS 1 trigonometry: naming sides and the three ratios, a
// ladder against a wall, finding an angle from two sides, complementary
// angles, the special triangles, one ratio giving the others, solving
// sin θ = k on the circle, and the sine and cosine waves.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { onCircle, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { rightTrigFigure, trigGraphFigure } from "@/lib/geometry/trig-figures";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
const f3 = (n: number) => (Math.round(n * 1000) / 1000).toFixed(3).replace("-", "−");
const f2 = (n: number) => {
  const s = (Math.round(n * 100) / 100).toFixed(2);
  return s === "-0.00" ? "0.00" : s.replace("-", "−");
};

// ---------- Naming the sides; the ratios stay fixed as the triangle grows ----------

export function TrigRatiosVisual() {
  const [theta, setTheta] = useState(35);
  const [size, setSize] = useState(8);
  const [corner, setCorner] = useState<"A" | "C">("A");
  const opp = size * Math.sin(rad(theta));
  const adj = size * Math.cos(rad(theta));
  const fig = useMemo<PlaneFigure>(() => {
    const atA = corner === "A";
    return {
      kind: "plane",
      frame: { min: [-0.8, -1.2], max: [12.5, 9.8] },
      points: { A: [0, 0], B: [adj, 0], C: [adj, opp] },
      polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
      segments: [
        { a: "B", b: "C", label: atA ? "opp" : "adj", tone: atA ? "ankara" : "adire" },
        { a: "A", b: "B", label: atA ? "adj" : "opp", tone: atA ? "adire" : "ankara" },
        { a: "A", b: "C", label: "hyp", tone: "leaf" },
      ],
      angles: [
        { at: "B", a: "C", b: "A", right: true },
        atA
          ? { at: "A", a: "B", b: "C", label: "θ", tone: "ankara" }
          : { at: "C", a: "A", b: "B", label: "θ", tone: "ankara" },
      ],
    };
  }, [adj, corner, opp]);
  const t = corner === "A" ? theta : 90 - theta;
  const o = corner === "A" ? opp : adj;
  const a = corner === "A" ? adj : opp;
  return (
    <Stage testId="vis-trig-ratios">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`Right-angled triangle with angle θ = ${t} degrees, showing the opposite, adjacent and hypotenuse.`}
        testId="ratio-svg"
      />
      <Slider label="Angle at A" value={theta} min={10} max={80} step={1} onChange={setTheta} testId="ratio-theta" />
      <Slider
        label="Size of the triangle"
        value={size}
        min={3}
        max={12}
        step={0.5}
        onChange={setSize}
        testId="ratio-size"
        left="small"
        right="big"
      />
      <Choice
        label="Which angle is θ"
        testId="ratio-corner"
        value={corner}
        onChange={setCorner}
        options={[
          { id: "A", text: "θ at A" },
          { id: "C", text: "θ at C" },
        ]}
      />
      <Readout
        testId="ratio-readout"
        rows={[
          ["θ", `${t}°`],
          ["sin θ = opp ÷ hyp", `${f1(o)} ÷ ${f1(size)} = ${f3(o / size)}`],
          ["cos θ = adj ÷ hyp", `${f1(a)} ÷ ${f1(size)} = ${f3(a / size)}`],
          ["tan θ = opp ÷ adj", `${f1(o)} ÷ ${f1(a)} = ${f3(o / a)}`],
        ]}
      />
      <Note>
        Make the triangle bigger: the sides change but the three ratios don&apos;t. Move θ to C: opposite and adjacent
        swap.
      </Note>
    </Stage>
  );
}

// ---------- Finding sides: a ladder ----------

export function LadderVisual() {
  const [theta, setTheta] = useState(60);
  const L = 10;
  const h = L * Math.sin(rad(theta));
  const d = L * Math.cos(rad(theta));
  const fig = useMemo<PlaneFigure>(
    () => ({
      kind: "plane",
      frame: { min: [-1.5, -1.8], max: [12, 11] },
      points: { F: [10 - d, 0], W: [10, 0], T: [10, h], G: [-1.2, 0], Wt: [10, 10.6], Wr: [11, 10.6], Wb: [11, 0] },
      named: ["F", "W", "T"],
      dots: ["F", "T"],
      polygons: [{ pts: ["W", "Wt", "Wr", "Wb"], tone: "laterite" }],
      segments: [
        { a: "G", b: "W", tone: "leaf" },
        { a: "F", b: "T", label: `${L} m`, tone: "ankara" },
        { a: "W", b: "T", label: `${f1(h)} m`, side: 1 },
        { a: "F", b: "W", label: `${f1(d)} m`, side: 1 },
      ],
      angles: [
        { at: "F", a: "W", b: "T", label: `${theta}°`, tone: "ankara" },
        { at: "W", a: "T", b: "F", right: true },
      ],
      nameDir: { F: 250, W: 290, T: 160 },
    }),
    [d, h, theta],
  );
  return (
    <Stage testId="vis-ladder">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`A 10 m ladder at ${theta} degrees to the ground reaches ${f1(h)} m up the wall.`}
        testId="ladder-svg"
      />
      <Slider
        label="Angle with the ground"
        value={theta}
        min={15}
        max={85}
        step={1}
        onChange={setTheta}
        testId="ladder-theta"
      />
      <Readout
        testId="ladder-readout"
        rows={[
          ["Up the wall (opp)", `10 × sin ${theta}° = ${f1(h)} m`],
          ["Foot to wall (adj)", `10 × cos ${theta}° = ${f1(d)} m`],
        ]}
      />
      <Note>
        The ladder is the hypotenuse. Height is opposite the angle (sin); the gap at the foot is adjacent (cos).
      </Note>
    </Stage>
  );
}

// ---------- Finding an angle from two sides ----------

export function FindAngleVisual() {
  const [opp, setOpp] = useState(5);
  const [adj, setAdj] = useState(8);
  const theta = deg(Math.atan(opp / adj));
  const fig = useMemo(
    () => rightTrigFigure(adj, opp, { opp: `${opp}`, adj: `${adj}`, theta: `${Math.round(theta)}°` }),
    [adj, opp, theta],
  );
  return (
    <Stage testId="vis-find-angle">
      <PlaneCanvas
        fig={{ ...fig, frame: { min: [-0.8, -1.2], max: [12.5, 12.5] } }}
        height={250}
        label={`Right-angled triangle with opposite ${opp} and adjacent ${adj}. The angle is about ${Math.round(theta)} degrees.`}
        testId="angle-svg"
      />
      <Slider label="Opposite side" value={opp} min={1} max={12} step={1} onChange={setOpp} testId="angle-opp" />
      <Slider label="Adjacent side" value={adj} min={1} max={12} step={1} onChange={setAdj} testId="angle-adj" />
      <Readout
        testId="angle-readout"
        rows={[
          ["tan θ = opp ÷ adj", `${opp} ÷ ${adj} = ${f3(opp / adj)}`],
          ["θ = tan⁻¹(" + f3(opp / adj) + ")", `${f1(theta)}° ≈ ${Math.round(theta)}°`],
        ]}
      />
      <Note>
        Equal sides give 45°. A taller side gives a bigger angle. tan⁻¹ (SHIFT tan) turns the ratio back into the angle.
      </Note>
    </Stage>
  );
}

// ---------- Complementary angles ----------

export function ComplementaryVisual() {
  const [theta, setTheta] = useState(30);
  const fig = useMemo(
    () => ({
      ...rightTrigFigure(10 * Math.cos(rad(theta)), 10 * Math.sin(rad(theta)), {
        theta: `${theta}°`,
        other: `${90 - theta}°`,
      }),
      frame: { min: [-0.8, -1.2] as P2, max: [11, 10.5] as P2 },
    }),
    [theta],
  );
  const bc = 10 * Math.sin(rad(theta));
  return (
    <Stage testId="vis-complementary">
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`Right-angled triangle with angles ${theta} and ${90 - theta} degrees.`}
        testId="comp-svg"
      />
      <Slider label="Angle at A" value={theta} min={10} max={80} step={1} onChange={setTheta} testId="comp-theta" />
      <Readout
        testId="comp-readout"
        rows={[
          [`sin ${theta}° = BC ÷ AC`, `${f1(bc)} ÷ 10 = ${f3(bc / 10)}`],
          [`cos ${90 - theta}° = BC ÷ AC`, `${f1(bc)} ÷ 10 = ${f3(bc / 10)}`],
        ]}
      />
      <Note>
        BC is opposite A but next to C. So the sine of one angle is the cosine of the other, and the two angles add to
        90°.
      </Note>
    </Stage>
  );
}

// ---------- The special triangles ----------

export function SpecialTrianglesVisual() {
  const [which, setWhich] = useState<"45" | "3060">("3060");
  const fig = useMemo((): PlaneFigure => {
    if (which === "45") {
      return {
        kind: "plane",
        points: { P: [0, 0], Q: [2, 0], R: [2, 2], S: [0, 2] },
        polygons: [{ pts: ["P", "Q", "R"], tone: "leaf" }],
        segments: [
          { a: "P", b: "Q", label: "1" },
          { a: "Q", b: "R", label: "1" },
          { a: "R", b: "S", dashed: true },
          { a: "S", b: "P", dashed: true },
          { a: "P", b: "R", label: "√2", tone: "ankara" },
        ],
        angles: [
          { at: "Q", a: "R", b: "P", right: true },
          { at: "P", a: "Q", b: "R", label: "45°", tone: "adire" },
          { at: "R", a: "P", b: "Q", label: "45°", tone: "adire" },
        ],
      };
    }
    const r3 = Math.sqrt(3);
    return {
      kind: "plane",
      points: { A: [0, 0], B: [r3, 0], C: [r3, 1], D: [r3, -1] },
      polygons: [{ pts: ["A", "B", "C"], tone: "danfo" }],
      segments: [
        { a: "A", b: "C", label: "2" },
        { a: "B", b: "C", label: "1" },
        { a: "A", b: "B", label: "√3", tone: "ankara" },
        { a: "A", b: "D", dashed: true },
        { a: "B", b: "D", dashed: true },
      ],
      angles: [
        { at: "B", a: "C", b: "A", right: true },
        { at: "A", a: "B", b: "C", label: "30°", tone: "adire" },
        { at: "C", a: "A", b: "B", label: "60°", tone: "adire" },
      ],
    };
  }, [which]);
  return (
    <Stage testId="vis-special">
      <Choice
        label="Which triangle"
        testId="special"
        value={which}
        onChange={setWhich}
        options={[
          { id: "3060", text: "30° and 60°" },
          { id: "45", text: "45°" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={240}
        label={
          which === "45"
            ? "Half of a square of side 1: sides 1, 1 and root 2."
            : "Half of an equilateral triangle of side 2: sides 1, root 3 and 2."
        }
        testId="special-svg"
      />
      <Readout
        testId="special-readout"
        rows={
          which === "45"
            ? [
                ["sin 45° = cos 45°", "1/√2"],
                ["tan 45°", "1"],
              ]
            : [
                ["sin 30° = cos 60°", "1/2"],
                ["cos 30° = sin 60°", "√3/2"],
                ["tan 30°, tan 60°", "1/√3, √3"],
              ]
        }
      />
      <Note>
        {which === "45"
          ? "Cut a square of side 1 along its diagonal. Pythagoras: diagonal = √(1² + 1²) = √2."
          : "Cut an equilateral triangle of side 2 in half. The half-base is 1; Pythagoras gives the height √(2² − 1²) = √3."}
      </Note>
    </Stage>
  );
}

// ---------- One ratio gives the others ----------

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
] as const;

export function RatioTriangleVisual() {
  const [k, setK] = useState<"0" | "1" | "2">("0");
  const [given, setGiven] = useState<"sin" | "cos" | "tan">("sin");
  const [o, a, h] = TRIPLES[Number(k)];
  const fig = useMemo(
    () =>
      rightTrigFigure(a, o, {
        theta: "θ",
        opp: given === "cos" ? "?" : `${o}`,
        adj: given === "sin" ? "?" : `${a}`,
        hyp: given === "tan" ? "?" : `${h}`,
      }),
    [a, given, h, o],
  );
  const givenText = { sin: `${o}/${h}`, cos: `${a}/${h}`, tan: `${o}/${a}` }[given];
  const missing =
    given === "sin"
      ? `adj = √(${h}² − ${o}²) = √${h * h - o * o} = ${a}`
      : given === "cos"
        ? `opp = √(${h}² − ${a}²) = √${h * h - a * a} = ${o}`
        : `hyp = √(${o}² + ${a}²) = √${o * o + a * a} = ${h}`;
  return (
    <Stage testId="vis-ratio-triangle">
      <Choice
        label="Given ratio"
        testId="rt-given"
        value={given}
        onChange={setGiven}
        options={[
          { id: "sin", text: "Given sin θ" },
          { id: "cos", text: "Given cos θ" },
          { id: "tan", text: "Given tan θ" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={220}
        label={`Right-angled triangle built from ${given} θ = ${givenText}.`}
        testId="rt-svg"
      />
      <Choice
        label="Triangle"
        testId="rt-k"
        value={k}
        onChange={setK}
        options={[
          { id: "0", text: "3, 4, 5" },
          { id: "1", text: "5, 12, 13" },
          { id: "2", text: "8, 15, 17" },
        ]}
      />
      <Readout
        testId="rt-readout"
        rows={[
          [`${given} θ`, givenText],
          ["Third side", missing],
          ["So", `sin θ = ${o}/${h}, cos θ = ${a}/${h}, tan θ = ${o}/${a}`],
        ]}
      />
      <Note>Turn the given ratio into two sides, find the third with Pythagoras, then read off any ratio.</Note>
    </Stage>
  );
}

// ---------- Solving sin θ = k (or cos θ = k) from 0° to 360° ----------

export function RatioSolutionsVisual() {
  const [r, setR] = useState<"sin" | "cos">("sin");
  const [k, setK] = useState(0.5);
  const sols = useMemo(() => {
    const alpha = deg(r === "sin" ? Math.asin(Math.abs(k)) : Math.acos(Math.abs(k)));
    if (r === "sin") return k >= 0 ? [alpha, 180 - alpha] : [180 + alpha, 360 - alpha];
    return k >= 0 ? [alpha, 360 - alpha] : [180 - alpha, 180 + alpha];
  }, [k, r]);
  const fig = useMemo<PlaneFigure>(() => {
    const P = onCircle(sols[0]);
    const Q = onCircle(sols[1]);
    return {
      kind: "plane",
      frame: { min: [-1.35, -1.35], max: [1.35, 1.35] },
      points: {
        O: [0, 0],
        X: [1.3, 0],
        Xm: [-1.3, 0],
        Y: [0, 1.3],
        Ym: [0, -1.3],
        P,
        Q,
        L1: r === "sin" ? [-1.3, k] : [k, -1.3],
        L2: r === "sin" ? [1.3, k] : [k, 1.3],
      },
      named: ["P", "Q"],
      dots: ["O", "P", "Q"],
      circles: [{ c: "O", r: 1 }],
      segments: [
        { a: "Xm", b: "X", arrow: true },
        { a: "Ym", b: "Y", arrow: true },
        { a: "L1", b: "L2", dashed: true, tone: "ankara" },
        { a: "O", b: "P", tone: "adire" },
        { a: "O", b: "Q", tone: "leaf" },
      ],
      angles: [
        { at: "O", a: "X", b: "P", tone: "adire", radius: 16, reflex: sols[0] > 180 },
        { at: "O", a: "X", b: "Q", tone: "leaf", radius: 26, reflex: sols[1] > 180 },
      ],
    };
  }, [k, r, sols]);
  const show = (n: number) => `${f1(n).replace(".0", "")}°`;
  return (
    <Stage testId="vis-ratio-solutions">
      <Choice
        label="Ratio"
        testId="rs-r"
        value={r}
        onChange={setR}
        options={[
          { id: "sin", text: "sin θ = k" },
          { id: "cos", text: "cos θ = k" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={260}
        label={`The line ${r === "sin" ? "y" : "x"} = ${k} cuts the circle at ${show(sols[0])} and ${show(sols[1])}.`}
        testId="rs-svg"
      />
      <Slider
        label="Value of k"
        value={k}
        min={-0.95}
        max={0.95}
        step={0.05}
        onChange={(n) => setK(Math.round(n * 100) / 100)}
        testId="rs-k"
        left="−1"
        right="1"
      />
      <Readout
        testId="rs-readout"
        rows={[
          [
            "Acute angle α",
            `${r}⁻¹(${f2(Math.abs(k))}) = ${show(r === "sin" ? deg(Math.asin(Math.abs(k))) : deg(Math.acos(Math.abs(k))))}`,
          ],
          ["Both answers", `θ = ${show(sols[0])} or ${show(sols[1])}`],
        ]}
      />
      <Note>
        {r === "sin"
          ? "sin θ is the height of P. A level line cuts the circle twice, so there are two answers."
          : "cos θ is how far across P is. An upright line cuts the circle twice, so there are two answers."}
      </Note>
    </Stage>
  );
}

// ---------- Sine and cosine graphs ----------

export function TrigGraphVisual() {
  const [f, setF] = useState<"sin" | "cos">("sin");
  const [a, setA] = useState(1);
  const [c, setC] = useState(0);
  const [x, setX] = useState(90);
  const [mode, setMode] = useState<"graph" | "table">("graph");
  const y = a * (f === "sin" ? Math.sin(rad(x)) : Math.cos(rad(x))) + c;
  const label = `y = ${a === 1 ? "" : a}${f} x${c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`}`;
  const fig = useMemo<PlaneFigure>(() => {
    const g = trigGraphFigure(f, a, c, { mark: x, markLabel: f2(y), label, sy: 0.8 });
    return {
      ...g,
      frame: { min: [-0.4, -3.4], max: [6.7, 3.6] },
      notes: [...(g.notes ?? []), { at: [-0.3, 0.8], text: "1" }, { at: [-0.35, -0.8], text: "−1" }],
    };
  }, [a, c, f, label, x, y]);
  const rows = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360].map(
    (t) => [t, a * (f === "sin" ? Math.sin(rad(t)) : Math.cos(rad(t))) + c] as const,
  );
  return (
    <Stage testId="vis-trig-graph">
      <Choice
        label="Function"
        testId="tg-f"
        value={f}
        onChange={setF}
        options={[
          { id: "sin", text: "y = sin x" },
          { id: "cos", text: "y = cos x" },
        ]}
      />
      <PlaneCanvas fig={fig} height={290} label={`Graph of ${label} from 0 to 360 degrees.`} testId="tg-svg" />
      <Slider
        label="Move along the graph, x"
        value={x}
        min={0}
        max={360}
        step={5}
        onChange={setX}
        testId="tg-x"
        left="0°"
        right="360°"
      />
      <Slider label="Stretch, a" value={a} min={1} max={3} step={1} onChange={setA} testId="tg-a" />
      <Slider label="Lift, c" value={c} min={-1} max={1} step={1} onChange={setC} testId="tg-c" />
      <Choice
        label="Graph or table"
        testId="tg-mode"
        value={mode}
        onChange={setMode}
        options={[
          { id: "graph", text: "Read the graph" },
          { id: "table", text: "Table of values" },
        ]}
      />
      {mode === "graph" ? (
        <Readout
          testId="tg-readout"
          rows={[
            [label.replace("x", `${x}°`), f2(y)],
            ["Greatest value", `${c} + ${a} = ${c + a}`],
            ["Least value", `${c} − ${a} = ${c - a}`],
          ]}
        />
      ) : (
        <div
          className="w-full max-w-[420px] grid grid-cols-3 sm:grid-cols-4 gap-1 text-xs font-mono"
          data-testid="tg-table"
        >
          {rows.map(([t, v]) => (
            <p key={t} className="rounded-lg border border-line bg-surface px-1.5 py-1 text-ink">
              {t}°: <b>{f2(v)}</b>
            </p>
          ))}
        </div>
      )}
      <Note>
        sin starts at 0 and rises; cos starts at its top. a stretches the wave up and down; c lifts the whole wave.
      </Note>
    </Stage>
  );
}
