// src/lib/worksheet-generator.ts
// Deterministic printable Nigerian maths worksheet generator for teachers and parents:
// produces 5, 10, or 15 fresh problems from any single world or Mixed Revision across
// Primary 1-6, JSS 1-3 BECE, and SSS 1-3 WAEC Core / Further Maths.

import {
  WORLD_META_MAP,
  generateWorldSession,
  type GeneratedProblem,
} from "@/lib/curriculum";
import type { ClassBand, SecondaryFocus, WorldId } from "@/lib/progress-storage";
import { adaptProblemToRegion, type RegionPackId } from "@/lib/region-packs";

export type WorksheetWorldChoice = WorldId | "mixed";
export const WORKSHEET_COUNTS = [5, 10, 15] as const;
export type WorksheetCount = (typeof WORKSHEET_COUNTS)[number];

export type WorksheetConfig = {
  worldChoice: WorksheetWorldChoice;
  band: ClassBand;
  secondaryFocus: SecondaryFocus;
  count: WorksheetCount;
  seed: number;
  schoolName: string;
  worksheetTitle: string;
};

const MIXED_WORLDS: readonly WorldId[] = [
  "motor-park",
  "market",
  "football",
  "workshop",
  "solar-lab",
  "tailor",
  "clinic",
  "exam-hall",
];

export type WorksheetItem = {
  number: number;
  worldId: WorldId;
  worldTitle: string;
  problem: GeneratedProblem;
};

export function generateWorksheetItems(
  cfg: WorksheetConfig,
  regionId: RegionPackId = "ng",
): WorksheetItem[] {
  const safeSeed = Math.max(100, Math.abs(Math.trunc(cfg.seed)) % 99_999);

  if (cfg.worldChoice !== "mixed") {
    const raw = generateWorldSession(cfg.worldChoice, cfg.band, {
      seed: safeSeed,
      count: cfg.count,
      secondaryFocus: cfg.band === "sss" ? cfg.secondaryFocus : undefined,
    });
    const worldTitle = WORLD_META_MAP[cfg.worldChoice].title.en;
    return raw.map((problem, idx) => ({
      number: idx + 1,
      worldId: cfg.worldChoice as WorldId,
      worldTitle,
      problem: adaptProblemToRegion(problem, regionId),
    }));
  }

  const items: WorksheetItem[] = [];
  for (let i = 0; i < cfg.count; i++) {
    const worldId = MIXED_WORLDS[(safeSeed + i) % MIXED_WORLDS.length]!;
    const [raw] = generateWorldSession(worldId, cfg.band, {
      seed: safeSeed + i * 733,
      count: 1,
      secondaryFocus: cfg.band === "sss" ? cfg.secondaryFocus : undefined,
    });
    if (raw) {
      items.push({
        number: items.length + 1,
        worldId,
        worldTitle: WORLD_META_MAP[worldId].title.en,
        problem: adaptProblemToRegion(raw, regionId),
      });
    }
  }
  return items;
}

export function describeManipulativeForPrint(problem: GeneratedProblem): string | null {
  switch (problem.interaction.kind) {
    case "naira-tray":
      return `Show the notes used from: ${problem.interaction.denominations.map((d) => `₦${d}`).join(", ")}.`;
    case "fraction-tray":
      return `Out of ${problem.interaction.totalCells} equal ${problem.interaction.itemLabel.en}s, write how many pieces to shade.`;
    case "balance-scale":
      return `Find the value of ${problem.interaction.variableLabel} that balances the equation.`;
    case "binary-switches":
      return `Write the ON/OFF bits using place values: ${problem.interaction.bits.join(", ")}.`;
    case "keypad":
      return problem.interaction.unit
        ? `Write your final answer in ${problem.interaction.unit}.`
        : "Write your final numerical answer clearly.";
    case "choice":
      return null;
  }
}
