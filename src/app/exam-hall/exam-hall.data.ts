// src/app/exam-hall/exam-hall.data.ts
// Bilingual (English default + Nigerian Pidgin) Primary 1-3 Exam Hall
// mixed-revision data for Mr. Bello (place value, distance, Naira change, missing number).
// Figures are sample Primary 1-3 practice items tagged TODO(verify).
// Every dialogue/prompt line is tagged TODO(voice).

import type { LessonStage } from "@/lib/stop-lesson";
import type { Language } from "@/lib/language-prefs";

export const EXAM_PAPER = {
  // TODO(verify): sample Primary 1-3 mixed exam review figures
  tensDigit: 4,
  onesDigit: 7,
  placeValueAnswer: "47",
  legAKm: 7,
  legBKm: 3,
  totalKm: 10,
  twoBooksCostNaira: 300,
  paidNoteNaira: 500,
  changeNaira: 200,
  boardStart: 12,
  boardLeft: 5,
  boardTaken: 7,
} as const;

// TODO(voice): confirm English lines + Pidgin lines with curriculum author.
// English lines match CAST.md section 5 voice for Mr. Bello.
export const BELLO_LINES: Record<
  Language,
  {
    readonly start: string;
    readonly right: string;
    readonly wrong: string;
    readonly signature: string;
  }
> = {
  en: {
    start: "Read the question. Then read it again.",
    right: "Correct. Next.",
    wrong: "Not yet. Show your working.",
    signature: "Time is moving. Read carefully.",
  },
  pcm: {
    start: "Read the question. Then read am again.",
    right: "Correct. Next one.",
    wrong: "Not yet. Check your work.",
    signature: "Time dey move. Read am carefully.",
  },
};

export type ExamStageId = "place-value" | "road-check" | "book-change" | "missing-diff";
export type ExamStage = LessonStage<ExamStageId>;

// TODO(voice): review all Primary 1-3 English and Pidgin prompts/hints with the voice guide.
// TODO(verify): confirm sample Primary 1-3 practice items with curriculum team.
export const EXAM_STAGES: readonly ExamStage[] = [
  {
    id: "place-value",
    topic: { en: "Place Value", pcm: "Tens & Ones" },
    stepLabel: { en: "Question 1 of 4 · Tens & Ones", pcm: "Question 1 of 4 · Tens & Ones" },
    introLine: {
      en: BELLO_LINES.en.start,
      pcm: BELLO_LINES.pcm.start,
    },
    question: {
      en: "Which number has 4 tens and 7 ones?",
      pcm: "Which number get 4 tens and 7 ones?",
    },
    idleGuide: {
      en: "Check tens on the left, ones on right.",
      pcm: "Check tens for left, ones for right.",
    },
    kind: "choice",
    options: [
      {
        id: "47",
        label: { en: "47", pcm: "47" },
        detail: { en: "4 tens and 7 ones", pcm: "4 tens and 7 ones" },
        barPercent: 47,
      },
      {
        id: "74",
        label: { en: "74", pcm: "74" },
        detail: { en: "7 tens and 4 ones", pcm: "7 tens and 4 ones" },
        barPercent: 74,
      },
    ],
    answer: EXAM_PAPER.placeValueAnswer,
    hintWrong: {
      en: "Look closely: 4 is in the tens place.",
      pcm: "Look well: 4 suppose stay for tens side.",
    },
    summaryLine: {
      en: "4 tens and 7 ones make 47.",
      pcm: "4 tens and 7 ones na 47.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "cheer",
  },
  {
    id: "road-check",
    topic: { en: "Word Sum", pcm: "Road Sum" },
    stepLabel: { en: "Question 2 of 4 · Road Check", pcm: "Question 2 of 4 · Road Check" },
    introLine: {
      en: "Read both parts of the journey slowly.",
      pcm: "Read di two parts of waka slowly.",
    },
    question: {
      en: "Bus goes 7 km, stops, then goes 3 km. Total?",
      pcm: "Bus waka 7 km, stop, come go 3 km. Total?",
    },
    idleGuide: {
      en: "Add 7 km and 3 km together.",
      pcm: "Join 7 km plus 3 km together.",
    },
    kind: "stepper",
    unit: "km",
    min: 2,
    max: 15,
    step: 1,
    initialValue: 6,
    answer: EXAM_PAPER.totalKm,
    hintLow: { en: "7 plus 3 goes higher.", pcm: "7 plus 3 pass dat one." },
    hintHigh: { en: "7 plus 3 is smaller.", pcm: "7 plus 3 small pass dat one." },
    summaryLine: {
      en: "7 km plus 3 km makes 10 km.",
      pcm: "7 km plus 3 km na 10 km.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "jump",
  },
  {
    id: "book-change",
    topic: { en: "Book Change", pcm: "Book Change" },
    stepLabel: { en: "Question 3 of 4 · Market Check", pcm: "Question 3 of 4 · Market Check" },
    introLine: {
      en: "Subtract cleanly before you tap Check.",
      pcm: "Minus am well before you press Check.",
    },
    question: {
      en: "Two books cost 300 Naira. Paid 500. Change?",
      pcm: "Two books na 300 Naira. Pay 500. Balance?",
    },
    idleGuide: {
      en: "Subtract 300 Naira from 500 Naira.",
      pcm: "Comot 300 inside 500 Naira.",
    },
    kind: "stepper",
    unit: "NGN",
    min: 50,
    max: 500,
    step: 50,
    initialValue: 100,
    answer: EXAM_PAPER.changeNaira,
    hintLow: { en: "500 minus 300 leaves more change.", pcm: "500 minus 300 pass dat one." },
    hintHigh: { en: "Count in fifties from 300 to 500.", pcm: "Count by 50 from 300 go 500." },
    summaryLine: {
      en: "500 minus 300 gives 200 Naira change.",
      pcm: "500 minus 300 na 200 Naira balance.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "cheer",
  },
  {
    id: "missing-diff",
    topic: { en: "Missing Number", pcm: "Missing Number" },
    stepLabel: { en: "Question 4 of 4 · Balance", pcm: "Question 4 of 4 · Balance" },
    introLine: {
      en: "Final check. Keep both sides true.",
      pcm: "Last question. Check am well well.",
    },
    question: {
      en: "12 minus what number leaves 5?",
      pcm: "12 minus which number remain 5?",
    },
    idleGuide: {
      en: "Count back from 12 down to 5.",
      pcm: "Count back from 12 reach 5.",
    },
    kind: "stepper",
    unit: "num",
    min: 1,
    max: 12,
    step: 1,
    initialValue: 4,
    answer: EXAM_PAPER.boardTaken,
    hintLow: { en: "12 minus that leaves more than 5.", pcm: "Dat one go remain pass 5." },
    hintHigh: { en: "Too big. Try checking 12 minus 5.", pcm: "E too big. Try 12 minus 5." },
    summaryLine: {
      en: BELLO_LINES.en.signature,
      pcm: BELLO_LINES.pcm.signature,
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "jump",
  },
] as const;

export const EXAM_UI_LABELS: Record<
  Language,
  {
    readonly eyebrow: string;
    readonly title: string;
    readonly host: string;
    readonly hallName: string;
    readonly paperTag: string;
    readonly checkPlace: string;
    readonly doneTitle: string;
    readonly doneStats: string;
  }
> = {
  en: {
    eyebrow: "EXAM HALL // MR. BELLO REVIEW",
    title: "Exam Hall: steady check",
    host: "Mr. Bello",
    hallName: "Primary 1-3 Paper",
    paperTag: "4 checks",
    checkPlace: "Tens | Ones",
    doneTitle: "Paper complete!",
    doneStats: "47 · 10 km · NGN 200 change · 12 - 7 = 5",
  },
  pcm: {
    eyebrow: "EXAM HALL // MR. BELLO REVIEW",
    title: "Exam Hall: steady check",
    host: "Mr. Bello",
    hallName: "Primary 1-3 Paper",
    paperTag: "4 checks",
    checkPlace: "Tens | Ones",
    doneTitle: "Paper complete!",
    doneStats: "47 · 10 km · NGN 200 balance · 12 - 7 = 5",
  },
};
