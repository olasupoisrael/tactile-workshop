// src/lib/curriculum/curriculum.test.ts
import { describe, expect, it } from "vitest";
import { CLASS_BANDS, CLASS_BAND_META, WORLD_IDS } from "@/lib/progress-storage";
import {
  CURRICULUM_WORLDS,
  checkProblemAnswer,
  generateVariantForProblem,
  generateWorldSession,
  type GeneratedProblem,
} from "./index";

const BANNED_RE = /\b(welcome|great job|awesome|good job|nice work|click here)\b/i;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
// Guard against clipped telegraphic question stems (e.g. "Velocity after 5 s?", "Next bus?")
const CLIPPED_STEM_RE =
  /\.\s*(?:Next bus|Velocity after \d+\s*s|Speed after \d+\s*s|Distance s(?: covered)?|Average speed|Total (?:fare|sides|buttons|mL|weight|fraction|distance|pay|metres|cm|length)|Right tension T|New reading|Extra paid|Arrival time|How far left|Greatest pack count|Together again in|Each piece length|Real cloth length|New collar length|Image P'|Maximum P in ₦|Mast height|Height|Cell count after \d+\s*h)\?$/i;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function getCorrectSubmission(p: GeneratedProblem): string | number {
  switch (p.interaction.kind) {
    case "naira-tray":
      return p.interaction.targetNaira;
    case "fraction-tray":
      return p.interaction.targetShaded;
    case "balance-scale":
      return p.interaction.answer;
    case "binary-switches":
      return p.interaction.targetDecimal;
    case "choice":
      return p.interaction.correctId;
    case "keypad":
      return p.interaction.answer;
  }
}

function assertValidProblem(
  problem: GeneratedProblem,
  expectedWorldId: string,
  expectedBand: (typeof CLASS_BANDS)[number],
) {
  const cap = CLASS_BAND_META[expectedBand].maxWords;
  expect(problem.worldId).toBe(expectedWorldId);
  expect(problem.band).toBe(expectedBand);

  for (const lang of ["en", "pcm"] as const) {
    const fields = [
      problem.prompt[lang],
      problem.hint[lang],
      problem.rightReaction[lang],
      problem.wrongReaction[lang],
      ...problem.workingSteps[lang],
    ];
    for (const line of fields) {
      expect(line.trim().length).toBeGreaterThan(0);
      expect(BANNED_RE.test(line), `Banned copy in "${line}"`).toBe(false);
      expect(EMOJI_RE.test(line), `Emoji found in "${line}"`).toBe(false);
      expect(
        wordCount(line),
        `[${expectedWorldId}/${expectedBand}/${problem.topicId}/${lang}] "${line}" exceeded ${cap} words`,
      ).toBeLessThanOrEqual(cap);
    }
    expect(
      CLIPPED_STEM_RE.test(problem.prompt[lang]),
      `Clipped telegraphic prompt in [${problem.topicId}/${lang}]: "${problem.prompt[lang]}"`,
    ).toBe(false);
  }

  const correctVal = getCorrectSubmission(problem);
  expect(
    checkProblemAnswer(problem, correctVal),
    `Correct value "${correctVal}" failed checkProblemAnswer on ${problem.topicId}`,
  ).toBe(true);

  if (problem.interaction.kind === "choice") {
    const choice = problem.interaction;
    expect(
      choice.options.length,
      `[${expectedWorldId}/${expectedBand}/${problem.topicId}] options: ${choice.options.map((o) => o.text.en).join(", ")}`,
    ).toBe(4);
    const uniqueEn = new Set(choice.options.map((o) => o.text.en.trim().toLowerCase()));
    expect(uniqueEn.size).toBe(4);
    const wrongOpt = choice.options.find((o) => o.id !== choice.correctId);
    expect(wrongOpt).toBeDefined();
    expect(checkProblemAnswer(problem, wrongOpt!.id)).toBe(false);
  } else {
    expect(checkProblemAnswer(problem, -99999)).toBe(false);
  }

  if (problem.interaction.kind === "balance-scale") {
    const bs = problem.interaction;
    expect(bs.answer).toBeGreaterThanOrEqual(bs.minGuess);
    expect(bs.answer).toBeLessThanOrEqual(bs.maxGuess);
    expect(bs.startGuess).not.toBe(bs.answer);
  }

  if (problem.interaction.kind === "fraction-tray") {
    const ft = problem.interaction;
    expect(ft.targetShaded).toBeGreaterThanOrEqual(1);
    expect(ft.targetShaded).toBeLessThan(ft.totalCells);
    expect(ft.totalCells % ft.columns).toBe(0);
  }
}

describe("procedural NERDC & Further Maths curriculum across all 6 worlds x 4 bands", () => {
  it("exposes all 6 worlds in canonical order with 48+ topics and 2+ Further Maths per world in SSS", () => {
    expect(CURRICULUM_WORLDS.map((w) => w.id)).toEqual(WORLD_IDS);

    const practiceWorlds = CURRICULUM_WORLDS.filter((w) => w.id !== "exam-hall");
    let totalPracticeTopics = 0;

    for (const world of practiceWorlds) {
      for (const band of CLASS_BANDS) {
        expect(world.bandTopics[band].length).toBeGreaterThanOrEqual(4);
        totalPracticeTopics += world.bandTopics[band].length;
      }
      const sssFurther = world.bandTopics.sss.filter((t) => t.track === "further");
      const sssCore = world.bandTopics.sss.filter((t) => t.track !== "further");
      expect(sssFurther.length).toBeGreaterThanOrEqual(2);
      expect(sssCore.length).toBeGreaterThanOrEqual(3);
    }

    expect(totalPracticeTopics).toBeGreaterThanOrEqual(48);
  });

  it("generates 5 valid problems per session obeying CAST word caps and zero banned copy or emojis", () => {
    for (const band of CLASS_BANDS) {
      for (const worldId of WORLD_IDS) {
        for (const seed of [101, 2026, 98765, 55555]) {
          const session = generateWorldSession(worldId, band, { seed });
          expect(session).toHaveLength(5);
          const ids = new Set(session.map((p) => p.instanceId));
          expect(ids.size).toBe(5);

          for (const problem of session) {
            assertValidProblem(problem, worldId, band);
          }
        }
      }
    }
  }, 15000);

  it("supports custom session counts cleanly", () => {
    const large = generateWorldSession("exam-hall", "sss", { seed: 314, count: 8 });
    expect(large).toHaveLength(8);
    expect(new Set(large.map((p) => p.instanceId)).size).toBe(8);
    for (const p of large) {
      assertValidProblem(p, "exam-hall", "sss");
    }
  });

  it("generates and validates every single topicId via generateVariantForProblem across multiple seeds", () => {
    const seeds = [1, 7, 42, 99, 313, 1024, 7777, 19840];
    for (const world of CURRICULUM_WORLDS) {
      for (const band of CLASS_BANDS) {
        for (const topicMeta of world.bandTopics[band]) {
          for (const seed of seeds) {
            const problem = generateVariantForProblem(world.id, band, topicMeta.id, seed);
            if (world.id !== "exam-hall") {
              expect(problem.topicId).toBe(topicMeta.id);
              if (topicMeta.track) {
                expect(problem.track).toBe(topicMeta.track);
              }
            }
            assertValidProblem(problem, world.id, band);
          }
        }
      }
    }

    // Spot-check Exam Hall recycling of a specific SSS Further Maths topic
    const recycled = generateVariantForProblem("exam-hall", "sss", "fb-calc-diff", 88);
    expect(recycled.worldId).toBe("exam-hall");
    expect(recycled.hostId).toBe("mr-bello");
    expect(recycled.topicId).toBe("fb-calc-diff");
    expect(recycled.track).toBe("further");
    assertValidProblem(recycled, "exam-hall", "sss");
  }, 15000);

  it("honors secondaryFocus ('further' and 'core') across all worlds and exam-hall in SSS", () => {
    for (const worldId of WORLD_IDS) {
      for (const seed of [17, 2025]) {
        const coreSession = generateWorldSession(worldId, "sss", {
          seed,
          secondaryFocus: "core",
        });
        expect(coreSession).toHaveLength(5);
        for (const p of coreSession) {
          expect(p.track).not.toBe("further");
          assertValidProblem(p, worldId, "sss");
        }

        const furtherSession = generateWorldSession(worldId, "sss", {
          seed,
          secondaryFocus: "further",
        });
        expect(furtherSession).toHaveLength(5);
        for (const p of furtherSession) {
          expect(p.track).toBe("further");
          assertValidProblem(p, worldId, "sss");
        }
      }
    }
  });

  it("exam-hall prioritizes queued weak topics for the learner's active band", () => {
    const session = generateWorldSession("exam-hall", "sss", {
      seed: 42,
      weakTopics: [
        {
          topicId: "ws-circle-thm",
          worldId: "workshop",
          band: "sss",
          missedCount: 3,
          lastMissedAt: "2026-11-14",
        },
        {
          topicId: "sl-venn-sets",
          worldId: "solar-lab",
          band: "sss",
          missedCount: 2,
          lastMissedAt: "2026-11-14",
        },
      ],
    });
    expect(session[0]!.topicId).toBe("ws-circle-thm");
    expect(session[1]!.topicId).toBe("sl-venn-sets");

    // In 'core' focus, further weak topics are filtered out while core weak topics stay prioritized.
    const coreWithMixedWeak = generateWorldSession("exam-hall", "sss", {
      seed: 42,
      secondaryFocus: "core",
      weakTopics: [
        {
          topicId: "fb-calc-diff",
          worldId: "football",
          band: "sss",
          missedCount: 5,
          lastMissedAt: "2026-11-14",
        },
        {
          topicId: "sl-venn-sets",
          worldId: "solar-lab",
          band: "sss",
          missedCount: 2,
          lastMissedAt: "2026-11-14",
        },
      ],
    });
    expect(coreWithMixedWeak[0]!.topicId).toBe("sl-venn-sets");
    expect(coreWithMixedWeak.every((p) => p.track !== "further")).toBe(true);
  });
});
