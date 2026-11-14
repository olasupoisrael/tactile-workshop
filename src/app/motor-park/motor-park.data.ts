// src/app/motor-park/motor-park.data.ts
// Bilingual (English default + Nigerian Pidgin) Primary 1-3 Lagos Motor Park
// lesson data for Conductor Seyi (distance, time, speed, fare & change).
// Every real-world stop, distance, time, and fare is tagged TODO(verify) until
// confirmed locally. Every dialogue/prompt line is tagged TODO(voice).

import type { Mood, Pose } from "@/components/avatar/pivots";
import type { Language } from "@/lib/language-prefs";
import { clampLessonStepperValue, countWords } from "@/lib/stop-lesson";

export { countWords };
export type LocalizedText = Record<Language, string>;

export type CorridorLeg = {
  readonly from: string;
  readonly to: string;
  readonly distanceKm: number;
  readonly baseMinutes: number;
};

export const MOTOR_PARK_TRIP = {
  // TODO(verify): confirm corridor stop names with designer
  origin: "Yaba",
  destination: "Oshodi",
  // TODO(verify): placeholder Lagos corridor legs (not surveyed)
  legs: [
    { from: "Yaba", to: "Ojuelegba", distanceKm: 3, baseMinutes: 10 },
    { from: "Ojuelegba", to: "Mushin", distanceKm: 4, baseMinutes: 15 },
    { from: "Mushin", to: "Oshodi", distanceKm: 2, baseMinutes: 10 },
  ] as readonly CorridorLeg[],
  // TODO(verify): placeholder totals and fares (not surveyed)
  distanceKm: 9,
  travelMinutes: 25,
  morningMinutes: 20,
  eveningMinutes: 35,
  fareNaira: 450,
  paidNoteNaira: 500,
  changeNaira: 50,
} as const;

// TODO(voice): confirm English lines + Pidgin lines with curriculum author.
// Pidgin lines follow CAST.md section 5 drafts.
export const SEYI_LINES: Record<
  Language,
  {
    readonly start: string;
    readonly right: string;
    readonly wrong: string;
    readonly speedInsight: string;
  }
> = {
  en: {
    start: "Yaba to Oshodi! Hop on the bus.",
    right: "Spot on! Well counted.",
    wrong: "Almost there. Try again!",
    speedInsight: "Distance stays 9 km. Traffic changes trip time.",
  },
  pcm: {
    start: "Yaba, Yaba, Oshodi! Enter, enter!",
    right: "You sabi am well!",
    wrong: "No wahala. Try again, my guy.",
    speedInsight: "Distance no dey change. Na traffic dey change the time.",
  },
};

export type StageId = "distance" | "time" | "speed" | "change";

export type StepperStage = {
  readonly id: StageId;
  readonly topic: LocalizedText;
  readonly stepLabel: LocalizedText;
  readonly introLine: LocalizedText;
  readonly question: LocalizedText;
  readonly idleGuide: LocalizedText;
  readonly kind: "stepper";
  readonly unit: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly initialValue: number;
  readonly answer: number;
  readonly hintLow: LocalizedText;
  readonly hintHigh: LocalizedText;
  readonly summaryLine: LocalizedText;
  readonly seyiPoseRight: Pose;
  readonly pupilPoseRight: Pose;
};

export type ChoiceOption = {
  readonly id: string;
  readonly label: LocalizedText;
  readonly detail: LocalizedText;
  readonly barPercent: number;
};

export type ChoiceStage = {
  readonly id: StageId;
  readonly topic: LocalizedText;
  readonly stepLabel: LocalizedText;
  readonly introLine: LocalizedText;
  readonly question: LocalizedText;
  readonly idleGuide: LocalizedText;
  readonly kind: "choice";
  readonly options: readonly [ChoiceOption, ChoiceOption];
  readonly answer: string;
  readonly hintWrong: LocalizedText;
  readonly summaryLine: LocalizedText;
  readonly seyiPoseRight: Pose;
  readonly pupilPoseRight: Pose;
};

export type MotorParkStage = StepperStage | ChoiceStage;

// TODO(voice): review all Primary 1-3 English and Pidgin prompts/hints with the voice guide.
// TODO(verify): confirm every km, minute, and Naira figure below before shipping content.
export const MOTOR_PARK_STAGES: readonly MotorParkStage[] = [
  {
    id: "distance",
    topic: { en: "Distance", pcm: "Distance" },
    stepLabel: { en: "Stop 1 of 4 · Distance", pcm: "Stop 1 of 4 · Distance" },
    introLine: {
      en: SEYI_LINES.en.start,
      pcm: SEYI_LINES.pcm.start,
    },
    question: {
      en: "Add the stops from Yaba to Oshodi in km.",
      pcm: "Add all stops from Yaba go Oshodi in km.",
    },
    idleGuide: {
      en: "Add the 3 yellow km numbers above.",
      pcm: "Join di 3 yellow km numbers together.",
    },
    kind: "stepper",
    unit: "km",
    min: 1,
    max: 20,
    step: 1,
    initialValue: 5,
    answer: MOTOR_PARK_TRIP.distanceKm,
    hintLow: { en: "Add a little more.", pcm: "E pass dat one." },
    hintHigh: { en: "Count a bit lower.", pcm: "E no reach dat one." },
    summaryLine: {
      en: "Yaba to Oshodi is 9 km total.",
      pcm: "Yaba to Oshodi na 9 km.",
    },
    seyiPoseRight: "cheer",
    pupilPoseRight: "cheer",
  },
  {
    id: "time",
    topic: { en: "Time", pcm: "Time" },
    stepLabel: { en: "Stop 2 of 4 · Time", pcm: "Stop 2 of 4 · Time" },
    introLine: {
      en: "Ojuelegba takes 10 min. Traffic adds 15 min.",
      pcm: "Ojuelegba na 10 mins. Hold-up add 15 mins.",
    },
    question: {
      en: "10 minutes plus 15 minutes equals how many minutes?",
      pcm: "10 minutes plus 15 minutes go reach how many?",
    },
    idleGuide: {
      en: "Add bus time and traffic delay together.",
      pcm: "Add bus time plus hold-up time.",
    },
    kind: "stepper",
    unit: "min",
    min: 5,
    max: 60,
    step: 5,
    initialValue: 15,
    answer: MOTOR_PARK_TRIP.travelMinutes,
    hintLow: { en: "Count up in fives.", pcm: "Count go up by 5." },
    hintHigh: { en: "Count back in fives.", pcm: "Count come down by 5." },
    summaryLine: {
      en: "10 min plus 15 min equals 25 min.",
      pcm: "10 min plus 15 min na 25 min.",
    },
    seyiPoseRight: "cheer",
    pupilPoseRight: "jump",
  },
  {
    id: "speed",
    topic: { en: "Speed", pcm: "Speed" },
    stepLabel: { en: "Stop 3 of 4 · Speed", pcm: "Stop 3 of 4 · Speed" },
    introLine: {
      en: "Same 9 km road. Morning beats evening traffic.",
      pcm: "Same 9 km road. Morning fast pass evening.",
    },
    question: {
      en: "Morning: 20 min. Evening: 35 min. Which is faster?",
      pcm: "Morning: 20 min. Evening: 35 min. Which one fast?",
    },
    idleGuide: {
      en: "Pick the bus with fewer minutes.",
      pcm: "Pick di bus wey use small time.",
    },
    kind: "choice",
    options: [
      {
        id: "morning",
        label: { en: "Morning bus", pcm: "Morning bus" },
        detail: { en: "9 km in 20 minutes", pcm: "9 km for 20 minutes" },
        barPercent: 57,
      },
      {
        id: "evening",
        label: { en: "Evening bus", pcm: "Evening bus" },
        detail: { en: "9 km in 35 minutes", pcm: "9 km for 35 minutes" },
        barPercent: 100,
      },
    ],
    answer: "morning",
    hintWrong: {
      en: "Fewer minutes means a faster trip.",
      pcm: "Small minutes mean say bus fast pass.",
    },
    summaryLine: {
      en: SEYI_LINES.en.speedInsight,
      pcm: SEYI_LINES.pcm.speedInsight,
    },
    seyiPoseRight: "cheer",
    pupilPoseRight: "run",
  },
  {
    id: "change",
    topic: { en: "Change", pcm: "Change" },
    stepLabel: {
      en: "Stop 4 of 4 · Fare & change",
      pcm: "Stop 4 of 4 · Fare & change",
    },
    introLine: {
      en: "Last stop, Oshodi! Settle your bus fare.",
      pcm: "Last bus stop, Oshodi! Collect your balance.",
    },
    question: {
      en: "Fare is 450 Naira. You pay 500. Your change?",
      pcm: "TP na 450 Naira. You pay 500. Your change?",
    },
    idleGuide: {
      en: "Subtract 450 Naira from 500 Naira.",
      pcm: "Comot 450 inside 500 Naira.",
    },
    kind: "stepper",
    unit: "NGN",
    min: 0,
    max: 500,
    step: 50,
    initialValue: 100,
    answer: MOTOR_PARK_TRIP.changeNaira,
    hintLow: { en: "You get more change than that.", pcm: "Your change pass dat one." },
    hintHigh: { en: "Too much change. Count again.", pcm: "Dat change plenty too much." },
    summaryLine: {
      en: "500 minus 450 leaves 50 Naira change.",
      pcm: "500 minus 450 remain 50 Naira change.",
    },
    seyiPoseRight: "cheer",
    pupilPoseRight: "cheer",
  },
] as const;

export type StageOutcome = {
  status: "right" | "wrong";
  seyiLine: string;
  hintLine?: string;
  summaryLine?: string;
  seyiPose: Pose;
  seyiMood: Mood;
  pupilPose: Pose;
  pupilMood: Mood;
};

export function clampStepperValue(stage: StepperStage, value: number): number {
  return clampLessonStepperValue(stage, value);
}

export function evaluateStageSubmission(
  stage: MotorParkStage,
  rawSubmission: number | string,
  lang: Language = "en",
): StageOutcome {
  const lines = SEYI_LINES[lang];
  if (stage.kind === "stepper") {
    const guess = clampStepperValue(stage, Number(rawSubmission));
    const delta = guess - stage.answer;
    if (delta === 0) {
      return {
        status: "right",
        seyiLine: lines.right,
        summaryLine: stage.summaryLine[lang],
        seyiPose: stage.seyiPoseRight,
        seyiMood: "happy",
        pupilPose: stage.pupilPoseRight,
        pupilMood: "happy",
      };
    }
    return {
      status: "wrong",
      seyiLine: lines.wrong,
      hintLine: delta < 0 ? stage.hintLow[lang] : stage.hintHigh[lang],
      seyiPose: "think",
      seyiMood: "worried",
      pupilPose: "oops",
      pupilMood: "worried",
    };
  }

  if (String(rawSubmission) === stage.answer) {
    return {
      status: "right",
      seyiLine: lines.right,
      summaryLine: stage.summaryLine[lang],
      seyiPose: stage.seyiPoseRight,
      seyiMood: "happy",
      pupilPose: stage.pupilPoseRight,
      pupilMood: "happy",
    };
  }

  return {
    status: "wrong",
    seyiLine: lines.wrong,
    hintLine: stage.hintWrong[lang],
    seyiPose: "think",
    seyiMood: "worried",
    pupilPose: "oops",
    pupilMood: "worried",
  };
}
