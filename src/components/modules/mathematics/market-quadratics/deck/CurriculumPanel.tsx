"use client";

import { AnimatePresence, motion } from "motion/react";
import { MECHANICAL_SPRINGS } from "@/config/design-harness.config";
import { FormulaPlate } from "@/components/instruments/FormulaPlate";
import type { MarketTelemetry } from "../market.model";
import type { MarketPreset } from "../market.presets";

interface CurriculumPanelProps {
  open: boolean;
  preset: MarketPreset;
  spoilage: number;
  transport: number;
  telemetry: MarketTelemetry;
  curriculumRef: string;
}

/**
 * Sliding teacher curriculum alignment drawer powered by
 * MECHANICAL_SPRINGS.drawerSlide. Connects street-market economics to
 * WAEC / NERDC SS2 quadratic equations without extra teacher prep time.
 */
export function CurriculumPanel({
  open,
  preset,
  spoilage,
  transport,
  telemetry,
  curriculumRef,
}: CurriculumPanelProps) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="curriculum-drawer"
          data-testid="curriculum-drawer"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={MECHANICAL_SPRINGS.drawerSlide}
          className="overflow-hidden"
        >
          <div className="pt-2 space-y-2.5">
            <FormulaPlate coeffs={telemetry.coeffs} />

            {/* Market-to-Algebra Parameter Mapping Table */}
            <div
              data-testid="curriculum-mapping-table"
              className="p-2.5 bg-paper border border-cast-iron/25 rounded-panel space-y-1.5 font-mono text-[11px] tabular-nums"
            >
              <div className="font-bold uppercase tracking-wider text-cast-iron border-b border-cast-iron/15 pb-1">
                MARKET → ALGEBRA PARAMETER BRIDGE
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-cast-iron/75">a = k (Demand Slope)</span>
                <span className="font-bold text-cast-iron">
                  {telemetry.coeffs.a.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-cast-iron/75">
                  b = D₀ + k·u/(1−s) (s={(spoilage * 100).toFixed(0)}%)
                </span>
                <span className="font-bold text-cast-iron">
                  {telemetry.coeffs.b.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-cast-iron/75">
                  c = D₀·u/(1−s) + T (T={transport.toFixed(0)})
                </span>
                <span className="font-bold text-cast-iron">
                  {telemetry.coeffs.c.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-1 border-t border-cast-iron/15">
                <span className="text-cast-iron/75">
                  Effective Unit Cost u/(1−s)
                </span>
                <span className="font-bold text-laterite">
                  {telemetry.effectiveUnitCost.toFixed(2)}k / {preset.unitNoun}
                </span>
              </div>
            </div>

            {/* Syllabus Objective Stamp */}
            <div className="p-2.5 bg-patina/15 border border-patina rounded-panel space-y-1">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-cast-iron">
                {curriculumRef}
              </div>
              <p className="text-xs text-cast-iron/90 leading-snug">
                <strong>Classroom Prompt:</strong> Notice why increasing{" "}
                <em>Transport Cost (T)</em> shifts the parabola straight down
                without changing the optimal selling price{" "}
                <span className="font-mono">h = b/(2a)</span>, whereas{" "}
                <em>Spoilage Rate (s)</em> alters <span className="font-mono">b</span>{" "}
                and pushes the optimal price higher.
              </p>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
