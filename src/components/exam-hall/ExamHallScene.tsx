// src/components/exam-hall/ExamHallScene.tsx
// Interactive Primary 1-3 Exam Hall mixed-revision lesson hosted by Mr. Bello
// (place value, distance addition word problem, Naira change, and missing subtrahend).
"use client";

import {
  BELLO_LINES,
  EXAM_PAPER,
  EXAM_STAGES,
  EXAM_UI_LABELS,
  type ExamStageId,
} from "@/app/exam-hall/exam-hall.data";
import {
  StopLessonScene,
  type StopSceneCopy,
} from "@/components/stops/StopLessonScene";
import type { Language } from "@/lib/language-prefs";
import type { LessonStage } from "@/lib/stop-lesson";

const SCENE_COPY: Record<Language, StopSceneCopy> = {
  en: {
    eyebrow: EXAM_UI_LABELS.en.eyebrow,
    title: EXAM_UI_LABELS.en.title,
    hostLabel: EXAM_UI_LABELS.en.host,
    hostTag: "Bello",
    stageTitle: EXAM_UI_LABELS.en.hallName,
    stageMeta: EXAM_UI_LABELS.en.paperTag,
    doneTitle: EXAM_UI_LABELS.en.doneTitle,
    doneStats: EXAM_UI_LABELS.en.doneStats,
    doneNote: BELLO_LINES.en.signature,
  },
  pcm: {
    eyebrow: EXAM_UI_LABELS.pcm.eyebrow,
    title: EXAM_UI_LABELS.pcm.title,
    hostLabel: EXAM_UI_LABELS.pcm.host,
    hostTag: "Bello",
    stageTitle: EXAM_UI_LABELS.pcm.hallName,
    stageMeta: EXAM_UI_LABELS.pcm.paperTag,
    doneTitle: EXAM_UI_LABELS.pcm.doneTitle,
    doneStats: EXAM_UI_LABELS.pcm.doneStats,
    doneNote: BELLO_LINES.pcm.signature,
  },
};

function renderExamAid(stage: LessonStage<ExamStageId>, lang: Language) {
  const ui = EXAM_UI_LABELS[lang];
  if (stage.id === "place-value") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 w-full font-bold">
        <div className="flex items-center gap-2">
          <span className="bg-adire text-chalk border border-ink px-2 py-0.5">
            {EXAM_PAPER.tensDigit} tens
          </span>
          <span>+</span>
          <span className="bg-danfo text-ink border border-ink px-2 py-0.5">
            {EXAM_PAPER.onesDigit} ones
          </span>
        </div>
        <span className="text-adire">{ui.checkPlace}</span>
      </div>
    );
  }
  if (stage.id === "road-check") {
    return (
      <div className="flex flex-wrap items-center gap-2 w-full font-bold">
        <span className="bg-danfo text-ink border border-ink px-2 py-0.5">
          {EXAM_PAPER.legAKm} km
        </span>
        <span>+</span>
        <span className="bg-danfo text-ink border border-ink px-2 py-0.5">
          {EXAM_PAPER.legBKm} km
        </span>
      </div>
    );
  }
  if (stage.id === "book-change") {
    return (
      <div className="flex flex-wrap items-center gap-2 w-full font-bold">
        <span className="bg-leaf text-chalk border border-ink px-2 py-0.5">
          Paid: NGN {EXAM_PAPER.paidNoteNaira}
        </span>
        <span>-</span>
        <span className="bg-danfo text-ink border border-ink px-2 py-0.5">
          Books: NGN {EXAM_PAPER.twoBooksCostNaira}
        </span>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 w-full font-bold">
      <span className="bg-ink text-danfo border border-ink px-2 py-0.5">
        {EXAM_PAPER.boardStart} - ?
      </span>
      <span>=</span>
      <span className="bg-danfo text-ink border border-ink px-2 py-0.5">
        {EXAM_PAPER.boardLeft}
      </span>
    </div>
  );
}

export function ExamHallScene({ isDev = false }: { isDev?: boolean }) {
  return (
    <StopLessonScene
      hostWho="mr-bello"
      stages={EXAM_STAGES}
      voice={BELLO_LINES}
      copy={SCENE_COPY}
      renderAid={renderExamAid}
      isDev={isDev}
      headerClassName="bg-adire text-chalk"
      stripeAccentClassName="bg-danfo"
      stageBarClassName="bg-ink text-chalk"
      hostBadgeClassName="bg-adire text-chalk"
      hideChoiceBars
      castTestId="exam-hall-cast"
      speechTestId="bello-speech"
      stripTestId="exam-aid-strip"
    />
  );
}
