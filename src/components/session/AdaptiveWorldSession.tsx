// src/components/session/AdaptiveWorldSession.tsx
// Single-focus Duolingo-style adaptive learning session for all 8 worlds & 4 NERDC class bands:
// calm distraction-free lesson bar, host speech bubble, interactive manipulatives,
// mistake recycling, and animated worked solutions.
"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, animate, motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { PEOPLE } from "@/components/avatar/people";
import type { Mood, Pose } from "@/components/avatar/pivots";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import type { InputFeedbackState } from "@/components/manipulatives/useManipulativeFeedback";
import { MathFormula, MathText } from "@/components/math/MathText";
import { SchoolSwitcherModal } from "@/components/nav/SchoolSwitcherModal";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { SPRINGS } from "@/config/motion";
import type { Token } from "@/config/palette";
import { trackLearningEvent } from "@/lib/analytics";
import { getCastLine } from "@/lib/cast-voice";
import {
  WORLD_META_MAP,
  checkProblemAnswer,
  generateVariantForProblem,
  generateWorldSession,
  type GeneratedProblem,
} from "@/lib/curriculum";
import { getConceptPrimer } from "@/lib/curriculum/concept-primers";
import { diagnoseMisconception, type MisconceptionDiagnosis } from "@/lib/curriculum/misconceptions";
import { useLanguage, useUiLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  buildProblemSpeechScript,
  playFeedbackChime,
  shouldAutoReadProblem,
  speakCastLine,
  speakText,
  stopSpeech,
  useAudioEnabled,
  useAutoReadPreference,
} from "@/lib/speech-prefs";
import {
  UI_COPY,
  getWorldMathCue,
  getWorldTitleForUi,
} from "@/lib/ui-copy";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  completeSession,
  getRecommendedNextWorld,
  getWeakTopicsForBand,
  getWorldMasteryPct,
  isPrimaryBand,
  masteryKey,
  recordAttemptOutcome,
  setClassBand,
  setSecondaryFocus,
  switchSchoolPortal,
  useProgress,
  type ClassBand,
  type ProgressState,
  type SchoolPortal,
  type SecondaryFocus,
  type WorldId,
} from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";
import { adaptProblemToRegion, useRegionPackId } from "@/lib/region-packs";
import { ConceptPrimerModal } from "./ConceptPrimerModal";
import { ExamCbtRunner } from "./ExamCbtRunner";
import { FeedbackSheet, type FeedbackSheetStatus } from "./FeedbackSheet";
import { RoundScorecard, type RoundTopicSummary } from "./RoundScorecard";
import { ScratchpadDrawer } from "./ScratchpadDrawer";
import { SessionProgressBar, type ProgressSegment } from "./SessionProgressBar";

const URL_QUERY_EVENT = "cast:url-query-change";

function subscribeUrlSearch(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", cb);
  window.addEventListener(URL_QUERY_EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(URL_QUERY_EVENT, cb);
  };
}

function getUrlSearchSnapshot(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

function useUrlSearch(): string {
  return useSyncExternalStore(subscribeUrlSearch, getUrlSearchSnapshot, () => "");
}

const WORLD_BASE_SEED: Record<WorldId, number> = {
  "motor-park": 1103,
  market: 2207,
  football: 3313,
  workshop: 4421,
  "solar-lab": 5527,
  tailor: 7741,
  clinic: 8863,
  "exam-hall": 6637,
};

const STAGE_BG: Record<WorldId, string> = {
  "motor-park": "bg-danfo/30 text-ink",
  market: "bg-laterite text-chalk",
  football: "bg-leaf text-chalk",
  workshop: "bg-ankara/30 text-ink",
  "solar-lab": "bg-adire text-chalk",
  tailor: "bg-ankara/30 text-ink",
  clinic: "bg-leaf text-chalk",
  "exam-hall": "bg-adire text-chalk",
};

const WORLD_ACCENT_TOKEN: Record<WorldId, Token> = {
  "motor-park": "danfo",
  market: "laterite",
  football: "leaf",
  workshop: "ankara",
  "solar-lab": "adire",
  tailor: "ankara",
  clinic: "leaf",
  "exam-hall": "adire",
};

function CloseXIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function HintBulbIcon({ className = "w-4 h-4" }: { className?: string }) {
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
      <path d="M9 18h6M10 21h4M8.5 14.5C7 13.3 6 11.5 6 9.5a6 6 0 1 1 12 0c0 2-1 3.8-2.5 5-.5.4-.8 1-.8 1.5v.5H9.3V16c0-.5-.3-1.1-.8-1.5z" />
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

function ChoiceCheckIcon({ className = "w-4 h-4" }: { className?: string }) {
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

function ChoiceWrongIcon({ className = "w-4 h-4" }: { className?: string }) {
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
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function ChoiceOptionButton({
  optionId,
  index,
  text,
  disabled,
  still,
  feedback,
  isPendingSelected,
  isLastSelected,
  wasTriedWrong,
  onSelect,
}: {
  optionId: string;
  index: number;
  text: string;
  disabled: boolean;
  still: boolean;
  feedback: InputFeedbackState;
  isPendingSelected: boolean;
  isLastSelected: boolean;
  wasTriedWrong: boolean;
  onSelect: (id: string) => void;
}) {
  const scope = useRef<HTMLButtonElement | null>(null);
  const isSelectedCorrect = isLastSelected && feedback.status === "correct";

  useEffect(() => {
    const el = scope.current;
    if (!el || still || !isLastSelected || feedback.nonce === 0) return;

    if (feedback.status === "wrong") {
      const controls = animate(
        el,
        { x: [0, -10, 10, -7, 7, -3, 0] },
        { duration: 0.42, ease: "easeOut" },
      );
      return () => controls.stop();
    }

    if (feedback.status === "correct") {
      const controls = animate(
        el,
        { scale: [1, 1.03, 0.99, 1] },
        { duration: 0.36, ease: "easeOut" },
      );
      return () => controls.stop();
    }
  }, [feedback.nonce, feedback.status, isLastSelected, still]);

  const cardClass = isSelectedCorrect
    ? "border-leaf border-b-leaf-lip border-solid bg-leaf/12 text-ink"
    : wasTriedWrong
      ? "border-laterite border-b-laterite-lip border-dashed bg-laterite/10 text-ink disabled:opacity-75"
      : isPendingSelected
        ? "border-adire border-b-adire-lip border-solid bg-adire/10 text-ink"
        : "border-line border-b-line-strong border-solid bg-surface text-ink hover:bg-danfo/15 hover:border-danfo-lip disabled:opacity-50";

  const optionLetter = String.fromCharCode(65 + index);
  const optionAriaLabel = `Option ${optionLetter}: ${text}${
    isSelectedCorrect
      ? " — Correct"
      : wasTriedWrong
        ? " — Wrong try"
        : isPendingSelected
          ? " — Selected"
          : ""
  }`;

  return (
    <motion.button
      ref={scope}
      type="button"
      disabled={disabled}
      aria-label={optionAriaLabel}
      aria-pressed={isSelectedCorrect || isPendingSelected || isLastSelected}
      onClick={() => onSelect(optionId)}
      whileTap={still || disabled ? undefined : { scale: 0.98, y: 1 }}
      transition={SPRINGS.snap}
      data-testid={`choice-opt-${index}`}
      data-feedback-state={
        isSelectedCorrect
          ? "correct"
          : wasTriedWrong
            ? "wrong"
            : isPendingSelected
              ? "selected"
              : "idle"
      }
      className={`min-h-[56px] rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold text-base flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${cardClass}`}
    >
      <span className="flex items-center gap-3 min-w-0">
        <span
          className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center shrink-0 font-mono text-xs font-bold ${
            isSelectedCorrect
              ? "border-leaf-lip bg-leaf text-chalk"
              : wasTriedWrong
                ? "border-laterite-lip bg-laterite text-chalk"
                : isPendingSelected
                  ? "border-adire-lip bg-adire text-chalk"
                  : "border-line-strong bg-surface-soft text-ink"
          }`}
        >
          {optionLetter}
        </span>
        <span className="min-w-0 break-words">
          <MathText text={text} />
        </span>
      </span>

      {isSelectedCorrect && (
        <motion.span
          initial={still ? false : { scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={still ? { duration: 0 } : SPRINGS.snap}
          data-testid={`choice-check-${index}`}
          className="w-7 h-7 rounded-full bg-leaf text-chalk flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <ChoiceCheckIcon className="w-4 h-4" />
        </motion.span>
      )}

      {!isSelectedCorrect && wasTriedWrong && (
        <span
          data-testid={`choice-wrong-${index}`}
          className="w-7 h-7 rounded-full bg-laterite text-chalk flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <ChoiceWrongIcon className="w-3.5 h-3.5" />
        </span>
      )}
    </motion.button>
  );
}

type QueueItem = {
  problem: GeneratedProblem;
  isReview: boolean;
};

type QuestionState = "idle" | "missed-once" | "showing-working" | "solved";

export function AdaptiveWorldSession({ worldId }: { worldId: WorldId }) {
  const progress = useProgress();
  const urlSearch = useUrlSearch();
  const params = useMemo(() => new URLSearchParams(urlSearch), [urlSearch]);
  const rawTopic = params.get("topic")?.trim() || undefined;
  const requestedTopic =
    rawTopic && /^[a-z0-9-]{2,40}$/i.test(rawTopic) ? rawTopic : undefined;
  const initialCbtMode = worldId === "exam-hall" && params.get("mode") === "cbt";
  const focusKey = progress.classBand === "sss" ? progress.secondaryFocus : "all";
  return (
    <WorldSessionRunner
      key={`${worldId}:${progress.classBand}:${focusKey}:${requestedTopic ?? "all"}:${initialCbtMode ? "cbt" : "prac"}`}
      worldId={worldId}
      band={progress.classBand}
      secondaryFocus={progress.secondaryFocus}
      progress={progress}
      requestedTopic={requestedTopic}
      initialCbtMode={initialCbtMode}
    />
  );
}

function WorldSessionRunner({
  worldId,
  band,
  secondaryFocus,
  progress,
  requestedTopic,
  initialCbtMode,
}: {
  worldId: WorldId;
  band: ClassBand;
  secondaryFocus: SecondaryFocus;
  progress: ProgressState;
  requestedTopic?: string;
  initialCbtMode?: boolean;
}) {
  const lang = useLanguage();
  const uiLang = useUiLanguage();
  const copy = UI_COPY[uiLang];
  const motionEnabled = useMotionEnabled();
  const audioEnabled = useAudioEnabled();
  const autoReadPref = useAutoReadPreference();
  const pupilPerson = usePupilPerson();
  const regionId = useRegionPackId();

  const meta = WORLD_META_MAP[worldId];
  const hostPerson = PEOPLE[meta.hostId];
  const bandMeta = CLASS_BAND_META[band];
  const isPrimary = isPrimaryBand(band);

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [cbtMode, setCbtMode] = useState(Boolean(initialCbtMode));
  const [conceptOpen, setConceptOpen] = useState(false);
  const [formulaPeekOpen, setFormulaPeekOpen] = useState(false);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [roundNumber, setRoundNumber] = useState(0);
  const [queue, setQueue] = useState<QueueItem[]>(() => {
    const initial = generateWorldSession(worldId, band, {
      seed:
        WORLD_BASE_SEED[worldId] +
        band.length * 97 +
        secondaryFocus.length * 31 +
        progress.totalSessions * 3571 +
        progress.totalSolved * 131,
      weakTopics: getWeakTopicsForBand(progress, band),
      secondaryFocus,
      topicId: requestedTopic,
    });
    return initial.map((problem) => ({ problem, isReview: false }));
  });

  const [stepIdx, setStepIdx] = useState(0);
  const [qState, setQState] = useState<QuestionState>("idle");
  const [missCountOnCurrent, setMissCountOnCurrent] = useState(0);
  const [hintTier, setHintTier] = useState<0 | 1 | 2 | 3>(0);
  const [lastDiagnosis, setLastDiagnosis] = useState<MisconceptionDiagnosis | null>(null);
  const [showSolvedWorking, setShowSolvedWorking] = useState(false);
  const [firstTryWins, setFirstTryWins] = useState(0);
  const [recycledCount, setRecycledCount] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [inputFeedback, setInputFeedback] = useState<InputFeedbackState>({
    status: "idle",
    nonce: 0,
  });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [spokenProblemId, setSpokenProblemId] = useState<string | null>(null);
  const [lastSubmittedChoiceId, setLastSubmittedChoiceId] = useState<string | null>(null);
  const [wrongChoiceIds, setWrongChoiceIds] = useState<string[]>([]);
  const [sessionDone, setSessionDone] = useState(false);
  const completedSessionRef = useRef<number>(-1);
  const promptHeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stepIdx, roundNumber, sessionDone]);

  useEffect(() => {
    if (!sessionDone && stepIdx > 0) {
      promptHeadingRef.current?.focus();
    }
  }, [sessionDone, stepIdx]);

  const currentItem = queue[stepIdx];
  const currentProblem = useMemo(
    () => (currentItem ? adaptProblemToRegion(currentItem.problem, regionId) : undefined),
    [currentItem, regionId],
  );

  const worldTopicIds = useMemo(
    () => meta.bandTopics[band].map((t) => t.id),
    [meta, band],
  );
  const [startWorldMastery, setStartWorldMastery] = useState(() =>
    getWorldMasteryPct(progress, worldId, band, worldTopicIds),
  );
  const [startTopicMastery, setStartTopicMastery] = useState<Record<string, number>>(() => {
    const snapshot: Record<string, number> = {};
    for (const topicId of worldTopicIds) {
      snapshot[topicId] = progress.topicMastery[masteryKey(band, topicId)]?.masteryPct ?? 0;
    }
    return snapshot;
  });
  const worldMastery = getWorldMasteryPct(progress, worldId, band, worldTopicIds);
  const currentTopicMastery = currentProblem
    ? progress.topicMastery[masteryKey(band, currentProblem.topicId)]?.masteryPct ?? 0
    : 0;

  const initialCount = useMemo(
    () => Math.max(1, queue.filter((q) => !q.isReview).length),
    [queue],
  );

  function handleSchoolSelect(
    portal: SchoolPortal,
    nextBand: ClassBand,
    focus?: SecondaryFocus,
  ) {
    if (focus) {
      setSecondaryFocus(focus);
    }
    switchSchoolPortal(portal, nextBand);
    trackLearningEvent("school_portal_switched", { portal, band: nextBand });
    setSwitcherOpen(false);
  }

  function finishRound() {
    stopSpeech();
    setSpokenProblemId(null);
    setSheetOpen(false);
    setSessionDone(true);
    if (audioEnabled) {
      playFeedbackChime("correct");
      speakCastLine(meta.hostId, "sessionDone", uiLang, roundNumber);
    }
    if (completedSessionRef.current !== roundNumber) {
      completedSessionRef.current = roundNumber;
      completeSession({
        worldId,
        band,
        firstTryCount: firstTryWins,
        totalQuestions: initialCount,
      });
      trackLearningEvent("world_session_completed", {
        world: worldId,
        band,
        score: firstTryWins,
        total: initialCount,
        lang: uiLang,
      });
    }
  }

  function advanceToNextStep() {
    stopSpeech();
    setSpokenProblemId(null);
    const next = stepIdx + 1;
    if (next >= queue.length) {
      finishRound();
      return;
    }
    setStepIdx(next);
    setQState("idle");
    setMissCountOnCurrent(0);
    setHintTier(0);
    setLastDiagnosis(null);
    setShowSolvedWorking(false);
    setFormulaPeekOpen(false);
    setSheetOpen(false);
    setSelectedChoiceId(null);
    setLastSubmittedChoiceId(null);
    setWrongChoiceIds([]);
    setInputFeedback((prev) => ({ status: "idle", nonce: prev.nonce }));
  }

  function recycleCurrentMistake(missStage: number, misconceptionCode?: string) {
    if (!currentProblem) return;
    recordAttemptOutcome({
      worldId,
      band,
      topicId: currentProblem.topicId,
      solvedFirstTry: false,
      solvedEventually: false,
      misconceptionCode: misconceptionCode ?? lastDiagnosis?.code,
    });
    setQState("showing-working");
    setSheetOpen(true);
    if (recycledCount < 2) {
      const freshVariant = generateVariantForProblem(
        worldId,
        band,
        currentProblem.topicId,
        WORLD_BASE_SEED[worldId] + roundNumber * 997 + stepIdx * 131 + missStage * 17,
      );
      setQueue((prev) => [...prev, { problem: freshVariant, isReview: true }]);
      setRecycledCount((prev) => prev + 1);
    }
  }

  function handleAnswerSubmission(submission: string | number) {
    if (!currentProblem || qState === "solved" || qState === "showing-working") return;

    const correct = checkProblemAnswer(currentProblem, submission);
    const isChoice = currentProblem.interaction.kind === "choice";
    const submissionId = String(submission);
    const nextAttemptSeed = attemptSeed + 1;
    setAttemptSeed(nextAttemptSeed);
    setSpokenProblemId(null);
    if (isChoice) {
      setLastSubmittedChoiceId(submissionId);
    }

    if (audioEnabled) {
      playFeedbackChime(correct ? "correct" : "wrong");
      const reactionKind = correct
        ? missCountOnCurrent === 0 && comboStreak + 1 >= 3
          ? "streak"
          : "right"
        : "wrong";
      const reactionSeed =
        WORLD_BASE_SEED[worldId] + roundNumber * 31 + stepIdx * 13 + nextAttemptSeed;
      speakCastLine(meta.hostId, reactionKind, uiLang, reactionSeed);
    }

    if (correct) {
      const solvedFirstTry = missCountOnCurrent === 0;
      const nextCombo = solvedFirstTry ? comboStreak + 1 : 0;
      setComboStreak(nextCombo);
      setBestCombo((prev) => Math.max(prev, nextCombo));
      setInputFeedback((prev) => ({ status: "correct", nonce: prev.nonce + 1 }));
      setSheetOpen(true);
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
      setLastDiagnosis(null);
      setQState("solved");
      return;
    }

    const diagnosis = diagnoseMisconception(currentProblem, submission);
    setLastDiagnosis(diagnosis);
    setComboStreak(0);
    setInputFeedback((prev) => ({ status: "wrong", nonce: prev.nonce + 1 }));
    if (isChoice) {
      setWrongChoiceIds((prev) =>
        prev.includes(submissionId) ? prev : [...prev, submissionId],
      );
      setSelectedChoiceId(null);
    }

    const nextMisses = missCountOnCurrent + 1;
    setMissCountOnCurrent(nextMisses);
    setSheetOpen(true);

    if (nextMisses === 1) {
      setQState("missed-once");
      setHintTier((prev) => (prev === 0 ? 1 : prev));
      return;
    }

    recycleCurrentMistake(nextMisses, diagnosis.code);
  }

  function triggerNewRound() {
    stopSpeech();
    setSpokenProblemId(null);
    const nextRound = roundNumber + 1;
    const seed =
      WORLD_BASE_SEED[worldId] +
      nextRound * 7919 +
      band.length * 97 +
      secondaryFocus.length * 31 +
      progress.totalSessions * 3571 +
      progress.totalSolved * 131;
    const problems = generateWorldSession(worldId, band, {
      seed,
      weakTopics: getWeakTopicsForBand(progress, band),
      secondaryFocus,
      topicId: requestedTopic,
    });
    const nextTopicSnapshot: Record<string, number> = {};
    for (const topicId of worldTopicIds) {
      nextTopicSnapshot[topicId] =
        progress.topicMastery[masteryKey(band, topicId)]?.masteryPct ?? 0;
    }
    setRoundNumber(nextRound);
    setQueue(problems.map((problem) => ({ problem, isReview: false })));
    setStepIdx(0);
    setQState("idle");
    setMissCountOnCurrent(0);
    setHintTier(0);
    setLastDiagnosis(null);
    setShowSolvedWorking(false);
    setFormulaPeekOpen(false);
    setFirstTryWins(0);
    setRecycledCount(0);
    setComboStreak(0);
    setBestCombo(0);
    setInputFeedback({ status: "idle", nonce: 0 });
    setSheetOpen(false);
    setAttemptSeed(0);
    setSelectedChoiceId(null);
    setLastSubmittedChoiceId(null);
    setWrongChoiceIds([]);
    setStartWorldMastery(worldMastery);
    setStartTopicMastery(nextTopicSnapshot);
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
  const accuracyPct = Math.min(100, Math.round((firstTryWins / initialCount) * 100));
  const masteryBoost = Math.max(0, worldMastery - startWorldMastery);
  const worldStampUnlocked = progress.unlockedStamps.includes(`stamp:${worldId}:${band}`);
  const hardHatUnlocked = progress.unlockedStamps.includes("gear:hard-hat");
  const tabletBadgeUnlocked = progress.unlockedStamps.includes("gear:tablet-badge");

  const progressSegments: ProgressSegment[] = useMemo(
    () =>
      queue.map((item, idx) => ({
        key: `${item.problem.instanceId}-${idx}`,
        done:
          sessionDone || idx < stepIdx || (idx === stepIdx && qState === "solved"),
        current: !sessionDone && idx === stepIdx && qState !== "solved",
        isReview: item.isReview,
      })),
    [qState, queue, sessionDone, stepIdx],
  );

  const topicSummaries: RoundTopicSummary[] = useMemo(() => {
    const seen = new Map<string, string>();
    for (const item of queue) {
      if (!seen.has(item.problem.topicId)) {
        seen.set(item.problem.topicId, item.problem.topicLabel[lang]);
      }
    }
    return Array.from(seen.entries()).map(([topicId, label]) => {
      const startPct = startTopicMastery[topicId] ?? 0;
      const endPct =
        progress.topicMastery[masteryKey(band, topicId)]?.masteryPct ?? 0;
      return {
        topicId,
        label,
        startPct,
        endPct,
        deltaPct: Math.max(0, endPct - startPct),
      };
    });
  }, [band, lang, progress.topicMastery, queue, startTopicMastery]);

  const feedbackSheetStatus: FeedbackSheetStatus =
    qState === "solved"
      ? "correct"
      : qState === "showing-working"
        ? "showing-working"
        : "missed-once";

  const displayWorldTitle = getWorldTitleForUi(worldId, meta.title[lang], uiLang);
  const mathCue = getWorldMathCue(worldId, uiLang);
  const showHint = hintTier > 0;
  const activePrimer = useMemo(
    () => (currentProblem ? getConceptPrimer(currentProblem) : null),
    [currentProblem],
  );
  const speakingProblem =
    Boolean(currentProblem) && spokenProblemId === currentProblem?.instanceId;
  const autoReadActive = shouldAutoReadProblem(autoReadPref, audioEnabled, band);

  // Auto-read each new question aloud for P1-3 early readers (or any class when Auto-Read is On)
  useEffect(() => {
    if (!autoReadActive || !currentProblem || sessionDone || sheetOpen || cbtMode) {
      return;
    }
    const script = buildProblemSpeechScript(currentProblem, lang);
    const timer = window.setTimeout(() => {
      speakText(script, { uiLang });
    }, 220);
    return () => {
      window.clearTimeout(timer);
    };
  }, [autoReadActive, cbtMode, currentProblem, lang, sessionDone, sheetOpen, uiLang]);

  function handleToggleProblemSpeech() {
    if (!currentProblem) return;
    if (speakingProblem) {
      stopSpeech();
      setSpokenProblemId(null);
      return;
    }
    const id = currentProblem.instanceId;
    setSpokenProblemId(id);
    speakText(buildProblemSpeechScript(currentProblem, lang, { includeHint: showHint }), {
      uiLang,
      onEnd: () => setSpokenProblemId((cur) => (cur === id ? null : cur)),
    });
  }

  function handleChoiceTap(optId: string) {
    if (qState === "solved" || qState === "showing-working") return;
    if (wrongChoiceIds.includes(optId)) return;
    if (selectedChoiceId === optId) {
      handleAnswerSubmission(optId);
      return;
    }
    setSelectedChoiceId(optId);
  }

  // Desktop keyboard shortcuts: 1-4 / A-D select choices, H toggles Hint, F toggles Quick Rule,
  // Enter submits the selected choice or advances when FeedbackSheet is open.
  useEffect(() => {
    if (sessionDone || cbtMode || switcherOpen || conceptOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }

      if (sheetOpen && qState !== "idle") {
        if (e.key === "Enter") {
          e.preventDefault();
          if (qState === "missed-once") {
            setSheetOpen(false);
            setInputFeedback((prev) => ({ status: "idle", nonce: prev.nonce }));
          } else {
            advanceToNextStep();
          }
        }
        return;
      }

      if (!currentProblem || qState === "solved" || qState === "showing-working") return;

      const lower = e.key.toLowerCase();
      if (lower === "h") {
        e.preventDefault();
        setHintTier((prev) => (prev === 0 ? 1 : 0));
        return;
      }
      if (lower === "f" && activePrimer) {
        e.preventDefault();
        setFormulaPeekOpen((prev) => !prev);
        return;
      }

      if (currentProblem.interaction.kind === "choice") {
        const opts = currentProblem.interaction.options;
        const digitIdx = ["1", "2", "3", "4"].indexOf(e.key);
        const letterIdx = ["a", "b", "c", "d"].indexOf(lower);
        const idx = digitIdx !== -1 ? digitIdx : letterIdx;
        if (idx >= 0 && idx < opts.length) {
          const picked = opts[idx]!;
          if (!wrongChoiceIds.includes(picked.id)) {
            e.preventDefault();
            setSelectedChoiceId(picked.id);
          }
          return;
        }
        if (e.key === "Enter" && selectedChoiceId) {
          e.preventDefault();
          handleAnswerSubmission(selectedChoiceId);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activePrimer,
    cbtMode,
    conceptOpen,
    currentProblem,
    qState,
    selectedChoiceId,
    sessionDone,
    sheetOpen,
    switcherOpen,
    wrongChoiceIds,
  ]);

  const showStickyActionBar =
    !(worldId === "exam-hall" && cbtMode) &&
    !sessionDone &&
    Boolean(currentProblem) &&
    !sheetOpen &&
    qState !== "solved" &&
    qState !== "showing-working";

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`min-h-screen bg-canvas text-ink flex flex-col overflow-x-clip focus:outline-none ${
        sheetOpen && !sessionDone
          ? "pb-48"
          : showStickyActionBar
            ? "pb-28"
            : ""
      }`}
    >
      {/* Calm Duolingo Full-Focus Lesson Header */}
      <header className="sticky top-0 z-20 border-b-2 border-line bg-surface text-ink">
        <div className="mx-auto max-w-5xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2.5 sm:gap-4">
          <Link
            href="/"
            aria-label={copy.backToMap}
            className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl border-2 border-line bg-surface-soft text-ink px-2.5 sm:px-3.5 py-1.5 font-display font-extrabold text-sm inline-flex items-center justify-center gap-1.5 hover:border-line-strong hover:bg-danfo/20"
          >
            <CloseXIcon className="w-4 h-4" />
            <span className="hidden sm:inline truncate max-w-[140px]">
              {displayWorldTitle}
            </span>
          </Link>

          <div className="flex-1 min-w-0 max-w-xl">
            {worldId === "exam-hall" && cbtMode ? (
              <div className="text-center font-display font-extrabold text-sm sm:text-base truncate">
                {displayWorldTitle} · Timed CBT
              </div>
            ) : (
              <SessionProgressBar
                tone="light"
                contextLabel={`${displayWorldTitle} · ${bandMeta.short}`}
                segments={progressSegments}
                stepIdx={stepIdx}
                sessionDone={sessionDone}
                isFixItRound={Boolean(currentItem?.isReview && !sessionDone)}
                comboStreak={comboStreak}
                still={still}
              />
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="open-school-switcher"
              onClick={() => setSwitcherOpen(true)}
              className={`min-h-[44px] rounded-xl border-2 px-2.5 sm:px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
                isPrimary
                  ? "border-danfo-lip bg-danfo/25 text-ink hover:bg-danfo/45"
                  : "border-adire-lip bg-adire text-chalk hover:bg-ink"
              }`}
            >
              {bandMeta.short}
              {band === "sss" && secondaryFocus !== "all"
                ? ` · ${secondaryFocus === "further" ? "FM" : "Core"}`
                : ""}
            </button>

            <SettingsMenu tone="light" />
          </div>
        </div>
      </header>

      {/* Exam Hall Mode & Quick Level Switcher */}
      {worldId === "exam-hall" && (
        <div className="border-b-2 border-line bg-surface">
          <div className="mx-auto max-w-5xl px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Exam Hall mode"
              className="inline-flex rounded-xl border-2 border-line bg-surface-soft p-0.5 gap-0.5"
            >
              <button
                type="button"
                aria-pressed={!cbtMode}
                data-testid="exam-mode-practice"
                onClick={() => setCbtMode(false)}
                className={`min-h-[40px] rounded-lg px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
                  !cbtMode
                    ? "bg-danfo text-ink"
                    : "text-ink/75 hover:text-ink"
                }`}
              >
                {copy.practiceMode}
              </button>
              <button
                type="button"
                aria-pressed={cbtMode}
                data-testid="exam-mode-cbt"
                onClick={() => setCbtMode(true)}
                className={`min-h-[40px] rounded-lg px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
                  cbtMode
                    ? "bg-adire text-chalk"
                    : "text-ink/75 hover:text-ink"
                }`}
              >
                {copy.examCbtMode}
              </button>
            </div>

            <div
              role="group"
              aria-label="Exam class level"
              className="inline-flex rounded-xl border-2 border-line bg-surface-soft p-0.5 gap-0.5"
            >
              {CLASS_BANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={band === b}
                  onClick={() => setClassBand(b)}
                  className={`min-h-[38px] rounded-lg px-2.5 py-1 font-display font-extrabold text-xs cursor-pointer ${
                    band === b
                      ? "bg-ink text-danfo"
                      : "text-ink/70 hover:text-ink"
                  }`}
                >
                  {CLASS_BAND_META[b].short}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Session Body */}
      {worldId === "exam-hall" && cbtMode ? (
        <ExamCbtRunner
          band={band}
          secondaryFocus={secondaryFocus}
          progress={progress}
          lang={lang}
          uiLang={uiLang}
          still={still}
          onExitToPractice={() => setCbtMode(false)}
        />
      ) : (
        <div className="mx-auto max-w-3xl w-full flex-1 px-3 py-4 sm:px-6 sm:py-6 flex flex-col gap-4">
          <section className="flex flex-col gap-4 min-w-0">
            {sessionDone ? (
              <RoundScorecard
                worldId={worldId}
                worldTitle={displayWorldTitle}
                accentToken={WORLD_ACCENT_TOKEN[worldId]}
                bandShort={bandMeta.short}
                hostId={meta.hostId}
                hostName={hostPerson.name}
                pupilPerson={pupilPerson}
                uiLang={uiLang}
                contentLang={lang}
                roundNumber={roundNumber}
                accuracyPct={accuracyPct}
                firstTryWins={firstTryWins}
                initialCount={initialCount}
                bestCombo={bestCombo}
                recycledCount={recycledCount}
                streakDays={progress.streakDays}
                totalSolved={progress.totalSolved}
                worldMastery={worldMastery}
                worldMasteryBoost={masteryBoost}
                topicSummaries={topicSummaries}
                worldStampUnlocked={worldStampUnlocked}
                hardHatUnlocked={hardHatUnlocked}
                tabletBadgeUnlocked={tabletBadgeUnlocked}
                nextWorldTitle={getWorldTitleForUi(nextWorldMeta.id, nextWorldMeta.title[lang], uiLang)}
                nextWorldRoute={nextWorldMeta.route}
                nextReason={nextRec.reason}
                still={still}
                onPlayFreshRound={triggerNewRound}
              />
            ) : (
              currentProblem && (
                <>
                  <motion.div
                    key={currentProblem.instanceId}
                    initial={still ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={SPRINGS.panel}
                    data-testid="active-problem-card"
                    data-topic-id={currentProblem.topicId}
                    className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
                  >
                    {/* Subtle Topic + International Exam Crossover Metadata Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-adire/10 text-adire px-3 py-0.5 font-display font-extrabold text-xs">
                          {currentProblem.topicLabel[lang]}
                        </span>

                        {activePrimer && (
                          <span
                            data-testid="exam-crossover-pill"
                            className="rounded-full border border-line-strong bg-surface-soft text-ink/80 px-2.5 py-0.5 text-[11px] font-bold"
                          >
                            {activePrimer.examBadge}
                          </span>
                        )}

                        {requestedTopic && (
                          <Link
                            href={meta.route}
                            data-testid="focused-drill-badge"
                            className="rounded-full bg-leaf text-chalk px-2.5 py-0.5 text-xs font-extrabold hover:bg-ink hover:text-danfo"
                          >
                            Focused Drill · All Topics
                          </Link>
                        )}

                        {band === "sss" && (
                          <span
                            data-testid="problem-track-badge"
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                              currentProblem.track === "further"
                                ? "bg-ankara text-ink"
                                : "bg-danfo/30 text-ink"
                            }`}
                          >
                            {currentProblem.track === "further" ? "Further Maths" : "WAEC Core"}
                          </span>
                        )}

                        {currentItem.isReview && (
                          <span
                            data-testid="fix-it-round-pill"
                            className="rounded-full bg-laterite text-chalk px-2.5 py-0.5 text-[11px] font-extrabold"
                          >
                            {copy.fixItRound}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] font-bold text-ink/50">
                        {currentProblem.nerdcTag}
                      </span>
                    </div>

                    {/* Host Avatar + Speech Bubble + Read Aloud */}
                    <div className="flex items-start gap-3">
                      <AvatarBadge
                        who={meta.hostId}
                        size={52}
                        ring="ink"
                        bg={WORLD_ACCENT_TOKEN[worldId]}
                        mood={hostMood}
                        still={still}
                        className="shrink-0 mt-0.5"
                      />

                      <div className="flex-1 min-w-0 rounded-2xl border-2 border-line bg-surface-soft px-4 py-3.5 flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 flex flex-col gap-1">
                          <span className="text-xs font-extrabold text-adire">
                            {hostPerson.name}
                          </span>
                          <h2
                            ref={promptHeadingRef}
                            tabIndex={-1}
                            className="scroll-mt-32 font-display font-extrabold text-lg sm:text-xl leading-snug text-ink focus:outline-none"
                            data-testid="problem-prompt"
                          >
                            <MathText text={currentProblem.prompt[lang]} />
                          </h2>
                        </div>

                        <motion.button
                          type="button"
                          data-testid="listen-problem-btn"
                          aria-pressed={speakingProblem}
                          aria-label={speakingProblem ? "Stop reading question" : "Read question aloud"}
                          onClick={handleToggleProblemSpeech}
                          whileTap={still ? undefined : { scale: 0.94, y: 1 }}
                          transition={SPRINGS.snap}
                          className={`shrink-0 min-h-[44px] min-w-[44px] rounded-full border-2 border-b-4 px-3 py-1.5 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                            speakingProblem
                              ? "border-adire-lip bg-adire text-chalk"
                              : "border-danfo-lip bg-danfo text-ink hover:bg-ankara hover:border-ankara-lip"
                          }`}
                        >
                          <SpeakerIcon className="w-4 h-4" />
                          <span className="hidden sm:inline">
                            {speakingProblem ? copy.stopListeningLabel : copy.listenLabel}
                          </span>
                        </motion.button>
                      </div>
                    </div>

                    {/* Brilliant / Khan 1-Tap Inline Quick Rule & KaTeX Formula Peek */}
                    <AnimatePresence initial={false}>
                      {formulaPeekOpen && activePrimer && (
                        <motion.div
                          key="inline-formula-peek"
                          initial={still ? false : { opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={still ? undefined : { opacity: 0, y: -6 }}
                          transition={SPRINGS.panel}
                          data-testid="inline-formula-peek"
                          className="rounded-2xl border-2 border-adire-lip bg-adire/8 p-3.5 sm:p-4 flex flex-col gap-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-display font-extrabold text-xs text-adire">
                              Quick Rule · {activePrimer.title[lang]}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                data-testid="concept-guide-btn"
                                onClick={() => setConceptOpen(true)}
                                className="min-h-[36px] rounded-xl border-2 border-adire-lip bg-adire text-chalk px-3 py-1 text-xs font-extrabold cursor-pointer hover:bg-ink hover:text-danfo"
                              >
                                Worked Example
                              </button>
                              <button
                                type="button"
                                onClick={() => setFormulaPeekOpen(false)}
                                aria-label="Hide quick rule"
                                className="min-h-[36px] rounded-xl border border-line-strong bg-surface px-2.5 py-1 text-xs font-extrabold text-ink cursor-pointer hover:bg-danfo/25"
                              >
                                Hide
                              </button>
                            </div>
                          </div>

                          <div className="rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 text-center overflow-x-auto">
                            <MathFormula latex={activePrimer.formulaLatex} displayMode />
                          </div>

                          <p className="text-xs sm:text-sm font-bold text-ink/85 leading-snug">
                            <MathText text={activePrimer.bigIdea[lang]} />
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {mathCue && (
                      <p
                        data-testid="problem-lang-cue"
                        className="rounded-xl border border-danfo-lip bg-danfo/15 text-ink px-3 py-1.5 text-xs font-bold"
                      >
                        {copy.mathCueLabel}: {mathCue}
                      </p>
                    )}

                    {currentProblem.diagram && (
                      <VisualDiagram diagram={currentProblem.diagram} lang={lang} />
                    )}

                    {/* Interactive Answer Area */}
                    <div className="pt-1">
                      {currentProblem.interaction.kind === "naira-tray" && (
                        <NairaTrayInput
                          key={currentProblem.instanceId}
                          denominations={currentProblem.interaction.denominations}
                          lang={lang}
                          disabled={qState === "solved" || qState === "showing-working"}
                          still={still}
                          feedback={inputFeedback}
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
                          feedback={inputFeedback}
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
                          feedback={inputFeedback}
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
                          feedback={inputFeedback}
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
                          still={still}
                          feedback={inputFeedback}
                          onSubmit={handleAnswerSubmission}
                        />
                      )}

                      {currentProblem.interaction.kind === "choice" && (
                        <div
                          role="group"
                          aria-label="Choose an answer option"
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                          data-testid="manip-choice"
                        >
                          {currentProblem.interaction.options.map((opt, oIdx) => (
                            <ChoiceOptionButton
                              key={opt.id}
                              optionId={opt.id}
                              index={oIdx}
                              text={opt.text[lang]}
                              disabled={qState === "solved" || qState === "showing-working"}
                              still={still}
                              feedback={inputFeedback}
                              isPendingSelected={selectedChoiceId === opt.id}
                              isLastSelected={lastSubmittedChoiceId === opt.id}
                              wasTriedWrong={wrongChoiceIds.includes(opt.id)}
                              onSelect={handleChoiceTap}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 3-Tier Graduated Hint Ladder */}
                    <AnimatePresence initial={false}>
                      {showHint && qState !== "showing-working" && qState !== "solved" && (
                        <motion.div
                          key="hint-drawer"
                          id="session-hint-box"
                          initial={still ? false : { opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={still ? undefined : { opacity: 0, y: -6 }}
                          transition={SPRINGS.panel}
                          data-testid="hint-box"
                          className="rounded-2xl border-2 border-danfo-lip bg-danfo/20 text-ink p-4 flex flex-col gap-2.5 text-sm font-bold"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-ink/75">
                              {copy.hintPrefix} {hintTier} / 3
                            </span>
                            {hintTier < 3 && (
                              <button
                                type="button"
                                data-testid="hint-next-tier-btn"
                                onClick={() =>
                                  setHintTier((prev) =>
                                    prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3,
                                  )
                                }
                                className="min-h-[36px] rounded-xl border-2 border-line-strong bg-surface text-ink px-3 py-1 text-xs font-extrabold cursor-pointer hover:bg-danfo"
                              >
                                {copy.nextHint} &rarr;
                              </button>
                            )}
                          </div>

                          <p>
                            <MathText text={currentProblem.hint[lang]} />
                          </p>

                          {hintTier >= 2 && currentProblem.workingSteps[lang][0] && (
                            <div className="rounded-xl border border-line-strong bg-surface px-3 py-2 text-xs sm:text-sm">
                              <span className="text-[11px] font-extrabold text-adire block mb-0.5">
                                Step 1 Setup
                              </span>
                              <MathText text={currentProblem.workingSteps[lang][0]} />
                            </div>
                          )}

                          {hintTier >= 3 && activePrimer && (
                            <div className="rounded-xl border border-line-strong bg-surface px-3 py-2 flex flex-col gap-1">
                              <span className="text-[11px] font-extrabold text-leaf">
                                Key Formula / Rule
                              </span>
                              <MathFormula latex={activePrimer.formulaLatex} />
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <ScratchpadDrawer
                    open={scratchpadOpen}
                    title={copy.scratchpad}
                    onClose={() => setScratchpadOpen(false)}
                  />

                  {activePrimer && (
                    <ConceptPrimerModal
                      open={conceptOpen}
                      primer={activePrimer}
                      lang={lang}
                      uiLang={uiLang}
                      still={still}
                      onClose={() => setConceptOpen(false)}
                    />
                  )}

                  <FeedbackSheet
                    open={sheetOpen && qState !== "idle"}
                    status={feedbackSheetStatus}
                    feedbackKey={`${currentProblem.instanceId}-${qState}-${attemptSeed}`}
                    hostId={meta.hostId}
                    hostName={hostPerson.name}
                    pupilPerson={pupilPerson}
                    uiLang={uiLang}
                    contentLang={lang}
                    seed={
                      WORLD_BASE_SEED[worldId] +
                      roundNumber * 31 +
                      stepIdx * 13 +
                      attemptSeed
                    }
                    comboStreak={comboStreak}
                    displayAnswer={currentProblem.displayAnswer}
                    workingSteps={currentProblem.workingSteps[lang]}
                    problemHint={currentProblem.hint[lang]}
                    diagnosis={
                      lastDiagnosis
                        ? {
                            label: lastDiagnosis.label[lang],
                            explanation: lastDiagnosis.explanation[lang],
                            tip: lastDiagnosis.tip[lang],
                          }
                        : null
                    }
                    showWorking={showSolvedWorking}
                    isLastStep={stepIdx + 1 >= queue.length}
                    still={still}
                    onToggleWorking={() => setShowSolvedWorking((prev) => !prev)}
                    onShowWorking={() => recycleCurrentMistake(missCountOnCurrent + 1)}
                    onTryAgain={() => {
                      setSheetOpen(false);
                      setInputFeedback((prev) => ({ status: "idle", nonce: prev.nonce }));
                    }}
                    onContinue={advanceToNextStep}
                  />
                </>
              )
            )}
          </section>

          {/* Compact Companion & Mastery Strip (centered below active card so 100% of focus stays on the problem) */}
          <aside className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface overflow-hidden flex flex-col sm:flex-row sm:items-stretch">
            <div
              className={`px-4 pt-3 pb-0 sm:py-2 flex items-end justify-center gap-2 shrink-0 ${STAGE_BG[worldId]}`}
              data-testid="session-cast-stage"
            >
              <Avatar
                who={meta.hostId}
                pose={hostPose}
                mood={hostMood}
                height={112}
                className="h-[112px] w-auto"
                still={still}
              />
              <Avatar
                person={pupilPerson}
                pose={pupilPose}
                mood={pupilMood}
                height={bandMeta.avatarSize === "adult" ? 108 : 94}
                className={
                  bandMeta.avatarSize === "adult"
                    ? "h-[108px] w-auto"
                    : "h-[94px] w-auto"
                }
                still={still}
              />
            </div>

            <div className="flex-1 min-w-0 p-3.5 flex flex-col justify-between gap-2.5 border-t-2 sm:border-t-0 sm:border-l-2 border-line">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-xs text-adire">
                    {hostPerson.name} · Study Coach
                  </div>
                  <p className="text-xs font-bold text-ink/85 leading-snug mt-0.5">
                    {sessionDone ? (
                      <span>{getCastLine(meta.hostId, "sessionDone", uiLang, roundNumber)}</span>
                    ) : qState === "solved" && currentProblem ? (
                      <span>
                        {getCastLine(
                          meta.hostId,
                          comboStreak >= 3 ? "streak" : "right",
                          uiLang,
                          attemptSeed,
                        )}
                      </span>
                    ) : qState === "missed-once" && currentProblem ? (
                      <span>{getCastLine(meta.hostId, "wrong", uiLang, attemptSeed)}</span>
                    ) : qState === "showing-working" && currentProblem ? (
                      <span>
                        {lang === "pcm"
                          ? `${hostPerson.name}: Follow the working; Fix-it round question dey wait.`
                          : `${hostPerson.name}: Follow the working; a Fix-it round variant awaits.`}
                      </span>
                    ) : (
                      <span>{getCastLine(meta.hostId, "greeting", uiLang, roundNumber)}</span>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="session-hear-host-btn"
                  aria-label={`Hear ${hostPerson.name} speak`}
                  onClick={() => {
                    const activeKind = sessionDone
                      ? "sessionDone"
                      : qState === "solved"
                        ? comboStreak >= 3
                          ? "streak"
                          : "right"
                        : qState === "missed-once" || qState === "showing-working"
                          ? "wrong"
                          : "greeting";
                    const activeSeed =
                      activeKind === "greeting" || activeKind === "sessionDone"
                        ? roundNumber
                        : attemptSeed;
                    speakCastLine(meta.hostId, activeKind, uiLang, activeSeed);
                  }}
                  className="shrink-0 min-h-[38px] rounded-full border-2 border-line-strong bg-surface-soft text-ink px-3 py-1 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-danfo/30"
                >
                  <SpeakerIcon className="w-3.5 h-3.5" />
                  <span>{copy.listenLabel}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-surface-soft px-2.5 py-1.5">
                  <div className="text-ink/60 font-bold text-[11px]">Streak</div>
                  <div className="font-display font-black text-sm">{progress.streakDays}d</div>
                </div>
                <div className="rounded-xl bg-surface-soft px-2.5 py-1.5">
                  <div className="text-ink/60 font-bold text-[11px]">Topic</div>
                  <div className="font-display font-black text-sm">{currentTopicMastery}%</div>
                </div>
                <div className="rounded-xl bg-surface-soft px-2.5 py-1.5">
                  <div className="text-ink/60 font-bold text-[11px]">World</div>
                  <div className="font-display font-black text-sm">{worldMastery}%</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Sticky Bottom Lesson Action Bar (Duolingo + Brilliant Hybrid) */}
      {showStickyActionBar && currentProblem && (
        <div
          data-testid="lesson-bottom-bar"
          className="fixed bottom-0 inset-x-0 z-20 border-t-2 border-line bg-surface px-3 py-2.5 sm:px-6"
        >
          <div className="mx-auto max-w-3xl flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <motion.button
                type="button"
                data-testid="hint-toggle-btn"
                aria-expanded={showHint}
                aria-controls="session-hint-box"
                onClick={() => setHintTier((prev) => (prev === 0 ? 1 : 0))}
                whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                transition={SPRINGS.snap}
                className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                  showHint
                    ? "border-danfo-lip bg-danfo text-ink"
                    : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
                }`}
              >
                <HintBulbIcon className="w-3.5 h-3.5" />
                <span>{showHint ? copy.hideHint : copy.showHint}</span>
              </motion.button>

              {activePrimer && (
                <motion.button
                  type="button"
                  data-testid="quick-rule-btn"
                  aria-expanded={formulaPeekOpen}
                  onClick={() => setFormulaPeekOpen((prev) => !prev)}
                  whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                  transition={SPRINGS.snap}
                  className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                    formulaPeekOpen
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-adire/12"
                  }`}
                >
                  <span>Quick Rule</span>
                </motion.button>
              )}

              {activePrimer && !formulaPeekOpen && (
                <motion.button
                  type="button"
                  data-testid="concept-guide-btn"
                  onClick={() => setConceptOpen(true)}
                  whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                  transition={SPRINGS.snap}
                  className="hidden sm:inline-flex min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-3 py-1.5 text-xs font-extrabold items-center gap-1.5 cursor-pointer hover:bg-ink hover:text-danfo"
                >
                  <span>{copy.conceptGuide}</span>
                </motion.button>
              )}

              <motion.button
                type="button"
                data-testid="scratchpad-toggle-btn"
                aria-pressed={scratchpadOpen}
                onClick={() => setScratchpadOpen((prev) => !prev)}
                whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                transition={SPRINGS.snap}
                className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                  scratchpadOpen
                    ? "border-ink-lip bg-ink text-danfo"
                    : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
                }`}
              >
                <span>{copy.scratchpad}</span>
              </motion.button>

              {qState === "missed-once" && (
                <motion.button
                  type="button"
                  onClick={() => recycleCurrentMistake(missCountOnCurrent + 1)}
                  whileTap={still ? undefined : { scale: 0.96, y: 1 }}
                  transition={SPRINGS.snap}
                  data-testid="show-working-btn"
                  className="min-h-[44px] rounded-xl border-2 border-ankara-lip border-b-4 bg-ankara text-ink px-3.5 py-1.5 text-xs font-extrabold cursor-pointer hover:bg-ink hover:text-danfo"
                >
                  {copy.showWorking}
                </motion.button>
              )}
            </div>

            {currentProblem.interaction.kind === "choice" && (
              <div className="flex items-center gap-2.5 ml-auto">
                <span className="hidden md:inline font-mono text-[11px] font-bold text-ink/50">
                  Keys: 1–4 · H · F · Enter
                </span>
                <motion.button
                  type="button"
                  data-testid="check-choice-btn"
                  disabled={!selectedChoiceId}
                  onClick={() => {
                    if (selectedChoiceId) {
                      handleAnswerSubmission(selectedChoiceId);
                    }
                  }}
                  whileTap={still || !selectedChoiceId ? undefined : { scale: 0.96, y: 1 }}
                  transition={SPRINGS.snap}
                  className={`min-h-[46px] min-w-[136px] rounded-2xl border-2 border-b-4 px-5 py-2 font-display font-extrabold text-sm sm:text-base cursor-pointer ${
                    selectedChoiceId
                      ? "border-leaf-lip bg-leaf text-chalk hover:bg-adire hover:border-adire-lip"
                      : "border-line border-b-line-strong bg-surface-soft text-ink/45 cursor-not-allowed"
                  }`}
                >
                  {lang === "pcm" ? "Check Am" : "Check Answer"}
                </motion.button>
              </div>
            )}
          </div>
        </div>
      )}

      <SchoolSwitcherModal
        open={switcherOpen}
        currentBand={band}
        currentFocus={secondaryFocus}
        onClose={() => setSwitcherOpen(false)}
        onSelect={handleSchoolSelect}
      />
    </main>
  );
}
