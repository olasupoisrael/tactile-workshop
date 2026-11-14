// src/app/football/football.data.ts
// Bilingual (English default + Nigerian Pidgin) Primary 1-3 Football Field
// lesson data for Coach Musa (statistics/tallies, bar graphs, pre-algebra balance).
// Match and training numbers are tagged TODO(verify).
// Every dialogue/prompt line is tagged TODO(voice).

import type { LessonStage } from "@/lib/stop-lesson";
import type { Language } from "@/lib/language-prefs";

export const FOOTBALL_DRILLS = {
  // TODO(verify): sample Primary 1-3 training goals/team numbers
  match1Goals: 3,
  match2Goals: 2,
  match3Goals: 4,
  totalGoals: 9,
  wednesdayGoals: 6,
  mondayGoals: 2,
  fullSidePlayers: 10,
  assignedPlayers: 4,
  missingPlayers: 6,
  leftConeBase: 5,
  addedCones: 3,
} as const;

// TODO(voice): confirm English lines + Pidgin lines with curriculum author.
// Pidgin lines follow CAST.md section 5 drafts for Coach Musa.
export const MUSA_LINES: Record<
  Language,
  {
    readonly start: string;
    readonly right: string;
    readonly wrong: string;
    readonly signature: string;
  }
> = {
  en: {
    start: "Line up! Today we balance the pitch.",
    right: "Goal! Clean work on those numbers.",
    wrong: "Offside! Check both sides again.",
    signature: "What you do one side, match on both sides.",
  },
  pcm: {
    start: "Line up! Today we balance the scale.",
    right: "Goal! You see am?",
    wrong: "Offside! Check the rule again.",
    signature: "Wetin you do this side, do am that side too.",
  },
};

export type FootballStageId = "stats" | "graph" | "balance-team" | "balance-scale";
export type FootballStage = LessonStage<FootballStageId>;

// TODO(voice): review all Primary 1-3 English and Pidgin prompts/hints with the voice guide.
// TODO(verify): sample sports drills below; confirm with curriculum team.
export const FOOTBALL_STAGES: readonly FootballStage[] = [
  {
    id: "stats",
    topic: { en: "Match Goals", pcm: "Match Goals" },
    stepLabel: { en: "Stop 1 of 4 · Tally", pcm: "Stop 1 of 4 · Tally" },
    introLine: {
      en: MUSA_LINES.en.start,
      pcm: MUSA_LINES.pcm.start,
    },
    question: {
      en: "Add goals from all 3 matches on the scoreboard.",
      pcm: "Add goals from all 3 match for scoreboard.",
    },
    idleGuide: {
      en: "Add 3, 2, and 4 goals together.",
      pcm: "Join 3, 2, and 4 goals together.",
    },
    kind: "stepper",
    unit: "goals",
    min: 1,
    max: 20,
    step: 1,
    initialValue: 5,
    answer: FOOTBALL_DRILLS.totalGoals,
    hintLow: { en: "Count all three match cards again.", pcm: "Count all three match cards again." },
    hintHigh: { en: "Too high. Drop down slightly.", pcm: "E too plenty. Come down small." },
    summaryLine: {
      en: "3 plus 2 plus 4 equals 9 goals.",
      pcm: "3 plus 2 plus 4 na 9 goals.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "cheer",
  },
  {
    id: "graph",
    topic: { en: "Goal Chart", pcm: "Goal Chart" },
    stepLabel: { en: "Stop 2 of 4 · Graph", pcm: "Stop 2 of 4 · Graph" },
    introLine: {
      en: "Read the bar chart. Do not guess fast.",
      pcm: "Look di bar chart well before you pick.",
    },
    question: {
      en: "Wednesday: 6 goals. Monday: 2 goals. Which bar is taller?",
      pcm: "Wednesday: 6 goals. Monday: 2 goals. Which bar long?",
    },
    idleGuide: {
      en: "Pick the day with more goals.",
      pcm: "Pick di day wey get plenty goals.",
    },
    kind: "choice",
    options: [
      {
        id: "wed",
        label: { en: "Wednesday", pcm: "Wednesday" },
        detail: { en: "6 goals scored", pcm: "6 goals enter net" },
        barPercent: 100,
      },
      {
        id: "mon",
        label: { en: "Monday", pcm: "Monday" },
        detail: { en: "2 goals scored", pcm: "2 goals enter net" },
        barPercent: 33,
      },
    ],
    answer: "wed",
    hintWrong: {
      en: "6 is greater than 2. Check bar length.",
      pcm: "6 big pass 2. Check di green bar.",
    },
    summaryLine: {
      en: "6 goals beat 2. Wednesday bar leads.",
      pcm: "6 pass 2. Wednesday bar lead.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "run",
  },
  {
    id: "balance-team",
    topic: { en: "Missing Players", pcm: "Missing Players" },
    stepLabel: { en: "Stop 3 of 4 · Balance", pcm: "Stop 3 of 4 · Balance" },
    introLine: {
      en: "Each side needs 10 players to kick off.",
      pcm: "Each side suppose reach 10 players to play.",
    },
    question: {
      en: "4 players plus how many equals 10?",
      pcm: "4 players plus how many go make 10?",
    },
    idleGuide: {
      en: "Find the missing players to reach 10.",
      pcm: "Find how many players remain for 10.",
    },
    kind: "stepper",
    unit: "players",
    min: 1,
    max: 12,
    step: 1,
    initialValue: 3,
    answer: FOOTBALL_DRILLS.missingPlayers,
    hintLow: { en: "Count on from 4 up to 10.", pcm: "Count from 4 go reach 10." },
    hintHigh: { en: "4 plus that goes over 10.", pcm: "If you add dat, e pass 10." },
    summaryLine: {
      en: "4 plus 6 makes 10 players balanced.",
      pcm: "4 plus 6 na 10 players both sides.",
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "jump",
  },
  {
    id: "balance-scale",
    topic: { en: "Keep It Level", pcm: "Balance Cones" },
    stepLabel: { en: "Stop 4 of 4 · Algebra", pcm: "Stop 4 of 4 · Algebra" },
    introLine: {
      en: "Same cones on both sides keeps training fair.",
      pcm: "Put same cones both sides make game fair.",
    },
    question: {
      en: "Left: 5 + 3 cones. Right: 5 + ? cones.",
      pcm: "Left: 5 + 3 cones. Right: 5 + ? cones.",
    },
    idleGuide: {
      en: "Match the number added to 5 on left.",
      pcm: "Match di number wey join 5 for left.",
    },
    kind: "stepper",
    unit: "cones",
    min: 1,
    max: 10,
    step: 1,
    initialValue: 2,
    answer: FOOTBALL_DRILLS.addedCones,
    hintLow: { en: "Left added 3. Match both sides.", pcm: "Left add 3. Match both sides." },
    hintHigh: { en: "Too high. Check what left added to 5.", pcm: "E pass am. Check left side well." },
    summaryLine: {
      en: MUSA_LINES.en.signature,
      pcm: MUSA_LINES.pcm.signature,
    },
    hostPoseRight: "cheer",
    pupilPoseRight: "cheer",
  },
] as const;

export const FOOTBALL_UI_LABELS: Record<
  Language,
  {
    readonly eyebrow: string;
    readonly title: string;
    readonly host: string;
    readonly pitchName: string;
    readonly pitchTag: string;
    readonly chartPrompt: string;
    readonly compareBars: string;
    readonly doneTitle: string;
    readonly doneStats: string;
  }
> = {
  en: {
    eyebrow: "FOOTBALL FIELD // COACH MUSA PITCH",
    title: "Pitch Score & Balance",
    host: "Coach Musa",
    pitchName: "Training Pitch",
    pitchTag: "10 a side",
    chartPrompt: "Total goals = 9",
    compareBars: "Compare bars below",
    doneTitle: "Full time! Pitch balanced.",
    doneStats: "9 goals · Wed 6 goals · 4+6=10 · 5+3=5+3",
  },
  pcm: {
    eyebrow: "FOOTBALL FIELD // COACH MUSA PITCH",
    title: "Pitch Score & Balance",
    host: "Coach Musa",
    pitchName: "Training Pitch",
    pitchTag: "10 players side",
    chartPrompt: "Total goals = 9",
    compareBars: "Check di bar below",
    doneTitle: "Full time! Everything balance.",
    doneStats: "9 goals · Wed 6 goals · 4+6=10 · 5+3=5+3",
  },
};
