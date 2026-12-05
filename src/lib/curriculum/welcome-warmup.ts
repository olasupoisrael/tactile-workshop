// src/lib/curriculum/welcome-warmup.ts
// Curated 3-question "First Spark" Warm-Up for brand-new learners (?welcome=1).
// Guarantees visual, hands-on, confidence-building questions tailored to each
// class band (zero Further Maths traps or cold multi-step walls on Question 1)
// so a student's first 60 seconds in SabiMaths feel engaging and achievable.

import type { ClassBand, WorldId } from "@/lib/progress-storage";
import { generateVariantForProblem } from "./index";
import type { GeneratedProblem } from "./types";

export type WarmupSlot = {
  readonly worldId: WorldId;
  readonly topicId: string;
  readonly seed: number;
};

export const WELCOME_WARMUP_SPEC: Record<ClassBand, readonly [WarmupSlot, WarmupSlot, WarmupSlot]> = {
  p1_3: [
    { worldId: "motor-park", topicId: "mp-fare-tray", seed: 101 },
    { worldId: "market", topicId: "mk-tray-frac", seed: 203 },
    { worldId: "football", topicId: "fb-team-balance", seed: 307 },
  ],
  p4_6: [
    { worldId: "football", topicId: "fb-balance-eq", seed: 503 },
    { worldId: "market", topicId: "mk-frac-add", seed: 409 },
    { worldId: "workshop", topicId: "ws-area-rect", seed: 601 },
  ],
  jss: [
    { worldId: "football", topicId: "fb-linear-balance", seed: 709 },
    { worldId: "solar-lab", topicId: "sl-binary-switch", seed: 809 },
    { worldId: "workshop", topicId: "ws-pythagoras", seed: 907 },
  ],
  sss: [
    { worldId: "solar-lab", topicId: "sl-venn-sets", seed: 1009 },
    { worldId: "solar-lab", topicId: "sl-matrix-det", seed: 1103 },
    { worldId: "football", topicId: "fb-quad-root", seed: 1201 },
  ],
};

export function generateWelcomeWarmupSession(band: ClassBand): GeneratedProblem[] {
  const slots = WELCOME_WARMUP_SPEC[band];
  return slots.map((slot, idx) => {
    const problem = generateVariantForProblem(slot.worldId, band, slot.topicId, slot.seed);
    return {
      ...problem,
      instanceId: `welcome-${band}-${idx + 1}-${problem.instanceId}`,
    };
  });
}
