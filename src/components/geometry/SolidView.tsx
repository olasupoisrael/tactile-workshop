// src/components/geometry/SolidView.tsx
// Draws a solid like a textbook diagram (shaded faces, dashed hidden edges,
// labelled measurements) as plain SVG. Learners turn it by dragging sideways
// or with the turn buttons. No WebGL, no downloads.
"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { v, type PaletteKey } from "@/config/palette";
import { buildFigure, describeFigure, startView, type BuiltFigure, type SolidFigure } from "@/lib/geometry/figures";
import {
  drawConvex,
  drawScene,
  fitFrame,
  project,
  sub,
  toView,
  type Frame,
  type Mesh,
  type Pt,
  type View,
} from "@/lib/geometry/solid-mesh";

const W = 320;
const H = 240;

const fmtPts = (pts: readonly Pt[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

function useTurn(initial: View, controlled?: View, onChange?: (v: View) => void) {
  const [own, setOwn] = useState(initial);
  const view = controlled ?? own;
  const set = (next: View) => {
    const clamped = { yaw: ((next.yaw % 360) + 360) % 360, pitch: Math.max(-15, Math.min(75, next.pitch)) };
    if (onChange) onChange(clamped);
    if (!controlled) setOwn(clamped);
  };
  return [view, set] as const;
}

/** Wraps an SVG scene with drag-to-turn and accessible turn buttons. */
export function TurnableFrame({
  view,
  setView,
  label,
  children,
  testId,
  showButtons = true,
  height = H,
}: {
  view: View;
  setView: (v: View) => void;
  label: string;
  children: ReactNode;
  testId?: string;
  showButtons?: boolean;
  height?: number;
}) {
  const drag = useRef<{ x: number; y: number; view: View; id: number; mouse: boolean } | null>(null);
  const titleId = useId();
  return (
    <div className="flex flex-col items-center gap-1.5 w-full">
      <svg
        viewBox={`0 0 ${W} ${height}`}
        role="img"
        aria-labelledby={titleId}
        tabIndex={0}
        data-testid={testId}
        className="w-full max-w-[420px] h-auto select-none cursor-grab active:cursor-grabbing outline-none focus-visible:ring-2 focus-visible:ring-adire rounded-xl"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, view, id: e.pointerId, mouse: e.pointerType === "mouse" };
          (e.currentTarget as SVGSVGElement).setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          setView({ yaw: d.view.yaw - dx * 0.6, pitch: d.mouse ? d.view.pitch + dy * 0.4 : d.view.pitch });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setView({ ...view, yaw: view.yaw + 15 });
          else if (e.key === "ArrowRight") setView({ ...view, yaw: view.yaw - 15 });
          else if (e.key === "ArrowUp") setView({ ...view, pitch: view.pitch + 10 });
          else if (e.key === "ArrowDown") setView({ ...view, pitch: view.pitch - 10 });
          else return;
          e.preventDefault();
        }}
      >
        <title id={titleId}>{label}</title>
        {children}
      </svg>
      {showButtons && (
        <div className="flex items-center gap-1.5" role="group" aria-label="Turn the shape">
          {[
            { k: "left", text: "↺ Turn", d: { yaw: 25, pitch: 0 } },
            { k: "up", text: "Tilt up", d: { yaw: 0, pitch: 12 } },
            { k: "down", text: "Tilt down", d: { yaw: 0, pitch: -12 } },
            { k: "right", text: "Turn ↻", d: { yaw: -25, pitch: 0 } },
          ].map((b) => (
            <button
              key={b.k}
              type="button"
              data-testid={testId ? `${testId}-turn-${b.k}` : undefined}
              onClick={() => setView({ yaw: view.yaw + b.d.yaw, pitch: view.pitch + b.d.pitch })}
              className="min-h-[36px] rounded-lg border-2 border-line border-b-4 border-b-line-strong bg-surface px-2.5 font-display font-extrabold text-[11px] text-ink cursor-pointer hover:bg-danfo/20"
            >
              {b.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Shaded faces + crease edges of one convex solid. */
export function ConvexSolidLayer({
  mesh,
  view,
  frame,
  tone = "danfo",
  ghost = false,
}: {
  mesh: Mesh;
  view: View;
  frame: Frame;
  tone?: PaletteKey;
  ghost?: boolean;
}) {
  const model = useMemo(() => drawConvex(mesh, view, frame), [mesh, view, frame]);
  // Faces grouped into a few light levels so a sphere is a handful of paths, not hundreds.
  const buckets = useMemo(() => {
    const b = new Map<number, string[]>();
    for (const f of model.faces) {
      const level = Math.round(f.light * 8);
      const list = b.get(level) ?? [];
      list.push(`M${fmtPts(f.pts).replace(/ /g, "L")}Z`);
      b.set(level, list);
    }
    return [...b.entries()].sort((a, c) => a[0] - c[0]);
  }, [model]);
  const seg = (s: readonly [Pt, Pt][]) => s.map(([a, b]) => `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`).join("");
  if (ghost) {
    return (
      <g>
        <path d={seg(model.visible)} stroke={v("ink")} strokeOpacity={0.45} strokeWidth={1.2} strokeDasharray="4 4" fill="none" />
        <path d={seg(model.hidden)} stroke={v("ink")} strokeOpacity={0.3} strokeWidth={1} strokeDasharray="3 5" fill="none" />
      </g>
    );
  }
  return (
    <g>
      {buckets.map(([level, paths]) => (
        <path
          key={level}
          d={paths.join("")}
          fill={v(tone)}
          fillOpacity={0.2 + level * 0.065}
          stroke={v(tone)}
          strokeOpacity={0.2 + level * 0.065}
          strokeWidth={0.6}
        />
      ))}
      <path d={seg(model.hidden)} stroke={v("ink")} strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="5 4" fill="none" strokeLinecap="round" />
      <path d={seg(model.visible)} stroke={v("ink")} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Painter's-order pieces: unrolling sheets, a cube pulled apart. */
export function SceneLayer({
  pieces,
  view,
  frame,
  tones,
}: {
  pieces: readonly { mesh: Mesh; tone: number }[];
  view: View;
  frame: Frame;
  tones: readonly PaletteKey[];
}) {
  const faces = useMemo(() => drawScene(pieces, view, frame), [pieces, view, frame]);
  return (
    <g>
      {faces.map((f, i) => (
        <g key={i}>
          <polygon
            points={fmtPts(f.pts)}
            fill={v(tones[f.tone % tones.length])}
            fillOpacity={f.back ? 0.45 + f.light * 0.2 : 0.6 + f.light * 0.35}
            stroke={v(tones[f.tone % tones.length])}
            strokeOpacity={0.4}
            strokeWidth={0.5}
          />
          {f.edges.length > 0 && (
            <path
              d={f.edges.map(([a, b]) => `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`).join("")}
              stroke={v("ink")}
              strokeWidth={1.6}
              fill="none"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
    </g>
  );
}

function Labels({ built, view, frame }: { built: BuiltFigure; view: View; frame: Frame }) {
  const centre = project(frame.centre, view, frame);
  return (
    <g>
      {built.rings.map((ring, i) => {
        const front: string[] = [];
        const back: string[] = [];
        for (let k = 0; k + 1 < ring.points.length; k++) {
          const a = ring.points[k];
          const b = ring.points[k + 1];
          const z = toView(sub(a, ring.centre), view)[2];
          const pa = project(a, view, frame);
          const pb = project(b, view, frame);
          (z >= 0 ? front : back).push(`M${pa[0].toFixed(1)},${pa[1].toFixed(1)}L${pb[0].toFixed(1)},${pb[1].toFixed(1)}`);
        }
        return (
          <g key={i}>
            <path d={back.join("")} stroke={v("ink")} strokeOpacity={0.5} strokeWidth={1.1} strokeDasharray="4 4" fill="none" />
            <path d={front.join("")} stroke={v("ink")} strokeWidth={1.4} fill="none" />
          </g>
        );
      })}
      {built.rightAngles.map((ra, i) => {
        const at = project(ra.at, view, frame);
        const u = project(ra.u, view, frame);
        const w = project(ra.v, view, frame);
        const corner: Pt = [u[0] + w[0] - at[0], u[1] + w[1] - at[1]];
        return (
          <polyline
            key={`ra-${i}`}
            points={fmtPts([u, corner, w])}
            fill="none"
            stroke={v("ankara")}
            strokeWidth={1.3}
          />
        );
      })}
      {built.labels.map((lab, i) => {
        const a = project(lab.a, view, frame);
        const b = project(lab.b, view, frame);
        const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        let nx = -(b[1] - a[1]);
        let ny = b[0] - a[0];
        const len = Math.hypot(nx, ny) || 1;
        nx /= len;
        ny /= len;
        // Edge labels sit outside the shape; line labels sit beside their line.
        const away = (mid[0] - centre[0]) * nx + (mid[1] - centre[1]) * ny;
        const outward = away >= 0 ? 1 : -1;
        const sign = lab.side ?? (lab.kind === "edge" || Math.abs(away) > 6 ? outward : 1);
        const off = lab.kind === "edge" ? 13 : 10;
        const tx = mid[0] + nx * off * sign;
        const ty = mid[1] + ny * off * sign;
        return (
          <g key={`lab-${i}`}>
            {lab.kind === "line" && (
              <line
                x1={a[0].toFixed(1)}
                y1={a[1].toFixed(1)}
                x2={b[0].toFixed(1)}
                y2={b[1].toFixed(1)}
                stroke={v("ankara")}
                strokeWidth={1.8}
                strokeDasharray={lab.inside ? "5 3" : undefined}
                strokeLinecap="round"
              />
            )}
            <text
              x={tx.toFixed(1)}
              y={ty.toFixed(1)}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-mono font-bold"
              fontSize={12.5}
              fill={v("ink")}
              stroke={v("chalk")}
              strokeWidth={3.5}
              paintOrder="stroke"
            >
              {lab.text}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** A labelled solid from a figure spec. Turnable unless `still`. */
export function SolidFigureView({
  figure,
  still = false,
  testId = "solid-figure",
  tone = "danfo",
  initialView,
}: {
  figure: SolidFigure;
  still?: boolean;
  testId?: string;
  tone?: PaletteKey;
  initialView?: View;
}) {
  const built = useMemo(() => buildFigure(figure), [figure]);
  const frame = useMemo(() => fitFrame([built.mesh], W, H, 18), [built]);
  const [view, setView] = useTurn(initialView ?? startView(figure));
  const label = `${describeFigure(figure)}${still ? "" : " Drag sideways or use the buttons to turn it."}`;
  const body = (
    <>
      <ConvexSolidLayer mesh={built.mesh} view={view} frame={frame} tone={tone} />
      <Labels built={built} view={view} frame={frame} />
    </>
  );
  return (
    <figure className="m-0 rounded-2xl border-2 border-line bg-surface-soft p-2 flex flex-col items-center gap-1" data-testid={`${testId}-wrap`}>
      <TurnableFrame view={view} setView={setView} label={label} testId={testId} showButtons={!still}>
        {body}
      </TurnableFrame>
      {!still && <figcaption className="text-[11px] font-bold text-ink/55">Drag to turn it round</figcaption>}
    </figure>
  );
}

export { useTurn, W as SOLID_W, H as SOLID_H };
