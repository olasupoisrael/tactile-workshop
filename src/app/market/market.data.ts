// src/app/market/market.data.ts
// Bilingual (English default + Nigerian Pidgin) Primary 1-3 Market & Kitchen
// lesson data for Mama Ngozi (money, fractions, scaling/ratio, change).
// Every real-world food price and quantity is tagged TODO(verify).
// Every dialogue/prompt line is tagged TODO(voice).

import type { LessonStage } from "@/lib/stop-lesson";
import type { Language } from "@/lib/language-prefs";

export const MARKET_STALL = {
  // TODO(verify): confirm realistic local stall portions and Naira prices
  riceNaira: 250,
  stewNaira: 150,
  mealTotalNaira: 400,
  trayWholeBuns: 8,
  trayHalfBuns: 4,
  orangesPerBag: 6,
  bagCount: 2,
  twoBagsOranges: 12,
  billTotalNaira: 350,
  paidNoteNaira: 500,
  changeNaira: 150,
} as const;

// TODO(voice): confirm English lines + Pidgin lines with curriculum author.
// Pidgin lines match CAST.md section 5 drafts for Mama Ngozi.
export const NGOZI_LINES: Record<
  Language,
  {
    readonly start: string;
    readonly right: string;
    readonly wrong: string;
    readonly signature: string;
  }
> = {
  en: {
    start: "Come closer. Let us count the tray together.",
    right: "Spot on! Your counting is sharp.",
    wrong: "Hold on. Count that again, slowly.",
    signature: "Fair price, fair change. Nobody gets cheated.",
  },
  pcm: {
    start: "Come, my pikin. Make we count am together.",
    right: "Ehen! Your head dey work!",
    wrong: "Eh eh! Count am again, slowly.",
    signature: "No short-change me, I no short-change you.",
  },
};

export type MarketStageId = "money" | "fraction" | "ratio" | "change";
export type MarketStage = LessonStage<MarketStageId>;

// TODO(voice): review all Primary 1-3 English and Pidgin prompts/hints with the voice guide.
// TODO(verify): confirm every Naira price and tray count below before shipping content.
export const MARKET_STAGES: readonly MarketStage[] = [
  {
    id: "money",
    topic: { en: "Total Bill", pcm: "Market Bill" },
    stepLabel: { en: "Stop 1 of 4 · Money", pcm: "Stop 1 of 4 · Money" },
    introLine: {
      en: NGOZI_LINES.en.start,
      pcm: NGOZI_LINES.pcm.start,
    },
    question: {
      en: "Rice is 250 Naira. Stew is 150. Total cost?",
      pcm: "Rice na 250 Naira. Stew na 150. Total?",
    },
    idleGuide: {
      en: "Add the two price tags on the stall.",
      pcm: "Join di two price tag above together.",
    },
    kind: "stepper",
    unit: "NGN",
    min: 50,
    max: 600,
    step: 50,
    initialValue: 300,
    answer: MARKET_STALL.mealTotalNaira,
    hintLow: { en: "Add 250 plus 150. Go higher.", pcm: "Join 250 plus 150. Go up." },
    hintHigh: { en: "Too high. Count back in fifties.", pcm: "E too much. Come down small." },
    summaryLine: {
      en: "250 plus 150 equals 400 Naira.",
      pcm: "250 plus 150 na 400 Naira.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "cheer",
  },
  {
    id: "fraction",
    topic: { en: "Half Tray", pcm: "Half Tray" },
    stepLabel: { en: "Stop 2 of 4 · Fractions", pcm: "Stop 2 of 4 · Fractions" },
    introLine: {
      en: "Fresh puff-puff tray! Let us share it equally.",
      pcm: "Hot puff-puff tray! Make we share am two.",
    },
    question: {
      en: "A tray holds 8 buns. Half is how many?",
      pcm: "One tray get 8 buns. Half na how many?",
    },
    idleGuide: {
      en: "Split the 8 buns into two equal halves.",
      pcm: "Share di 8 buns enter two equal parts.",
    },
    kind: "stepper",
    unit: "buns",
    min: 1,
    max: 8,
    step: 1,
    initialValue: 2,
    answer: MARKET_STALL.trayHalfBuns,
    hintLow: { en: "Too small. Split 8 in half.", pcm: "E small. Divide 8 by two." },
    hintHigh: { en: "Too many for one half tray.", pcm: "E plenty pass half tray." },
    summaryLine: {
      en: "Half of 8 buns is 4 buns.",
      pcm: "Half of 8 buns na 4 buns.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "jump",
  },
  {
    id: "ratio",
    topic: { en: "Oranges", pcm: "Oranges" },
    stepLabel: { en: "Stop 3 of 4 · Ratio", pcm: "Stop 3 of 4 · Ratio" },
    introLine: {
      en: "Each nylon bag holds 6 sweet oranges.",
      pcm: "Every bag get 6 sweet orange inside.",
    },
    question: {
      en: "1 bag holds 6 oranges. How many in 2 bags?",
      pcm: "1 bag get 6 orange. 2 bags na how many?",
    },
    idleGuide: {
      en: "Count two bags of 6 oranges each.",
      pcm: "Count two bags wey get 6 orange each.",
    },
    kind: "stepper",
    unit: "oranges",
    min: 2,
    max: 20,
    step: 2,
    initialValue: 8,
    answer: MARKET_STALL.twoBagsOranges,
    hintLow: { en: "6 plus 6 makes more than that.", pcm: "6 plus 6 pass dat one." },
    hintHigh: { en: "Count 6 twice only. Lower a bit.", pcm: "Count 6 two times only." },
    summaryLine: {
      en: "2 bags of 6 make 12 oranges.",
      pcm: "2 bags of 6 na 12 orange.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "run",
  },
  {
    id: "change",
    topic: { en: "Change", pcm: "Balance" },
    stepLabel: { en: "Stop 4 of 4 · Change", pcm: "Stop 4 of 4 · Change" },
    introLine: {
      en: "Last basket! Check your change cleanly.",
      pcm: "Last basket! Check your balance well.",
    },
    question: {
      en: "Bill is 350 Naira. You pay 500. Your change?",
      pcm: "Bill na 350 Naira. You pay 500. Your balance?",
    },
    idleGuide: {
      en: "Take 350 Naira away from 500 Naira.",
      pcm: "Comot 350 inside 500 Naira.",
    },
    kind: "stepper",
    unit: "NGN",
    min: 0,
    max: 500,
    step: 50,
    initialValue: 200,
    answer: MARKET_STALL.changeNaira,
    hintLow: { en: "Your change is bigger than that.", pcm: "Your balance pass dat one." },
    hintHigh: { en: "Count back from 500 down to 350.", pcm: "Count back from 500 reach 350." },
    summaryLine: {
      en: NGOZI_LINES.en.signature,
      pcm: NGOZI_LINES.pcm.signature,
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "cheer",
  },
] as const;

export const MARKET_STAGE_COPY: Record<
  Language,
  {
    readonly riceTag: string;
    readonly stewTag: string;
    readonly trayWhole: string;
    readonly trayHalfPrompt: string;
    readonly bagOne: string;
    readonly bagTwo: string;
    readonly paidLabel: string;
    readonly billLabel: string;
  }
> = {
  en: {
    riceTag: "Rice: NGN 250",
    stewTag: "Stew: NGN 150",
    trayWhole: "1 tray: 8 buns",
    trayHalfPrompt: "Find 1/2 tray",
    bagOne: "Bag 1: 6 oranges",
    bagTwo: "Bag 2: 6 oranges",
    paidLabel: "You pay: NGN 500",
    billLabel: "Bill: NGN 350",
  },
  pcm: {
    riceTag: "Rice: NGN 250",
    stewTag: "Stew: NGN 150",
    trayWhole: "1 tray: 8 buns",
    trayHalfPrompt: "Find half tray",
    bagOne: "Bag 1: 6 orange",
    bagTwo: "Bag 2: 6 orange",
    paidLabel: "You pay: NGN 500",
    billLabel: "Bill: NGN 350",
  },
};

export const MARKET_UI_LABELS: Record<
  Language,
  {
    readonly eyebrow: string;
    readonly title: string;
    readonly host: string;
    readonly stallName: string;
    readonly priceLabel: string;
    readonly doneTitle: string;
    readonly doneStats: string;
    readonly nextStop: string;
  }
> = {
  en: {
    eyebrow: "MARKET // MAMA NGOZI STALL",
    title: "Market & Kitchen maths",
    host: "Mama Ngozi",
    stallName: "Oyingbo Stall",
    priceLabel: "1 tray = 8 buns",
    doneTitle: "Stall balanced!",
    doneStats: "NGN 400 · Half 4 · 12 oranges · NGN 150 change",
    nextStop: "Next stop ->",
  },
  pcm: {
    eyebrow: "MARKET // MAMA NGOZI STALL",
    title: "Market & Kitchen maths",
    host: "Mama Ngozi",
    stallName: "Oyingbo Stall",
    priceLabel: "1 tray = 8 buns",
    doneTitle: "Market don balance!",
    doneStats: "NGN 400 · Half 4 · 12 orange · NGN 150 balance",
    nextStop: "Next stop ->",
  },
};
