// src/lib/curriculum/index.ts
// Unified curriculum index: re-exports lightweight world metadata and procedural
// session & variant generators for every cast guide.

import type {
  ClassBand,
  SecondaryFocus,
  WeakTopicEntry,
  WorldId,
} from "@/lib/progress-storage";
import { generateClinicProblems } from "./clinic.gen";
import { generateExamHallProblems } from "./exam-hall.gen";
import { generateFootballProblems } from "./football.gen";
import { generateMarketProblems } from "./market.gen";
import { generateMotorParkProblems } from "./motor-park.gen";
import { generateSolarLabProblems } from "./solar-lab.gen";
import { generateTailorProblems } from "./tailor.gen";
import { createRng, type GeneratedProblem } from "./types";
import { generateWorkshopProblems } from "./workshop.gen";

export * from "./types";
export {
  CURRICULUM_WORLDS,
  WORLD_META_MAP,
  getBandTopicCount,
} from "./world-meta";
export {
  WELCOME_WARMUP_SPEC,
  generateWelcomeWarmupSession,
  type WarmupSlot,
} from "./welcome-warmup";

export function generateWorldSession(
  worldId: WorldId,
  band: ClassBand,
  options?: {
    seed?: number;
    weakTopics?: readonly WeakTopicEntry[];
    count?: number;
    secondaryFocus?: SecondaryFocus;
    topicId?: string;
  },
): GeneratedProblem[] {
  const seed = options?.seed ?? Date.now();
  const rng = createRng(seed);
  const count = options?.count ?? 5;
  const secondaryFocus = options?.secondaryFocus;

  if (options?.topicId && worldId !== "exam-hall") {
    const focused: GeneratedProblem[] = [];
    for (let i = 0; i < count; i++) {
      const candidate = generateVariantForProblem(
        worldId,
        band,
        options.topicId,
        seed + i * 997 + 17,
      );
      if (candidate && candidate.topicId === options.topicId) {
        focused.push({
          ...candidate,
          instanceId: `drill-${i + 1}-${candidate.instanceId}`,
        });
      }
    }
    if (focused.length > 0) {
      return focused;
    }
  }

  switch (worldId) {
    case "motor-park":
      return generateMotorParkProblems(band, rng, undefined, { count, secondaryFocus });
    case "market":
      return generateMarketProblems(band, rng, undefined, { count, secondaryFocus });
    case "football":
      return generateFootballProblems(band, rng, undefined, { count, secondaryFocus });
    case "workshop":
      return generateWorkshopProblems(band, rng, undefined, { count, secondaryFocus });
    case "solar-lab":
      return generateSolarLabProblems(band, rng, undefined, { count, secondaryFocus });
    case "tailor":
      return generateTailorProblems(band, rng, undefined, { count, secondaryFocus });
    case "clinic":
      return generateClinicProblems(band, rng, undefined, { count, secondaryFocus });
    case "exam-hall":
      return generateExamHallProblems(
        band,
        rng,
        options?.weakTopics ?? [],
        undefined,
        count,
        secondaryFocus,
      );
  }
}

export function generateVariantForProblem(
  worldId: WorldId,
  band: ClassBand,
  topicId: string,
  seed: number = Date.now(),
): GeneratedProblem {
  const rng = createRng(seed);
  switch (worldId) {
    case "motor-park":
      return generateMotorParkProblems(band, rng, topicId)[0]!;
    case "market":
      return generateMarketProblems(band, rng, topicId)[0]!;
    case "football":
      return generateFootballProblems(band, rng, topicId)[0]!;
    case "workshop":
      return generateWorkshopProblems(band, rng, topicId)[0]!;
    case "solar-lab":
      return generateSolarLabProblems(band, rng, topicId)[0]!;
    case "tailor":
      return generateTailorProblems(band, rng, topicId)[0]!;
    case "clinic":
      return generateClinicProblems(band, rng, topicId)[0]!;
    case "exam-hall":
      return generateExamHallProblems(band, rng, [], topicId)[0]!;
  }
}
