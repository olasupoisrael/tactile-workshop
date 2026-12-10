// src/components/daily/DailyChallengeView.tsx
// Daily Sabi Challenge: 3 deterministic Nigerian maths questions every day (WAT midnight reset),
// one shared set per stage (P1–3, P4–6, JSS, SSS). Learners get their own stage's set; adults
// can switch. Shows the app's one streak (progress-storage) and a 1-tap WhatsApp share card.
"use client";

import { ReportQuestionButton } from "@/components/feedback/ReportQuestionButton";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { MathText } from "@/components/math/MathText";
import { AppShell } from "@/components/nav/AppShell";
import { trackLearningEvent } from "@/lib/analytics";
import { checkProblemAnswer } from "@/lib/curriculum/types";
import { WORLD_META_MAP } from "@/lib/curriculum/world-meta";
import {
  DAILY_TRACKS,
  DAILY_TRACK_LABELS,
  EMPTY_DAILY_STATE,
  buildDailyShareText,
  dailyTrackForBand,
  dailyRecordKey,
  getDailyBandForTrack,
  formatCountdownClock,
  generateDailyChallenge,
  formatDailyDate,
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
import {
  formatSecondaryFocusLabel,
  getLiveStreakDays,
  getTodayIsoDate,
  recordAttemptOutcome,
  setSecondaryFocus,
  useProgress,
  useTodayIsoDate,
  type SecondaryFocus,
} from "@/lib/progress-storage";
import { useRolePrefs } from "@/lib/role-prefs";
import { useStageScope } from "@/lib/stage-scope";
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

const BalanceScaleInput = dynamic(
  () => import("@/components/manipulatives/BalanceScaleInput").then((m) => m.BalanceScaleInput),
  { ssr: false },
);
const BinarySwitchInput = dynamic(
  () => import("@/components/manipulatives/BinarySwitchInput").then((m) => m.BinarySwitchInput),
  { ssr: false },
);
const FractionTrayInput = dynamic(
  () => import("@/components/manipulatives/FractionTrayInput").then((m) => m.FractionTrayInput),
  { ssr: false },
);
const NairaTrayInput = dynamic(
  () => import("@/components/manipulatives/NairaTrayInput").then((m) => m.NairaTrayInput),
  { ssr: false },
);
const VisualDiagram = dynamic(
  () => import("@/components/manipulatives/VisualDiagram").then((m) => m.VisualDiagram),
  { ssr: false },
);
const ChalkboardWorking = dynamic(
  () => import("@/components/past-questions/BoardWorkingView").then((m) => m.ChalkboardWorking),
  { ssr: false },
);
const ScratchpadDrawer = dynamic(
  () => import("@/components/session/ScratchpadDrawer").then((m) => m.ScratchpadDrawer),
  { ssr: false },
);

const noopSub = () => () => { };
function useWatDateClient(): string {
  return useSyncExternalStore(noopSub, () => getWatDateKey(), () => "");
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

  const hydrated = useSyncExternalStore(noopSub, () => true, () => false);
  const dateKey = useWatDateClient();
  const dailyState = useDailyStorage();
  const todayIso = useTodayIsoDate();
  const streakDays = getLiveStreakDays(progress, todayIso);
  const { role } = useRolePrefs();
  const scope = useStageScope();
  // Learners always get their own stage's set. Adults can look at the other stages in scope.
  const switchTracks = DAILY_TRACKS.filter((t) => scope.bands.includes(getDailyBandForTrack(t)));
  const canSwitchTrack = scope.ready && role !== "learner" && switchTracks.length > 1;
  const defaultTrack: DailyTrack = dailyTrackForBand(progress.classBand);
  const [trackOverride, setTrackOverride] = useState<DailyTrack | null>(null);
  const track = canSwitchTrack && trackOverride ? trackOverride : defaultTrack;
  const secondaryFocus: SecondaryFocus = progress.secondaryFocus;

  const questions = useMemo(
    () => (hydrated && dateKey ? generateDailyChallenge(dateKey, track, regionId, secondaryFocus) : []),
    [hydrated, dateKey, track, regionId, secondaryFocus],
  );

  const savedRecord =
    track === "secondary"
      ? dailyState.completedByKey[dailyRecordKey(dateKey, track, secondaryFocus)] ??
        (secondaryFocus === "all"
          ? dailyState.completedByKey[dailyRecordKey(dateKey, "secondary")] ?? null
          : null)
      : dailyState.completedByKey[dailyRecordKey(dateKey, track)] ?? null;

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

  function switchFocus(next: SecondaryFocus) {
    stopSpeech();
    setSecondaryFocus(next);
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
        ...(track === "secondary" ? { secondaryFocus } : {}),
        results,
        score,
        total: questions.length,
        worlds: questions.map((q) => q.worldId),
        completedAtIso: new Date().toISOString(),
      };
      saveDailyCompletion(record);
      trackLearningEvent("daily_challenge_completed", {
        track,
        score,
        total: questions.length,
        streak: getLiveStreakDays(progress, getTodayIsoDate()),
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
      streakDays,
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
    <AppShell active="daily">
      <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        {/* Clean Daylight Masthead */}
        <div className="rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold text-danfo">
              {hydrated && dateKey ? formatDailyDate(dateKey) : "Today's Challenge"}
            </p>
            <h1 className="font-display font-black text-xl sm:text-2xl tracking-tight">
              Daily Sabi Challenge
            </h1>
            <p className="text-xs sm:text-sm text-chalk/85 mt-0.5">
              3 fresh Nigerian maths puzzles every day, the same 3 for everyone in {DAILY_TRACK_LABELS[track].long}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span
              data-testid="daily-streak-pill"
              className="rounded-full bg-danfo text-ink px-3 py-1"
            >
              {streakDays > 0 ? `${streakDays}-day streak` : "Streak starts today"}
            </span>
            <span className="rounded-full border border-chalk/30 bg-ink/30 text-chalk px-3 py-1 font-mono tabular-nums">
              Next in {secondsLeft === null ? "--:--:--" : formatCountdownClock(secondsLeft)}
            </span>
          </div>
        </div>

        {/* Stage switch (adults only) and the SSS Core / Further choice */}
        {(canSwitchTrack || (hydrated && track === "secondary")) && (
        <section className="rounded-2xl border-2 border-line bg-surface p-2 flex flex-col gap-2">
          {canSwitchTrack && (
            <div
              role="group"
              aria-label="Daily challenge level"
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${switchTracks.length}, minmax(0, 1fr))` }}
            >
              {switchTracks.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={track === id}
                  data-testid={`daily-track-${id}`}
                  onClick={() => switchTrack(id)}
                  className={`min-h-[44px] rounded-xl px-2 py-1.5 font-display font-extrabold text-xs sm:text-sm cursor-pointer ${track === id
                    ? "bg-danfo text-ink border-b-2 border-danfo-lip"
                    : "bg-surface-soft text-ink/75 hover:text-ink"
                    }`}
                >
                  {DAILY_TRACK_LABELS[id].short}
                </button>
              ))}
            </div>
          )}

          {hydrated && track === "secondary" && (
            <div
              role="group"
              aria-label="Secondary maths track"
              data-testid="daily-focus-group"
              className={`flex flex-wrap items-center gap-1.5 px-1 ${canSwitchTrack ? "border-t border-line pt-2" : ""}`}
            >
              <span className="text-xs font-extrabold text-ink/70 pr-1">SSS Track:</span>
              {(["core", "further", "all"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={secondaryFocus === f}
                  data-testid={`daily-focus-${f}`}
                  onClick={() => switchFocus(f)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${secondaryFocus === f
                    ? "border-adire-lip bg-adire text-chalk"
                    : "border-line bg-surface-soft text-ink/75 hover:text-ink"
                    }`}
                >
                  {formatSecondaryFocusLabel(f)}
                </button>
              ))}
            </div>
          )}
        </section>
        )}

        {!hydrated ? (
          <section className="min-h-[380px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex items-center justify-center">
            <p className="font-display font-bold text-sm text-ink/60">
              Loading today&apos;s 3 questions...
            </p>
          </section>
        ) : showCompleteCard && savedRecord ? (
          <section
            data-testid="daily-scorecard"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-line pb-4">
              <div className="flex items-center gap-3">
                <BrandLogo size={48} variant="dark" className="shrink-0" />
                <div>
                  <span className="inline-block rounded-full bg-leaf text-chalk px-3 py-0.5 text-xs font-extrabold">
                    Daily Sabi Complete · {formatDailyDate(dateKey)}
                  </span>
                  <h2 className="font-display font-black text-2xl sm:text-3xl mt-1">
                    {savedRecord.score} / {savedRecord.total} Correct
                  </h2>
                  <p className="text-xs font-bold text-ink/70">
                    {track === "secondary"
                      ? `${DAILY_TRACK_LABELS[track].long} · ${formatSecondaryFocusLabel(savedRecord.secondaryFocus ?? secondaryFocus)}`
                      : DAILY_TRACK_LABELS[track].long}{" "}
                    · {pupilPerson.name}
                    {streakDays > 0 ? ` · ${streakDays}-day streak` : ""}
                  </p>
                </div>
              </div>
              <AvatarBadge
                person={pupilPerson}
                size={60}
                ring="ink"
                bg="danfo"
                mood="happy"
                still={still}
              />
            </div>

            {/* 3 World Stamp Results */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {savedRecord.worlds.map((wid, idx) => {
                const ok = Boolean(savedRecord.results[idx]);
                const meta = WORLD_META_MAP[wid];
                return (
                  <div
                    key={`${wid}-${idx}`}
                    className={`rounded-2xl border-2 p-3 flex items-center gap-2.5 ${ok
                      ? "border-leaf-lip bg-leaf text-chalk"
                      : "border-laterite-lip bg-laterite text-chalk"
                      }`}
                  >
                    <AvatarBadge
                      who={meta.hostId}
                      size={40}
                      ring="ink"
                      bg="chalk"
                      mood={ok ? "happy" : "determined"}
                      still={still}
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold opacity-90">
                        Stop {idx + 1} · {ok ? "Solved" : "Missed"}
                      </p>
                      <p className="font-display font-extrabold text-sm leading-snug">
                        {meta.title.en}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Shareable Card Preview */}
            <pre
              data-testid="daily-share-preview"
              className="rounded-2xl border-2 border-line bg-surface-soft p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words"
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
                className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-extrabold text-sm inline-flex items-center justify-center hover:bg-ink hover:text-danfo"
              >
                Share on WhatsApp
              </a>
              <button
                type="button"
                data-testid="daily-copy-btn"
                onClick={handleCopyShare}
                className="min-h-[48px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-ankara hover:border-ankara-lip"
              >
                {copied ? "Copied!" : "Copy Result Card"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStepIdx(0);
                  setResults([]);
                  setLastOutcome(null);
                  setReplaying(true);
                }}
                className="min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/25"
              >
                Replay Today
              </button>
            </div>
          </section>
        ) : activeQuestion && activeMeta ? (
          <section
            data-testid="daily-active-card"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
          >
            {/* 3-Segment Daily Progress Dots */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {/* Host shows from sm up; on phones the text needs the room. */}
                <span className="hidden sm:block shrink-0">
                  <AvatarBadge
                    who={activeMeta.hostId}
                    size={46}
                    ring="ink"
                    bg="danfo"
                    mood={lastOutcome ? (lastOutcome.correct ? "happy" : "determined") : "happy"}
                    still={still}
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink/65">
                    Question {stepIdx + 1} of {questions.length} · {activeMeta.title[lang]}
                  </p>
                  <p className="font-display font-extrabold text-sm text-adire leading-snug">
                    {activeQuestion.problem.topicLabel[lang]}
                  </p>
                  <ReportQuestionButton
                    className="-ml-2.5"
                    topicLabel={activeQuestion.problem.topicLabel[lang]}
                    topicId={activeQuestion.problem.topicId}
                    questionText={activeQuestion.problem.prompt[lang]}
                  />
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
                      className={`w-8 h-8 rounded-full border-2 font-mono text-xs font-bold inline-flex items-center justify-center ${done
                        ? ok
                          ? "border-leaf-lip bg-leaf text-chalk"
                          : "border-laterite-lip bg-laterite text-chalk"
                        : active
                          ? "border-danfo-lip bg-danfo text-ink"
                          : "border-line bg-surface-soft text-ink/55"
                        }`}
                    >
                      {idx + 1}
                    </span>
                  );
                })}
              </div>
            </div>

            <h2 className="font-display font-extrabold text-lg sm:text-2xl leading-snug">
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
                className="min-h-[44px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-ankara hover:border-ankara-lip"
              >
                Listen
              </button>
              <button
                type="button"
                aria-pressed={scratchpadOpen}
                onClick={() => setScratchpadOpen((prev) => !prev)}
                className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer ${scratchpadOpen
                  ? "border-ink-lip bg-ink text-danfo"
                  : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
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
                        className="min-h-[54px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink px-4 py-2.5 text-left font-bold flex items-center gap-3 cursor-pointer hover:bg-danfo/15 hover:border-danfo-lip"
                      >
                        <span className="w-8 h-8 rounded-xl border-2 border-line-strong bg-surface-soft text-ink font-mono text-xs font-bold inline-flex items-center justify-center shrink-0">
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
                className={`rounded-2xl border-2 border-b-4 p-4 flex flex-col gap-3 ${lastOutcome.correct
                  ? "border-leaf-lip bg-leaf text-chalk"
                  : "border-laterite-lip bg-laterite text-chalk"
                  }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-extrabold text-lg">
                    {lastOutcome.correct ? "Spot on!" : "Not quite — see how it works"}
                  </span>
                  <span className="rounded-lg bg-danfo text-ink px-2.5 py-0.5 font-mono text-xs font-bold">
                    Answer: <MathText text={lastOutcome.answer} />
                  </span>
                </div>
                <ChalkboardWorking
                  title="On the board · Worked steps"
                  promptText={activeQuestion.problem.prompt[lang]}
                  steps={lastOutcome.working}
                  answer={lastOutcome.answer}
                  board={activeQuestion.problem.board}
                  highlightLastStep
                />
                <button
                  type="button"
                  data-testid="daily-next-btn"
                  onClick={handleNextStep}
                  className="self-end min-h-[48px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-5 py-2.5 font-display font-extrabold text-base cursor-pointer hover:bg-surface"
                >
                  {stepIdx + 1 >= questions.length ? "See Daily Card" : "Next Question"}
                </button>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
