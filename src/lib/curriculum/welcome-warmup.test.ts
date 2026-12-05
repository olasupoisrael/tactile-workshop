// src/lib/curriculum/welcome-warmup.test.ts
import { describe, expect, it } from "vitest";
import { CLASS_BANDS } from "@/lib/progress-storage";
import { generateWelcomeWarmupSession } from "./welcome-warmup";

const TACTILE_KINDS = new Set([
  "naira-tray",
  "fraction-tray",
  "balance-scale",
  "binary-switches",
]);

describe("First Spark welcome warm-up sessions (?welcome=1)", () => {
  it("returns 3 distinct, non-Further-Maths visual/interactive problems for every class band", () => {
    for (const band of CLASS_BANDS) {
      const problems = generateWelcomeWarmupSession(band);
      expect(problems).toHaveLength(3);

      const ids = new Set(problems.map((p) => p.instanceId));
      expect(ids.size).toBe(3);

      for (const p of problems) {
        expect(p.band).toBe(band);
        expect(p.track).not.toBe("further");
        expect(p.prompt.en.trim().length).toBeGreaterThan(8);
        expect(p.workingSteps.en.length).toBeGreaterThan(0);
      }
    }
  });

  it("opens Primary 1-3, Primary 4-6, and JSS Question 1 with a hands-on interactive manipulative", () => {
    for (const band of ["p1_3", "p4_6", "jss"] as const) {
      const problems = generateWelcomeWarmupSession(band);
      expect(TACTILE_KINDS.has(problems[0]!.interaction.kind)).toBe(true);
    }
    expect(
      generateWelcomeWarmupSession("p1_3").filter((p) => TACTILE_KINDS.has(p.interaction.kind))
        .length,
    ).toBe(3);
    expect(
      generateWelcomeWarmupSession("jss").filter((p) => TACTILE_KINDS.has(p.interaction.kind))
        .length,
    ).toBe(2);
  });

  it("gives SSS 1-3 visual WAEC Core confidence builders without intimidating Further Maths traps", () => {
    const sssProblems = generateWelcomeWarmupSession("sss");
    expect(sssProblems.map((p) => p.topicId)).toEqual([
      "sl-venn-sets",
      "sl-matrix-det",
      "fb-quad-root",
    ]);
    for (const p of sssProblems) {
      expect(p.track).toBe("core");
    }
  });
});
