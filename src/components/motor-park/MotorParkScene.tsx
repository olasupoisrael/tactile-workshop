// src/components/motor-park/MotorParkScene.tsx
// Interactive Primary 1-3 Lagos Motor Park lesson ("Yaba to Oshodi") in English
// (default) or Nigerian Pidgin: Distance, Time, Speed comparison, Fare & change.
"use client";

import {
  MOTOR_PARK_STAGES,
  MOTOR_PARK_TRIP,
  SEYI_LINES,
  type StageId,
} from "@/app/motor-park/motor-park.data";
import {
  StopLessonScene,
  type StopSceneCopy,
} from "@/components/stops/StopLessonScene";
import type { Language } from "@/lib/language-prefs";
import type { LessonStage } from "@/lib/stop-lesson";

const MOTOR_PARK_COPY: Record<
  Language,
  StopSceneCopy & {
    sameRoad: string;
    compareTimes: string;
    toOjuelegba: string;
    trafficDelay: string;
    paid: string;
    fare: string;
  }
> = {
  en: {
    eyebrow: "MOTOR PARK // YABA TO OSHODI",
    title: "Motor Park: road trip maths",
    hostLabel: "Conductor Seyi",
    hostTag: "Seyi",
    stageTitle: `${MOTOR_PARK_TRIP.origin} to ${MOTOR_PARK_TRIP.destination}`,
    stageMeta: `Fare: NGN ${MOTOR_PARK_TRIP.fareNaira}`,
    doneTitle: "Oshodi reached!",
    doneStats: "9 km · 25 min · Morning faster · NGN 50 change",
    doneNote: SEYI_LINES.en.speedInsight,
    sameRoad: "Same 9 km road",
    compareTimes: "Compare trip times below",
    toOjuelegba: "To Ojuelegba: 10 min",
    trafficDelay: "Traffic: 15 min",
    paid: "You pay: NGN",
    fare: "Fare: NGN",
  },
  pcm: {
    eyebrow: "MOTOR PARK // YABA TO OSHODI",
    title: "Motor Park: road trip maths",
    hostLabel: "Conductor Seyi",
    hostTag: "Seyi",
    stageTitle: `${MOTOR_PARK_TRIP.origin} to ${MOTOR_PARK_TRIP.destination}`,
    stageMeta: `TP: NGN ${MOTOR_PARK_TRIP.fareNaira}`,
    doneTitle: "Oshodi don reach!",
    doneStats: "9 km · 25 min · Morning fast · NGN 50 change",
    doneNote: SEYI_LINES.pcm.speedInsight,
    sameRoad: "Same 9 km road",
    compareTimes: "Check which bus fast below",
    toOjuelegba: "Go Ojuelegba: 10 min",
    trafficDelay: "Hold-up: 15 min",
    paid: "You pay: NGN",
    fare: "TP: NGN",
  },
};

const MAPPED_STAGES: readonly LessonStage<StageId>[] = MOTOR_PARK_STAGES.map((s) => ({
  ...s,
  hostPoseRight: s.seyiPoseRight,
}));

function renderMotorParkAid(stage: LessonStage<StageId>, lang: Language) {
  const ui = MOTOR_PARK_COPY[lang];
  if (stage.id === "distance") {
    return (
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 w-full">
        <span>Yaba</span>
        <strong className="bg-danfo px-1 border border-ink">3 km</strong>
        <span>Ojuelegba</span>
        <strong className="bg-danfo px-1 border border-ink">4 km</strong>
        <span>Mushin</span>
        <strong className="bg-danfo px-1 border border-ink">2 km</strong>
        <span>Oshodi</span>
      </div>
    );
  }
  if (stage.id === "time") {
    return (
      <div className="flex items-center gap-2 w-full">
        <div className="bg-danfo text-ink border border-ink px-2 py-0.5 font-bold">
          {ui.toOjuelegba}
        </div>
        <span>+</span>
        <div className="bg-laterite text-chalk border border-ink px-2 py-0.5 font-bold">
          {ui.trafficDelay}
        </div>
      </div>
    );
  }
  if (stage.id === "speed") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 w-full font-bold">
        <span>{ui.sameRoad}</span>
        <span className="text-adire">{ui.compareTimes}</span>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 w-full">
      <span className="bg-leaf text-chalk border border-ink px-2 py-0.5 font-bold">
        {ui.paid} {MOTOR_PARK_TRIP.paidNoteNaira}
      </span>
      <span>-</span>
      <span className="bg-danfo text-ink border border-ink px-2 py-0.5 font-bold">
        {ui.fare} {MOTOR_PARK_TRIP.fareNaira}
      </span>
    </div>
  );
}

export function MotorParkScene({ isDev = false }: { isDev?: boolean }) {
  return (
    <StopLessonScene
      hostWho="conductor-seyi"
      stages={MAPPED_STAGES}
      voice={SEYI_LINES}
      copy={MOTOR_PARK_COPY}
      renderAid={renderMotorParkAid}
      isDev={isDev}
      headerClassName="bg-danfo text-ink"
      stripeAccentClassName="bg-danfo"
      stageBarClassName="bg-adire text-chalk"
      hostBadgeClassName="bg-danfo text-ink"
      castTestId="motor-park-cast"
      speechTestId="seyi-speech"
      stripTestId="corridor-strip"
    />
  );
}
