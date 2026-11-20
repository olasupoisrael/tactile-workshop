// src/components/daily/DailyChallengeView.tsx
// Daily Sabi Challenge: 3 deterministic Nigerian maths questions every day (WAT midnight reset)
// for Primary (P1-6) and Secondary (JSS-SSS) with daily streak and 1-tap WhatsApp share card.
"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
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
import { ScratchpadDrawer } from "@/components/session/ScratchpadDrawer";
import { trackLearningEvent } from "@/lib/analytics";
import { WORLD_META_MAP, checkProblemAnswer } from "@/lib/curriculum";
import {
  EMPTY_DAILY_STATE,
  buildDailyShareText,
  dailyRecordKey,
  formatCountdownClock,
  generateDailyChallenge,
  getDailyEditionNumber,
  getSecondsUntilNextWatMidnight,
  getWatDateKey,
  readDailyState,
  saveDailyCompletion,
  subscribeDailyState,
  type DailyCompletionRecord,
  type DailyTrack,
} from "@/lib/daily-challenge";
import { useLanguage, useUiLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import { buildWhatsAppUrl } from "@/lib/progress-share";
import { isPrimaryBand, recordAttemptOutcome, useProgress } from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";
import { useRegionPackId } from "@/lib/region-packs";
import {
  buildProblemSpeechScript,
  playFeedbackChime,
  speakCastLine,
  speakText,
  stopSpeech,
  useAudioEnabled,
} from "@/lib/speech-prefs";

const noopSub = () => () => {};
function useWatDateClient(): string {
  return useSyncExternalStore(noopSub, () => getWatDateKey(), () => "2026-11-20");
}

function useDailyStorage() {
  return useSyncExternalStore(
    subscribeDailyState,
    readDailyState,
    () => EMPTY_DAILY_STATE,
  );
}

export function DailyChallengeView() {
  const progress = useProgress();
  const pupilPerson = usePupilPerson();
  const lang = useLanguage();
  const uiLang = useUiLanguage();
  const regionId = useRegionPackId();
  const motionEnabled = useMotionEnabled();
  const audioEnabled = useAudioEnabled();
  const still = !motionEnabled;

  const dateKey = useWatDateClient();
  const dailyState = useDailyStorage();
  const defaultTrack: DailyTrack = isPrimaryBand(progress.classBand) ? "primary" : "secondary";
  const [trackOverride, setTrackOverride] = useState<DailyTrack | null>(null);
  const track = trackOverride ?? defaultTrack;

  const edition = getDailyEditionNumber(dateKey);
  const questions = useMemo(
    () => generateDailyChallenge(dateKey, track, regionId),
    [dateKey, track, regionId],
  );

  const savedRecord = dailyState.completedByKey[dailyRecordKey(dateKey, track)] ?? null;

  const [stepIdx, setStepIdx] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [lastOutcome, setLastOutcome] = useState<{
    correct: boolean;
    answer: string;
    working: readonly string[];
  } | null>(null);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setSecondsLeft(getSecondsUntilNextWatMidnight());
    const init = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(init);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  function switchTrack(next: DailyTrack) {
    stopSpeech();
    setTrackOverride(next);
    setStepIdx(0);
    setResults([]);
    setLastOutcome(null);
    setReplaying(false);
    setCopied(false);
  }

  const activeQuestion = questions[stepIdx] ?? null;
  const activeMeta = activeQuestion ? WORLD_META_MAP[activeQuestion.worldId] : null;
  const showCompleteCard = Boolean(savedRecord && !replaying);

  function handleAnswer(submission: string | number | null) {
    if (!activeQuestion || lastOutcome) return;
    const correct = submission !== null && checkProblemAnswer(activeQuestion.problem, submission);
    if (audioEnabled) {
      playFeedbackChime(correct ? "correct" : "wrong");
      speakCastLine(
        WORLD_META_MAP[activeQuestion.worldId].hostId,
        correct ? "right" : "wrong",
        uiLang,
        stepIdx,
      );
    }
    recordAttemptOutcome({
      worldId: activeQuestion.worldId,
      band: activeQuestion.band,
      topicId: activeQuestion.problem.topicId,
      solvedFirstTry: correct,
      solvedEventually: correct,
    });
    setResults((prev) => [...prev, correct]);
    setLastOutcome({
      correct,
      answer: activeQuestion.problem.displayAnswer,
      working: activeQuestion.problem.workingSteps[lang],
    });
  }

  function handleNextStep() {
    stopSpeech();
    const nextIdx = stepIdx + 1;
    if (nextIdx >= questions.length) {
      const score = results.filter(Boolean).length;
      const record: DailyCompletionRecord = {
        dateKey,
        track,
        results,
        score,
        total: questions.length,
        worlds: questions.map((q) => q.worldId),
        completedAtIso: new Date().toISOString(),
      };
      const updated = saveDailyCompletion(record);
      trackLearningEvent("daily_challenge_completed", {
        track,
        score,
        total: questions.length,
        streak: updated.streakDays,
      });
      setLastOutcome(null);
      setReplaying(false);
      return;
    }
    setStepIdx(nextIdx);
    setLastOutcome(null);
  }

  const shareText = savedRecord
    ? buildDailyShareText({
        record: savedRecord,
        streakDays: Math.max(1, dailyState.streakDays),
        pupilName: pupilPerson.name,
        siteUrl: typeof window === "undefined" ? undefined : window.location.origin,
      })
    : "";

  async function handleCopyShare() {
    if (!shareText) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked in restricted browser contexts.
    }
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
            <BrandLogo size={28} variant="dark" className="shrink-0" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase leading-none text-ink/75">
                Day {edition} · {dateKey} (WAT)
              </p>
              <h1 className="font-display text-base sm:text-xl tracking-tight truncate">
                Daily Sabi Challenge
              </h1>
            </div>
          </div>
          <SettingsMenu tone="light" />
        </div>
      </header>

      <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-5 flex flex-col gap-4">
        {/* Track Selector + Daily Streak + Midnight Countdown */}
        <section className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Daily challenge level" className="inline-flex rounded-xl border-2 border-ink bg-chalk p-0.5 gap-1">
            {(
              [
                { id: "primary", label: "Primary (P1–6)" },
                { id: "secondary", label: "Secondary (JSS–SSS)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={track === opt.id}
                data-testid={`daily-track-${opt.id}`}
                onClick={() => switchTrack(opt.id)}
                className={`min-h-[44px] rounded-lg px-3 py-1.5 font-mono text-xs font-bold uppercase cursor-pointer ${
                  track === opt.id
                    ? "bg-ink text-danfo"
                    : "bg-chalk text-ink hover:bg-danfo/30"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase">
            <span
              data-testid="daily-streak-pill"
              className="rounded-full border-2 border-ink bg-danfo text-ink px-3 py-1"
            >
              Streak: {dailyState.streakDays}d
            </span>
            <span className="rounded-full border-2 border-ink bg-adire text-chalk px-3 py-1">
              Next in {secondsLeft === null ? "--:--:--" : formatCountdownClock(secondsLeft)}
            </span>
          </div>
        </section>

        {showCompleteCard && savedRecord ? (
          <section
            data-testid="daily-scorecard"
            className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/15 pb-4">
              <div className="flex items-center gap-3">
                <BrandLogo size={48} variant="dark" className="shrink-0" />
                <div>
                  <span className="inline-block rounded-full border-2 border-ink bg-leaf text-chalk px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase">
                    Daily Sabi Complete · Day {edition}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl mt-1">
                    {savedRecord.score} / {savedRecord.total} Correct
                  </h2>
                  <p className="font-mono text-xs font-bold text-ink/75">
                    {track === "primary" ? "Primary (P1–6)" : "Secondary (JSS–SSS)"} ·{" "}
                    {pupilPerson.name} · Streak {Math.max(1, dailyState.streakDays)}d
                  </p>
                </div>
              </div>
              <AvatarBadge person={pupilPerson} size={60} ring="ink" bg="danfo" mood="happy" still={still} />
            </div>

            {/* 3 World Stamp Results */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {savedRecord.worlds.map((wid, idx) => {
                const ok = Boolean(savedRecord.results[idx]);
                const meta = WORLD_META_MAP[wid];
                return (
                  <div
                    key={`${wid}-${idx}`}
                    className={`rounded-xl border-2 border-ink p-3 flex items-center gap-2.5 ${
                      ok ? "bg-leaf text-chalk" : "bg-laterite text-chalk"
                    }`}
                  >
                    <AvatarBadge who={meta.hostId} size={40} ring="ink" bg="chalk" mood={ok ? "happy" : "determined"} still={still} />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-bold uppercase">
                        Stop {idx + 1} · {ok ? "Solved" : "Missed"}
                      </p>
                      <p className="font-display text-sm truncate">{meta.title.en}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Shareable Card Preview */}
            <pre
              data-testid="daily-share-preview"
              className="rounded-xl border-2 border-ink bg-danfo/20 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words"
            >
              {shareText}
            </pre>

            {/* Viral WhatsApp + Copy + Other Track CTAs */}
            <div className="flex flex-wrap gap-2.5">
              <a
                href={buildWhatsAppUrl(shareText)}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="daily-whatsapp-share"
                className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display text-sm uppercase inline-flex items-center justify-center hover:bg-ink hover:text-danfo"
              >
                Share on WhatsApp
              </a>
              <button
                type="button"
                data-testid="daily-copy-btn"
                onClick={handleCopyShare}
                className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-ankara"
              >
                {copied ? "Copied!" : "Copy Result Card"}
              </button>
              <button
                type="button"
                onClick={() => switchTrack(track === "primary" ? "secondary" : "primary")}
                className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-adire text-chalk px-4 py-2.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-ink hover:text-danfo"
              >
                Try {track === "primary" ? "Secondary" : "Primary"} Challenge
              </button>
              <button
                type="button"
                onClick={() => {
                  setStepIdx(0);
                  setResults([]);
                  setLastOutcome(null);
                  setReplaying(true);
                }}
                className="min-h-[48px] rounded-xl border-2 border-ink bg-chalk text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo/35"
              >
                Replay Today
              </button>
            </div>
          </section>
        ) : activeQuestion && activeMeta ? (
          <section
            data-testid="daily-active-card"
            className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-6 flex flex-col gap-4"
          >
            {/* 3-Segment Daily Progress Dots */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <AvatarBadge
                  who={activeMeta.hostId}
                  size={44}
                  ring="ink"
                  bg="danfo"
                  mood={lastOutcome ? (lastOutcome.correct ? "happy" : "determined") : "happy"}
                  still={still}
                />
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-bold uppercase text-ink/70">
                    Question {stepIdx + 1} of {questions.length} · {activeMeta.title[lang]}
                  </p>
                  <p className="font-mono text-xs font-bold text-adire truncate">
                    {activeQuestion.problem.topicLabel[lang]}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {questions.map((_, idx) => {
                  const done = idx < results.length;
                  const ok = results[idx];
                  const active = idx === stepIdx;
                  return (
                    <span
                      key={idx}
                      className={`w-7 h-7 rounded-full border-2 border-ink font-mono text-xs font-bold inline-flex items-center justify-center ${
                        done
                          ? ok
                            ? "bg-leaf text-chalk"
                            : "bg-laterite text-chalk"
                          : active
                            ? "bg-danfo text-ink"
                            : "bg-chalk text-ink/60"
                      }`}
                    >
                      {idx + 1}
                    </span>
                  );
                })}
              </div>
            </div>

            <h2 className="font-display text-lg sm:text-2xl leading-snug">
              <MathText text={activeQuestion.problem.prompt[lang]} />
            </h2>

            {activeQuestion.problem.diagram && (
              <VisualDiagram diagram={activeQuestion.problem.diagram} lang={lang} />
            )}

            {/* Utility bar: Listen & Scratchpad */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  speakText(buildProblemSpeechScript(activeQuestion.problem, lang), { uiLang })
                }
                className="min-h-[44px] rounded-full border-2 border-ink bg-chalk text-ink px-3.5 py-1.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                Listen
              </button>
              <button
                type="button"
                aria-pressed={scratchpadOpen}
                onClick={() => setScratchpadOpen((prev) => !prev)}
                className={`min-h-[44px] rounded-full border-2 border-ink px-3.5 py-1.5 font-mono text-xs font-bold uppercase cursor-pointer ${
                  scratchpadOpen ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                }`}
              >
                Scratchpad
              </button>
            </div>

            {scratchpadOpen && (
              <ScratchpadDrawer
                open={scratchpadOpen}
                title={`Rough Work · Question ${stepIdx + 1}`}
                onClose={() => setScratchpadOpen(false)}
              />
            )}

            {/* Interactive Answer Widget */}
            {!lastOutcome && (
              <div className="pt-1">
                {activeQuestion.problem.interaction.kind === "choice" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeQuestion.problem.interaction.options.map((opt, idx) => (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`daily-choice-${idx}`}
                        onClick={() => handleAnswer(opt.id)}
                        className="min-h-[52px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 text-left font-bold flex items-center gap-3 cursor-pointer hover:bg-danfo"
                      >
                        <span className="w-7 h-7 rounded-full border-2 border-ink bg-danfo text-ink font-mono text-xs font-bold inline-flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-sm sm:text-base">
                          <MathText text={opt.text[lang]} />
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {activeQuestion.problem.interaction.kind === "keypad" && (
                  <KeypadInput
                    lang={lang}
                    still={still}
                    unit={activeQuestion.problem.interaction.unit}
                    allowDecimal={activeQuestion.problem.interaction.allowDecimal}
                    allowNegative={activeQuestion.problem.interaction.allowNegative}
                    onSubmit={(val) => handleAnswer(val)}
                  />
                )}

                {activeQuestion.problem.interaction.kind === "naira-tray" && (
                  <NairaTrayInput
                    denominations={activeQuestion.problem.interaction.denominations}
                    lang={lang}
                    still={still}
                    onSubmit={(total) => handleAnswer(total)}
                  />
                )}

                {activeQuestion.problem.interaction.kind === "fraction-tray" && (
                  <FractionTrayInput
                    totalCells={activeQuestion.problem.interaction.totalCells}
                    columns={activeQuestion.problem.interaction.columns}
                    itemLabel={activeQuestion.problem.interaction.itemLabel}
                    lang={lang}
                    still={still}
                    onSubmit={(count) => handleAnswer(count)}
                  />
                )}

                {activeQuestion.problem.interaction.kind === "balance-scale" && (
                  <BalanceScaleInput
                    coeffLeft={activeQuestion.problem.interaction.coeffLeft}
                    fixedLeft={activeQuestion.problem.interaction.fixedLeft}
                    variableLabel={activeQuestion.problem.interaction.variableLabel}
                    fixedRight={activeQuestion.problem.interaction.fixedRight}
                    startGuess={activeQuestion.problem.interaction.startGuess}
                    minGuess={activeQuestion.problem.interaction.minGuess}
                    maxGuess={activeQuestion.problem.interaction.maxGuess}
                    step={activeQuestion.problem.interaction.step}
                    lang={lang}
                    still={still}
                    onSubmit={(val) => handleAnswer(val)}
                  />
                )}

                {activeQuestion.problem.interaction.kind === "binary-switches" && (
                  <BinarySwitchInput
                    bits={activeQuestion.problem.interaction.bits}
                    lang={lang}
                    still={still}
                    onSubmit={(val) => handleAnswer(val)}
                  />
                )}
              </div>
            )}

            {/* Instant Worked Feedback Banner */}
            {lastOutcome && (
              <div
                data-testid="daily-step-feedback"
                className={`rounded-2xl border-2 border-ink border-b-4 p-4 flex flex-col gap-3 ${
                  lastOutcome.correct ? "bg-leaf text-chalk" : "bg-laterite text-chalk"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-lg">
                    {lastOutcome.correct ? "Spot on!" : "Not quite — see how it works"}
                  </span>
                  <span className="rounded-lg border-2 border-ink bg-danfo text-ink px-2.5 py-0.5 font-mono text-xs font-bold">
                    Answer: {lastOutcome.answer}
                  </span>
                </div>
                <ol className="rounded-xl border-2 border-ink bg-chalk text-ink p-3 flex flex-col gap-1.5 text-xs sm:text-sm font-bold">
                  {lastOutcome.working.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full border-2 border-ink bg-danfo text-ink font-mono text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span>
                        <MathText text={line} />
                      </span>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  data-testid="daily-next-btn"
                  onClick={handleNextStep}
                  className="self-end min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-5 py-2.5 font-display text-base uppercase cursor-pointer hover:bg-chalk"
                >
                  {stepIdx + 1 >= questions.length ? "See Daily Card" : "Next Question"}
                </button>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </main>
  );
}
