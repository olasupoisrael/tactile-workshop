// src/lib/curriculum/exam-hall.gen.ts
// Mr. Bello — Exam Hall: adaptive checkpoint generator pulling weak topics
// first and sampling across all 5 Nigerian learning worlds per class band.

import type { ClassBand, WeakTopicEntry, WorldId } from "@/lib/progress-storage";
import { generateFootballProblems } from "./football.gen";
import { generateMarketProblems } from "./market.gen";
import { generateMotorParkProblems } from "./motor-park.gen";
import { generateSolarLabProblems } from "./solar-lab.gen";
import { generateWorkshopProblems } from "./workshop.gen";
import type { GeneratedProblem, Rng } from "./types";

type PracticeWorldId = Exclude<WorldId, "exam-hall">;

function generateFromWorld(
  worldId: PracticeWorldId,
  band: ClassBand,
  rng: Rng,
  topicId?: string,
): GeneratedProblem {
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
  }
}

export function generateExamHallProblems(
  band: ClassBand,
  rng: Rng,
  weakTopics: readonly WeakTopicEntry[] = [],
  requestedTopicId?: string,
): GeneratedProblem[] {
  const worlds: readonly PracticeWorldId[] = [
    "motor-park",
    "market",
    "football",
    "workshop",
    "solar-lab",
  ];

  // Allow direct regeneration of a specific source topic if recycled during Exam Hall.
  if (requestedTopicId) {
    const matched = worlds
      .map((w) => generateFromWorld(w, band, rng, requestedTopicId))
      .find((p) => p.topicId === requestedTopicId);
    if (matched) {
      return [
        {
          ...matched,
          worldId: "exam-hall",
          hostId: "mr-bello",
        },
      ];
    }
  }

  const picked: GeneratedProblem[] = [];
  const usedTopicIds = new Set<string>();

  // 1. Prioritize up to 2 weak topics queued in this band so review heals weak spots.
  const bandWeak = weakTopics.filter((w) => w.band === band && w.worldId !== "exam-hall");
  for (const weak of bandWeak.slice(0, 2)) {
    const item = generateFromWorld(weak.worldId as PracticeWorldId, band, rng, weak.topicId);
    if (!usedTopicIds.has(item.topicId)) {
      usedTopicIds.add(item.topicId);
      picked.push({
        ...item,
        worldId: "exam-hall",
        hostId: "mr-bello",
        nerdcTag: `Review · ${item.nerdcTag}`,
      });
    }
  }

  // 2. Fill remaining checkpoint slots across different cast worlds up to 5 items.
  const orderedWorlds = rng.shuffle(worlds);
  for (const w of orderedWorlds) {
    if (picked.length >= 5) break;
    const item = generateFromWorld(w, band, rng);
    if (!usedTopicIds.has(item.topicId) || picked.length < 5) {
      usedTopicIds.add(item.topicId);
      picked.push({
        ...item,
        worldId: "exam-hall",
        hostId: "mr-bello",
      });
    }
  }

  return picked.slice(0, 5);
}
