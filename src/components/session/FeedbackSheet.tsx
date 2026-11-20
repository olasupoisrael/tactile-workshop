// src/components/session/FeedbackSheet.tsx
// Duolingo-style bottom feedback sheet: fixed full-width safe-area sheet on phones,
// docked directly below the active problem card on desktop (lg:).
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import type { NamedPersonId } from "@/components/avatar/people";
import type { PersonSpec } from "@/components/avatar/pivots";
import { MathText } from "@/components/math/MathText";
import { SPRINGS } from "@/config/motion";
import { getCastLine } from "@/lib/cast-voice";
import type { Language, UiLanguage } from "@/lib/language-prefs";
import { speakCastLine, speakText, stopSpeech } from "@/lib/speech-prefs";
import { UI_COPY } from "@/lib/ui-copy";
import { StreakBoltIcon } from "./SessionProgressBar";

export type FeedbackSheetStatus = "correct" | "missed-once" | "showing-working";

function ArrowRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function SpeakerIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

function CheckIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function FeedbackSheet({
  open,
  status,
  feedbackKey,
  hostId,
  hostName,
  pupilPerson,
  uiLang,
  seed,
  comboStreak,
  displayAnswer,
  workingSteps,
  problemHint,
  diagnosis,
  showWorking,
  isLastStep,
  still,
  onToggleWorking,
  onShowWorking,
  onTryAgain,
  onContinue,
}: {
  open: boolean;
  status: FeedbackSheetStatus;
  feedbackKey: string;
  hostId: NamedPersonId;
  hostName: string;
  pupilPerson: PersonSpec;
  uiLang: UiLanguage;
  contentLang: Language;
  seed: number;
  comboStreak: number;
  displayAnswer: string;
  workingSteps: readonly string[];
  problemHint?: string;
  diagnosis?: { label: string; explanation: string; tip: string } | null;
  showWorking: boolean;
  isLastStep: boolean;
  still: boolean;
  onToggleWorking: () => void;
  onShowWorking: () => void;
  onTryAgain: () => void;
  onContinue: () => void;
}) {
  const [spokenKey, setSpokenKey] = useState<string | null>(null);
  const [stepProgressByKey, setStepProgressByKey] = useState<Record<string, number>>({});
  const speakingFeedback = open && spokenKey === feedbackKey;
  const isCorrect = status === "correct";
  const isShowingWorking = status === "showing-working";
  const lineKind = isCorrect
    ? comboStreak >= 3
      ? "streak"
      : "right"
    : "wrong";
  const castLine = getCastLine(hostId, lineKind, uiLang, seed);
  const workingOpen = isShowingWorking || (isCorrect && showWorking);
  const copy = UI_COPY[uiLang];
  const totalSteps = workingSteps.length;
  const visibleStepCount =
    totalSteps <= 1
      ? totalSteps
      : Math.min(totalSteps, stepProgressByKey[feedbackKey] ?? 1);
  const visibleSteps = workingSteps.slice(0, visibleStepCount);
  const hasMoreSteps = visibleStepCount < totalSteps;

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [feedbackKey, open]);

  const continueLabel = isLastStep
    ? copy.finishRound
    : isShowingWorking
      ? copy.understood
      : copy.continueNext;

  function handleSpeakFeedback() {
    if (speakingFeedback) {
      stopSpeech();
      setSpokenKey(null);
      return;
    }
    const extraParts: string[] = [];
    if (status === "missed-once" && diagnosis) {
      extraParts.push(`${diagnosis.label}. ${diagnosis.explanation}`);
    } else if (status === "missed-once" && problemHint) {
      extraParts.push(`${copy.hintPrefix}: ${problemHint}`);
    }
    if (workingOpen && workingSteps.length > 0) {
      extraParts.push(`${copy.answerPrefix}: ${displayAnswer}. ${workingSteps.join(". ")}`);
    }
    setSpokenKey(feedbackKey);
    speakCastLine(hostId, lineKind, uiLang, seed, {
      extraText: extraParts.join(" "),
      onEnd: () => setSpokenKey((cur) => (cur === feedbackKey ? null : cur)),
    });
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          key={feedbackKey}
          role="status"
          aria-live="polite"
          data-testid="feedback-sheet"
          data-status={status}
          initial={still ? false : { opacity: 0, y: 72 }}
          animate={{ opacity: 1, y: 0 }}
          exit={still ? undefined : { opacity: 0, y: 72 }}
          transition={still ? { duration: 0 } : SPRINGS.panel}
          className={`fixed inset-x-0 bottom-0 z-40 w-full rounded-none border-t-4 border-ink px-3.5 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] lg:static lg:z-auto lg:rounded-2xl lg:border-2 lg:border-b-4 lg:p-4 flex flex-col gap-3 ${isCorrect ? "bg-leaf text-chalk border-solid" : "bg-laterite text-chalk border-dashed"
            }`}
        >
          <span className="sr-only">
            {isCorrect
              ? "Correct answer."
              : isShowingWorking
                ? "Worked solution shown below."
                : "Not yet, try again."}
          </span>
          {/* Cast reaction row: animated guide & pupil AvatarBadges + cast line + 3+ combo */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-end shrink-0">
              <motion.div
                key={`guide-${feedbackKey}`}
                initial={still ? false : { scale: 0.72, y: 8 }}
                animate={
                  still
                    ? { scale: 1, y: 0, rotate: 0 }
                    : isCorrect
                      ? {
                        scale: [0.75, 1.18, 0.95, 1],
                        y: [8, -10, 2, 0],
                        rotate: [0, -6, 5, 0],
                      }
                      : {
                        scale: [0.85, 1.08, 0.98, 1],
                        y: [4, -4, 1, 0],
                      }
                }
                transition={
                  still
                    ? { duration: 0 }
                    : { duration: 0.48, ease: "easeOut" }
                }
                data-testid="feedback-guide-avatar"
              >
                <AvatarBadge
                  who={hostId}
                  size={52}
                  ring="ink"
                  bg={isCorrect ? "danfo" : "chalk"}
                  mood={isCorrect ? "happy" : "determined"}
                  pose="idle"
                  still={still}
                />
              </motion.div>

              <motion.div
                key={`pupil-${feedbackKey}`}
                initial={still ? false : { scale: 0.8 }}
                animate={
                  still
                    ? { scale: 1 }
                    : isCorrect
                      ? {
                        y: [6, -8, 0],
                        scale: [0.85, 1.12, 1],
                      }
                      : {
                        x: [0, -5, 5, -3, 3, 0],
                        rotate: [0, -4, 4, -2, 0],
                      }
                }
                transition={
                  still
                    ? { duration: 0 }
                    : { duration: 0.45, ease: "easeOut" }
                }
                className="-ml-3"
                data-testid="feedback-pupil-avatar"
              >
                <AvatarBadge
                  person={pupilPerson}
                  size={40}
                  ring="ink"
                  bg="chalk"
                  mood={isCorrect ? "happy" : "worried"}
                  pose="idle"
                  still={still}
                />
              </motion.div>
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-chalk text-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                  {isCorrect && <CheckIcon className="w-3 h-3 text-leaf" />}
                  <span>{hostName}</span>
                </span>

                {isCorrect && (
                  <span className="rounded-lg border-2 border-ink bg-danfo text-ink px-2 py-0.5 font-mono text-[11px] font-bold">
                    {displayAnswer}
                  </span>
                )}

                {isCorrect && comboStreak >= 3 && (
                  <motion.span
                    initial={still ? false : { scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={still ? { duration: 0 } : SPRINGS.snap}
                    data-testid="feedback-combo-pill"
                    className="rounded-full border-2 border-ink bg-danfo text-ink px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1"
                  >
                    <StreakBoltIcon className="w-3 h-3 text-ankara" />
                    <span>{comboStreak} in a row</span>
                  </motion.span>
                )}

                {!isCorrect && !isShowingWorking && (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-ankara text-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                    <span aria-hidden="true">✕</span>
                    <span>{copy.notYet}</span>
                  </span>
                )}

                {isShowingWorking && (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-danfo text-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                    <span aria-hidden="true">≡</span>
                    <span>{copy.solution}</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleSpeakFeedback}
                  aria-pressed={speakingFeedback}
                  aria-label={speakingFeedback ? "Stop reading feedback" : "Read feedback aloud"}
                  data-testid="feedback-listen-btn"
                  className={`ml-auto min-h-[44px] min-w-[44px] rounded-full border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold uppercase inline-flex items-center justify-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk ${speakingFeedback
                    ? "bg-danfo text-ink"
                    : "bg-chalk/90 text-ink hover:bg-danfo"
                    }`}
                >
                  <SpeakerIcon className="w-3.5 h-3.5" />
                  <span>{speakingFeedback ? copy.stopListeningLabel : copy.listenLabel}</span>
                </button>
              </div>

              <p
                data-testid="feedback-cast-line"
                className="font-display text-sm sm:text-base leading-snug text-chalk break-words"
              >
                {castLine}
              </p>

              {status === "missed-once" && diagnosis ? (
                <div
                  data-testid="feedback-diagnosis"
                  className="rounded-lg border border-chalk/35 bg-ink/35 px-2.5 py-2 text-xs text-chalk leading-snug flex flex-col gap-1"
                >
                  <div>
                    <span className="font-mono font-bold uppercase text-danfo">
                      {diagnosis.label}:{" "}
                    </span>
                    <span className="font-bold">
                      <MathText text={diagnosis.explanation} />
                    </span>
                  </div>
                  {diagnosis.tip && (
                    <p
                      data-testid="feedback-diagnosis-tip"
                      className="border-t border-chalk/25 pt-1 text-chalk/95"
                    >
                      <span className="font-mono font-bold uppercase text-danfo">Coach Tip: </span>
                      <MathText text={diagnosis.tip} />
                    </p>
                  )}
                </div>
              ) : (
                status === "missed-once" &&
                problemHint && (
                  <p className="font-sans text-xs font-bold text-chalk/90 leading-snug">
                    {copy.hintPrefix}: <MathText text={problemHint} />
                  </p>
                )
              )}
            </div>
          </div>

          {/* Worked steps drawer inside sheet so it stays visible in 360x800 */}
          <AnimatePresence initial={false}>
            {workingOpen && (
              <motion.div
                key="sheet-working-box"
                initial={still ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={still ? undefined : { opacity: 0, y: 6 }}
                transition={still ? { duration: 0 } : SPRINGS.panel}
                data-testid="worked-solution-box"
                className="rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink p-3 max-h-[34vh] overflow-y-auto flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-1.5">
                  <span className="rounded-lg bg-ankara text-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase">
                    {copy.stepWorkingTitle}
                    {totalSteps > 1 ? ` · ${visibleStepCount}/${totalSteps}` : ""}
                  </span>
                  <span className="rounded-lg border border-ink bg-danfo text-ink px-2 py-0.5 font-mono text-[11px] font-bold">
                    {copy.answerPrefix}: {displayAnswer}
                  </span>
                </div>
                <ol className="flex flex-col gap-1.5 text-xs sm:text-sm font-bold">
                  {visibleSteps.map((line, idx) => {
                    const isLatest = idx === visibleSteps.length - 1;
                    return (
                      <li
                        key={idx}
                        className={`flex items-start gap-2 rounded-lg px-1.5 py-1 ${isLatest && totalSteps > 1 ? "bg-danfo/25" : ""
                          }`}
                      >
                        <span className="w-5 h-5 rounded-full border-2 border-ink bg-danfo text-ink font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="pt-0.5 min-w-0 flex-1">
                          <MathText text={line} />
                        </span>
                        <button
                          type="button"
                          aria-label={`Read step ${idx + 1} aloud`}
                          onClick={() => speakText(`Step ${idx + 1}: ${line}`, { uiLang })}
                          className="shrink-0 min-h-[32px] min-w-[32px] rounded-lg border border-ink/40 bg-chalk text-ink inline-flex items-center justify-center cursor-pointer hover:bg-danfo"
                        >
                          <SpeakerIcon className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {hasMoreSteps && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-ink/15">
                    <button
                      type="button"
                      data-testid="coach-next-step-btn"
                      onClick={() =>
                        setStepProgressByKey((prev) => ({
                          ...prev,
                          [feedbackKey]: Math.min(totalSteps, (prev[feedbackKey] ?? 1) + 1),
                        }))
                      }
                      className="min-h-[40px] rounded-xl border-2 border-ink bg-adire text-chalk px-3 py-1 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-ink hover:text-danfo"
                    >
                      Next Step ({visibleStepCount + 1}/{totalSteps})
                    </button>
                    <button
                      type="button"
                      data-testid="coach-show-all-btn"
                      onClick={() =>
                        setStepProgressByKey((prev) => ({
                          ...prev,
                          [feedbackKey]: totalSteps,
                        }))
                      }
                      className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk text-ink px-3 py-1 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
                    >
                      Show All Steps
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sheet CTAs: >=44px tap targets, clean on 360px */}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {isCorrect && (
              <motion.button
                type="button"
                onClick={onToggleWorking}
                whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                transition={SPRINGS.snap}
                data-testid="toggle-working-btn"
                className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-3.5 py-2 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                {showWorking ? copy.hideWorking : copy.showWorking}
              </motion.button>
            )}

            {status === "missed-once" && (
              <motion.button
                type="button"
                onClick={onShowWorking}
                whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                transition={SPRINGS.snap}
                data-testid="show-working-btn"
                className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-3.5 py-2 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                {copy.showWorking}
              </motion.button>
            )}

            {status === "missed-once" ? (
              <motion.button
                type="button"
                onClick={onTryAgain}
                whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                transition={SPRINGS.snap}
                data-testid="try-again-btn"
                className="flex-1 sm:flex-none min-h-[48px] min-w-[132px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-5 py-2.5 font-display text-base inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-chalk"
              >
                <span>{copy.tryAgain}</span>
              </motion.button>
            ) : (
              <motion.button
                type="button"
                onClick={onContinue}
                whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                transition={SPRINGS.snap}
                data-testid="next-step-btn"
                className="flex-1 sm:flex-none min-h-[48px] min-w-[140px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-5 py-2.5 font-display text-base inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-chalk"
              >
                <span>{continueLabel}</span>
                <ArrowRightIcon />
              </motion.button>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
