// src/components/lessons/solids/SolidsVisuals.tsx
// The hands-on pictures for the "Surface area and volume of solids" lesson:
// fold a box net, unroll a tin label and a party hat, stack coins, pour cones,
// split a cube into pyramids, Archimedes' slice, cut a cone into a frustum and
// pull a composite solid apart. Every picture is plain SVG drawn from code.
"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { v, type PaletteKey } from "@/config/palette";
import { SPRINGS } from "@/config/motion";
import { ConvexSolidLayer, SceneLayer, SOLID_H, SOLID_W, TurnableFrame, useTurn } from "@/components/geometry/SolidView";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  add,
  cone,
  cubeIntoThreePyramids,
  cylinder,
  fitFrame,
  frustum,
  merge,
  project,
  scale,
  sphereZone,
  translate,
  unrolledConeSide,
  unrolledCylinderSide,
  type Face,
  type Mesh,
  type Vec3,
  type View,
} from "@/lib/geometry/solid-mesh";

// ---------- Shared bits ----------

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  testId,
  left,
  right,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
  testId: string;
  left?: string;
  right?: string;
}) {
  const id = useId();
  return (
    <div className="w-full max-w-[420px] flex flex-col gap-1">
      <label htmlFor={id} className="font-display font-extrabold text-xs text-ink">
        {label}
      </label>
      <input
        id={id}
        name={testId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        data-testid={testId}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-8 accent-adire cursor-pointer"
      />
      {(left || right) && (
        <div className="flex justify-between text-[11px] font-bold text-ink/55">
          <span>{left}</span>
          <span>{right}</span>
        </div>
      )}
    </div>
  );
}

function Stage({ children, testId }: { children: ReactNode; testId: string }) {
  return (
    <div data-testid={testId} className="rounded-2xl border-2 border-line bg-surface-soft p-2.5 flex flex-col items-center gap-2">
      {children}
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="w-full max-w-[420px] text-sm text-ink/85 leading-snug">{children}</p>;
}

function SvgText({ x, y, children, size = 12.5, anchor = "middle" }: { x: number; y: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline="central"
      className="font-mono font-bold"
      fontSize={size}
      fill={v("ink")}
      stroke={v("chalk")}
      strokeWidth={3.5}
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}

/** As t goes 0 → 1 the camera rises from `from` to look more from above. */
function lift(view: View, t: number, to: number): View {
  return { yaw: view.yaw, pitch: view.pitch + (to - view.pitch) * t };
}

function quad(points: Vec3[], g: number): Mesh {
  return { vertices: points, faces: [{ v: [0, 1, 2, 3], g } satisfies Face] };
}

// ---------- 1. Box net folding ----------

const PAIR_TONES: readonly PaletteKey[] = ["danfo", "ankara", "leaf"];

/** The six faces of an l × b × h box, hinged on the base; t = 0 closed, 1 flat net. */
function boxNet(l: number, b: number, h: number, t: number): { mesh: Mesh; tone: number }[] {
  const phi = (Math.PI / 2) * t;
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const L = l / 2;
  const B = b / 2;
  const front: Vec3 = [0, c, s];
  const back: Vec3 = [0, c, -s];
  const left: Vec3 = [-s, c, 0];
  const right: Vec3 = [s, c, 0];
  const up = (p: Vec3, d: Vec3, k: number) => add(p, scale(d, k));
  const backTop = (x: number): Vec3 => up([x, 0, -B], back, h);
  const w: Vec3 = [0, Math.sin(Math.PI * t), Math.cos(Math.PI * t)];
  return [
    { mesh: quad([[-L, 0, -B], [L, 0, -B], [L, 0, B], [-L, 0, B]], 0), tone: 0 },
    { mesh: quad([backTop(-L), backTop(L), up(backTop(L), w, b), up(backTop(-L), w, b)], 0), tone: 0 },
    { mesh: quad([[-L, 0, B], [L, 0, B], up([L, 0, B], front, h), up([-L, 0, B], front, h)], 1), tone: 1 },
    { mesh: quad([[-L, 0, -B], [L, 0, -B], backTop(L), backTop(-L)], 1), tone: 1 },
    { mesh: quad([[-L, 0, -B], [-L, 0, B], up([-L, 0, B], left, h), up([-L, 0, -B], left, h)], 2), tone: 2 },
    { mesh: quad([[L, 0, -B], [L, 0, B], up([L, 0, B], right, h), up([L, 0, -B], right, h)], 2), tone: 2 },
  ];
}

export function BoxNetVisual() {
  const [t, setT] = useState(0);
  const [view, setView] = useTurn({ yaw: -28, pitch: 28 });
  const [l, b, h] = [4, 2.4, 1.8];
  const pieces = useMemo(() => boxNet(l, b, h, t), [t, l, b, h]);
  const frame = useMemo(() => fitFrame(boxNet(l, b, h, 1).map((p) => p.mesh), SOLID_W, SOLID_H, 12), [l, b, h]);
  const shown = lift(view, t, 70);
  return (
    <Stage testId="visual-box-net">
      <TurnableFrame view={shown} setView={(nv) => setView({ yaw: nv.yaw, pitch: nv.pitch - (70 - view.pitch) * t })} label="A box opening out into its net. Faces of the same colour are the same size." testId="box-net-svg">
        <SceneLayer pieces={pieces} view={shown} frame={frame} tones={PAIR_TONES} />
      </TurnableFrame>
      <Slider label="Open the box" value={t} min={0} max={1} step={0.02} onChange={setT} testId="box-net-slider" left="Closed box" right="Flat net" />
      <Note>Same colour, same size: top and bottom (l × b), front and back (l × h), the two ends (b × h). Three pairs, so we double three areas.</Note>
    </Stage>
  );
}

// ---------- 2. Tin label (cylinder) and party hat (cone) ----------

/** A disc of radius r hinged on a point, swung by angle th from lying flat to standing up. */
function hingedDisc(hinge: Vec3, r: number, th: number, upward: boolean, segments = 40): Mesh {
  const d: Vec3 = [0, (upward ? 1 : -1) * Math.sin(th), -Math.cos(th)];
  const centre = add(hinge, scale(d, r));
  const vertices: Vec3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments;
    vertices.push(add(add(centre, [r * Math.cos(a), 0, 0]), scale(d, r * Math.sin(a))));
  }
  return { vertices, faces: [{ v: vertices.map((_, i) => i), g: 0 }] };
}

function cylinderNet(r: number, h: number, t: number) {
  const th = (Math.PI / 2) * t;
  return [
    { mesh: unrolledCylinderSide(r, h, t), tone: 0 },
    { mesh: hingedDisc([0, h, r], r, th, true), tone: 1 },
    { mesh: hingedDisc([0, 0, r], r, th, false), tone: 1 },
  ];
}

export function CylinderUnrollVisual() {
  const [t, setT] = useState(0);
  const [turn, setView] = useTurn({ yaw: -18, pitch: 16 });
  // As the label comes off, the camera turns to face the flat net square-on.
  const yawNear = turn.yaw > 180 ? turn.yaw - 360 : turn.yaw;
  const view: View = { yaw: yawNear * (1 - t), pitch: turn.pitch + (4 - turn.pitch) * t };
  const r = 1;
  const h = 2.2;
  const pieces = useMemo(() => cylinderNet(r, h, t), [t]);
  const frame = useMemo(() => fitFrame(cylinderNet(r, h, 1).map((p) => p.mesh), SOLID_W, SOLID_H, 10), []);
  const flat = t > 0.97;
  const W = 2 * Math.PI * r;
  const P = (p: Vec3) => project(p, view, frame);
  const widthLabel = P([-W / 4, h + 0.25, r]);
  const hLabel = P([W / 2 + 0.25, h / 2, r]);
  return (
    <Stage testId="visual-cylinder-unroll">
      <TurnableFrame view={view} setView={(nv) => setView({ yaw: turn.yaw + (nv.yaw - view.yaw), pitch: turn.pitch + (nv.pitch - view.pitch) })} label="A tin's label peeling off into a rectangle, with the two circular ends folding out." testId="cylinder-unroll-svg">
        <SceneLayer pieces={pieces} view={view} frame={frame} tones={["danfo", "adire"]} />
        {flat && (
          <>
            <SvgText x={widthLabel[0]} y={widthLabel[1]}>2πr</SvgText>
            <SvgText x={hLabel[0]} y={hLabel[1]}>h</SvgText>
          </>
        )}
      </TurnableFrame>
      <Slider label="Peel the label" value={t} min={0} max={1} step={0.02} onChange={setT} testId="cylinder-unroll-slider" left="Tin" right="Flat net" />
      <Note>The label is a rectangle. Its height is h. Its width went once round the tin, so it is the circumference, 2πr. Area = 2πr × h.</Note>
    </Stage>
  );
}

/** Base circle path: first slides out along the floor, then rises to sit beside the flat sector. */
function coneBaseCentre(r: number, h: number, t: number): Vec3 {
  const l = Math.hypot(r, h);
  return [0, h * Math.max(0, 2 * t - 1), (l + r) * Math.min(1, 2 * t)];
}

function coneNet(r: number, h: number, t: number) {
  const centre = coneBaseCentre(r, h, t);
  const segs = 40;
  const verts: Vec3[] = Array.from({ length: segs }, (_, i) => {
    const a = (2 * Math.PI * i) / segs;
    return add(centre, [r * Math.cos(a), 0, r * Math.sin(a)]);
  });
  return [
    { mesh: unrolledConeSide(r, h, t), tone: 0 },
    { mesh: { vertices: verts, faces: [{ v: verts.map((_, i) => i), g: 0 }] }, tone: 1 },
  ];
}

export function ConeUnrollVisual() {
  const [t, setT] = useState(0);
  const [view, setView] = useTurn({ yaw: -20, pitch: 18 });
  const r = 1;
  const h = 2;
  const l = Math.hypot(r, h);
  const pieces = useMemo(() => coneNet(r, h, t), [t, r, h]);
  const frame = useMemo(() => fitFrame([...coneNet(r, h, 1), ...coneNet(r, h, 0)].map((p) => p.mesh), SOLID_W, SOLID_H, 10), [r, h]);
  const shown = lift(view, t, 72);
  const flat = t > 0.97;
  const P = (p: Vec3) => project(p, shown, frame);
  const lLabel = P([-0.55 * l, h, 0.45 * l]);
  const phi = Math.PI / 2 - ((2 * Math.PI * r) / l) * 0.3;
  const arcLabel = P([1.18 * l * Math.cos(phi), h, 1.18 * l * Math.sin(phi)]);
  return (
    <Stage testId="visual-cone-unroll">
      <TurnableFrame
        view={shown}
        setView={(nv) => setView({ yaw: nv.yaw, pitch: nv.pitch - (72 - view.pitch) * t })}
        label="A party hat cut open and flattened into a sector of a circle, with its base circle beside it."
        testId="cone-unroll-svg"
      >
        {/* While the base is still under the hat, draw it first so the hat covers it. */}
        {coneBaseCentre(r, h, t)[2] - r < l * 0.9 ? (
          <>
            <SceneLayer pieces={pieces.slice(1)} view={shown} frame={frame} tones={["adire"]} />
            <SceneLayer pieces={pieces.slice(0, 1)} view={shown} frame={frame} tones={["danfo"]} />
          </>
        ) : (
          <SceneLayer pieces={pieces} view={shown} frame={frame} tones={["danfo", "adire"]} />
        )}
        {flat && (
          <>
            <SvgText x={lLabel[0]} y={lLabel[1]}>l</SvgText>
            <SvgText x={arcLabel[0]} y={arcLabel[1]}>arc 2πr</SvgText>
          </>
        )}
      </TurnableFrame>
      <Slider label="Open the party hat" value={t} min={0} max={1} step={0.02} onChange={setT} testId="cone-unroll-slider" left="Cone" right="Flat net" />
      <Note>
        Flat, the hat is a slice of a big circle of radius l (the slant height). A full circle would have edge 2πl and area πl². Our slice has edge 2πr only, so it is the fraction r/l of that circle: area = (r/l) × πl² = πrl.
      </Note>
    </Stage>
  );
}

// ---------- 3. Coins: volume = base area × height ----------

export function CoinStackVisual() {
  const [n, setN] = useState(6);
  const [push, setPush] = useState(0);
  const R = 46;
  const ry = 14;
  const Htot = 150;
  const base = 205;
  const cx = 130;
  const thick = Htot / n;
  const coins = Array.from({ length: n }, (_, k) => {
    // A smooth lean, like pushing a pile of coins sideways.
    const off = push * 70 * Math.sin(((k + 0.5) / n) * Math.PI * 0.5);
    const y0 = base - k * thick;
    return { x: cx + off, y0, y1: y0 - thick };
  });
  return (
    <Stage testId="visual-coin-stack">
      <svg viewBox={`0 0 ${SOLID_W} ${SOLID_H}`} className="w-full max-w-[420px] h-auto" role="img" aria-label={`A pile of ${n} equal coins${push > 0 ? ", pushed sideways" : ""}. Its volume is the area of one coin times the height of the pile.`}>
        {coins.map((c, k) => (
          <g key={k}>
            <path
              d={`M${c.x - R},${c.y0} L${c.x - R},${c.y1} A${R},${ry} 0 0 0 ${c.x + R},${c.y1} L${c.x + R},${c.y0} A${R},${ry} 0 0 1 ${c.x - R},${c.y0} Z`}
              fill={v(k % 2 ? "danfo" : "ankara")}
              fillOpacity={0.55}
              stroke={v("ink")}
              strokeWidth={1.3}
            />
            <ellipse cx={c.x} cy={c.y1} rx={R} ry={ry} fill={v("danfo")} fillOpacity={0.85} stroke={v("ink")} strokeWidth={1.3} />
          </g>
        ))}
        <line x1={290} y1={base} x2={290} y2={base - Htot} stroke={v("ankara")} strokeWidth={2} />
        <SvgText x={300} y={base - Htot / 2} anchor="start">h</SvgText>
        <SvgText x={coins[n - 1].x} y={base - Htot - 2}>πr²</SvgText>
      </svg>
      <Slider label={`Cut into ${n} coins`} value={n} min={2} max={16} step={1} onChange={setN} testId="coin-count-slider" left="Thick slices" right="Thin slices" />
      <Slider label="Push the pile sideways" value={push} min={0} max={1} step={0.05} onChange={setPush} testId="coin-push-slider" left="Straight" right="Leaning" />
      <Note>Each coin holds (area of its face) × (its thickness). Add all the coins: πr² × h. Pushing the pile moves no coin&apos;s size, so a leaning cylinder holds the same. Any prism works the same way: cross-section × length.</Note>
    </Stage>
  );
}

/** Live cylinder with sliders: see what doubling r or h does. */
export function CylinderPlayground() {
  const [r, setR] = useState(7);
  const [h, setH] = useState(10);
  const [view, setView] = useTurn({ yaw: -30, pitch: 22 });
  const mesh = useMemo(() => cylinder(r, h), [r, h]);
  const frame = useMemo(() => fitFrame([cylinder(14, 20)], SOLID_W, SOLID_H, 10), []);
  const V = (22 / 7) * r * r * h;
  return (
    <Stage testId="visual-cylinder-play">
      <TurnableFrame view={view} setView={setView} label={`A cylinder of radius ${r} cm and height ${h} cm.`} testId="cylinder-play-svg">
        <ConvexSolidLayer mesh={mesh} view={view} frame={frame} />
      </TurnableFrame>
      <Slider label={`Radius r = ${r} cm`} value={r} min={3.5} max={14} step={3.5} onChange={setR} testId="play-r-slider" />
      <Slider label={`Height h = ${h} cm`} value={h} min={5} max={20} step={5} onChange={setH} testId="play-h-slider" />
      <p className="font-mono font-bold text-sm text-ink" data-testid="play-volume">
        V = 22/7 × {r}² × {h} = {Math.round(V * 100) / 100} cm³
      </p>
      <Note>Try it: double h and the volume doubles. Double r and it goes up four times, because r is squared.</Note>
    </Stage>
  );
}

// ---------- 4. Three cones fill the cylinder; three pyramids fill the cube ----------

export function PourConesVisual() {
  const [pours, setPours] = useState(0);
  const motionOn = useMotionEnabled();
  const left = 40;
  const right = 190;
  const top = 50;
  const bottom = 200;
  const w = 100;
  const hgt = bottom - top;
  const level = (Math.min(pours, 3) / 3) * hgt;
  return (
    <Stage testId="visual-pour">
      <svg viewBox={`0 0 ${SOLID_W} ${SOLID_H}`} className="w-full max-w-[420px] h-auto" role="img" aria-label={`A cone and a cylinder with the same base and height. ${pours} cones of water poured in; the cylinder is ${Math.min(pours, 3)} thirds full.`}>
        {/* Cone: full of water */}
        <polygon points={`${left},${bottom} ${left + w},${bottom} ${left + w / 2},${top}`} fill={v("adire")} fillOpacity={0.45} stroke={v("ink")} strokeWidth={1.8} />
        <ellipse cx={left + w / 2} cy={bottom} rx={w / 2} ry={9} fill={v("adire")} fillOpacity={0.3} stroke={v("ink")} strokeWidth={1.5} />
        {/* Cylinder */}
        <motion.rect
          x={right}
          width={w}
          initial={false}
          animate={{ y: bottom - level, height: level }}
          transition={motionOn ? SPRINGS.panel : { duration: 0 }}
          fill={v("adire")}
          fillOpacity={0.45}
        />
        <rect x={right} y={top} width={w} height={hgt} fill="none" stroke={v("ink")} strokeWidth={1.8} />
        <ellipse cx={right + w / 2} cy={top} rx={w / 2} ry={9} fill="none" stroke={v("ink")} strokeWidth={1.5} />
        <ellipse cx={right + w / 2} cy={bottom} rx={w / 2} ry={9} fill="none" stroke={v("ink")} strokeWidth={1.5} />
        {[1, 2].map((k) => (
          <line key={k} x1={right - 6} x2={right} y1={bottom - (k * hgt) / 3} y2={bottom - (k * hgt) / 3} stroke={v("ink")} strokeWidth={1.5} />
        ))}
        <SvgText x={left + w / 2} y={bottom + 24}>cone</SvgText>
        <SvgText x={right + w / 2} y={bottom + 24}>cylinder</SvgText>
        <SvgText x={right + w / 2} y={top - 22}>{`${Math.min(pours, 3)} of 3 cones`}</SvgText>
      </svg>
      <div className="flex gap-2">
        <button
          type="button"
          data-testid="pour-btn"
          disabled={pours >= 3}
          onClick={() => setPours((p) => p + 1)}
          className="min-h-[44px] rounded-xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-4 font-display font-extrabold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-default"
        >
          Pour one cone in
        </button>
        <button
          type="button"
          data-testid="pour-reset"
          onClick={() => setPours(0)}
          className="min-h-[44px] rounded-xl border-2 border-b-4 border-line border-b-line-strong bg-surface text-ink px-4 font-display font-extrabold text-sm cursor-pointer"
        >
          Empty it
        </button>
      </div>
      <Note>{pours >= 3 ? "Exactly three cones fill it. So a cone is one third of its cylinder: ⅓πr²h." : "Same base, same height. Pour and count."}</Note>
    </Stage>
  );
}

export function CubeSplitVisual() {
  const [spread, setSpread] = useState(0);
  const [view, setView] = useTurn({ yaw: -35, pitch: 24 });
  const a = 2;
  const pieces = useMemo(() => cubeIntoThreePyramids(a, spread).map((mesh, i) => ({ mesh, tone: i })), [spread]);
  const frame = useMemo(() => fitFrame(cubeIntoThreePyramids(a, 1), SOLID_W, SOLID_H, 10), []);
  return (
    <Stage testId="visual-cube-split">
      <TurnableFrame view={view} setView={setView} label="A cube made of three identical pyramids that share one corner." testId="cube-split-svg">
        <SceneLayer pieces={pieces} view={view} frame={frame} tones={["danfo", "ankara", "leaf"]} />
      </TurnableFrame>
      <Slider label="Pull the cube apart" value={spread} min={0} max={1} step={0.05} onChange={setSpread} testId="cube-split-slider" left="Cube" right="Three pyramids" />
      <Note>Three pyramids, all the same, make one cube. Each has the cube&apos;s base and height, so each is ⅓ × base area × height. Sliding a pyramid&apos;s tip sideways (like the coins) keeps its volume, so this works for every pyramid.</Note>
    </Stage>
  );
}

// ---------- 5. Archimedes: hemisphere = cylinder − cone ----------

export function ArchimedesVisual() {
  const [y, setY] = useState(0.5);
  const R = 70;
  const base = 175;
  const lx = 85;
  const rx = 235;
  const cutY = base - y * R;
  const disc = Math.sqrt(Math.max(0, 1 - y * y)) * R;
  const hole = y * R;
  const ry = (k: number) => k * 0.22;
  const area = (n: number) => Math.round(n * 100) / 100;
  return (
    <Stage testId="visual-archimedes">
      <svg viewBox={`0 0 ${SOLID_W} 230`} className="w-full max-w-[420px] h-auto" role="img" aria-label="Left: a hemisphere. Right: a cylinder of the same radius and height with a cone hollowed out. A cut at the same height gives slices of equal area.">
        {/* Hemisphere */}
        <path d={`M${lx - R},${base} A${R},${R} 0 0 1 ${lx + R},${base}`} fill={v("danfo")} fillOpacity={0.35} stroke={v("ink")} strokeWidth={1.8} />
        <ellipse cx={lx} cy={base} rx={R} ry={ry(R)} fill={v("danfo")} fillOpacity={0.25} stroke={v("ink")} strokeWidth={1.4} />
        {/* Cylinder with cone removed */}
        <rect x={rx - R} y={base - R} width={2 * R} height={R} fill={v("danfo")} fillOpacity={0.35} stroke={v("ink")} strokeWidth={1.8} />
        <polygon points={`${rx},${base} ${rx - R},${base - R} ${rx + R},${base - R}`} fill={v("chalk")} stroke={v("ink")} strokeWidth={1.4} strokeDasharray="5 4" />
        <ellipse cx={rx} cy={base - R} rx={R} ry={ry(R)} fill={v("chalk")} stroke={v("ink")} strokeWidth={1.4} />
        <ellipse cx={rx} cy={base} rx={R} ry={ry(R)} fill="none" stroke={v("ink")} strokeWidth={1.4} />
        {/* Cut */}
        <line x1={6} x2={SOLID_W - 6} y1={cutY} y2={cutY} stroke={v("ankara")} strokeWidth={1.6} strokeDasharray="6 4" />
        <ellipse cx={lx} cy={cutY} rx={disc} ry={ry(disc)} fill={v("ankara")} fillOpacity={0.75} stroke={v("ink")} strokeWidth={1.4} />
        <path
          d={`M${rx - R},${cutY} a${R},${ry(R)} 0 1 0 ${2 * R},0 a${R},${ry(R)} 0 1 0 ${-2 * R},0 Z M${rx - hole},${cutY} a${hole},${ry(hole)} 0 1 1 ${2 * hole},0 a${hole},${ry(hole)} 0 1 1 ${-2 * hole},0 Z`}
          fill={v("ankara")}
          fillOpacity={0.75}
          fillRule="evenodd"
          stroke={v("ink")}
          strokeWidth={1.4}
        />
        <SvgText x={lx} y={base + 30} size={11.5}>{`disc: π(r² − y²)`}</SvgText>
        <SvgText x={rx} y={base + 30} size={11.5}>{`ring: πr² − πy²`}</SvgText>
        <SvgText x={14} y={cutY - 10} anchor="start" size={11.5}>y</SvgText>
      </svg>
      <Slider label="Move the cut up and down" value={y} min={0} max={1} step={0.02} onChange={setY} testId="archimedes-slider" left="Bottom" right="Top" />
      <p className="font-mono font-bold text-xs text-ink" data-testid="archimedes-areas">
        With r = 1: disc = {area(Math.PI * (1 - y * y))}, ring = {area(Math.PI - Math.PI * y * y)}
      </p>
      <Note>
        At every height the two slices have the same area, so the two solids hold the same amount (like the coins). Cylinder − cone = πr³ − ⅓πr³ = ⅔πr³. That is the hemisphere, so a sphere is ⁴⁄₃πr³. Archimedes also showed the sphere&apos;s skin equals the side of the tin that just holds it: 2πr × 2r = 4πr².
      </Note>
    </Stage>
  );
}

// ---------- 6. Frustum: big cone − small cone ----------

export function FrustumCutVisual() {
  const [k, setK] = useState(0.5);
  const [view, setView] = useTurn({ yaw: -30, pitch: 20 });
  const R = 1.4;
  const H = 3;
  const h = H * k; // height of the frustum
  const r = R * (1 - k);
  const body = useMemo(() => frustum(R, Math.max(r, 0.001), h), [h, r]);
  const top = useMemo(() => translate(cone(Math.max(r, 0.001), H - h), [0, h, 0]), [h, r]);
  const frame = useMemo(() => fitFrame([cone(R, H)], SOLID_W, SOLID_H, 14), []);
  const lab = (p: Vec3) => project(p, view, frame);
  // Height lines beside the solid: the axis heights, moved sideways on screen.
  const px = R * frame.s + 16;
  const c0 = lab([0, 0, 0]);
  const ch = lab([0, h, 0]);
  const cH = lab([0, H, 0]);
  const h0 = [c0[0] + px, c0[1]];
  const h1 = [ch[0] + px, ch[1]];
  const H0 = [c0[0] - px, c0[1]];
  const H1 = [cH[0] - px, cH[1]];
  return (
    <Stage testId="visual-frustum">
      <TurnableFrame view={view} setView={setView} label="A cone with its top cut off. The piece left is a frustum; the dashed piece is the small cone removed." testId="frustum-svg">
        <ConvexSolidLayer mesh={top} view={view} frame={frame} ghost />
        <ConvexSolidLayer mesh={body} view={view} frame={frame} />
        <line x1={h0[0]} y1={h0[1]} x2={h1[0]} y2={h1[1]} stroke={v("ankara")} strokeWidth={2} strokeLinecap="round" />
        <line x1={H0[0]} y1={H0[1]} x2={H1[0]} y2={H1[1]} stroke={v("adire")} strokeWidth={2} strokeLinecap="round" />
        <SvgText x={h1[0] + 10} y={(h0[1] + h1[1]) / 2}>h</SvgText>
        <SvgText x={H1[0] - 10} y={(H0[1] + H1[1]) / 2}>H</SvgText>
      </TurnableFrame>
      <Slider label="Where to cut" value={k} min={0.2} max={0.85} step={0.05} onChange={setK} testId="frustum-slider" left="Thin slice" right="Most of the cone" />
      <Note>A bucket is a big cone with a small cone cut off. Volume = big cone − small cone. The two cones are similar, so r/R = (H − h)/H. Put that in and tidy up: V = ⅓πh(R² + Rr + r²).</Note>
    </Stage>
  );
}

// ---------- 7. Composite: pull the parts apart ----------

export function CompositeVisual() {
  const [gap, setGap] = useState(0);
  const [view, setView] = useTurn({ yaw: -30, pitch: 20 });
  const r = 1;
  const H = 2.2;
  const h = 1.3;
  const body = useMemo(() => cylinder(r, H), []);
  const tip = useMemo(() => translate(cone(r, h), [0, H + gap, 0]), [gap]);
  const dome = useMemo(() => sphereZone(r, -90, 0, [0, -gap, 0], 8, 40), [gap]);
  const frame = useMemo(() => fitFrame([merge(translate(cone(r, h), [0, H + 0.8, 0]), cylinder(r, H), sphereZone(r, -90, 0, [0, -0.8, 0]))], SOLID_W, SOLID_H, 10), []);
  // Draw farthest-down piece first so the upper ones sit in front when looking from above.
  return (
    <Stage testId="visual-composite">
      <TurnableFrame view={view} setView={setView} label="A solid made of a hemisphere, a cylinder and a cone, pulled apart into its three parts." testId="composite-svg">
        <ConvexSolidLayer mesh={dome} view={view} frame={frame} tone="leaf" />
        <ConvexSolidLayer mesh={body} view={view} frame={frame} tone="danfo" />
        <ConvexSolidLayer mesh={tip} view={view} frame={frame} tone="ankara" />
      </TurnableFrame>
      <Slider label="Pull the parts apart" value={gap} min={0} max={0.8} step={0.05} onChange={setGap} testId="composite-slider" left="Joined" right="Apart" />
      <Note>Volume: add the parts. Surface area: count only the outside skin. The circles where the parts join are hidden inside, so leave them out.</Note>
    </Stage>
  );
}
