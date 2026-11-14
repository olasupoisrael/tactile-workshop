// src/components/session/AdaptiveWorldSession.tsx
// Single-focus adaptive learning session for all 6 worlds & 4 NERDC class bands:
// procedural problems, interactive manipulatives, mistake recycling, and worked proofs.
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import { PEOPLE } from "@/components/avatar/people";
import type { Mood, Pose } from "@/components/avatar/pivots";
import { LanguageToggle } from "@/components/language/LanguageToggle";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { MotionToggle } from "@/components/motion/MotionControls";
import { SPRINGS } from "@/config/motion";
import {
  WORLD_META_MAP,
  checkProblemAnswer,
  generateVariantForProblem,
  generateWorldSession,
  type GeneratedProblem,
} from "@/lib/curriculum";
import { useLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  completeSession,
  getRecommendedNextWorld,
  getWeakTopicsForBand,
  getWorldMasteryPct,
  masteryKey,
  recordAttemptOutcome,
  setClassBand,
  useProgress,
  type ClassBand,
  type ProgressState,
  type WorldId,
} from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";

const WORLD_BASE_SEED: Record<WorldId, number> = {
  "motor-park": 1103,
  market: 2207,
  football: 3313,
  workshop: 4421,
  "solar-lab": 5527,
  "exam-hall": 6637,
};

const STAGE_BG: Record<WorldId, string> = {
  "motor-park": "bg-danfo text-ink",
  market: "bg-laterite text-chalk",
  football: "bg-leaf text-chalk",
  workshop: "bg-ankara text-chalk",
  "solar-lab": "bg-adire text-chalk",
  "exam-hall": "bg-ink text-chalk",
};

type QueueItem = {
  problem: GeneratedProblem;
  isReview: boolean;
};

type QuestionState = "idle" | "missed-once" | "showing-working" | "solved";

export function AdaptiveWorldSession({ worldId }: { worldId: WorldId }) {
  const progress = useProgress();
  return (
    <WorldSessionRunner
      key={`${worldId}:${progress.classBand}`}
      worldId={worldId}
      band={progress.classBand}
      progress={progress}
    />
  );
}

function WorldSessionRunner({
  worldId,
  band,
  progress,
}: {
  worldId: WorldId;
  band: ClassBand;
  progress: ProgressState;
}) {
  const lang = useLanguage();
  const motionEnabled = useMotionEnabled();
  const pupilPerson = usePupilPerson();

  const meta = WORLD_META_MAP[worldId];
  const hostPerson = PEOPLE[meta.hostId];
  const bandMeta = CLASS_BAND_META[band];

  const [roundNumber, setRoundNumber] = useState(0);
  const [queue, setQueue] = useState<QueueItem[]>(() => {
    const initial = generateWorldSession(worldId, band, {
      seed: WORLD_BASE_SEED[worldId] + band.length * 97,
      weakTopics: getWeakTopicsForBand(progress, band),
    });
    return initial.map((problem) => ({ problem, isReview: false }));
  });

  const [stepIdx, setStepIdx] = useState(0);
  const [qState, setQState] = useState<QuestionState>("idle");
  const [missCountOnCurrent, setMissCountOnCurrent] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [firstTryWins, setFirstTryWins] = useState(0);
  const [recycledCount, setRecycledCount] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const completedSessionRef = useRef<number>(-1);

  const currentItem = queue[stepIdx];
  const currentProblem = currentItem?.problem;

  const worldTopicIds = useMemo(
    () => meta.bandTopics[band].map((t) => t.id),
    [meta, band],
  );
  const worldMastery = getWorldMasteryPct(progress, worldId, band, worldTopicIds);
  const currentTopicMastery = currentProblem
    ? progress.topicMastery[masteryKey(band, currentProblem.topicId)]?.masteryPct ?? 0
    : 0;

  function finishRound() {
    setSessionDone(true);
    if (completedSessionRef.current !== roundNumber) {
      completedSessionRef.current = roundNumber;
      completeSession({
        worldId,
        band,
        firstTryCount: firstTryWins,
        totalQuestions: 5,
      });
    }
  }

  function advanceToNextStep() {
    const next = stepIdx + 1;
    if (next >= queue.length) {
      finishRound();
      return;
    }
    setStepIdx(next);
    setQState("idle");
    setMissCountOnCurrent(0);
    setShowHint(false);
  }

  function handleAnswerSubmission(submission: string | number) {
    if (!currentProblem || qState === "solved" || qState === "showing-working") return;

    const correct = checkProblemAnswer(currentProblem, submission);
    if (correct) {
      const solvedFirstTry = missCountOnCurrent === 0;
      if (solvedFirstTry && !currentItem.isReview) {
        setFirstTryWins((prev) => prev + 1);
      }
      recordAttemptOutcome({
        worldId,
        band,
        topicId: currentProblem.topicId,
        solvedFirstTry,
        solvedEventually: true,
      });
      setQState("solved");
      return;
    }

    const nextMisses = missCountOnCurrent + 1;
    setMissCountOnCurrent(nextMisses);

    if (nextMisses === 1) {
      setQState("missed-once");
      setShowHint(true);
      return;
    }

    recordAttemptOutcome({
      worldId,
      band,
      topicId: currentProblem.topicId,
      solvedFirstTry: false,
      solvedEventually: false,
    });
    setQState("showing-working");
    if (recycledCount < 2) {
      const freshVariant = generateVariantForProblem(
        worldId,
        band,
        currentProblem.topicId,
        WORLD_BASE_SEED[worldId] + roundNumber * 997 + stepIdx * 131 + nextMisses * 17,
      );
      setQueue((prev) => [...prev, { problem: freshVariant, isReview: true }]);
      setRecycledCount((prev) => prev + 1);
    }
  }

  function triggerNewRound() {
    const nextRound = roundNumber + 1;
    const seed = WORLD_BASE_SEED[worldId] + nextRound * 7919 + band.length * 97;
    const problems = generateWorldSession(worldId, band, {
      seed,
      weakTopics: getWeakTopicsForBand(progress, band),
    });
    setRoundNumber(nextRound);
    setQueue(problems.map((problem) => ({ problem, isReview: false })));
    setStepIdx(0);
    setQState("idle");
    setMissCountOnCurrent(0);
    setShowHint(false);
    setFirstTryWins(0);
    setRecycledCount(0);
    setSessionDone(false);
    completedSessionRef.current = -1;
  }

  let hostPose: Pose = "idle";
  let hostMood: Mood = "neutral";
  let pupilPose: Pose = "idle";
  let pupilMood: Mood = "neutral";

  if (sessionDone || qState === "solved") {
    hostPose = "cheer";
    hostMood = "happy";
    pupilPose = "jump";
    pupilMood = "happy";
  } else if (qState === "missed-once" || qState === "showing-working") {
    hostPose = "think";
    hostMood = "determined";
    pupilPose = "oops";
    pupilMood = "worried";
  }

  const nextRec = getRecommendedNextWorld(progress);
  const nextWorldMeta = WORLD_META_MAP[nextRec.worldId];
  const still = !motionEnabled;

  return (
    <main className="min-h-screen bg-chalk text-ink flex flex-col">
      {/* Compact Header Strip */}
      <header className="border-b-2 border-ink bg-ink text-chalk">
        <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="border-2 border-chalk bg-chalk text-ink px-2.5 py-1 font-mono text-xs font-bold uppercase hover:bg-danfo"
            >
              {lang === "pcm" ? "← Home" : "← Passport"}
            </Link>
            <div className="flex items-baseline gap-2">
              <h1 className="font-display text-lg sm:text-xl text-danfo">
                {meta.title[lang]}
              </h1>
              <span className="font-mono text-xs text-chalk hidden sm:inline">
                · {hostPerson.name}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Inline Class Track Switcher */}
            <div role="group" aria-label="Class track" className="flex border border-chalk">
              {CLASS_BANDS.map((b) => {
                const active = b === band;
                return (
                  <button
                    key={b}
                    type="button"
                    data-testid={`session-band-${b}`}
                    onClick={() => {
                      if (b !== band) {
                        setClassBand(b);
                      }
                    }}
                    className={`px-2 py-1 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                      active ? "bg-danfo text-ink" : "bg-ink text-chalk hover:bg-adire"
                    }`}
                  >
                    {CLASS_BAND_META[b].short}
                  </button>
                );
              })}
            </div>

            <LanguageToggle compact />
            <MotionToggle compact />
            <Link
              href="/pupil"
              className="border border-chalk bg-ink text-chalk px-2.5 py-1 font-mono text-xs font-bold uppercase hover:bg-danfo hover:text-ink"
            >
              {pupilPerson.name}
            </Link>
          </div>
        </div>
        <div className="h-1.5 bg-danfo" />
      </header>

      {/* Main Session Body */}
      <div className="mx-auto max-w-6xl w-full flex-1 p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-5 items-start">
        <section className="flex flex-col gap-4">
          <div className="border-2 border-ink bg-chalk p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold uppercase">
              <span>
                {bandMeta.label[lang]} · {bandMeta.track[lang]}
              </span>
              <span data-testid="session-progress-label">
                {sessionDone ? "ROUND COMPLETE" : `${stepIdx + 1} / ${queue.length}`}
              </span>
            </div>
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${queue.length}, minmax(0, 1fr))` }}
            >
              {queue.map((item, idx) => {
                const done =
                  sessionDone || idx < stepIdx || (idx === stepIdx && qState === "solved");
                const current = !sessionDone && idx === stepIdx && qState !== "solved";
                return (
                  <div
                    key={`${item.problem.instanceId}-${idx}`}
                    className={`h-3 border-2 border-ink ${
                      done ? "bg-leaf" : current ? "bg-danfo" : "bg-chalk"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {sessionDone ? (
            <motion.div
              initial={still ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRINGS.panel}
              data-testid="session-complete-card"
              className="border-2 border-ink bg-chalk p-5 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
                <div>
                  <span className="bg-leaf text-chalk px-2 py-0.5 font-mono text-xs font-bold uppercase">
                    {lang === "pcm" ? "ROUND DON COMPLETE" : "SESSION COMPLETE"}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl mt-1">
                    {meta.title[lang]} — {bandMeta.short}
                  </h2>
                </div>
                <div className="border-2 border-ink bg-danfo text-ink px-4 py-2 text-center font-mono">
                  <div className="text-2xl font-bold">{firstTryWins}/5</div>
                  <div className="text-[11px] font-bold uppercase">First Try</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
                <div className="border-2 border-ink bg-chalk p-2.5">
                  <div className="uppercase opacity-70">Daily Streak</div>
                  <div className="text-lg font-bold">{progress.streakDays}d</div>
                </div>
                <div className="border-2 border-ink bg-chalk p-2.5">
                  <div className="uppercase opacity-70">World Mastery</div>
                  <div className="text-lg font-bold">{worldMastery}%</div>
                </div>
                <div className="border-2 border-ink bg-chalk p-2.5 col-span-2 sm:col-span-1">
                  <div className="uppercase opacity-70">Total Solved</div>
                  <div className="text-lg font-bold">{progress.totalSolved}</div>
                </div>
              </div>

              {worldId === "workshop" && (
                <div className="border-2 border-ink bg-danfo text-ink p-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">
                    {lang === "pcm"
                      ? "UNLOCKED: Engineer Hard Hat for your character!"
                      : "GEAR UNLOCKED: Engineer Hard Hat ready in /pupil"}
                  </span>
                  <Link
                    href="/pupil"
                    className="border-2 border-ink bg-ink text-danfo px-3 py-1 font-mono text-xs font-bold uppercase"
                  >
                    {lang === "pcm" ? "Wear am →" : "Equip →"}
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={triggerNewRound}
                  data-testid="new-round-btn"
                  className="border-2 border-ink bg-danfo text-ink px-5 py-2.5 font-display text-base cursor-pointer hover:bg-ankara hover:text-chalk"
                >
                  New Round (Fresh Numbers)
                </button>
                <Link
                  href={nextWorldMeta.route}
                  className="border-2 border-ink bg-ink text-danfo px-4 py-2.5 font-mono text-xs font-bold uppercase hover:bg-adire hover:text-chalk"
                >
                  {lang === "pcm"
                    ? `Go ${nextWorldMeta.title.pcm} →`
                    : `Next: ${nextWorldMeta.title.en} →`}
                </Link>
                <Link
                  href="/"
                  className="border-2 border-ink bg-chalk text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-chalk"
                >
                  Passport
                </Link>
              </div>
            </motion.div>
          ) : (
            currentProblem && (
              <motion.div
                key={currentProblem.instanceId}
                initial={still ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRINGS.panel}
                data-testid="active-problem-card"
                data-topic-id={currentProblem.topicId}
                className="border-2 border-ink bg-chalk p-4 sm:p-5 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="bg-ink text-danfo px-2 py-0.5 font-mono text-[11px] font-bold uppercase">
                      {currentProblem.topicLabel[lang]}
                    </span>
                    {currentItem.isReview && (
                      <span className="bg-ankara text-chalk px-2 py-0.5 font-mono text-[11px] font-bold uppercase">
                        {lang === "pcm" ? "Try Fresh One" : "Retry Variant"}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] font-bold text-ink opacity-80">
                    {currentProblem.nerdcTag}
                  </span>
                </div>

                <h2
                  className="font-display text-xl sm:text-2xl leading-snug text-ink"
                  data-testid="problem-prompt"
                >
                  {currentProblem.prompt[lang]}
                </h2>

                {currentProblem.diagram && (
                  <VisualDiagram diagram={currentProblem.diagram} lang={lang} />
                )}

                <div className="pt-1">
                  {currentProblem.interaction.kind === "naira-tray" && (
                    <NairaTrayInput
                      key={currentProblem.instanceId}
                      denominations={currentProblem.interaction.denominations}
                      lang={lang}
                      disabled={qState === "solved" || qState === "showing-working"}
                      still={still}
                      onSubmit={handleAnswerSubmission}
                    />
                  )}

                  {currentProblem.interaction.kind === "fraction-tray" && (
                    <FractionTrayInput
                      key={currentProblem.instanceId}
                      totalCells={currentProblem.interaction.totalCells}
                      columns={currentProblem.interaction.columns}
                      itemLabel={currentProblem.interaction.itemLabel}
                      lang={lang}
                      disabled={qState === "solved" || qState === "showing-working"}
                      still={still}
                      onSubmit={handleAnswerSubmission}
                    />
                  )}

                  {currentProblem.interaction.kind === "balance-scale" && (
                    <BalanceScaleInput
                      key={currentProblem.instanceId}
                      coeffLeft={currentProblem.interaction.coeffLeft}
                      fixedLeft={currentProblem.interaction.fixedLeft}
                      variableLabel={currentProblem.interaction.variableLabel}
                      fixedRight={currentProblem.interaction.fixedRight}
                      startGuess={currentProblem.interaction.startGuess}
                      minGuess={currentProblem.interaction.minGuess}
                      maxGuess={currentProblem.interaction.maxGuess}
                      step={currentProblem.interaction.step}
                      unit={currentProblem.interaction.unit}
                      lang={lang}
                      disabled={qState === "solved" || qState === "showing-working"}
                      still={still}
                      onSubmit={handleAnswerSubmission}
                    />
                  )}

                  {currentProblem.interaction.kind === "binary-switches" && (
                    <BinarySwitchInput
                      key={currentProblem.instanceId}
                      bits={currentProblem.interaction.bits}
                      lang={lang}
                      disabled={qState === "solved" || qState === "showing-working"}
                      still={still}
                      onSubmit={handleAnswerSubmission}
                    />
                  )}

                  {currentProblem.interaction.kind === "keypad" && (
                    <KeypadInput
                      key={currentProblem.instanceId}
                      unit={currentProblem.interaction.unit}
                      allowNegative={currentProblem.interaction.allowNegative}
                      allowDecimal={currentProblem.interaction.allowDecimal}
                      allowFraction={currentProblem.interaction.allowFraction}
                      lang={lang}
                      disabled={qState === "solved" || qState === "showing-working"}
                      onSubmit={handleAnswerSubmission}
                    />
                  )}

                  {currentProblem.interaction.kind === "choice" && (
                    <div
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                      data-testid="manip-choice"
                    >
                      {currentProblem.interaction.options.map((opt, oIdx) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={qState === "solved" || qState === "showing-working"}
                          onClick={() => handleAnswerSubmission(opt.id)}
                          data-testid={`choice-opt-${oIdx}`}
                          className="border-2 border-ink bg-chalk text-ink px-4 py-3 text-left font-bold text-base flex items-center gap-3 cursor-pointer hover:bg-danfo disabled:opacity-50"
                        >
                          <span className="border-2 border-ink bg-ink text-danfo px-2 py-0.5 font-mono text-xs font-bold">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{opt.text[lang]}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {qState !== "solved" && qState !== "showing-working" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-ink">
                    <button
                      type="button"
                      onClick={() => setShowHint((prev) => !prev)}
                      className="font-mono text-xs font-bold underline cursor-pointer text-ink"
                    >
                      {showHint
                        ? "Hide hint"
                        : lang === "pcm"
                          ? "Need small hint?"
                          : "Show hint"}
                    </button>
                    {qState === "missed-once" && (
                      <button
                        type="button"
                        onClick={() => {
                          recordAttemptOutcome({
                            worldId,
                            band,
                            topicId: currentProblem.topicId,
                            solvedFirstTry: false,
                            solvedEventually: false,
                          });
                          setQState("showing-working");
                        }}
                        data-testid="show-working-btn"
                        className="border border-ink bg-danfo text-ink px-2.5 py-1 font-mono text-xs font-bold uppercase cursor-pointer"
                      >
                        Show Working
                      </button>
                    )}
                  </div>
                )}

                {showHint && qState !== "showing-working" && qState !== "solved" && (
                  <div className="border-2 border-ink bg-danfo text-ink p-3 text-sm font-bold">
                    {currentProblem.hint[lang]}
                  </div>
                )}

                {qState === "showing-working" && (
                  <motion.div
                    initial={still ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={SPRINGS.panel}
                    data-testid="worked-solution-box"
                    className="border-2 border-ink bg-chalk p-4 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 border-b-2 border-ink pb-1.5">
                      <span className="bg-ankara text-chalk px-2 py-0.5 font-mono text-xs font-bold uppercase">
                        STEP-BY-STEP WORKING
                      </span>
                      <span className="font-mono text-sm font-bold">
                        Answer: {currentProblem.displayAnswer}
                      </span>
                    </div>
                    <ol className="flex flex-col gap-1.5 text-sm font-bold list-decimal pl-5">
                      {currentProblem.workingSteps[lang].map((line, lIdx) => (
                        <li key={lIdx}>{line}</li>
                      ))}
                    </ol>
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={advanceToNextStep}
                        data-testid="next-step-btn"
                        className="border-2 border-ink bg-ink text-danfo px-4 py-2 font-display text-base cursor-pointer hover:bg-adire hover:text-chalk"
                      >
                        {lang === "pcm" ? "I don understand -> Next" : "Got it -> Next"}
                      </button>
                    </div>
                  </motion.div>
                )}

                {qState === "solved" && (
                  <motion.div
                    initial={still ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={SPRINGS.panel}
                    data-testid="solved-banner"
                    className="border-2 border-ink bg-leaf text-chalk p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-xs font-bold uppercase">
                        {currentProblem.displayAnswer}
                      </span>
                      <span className="font-display text-base">
                        {currentProblem.rightReaction[lang]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={advanceToNextStep}
                      data-testid="next-step-btn"
                      className="border-2 border-ink bg-danfo text-ink px-4 py-2 font-display text-base cursor-pointer hover:bg-chalk"
                    >
                      {stepIdx + 1 >= queue.length ? "Finish Round" : "Next ->"}
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )
          )}
        </section>

        {/* Right/Secondary Stage Column */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <div className="border-2 border-ink bg-chalk flex flex-col">
            <div className="border-b-2 border-ink px-3 py-2 flex items-center justify-between gap-2 bg-chalk">
              <span className="font-display text-base">{hostPerson.name}</span>
              <span className="font-mono text-xs font-bold uppercase">
                {pupilPerson.name} ({bandMeta.short})
              </span>
            </div>

            <div
              className={`p-4 min-h-[250px] flex items-end justify-center gap-3 ${STAGE_BG[worldId]}`}
              data-testid="session-cast-stage"
            >
              <Avatar
                who={meta.hostId}
                pose={hostPose}
                mood={hostMood}
                height={200}
                still={still}
              />
              <Avatar
                person={pupilPerson}
                pose={pupilPose}
                mood={pupilMood}
                height={bandMeta.avatarSize === "adult" ? 196 : 168}
                still={still}
              />
            </div>

            <div className="border-t-2 border-ink p-3.5 bg-chalk text-sm font-bold min-h-[72px] flex items-center">
              {sessionDone ? (
                <span>
                  {lang === "pcm"
                    ? `${hostPerson.name}: Round clean! Tap New Round for fresh numbers.`
                    : `${hostPerson.name}: Round complete. Tap New Round for fresh numbers.`}
                </span>
              ) : qState === "solved" && currentProblem ? (
                <span>{currentProblem.rightReaction[lang]}</span>
              ) : qState === "missed-once" && currentProblem ? (
                <span>{currentProblem.wrongReaction[lang]}</span>
              ) : qState === "showing-working" && currentProblem ? (
                <span>
                  {lang === "pcm"
                    ? `${hostPerson.name}: Follow the working above; fresh one dey wait.`
                    : `${hostPerson.name}: Follow the working above; a fresh variant awaits.`}
                </span>
              ) : (
                <span>{meta.tagline[lang]}</span>
              )}
            </div>
          </div>

          <div className="border-2 border-ink bg-chalk p-3 grid grid-cols-3 gap-2 font-mono text-xs text-center">
            <div className="border border-ink p-2">
              <div className="opacity-70 uppercase">Streak</div>
              <div className="text-base font-bold">{progress.streakDays}d</div>
            </div>
            <div className="border border-ink p-2">
              <div className="opacity-70 uppercase">Topic</div>
              <div className="text-base font-bold">{currentTopicMastery}%</div>
            </div>
            <div className="border border-ink p-2">
              <div className="opacity-70 uppercase">World</div>
              <div className="text-base font-bold">{worldMastery}%</div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
