// src/components/football/FootballScene.tsx
// Interactive Primary 1-3 Football Field lesson hosted by Coach Musa
// (match tally addition, bar-chart reading, and equal-sides pre-algebra).
"use client";

import {
  FOOTBALL_DRILLS,
  FOOTBALL_STAGES,
  FOOTBALL_UI_LABELS,
  MUSA_LINES,
  type FootballStageId,
} from "@/app/football/football.data";
import {
  StopLessonScene,
  type StopSceneCopy,
} from "@/components/stops/StopLessonScene";
import type { Language } from "@/lib/language-prefs";
import type { LessonStage } from "@/lib/stop-lesson";

const SCENE_COPY: Record<Language, StopSceneCopy> = {
  en: {
    eyebrow: FOOTBALL_UI_LABELS.en.eyebrow,
    title: FOOTBALL_UI_LABELS.en.title,
    hostLabel: FOOTBALL_UI_LABELS.en.host,
    hostTag: "Musa",
    stageTitle: FOOTBALL_UI_LABELS.en.pitchName,
    stageMeta: FOOTBALL_UI_LABELS.en.pitchTag,
    doneTitle: FOOTBALL_UI_LABELS.en.doneTitle,
    doneStats: FOOTBALL_UI_LABELS.en.doneStats,
    doneNote: MUSA_LINES.en.signature,
  },
  pcm: {
    eyebrow: FOOTBALL_UI_LABELS.pcm.eyebrow,
    title: FOOTBALL_UI_LABELS.pcm.title,
    hostLabel: FOOTBALL_UI_LABELS.pcm.host,
    hostTag: "Musa",
    stageTitle: FOOTBALL_UI_LABELS.pcm.pitchName,
    stageMeta: FOOTBALL_UI_LABELS.pcm.pitchTag,
    doneTitle: FOOTBALL_UI_LABELS.pcm.doneTitle,
    doneStats: FOOTBALL_UI_LABELS.pcm.doneStats,
    doneNote: MUSA_LINES.pcm.signature,
  },
};

function renderFootballAid(stage: LessonStage<FootballStageId>, lang: Language) {
  const ui = FOOTBALL_UI_LABELS[lang];
  if (stage.id === "stats") {
    return (
      <div className="flex flex-wrap items-center gap-2 w-full">
        <span>Match 1</span>
        <strong className="bg-danfo text-ink border border-ink px-1.5 py-0.5">
          {FOOTBALL_DRILLS.match1Goals}
        </strong>
        <span>Match 2</span>
        <strong className="bg-danfo text-ink border border-ink px-1.5 py-0.5">
          {FOOTBALL_DRILLS.match2Goals}
        </strong>
        <span>Match 3</span>
        <strong className="bg-danfo text-ink border border-ink px-1.5 py-0.5">
          {FOOTBALL_DRILLS.match3Goals}
        </strong>
      </div>
    );
  }
  if (stage.id === "graph") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 w-full font-bold">
        <span>{ui.chartPrompt}</span>
        <span className="text-leaf">{ui.compareBars}</span>
      </div>
    );
  }
  if (stage.id === "balance-team") {
    return (
      <div className="flex flex-wrap items-center gap-2 w-full font-bold">
        <span className="bg-leaf text-chalk border border-ink px-2 py-0.5">
          {FOOTBALL_DRILLS.assignedPlayers} + ?
        </span>
        <span>=</span>
        <span className="bg-danfo text-ink border border-ink px-2 py-0.5">
          {FOOTBALL_DRILLS.fullSidePlayers}
        </span>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 w-full font-bold">
      <span className="bg-danfo text-ink border border-ink px-2 py-0.5">
        {FOOTBALL_DRILLS.leftConeBase} + {FOOTBALL_DRILLS.addedCones}
      </span>
      <span>=</span>
      <span className="bg-leaf text-chalk border border-ink px-2 py-0.5">
        {FOOTBALL_DRILLS.leftConeBase} + ?
      </span>
    </div>
  );
}

export function FootballScene({ isDev = false }: { isDev?: boolean }) {
  return (
    <StopLessonScene
      hostWho="coach-musa"
      stages={FOOTBALL_STAGES}
      voice={MUSA_LINES}
      copy={SCENE_COPY}
      renderAid={renderFootballAid}
      isDev={isDev}
      headerClassName="bg-danfo text-ink"
      stripeAccentClassName="bg-leaf"
      stageBarClassName="bg-leaf text-chalk"
      hostBadgeClassName="bg-leaf text-chalk"
      castTestId="football-cast"
      speechTestId="musa-speech"
      stripTestId="football-aid-strip"
    />
  );
}
