// src/components/manipulatives/VisualDiagram.tsx
// Flat editorial SVG diagrams and visual scaffolds aligned with CAST palette tokens.
"use client";

import { v } from "@/config/palette";
import type { VisualDiagramSpec } from "@/lib/curriculum/types";
import type { Language } from "@/lib/language-prefs";

export function VisualDiagram({
  diagram,
  lang,
}: {
  diagram: VisualDiagramSpec;
  lang: Language;
}) {
  if (diagram.kind === "route-strip") {
    return (
      <div className="border-2 border-ink bg-chalk p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase text-ink">
            {lang === "pcm" ? "Bus Route" : "Route Map"}
          </span>
          {diagram.kmMarks && (
            <span className="font-mono text-xs font-bold bg-danfo text-ink px-2 py-0.5 border border-ink">
              {diagram.kmMarks.join(" · ")}
            </span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {diagram.stops.map((stop, idx) => {
            const active = idx === diagram.activeIndex;
            const passed = idx < diagram.activeIndex;
            return (
              <div
                key={stop}
                className={`border-2 border-ink px-2 py-1.5 text-center font-mono text-xs font-bold ${
                  active
                    ? "bg-danfo text-ink"
                    : passed
                      ? "bg-leaf text-chalk"
                      : "bg-chalk text-ink"
                }`}
              >
                {stop}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (diagram.kind === "coord-grid") {
    const [x1, y1] = diagram.p1;
    const [x2, y2] = diagram.p2;
    const minX = Math.min(-2, x1, x2) - 1;
    const maxX = Math.max(4, x1, x2) + 1;
    const minY = Math.min(-2, y1, y2) - 1;
    const maxY = Math.max(4, y1, y2) + 1;
    const mapX = (x: number) => 20 + ((x - minX) / (maxX - minX)) * 220;
    const mapY = (y: number) => 130 - ((y - minY) / (maxY - minY)) * 110;
    const ox = mapX(0);
    const oy = mapY(0);

    return (
      <div className="border-2 border-ink bg-chalk p-2">
        <svg viewBox="0 0 260 150" className="w-full max-w-xs mx-auto h-36" role="img" aria-label="Coordinate plot">
          <line x1="16" y1={oy} x2="244" y2={oy} stroke={v("ink")} strokeWidth={1.5} />
          <line x1={ox} y1="12" x2={ox} y2="138" stroke={v("ink")} strokeWidth={1.5} />
          <line
            x1={mapX(x1)}
            y1={mapY(y1)}
            x2={mapX(x2)}
            y2={mapY(y2)}
            stroke={v("ankara")}
            strokeWidth={3}
          />
          <circle cx={mapX(x1)} cy={mapY(y1)} r={5} fill={v("danfo")} stroke={v("ink")} strokeWidth={2} />
          <text x={mapX(x1) + 7} y={mapY(y1) - 5} fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
            A({x1},{y1})
          </text>
          <circle cx={mapX(x2)} cy={mapY(y2)} r={5} fill={v("leaf")} stroke={v("ink")} strokeWidth={2} />
          <text x={mapX(x2) - 34} y={mapY(y2) + 13} fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
            B({x2},{y2})
          </text>
        </svg>
      </div>
    );
  }

  if (diagram.kind === "market-crate") {
    const bgMap = {
      danfo: "bg-danfo text-ink",
      leaf: "bg-leaf text-chalk",
      ankara: "bg-ankara text-chalk",
      laterite: "bg-laterite text-chalk",
      adire: "bg-adire text-chalk",
    } as const;
    return (
      <div className="grid grid-cols-2 gap-2">
        {diagram.items.map((item, idx) => (
          <div
            key={idx}
            className={`border-2 border-ink p-2.5 flex items-baseline justify-between gap-2 ${bgMap[item.accent]}`}
          >
            <span className="font-mono text-xs font-bold uppercase">{item.label[lang]}</span>
            <span className="font-mono text-base font-bold">{item.value}</span>
          </div>
        ))}
      </div>
    );
  }

  if (diagram.kind === "bar-chart") {
    const maxVal = Math.max(1, ...diagram.bars.map((b) => b.value));
    return (
      <div className="border-2 border-ink bg-chalk p-3 flex flex-col gap-2">
        {diagram.bars.map((bar, idx) => {
          const pct = Math.max(8, Math.round((bar.value / maxVal) * 100));
          const barBg =
            idx % 3 === 0 ? "bg-leaf text-chalk" : idx % 3 === 1 ? "bg-danfo text-ink" : "bg-adire text-chalk";
          return (
            <div key={bar.label} className="grid grid-cols-[72px_1fr_52px] items-center gap-2 font-mono text-xs font-bold">
              <span className="truncate">{bar.label}</span>
              <div className="border-2 border-ink bg-chalk h-6">
                <div
                  className={`h-full border-r-2 border-ink ${barBg}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-right">
                {bar.value} {diagram.unit}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  if (diagram.kind === "shape-measure") {
    return (
      <div className="border-2 border-ink bg-chalk p-2">
        <svg viewBox="0 0 260 130" className="w-full max-w-xs mx-auto h-32" role="img" aria-label="Geometry diagram">
          {diagram.shape === "rectangle" && (
            <>
              <rect x="45" y="26" width="160" height="72" fill={v("danfo")} stroke={v("ink")} strokeWidth={3} />
              <text x="125" y="20" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                {diagram.labels[0]}
              </text>
              <text x="218" y="66" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                {diagram.labels[1]}
              </text>
            </>
          )}
          {diagram.shape === "right-triangle" && (
            <>
              <polygon points="60,104 60,24 200,104" fill={v("danfo")} stroke={v("ink")} strokeWidth={3} />
              <rect x="60" y="90" width="14" height="14" fill={v("chalk")} stroke={v("ink")} strokeWidth={2} />
              <text x="48" y="68" textAnchor="end" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                {diagram.labels[0]}
              </text>
              <text x="130" y="122" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                {diagram.labels[1]}
              </text>
              <text x="142" y="56" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ankara")}>
                {diagram.labels[2]}
              </text>
            </>
          )}
          {diagram.shape === "angle-line" && (
            <>
              <line x1="25" y1="98" x2="235" y2="98" stroke={v("ink")} strokeWidth={3} />
              <line x1="130" y1="98" x2="188" y2="26" stroke={v("ankara")} strokeWidth={3} />
              <path d="M 102 98 A 28 28 0 0 1 148 76" fill="none" stroke={v("ink")} strokeWidth={2} />
              <text x="90" y="80" textAnchor="end" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
                {diagram.labels[0]}
              </text>
              <text x="168" y="84" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ankara")}>
                {diagram.labels[1]}
              </text>
            </>
          )}
          {diagram.shape === "circle-chord" && (
            <>
              <circle cx="130" cy="65" r="50" fill="none" stroke={v("ink")} strokeWidth={3} />
              <circle cx="130" cy="65" r="3.5" fill={v("ink")} />
              <polyline points="88,92 130,15 172,92" fill="none" stroke={v("adire")} strokeWidth={2.5} />
              <polyline points="88,92 130,65 172,92" fill="none" stroke={v("ankara")} strokeWidth={2.5} />
              <text x="130" y="42" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("adire")}>
                {diagram.labels[0]}
              </text>
              <text x="130" y="86" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={v("ankara")}>
                {diagram.labels[1]}
              </text>
            </>
          )}
        </svg>
      </div>
    );
  }

  if (diagram.kind === "place-blocks") {
    return (
      <div className="border-2 border-ink bg-chalk p-3 flex flex-wrap gap-3 items-center justify-center font-mono text-xs font-bold">
        {diagram.hundreds !== undefined && (
          <div className="border-2 border-ink bg-danfo text-ink px-3 py-2 text-center">
            <div className="text-lg">{diagram.hundreds}</div>
            <div>HUNDREDS (×100)</div>
          </div>
        )}
        <div className="border-2 border-ink bg-adire text-chalk px-3 py-2 text-center">
          <div className="text-lg">{diagram.tens}</div>
          <div>TENS (×10)</div>
        </div>
        <div className="border-2 border-ink bg-leaf text-chalk px-3 py-2 text-center">
          <div className="text-lg">{diagram.ones}</div>
          <div>UNITS (×1)</div>
        </div>
      </div>
    );
  }

  if (diagram.kind === "venn-2") {
    return (
      <div className="border-2 border-ink bg-chalk p-2">
        <svg viewBox="0 0 260 130" className="w-full max-w-xs mx-auto h-32" role="img" aria-label="2-circle Venn diagram">
          <circle cx="98" cy="68" r="46" fill={v("danfo")} fillOpacity={0.35} stroke={v("ink")} strokeWidth={2.5} />
          <circle cx="162" cy="68" r="46" fill={v("adire")} fillOpacity={0.25} stroke={v("ink")} strokeWidth={2.5} />
          <text x="64" y="20" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
            {diagram.setALabel}
          </text>
          <text x="196" y="20" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
            {diagram.setBLabel}
          </text>
          <text x="76" y="72" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
            {diagram.onlyA}
          </text>
          <text x="130" y="72" textAnchor="middle" fontSize="13" fontFamily="monospace" fontWeight="bold" fill={v("ankara")}>
            {diagram.both}
          </text>
          <text x="184" y="72" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="bold" fill={v("ink")}>
            {diagram.onlyB}
          </text>
        </svg>
      </div>
    );
  }

  if (diagram.kind === "matrix-2x2") {
    return (
      <div className="border-2 border-ink bg-chalk p-3 flex items-center justify-center gap-2 font-mono text-lg font-bold">
        <span>|M| =</span>
        <div className="border-l-4 border-r-4 border-ink px-4 py-1.5 grid grid-cols-2 gap-x-6 gap-y-1 text-center">
          <span>{diagram.a}</span>
          <span>{diagram.b}</span>
          <span>{diagram.c}</span>
          <span>{diagram.d}</span>
        </div>
      </div>
    );
  }

  // sequence-tiles
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      {diagram.terms.map((t, i) => (
        <span
          key={i}
          className={`border-2 border-ink px-3 py-1.5 font-mono text-sm font-bold ${
            t === "?" ? "bg-danfo text-ink" : "bg-chalk text-ink"
          }`}
        >
          {t}
        </span>
      ))}
    </div>
  );
}
