// src/app/motor-park/motor-park.data.test.ts
import { describe, expect, it } from "vitest";
import {
  MOTOR_PARK_TRIP,
  SEYI_LINES,
  clampGuessKm,
  countWords,
  evaluateDistanceGuess,
} from "./motor-park.data";

describe("Motor Park placeholder data & CAST.md voice constraints", () => {
  it("uses exact Conductor Seyi lines from CAST.md section 5", () => {
    expect(SEYI_LINES.start).toBe("Yaba, Yaba, Oshodi! Enter, enter!");
    expect(SEYI_LINES.right).toBe("You sabi am well!");
    expect(SEYI_LINES.wrong).toBe("No wahala. Try again, my guy.");
    expect(SEYI_LINES.signature).toBe(
      "Distance no dey change. Na traffic dey change the time.",
    );
  });

  it("keeps every spoken line and helper cue at most 12 words without banned greetings", () => {
    for (const [key, line] of Object.entries(SEYI_LINES)) {
      expect(countWords(line), `${key} word count`).toBeLessThanOrEqual(12);
      expect(line).not.toMatch(/Welcome to|Great job!/i);
    }
  });

  it("clamps guesses within valid bounds", () => {
    expect(clampGuessKm(0)).toBe(MOTOR_PARK_TRIP.minKm);
    expect(clampGuessKm(999)).toBe(MOTOR_PARK_TRIP.maxKm);
    expect(clampGuessKm(Number.NaN)).toBe(MOTOR_PARK_TRIP.initialGuessKm);
    expect(clampGuessKm(8.6)).toBe(9);
  });

  it("returns happy/cheer on exact distance and worried/oops with directional nudge on miss", () => {
    const right = evaluateDistanceGuess(MOTOR_PARK_TRIP.distanceKm);
    expect(right).toEqual({
      status: "right",
      guessKm: MOTOR_PARK_TRIP.distanceKm,
      deltaKm: 0,
      seyiLine: "You sabi am well!",
      seyiPose: "cheer",
      seyiMood: "happy",
      pupilPose: "cheer",
      pupilMood: "happy",
    });

    const low = evaluateDistanceGuess(MOTOR_PARK_TRIP.distanceKm - 4);
    expect(low.status).toBe("wrong");
    expect(low.seyiLine).toBe("No wahala. Try again, my guy.");
    expect(low.hintLine).toBe(SEYI_LINES.hintLow);
    expect(low.seyiMood).toBe("worried");
    expect(low.pupilPose).toBe("oops");

    const high = evaluateDistanceGuess(MOTOR_PARK_TRIP.distanceKm + 3);
    expect(high.status).toBe("wrong");
    expect(high.hintLine).toBe(SEYI_LINES.hintHigh);
    expect(high.seyiMood).toBe("worried");
    expect(high.pupilPose).toBe("oops");
  });
});
