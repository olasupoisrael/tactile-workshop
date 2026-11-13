import type React from "react";
import type { Subject } from "./shell.types";

interface InstrumentDeckProps {
  subject: Subject;
  title: string;
  curriculumRef?: string;
  children: React.ReactNode;
}

/**
 * 30% Cast Iron brushed-metal instrument deck housing Workshop Paper control
 * plates, tactile spring sliders, readouts, and curriculum alignment drawers.
 */
export function InstrumentDeck({
  subject,
  title,
  curriculumRef,
  children,
}: InstrumentDeckProps) {
  return (
    <aside
      data-testid="shell-deck"
      aria-label={`${title} Instrument Deck`}
      className="w-full h-full wk-cast-iron-deck border-t-2 lg:border-t-0 lg:border-l-2 border-cast-iron flex flex-col justify-between overflow-y-auto"
    >
      <div className="p-3.5 space-y-3.5">
        {/* Stamped Metal Chassis Identification Plate */}
        <div className="flex items-center justify-between px-3 py-2 bg-cast-iron border border-paper/15 rounded-panel">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-brass">
              ARCHETYPE II // INSTRUMENT DECK
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-paper">
              {subject.toUpperCase()} CONTROL CHASSIS
            </div>
          </div>
          <div className="text-right font-mono text-[10px] text-paper/70 tabular-nums">
            <div>SPRING: MECHANICAL</div>
            <div className="text-patina">60FPS DEMAND</div>
          </div>
        </div>

        {/* Module-supplied Controls & Formula Plates */}
        {children}
      </div>

      {/* Reserved Convex Live State Slot (Out-of-scope standby plate per §3) */}
      <footer className="px-3.5 py-2.5 border-t border-paper/15 bg-cast-iron text-paper/70 font-mono text-[10px] flex items-center justify-between gap-2">
        <span className="uppercase tracking-wider truncate">
          {curriculumRef ?? "WORKSHOP TELEMETRY BUS"}
        </span>
        <span
          data-testid="convex-standby-badge"
          className="shrink-0 px-1.5 py-0.5 bg-paper/10 text-brass border border-brass/30 rounded-panel uppercase"
        >
          LOCAL SANDBOX
        </span>
      </footer>
    </aside>
  );
}
