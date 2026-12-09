// src/components/geometry/PlaneView.tsx
// Draws a flat figure (circle theorems, triangles, bearings) like a textbook
// diagram: clean lines, shaded angle marks, equal-length ticks and labels that
// sit outside the shape. Plain SVG; interactive pictures add drag handles.
"use client";

import { useId, useMemo, useRef, type ReactNode } from "react";
import { v } from "@/config/palette";
import { angleMark, layoutPlane, pointLabelPos, type P2, type PlaneFigure, type PlaneLayout, type Pt } from "@/lib/geometry/plane";

export const PLANE_W = 320;
export const PLANE_H = 240;

const f1 = (n: number) => n.toFixed(1);
/** Rounded so the server and the phone print exactly the same numbers. */
const q1 = (n: number) => Math.round(n * 10) / 10;
const fp = (p: Pt) => `${f1(p[0])},${f1(p[1])}`;

function Label({ at, children, size = 12.5, tone = "ink" }: { at: Pt; children: ReactNode; size?: number; tone?: "ink" | "ankara" | "adire" | "leaf" | "laterite" }) {
  return (
    <text
      x={q1(at[0])}
      y={q1(at[1])}
      textAnchor="middle"
      dominantBaseline="central"
      className="font-mono font-bold"
      fontSize={size}
      fill={v(tone)}
      stroke={v("chalk")}
      strokeWidth={3.5}
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}

const centroid = (pts: readonly Pt[]): Pt =>
  pts.length === 0 ? [0, 0] : [pts.reduce((t, p) => t + p[0], 0) / pts.length, pts.reduce((t, p) => t + p[1], 0) / pts.length];

/** Everything in a plane figure, drawn into an SVG that is already set up. */
export function PlaneLayer({ fig, layout }: { fig: PlaneFigure; layout: PlaneLayout }) {
  const { at } = layout;
  const named = fig.named ?? Object.keys(fig.points);
  const dots = fig.dots ?? named;
  // Names and side labels are pushed away from the middle of the picture.
  const centre: Pt = useMemo(() => {
    const c = fig.circles?.[0];
    if (c && at[c.c]) return at[c.c];
    const pts = named.map((n) => at[n]).filter(Boolean);
    if (pts.length === 0) return [layout.width / 2, layout.height / 2];
    return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  }, [at, fig.circles, layout.height, layout.width, named]);

  // Second choice, for a line through the circle's centre: the middle of the named points.
  const middle: Pt = useMemo(() => {
    const pts = named.map((n) => at[n]).filter(Boolean);
    if (pts.length === 0) return centre;
    return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  }, [at, centre, named]);
  const segs = (fig.segments ?? []).filter((s) => at[s.a] && at[s.b]);
  const angles = (fig.angles ?? []).filter((g) => at[g.at] && at[g.a] && at[g.b]);

  return (
    <g>
      {(fig.polygons ?? []).map((poly, i) => {
        const pts = poly.pts.map((n) => at[n]).filter(Boolean);
        return <polygon key={`poly-${i}`} points={pts.map(fp).join(" ")} fill={v(poly.tone ?? "danfo")} fillOpacity={0.22} stroke="none" />;
      })}
      {(fig.curves ?? []).map((cv, i) => (
        <path
          key={`curve-${i}`}
          d={cv.pts.map((p, k) => `${k === 0 ? "M" : "L"}${fp(layout.toScreen(p))}`).join("") + (cv.fill ? "Z" : "")}
          fill={cv.fill ? v(cv.fill) : "none"}
          fillOpacity={cv.fill ? 0.22 : undefined}
          stroke={cv.width === 0 ? "none" : v(cv.tone ?? "ink")}
          strokeWidth={cv.width ?? 2}
          strokeDasharray={cv.dashed ? "5 4" : undefined}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
      {(fig.circles ?? []).map((c, i) =>
        at[c.c] ? (
          <circle
            key={`circ-${i}`}
            cx={q1(at[c.c][0])}
            cy={q1(at[c.c][1])}
            r={q1(c.r * layout.scale)}
            fill="none"
            stroke={v("ink")}
            strokeWidth={1.8}
            strokeDasharray={c.dashed ? "5 4" : undefined}
          />
        ) : null,
      )}
      {angles.map((g, i) => {
        const m = angleMark(at[g.at], at[g.a], at[g.b], { reflex: g.reflex, right: g.right, radius: g.radius ?? (g.right ? 13 : 17) });
        const tone = v(g.tone ?? "adire");
        return (
          <path
            key={`ang-${i}`}
            d={`M${fp(at[g.at])}L${m.path.slice(1)}Z`}
            fill={tone}
            fillOpacity={0.2}
            stroke={tone}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        );
      })}
      {segs.map((s, i) => {
        const a = at[s.a];
        const b = at[s.b];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const marks: string[] = [];
        if (s.ticks) {
          for (let k = 0; k < s.ticks; k++) {
            const o = (k - (s.ticks - 1) / 2) * 4;
            const cx = mid[0] + ux * o;
            const cy = mid[1] + uy * o;
            marks.push(`M${f1(cx - uy * 5)},${f1(cy + ux * 5)}L${f1(cx + uy * 5)},${f1(cy - ux * 5)}`);
          }
        }
        if (s.parallel) {
          for (let k = 0; k < s.parallel; k++) {
            const cx = mid[0] + ux * (k * 6 - 2);
            const cy = mid[1] + uy * (k * 6 - 2);
            marks.push(
              `M${f1(cx - ux * 5 - uy * 4)},${f1(cy - uy * 5 + ux * 4)}L${f1(cx)},${f1(cy)}L${f1(cx - ux * 5 + uy * 4)},${f1(cy - uy * 5 - ux * 4)}`,
            );
          }
        }
        if (s.arrow) {
          marks.push(`M${f1(b[0] - ux * 9 - uy * 4.5)},${f1(b[1] - uy * 9 + ux * 4.5)}L${fp(b)}L${f1(b[0] - ux * 9 + uy * 4.5)},${f1(b[1] - uy * 9 - ux * 4.5)}`);
        }
        const stroke = s.tone ? v(s.tone) : v("ink");
        return (
          <g key={`seg-${i}`}>
            <line
              x1={q1(a[0])}
              y1={q1(a[1])}
              x2={q1(b[0])}
              y2={q1(b[1])}
              stroke={stroke}
              strokeWidth={s.tone ? 2.2 : 1.8}
              strokeDasharray={s.dashed ? "5 4" : undefined}
              strokeLinecap="round"
            />
            {marks.length > 0 && <path d={marks.join("")} stroke={stroke} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
      {(fig.north ?? []).map((n) =>
        at[n] ? (
          <g key={`north-${n}`}>
            <line x1={q1(at[n][0])} y1={q1(at[n][1])} x2={q1(at[n][0])} y2={q1(at[n][1] - 34)} stroke={v("leaf")} strokeWidth={1.6} />
            <path
              d={`M${f1(at[n][0] - 4.5)},${f1(at[n][1] - 27)}L${f1(at[n][0])},${f1(at[n][1] - 35)}L${f1(at[n][0] + 4.5)},${f1(at[n][1] - 27)}`}
              stroke={v("leaf")}
              strokeWidth={1.6}
              fill="none"
            />
            <Label at={[at[n][0], at[n][1] - 44]} size={11} tone="leaf">
              N
            </Label>
          </g>
        ) : null,
      )}
      {dots.map((n) => (at[n] ? <circle key={`dot-${n}`} cx={q1(at[n][0])} cy={q1(at[n][1])} r={2.8} fill={v("ink")} /> : null))}
      {segs.map((s, i) => {
        if (!s.label) return null;
        const a = at[s.a];
        const b = at[s.b];
        const t = s.labelAt ?? 0.5;
        const mid: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        let nx = -(b[1] - a[1]);
        let ny = b[0] - a[0];
        const len = Math.hypot(nx, ny) || 1;
        nx /= len;
        ny /= len;
        // Push the label away from the inside of its own shape when it has one.
        const poly = (fig.polygons ?? []).find((pg) => pg.pts.includes(s.a) && pg.pts.includes(s.b));
        const ref: Pt = poly ? centroid(poly.pts.map((n) => at[n]).filter(Boolean)) : centre;
        let away = (mid[0] - ref[0]) * nx + (mid[1] - ref[1]) * ny;
        if (Math.abs(away) <= 4) away = (mid[0] - middle[0]) * nx + (mid[1] - middle[1]) * ny;
        const sign = s.side ?? (Math.abs(away) > 4 ? (away >= 0 ? 1 : -1) : 1);
        // Clear the line by half the label's width (steep line) or height (flat line).
        const off = 6 + Math.abs(nx) * s.label.length * 3.8 + Math.abs(ny) * 8;
        return (
          <Label key={`slab-${i}`} at={[mid[0] + nx * off * sign, mid[1] + ny * off * sign]} tone={s.tone === "ankara" ? "ankara" : "ink"}>
            {s.label}
          </Label>
        );
      })}
      {angles.map((g, i) => {
        if (!g.label) return null;
        const r = g.radius ?? 17;
        const m = angleMark(at[g.at], at[g.a], at[g.b], { reflex: g.reflex, right: g.right, radius: r });
        // Narrow angles: move the label out until it clears both arms.
        const half = ((g.reflex ? 360 - m.degrees : m.degrees) * Math.PI) / 360;
        const dir: Pt = [m.label[0] - at[g.at][0], m.label[1] - at[g.at][1]];
        const dl = Math.hypot(dir[0], dir[1]) || 1;
        const want = Math.min(r + 45, Math.max(r + 12, 11 / Math.max(Math.sin(Math.min(half, Math.PI / 2)), 0.05) + g.label.length * 1.5));
        const p: Pt = [at[g.at][0] + (dir[0] / dl) * want, at[g.at][1] + (dir[1] / dl) * want];
        return (
          <Label key={`alab-${i}`} at={p} size={12} tone={g.tone === "ankara" ? "ankara" : g.tone === "leaf" ? "leaf" : "adire"}>
            {g.label}
          </Label>
        );
      })}
      {named.map((n) => {
        if (!at[n]) return null;
        const dir = fig.nameDir?.[n];
        const p =
          dir === undefined
            ? pointLabelPos(at[n], centre, 13)
            : ([at[n][0] + 13 * Math.cos((dir * Math.PI) / 180), at[n][1] - 13 * Math.sin((dir * Math.PI) / 180)] as Pt);
        return (
          <Label key={`name-${n}`} at={p} size={13}>
            {n}
          </Label>
        );
      })}
      {(fig.notes ?? []).map((n, i) => (
        <Label key={`note-${i}`} at={layout.toScreen(n.at)} size={11.5}>
          {n.text}
        </Label>
      ))}
    </g>
  );
}

export type DragHandle = {
  id: string;
  /** Where the handle is, in the figure's own coordinates. */
  at: P2;
  /** Called with the pointer position in the figure's coordinates. */
  onDrag: (p: P2) => void;
};

/**
 * An SVG box for a plane figure. Handles can be dragged with a finger or
 * mouse; every interactive picture also has sliders, so nothing needs a drag.
 */
export function PlaneCanvas({
  fig,
  label,
  testId,
  handles = [],
  children,
  height = PLANE_H,
}: {
  fig: PlaneFigure;
  label: string;
  testId?: string;
  handles?: readonly DragHandle[];
  children?: (layout: PlaneLayout) => ReactNode;
  height?: number;
}) {
  const layout = useMemo(() => layoutPlane(fig, PLANE_W, height), [fig, height]);
  const svgRef = useRef<SVGSVGElement>(null);
  const active = useRef<{ id: string; pointer: number } | null>(null);
  const titleId = useId();
  const toFigure = (clientX: number, clientY: number): P2 | null => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return layout.fromScreen([pt.x, pt.y]);
  };
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${PLANE_W} ${height}`}
      role="img"
      aria-labelledby={titleId}
      data-testid={testId}
      className="w-full max-w-[420px] h-auto select-none"
      style={{ touchAction: "pan-y" }}
      onPointerMove={(e) => {
        const a = active.current;
        if (!a || a.pointer !== e.pointerId) return;
        const p = toFigure(e.clientX, e.clientY);
        const h = handles.find((x) => x.id === a.id);
        if (p && h) h.onDrag(p);
      }}
      onPointerUp={() => {
        active.current = null;
      }}
      onPointerCancel={() => {
        active.current = null;
      }}
    >
      <title id={titleId}>{label}</title>
      <PlaneLayer fig={fig} layout={layout} />
      {children?.(layout)}
      {handles.map((h) => {
        const p = layout.toScreen(h.at);
        return (
          <g
            key={h.id}
            data-testid={testId ? `${testId}-handle-${h.id}` : undefined}
            style={{ touchAction: "none", cursor: "grab" }}
            onPointerDown={(e) => {
              active.current = { id: h.id, pointer: e.pointerId };
              svgRef.current?.setPointerCapture?.(e.pointerId);
              e.preventDefault();
            }}
          >
            <circle cx={q1(p[0])} cy={q1(p[1])} r={20} fill={v("chalk")} fillOpacity={0} />
            <circle cx={q1(p[0])} cy={q1(p[1])} r={8} fill={v("danfo")} fillOpacity={0.9} stroke={v("ink")} strokeWidth={1.6} />
          </g>
        );
      })}
    </svg>
  );
}

/** A labelled flat diagram for a question. */
export function PlaneFigureView({ figure, testId = "plane-figure" }: { figure: PlaneFigure; testId?: string }) {
  return (
    <figure className="m-0 rounded-2xl border-2 border-line bg-surface-soft p-2 flex flex-col items-center" data-testid={`${testId}-wrap`}>
      <PlaneCanvas fig={figure} label={figure.alt ?? "Diagram for the question."} testId={testId} />
    </figure>
  );
}
