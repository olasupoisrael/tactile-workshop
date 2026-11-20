// src/components/diagnostic/PlacementDiagnostic.tsx
// 3-minute adaptive 6-question placement diagnostic: adjusts difficulty across
// P1-3 -> SSS, identifies strengths & gaps, and sets the learner's real starting level.
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { MathText } from "@/components/math/MathText";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { trackLearningEvent } from "@/lib/analytics";
import { WORLD_META_MAP, checkProblemAnswer, type GeneratedProblem } from "@/lib/curriculum";
import { useLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  DIAGNOSTIC_QUESTION_COUNT,
  computePlacementRecommendation,
  generateDiagnosticQuestion,
  stepDiagnosticBand,
  type DiagnosticRecord,
} from "@/lib/placement-diagnostic";
import {
  CLASS_BAND_META,
  recordAttemptOutcome,
  switchSchoolPortal,
  type ClassBand,
} from "@/lib/progress-storage";
import { adaptProblemToRegion, useRegionPack } from "@/lib/region-packs";

type Stage = "intro" | "active" | "done";

export function PlacementDiagnostic() {
  const router = useRouter();
  const lang = useLanguage();
  const region = useRegionPack();
  const motionEnabled = useMotionEnabled();
  const still = !motionEnabled;

  const [stage, setStage] = useState<Stage>("intro");
  const [stepIdx, setStepIdx] = useState(0);
  const [currentBand, setCurrentBand] = useState<ClassBand>("p4_6");
  const [activeProblem, setActiveProblem] = useState<GeneratedProblem | null>(null);
  const [records, setRecords] = useState<DiagnosticRecord[]>([]);
  const [seedBase, setSeedBase] = useState(7307);

  function startDiagnostic(startBand: ClassBand) {
    const nextSeed = seedBase + 137;
    setSeedBase(nextSeed);
    setCurrentBand(startBand);
    setStepIdx(0);
    setRecords([]);
    setActiveProblem(
      adaptProblemToRegion(generateDiagnosticQuestion(0, startBand, nextSeed), region.id),
    );
    setStage("active");
  }

  function handleAnswer(submission: string | number | null) {
    if (!activeProblem) return;
    const correct = submission !== null && checkProblemAnswer(activeProblem, submission);
    const nextRecord: DiagnosticRecord = {
      problem: activeProblem,
      band: currentBand,
      worldId: activeProblem.worldId as DiagnosticRecord["worldId"],
      correct,
    };
    const nextRecords = [...records, nextRecord];
    setRecords(nextRecords);

    if (nextRecords.length >= DIAGNOSTIC_QUESTION_COUNT) {
      setStage("done");
      setActiveProblem(null);
      return;
    }

    const nextBand = stepDiagnosticBand(currentBand, correct);
    const nextIdx = stepIdx + 1;
    setCurrentBand(nextBand);
    setStepIdx(nextIdx);
    setActiveProblem(
      adaptProblemToRegion(generateDiagnosticQuestion(nextIdx, nextBand, seedBase), region.id),
    );
  }

  const recommendation = stage === "done" ? computePlacementRecommendation(records) : null;

  function applyPlacement() {
    if (!recommendation) return;
    trackLearningEvent("diagnostic_completed", {
      recommended_band: recommendation.recommendedBand,
      portal: recommendation.recommendedPortal,
    });
    switchSchoolPortal(recommendation.recommendedPortal, recommendation.recommendedBand);
    for (const missed of recommendation.missedTopics) {
      recordAttemptOutcome({
        worldId: missed.worldId,
        band: missed.band,
        topicId: missed.topicId,
        solvedFirstTry: false,
        solvedEventually: false,
      });
    }
    router.push("/");
  }

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-chalk text-ink flex flex-col">
      <header className="border-b-4 border-ink bg-danfo text-ink">
        <div className="mx-auto max-w-4xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-ink hover:text-danfo"
          >
            <span aria-hidden="true">&larr;</span> Map
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size={26} variant="dark" className="shrink-0" />
            <h1 className="font-display text-base sm:text-xl tracking-tight truncate">
              3-Min Level Check
            </h1>
          </div>
          <SettingsMenu tone="light" />
        </div>
      </header>

      <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-6 flex flex-col gap-5">
        {stage === "intro" && (
          <section
            data-testid="diagnostic-intro"
            className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-5 sm:p-7 flex flex-col gap-5"
          >
            <div className="flex items-center gap-4">
              <AvatarBadge who="mr-bello" size={64} ring="ink" bg="danfo" mood="happy" still={still} />
              <div>
                <span className="inline-block rounded-full border-2 border-ink bg-adire text-chalk px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase">
                  Adaptive Placement · 6 Questions
                </span>
                <h2 className="font-display text-2xl sm:text-3xl mt-1">
                  Find Your True Maths Level
                </h2>
              </div>
            </div>

            <p className="text-sm sm:text-base leading-relaxed">
              Answer 6 quick questions spanning Money, Distance, Algebra, Geometry, and Logic.
              Questions automatically step up or down to place you at the right track — and you
              can tap <strong>Not Sure Yet</strong> anytime without guessing.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                data-testid="diagnostic-start-primary"
                onClick={() => startDiagnostic("p4_6")}
                className="min-h-[56px] rounded-2xl border-2 border-ink border-b-4 bg-danfo text-ink p-4 text-left flex flex-col gap-1 cursor-pointer hover:bg-ankara"
              >
                <span className="font-display text-lg">Start Primary Check</span>
                <span className="font-mono text-xs font-bold">
                  {region.bandTrackLabel.p1_3} &amp; {region.bandTrackLabel.p4_6}
                </span>
              </button>

              <button
                type="button"
                data-testid="diagnostic-start-secondary"
                onClick={() => startDiagnostic("jss")}
                className="min-h-[56px] rounded-2xl border-2 border-ink border-b-4 bg-adire text-chalk p-4 text-left flex flex-col gap-1 cursor-pointer hover:bg-ink hover:text-danfo"
              >
                <span className="font-display text-lg">Start Secondary Check</span>
                <span className="font-mono text-xs font-bold text-danfo">
                  {region.bandTrackLabel.jss} &amp; {region.bandTrackLabel.sss}
                </span>
              </button>
            </div>
          </section>
        )}

        {stage === "active" && activeProblem && (
          <section
            data-testid="diagnostic-question-card"
            className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-6 flex flex-col gap-4"
          >
            {/* Progress Dots */}
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs font-bold uppercase">
                Check {stepIdx + 1} of {DIAGNOSTIC_QUESTION_COUNT} ·{" "}
                {CLASS_BAND_META[currentBand].short}
              </span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: DIAGNOSTIC_QUESTION_COUNT }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-6 h-2.5 rounded-full border-2 border-ink ${
                      i < stepIdx
                        ? "bg-leaf"
                        : i === stepIdx
                          ? "bg-danfo"
                          : "bg-chalk"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-lg bg-ink text-danfo px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase">
                {activeProblem.topicLabel[lang]}
              </span>
              <span className="font-mono text-[11px] font-bold text-ink/75">
                {activeProblem.nerdcTag}
              </span>
            </div>

            <h2 className="font-display text-lg sm:text-2xl leading-snug">
              <MathText text={activeProblem.prompt[lang]} />
            </h2>

            {activeProblem.diagram && <VisualDiagram diagram={activeProblem.diagram} lang={lang} />}

            <div>
              {activeProblem.interaction.kind === "choice" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeProblem.interaction.options.map((opt, oIdx) => (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`diagnostic-choice-${oIdx}`}
                      onClick={() => handleAnswer(opt.id)}
                      className="min-h-[54px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-3 text-left font-bold text-base flex items-center gap-3 cursor-pointer hover:bg-danfo"
                    >
                      <span className="w-8 h-8 rounded-lg border-2 border-ink bg-danfo text-ink font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span className="min-w-0 break-words">
                        <MathText text={opt.text[lang]} />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeProblem.interaction.kind === "keypad" && (
                <KeypadInput
                  key={activeProblem.instanceId}
                  unit={activeProblem.interaction.unit}
                  allowNegative={activeProblem.interaction.allowNegative}
                  allowDecimal={activeProblem.interaction.allowDecimal}
                  allowFraction={activeProblem.interaction.allowFraction}
                  lang={lang}
                  still={still}
                  onSubmit={(val) => handleAnswer(val)}
                />
              )}

              {activeProblem.interaction.kind === "naira-tray" && (
                <NairaTrayInput
                  key={activeProblem.instanceId}
                  denominations={activeProblem.interaction.denominations}
                  lang={lang}
                  still={still}
                  onSubmit={(val) => handleAnswer(val)}
                />
              )}

              {activeProblem.interaction.kind === "fraction-tray" && (
                <FractionTrayInput
                  key={activeProblem.instanceId}
                  totalCells={activeProblem.interaction.totalCells}
                  columns={activeProblem.interaction.columns}
                  itemLabel={activeProblem.interaction.itemLabel}
                  lang={lang}
                  still={still}
                  onSubmit={(val) => handleAnswer(val)}
                />
              )}

              {activeProblem.interaction.kind === "balance-scale" && (
                <BalanceScaleInput
                  key={activeProblem.instanceId}
                  coeffLeft={activeProblem.interaction.coeffLeft}
                  fixedLeft={activeProblem.interaction.fixedLeft}
                  variableLabel={activeProblem.interaction.variableLabel}
                  fixedRight={activeProblem.interaction.fixedRight}
                  startGuess={activeProblem.interaction.startGuess}
                  minGuess={activeProblem.interaction.minGuess}
                  maxGuess={activeProblem.interaction.maxGuess}
                  step={activeProblem.interaction.step}
                  unit={activeProblem.interaction.unit}
                  lang={lang}
                  still={still}
                  onSubmit={(val) => handleAnswer(val)}
                />
              )}

              {activeProblem.interaction.kind === "binary-switches" && (
                <BinarySwitchInput
                  key={activeProblem.instanceId}
                  bits={activeProblem.interaction.bits}
                  lang={lang}
                  still={still}
                  onSubmit={(val) => handleAnswer(val)}
                />
              )}
            </div>

            <div className="flex justify-end border-t-2 border-ink/15 pt-3">
              <button
                type="button"
                data-testid="diagnostic-skip-btn"
                onClick={() => handleAnswer(null)}
                className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk text-ink px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                Not Sure Yet (Skip)
              </button>
            </div>
          </section>
        )}

        {stage === "done" && recommendation && (
          <section
            data-testid="diagnostic-result-card"
            className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-5 sm:p-7 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/15 pb-4">
              <div>
                <span className="inline-block rounded-full border-2 border-ink bg-leaf text-chalk px-3 py-0.5 font-mono text-xs font-bold uppercase">
                  Placement Ready
                </span>
                <h2 className="font-display text-2xl sm:text-3xl mt-1">
                  Recommended: {region.bandTrackLabel[recommendation.recommendedBand]}
                </h2>
                <p className="text-sm font-bold text-ink/80 mt-1">
                  {recommendation.summaryLine}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-ink border-b-4 bg-danfo text-ink px-5 py-3 text-center">
                <div className="font-mono text-[11px] font-bold uppercase">Diagnostic Score</div>
                <div className="font-display text-3xl">
                  {recommendation.correctCount}/{recommendation.totalCount}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border-2 border-ink bg-leaf/15 p-3.5">
                <div className="font-mono text-xs font-bold uppercase text-leaf mb-1">
                  Strengths Spotted
                </div>
                <p className="text-sm font-bold">
                  {recommendation.strengths.length > 0
                    ? recommendation.strengths.map((w) => WORLD_META_MAP[w].title.en).join(", ")
                    : "Ready to build from the fundamentals"}
                </p>
              </div>
              <div className="rounded-xl border-2 border-ink bg-danfo/25 p-3.5">
                <div className="font-mono text-xs font-bold uppercase text-ink mb-1">
                  Best Stops to Start
                </div>
                <p className="text-sm font-bold">
                  {recommendation.focusWorlds.length > 0
                    ? recommendation.focusWorlds.map((w) => WORLD_META_MAP[w].title.en).join(", ")
                    : "Exam Hall Timed CBT"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="diagnostic-apply-btn"
                onClick={applyPlacement}
                className="min-h-[48px] flex-1 sm:flex-none rounded-xl border-2 border-ink border-b-4 bg-adire text-chalk px-6 py-2.5 font-display text-base uppercase cursor-pointer hover:bg-ink hover:text-danfo"
              >
                Set My Level &amp; Start
              </button>
              <button
                type="button"
                onClick={() => setStage("intro")}
                className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                Retake Check
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
