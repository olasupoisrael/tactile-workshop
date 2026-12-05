// src/components/manipulatives/VisualDiagram.tsx
// Flat editorial SVG diagrams and visual scaffolds aligned with CAST palette tokens.
"use client";

import { MathText } from "@/components/math/MathText";
import { v } from "@/config/palette";
import { describeVisualDiagram } from "@/lib/diagram-a11y";
import type { VisualDiagramSpec } from "@/lib/curriculum/types";
import type { Language } from "@/lib/language-prefs";

function assertNever(val: never): never {
  throw new Error(`Unhandled diagram variant: ${JSON.stringify(val)}`);
}

function parseDegreeHint(raw?: string): number | null {
  if (!raw) return null;
  const m = raw.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const num = Number(m[0]);
  return Number.isFinite(num) ? num : null;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function arrowHeadPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  size = 8,
): { points: string; shaftEndX: number; shaftEndY: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) {
    return {
      points: `${x2},${y2} ${x2},${y2} ${x2},${y2}`,
      shaftEndX: x2,
      shaftEndY: y2,
    };
  }
  const ux = dx / len;
  const uy = dy / len;
  const bx = x2 - ux * size;
  const by = y2 - uy * size;
  const px = -uy * (size * 0.48);
  const py = ux * (size * 0.48);
  return {
    points: `${x2.toFixed(1)},${y2.toFixed(1)} ${(bx + px).toFixed(1)},${(by + py).toFixed(1)} ${(bx - px).toFixed(1)},${(by - py).toFixed(1)}`,
    shaftEndX: bx,
    shaftEndY: by,
  };
}

export function VisualDiagram({
  diagram,
  lang,
}: {
  diagram: VisualDiagramSpec;
  lang: Language;
}) {
  const description = describeVisualDiagram(diagram, lang);

  switch (diagram.kind) {
    case "route-strip": {
      return (
        <figure
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3 sm:p-3.5 flex flex-col gap-3 m-0"
          data-testid="diagram-route-strip"
        >
          <figcaption className="sr-only">{description}</figcaption>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg bg-adire/10 text-adire px-2.5 py-0.5 font-display font-extrabold text-xs">
              {lang === "pcm" ? "Bus Route" : "Route Map"}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {diagram.speedLabel && (
                <span className="rounded-full border border-adire-lip bg-adire text-chalk px-2.5 py-0.5 font-mono text-[11px] font-bold">
                  {diagram.speedLabel}
                </span>
              )}
              {diagram.kmMarks && (
                <span className="rounded-full border border-danfo-lip bg-danfo/35 text-ink px-2.5 py-0.5 font-mono text-xs font-bold">
                  {diagram.kmMarks.join(" · ")}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {diagram.stops.map((stop, idx) => {
              const active = idx === diagram.activeIndex;
              const passed = idx < diagram.activeIndex;
              return (
                <div
                  key={`${stop}-${idx}`}
                  className={`rounded-xl border-2 border-b-4 px-1.5 sm:px-2 py-2 text-center flex flex-col items-center gap-1 font-display font-bold text-xs min-w-0 ${active
                    ? "border-danfo-lip bg-danfo text-ink"
                    : passed
                      ? "border-leaf-lip bg-leaf text-chalk"
                      : "border-line border-b-line-strong bg-surface text-ink"
                    }`}
                >
                  <span
                    className={`rounded-full w-5 h-5 flex items-center justify-center font-mono text-[10px] font-bold ${active
                      ? "bg-ink text-danfo"
                      : passed
                        ? "bg-surface text-ink"
                        : "bg-surface-soft text-ink/75"
                      }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="w-full truncate">{stop}</span>
                </div>
              );
            })}
          </div>
        </figure>
      );
    }

    case "coord-grid": {
      const [x1, y1] = diagram.p1;
      const [x2, y2] = diagram.p2;
      const minX = Math.min(-2, x1, x2) - 1;
      const maxX = Math.max(4, x1, x2) + 1;
      const minY = Math.min(-2, y1, y2) - 1;
      const maxY = Math.max(4, y1, y2) + 1;

      const left = 32;
      const right = 248;
      const top = 18;
      const bottom = 146;
      const mapX = (x: number) => left + ((x - minX) / (maxX - minX)) * (right - left);
      const mapY = (y: number) => bottom - ((y - minY) / (maxY - minY)) * (bottom - top);
      const ox = mapX(0);
      const oy = mapY(0);
      const ax = mapX(x1);
      const ay = mapY(y1);
      const bx = mapX(x2);
      const by = mapY(y2);

      const xSpan = maxX - minX;
      const ySpan = maxY - minY;
      const xStep = xSpan > 14 ? Math.ceil(xSpan / 10) : 1;
      const yStep = ySpan > 14 ? Math.ceil(ySpan / 8) : 1;

      const gridX: number[] = [];
      for (let gx = Math.ceil(minX); gx <= Math.floor(maxX); gx += xStep) {
        gridX.push(gx);
      }
      const gridY: number[] = [];
      for (let gy = Math.ceil(minY); gy <= Math.floor(maxY); gy += yStep) {
        gridY.push(gy);
      }

      const labelAAnchor = ax > 205 ? "end" : "start";
      const labelADX = ax > 205 ? -8 : 8;
      const labelADY = ay < 30 ? 13 : -7;

      const labelBAnchor = bx > 195 ? "end" : "start";
      const labelBDX = bx > 195 ? -8 : 8;
      const labelBDY = by > 132 ? -8 : 14;

      return (
        <div
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3 flex flex-col gap-2"
          data-testid="diagram-coord-grid"
        >
          <svg
            viewBox="0 0 280 165"
            className="w-full max-w-sm mx-auto h-40"
            role="img"
            aria-label={description}
          >
            <title>{description}</title>
            {gridX.map((gx) => (
              <line
                key={`gx-${gx}`}
                x1={mapX(gx)}
                y1={top - 4}
                x2={mapX(gx)}
                y2={bottom + 4}
                stroke={v("ink")}
                strokeOpacity={0.12}
                strokeWidth={1}
              />
            ))}
            {gridY.map((gy) => (
              <line
                key={`gy-${gy}`}
                x1={left - 4}
                y1={mapY(gy)}
                x2={right + 4}
                y2={mapY(gy)}
                stroke={v("ink")}
                strokeOpacity={0.12}
                strokeWidth={1}
              />
            ))}

            <line x1={left - 8} y1={oy} x2={right + 10} y2={oy} stroke={v("ink")} strokeWidth={1.75} />
            <line x1={ox} y1={top - 6} x2={ox} y2={bottom + 8} stroke={v("ink")} strokeWidth={1.75} />
            <circle cx={ox} cy={oy} r={3} fill={v("ink")} />
            <text x={right + 14} y={oy + 3} fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
              x
            </text>
            <text x={ox + 5} y={top - 4} fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
              y
            </text>

            {/* Right-triangle rise/run dashed guide */}
            <polyline
              points={`${ax},${ay} ${bx},${ay} ${bx},${by}`}
              fill="none"
              stroke={v("adire")}
              strokeWidth={1.5}
              strokeDasharray="4 3"
              strokeOpacity={0.65}
            />

            <line x1={ax} y1={ay} x2={bx} y2={by} stroke={v("ankara")} strokeWidth={3} />
            <circle cx={ax} cy={ay} r={5.5} fill={v("danfo")} stroke={v("ink")} strokeWidth={2} />
            <text
              x={ax + labelADX}
              y={ay + labelADY}
              textAnchor={labelAAnchor}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill={v("ink")}
            >
              A({x1},{y1})
            </text>

            <circle cx={bx} cy={by} r={5.5} fill={v("leaf")} stroke={v("ink")} strokeWidth={2} />
            <text
              x={bx + labelBDX}
              y={by + labelBDY}
              textAnchor={labelBAnchor}
              fontSize="10.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill={v("ink")}
            >
              B({x2},{y2})
            </text>
          </svg>

          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs font-bold">
            <span className="rounded-lg border-2 border-danfo-lip bg-danfo text-ink px-2.5 py-0.5">
              A({x1}, {y1})
            </span>
            <span className="rounded-lg border-2 border-leaf-lip bg-leaf text-chalk px-2.5 py-0.5">
              B({x2}, {y2})
            </span>
          </div>
        </div>
      );
    }

    case "market-crate": {
      const bgMap = {
        danfo: "border-danfo-lip bg-danfo text-ink",
        leaf: "border-leaf-lip bg-leaf text-chalk",
        ankara: "border-ankara-lip bg-ankara text-ink",
        laterite: "border-laterite-lip bg-laterite text-chalk",
        adire: "border-adire-lip bg-adire text-chalk",
      } as const;
      return (
        <figure
          className="m-0 flex flex-col gap-2"
          data-testid="diagram-market-crate"
        >
          <figcaption className="sr-only">{description}</figcaption>
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            {diagram.items.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-xl border-2 border-b-4 px-3 py-2 sm:px-3.5 sm:py-2.5 flex items-baseline justify-between gap-2 ${bgMap[item.accent]}`}
              >
                <span className="font-display font-extrabold text-xs">{item.label[lang]}</span>
                <span className="font-mono text-base font-bold">{item.value}</span>
              </div>
            ))}
          </div>
        </figure>
      );
    }

    case "bar-chart": {
      const maxVal = Math.max(1, ...diagram.bars.map((b) => b.value));
      return (
        <figure
          className="m-0 rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3 sm:p-3.5 flex flex-col gap-2.5"
          data-testid="diagram-bar-chart"
        >
          <figcaption className="sr-only">{description}</figcaption>
          {diagram.bars.map((bar, idx) => {
            const pct = Math.max(8, Math.round((bar.value / maxVal) * 100));
            const barBg =
              idx % 3 === 0 ? "bg-leaf text-chalk" : idx % 3 === 1 ? "bg-danfo text-ink" : "bg-adire text-chalk";
            return (
              <div
                key={`${bar.label}-${idx}`}
                className="grid grid-cols-[minmax(48px,68px)_minmax(0,1fr)_auto] items-center gap-2 sm:gap-2.5 font-mono text-xs font-bold"
              >
                <span className="truncate min-w-0">{bar.label}</span>
                <div className="rounded-xl border border-line-strong bg-surface h-7 p-0.5 min-w-0">
                  <div
                    className={`h-full rounded-lg ${barBg}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-right min-w-[46px] shrink-0">
                  {bar.value} {diagram.unit}
                </span>
              </div>
            );
          })}
        </figure>
      );
    }

    case "shape-measure": {
      return (
        <div
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3"
          data-testid="diagram-shape-measure"
        >
          <svg
            viewBox="0 0 280 148"
            className="w-full max-w-sm mx-auto h-36"
            role="img"
            aria-label={description}
          >
            <title>{description}</title>
            {diagram.shape === "rectangle" && (
              <>
                <rect
                  x="52"
                  y="32"
                  width="166"
                  height="78"
                  rx="8"
                  fill={v("danfo")}
                  fillOpacity={0.55}
                  stroke={v("ink")}
                  strokeWidth={3}
                />
                <rect x="52" y="98" width="12" height="12" fill={v("chalk")} stroke={v("ink")} strokeWidth={1.75} />
                <text x="135" y="23" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                  {diagram.labels[0]}
                </text>
                <text x="228" y="75" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                  {diagram.labels[1]}
                </text>
                {diagram.labels[2] && (
                  <text x="135" y="130" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("adire")}>
                    {diagram.labels[2]}
                  </text>
                )}
              </>
            )}

            {diagram.shape === "right-triangle" && (
              <>
                <polygon
                  points="64,116 64,26 212,116"
                  fill={v("danfo")}
                  fillOpacity={0.5}
                  stroke={v("ink")}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
                {diagram.angleArc ? (
                  <>
                    <path
                      d="M 184 116 A 28 28 0 0 1 188 101"
                      fill="none"
                      stroke={v("ankara")}
                      strokeWidth={2.5}
                      strokeDasharray="4 2"
                    />
                    <text x="176" y="108" textAnchor="end" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
                      {diagram.angleArc}
                    </text>
                  </>
                ) : (
                  <rect x="64" y="102" width="14" height="14" fill={v("chalk")} stroke={v("ink")} strokeWidth={2} />
                )}
                <text x="52" y="74" textAnchor="end" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                  {diagram.labels[0]}
                </text>
                <text x="138" y="135" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                  {diagram.labels[1]}
                </text>
                <text x="150" y="62" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
                  {diagram.labels[2]}
                </text>
              </>
            )}

            {diagram.shape === "angle-line" && (
              <>
                <line x1="26" y1="108" x2="254" y2="108" stroke={v("ink")} strokeWidth={3} strokeLinecap="round" />
                <line x1="140" y1="108" x2="204" y2="30" stroke={v("ankara")} strokeWidth={3} strokeLinecap="round" />
                <circle cx="140" cy="108" r={4} fill={v("ink")} />
                <path d="M 106 108 A 34 34 0 0 1 162 82" fill="none" stroke={v("adire")} strokeWidth={2.5} />
                <path d="M 162 82 A 34 34 0 0 1 174 108" fill="none" stroke={v("ankara")} strokeWidth={3} strokeDasharray="5 3" />
                <text x="96" y="84" textAnchor="end" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("adire")}>
                  {diagram.labels[0]}
                </text>
                <text x="184" y="92" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
                  {diagram.labels[1]}
                </text>
                {diagram.angleArc && (
                  <text x="140" y="132" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                    {diagram.angleArc}
                  </text>
                )}
              </>
            )}

            {diagram.shape === "circle-chord" && (
              <>
                <circle cx="140" cy="74" r="54" fill={v("danfo")} fillOpacity={0.18} stroke={v("ink")} strokeWidth={3} />
                <circle cx="140" cy="74" r="3.5" fill={v("ink")} />
                <polyline points="94,104 140,20 186,104" fill="none" stroke={v("adire")} strokeWidth={2.5} strokeLinejoin="round" />
                <polyline points="94,104 140,74 186,104" fill="none" stroke={v("ankara")} strokeWidth={2.5} strokeDasharray="6 3" strokeLinejoin="round" />
                <text x="140" y="50" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill={v("adire")}>
                  {diagram.labels[0]}
                </text>
                <text x="140" y="98" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
                  {diagram.labels[1]}
                </text>
              </>
            )}

            {diagram.shape === "bearing" && (() => {
              const cx = 140;
              const cy = 80;
              const rayLen = 54;
              const rawDeg = parseDegreeHint(diagram.angleArc) ?? parseDegreeHint(diagram.labels[0]) ?? 58;
              const deg = ((rawDeg % 360) + 360) % 360 || 58;
              const rad = (deg * Math.PI) / 180;
              const tx = cx + rayLen * Math.sin(rad);
              const ty = cy - rayLen * Math.cos(rad);
              const arcR = 24;
              const ax = cx + arcR * Math.sin(rad);
              const ay = cy - arcR * Math.cos(rad);
              const largeArc = deg > 180 ? 1 : 0;
              const rayArrow = arrowHeadPoints(cx, cy, tx, ty, 8);
              const northArrow = arrowHeadPoints(cx, cy, cx, cy - 58, 7);
              const labelSideX = Math.sin(rad) >= 0 ? tx + 8 : tx - 8;
              const labelAnchor = Math.sin(rad) >= 0 ? "start" : "end";
              const arcMidRad = rad / 2;
              const arcLabelX = cx + 36 * Math.sin(arcMidRad);
              const arcLabelY = cy - 36 * Math.cos(arcMidRad);

              return (
                <>
                  <line x1={cx - 56} y1={cy} x2={cx + 56} y2={cy} stroke={v("ink")} strokeOpacity={0.22} strokeDasharray="3 3" strokeWidth={1.5} />
                  <line x1={cx} y1={cy} x2={cx} y2={cy + 52} stroke={v("ink")} strokeOpacity={0.22} strokeDasharray="3 3" strokeWidth={1.5} />
                  <line x1={cx} y1={cy} x2={northArrow.shaftEndX} y2={northArrow.shaftEndY} stroke={v("ink")} strokeWidth={2.5} />
                  <polygon points={northArrow.points} fill={v("ink")} />
                  <text x={cx} y={14} textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                    N
                  </text>

                  <path
                    d={`M ${cx} ${cy - arcR} A ${arcR} ${arcR} 0 ${largeArc} 1 ${ax.toFixed(1)} ${ay.toFixed(1)}`}
                    fill="none"
                    stroke={v("adire")}
                    strokeWidth={2.5}
                    strokeDasharray="4 2"
                  />
                  <line
                    x1={cx}
                    y1={cy}
                    x2={rayArrow.shaftEndX}
                    y2={rayArrow.shaftEndY}
                    stroke={v("ankara")}
                    strokeWidth={3.5}
                  />
                  <polygon points={rayArrow.points} fill={v("ankara")} stroke={v("ink")} strokeWidth={0.8} />
                  <circle cx={cx} cy={cy} r={4} fill={v("ink")} />

                  <text
                    x={arcLabelX}
                    y={arcLabelY}
                    textAnchor={Math.sin(arcMidRad) >= 0 ? "start" : "end"}
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight="bold"
                    fill={v("adire")}
                  >
                    {diagram.angleArc ?? diagram.labels[0]}
                  </text>
                  {diagram.labels[1] &&
                    diagram.labels[1] !== (diagram.angleArc ?? diagram.labels[0]) && (
                      <text
                        x={labelSideX}
                        y={ty + 4}
                        textAnchor={labelAnchor}
                        fontSize="11"
                        fontFamily="monospace"
                        fontWeight="bold"
                        fill={v("laterite")}
                      >
                        {diagram.labels[1]}
                      </text>
                    )}
                </>
              );
            })()}

            {diagram.shape === "cylinder" && (
              <>
                <path
                  d="M 74 34 L 74 114 A 48 13 0 0 0 170 114 L 170 34 Z"
                  fill={v("danfo")}
                  fillOpacity={0.38}
                  stroke={v("ink")}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
                <path
                  d="M 74 114 A 48 13 0 0 1 170 114"
                  fill="none"
                  stroke={v("ink")}
                  strokeWidth={1.75}
                  strokeDasharray="4 3"
                  strokeOpacity={0.55}
                />
                <ellipse
                  cx="122"
                  cy="34"
                  rx="48"
                  ry="13"
                  fill={v("chalk")}
                  stroke={v("ink")}
                  strokeWidth={3}
                />
                <circle cx="122" cy="34" r="3" fill={v("ink")} />
                <line x1="122" y1="34" x2="170" y2="34" stroke={v("ankara")} strokeWidth={2.5} strokeDasharray="5 3" />
                <text x="146" y="16" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
                  {diagram.labels[0]}
                </text>

                {/* Height dimension bracket */}
                <line x1="186" y1="34" x2="186" y2="114" stroke={v("adire")} strokeWidth={2} />
                <line x1="181" y1="34" x2="191" y2="34" stroke={v("adire")} strokeWidth={2} />
                <line x1="181" y1="114" x2="191" y2="114" stroke={v("adire")} strokeWidth={2} />
                <text x="196" y="78" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill={v("adire")}>
                  {diagram.labels[1]}
                </text>
                {diagram.labels[2] && (
                  <text x="122" y="141" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                    {diagram.labels[2]}
                  </text>
                )}
              </>
            )}

            {diagram.shape === "cone" && (
              <>
                <path
                  d="M 134 22 L 82 114 A 52 14 0 0 0 186 114 Z"
                  fill={v("ankara")}
                  fillOpacity={0.32}
                  stroke={v("ink")}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
                <ellipse
                  cx="134"
                  cy="114"
                  rx="52"
                  ry="14"
                  fill={v("chalk")}
                  fillOpacity={0.6}
                  stroke={v("ink")}
                  strokeWidth={2.5}
                />
                <line x1="134" y1="22" x2="134" y2="114" stroke={v("adire")} strokeWidth={2.2} strokeDasharray="4 3" />
                <line x1="134" y1="114" x2="186" y2="114" stroke={v("laterite")} strokeWidth={2.4} />
                <circle cx="134" cy="114" r="3" fill={v("ink")} />
                <text x="160" y="138" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
                  {diagram.labels[0]}
                </text>
                <text x="124" y="74" textAnchor="end" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill={v("adire")}>
                  {diagram.labels[1]}
                </text>
                {diagram.labels[2] && (
                  <text x="174" y="68" fontSize="11.5" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                    {diagram.labels[2]}
                  </text>
                )}
              </>
            )}

            {diagram.shape === "sphere" && (
              <>
                <circle
                  cx="140"
                  cy="74"
                  r="52"
                  fill={v("leaf")}
                  fillOpacity={0.25}
                  stroke={v("ink")}
                  strokeWidth={3}
                />
                <ellipse
                  cx="140"
                  cy="74"
                  rx="52"
                  ry="16"
                  fill="none"
                  stroke={v("adire")}
                  strokeWidth={2}
                  strokeDasharray="5 3"
                />
                <circle cx="140" cy="74" r="3.5" fill={v("ink")} />
                <line x1="140" y1="74" x2="192" y2="74" stroke={v("laterite")} strokeWidth={2.8} />
                <text x="166" y="65" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
                  {diagram.labels[0]}
                </text>
                {diagram.labels[1] && (
                  <text x="140" y="141" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                    {diagram.labels[1]}
                  </text>
                )}
              </>
            )}

            {diagram.shape === "sector" && (() => {
              const cx = 128;
              const cy = 84;
              const r = 56;
              const rawAngle = parseDegreeHint(diagram.angleArc) ?? parseDegreeHint(diagram.labels[1]) ?? 72;
              const deg = clamp(rawAngle, 35, 240);
              const rad = (deg * Math.PI) / 180;
              const largeArc = deg > 180 ? 1 : 0;
              const ex = cx + r * Math.cos(rad);
              const ey = cy - r * Math.sin(rad);
              const arcR = 20;
              const ax = cx + arcR * Math.cos(rad);
              const ay = cy - arcR * Math.sin(rad);
              const midRad = rad / 2;
              const arcLblX = cx + 31 * Math.cos(midRad);
              const arcLblY = cy - 31 * Math.sin(midRad);
              const arcAnchor =
                Math.abs(Math.cos(midRad)) < 0.25 ? "middle" : Math.cos(midRad) > 0 ? "start" : "end";

              return (
                <>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={v("ink")}
                    strokeOpacity={0.2}
                    strokeDasharray="4 4"
                    strokeWidth={2}
                  />
                  <path
                    d={`M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 ${largeArc} 0 ${ex.toFixed(1)} ${ey.toFixed(1)} Z`}
                    fill={v("danfo")}
                    fillOpacity={0.55}
                    stroke={v("ink")}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax.toFixed(1)} ${ay.toFixed(1)}`}
                    fill="none"
                    stroke={v("ankara")}
                    strokeWidth={2.5}
                    strokeDasharray="4 2"
                  />
                  <circle cx={cx} cy={cy} r={3.5} fill={v("ink")} />
                  <text
                    x={cx + r / 2}
                    y={cy + 16}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontFamily="monospace"
                    fontWeight="bold"
                    fill={v("ink")}
                  >
                    {diagram.labels[0]}
                  </text>
                  <text
                    x={arcLblX}
                    y={arcLblY + 3}
                    textAnchor={arcAnchor}
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight="bold"
                    fill={v("laterite")}
                  >
                    {diagram.angleArc ?? diagram.labels[1]}
                  </text>
                  {diagram.labels[2] && (
                    <text
                      x={cx + (r + 12) * Math.cos(midRad)}
                      y={cy - (r + 12) * Math.sin(midRad)}
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="bold"
                      fill={v("adire")}
                    >
                      {diagram.labels[2]}
                    </text>
                  )}
                </>
              );
            })()}
          </svg>
        </div>
      );
    }

    case "place-blocks": {
      return (
        <figure
          className="m-0 rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3 sm:p-3.5 flex flex-wrap gap-2.5 sm:gap-3 items-stretch justify-center font-mono text-xs font-bold"
          data-testid="diagram-place-blocks"
        >
          <figcaption className="sr-only">{description}</figcaption>
          {diagram.hundreds !== undefined && (
            <div className="rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-3.5 py-2.5 text-center min-w-[84px] sm:min-w-[96px] flex flex-col justify-between gap-1">
              <div className="text-2xl leading-none">{diagram.hundreds}</div>
              <div className="text-[10px] tracking-wide">Hundreds (×100)</div>
            </div>
          )}
          <div className="rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-3.5 py-2.5 text-center min-w-[84px] sm:min-w-[96px] flex flex-col justify-between gap-1">
            <div className="text-2xl leading-none">{diagram.tens}</div>
            <div className="text-[10px] tracking-wide">Tens (×10)</div>
          </div>
          <div className="rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-3.5 py-2.5 text-center min-w-[84px] sm:min-w-[96px] flex flex-col justify-between gap-1">
            <div className="text-2xl leading-none">{diagram.ones}</div>
            <div className="text-[10px] tracking-wide">Units (×1)</div>
          </div>
        </figure>
      );
    }

    case "venn-2": {
      return (
        <div
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3"
          data-testid="diagram-venn-2"
        >
          <svg
            viewBox="0 0 280 144"
            className="w-full max-w-sm mx-auto h-36"
            role="img"
            aria-label={description}
          >
            <title>{description}</title>
            <rect
              x="8"
              y="6"
              width="264"
              height="132"
              rx="10"
              fill={v("chalk")}
              stroke={v("ink")}
              strokeWidth={2}
            />
            <circle
              cx="106"
              cy="76"
              r="46"
              fill={v("danfo")}
              fillOpacity={0.38}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <circle
              cx="174"
              cy="76"
              r="46"
              fill={v("adire")}
              fillOpacity={0.26}
              stroke={v("adire")}
              strokeDasharray="6 3"
              strokeWidth={2.5}
            />
            <text x="72" y="24" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
              {diagram.setALabel}
            </text>
            <text x="208" y="24" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
              {diagram.setBLabel}
            </text>
            <text x="82" y="80" textAnchor="middle" fontSize="13" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
              {diagram.onlyA}
            </text>
            <text x="140" y="80" textAnchor="middle" fontSize="13.5" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
              {diagram.both}
            </text>
            <text x="198" y="80" textAnchor="middle" fontSize="13" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
              {diagram.onlyB}
            </text>
            {diagram.outside !== undefined && (
              <text x="260" y="128" textAnchor="end" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                Outside: {diagram.outside}
              </text>
            )}
          </svg>
        </div>
      );
    }

    case "matrix-2x2": {
      return (
        <figure
          className="m-0 rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3 sm:p-4 flex items-center justify-center gap-2 sm:gap-3 font-mono text-base sm:text-lg font-bold max-w-full overflow-x-auto"
          data-testid="diagram-matrix-2x2"
        >
          <figcaption className="sr-only">{description}</figcaption>
          <span className="rounded-lg bg-adire text-chalk px-2.5 py-1 text-sm shrink-0">M =</span>
          <div className="border-l-4 border-r-4 border-ink rounded-lg bg-surface px-2.5 sm:px-4 py-2 grid grid-cols-2 gap-2 sm:gap-3 text-center">
            <span className="rounded-lg bg-danfo/30 border border-danfo-lip px-2.5 sm:px-3 py-1">{diagram.a}</span>
            <span className="rounded-lg bg-adire/10 border border-line-strong px-2.5 sm:px-3 py-1">{diagram.b}</span>
            <span className="rounded-lg bg-adire/10 border border-line-strong px-2.5 sm:px-3 py-1">{diagram.c}</span>
            <span className="rounded-lg bg-danfo/30 border border-danfo-lip px-2.5 sm:px-3 py-1">{diagram.d}</span>
          </div>
        </figure>
      );
    }

    case "sequence-tiles": {
      return (
        <figure
          className="m-0 rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3.5 flex flex-wrap items-center justify-center gap-2"
          data-testid="diagram-sequence-tiles"
        >
          <figcaption className="sr-only">{description}</figcaption>
          {diagram.terms.map((t, i) => (
            <span
              key={i}
              className={`rounded-xl border-2 border-b-4 px-3.5 py-2 font-mono text-sm sm:text-base font-bold ${t === "?"
                ? "border-danfo-lip bg-danfo text-ink"
                : t === "..."
                  ? "border-line-strong bg-surface text-ink/75 border-dashed"
                  : "border-line border-b-line-strong bg-surface text-ink"
                }`}
            >
              {t === "?" || t === "..." ? t : <MathText text={String(t)} />}
            </span>
          ))}
        </figure>
      );
    }

    case "vector-grid": {
      const xs = [0, ...diagram.vectors.map((vec) => vec.dx)];
      const ys = [0, ...diagram.vectors.map((vec) => vec.dy)];
      const minX = Math.min(-1, ...xs) - 1;
      const maxX = Math.max(2, ...xs) + 1;
      const minY = Math.min(-1, ...ys) - 1;
      const maxY = Math.max(2, ...ys) + 1;

      const left = 28;
      const right = 252;
      const top = 18;
      const bottom = 150;
      const mapX = (x: number) => left + ((x - minX) / (maxX - minX)) * (right - left);
      const mapY = (y: number) => bottom - ((y - minY) / (maxY - minY)) * (bottom - top);
      const ox = mapX(0);
      const oy = mapY(0);

      const xSpan = maxX - minX;
      const ySpan = maxY - minY;
      const xStep = xSpan > 14 ? Math.ceil(xSpan / 10) : 1;
      const yStep = ySpan > 14 ? Math.ceil(ySpan / 8) : 1;

      const gridX: number[] = [];
      for (let gx = Math.ceil(minX); gx <= Math.floor(maxX); gx += xStep) {
        gridX.push(gx);
      }
      const gridY: number[] = [];
      for (let gy = Math.ceil(minY); gy <= Math.floor(maxY); gy += yStep) {
        gridY.push(gy);
      }

      const pillClass = {
        danfo: "border-danfo-lip bg-danfo text-ink border-solid",
        ankara: "border-ankara-lip bg-ankara text-ink border-dashed",
        leaf: "border-leaf-lip bg-leaf text-chalk border-solid",
        adire: "border-adire-lip bg-adire text-chalk border-dotted",
      } as const;
      const vectorDash = [undefined, "7 3", "3 3", "10 3 2 3"] as const;

      return (
        <div
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3 flex flex-col gap-2.5"
          data-testid="diagram-vector-grid"
        >
          <div className="rounded-xl border border-line bg-surface p-1.5">
            <svg
              viewBox="0 0 280 168"
              className="w-full max-w-sm mx-auto h-40"
              role="img"
              aria-label={description}
            >
              <title>{description}</title>
              {gridX.map((gx) => (
                <line
                  key={`vgx-${gx}`}
                  x1={mapX(gx)}
                  y1={top - 4}
                  x2={mapX(gx)}
                  y2={bottom + 4}
                  stroke={v("ink")}
                  strokeOpacity={0.12}
                  strokeWidth={1}
                />
              ))}
              {gridY.map((gy) => (
                <line
                  key={`vgy-${gy}`}
                  x1={left - 4}
                  y1={mapY(gy)}
                  x2={right + 4}
                  y2={mapY(gy)}
                  stroke={v("ink")}
                  strokeOpacity={0.12}
                  strokeWidth={1}
                />
              ))}

              <line x1={left - 6} y1={oy} x2={right + 8} y2={oy} stroke={v("ink")} strokeWidth={1.75} />
              <line x1={ox} y1={top - 6} x2={ox} y2={bottom + 6} stroke={v("ink")} strokeWidth={1.75} />
              <circle cx={ox} cy={oy} r={3.5} fill={v("ink")} />
              <text x={right + 12} y={oy + 3} fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                x
              </text>
              <text x={ox + 5} y={top - 3} fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                y
              </text>

              {diagram.vectors.map((vec, idx) => {
                const px = mapX(vec.dx);
                const py = mapY(vec.dy);
                const strokeColor = vec.accent === "danfo" ? v("ink") : v(vec.accent);
                const arrowColor = v(vec.accent);
                const arrow = arrowHeadPoints(ox, oy, px, py, 9);
                const tipAnchor = px > 215 ? "end" : "start";
                const tipDX = px > 215 ? -8 : 8;
                const tipDY = py < 28 ? 12 : -6;
                return (
                  <g key={`${vec.label}-${idx}`}>
                    {vec.dx !== 0 && vec.dy !== 0 && (
                      <polyline
                        points={`${ox},${oy} ${px},${oy} ${px},${py}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeOpacity={0.45}
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                      />
                    )}
                    <line
                      x1={ox}
                      y1={oy}
                      x2={arrow.shaftEndX}
                      y2={arrow.shaftEndY}
                      stroke={arrowColor}
                      strokeWidth={3.5}
                      strokeDasharray={vectorDash[idx % vectorDash.length]}
                      strokeLinecap="round"
                    />
                    <polygon
                      points={arrow.points}
                      fill={arrowColor}
                      stroke={v("ink")}
                      strokeWidth={1}
                      strokeLinejoin="round"
                    />
                    <text
                      x={px + tipDX}
                      y={py + tipDY}
                      textAnchor={tipAnchor}
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="bold"
                      fill={v("ink")}
                    >
                      {vec.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {diagram.vectors.map((vec, idx) => (
              <span
                key={`${vec.label}-pill-${idx}`}
                className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 font-mono text-xs font-bold ${pillClass[vec.accent]}`}
              >
                <span aria-hidden="true">{["—", "--", "··", "—·"][idx % 4]}</span>
                {vec.label} = ({vec.dx}, {vec.dy})
              </span>
            ))}
          </div>
        </div>
      );
    }

    case "calculus-curve": {
      const modeBadge =
        diagram.mode === "tangent"
          ? { label: "TANGENT SLOPE", cls: "bg-danfo text-ink" }
          : diagram.mode === "turning-point"
            ? { label: "TURNING POINT", cls: "bg-ankara text-ink" }
            : { label: "DEFINITE AREA", cls: "bg-leaf text-chalk" };

      const inverted = /-\s*\d*\s*x/i.test(diagram.fnLabel) && !/x\^?2\s*-/.test(diagram.fnLabel);
      const xMinPlot = 34;
      const xMaxPlot = 248;
      const axisY = 128;

      const span = Math.max(1, diagram.xEnd - diagram.xStart);
      const xStartSvg = diagram.mode === "area" ? 72 : 52;
      const xEndSvg = diagram.mode === "area" ? 216 : 232;
      const mapDomainX = (x: number) =>
        xStartSvg + ((x - diagram.xStart) / span) * (xEndSvg - xStartSvg);

      // Build smooth mathematical curve in normalized u in [0, 1]
      const evalSvgY = (u: number): number => {
        if (diagram.mode === "turning-point") {
          const offset = (u - 0.5) * 2;
          return inverted ? 36 + 76 * offset * offset : 108 - 76 * offset * offset;
        }
        if (diagram.mode === "area") {
          return 112 - (16 + 64 * u * u);
        }
        // tangent mode: smooth rising curve
        return 116 - (10 + 82 * u * u);
      };

      const steps = 36;
      const curvePts: [number, number][] = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = xMinPlot + u * (xMaxPlot - xMinPlot);
        const py = evalSvgY(u);
        curvePts.push([px, py]);
      }
      const curvePath = curvePts
        .map(([px, py], i) => `${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`)
        .join(" ");

      // Area polygon between xStartSvg and xEndSvg
      const areaPts: [number, number][] = [];
      if (diagram.mode === "area") {
        const u0 = (xStartSvg - xMinPlot) / (xMaxPlot - xMinPlot);
        const u1 = (xEndSvg - xMinPlot) / (xMaxPlot - xMinPlot);
        areaPts.push([xStartSvg, axisY]);
        for (let i = 0; i <= 24; i++) {
          const u = u0 + (i / 24) * (u1 - u0);
          const px = xMinPlot + u * (xMaxPlot - xMinPlot);
          areaPts.push([px, evalSvgY(u)]);
        }
        areaPts.push([xEndSvg, axisY]);
      }

      const highlightDomainX = diagram.highlightX ?? (diagram.xStart + diagram.xEnd) / 2;
      const hxSvg =
        diagram.mode === "turning-point"
          ? xMinPlot + 0.5 * (xMaxPlot - xMinPlot)
          : clamp(mapDomainX(highlightDomainX), xMinPlot + 30, xMaxPlot - 30);
      const hu = (hxSvg - xMinPlot) / (xMaxPlot - xMinPlot);
      const hySvg = evalSvgY(hu);

      // Analytical SVG derivative dy/dx for tangent line
      const slopePx =
        diagram.mode === "turning-point"
          ? 0
          : (-164 * hu) / (xMaxPlot - xMinPlot);
      const tanSpan = 42;
      const tx1 = hxSvg - tanSpan;
      const ty1 = hySvg - slopePx * tanSpan;
      const tx2 = hxSvg + tanSpan;
      const ty2 = hySvg + slopePx * tanSpan;

      return (
        <div
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3 flex flex-col gap-2.5"
          data-testid="diagram-calculus-curve"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg border border-adire-lip bg-adire text-chalk px-2.5 py-0.5 font-mono text-xs font-bold">
              <MathText text={diagram.fnLabel} />
            </span>
            <span className={`rounded-full px-2.5 py-0.5 font-display font-extrabold text-[11px] ${modeBadge.cls}`}>
              {modeBadge.label}
            </span>
          </div>

          <div className="rounded-xl border border-line bg-surface p-1.5">
            <svg
              viewBox="0 0 280 156"
              className="w-full max-w-sm mx-auto h-40"
              role="img"
              aria-label={description}
            >
              <title>{description}</title>
              {/* Axes */}
              <line x1="22" y1={axisY} x2="262" y2={axisY} stroke={v("ink")} strokeWidth={2} />
              <line x1="42" y1="14" x2="42" y2="142" stroke={v("ink")} strokeWidth={2} />
              <text x="266" y={axisY + 4} fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                x
              </text>
              <text x="47" y="18" fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                y
              </text>

              {diagram.mode === "area" && (
                <>
                  <polygon
                    points={areaPts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ")}
                    fill={v("leaf")}
                    fillOpacity={0.28}
                  />
                  <line
                    x1={xStartSvg}
                    y1={axisY}
                    x2={xStartSvg}
                    y2={evalSvgY((xStartSvg - xMinPlot) / (xMaxPlot - xMinPlot))}
                    stroke={v("leaf")}
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={xEndSvg}
                    y1={axisY}
                    x2={xEndSvg}
                    y2={evalSvgY((xEndSvg - xMinPlot) / (xMaxPlot - xMinPlot))}
                    stroke={v("leaf")}
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                  <text x={xStartSvg} y={axisY + 14} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                    {diagram.xStart}
                  </text>
                  <text x={xEndSvg} y={axisY + 14} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                    {diagram.xEnd}
                  </text>
                </>
              )}

              <path d={curvePath} fill="none" stroke={v("adire")} strokeWidth={3} strokeLinecap="round" />

              {(diagram.mode === "tangent" || diagram.mode === "turning-point") && (
                <>
                  <line
                    x1={hxSvg}
                    y1={hySvg}
                    x2={hxSvg}
                    y2={axisY}
                    stroke={v("ink")}
                    strokeOpacity={0.45}
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={tx1}
                    y1={ty1}
                    x2={tx2}
                    y2={ty2}
                    stroke={v("ankara")}
                    strokeWidth={2.75}
                    strokeDasharray="6 3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={hxSvg}
                    cy={hySvg}
                    r={5.5}
                    fill={diagram.mode === "turning-point" ? v("ankara") : v("danfo")}
                    stroke={v("ink")}
                    strokeWidth={2}
                  />
                  <text
                    x={hxSvg}
                    y={axisY + 14}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontFamily="monospace"
                    fontWeight="bold"
                    fill={v("ink")}
                  >
                    x={highlightDomainX}
                  </text>
                  {diagram.mode === "turning-point" && (
                    <text
                      x={hxSvg}
                      y={hySvg - 12}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight="bold"
                      fill={v("laterite")}
                    >
                      dy/dx = 0
                    </text>
                  )}
                </>
              )}
            </svg>
          </div>

          {diagram.note && (
            <div className="rounded-xl border border-danfo-lip bg-danfo/25 px-3 py-1.5 font-mono text-xs font-bold text-ink">
              <MathText text={diagram.note} />
            </div>
          )}
        </div>
      );
    }

    case "force-diagram": {
      const leftArrow = arrowHeadPoints(104, 72, 26, 72, 9);
      const rightArrow = arrowHeadPoints(196, 72, 274, 72, 9);

      return (
        <div
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-3 flex flex-col gap-2"
          data-testid="diagram-force-diagram"
        >
          <svg
            viewBox="0 0 300 126"
            className="w-full max-w-sm mx-auto h-32"
            role="img"
            aria-label={description}
          >
            <title>{description}</title>
            {/* Surface line & ground hatch */}
            <line x1="20" y1="104" x2="280" y2="104" stroke={v("ink")} strokeWidth={2.5} strokeLinecap="round" />
            {[40, 75, 110, 145, 180, 215, 250].map((hx) => (
              <line
                key={hx}
                x1={hx}
                y1="104"
                x2={hx - 8}
                y2="114"
                stroke={v("ink")}
                strokeOpacity={0.35}
                strokeWidth={1.5}
              />
            ))}

            {/* Optional Up Label */}
            {diagram.upLabel && (
              <>
                <line x1="150" y1="40" x2="150" y2="20" stroke={v("adire")} strokeWidth={2.5} />
                <polygon points="150,14 145,23 155,23" fill={v("adire")} />
                <text x="162" y="25" fontSize="10.5" fontFamily="monospace" fontWeight="bold" fill={v("adire")}>
                  {diagram.upLabel}
                </text>
              </>
            )}

            {/* Free-body Block */}
            <rect
              x="104"
              y="40"
              width="92"
              height="64"
              rx="10"
              fill={v("danfo")}
              stroke={v("ink")}
              strokeWidth={3}
            />
            <text
              x="150"
              y="76"
              textAnchor="middle"
              fontSize={diagram.bodyLabel.length > 10 ? "11" : "13"}
              fontFamily="monospace"
              fontWeight="bold"
              fill={v("ink")}
            >
              {diagram.bodyLabel}
            </text>

            {/* Left Force Arrow */}
            {diagram.leftForce && (
              <>
                <line
                  x1="104"
                  y1="72"
                  x2={leftArrow.shaftEndX}
                  y2={leftArrow.shaftEndY}
                  stroke={v("ankara")}
                  strokeWidth={3.5}
                  strokeDasharray="6 3"
                  strokeLinecap="round"
                />
                <polygon points={leftArrow.points} fill={v("ankara")} stroke={v("ink")} strokeWidth={1} />
                <text x="58" y="58" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("laterite")}>
                  ← {diagram.leftForce}
                </text>
              </>
            )}

            {/* Right Force Arrow */}
            {diagram.rightForce && (
              <>
                <line
                  x1="196"
                  y1="72"
                  x2={rightArrow.shaftEndX}
                  y2={rightArrow.shaftEndY}
                  stroke={v("leaf")}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                <polygon points={rightArrow.points} fill={v("leaf")} stroke={v("ink")} strokeWidth={1} />
                <text x="242" y="58" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("leaf")}>
                  {diagram.rightForce} →
                </text>
              </>
            )}
          </svg>

          {diagram.accelLabel && (
            <div className="rounded-xl border border-adire-lip bg-adire text-chalk px-3 py-1.5 font-mono text-xs font-bold flex items-center justify-between gap-2">
              <span className="opacity-85">Motion</span>
              <span>
                <MathText text={diagram.accelLabel} />
              </span>
            </div>
          )}
        </div>
      );
    }

    default:
      return assertNever(diagram);
  }
}
