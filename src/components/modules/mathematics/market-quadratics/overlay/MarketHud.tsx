"use client";

import { motion } from "motion/react";
import { MECHANICAL_SPRINGS } from "@/config/design-harness.config";
import { worldToViewportPercent } from "@/components/shell/useViewportSize";
import { formatCurrencyK } from "../market.presets";
import { useMarketStore } from "../market.store";
import { CrateTelemetryStrip } from "./CrateTelemetryStrip";

/**
 * Caliper HUD overlay layered over the 70% Blueprint Indigo viewport.
 * Displays real-time coordinate callouts for the Vertex (Patina Copper),
 * Break-Even Roots (Caliper Brass), and Current Price Caliper (Laterite Orange),
 * plus the bottom Crate & Spoilage Telemetry Strip.
 */
export function MarketHud() {
  const {
    preset,
    price,
    curriculumMode,
    currencySymbol,
    worldBounds,
    telemetry,
    snapToOptimalPrice,
  } = useMarketStore();

  const { vertex, roots, currentProfit, crates } = telemetry;

  const vertexPos = worldToViewportPercent(
    vertex.h,
    Math.max(preset.yMin, Math.min(preset.yMax + 8, vertex.kMax)),
    worldBounds,
  );

  const caliperPos = worldToViewportPercent(
    price,
    Math.max(preset.yMin - 6, Math.min(preset.yMax + 10, currentProfit)),
    worldBounds,
  );

  const root1Pos =
    roots.x1 !== null
      ? worldToViewportPercent(roots.x1, 0, worldBounds)
      : null;

  const root2Pos =
    roots.x2 !== null
      ? worldToViewportPercent(roots.x2, 0, worldBounds)
      : null;

  const zeroHorizonPos = worldToViewportPercent(0, 0, worldBounds);

  return (
    <div
      data-testid="market-hud"
      className="relative w-full h-full flex flex-col justify-between select-none"
    >
      {/* Coordinate Plot Overlay Layer */}
      <div className="relative flex-1 w-full overflow-hidden">
        {/* Axis Labels */}
        <div className="absolute top-3 left-3 px-2 py-1 bg-blueprint/90 border border-paper/20 rounded-panel font-mono text-[10px] text-paper/85 uppercase tracking-wider tabular-nums">
          {curriculumMode
            ? `AXIS P(x): DAILY NET PROFIT (${currencySymbol}k)`
            : `DAILY PROFIT / LOSS (${currencySymbol} THOUSANDS)`}
        </div>

        <div
          style={{ top: `${zeroHorizonPos.topPct}%` }}
          className="absolute right-3 -translate-y-1/2 px-2 py-0.5 bg-blueprint/90 border border-brass/50 rounded-panel font-mono text-[10px] text-brass uppercase tracking-wider tabular-nums"
        >
          {curriculumMode
            ? `P(x) = 0 // BREAK-EVEN HORIZON`
            : `BREAK-EVEN LINE (${currencySymbol}0)`}
        </div>

        {/* Maximum Profit Vertex Callout Badge (#2A9D8F Patina Copper) */}
        <motion.div
          data-testid="hud-vertex-badge"
          data-vertex-h={vertex.h.toFixed(3)}
          data-vertex-k={vertex.kMax.toFixed(2)}
          animate={{
            left: `${vertexPos.leftPct}%`,
            top: `${Math.max(8, vertexPos.topPct - 7)}%`,
          }}
          transition={MECHANICAL_SPRINGS.heavyDial}
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-full px-2.5 py-1 bg-patina text-paper border border-paper/70 rounded-panel font-mono text-[11px] font-bold tabular-nums whitespace-nowrap cursor-pointer"
          onClick={snapToOptimalPrice}
          title="Click to snap price caliper to vertex h"
        >
          {curriculumMode
            ? `VERTEX (h=${currencySymbol}${vertex.h.toFixed(2)}k, k=${formatCurrencyK(vertex.kMax, currencySymbol)})`
            : `MAX PROFIT: ${formatCurrencyK(vertex.kMax, currencySymbol)} @ ${currencySymbol}${vertex.h.toFixed(2)}k`}
        </motion.div>

        {/* Break-Even Root 1 Callout (#E09F3E Caliper Brass) */}
        {roots.regime !== "no-roots" && root1Pos && roots.x1 !== null ? (
          <motion.div
            data-testid="hud-root-1"
            data-root-x={roots.x1.toFixed(3)}
            animate={{
              left: `${root1Pos.leftPct}%`,
              top: `${Math.min(92, root1Pos.topPct + 3)}%`,
            }}
            transition={MECHANICAL_SPRINGS.heavyDial}
            className="absolute -translate-x-1/2 px-2 py-0.5 bg-brass text-cast-iron border border-cast-iron rounded-panel font-mono text-[10px] font-bold tabular-nums whitespace-nowrap"
          >
            {curriculumMode
              ? `x₁ = ${roots.x1.toFixed(2)}`
              : `MIN BREAK-EVEN ${currencySymbol}${roots.x1.toFixed(2)}k`}
          </motion.div>
        ) : null}

        {/* Break-Even Root 2 Callout (#E09F3E Caliper Brass) */}
        {roots.regime === "two-roots" && root2Pos && roots.x2 !== null ? (
          <motion.div
            data-testid="hud-root-2"
            data-root-x={roots.x2.toFixed(3)}
            animate={{
              left: `${root2Pos.leftPct}%`,
              top: `${Math.min(92, root2Pos.topPct + 3)}%`,
            }}
            transition={MECHANICAL_SPRINGS.heavyDial}
            className="absolute -translate-x-1/2 px-2 py-0.5 bg-brass text-cast-iron border border-cast-iron rounded-panel font-mono text-[10px] font-bold tabular-nums whitespace-nowrap"
          >
            {curriculumMode
              ? `x₂ = ${roots.x2.toFixed(2)}`
              : `MAX BREAK-EVEN ${currencySymbol}${roots.x2.toFixed(2)}k`}
          </motion.div>
        ) : null}

        {/* No Break-Even Alert Banner when Discriminant Delta < 0 */}
        {roots.regime === "no-roots" ? (
          <div
            data-testid="state-no-breakeven"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-2.5 bg-cast-iron text-paper border-2 border-laterite rounded-panel font-mono text-xs text-center max-w-md space-y-1"
          >
            <div className="text-laterite font-bold uppercase tracking-widest">
              NO BREAK-EVEN ROOTS (Δ = {roots.discriminant.toFixed(1)} &lt; 0)
            </div>
            <p className="text-paper/85 text-[11px]">
              Spoilage and transport costs exceed maximum possible revenue. The
              parabola lies entirely below P(x) = 0 — this market loses money at
              every price.
            </p>
          </div>
        ) : null}

        {/* Live Student Price Caliper Readout Tag (#D95D39 Laterite Orange) */}
        <motion.div
          data-testid="hud-price-caliper"
          data-price={price.toFixed(2)}
          data-profit={currentProfit.toFixed(2)}
          animate={{
            left: `${caliperPos.leftPct}%`,
            top: `${Math.min(88, Math.max(14, caliperPos.topPct + 5))}%`,
          }}
          transition={MECHANICAL_SPRINGS.heavyDial}
          className="absolute -translate-x-1/2 px-2 py-0.5 bg-laterite text-paper border border-paper/80 rounded-panel font-mono text-[10px] font-bold tabular-nums whitespace-nowrap"
        >
          {curriculumMode
            ? `P(${price.toFixed(2)}) = ${formatCurrencyK(currentProfit, currencySymbol)}`
            : `YOUR PRICE ${currencySymbol}${price.toFixed(2)}k → ${formatCurrencyK(currentProfit, currencySymbol)}`}
        </motion.div>
      </div>

      {/* Bottom Tactile 2D SVG Crate & Spoilage Telemetry Strip */}
      <CrateTelemetryStrip
        crates={crates}
        unitNounPlural={preset.unitNounPlural}
      />
    </div>
  );
}
