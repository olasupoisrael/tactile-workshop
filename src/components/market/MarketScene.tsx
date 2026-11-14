// src/components/market/MarketScene.tsx
// Interactive Primary 1-3 Market & Kitchen lesson hosted by Mama Ngozi
// (adding prices, half of a bun tray, scaling 2 bags of oranges, and change).
"use client";

import {
  MARKET_STAGE_COPY,
  MARKET_STAGES,
  MARKET_STALL,
  MARKET_UI_LABELS,
  NGOZI_LINES,
  type MarketStageId,
} from "@/app/market/market.data";
import {
  StopLessonScene,
  type StopSceneCopy,
} from "@/components/stops/StopLessonScene";
import type { Language } from "@/lib/language-prefs";
import type { LessonStage } from "@/lib/stop-lesson";

const SCENE_COPY: Record<Language, StopSceneCopy> = {
  en: {
    eyebrow: MARKET_UI_LABELS.en.eyebrow,
    title: MARKET_UI_LABELS.en.title,
    hostLabel: MARKET_UI_LABELS.en.host,
    hostTag: "Ngozi",
    stageTitle: MARKET_UI_LABELS.en.stallName,
    stageMeta: MARKET_UI_LABELS.en.priceLabel,
    doneTitle: MARKET_UI_LABELS.en.doneTitle,
    doneStats: MARKET_UI_LABELS.en.doneStats,
    doneNote: NGOZI_LINES.en.signature,
  },
  pcm: {
    eyebrow: MARKET_UI_LABELS.pcm.eyebrow,
    title: MARKET_UI_LABELS.pcm.title,
    hostLabel: MARKET_UI_LABELS.pcm.host,
    hostTag: "Ngozi",
    stageTitle: MARKET_UI_LABELS.pcm.stallName,
    stageMeta: MARKET_UI_LABELS.pcm.priceLabel,
    doneTitle: MARKET_UI_LABELS.pcm.doneTitle,
    doneStats: MARKET_UI_LABELS.pcm.doneStats,
    doneNote: NGOZI_LINES.pcm.signature,
  },
};

function renderMarketAid(stage: LessonStage<MarketStageId>, lang: Language) {
  const aid = MARKET_STAGE_COPY[lang];
  if (stage.id === "money") {
    return (
      <div className="flex flex-wrap items-center gap-2 w-full">
        <span className="bg-danfo text-ink border border-ink px-2 py-0.5 font-bold">
          {aid.riceTag}
        </span>
        <span>+</span>
        <span className="bg-danfo text-ink border border-ink px-2 py-0.5 font-bold">
          {aid.stewTag}
        </span>
      </div>
    );
  }
  if (stage.id === "fraction") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 w-full">
        <div className="flex items-center gap-2">
          <span className="font-bold">{aid.trayWhole}</span>
          <div className="flex items-center gap-0.5" aria-hidden="true">
            {Array.from({ length: MARKET_STALL.trayWholeBuns }).map((_, idx) => (
              <span
                key={idx}
                className={`h-3 w-3 border border-ink ${
                  idx < MARKET_STALL.trayHalfBuns ? "bg-danfo" : "bg-chalk"
                }`}
              />
            ))}
          </div>
        </div>
        <span className="text-laterite font-bold">{aid.trayHalfPrompt}</span>
      </div>
    );
  }
  if (stage.id === "ratio") {
    return (
      <div className="flex flex-wrap items-center gap-2 w-full">
        <span className="bg-danfo text-ink border border-ink px-2 py-0.5 font-bold">
          {aid.bagOne}
        </span>
        <span>+</span>
        <span className="bg-danfo text-ink border border-ink px-2 py-0.5 font-bold">
          {aid.bagTwo}
        </span>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 w-full">
      <span className="bg-leaf text-chalk border border-ink px-2 py-0.5 font-bold">
        {aid.paidLabel}
      </span>
      <span>-</span>
      <span className="bg-laterite text-chalk border border-ink px-2 py-0.5 font-bold">
        {aid.billLabel}
      </span>
    </div>
  );
}

export function MarketScene({ isDev = false }: { isDev?: boolean }) {
  return (
    <StopLessonScene
      hostWho="mama-ngozi"
      stages={MARKET_STAGES}
      voice={NGOZI_LINES}
      copy={SCENE_COPY}
      renderAid={renderMarketAid}
      isDev={isDev}
      headerClassName="bg-danfo text-ink"
      stripeAccentClassName="bg-laterite"
      stageBarClassName="bg-laterite text-chalk"
      hostBadgeClassName="bg-laterite text-chalk"
      castTestId="market-cast"
      speechTestId="ngozi-speech"
      stripTestId="market-aid-strip"
    />
  );
}
