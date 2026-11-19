// src/lib/curriculum/exam-hall.gen.ts
// Mr. Bello — Exam Hall: adaptive checkpoint generator pulling weak topics
// first, honoring SecondaryFocus ("all" | "core" | "further") in SSS, and
// sampling across all 5 Nigerian learning worlds per class band.

import type {
  ClassBand,
  SecondaryFocus,
  WeakTopicEntry,
  WorldId,
} from "@/lib/progress-storage";
import { generateClinicProblems } from "./clinic.gen";
import { generateFootballProblems } from "./football.gen";
import { generateMarketProblems } from "./market.gen";
import { generateMotorParkProblems } from "./motor-park.gen";
import { generateSolarLabProblems } from "./solar-lab.gen";
import { generateTailorProblems } from "./tailor.gen";
import type { GeneratedProblem, Rng } from "./types";
import { generateWorkshopProblems } from "./workshop.gen";

type PracticeWorldId = Exclude<WorldId, "exam-hall">;

function generateFromWorld(
  worldId: PracticeWorldId,
  band: ClassBand,
  rng: Rng,
  topicId?: string,
  options?: { count?: number; secondaryFocus?: SecondaryFocus },
): GeneratedProblem[] {
  switch (worldId) {
    case "motor-park":
      return generateMotorParkProblems(band, rng, topicId, options);
    case "market":
      return generateMarketProblems(band, rng, topicId, options);
    case "football":
      return generateFootballProblems(band, rng, topicId, options);
    case "workshop":
      return generateWorkshopProblems(band, rng, topicId, options);
    case "solar-lab":
      return generateSolarLabProblems(band, rng, topicId, options);
    case "tailor":
      return generateTailorProblems(band, rng, topicId, options);
    case "clinic":
      return generateClinicProblems(band, rng, topicId, options);
  }
}

export function generateExamHallProblems(
  band: ClassBand,
  rng: Rng,
  weakTopics: readonly WeakTopicEntry[] = [],
  requestedTopicId?: string,
  count: number = 5,
  secondaryFocus?: SecondaryFocus,
): GeneratedProblem[] {
  const worlds: readonly PracticeWorldId[] = [
    "motor-park",
    "market",
    "football",
    "workshop",
    "solar-lab",
    "tailor",
    "clinic",
  ];

  // Direct regeneration of a specific source topic if recycled during Exam Hall.
  if (requestedTopicId) {
    for (const w of worlds) {
      const candidate: GeneratedProblem | undefined = generateFromWorld(
        w,
        band,
        rng,
        requestedTopicId,
      )[0];
      if (candidate && candidate.topicId === requestedTopicId) {
        return [
          {
            ...candidate,
            worldId: "exam-hall",
            hostId: "mr-bello",
          },
        ];
      }
    }
  }

  const targetCount = Math.max(1, count);
  const picked: GeneratedProblem[] = [];
  const usedTopicIds = new Set<string>();

  // 1. Always pull weak topics for this band first so review heals weak spots.
  const weakCap = Math.min(targetCount, Math.max(2, Math.floor(targetCount / 2)));
  const bandWeak = weakTopics.filter(
    (w) => w.band === band && w.worldId !== "exam-hall",
  );
  for (const weak of bandWeak) {
    if (picked.length >= weakCap) break;
    const item = generateFromWorld(
      weak.worldId as PracticeWorldId,
      band,
      rng,
      weak.topicId,
    )[0];
    if (!item) continue;
    if (
      band === "sss" &&
      ((secondaryFocus === "core" && item.track === "further") ||
        (secondaryFocus === "further" && item.track !== "further"))
    ) {
      continue;
    }
    if (!usedTopicIds.has(item.topicId)) {
      usedTopicIds.add(item.topicId);
      picked.push({
        ...item,
        instanceId: `eh-${picked.length + 1}-${item.instanceId}`,
        worldId: "exam-hall",
        hostId: "mr-bello",
        nerdcTag: `Review · ${item.nerdcTag}`,
      });
    }
  }

  // 2. Gather candidate pools across all 5 practice worlds respecting secondaryFocus.
  const orderedWorlds = rng.shuffle(worlds);
  const worldPools = orderedWorlds.map((w) =>
    generateFromWorld(w, band, rng, undefined, {
      count: Math.max(4, targetCount),
      secondaryFocus,
    }),
  );

  // Round-robin pick unique topics across worlds first.
  let round = 0;
  const maxRounds = Math.max(...worldPools.map((p) => p.length), 1);
  while (picked.length < targetCount && round < maxRounds) {
    for (const pool of worldPools) {
      if (picked.length >= targetCount) break;
      const candidate = pool[round];
      if (!candidate) continue;
      if (
        band === "sss" &&
        ((secondaryFocus === "core" && candidate.track === "further") ||
          (secondaryFocus === "further" && candidate.track !== "further"))
      ) {
        continue;
      }
      if (!usedTopicIds.has(candidate.topicId)) {
        usedTopicIds.add(candidate.topicId);
        picked.push({
          ...candidate,
          instanceId: `eh-${picked.length + 1}-${candidate.instanceId}`,
          worldId: "exam-hall",
          hostId: "mr-bello",
        });
      }
    }
    round++;
  }

  // 3. Fallback if count exceeds total unique topics available.
  let fallbackGuard = 0;
  while (picked.length < targetCount && fallbackGuard < 20) {
    const w = orderedWorlds[fallbackGuard % orderedWorlds.length]!;
    const item = generateFromWorld(w, band, rng, undefined, {
      count: 1,
      secondaryFocus,
    })[0];
    if (item) {
      picked.push({
        ...item,
        instanceId: `eh-fb-${picked.length + 1}-${item.instanceId}`,
        worldId: "exam-hall",
        hostId: "mr-bello",
      });
    }
    fallbackGuard++;
  }

  return picked.slice(0, targetCount);
}
