// src/components/lessons/ss1/ConstructionVisuals.tsx
// Pictures for SSS 1 constructions, quadrilaterals and loci. Each construction
// is played one compass move at a time (Back / Next), the way it is done on
// paper. Loci build up from single points until the path appears.
"use client";

import { useMemo, useState } from "react";
import { PlaneCanvas } from "@/components/geometry/PlaneView";
import { ANGLE_135_FRAME, ANGLE_135_STAGES, arcPts } from "@/lib/geometry/construction-figures";
import { onCircle, type P2, type PlaneFigure } from "@/lib/geometry/plane";
import { Choice, Note, Readout, Slider, Stage } from "../VisualKit";

type Curve = NonNullable<PlaneFigure["curves"]>[number];
type Seg = NonNullable<PlaneFigure["segments"]>[number];
type Ang = NonNullable<PlaneFigure["angles"]>[number];

/** One stage of a construction: what it adds, and the words for it. */
type Move = {
  say: string;
  pts?: Record<string, P2>;
  named?: string[];
  arcs?: Curve[];
  segs?: Seg[];
  angles?: Ang[];
  nameDir?: Record<string, number>;
};

const arc = (c: P2, r: number, from: number, to: number): Curve => ({
  pts: arcPts(c, r, from, to),
  tone: "adire",
  width: 1.4,
});
const deg = (p: P2, c: P2) => (Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI;

function build(moves: readonly Move[], upto: number, frame: PlaneFigure["frame"]): PlaneFigure {
  const shown = moves.slice(0, upto + 1);
  const points: Record<string, P2> = {};
  const named: string[] = [];
  const curves: Curve[] = [];
  const segments: Seg[] = [];
  const angles: Ang[] = [];
  const nameDir: Record<string, number> = {};
  for (const m of shown) {
    Object.assign(points, m.pts);
    Object.assign(nameDir, m.nameDir);
    named.push(...(m.named ?? []));
    curves.push(...(m.arcs ?? []));
    segments.push(...(m.segs ?? []));
    angles.push(...(m.angles ?? []));
  }
  return { kind: "plane", frame, points, named, dots: named, curves, segments, angles, nameDir };
}

function Player({
  moves,
  frame,
  testId,
  label,
}: {
  moves: readonly Move[];
  frame: PlaneFigure["frame"];
  testId: string;
  label: string;
}) {
  const [k, setK] = useState(0);
  const step = Math.min(k, moves.length - 1);
  const fig = useMemo(() => build(moves, step, frame), [moves, step, frame]);
  const btn =
    "min-h-[44px] rounded-xl border-2 border-b-4 px-4 font-display font-extrabold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-default";
  return (
    <>
      <PlaneCanvas
        fig={fig}
        height={250}
        label={`${label}. Step ${step + 1} of ${moves.length}: ${moves[step].say}`}
        testId={`${testId}-svg`}
      />
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          data-testid={`${testId}-back`}
          disabled={step === 0}
          onClick={() => setK(step - 1)}
          className={`${btn} border-line border-b-line-strong bg-surface text-ink`}
        >
          Back
        </button>
        <span className="font-display font-extrabold text-sm text-ink-soft min-w-[64px] text-center" aria-live="polite">
          {step + 1} of {moves.length}
        </span>
        <button
          type="button"
          data-testid={`${testId}-next`}
          disabled={step === moves.length - 1}
          onClick={() => setK(step + 1)}
          className={`${btn} border-adire-lip bg-adire text-chalk`}
        >
          Next
        </button>
      </div>
      <p className="text-sm text-ink text-center min-h-[40px]" data-testid={`${testId}-say`}>
        {moves[step].say}
      </p>
    </>
  );
}

// ---------- The instruments: a circle with compasses ----------

const R = 2.6;

const CIRCLE_MOVES: Move[] = [
  { say: "Mark the centre O with a sharp pencil.", pts: { O: [0, 0] }, named: ["O"] },
  {
    say: "Open the compasses along the ruler to the radius you want.",
    pts: { A: [R, 0] },
    segs: [{ a: "O", b: "A", label: "r", tone: "adire" }],
  },
  { say: "Keep the point on O and turn the pencil leg round once.", arcs: [{ ...arc([0, 0], R, 0, 360), width: 2 }] },
  {
    say: "Every point you drew is exactly r from O. That is what a circle is.",
    pts: { B: onCircle(130, R), C: onCircle(240, R) },
    segs: [
      { a: "O", b: "B", dashed: true, label: "r" },
      { a: "O", b: "C", dashed: true, label: "r" },
    ],
  },
];

export function CompassCircleVisual() {
  return (
    <Stage testId="vis-compass-circle">
      <Player
        moves={CIRCLE_MOVES}
        frame={{ min: [-3.4, -3.2], max: [3.4, 3.2] }}
        testId="cc"
        label="Drawing a circle with compasses"
      />
      <Note>
        A true construction uses only a ruler (for straight lines) and compasses (for arcs). The protractor is for
        checking.
      </Note>
    </Stage>
  );
}

// ---------- Perpendicular bisector of AB ----------

const PB_H = Math.sqrt(R * R - 4);
const PB_T = (Math.atan2(PB_H, 2) * 180) / Math.PI;
const BISECT_MOVES: Move[] = [
  { say: "Draw the line AB.", pts: { A: [-2, 0], B: [2, 0] }, named: ["A", "B"], segs: [{ a: "A", b: "B" }] },
  {
    say: "Open the compasses to more than half of AB. With the point on A, draw arcs above and below.",
    arcs: [arc([-2, 0], R, PB_T - 18, PB_T + 18), arc([-2, 0], R, -PB_T - 18, -PB_T + 18)],
  },
  {
    say: "Keep the same opening. With the point on B, draw arcs that cut the first two at P and Q.",
    pts: { P: [0, PB_H], Q: [0, -PB_H] },
    named: ["P", "Q"],
    arcs: [arc([2, 0], R, 180 - PB_T - 18, 180 - PB_T + 18), arc([2, 0], R, 180 + PB_T - 18, 180 + PB_T + 18)],
  },
  {
    say: "Join P and Q. It cuts AB at M, the mid-point, at right angles.",
    pts: { M: [0, 0] },
    named: ["M"],
    segs: [
      { a: "P", b: "Q", tone: "leaf" },
      { a: "A", b: "M", ticks: 1 },
      { a: "M", b: "B", ticks: 1 },
    ],
    angles: [{ at: "M", a: "P", b: "B", right: true }],
  },
];

export function BisectLineVisual() {
  return (
    <Stage testId="vis-bisect-line">
      <Player
        moves={BISECT_MOVES}
        frame={{ min: [-3, -2.6], max: [3, 2.6] }}
        testId="bl"
        label="Bisecting a line segment"
      />
      <Note>P and Q are each the same distance from A and from B, so the whole line PQ is too.</Note>
    </Stage>
  );
}

// ---------- Perpendicular from a point to a line ----------

const PP: P2 = [0, 1.8];
const PX = Math.sqrt(R * R - PP[1] * PP[1]);
const PERP_MOVES: Move[] = [
  {
    say: "You have a line and a point P off it.",
    pts: { P: PP, L: [-3, 0], M: [3, 0] },
    named: ["P"],
    segs: [{ a: "L", b: "M" }],
  },
  {
    say: "With the point on P, draw an arc that cuts the line at X and Y.",
    pts: { X: [-PX, 0], Y: [PX, 0] },
    named: ["X", "Y"],
    arcs: [arc(PP, R, deg([-PX, 0], PP) - 12, deg([PX, 0], PP) + 12)],
  },
  {
    say: "Keep the opening. From X and from Y, draw arcs below the line that cross at Q.",
    pts: { Q: [0, -1.8] },
    named: ["Q"],
    arcs: [
      arc([-PX, 0], R, deg([0, -1.8], [-PX, 0]) - 14, deg([0, -1.8], [-PX, 0]) + 14),
      arc([PX, 0], R, deg([0, -1.8], [PX, 0]) - 14, deg([0, -1.8], [PX, 0]) + 14),
    ],
  },
  {
    say: "Join P to Q. Where it meets the line, N, the angle is 90°. PN is the shortest distance.",
    pts: { N: [0, 0] },
    named: ["N"],
    segs: [{ a: "P", b: "Q", tone: "leaf" }],
    angles: [{ at: "N", a: "P", b: "M", right: true }],
  },
];

export function PerpendicularVisual() {
  return (
    <Stage testId="vis-perpendicular">
      <Player
        moves={PERP_MOVES}
        frame={{ min: [-3.2, -2.5], max: [3.2, 2.5] }}
        testId="pp"
        label="Perpendicular from a point to a line"
      />
      <Note>Same idea as bisecting XY: P and Q are both equally far from X and Y.</Note>
    </Stage>
  );
}

// ---------- Parallel line through P (copy the angle) ----------

const T: P2 = [-1.2, 0];
const PAR_P: P2 = [0.4, 1.9];
const u = ((): P2 => {
  const d = Math.hypot(PAR_P[0] - T[0], PAR_P[1] - T[1]);
  return [(PAR_P[0] - T[0]) / d, (PAR_P[1] - T[1]) / d];
})();
const CR = 1;
const U1: P2 = [T[0] + CR, 0];
const V1: P2 = [T[0] + u[0] * CR, u[1] * CR];
const V2: P2 = [PAR_P[0] + u[0] * CR, PAR_P[1] + u[1] * CR];
const W2: P2 = [PAR_P[0] + CR, PAR_P[1]];
const CHORD = Math.hypot(U1[0] - V1[0], U1[1] - V1[1]);
const PARALLEL_MOVES: Move[] = [
  {
    say: "You have a line AB and a point P. Draw any line from P to meet AB at T.",
    pts: { A: [-2.8, 0], B: [3, 0], P: PAR_P, T, E: [PAR_P[0] + u[0] * 1.6, PAR_P[1] + u[1] * 1.6] },
    named: ["A", "B", "P", "T"],
    segs: [
      { a: "A", b: "B" },
      { a: "T", b: "E", tone: "adire" },
    ],
  },
  {
    say: "With centre T draw an arc cutting TB and TP.",
    arcs: [arc(T, CR, -10, deg(V1, T) + 10)],
  },
  {
    say: "Same opening, centre P: draw the same arc above P.",
    arcs: [arc(PAR_P, CR, -10, deg(V2, PAR_P) + 10)],
  },
  {
    say: "Measure the gap between the two cuts at T with the compasses. Step it off from the upper arc.",
    pts: { W: W2 },
    arcs: [arc(V2, CHORD, deg(W2, V2) - 15, deg(W2, V2) + 15)],
  },
  {
    say: "Draw a line through P and that point. The angles match, so it is parallel to AB.",
    pts: { C: [-2.8, PAR_P[1]], D: [3, PAR_P[1]] },
    segs: [
      { a: "C", b: "D", tone: "leaf", parallel: 1 },
      { a: "A", b: "B", parallel: 1 },
    ],
    angles: [
      { at: "T", a: "B", b: "P", tone: "adire", radius: 22 },
      { at: "P", a: "D", b: "E", tone: "adire", radius: 22 },
    ],
  },
];

export function ParallelVisual() {
  return (
    <Stage testId="vis-construct-parallel">
      <Player
        moves={PARALLEL_MOVES}
        frame={{ min: [-3, -0.8], max: [3.2, 3.6] }}
        testId="par"
        label="Constructing a line through P parallel to AB"
      />
      <Note>Equal corresponding angles make parallel lines. The construction just copies the angle at T up to P.</Note>
    </Stage>
  );
}

// ---------- Angles: 60° and 30°, 90° and 45° ----------

const AR = 2;
const Y60 = onCircle(60, AR);
// Equal arcs (radius 1.1) from X and Y meet on the bisector, this far from O.
const Z30 = onCircle(30, AR * Math.cos(Math.PI / 12) + Math.sqrt(1.1 ** 2 - (AR * Math.sin(Math.PI / 12)) ** 2));
const MOVES_60: Move[] = [
  { say: "Draw a line OA.", pts: { O: [0, 0], A: [3.2, 0] }, named: ["O", "A"], segs: [{ a: "O", b: "A" }] },
  {
    say: "With centre O draw a big arc cutting OA at X.",
    pts: { X: [AR, 0] },
    named: ["X"],
    arcs: [arc([0, 0], AR, -8, 80)],
  },
  {
    say: "Same opening, centre X: cut the first arc at Y. OXY is equilateral, so the angle is 60°.",
    pts: { Y: Y60 },
    named: ["Y"],
    arcs: [arc([AR, 0], AR, 105, 135)],
  },
  {
    say: "Join OY: 60°.",
    pts: { Y2: onCircle(60, 3.2) },
    segs: [{ a: "O", b: "Y2", tone: "leaf" }],
    angles: [{ at: "O", a: "A", b: "Y", label: "60°", tone: "adire", radius: 30 }],
  },
  {
    say: "To bisect it: from X and from Y draw equal arcs crossing at Z.",
    pts: { Z: Z30 },
    named: ["Z"],
    arcs: [
      arc([AR, 0], 1.1, deg(Z30, [AR, 0]) - 14, deg(Z30, [AR, 0]) + 14),
      arc(Y60, 1.1, deg(Z30, Y60) - 14, deg(Z30, Y60) + 14),
    ],
  },
  {
    say: "Join OZ. It cuts 60° into two angles of 30°.",
    pts: { Z2: onCircle(30, 3.4) },
    segs: [{ a: "O", b: "Z2", tone: "ankara" }],
    angles: [{ at: "O", a: "A", b: "Z", label: "30°", tone: "ankara", radius: 46 }],
  },
];

const Y90: P2 = [0, AR];
const R45: P2 = [0, 1.4];
const Z45: P2 = [1.4, 1.4];
const MOVES_90: Move[] = [
  {
    say: "Draw a straight line and mark O on it.",
    pts: { O: [0, 0], L: [-3, 0], A: [3, 0] },
    named: ["O", "A"],
    segs: [{ a: "L", b: "A" }],
  },
  {
    say: "With centre O cut the line on both sides, at X and X′.",
    pts: { X: [-1.4, 0], X2: [1.4, 0] },
    arcs: [arc([0, 0], 1.4, 165, 195), arc([0, 0], 1.4, -15, 15)],
  },
  {
    say: "Open wider. From X and from X′ draw arcs crossing above O at Y.",
    pts: { Y: Y90 },
    named: ["Y"],
    arcs: [
      arc([-1.4, 0], Math.hypot(1.4, AR), deg(Y90, [-1.4, 0]) - 12, deg(Y90, [-1.4, 0]) + 12),
      arc([1.4, 0], Math.hypot(1.4, AR), deg(Y90, [1.4, 0]) - 12, deg(Y90, [1.4, 0]) + 12),
    ],
  },
  {
    say: "Join OY: 90°. (This is the perpendicular bisector of XX′.)",
    pts: { Y2: [0, 3.2] },
    segs: [{ a: "O", b: "Y2", tone: "leaf" }],
    angles: [{ at: "O", a: "A", b: "Y", right: true }],
  },
  {
    say: "To get 45°, bisect the right angle. With centre O and the first opening, cut OY at R.",
    pts: { R: R45 },
    named: ["R"],
    arcs: [arc([0, 0], 1.4, 75, 98)],
  },
  {
    say: "With centres X′ and R and the same opening, draw arcs to meet at Z.",
    pts: { Z: Z45 },
    named: ["Z"],
    arcs: [
      arc([1.4, 0], 1.4, deg(Z45, [1.4, 0]) - 14, deg(Z45, [1.4, 0]) + 14),
      arc(R45, 1.4, deg(Z45, R45) - 14, deg(Z45, R45) + 14),
    ],
  },
  {
    say: "Join OZ: 45°.",
    pts: { Z2: onCircle(45, 3.4) },
    segs: [{ a: "O", b: "Z2", tone: "ankara" }],
    angles: [{ at: "O", a: "A", b: "Z", label: "45°", tone: "ankara", radius: 34 }],
  },
];

export function ConstructAnglesVisual() {
  const [which, setWhich] = useState<"60" | "90" | "135">("60");
  return (
    <Stage testId="vis-construct-angles">
      <Choice
        label="Angle"
        testId="ca-which"
        value={which}
        onChange={setWhich}
        options={[
          { id: "60", text: "60° then 30°" },
          { id: "90", text: "90° then 45°" },
          { id: "135", text: "135° = 90° + 45°" },
        ]}
      />
      {which === "135" ? (
        <Player
          key="135"
          moves={ANGLE_135_STAGES}
          frame={ANGLE_135_FRAME}
          testId="ca135"
          label="Constructing 135 degrees from 90 and 45 degrees"
        />
      ) : which === "60" ? (
        <Player
          key="60"
          moves={MOVES_60}
          frame={{ min: [-0.8, -0.8], max: [3.6, 3.2] }}
          testId="ca60"
          label="Constructing 60 and 30 degrees"
        />
      ) : (
        <Player
          key="90"
          moves={MOVES_90}
          frame={{ min: [-3.2, -0.8], max: [3.2, 3.6] }}
          testId="ca90"
          label="Constructing 90 and 45 degrees"
        />
      )}
      <Note>
        {which === "135"
          ? "135° is a right angle plus half a right angle: build 90°, then bisect the 90° on the other side of the perpendicular and count from OA."
          : "Every other angle comes from these: 15° = half of 30°, 75° = 60° + 15°, 105° = 90° + 15°, 135° = 90° + 45°."}
      </Note>
    </Stage>
  );
}

// ---------- A triangle from three sides ----------

const TC: P2 = [38 / 14, Math.sqrt(25 - (38 / 14) ** 2)];
const TRIANGLE_MOVES: Move[] = [
  {
    say: "Draw AB = 7 cm with the ruler.",
    pts: { A: [0, 0], B: [7, 0] },
    named: ["A", "B"],
    segs: [{ a: "A", b: "B", label: "7 cm", side: 1 }],
  },
  {
    say: "Open the compasses to 5 cm. Centre A, draw an arc above AB.",
    arcs: [arc([0, 0], 5, deg(TC, [0, 0]) - 18, deg(TC, [0, 0]) + 18)],
  },
  {
    say: "Open to 6 cm. Centre B, draw an arc cutting the first at C.",
    pts: { C: TC },
    named: ["C"],
    arcs: [arc([7, 0], 6, deg(TC, [7, 0]) - 18, deg(TC, [7, 0]) + 18)],
  },
  {
    say: "Join AC and BC. The triangle has sides 7, 5 and 6 cm.",
    segs: [
      { a: "A", b: "C", label: "5 cm", tone: "leaf" },
      { a: "B", b: "C", label: "6 cm", tone: "leaf" },
    ],
  },
];

export function ConstructTriangleVisual() {
  return (
    <Stage testId="vis-construct-triangle">
      <Player
        moves={TRIANGLE_MOVES}
        frame={{ min: [-0.8, -1.2], max: [7.8, 5.6] }}
        testId="tri"
        label="Constructing a triangle from three sides"
      />
      <Note>
        If the two arcs are too short to meet (say 3 cm and 3 cm on a 7 cm base), there is no triangle: two sides must
        add to more than the third.
      </Note>
    </Stage>
  );
}

// ---------- Quadrilateral: parallelogram from two sides and an angle ----------

const QD = onCircle(60, 4);
const QC: P2 = [QD[0] + 6, QD[1]];
const QUAD_MOVES: Move[] = [
  {
    say: "Draw AB = 6 cm.",
    pts: { A: [0, 0], B: [6, 0] },
    named: ["A", "B"],
    segs: [{ a: "A", b: "B", label: "6 cm", side: 1 }],
  },
  {
    say: "Construct 60° at A (arc from A, same arc from the cut).",
    pts: { X: [2, 0], Y: onCircle(60, 2), Ae: onCircle(60, 5) },
    arcs: [arc([0, 0], 2, -6, 75), arc([2, 0], 2, 108, 132)],
    segs: [{ a: "A", b: "Ae", dashed: true }],
  },
  { say: "Mark D on that line with AD = 4 cm.", pts: { D: QD }, named: ["D"], arcs: [arc([0, 0], 4, 52, 68)] },
  {
    say: "From D draw an arc of 6 cm; from B an arc of 4 cm. They meet at C.",
    pts: { C: QC },
    named: ["C"],
    arcs: [arc(QD, 6, -10, 10), arc([6, 0], 4, 50, 70)],
  },
  {
    say: "Join BC and DC. Opposite sides are equal, so ABCD is a parallelogram.",
    segs: [
      { a: "A", b: "D", label: "4 cm", tone: "leaf" },
      { a: "D", b: "C", tone: "leaf" },
      { a: "B", b: "C", tone: "leaf" },
    ],
    angles: [{ at: "A", a: "B", b: "D", label: "60°", tone: "adire", radius: 22 }],
  },
];

export function ConstructQuadVisual() {
  return (
    <Stage testId="vis-construct-quad">
      <Player
        moves={QUAD_MOVES}
        frame={{ min: [-0.8, -1.2], max: [9, 4.4] }}
        testId="quad"
        label="Constructing a parallelogram"
      />
      <Note>
        Plan first: a rough sketch with the measurements tells you which side to draw first and where each arc goes.
      </Note>
    </Stage>
  );
}

// ---------- The quadrilateral family ----------

type Quad = "square" | "rectangle" | "rhombus" | "parallelogram" | "kite" | "trapezium";

const QUADS: Record<Quad, { pts: [P2, P2, P2, P2]; facts: [string, string][]; ticks: number[]; par: number[] }> = {
  square: {
    pts: [
      [0, 0],
      [3, 0],
      [3, 3],
      [0, 3],
    ],
    facts: [
      ["Sides", "all equal"],
      ["Angles", "all 90°"],
      ["Diagonals", "equal, cross at 90°"],
    ],
    ticks: [1, 1, 1, 1],
    par: [1, 2, 1, 2],
  },
  rectangle: {
    pts: [
      [0, 0],
      [4.4, 0],
      [4.4, 2.6],
      [0, 2.6],
    ],
    facts: [
      ["Sides", "opposite sides equal"],
      ["Angles", "all 90°"],
      ["Diagonals", "equal, bisect each other"],
    ],
    ticks: [1, 2, 1, 2],
    par: [1, 2, 1, 2],
  },
  rhombus: {
    pts: [
      [0, 0],
      [3, 0],
      [4.5, 2.6],
      [1.5, 2.6],
    ],
    facts: [
      ["Sides", "all equal"],
      ["Angles", "opposite angles equal"],
      ["Diagonals", "cross at 90°, bisect the angles"],
    ],
    ticks: [1, 1, 1, 1],
    par: [1, 2, 1, 2],
  },
  parallelogram: {
    pts: [
      [0, 0],
      [4, 0],
      [5.2, 2.4],
      [1.2, 2.4],
    ],
    facts: [
      ["Sides", "opposite sides equal and parallel"],
      ["Angles", "opposite equal; next-door add to 180°"],
      ["Diagonals", "bisect each other"],
    ],
    ticks: [1, 2, 1, 2],
    par: [1, 2, 1, 2],
  },
  kite: {
    pts: [
      [0, 0],
      [2, -1.4],
      [4.6, 0],
      [2, 1.4],
    ],
    facts: [
      ["Sides", "two pairs of equal next-door sides"],
      ["Angles", "one pair of opposite angles equal"],
      ["Diagonals", "cross at 90°"],
    ],
    ticks: [1, 2, 2, 1],
    par: [0, 0, 0, 0],
  },
  trapezium: {
    pts: [
      [0, 0],
      [5, 0],
      [3.6, 2.4],
      [1, 2.4],
    ],
    facts: [
      ["Sides", "one pair of parallel sides"],
      ["Angles", "angles between the parallels add to 180°"],
      ["Diagonals", "nothing special"],
    ],
    ticks: [0, 0, 0, 0],
    par: [1, 0, 1, 0],
  },
};

export function QuadFamilyVisual() {
  const [q, setQ] = useState<Quad>("rhombus");
  const fig = useMemo((): PlaneFigure => {
    const d = QUADS[q];
    const names = ["A", "B", "C", "D"];
    return {
      kind: "plane",
      frame: { min: [-0.8, -2], max: [5.8, 3.6] },
      points: Object.fromEntries(names.map((n, i) => [n, d.pts[i]])),
      named: names,
      polygons: [{ pts: names, tone: "danfo" }],
      segments: [
        ...names.map(
          (n, i): Seg => ({
            a: n,
            b: names[(i + 1) % 4],
            ...(d.ticks[i] ? { ticks: d.ticks[i] as 1 | 2 } : {}),
            ...(d.par[i] ? { parallel: d.par[i] as 1 | 2 } : {}),
          }),
        ),
        { a: "A", b: "C", dashed: true, tone: "adire" },
        { a: "B", b: "D", dashed: true, tone: "adire" },
      ],
    };
  }, [q]);
  return (
    <Stage testId="vis-quad-family">
      <Choice
        label="Quadrilateral"
        testId="qf"
        value={q}
        onChange={setQ}
        options={[
          { id: "square", text: "Square" },
          { id: "rectangle", text: "Rectangle" },
          { id: "rhombus", text: "Rhombus" },
          { id: "parallelogram", text: "Parallelogram" },
          { id: "kite", text: "Kite" },
          { id: "trapezium", text: "Trapezium" },
        ]}
      />
      <PlaneCanvas fig={fig} height={220} label={`A ${q} with its diagonals.`} testId="qf-svg" />
      <Readout testId="qf-readout" rows={QUADS[q].facts} />
      <Note>
        Dashes mark equal sides; arrows mark parallel sides. A square is a special rectangle and a special rhombus.
      </Note>
    </Stage>
  );
}

// ---------- Locus: plot points that obey a rule ----------

type LocusKind = "circle" | "bisector" | "parallel" | "angle";

function locusPoints(kind: LocusKind, n: number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < n; i++) {
    const s = ((i * 37) % 40) / 40; // spread the points out in a fixed shuffled order
    if (kind === "circle") out.push(onCircle(s * 360, 2));
    else if (kind === "bisector") out.push([0, -2.6 + s * 5.2]);
    else if (kind === "parallel") out.push([-3 + s * 6, i % 2 === 0 ? 1.4 : -1.4]);
    else {
      // Two lines crossing at ±30°: the points lie on the x-axis and y-axis.
      const t = -2.6 + s * 5.2;
      out.push(i % 2 === 0 ? [t, 0] : [0, t]);
    }
  }
  return out;
}

export function LocusVisual() {
  const [kind, setKind] = useState<LocusKind>("circle");
  const [n, setN] = useState(6);
  const fig = useMemo((): PlaneFigure => {
    const pts: Record<string, P2> = {};
    const segments: Seg[] = [];
    const curves: Curve[] = [];
    let named: string[] = [];
    if (kind === "circle") {
      pts.O = [0, 0];
      named = ["O"];
    } else if (kind === "bisector") {
      pts.A = [-1.6, 0];
      pts.B = [1.6, 0];
      named = ["A", "B"];
    } else if (kind === "parallel") {
      pts.L = [-3.2, 0];
      pts.M = [3.2, 0];
      segments.push({ a: "L", b: "M" });
    } else {
      // Two lines crossing at O, 30° apart from the x-axis each way.
      pts.O = [0, 0];
      pts.P1 = onCircle(30, 3.2);
      pts.P2 = onCircle(210, 3.2);
      pts.Q1 = onCircle(-30, 3.2);
      pts.Q2 = onCircle(150, 3.2);
      segments.push({ a: "P1", b: "P2" }, { a: "Q1", b: "Q2" });
    }
    const dots = locusPoints(kind, n);
    dots.forEach((p, i) => (pts[`d${i}`] = p));
    if (n >= 40) {
      if (kind === "circle") curves.push({ pts: arcPts([0, 0], 2, 0, 360), tone: "leaf", width: 2.4 });
      if (kind === "bisector")
        curves.push({
          pts: [
            [0, -2.8],
            [0, 2.8],
          ],
          tone: "leaf",
          width: 2.4,
        });
      if (kind === "parallel")
        curves.push(
          {
            pts: [
              [-3.2, 1.4],
              [3.2, 1.4],
            ],
            tone: "leaf",
            width: 2.4,
          },
          {
            pts: [
              [-3.2, -1.4],
              [3.2, -1.4],
            ],
            tone: "leaf",
            width: 2.4,
          },
        );
      if (kind === "angle")
        curves.push(
          {
            pts: [
              [-3, 0],
              [3, 0],
            ],
            tone: "leaf",
            width: 2.4,
            dashed: true,
          },
          {
            pts: [
              [0, -2.8],
              [0, 2.8],
            ],
            tone: "leaf",
            width: 2.4,
            dashed: true,
          },
        );
    }
    // A sample point with its equal distances shown.
    if (kind === "bisector" && n > 0)
      segments.push({ a: "A", b: "d0", dashed: true, tone: "adire" }, { a: "B", b: "d0", dashed: true, tone: "adire" });
    if (kind === "circle" && n > 0) segments.push({ a: "O", b: "d0", dashed: true, tone: "adire", label: "2 cm" });
    return {
      kind: "plane",
      frame: { min: [-3.4, -3], max: [3.4, 3] },
      points: pts,
      named,
      dots: [...named, ...dots.map((_, i) => `d${i}`)],
      segments,
      curves,
    };
  }, [kind, n]);
  const rule: Record<LocusKind, [string, string]> = {
    circle: ["Rule", "always 2 cm from O"],
    bisector: ["Rule", "same distance from A and B"],
    parallel: ["Rule", "always 1.4 cm from the line"],
    angle: ["Rule", "same distance from both lines"],
  };
  const path: Record<LocusKind, string> = {
    circle: "a circle, centre O",
    bisector: "the perpendicular bisector of AB",
    parallel: "two parallel lines, one each side",
    angle: "the two lines bisecting the angles",
  };
  return (
    <Stage testId="vis-locus">
      <Choice
        label="Rule"
        testId="locus-kind"
        value={kind}
        onChange={setKind}
        options={[
          { id: "circle", text: "From a point" },
          { id: "bisector", text: "From two points" },
          { id: "parallel", text: "From a line" },
          { id: "angle", text: "From two lines" },
        ]}
      />
      <PlaneCanvas
        fig={fig}
        height={240}
        label={`Points obeying the rule: ${rule[kind][1]}. The locus is ${path[kind]}.`}
        testId="locus-svg"
      />
      <Slider
        label="Points plotted"
        value={n}
        min={1}
        max={40}
        step={1}
        onChange={setN}
        testId="locus-n"
        left="1"
        right="all"
      />
      <Readout testId="locus-readout" rows={[rule[kind], ["Locus", n >= 40 ? path[kind] : "keep plotting…"]]} />
      <Note>A locus is the path traced by every point that obeys the rule. Plot a few, then join them up.</Note>
    </Stage>
  );
}

// ---------- Where two loci meet ----------

export function LociMeetVisual() {
  const [ab, setAb] = useState(5);
  const r = 3;
  const n = ab < 2 * r ? 2 : ab === 2 * r ? 1 : 0;
  const fig = useMemo((): PlaneFigure => {
    const A: P2 = [-ab / 2, 0];
    const B: P2 = [ab / 2, 0];
    const pts: Record<string, P2> = { A, B };
    const named = ["A", "B"];
    if (n > 0) {
      const h = Math.sqrt(Math.max(0, r * r - (ab / 2) ** 2));
      pts.P = [0, h];
      named.push("P");
      if (n === 2) {
        pts.Q = [0, -h];
        named.push("Q");
      }
    }
    return {
      kind: "plane",
      frame: { min: [-7.4, -3.6], max: [7.4, 3.6] },
      points: pts,
      named,
      dots: named,
      circles: [
        { c: "A", r },
        { c: "B", r },
      ],
      segments: [{ a: "A", b: "B", label: `${ab} cm`, side: 1 }],
    };
  }, [ab, n]);
  return (
    <Stage testId="vis-loci-meet">
      <PlaneCanvas
        fig={fig}
        height={220}
        label={`Circles of radius ${r} cm round A and B, ${ab} cm apart, meet at ${n} points.`}
        testId="lm-svg"
      />
      <Slider label="Distance AB (cm)" value={ab} min={2} max={9} step={1} onChange={setAb} testId="lm-ab" />
      <Readout
        testId="lm-readout"
        rows={[
          ["3 cm from A", "circle round A"],
          ["3 cm from B", "circle round B"],
          ["Points on both", `${n}`],
        ]}
      />
      <Note>
        Draw each locus, then look where they cross. AB less than 6 cm: two points. Exactly 6 cm: one. More: none.
      </Note>
    </Stage>
  );
}
