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

describe("procedural NERDC curriculum across all 6 worlds x 4 bands", () => {
  it("exposes all 6 worlds in canonical order", () => {
    expect(CURRICULUM_WORLDS.map((w) => w.id)).toEqual(WORLD_IDS);
  });

  it("generates 5 valid problems per session obeying CAST word caps and zero banned copy", () => {
    for (const band of CLASS_BANDS) {
      const cap = CLASS_BAND_META[band].maxWords;
      for (const worldId of WORLD_IDS) {
        for (const seed of [101, 2026, 98765]) {
          const session = generateWorldSession(worldId, band, { seed });
          expect(session).toHaveLength(5);

          for (const problem of session) {
            expect(problem.worldId).toBe(worldId);
            expect(problem.band).toBe(band);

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
                expect(BANNED_RE.test(line)).toBe(false);
                expect(
                  wordCount(line),
                  `[${worldId}/${band}/${problem.topicId}/${lang}] "${line}" exceeded ${cap} words`,
                ).toBeLessThanOrEqual(cap);
              }
            }

            const correctVal = getCorrectSubmission(problem);
            expect(checkProblemAnswer(problem, correctVal)).toBe(true);

            // Wrong values must fail validation cleanly.
            if (problem.interaction.kind === "choice") {
              const choice = problem.interaction;
              expect(
                choice.options.length,
                `[${worldId}/${band}/${problem.topicId}] options: ${choice.options.map((o) => o.text.en).join(", ")}`,
              ).toBe(4);
              const wrongOpt = choice.options.find(
                (o) => o.id !== choice.correctId,
              );
              expect(wrongOpt).toBeDefined();
              expect(checkProblemAnswer(problem, wrongOpt!.id)).toBe(false);
            } else {
              expect(checkProblemAnswer(problem, -99999)).toBe(false);
            }
          }
        }
      }
    }
  });

  it("regenerates fresh variants cleanly for mistake recycling", () => {
    const first = generateVariantForProblem("solar-lab", "jss", "sl-binary-switch", 11);
    const second = generateVariantForProblem("solar-lab", "jss", "sl-binary-switch", 77);
    expect(first.topicId).toBe("sl-binary-switch");
    expect(second.topicId).toBe("sl-binary-switch");
    expect(first.interaction.kind).toBe("binary-switches");
    expect(second.interaction.kind).toBe("binary-switches");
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
  });
});
