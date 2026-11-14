// src/app/motor-park/motor-park.data.ts
// Placeholder route data and Seyi dialogue for Gate 3 ("Motor Park: guess the distance").
// Every real-world route, distance, and fare here is unverified placeholder data.

import type { Mood, Pose } from "@/components/avatar/pivots";

export const MOTOR_PARK_TRIP = {
  // TODO(verify): confirm corridor stop names with designer
  origin: "Yaba",
  destination: "Oshodi",
  // TODO(verify): placeholder road distance in kilometres (not surveyed)
  distanceKm: 9,
  // TODO(verify): placeholder bus fare in Naira (not surveyed)
  fareNaira: 450,
  minKm: 1,
  maxKm: 20,
  stepKm: 1,
  initialGuessKm: 5,
} as const;

export const SEYI_LINES = {
  // Exact draft lines from design/CAST.md section 5:
  start: "Yaba, Yaba, Oshodi! Enter, enter!",
  right: "You sabi am well!",
  wrong: "No wahala. Try again, my guy.",
  signature: "Distance no dey change. Na traffic dey change the time.",
  // TODO(voice): placeholder prompt and directional nudges for review
  question: "How far from Yaba to Oshodi in km?",
  hintLow: "Further than that.",
  hintHigh: "Closer than that.",
} as const;

export type GuessOutcome = {
  status: "right" | "wrong";
  guessKm: number;
  deltaKm: number;
  seyiLine: string;
  hintLine?: string;
  seyiPose: Pose;
  seyiMood: Mood;
  pupilPose: Pose;
  pupilMood: Mood;
};

export function clampGuessKm(value: number): number {
  if (!Number.isFinite(value)) return MOTOR_PARK_TRIP.initialGuessKm;
  const wholeKm = Math.round(value);
  return Math.min(MOTOR_PARK_TRIP.maxKm, Math.max(MOTOR_PARK_TRIP.minKm, wholeKm));
}

export function evaluateDistanceGuess(rawGuessKm: number): GuessOutcome {
  const guessKm = clampGuessKm(rawGuessKm);
  const deltaKm = guessKm - MOTOR_PARK_TRIP.distanceKm;

  if (deltaKm === 0) {
    return {
      status: "right",
      guessKm,
      deltaKm: 0,
      seyiLine: SEYI_LINES.right,
      seyiPose: "cheer",
      seyiMood: "happy",
      pupilPose: "cheer",
      pupilMood: "happy",
    };
  }

  return {
    status: "wrong",
    guessKm,
    deltaKm,
    seyiLine: SEYI_LINES.wrong,
    hintLine: deltaKm < 0 ? SEYI_LINES.hintLow : SEYI_LINES.hintHigh,
    seyiPose: "think",
    seyiMood: "worried",
    pupilPose: "oops",
    pupilMood: "worried",
  };
}

export function countWords(line: string): number {
  return line.trim().split(/\s+/).filter(Boolean).length;
}
