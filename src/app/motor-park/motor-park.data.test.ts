import { describe, expect, it } from "vitest";
import {
  MOTOR_PARK_STAGES,
  MOTOR_PARK_TRIP,
  SEYI_LINES,
  clampStepperValue,
  countWords,
  evaluateStageSubmission,
  type ChoiceStage,
  type StepperStage,
} from "./motor-park.data";

describe("Motor Park Primary 1-3 bilingual lesson data", () => {
  it("keeps Seyi CAST.md section 5 Pidgin lines exact and provides English defaults", () => {
    expect(SEYI_LINES.pcm.start).toBe("Yaba, Yaba, Oshodi! Enter, enter!");
    expect(SEYI_LINES.pcm.right).toBe("You sabi am well!");
    expect(SEYI_LINES.pcm.wrong).toBe("No wahala. Try again, my guy.");
    expect(SEYI_LINES.pcm.speedInsight).toBe(
      "Distance no dey change. Na traffic dey change the time.",
    );
    expect(SEYI_LINES.en.start).toBe("Yaba to Oshodi! Hop on the bus.");
  });

  it("caps every spoken/prompt/hint line in English and Pidgin at <= 12 words (Primary 1-3 rule)", () => {
    const allLines: string[] = [];
    for (const lang of ["en", "pcm"] as const) {
      allLines.push(
        SEYI_LINES[lang].start,
        SEYI_LINES[lang].right,
        SEYI_LINES[lang].wrong,
        SEYI_LINES[lang].speedInsight,
      );
      for (const stage of MOTOR_PARK_STAGES) {
        allLines.push(
          stage.introLine[lang],
          stage.question[lang],
          stage.idleGuide[lang],
          stage.summaryLine[lang],
        );
        if (stage.kind === "stepper") {
          allLines.push(stage.hintLow[lang], stage.hintHigh[lang]);
        } else {
          allLines.push(stage.hintWrong[lang]);
        }
      }
    }

    for (const line of allLines) {
      expect(countWords(line)).toBeLessThanOrEqual(12);
      expect(line).not.toMatch(/welcome to/i);
      expect(line).not.toMatch(/great job/i);
    }
  });

  it("clamps stepper stages to bounds and step increments", () => {
    const distance = MOTOR_PARK_STAGES[0] as StepperStage;
    const change = MOTOR_PARK_STAGES[3] as StepperStage;

    expect(clampStepperValue(distance, 0)).toBe(1);
    expect(clampStepperValue(distance, 99)).toBe(20);
    expect(clampStepperValue(distance, Number.NaN)).toBe(5);
    expect(clampStepperValue(change, 74)).toBe(50);
    expect(clampStepperValue(change, -20)).toBe(0);
    expect(clampStepperValue(change, 900)).toBe(500);
  });

  it("evaluates distance, time, speed, and change in both English (default) and Pidgin", () => {
    const [distance, time, speed, change] = MOTOR_PARK_STAGES;

    const legSum = MOTOR_PARK_TRIP.legs.reduce((acc, l) => acc + l.distanceKm, 0);
    expect(legSum).toBe(MOTOR_PARK_TRIP.distanceKm);

    expect(evaluateStageSubmission(distance, 5)).toMatchObject({
      status: "wrong",
      seyiLine: "Almost there. Try again!",
      hintLine: "Add a little more.",
      seyiPose: "think",
      pupilPose: "oops",
    });
    expect(evaluateStageSubmission(distance, 9, "pcm")).toMatchObject({
      status: "right",
      seyiLine: "You sabi am well!",
      seyiPose: "cheer",
      pupilPose: "cheer",
    });

    expect(evaluateStageSubmission(time, 30, "en")).toMatchObject({
      status: "wrong",
      hintLine: "Count back in fives.",
    });
    expect(evaluateStageSubmission(time, 25, "en")).toMatchObject({
      status: "right",
      pupilPose: "jump",
    });

    const speedStage = speed as ChoiceStage;
    expect(evaluateStageSubmission(speedStage, "evening", "en")).toMatchObject({
      status: "wrong",
      hintLine: "Fewer minutes means a faster trip.",
    });
    expect(evaluateStageSubmission(speedStage, "morning", "pcm")).toMatchObject({
      status: "right",
      summaryLine: "Distance no dey change. Na traffic dey change the time.",
      pupilPose: "run",
    });

    expect(evaluateStageSubmission(change, 100, "en")).toMatchObject({
      status: "wrong",
      hintLine: "Too much change. Count again.",
    });
    expect(evaluateStageSubmission(change, 50, "en")).toMatchObject({
      status: "right",
      pupilPose: "cheer",
    });
  });
});
