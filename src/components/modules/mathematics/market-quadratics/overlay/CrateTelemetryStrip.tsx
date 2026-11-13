"use client";

import { motion } from "motion/react";
import {
  MECHANICAL_SPRINGS,
  WORKSHOP_TOKENS,
} from "@/config/design-harness.config";
import type { CrateBreakdown, CrateStatus } from "../market.model";

interface CrateTelemetryStripProps {
  crates: CrateBreakdown;
  unitNounPlural: string;
}

const CRATE_FILL: Record<CrateStatus, string> = {
  sold: WORKSHOP_TOKENS.colors.patina,
  breakeven: WORKSHOP_TOKENS.colors.brass,
  spoiled: WORKSHOP_TOKENS.colors.laterite,
  unsold: WORKSHOP_TOKENS.colors.blueprint,
};

const CRATE_STROKE: Record<CrateStatus, string> = {
  sold: WORKSHOP_TOKENS.colors.paper,
  breakeven: WORKSHOP_TOKENS.colors.paper,
  spoiled: WORKSHOP_TOKENS.colors.laterite,
  unsold: WORKSHOP_TOKENS.colors.paper,
};

/**
 * Tactile 2D SVG "Crate & Spoilage Telemetry Strip" powered by MECHANICAL_SPRINGS.
 * Visually shows baskets of produce shifting between Sold Profitable (#2A9D8F),
 * Break-Even Cost Recovery (#E09F3E), and Spoiled (#D95D39) as sliders move.
 */
export function CrateTelemetryStrip({
  crates,
  unitNounPlural,
}: CrateTelemetryStripProps) {
  const total = crates.crateStates.length || 24;
  const soldShare = (crates.counts.sold / total) * 100;
  const breakEvenShare = (crates.counts.breakeven / total) * 100;
  const spoiledShare = (crates.counts.spoiled / total) * 100;

  return (
    <div
      data-testid="crate-telemetry-strip"
      data-sold-crates={crates.counts.sold}
      data-breakeven-crates={crates.counts.breakeven}
      data-spoiled-crates={crates.counts.spoiled}
      className="pointer-events-auto mx-3 mb-3 p-2.5 bg-cast-iron/95 text-paper border-2 border-paper/25 rounded-panel space-y-2"
    >
      {/* Header & Live Crate Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 bg-paper text-cast-iron font-mono text-[10px] font-bold uppercase tracking-widest rounded-panel">
            STALL TELEMETRY STRIP
          </span>
          <span className="font-mono text-[11px] text-paper/80 tabular-nums">
            DEMAND: {crates.demandBaskets.toFixed(1)} {unitNounPlural}/day
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-wider tabular-nums">
          <span
            data-testid="crate-count-sold"
            className="flex items-center gap-1.5 text-paper"
          >
            <span className="w-2.5 h-2.5 bg-patina border border-paper/60 rounded-panel inline-block" />
            SOLD (PROFIT): <strong>{crates.counts.sold}</strong>
          </span>
          <span
            data-testid="crate-count-breakeven"
            className="flex items-center gap-1.5 text-paper"
          >
            <span className="w-2.5 h-2.5 bg-brass border border-paper/60 rounded-panel inline-block" />
            BREAK-EVEN (COST): <strong>{crates.counts.breakeven}</strong>
          </span>
          <span
            data-testid="crate-count-spoiled"
            className="flex items-center gap-1.5 text-paper"
          >
            <span className="w-2.5 h-2.5 bg-laterite border border-paper/60 rounded-panel inline-block" />
            SPOILED (ROT): <strong>{crates.counts.spoiled}</strong>
          </span>
        </div>
      </div>

      {/* Tactile 2D SVG Raffia Crate Array + Vernier Allocation Bar */}
      <svg
        data-testid="crate-telemetry-svg"
        viewBox="0 0 720 54"
        className="w-full h-12 overflow-visible"
        role="img"
        aria-label="Market Stall Crate Allocation and Spoilage Telemetry"
      >
        {/* 24 Individual Woven Produce Crates */}
        {crates.crateStates.map((status, idx) => {
          const x = idx * 30 + 2;
          const isUnsold = status === "unsold";
          const isSpoiled = status === "spoiled";
          return (
            <motion.g
              key={idx}
              data-testid={`crate-node-${idx}`}
              data-status={status}
              initial={false}
              animate={{
                y: isSpoiled ? 4 : isUnsold ? 2 : 0,
                scale: isUnsold ? 0.92 : 1,
                opacity: isUnsold ? 0.32 : 1,
              }}
              transition={MECHANICAL_SPRINGS.tactileToggle}
            >
              {/* Woven Crate Body */}
              <motion.rect
                x={x}
                y={4}
                width={25}
                height={28}
                rx={2}
                animate={{
                  fill: CRATE_FILL[status],
                  stroke: CRATE_STROKE[status],
                }}
                transition={MECHANICAL_SPRINGS.heavyDial}
                strokeWidth={1.2}
              />

              {/* Top Produce Crown Silhouettes */}
              <circle
                cx={x + 6.5}
                cy={5}
                r={2.8}
                fill={CRATE_FILL[status]}
                stroke={WORKSHOP_TOKENS.colors.castIron}
                strokeWidth={0.8}
              />
              <circle
                cx={x + 12.5}
                cy={4.2}
                r={3.1}
                fill={CRATE_FILL[status]}
                stroke={WORKSHOP_TOKENS.colors.castIron}
                strokeWidth={0.8}
              />
              <circle
                cx={x + 18.5}
                cy={5}
                r={2.8}
                fill={CRATE_FILL[status]}
                stroke={WORKSHOP_TOKENS.colors.castIron}
                strokeWidth={0.8}
              />

              {/* Horizontal Crate Slats */}
              <line
                x1={x + 2}
                y1={14}
                x2={x + 23}
                y2={14}
                stroke={WORKSHOP_TOKENS.colors.castIron}
                strokeOpacity={0.55}
                strokeWidth={1}
              />
              <line
                x1={x + 2}
                y1={22}
                x2={x + 23}
                y2={22}
                stroke={WORKSHOP_TOKENS.colors.castIron}
                strokeOpacity={0.55}
                strokeWidth={1}
              />

              {/* Diagonal Cross-Hatching on Spoiled Crates */}
              {isSpoiled ? (
                <g
                  stroke={WORKSHOP_TOKENS.colors.paper}
                  strokeWidth={1.2}
                  strokeOpacity={0.85}
                >
                  <line x1={x + 4} y1={8} x2={x + 21} y2={28} />
                  <line x1={x + 21} y1={8} x2={x + 4} y2={28} />
                </g>
              ) : null}
            </motion.g>
          );
        })}

        {/* Bottom Sprung Vernier Allocation Bar */}
        <g transform="translate(2, 40)">
          <rect
            x={0}
            y={0}
            width={714}
            height={8}
            rx={2}
            fill={WORKSHOP_TOKENS.colors.blueprint}
            stroke={WORKSHOP_TOKENS.colors.paper}
            strokeOpacity={0.25}
          />
          <motion.rect
            x={0}
            y={0}
            height={8}
            rx={2}
            fill={WORKSHOP_TOKENS.colors.patina}
            animate={{ width: (soldShare / 100) * 714 }}
            transition={MECHANICAL_SPRINGS.heavyDial}
          />
          <motion.rect
            y={0}
            height={8}
            fill={WORKSHOP_TOKENS.colors.brass}
            animate={{
              x: (soldShare / 100) * 714,
              width: (breakEvenShare / 100) * 714,
            }}
            transition={MECHANICAL_SPRINGS.heavyDial}
          />
          <motion.rect
            y={0}
            height={8}
            rx={2}
            fill={WORKSHOP_TOKENS.colors.laterite}
            animate={{
              x: ((soldShare + breakEvenShare) / 100) * 714,
              width: (spoiledShare / 100) * 714,
            }}
            transition={MECHANICAL_SPRINGS.heavyDial}
          />
        </g>
      </svg>
    </div>
  );
}
