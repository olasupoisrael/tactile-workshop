// src/components/pods/PodChallengeRunner.tsx
// Blind Study Pod challenge runner + unlocked "Who Cracked What" breakdown:
// - Pre-start anti-peeking gate (shows how many friends finished without scores)
// - Blind solve using SabiMaths interactive manipulatives + Scratchpad + Listen
// - Post-submit Peer-First breakdown: Pod Scoreboard, Question-by-Question
//   "Who Cracked What" with 1-tap "Ask [Solver] on WhatsApp", and collapsible
//   ChalkboardWorking safety-net steps.
"use client";

import { ReportQuestionButton } from "@/components/feedback/ReportQuestionButton";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AccountAuthModal } from "@/components/auth/AccountAuthModal";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { MathText } from "@/components/math/MathText";
import { ChalkboardWorking } from "@/components/past-questions/BoardWorkingView";
import { ScratchpadDrawer } from "@/components/session/ScratchpadDrawer";
import { checkProblemAnswer } from "@/lib/curriculum";
import { resolveTopicLink } from "@/lib/class-practice/resolve-topic";
import { getLoadedSyllabus, subscribeSyllabi } from "@/lib/class-practice/syllabus/load";
import { useLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import { buildWhatsAppUrl } from "@/lib/progress-share";
import { CLASS_BAND_META, formatSecondaryFocusLabel, recordAttemptOutcome } from "@/lib/progress-storage";
import { sanitizeNickname, savePupilDraft, usePupilDraft, usePupilPerson } from "@/lib/pupil-storage";
import { useRegionPack } from "@/lib/region-packs";
import { buildProblemSpeechScript, speakText, stopSpeech } from "@/lib/speech-prefs";
import { useAuthSession } from "@/lib/supabase-auth";
import {
  buildPodQuestionHelpWhatsAppText,
  buildPodScoreboardWhatsAppText,
  computePodWeakTopics,
  computeQuestionBreakdown,
  fetchPodChallengeResults,
  generatePodQuestions,
  loadPodChallengeSyllabus,
  podChallengeSyllabus,
  generatePodUnlockToken,
  loadLocalPodAttempt,
  describePodScope,
  resolvePodChallengeFocus,
  sanitizePodAlias,
  saveLocalPodAttempt,
  submitPodAttempt,
  type LocalPodAttempt,
  type PodChallengeSummary,
  type PodSubmission,
} from "@/lib/study-pods";

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function PodChallengeRunner({
  podName,
  podCode,
  challenge,
  onBackToPod,
  onRematchTopic,
}: {
  podName: string;
  podCode: string;
  challenge: PodChallengeSummary;
  onBackToPod: () => void;
  onRematchTopic: (topicId: string) => void;
}) {
  const lang = useLanguage();
  const motionEnabled = useMotionEnabled();
  const still = !motionEnabled;
  const region = useRegionPack();
  const pupilDraft = usePupilDraft();
  const pupilPerson = usePupilPerson();
  const authSession = useAuthSession();
  const aliasInputId = useId();

  // A class challenge needs that one class's syllabus, downloaded on demand.
  const needSyllabus = podChallengeSyllabus(challenge);
  const syllabus = useSyncExternalStore(
    subscribeSyllabi,
    () => (needSyllabus ? getLoadedSyllabus(needSyllabus.level, needSyllabus.track) : null),
    () => undefined,
  );
  const [syllabusFailed, setSyllabusFailed] = useState(false);
  const [syllabusTry, setSyllabusTry] = useState(0);
  useEffect(() => {
    let cancelled = false;
    loadPodChallengeSyllabus(challenge).catch(() => {
      if (!cancelled) setSyllabusFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [challenge, syllabusTry]);
  const questionsReady = syllabus !== undefined;

  const questions = useMemo(
    () => (questionsReady ? generatePodQuestions(challenge, region.id) : []),
    // questionsReady flips once the class download arrives; then the questions are made.
    [challenge, region.id, questionsReady],
  );

  const [alias, setAlias] = useState(() => {
    const candidate = pupilPerson.name?.trim() ?? "";
    if (!candidate || candidate === "Learner" || candidate === "Pupil") return "";
    return candidate.slice(0, 24);
  });
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  const [secondsLeft, setSecondsLeft] = useState(challenge.timer_minutes * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [scratchOpen, setScratchOpen] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [localAttempt, setLocalAttempt] = useState<LocalPodAttempt | null>(null);
  const [submissions, setSubmissions] = useState<PodSubmission[]>([]);
  const [lockedPreview, setLockedPreview] = useState<{
    count: number;
    aliases: string[];
  }>({
    count: challenge.submission_count ?? 0,
    aliases: challenge.submitted_aliases ?? [],
  });
  const [syncState, setSyncState] = useState<"idle" | "syncing" | "synced" | "offline">("idle");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [openStepsByIdx, setOpenStepsByIdx] = useState<Record<number, boolean>>({});
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const recordedRef = useRef(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/pods?code=${encodeURIComponent(podCode)}&c=${encodeURIComponent(challenge.id)}`
      : `/pods?code=${encodeURIComponent(podCode)}&c=${encodeURIComponent(challenge.id)}`;

  const trimmedAlias = alias.trim().slice(0, 24);
  const cleanAlias = sanitizePodAlias(alias);

  // Sync results / anti-peeking count on mount & whenever alias confirms lock
  useEffect(() => {
    let active = true;
    async function load() {
      const saved =
        trimmedAlias.length >= 2 ? loadLocalPodAttempt(challenge.id, trimmedAlias) : null;
      const res = await fetchPodChallengeResults({
        challengeId: challenge.id,
        viewerAlias: trimmedAlias,
        unlockToken: saved?.unlockToken,
      });
      if (!active) return;
      setLocalAttempt(saved);
      if (!res.ok) return;
      if (res.unlocked) {
        setSubmissions(res.submissions);
        setLockedPreview({ count: res.submission_count, aliases: res.submitted_aliases });
      } else {
        setLockedPreview({ count: res.submission_count, aliases: res.submitted_aliases });
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [challenge.id, trimmedAlias]);

  // Timer tick while actively solving
  useEffect(() => {
    if (!started || localAttempt) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (challenge.timer_minutes > 0) {
        setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, localAttempt, challenge.timer_minutes]);

  async function syncAttemptToCloud(attempt: LocalPodAttempt) {
    setSyncState("syncing");
    setSyncError(null);
    const res = await submitPodAttempt({
      challengeId: attempt.challengeId,
      memberAlias: attempt.memberAlias,
      score: attempt.score,
      total: attempt.total,
      durationSec: attempt.durationSec,
      perQuestionResults: attempt.perQuestionResults,
      weakTopics: attempt.weakTopics,
      receiptCode: attempt.receiptCode,
      unlockToken: attempt.unlockToken,
    });
    if (res.ok) {
      const updated = {
        ...attempt,
        unlockToken: res.unlockToken || attempt.unlockToken,
        syncPending: false,
      };
      saveLocalPodAttempt(updated);
      setLocalAttempt(updated);
      setSubmissions(res.submissions);
      setSyncState("synced");
    } else {
      setSyncState("offline");
      setSyncError(res.error);
    }
  }

  function finishChallenge() {
    if (recordedRef.current || localAttempt) return;
    recordedRef.current = true;
    stopSpeech();

    const perQuestionResults: boolean[] = [];
    const weakSet = new Set<string>();
    let score = 0;

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]!;
      const ans = answers[i];
      const ok = ans !== undefined && checkProblemAnswer(q, ans);
      perQuestionResults.push(ok);
      if (ok) {
        score += 1;
      } else {
        weakSet.add(q.topicLabel.en);
      }
      recordAttemptOutcome({
        worldId: q.worldId,
        band: q.band,
        topicId: q.topicId,
        solvedFirstTry: ok,
        solvedEventually: ok,
      });
    }

    const receiptCode = `POD-${podCode.slice(-4)}-${challenge.seed}-${cleanAlias.slice(0, 6).toUpperCase()}`;
    const attempt: LocalPodAttempt = {
      challengeId: challenge.id,
      podCode,
      memberAlias: cleanAlias,
      unlockToken: generatePodUnlockToken(),
      score,
      total: questions.length,
      durationSec: elapsedSeconds,
      perQuestionResults,
      weakTopics: [...weakSet],
      receiptCode,
      submittedAt: new Date().toISOString(),
      syncPending: true,
    };
    saveLocalPodAttempt(attempt);
    setLocalAttempt(attempt);
    setConfirmSubmitOpen(false);
    void syncAttemptToCloud(attempt);
  }

  useEffect(() => {
    if (started && challenge.timer_minutes > 0 && secondsLeft === 0 && !localAttempt) {
      finishChallenge();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, secondsLeft, challenge.timer_minutes, localAttempt]);

  async function refreshResults() {
    setRefreshing(true);
    const res = await fetchPodChallengeResults({
      challengeId: challenge.id,
      viewerAlias: cleanAlias,
      unlockToken: localAttempt?.unlockToken,
    });
    setRefreshing(false);
    if (res.ok && res.unlocked) {
      setSubmissions(res.submissions);
      setLockedPreview({ count: res.submission_count, aliases: res.submitted_aliases });
    }
  }

  // Ensure the viewer's own local attempt always appears even if offline
  const effectiveSubmissions = useMemo<PodSubmission[]>(() => {
    if (!localAttempt) return submissions;
    const exists = submissions.some(
      (s) => s.member_alias.trim().toLowerCase() === localAttempt.memberAlias.trim().toLowerCase(),
    );
    if (exists) return submissions;
    const localRow: PodSubmission = {
      id: "local-self",
      member_alias: localAttempt.memberAlias,
      score: localAttempt.score,
      total: localAttempt.total,
      duration_sec: localAttempt.durationSec,
      per_question_results: localAttempt.perQuestionResults,
      weak_topics: localAttempt.weakTopics,
      receipt_code: localAttempt.receiptCode,
      submitted_at: localAttempt.submittedAt,
    };
    return [...submissions, localRow].sort((a, b) =>
      b.score !== a.score ? b.score - a.score : a.duration_sec - b.duration_sec,
    );
  }, [localAttempt, submissions]);

  const breakdown = useMemo(
    () =>
      localAttempt
        ? computeQuestionBreakdown(questions, effectiveSubmissions, localAttempt.memberAlias)
        : [],
    [localAttempt, questions, effectiveSubmissions],
  );

  const podWeakTopics = useMemo(
    () => (localAttempt ? computePodWeakTopics(questions, effectiveSubmissions) : []),
    [localAttempt, questions, effectiveSubmissions],
  );

  const current = questions[idx];
  const answeredCount = Object.keys(answers).length;
  const challengeFocus = resolvePodChallengeFocus(challenge);

  function setNumericDraft(val: number | null) {
    setAnswers((prev) => {
      if (val === null) {
        const next = { ...prev };
        delete next[idx];
        return next;
      }
      return { ...prev, [idx]: val };
    });
  }

  // ---------------- VIEW 1: Post-submit Unlocked "Who Cracked What" Board ----------------
  if (localAttempt) {
    const scoreBoardWa = buildWhatsAppUrl(
      buildPodScoreboardWhatsAppText({
        podName,
        challengeTitle: challenge.title,
        submissions: effectiveSubmissions,
        shareUrl,
      }),
    );

    return (
      <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            data-testid="pod-back-to-home"
            onClick={onBackToPod}
            className="min-h-[44px] rounded-xl border-2 border-line bg-surface px-3.5 py-1.5 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20"
          >
            ← Back to {podName}
          </button>
          <span className="rounded-full border border-adire-lip bg-adire/10 text-adire px-3 py-1 font-mono text-xs font-bold">
            {podCode} · Unlocked
          </span>
        </div>

        {/* Challenge Summary & Scoreboard */}
        <section
          data-testid="pod-scoreboard-card"
          className="rounded-2xl border-2 border-leaf-lip border-b-4 bg-surface p-4 sm:p-5 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-leaf/15 text-leaf px-3 py-0.5 text-xs font-extrabold">
                Challenge Submitted · {localAttempt.score}/{localAttempt.total} (
                {formatClock(localAttempt.durationSec)})
              </span>
              <h1 className="font-display font-black text-xl sm:text-2xl mt-1 text-ink">
                {challenge.title}
              </h1>
              <p className="text-xs text-ink/70 mt-0.5">
                {describePodScope(challenge)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="pod-refresh-results-btn"
                onClick={() => void refreshResults()}
                disabled={refreshing}
                className="min-h-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft px-3.5 py-2 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/25"
              >
                {refreshing ? "Refreshing..." : "Refresh Scores"}
              </button>
              <a
                href={scoreBoardWa}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="pod-share-scoreboard-wa"
                className="min-h-[44px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-3.5 py-2 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-ink"
              >
                Share Scoreboard on WhatsApp
              </a>
            </div>
          </div>

          {localAttempt.syncPending && (
            <div className="rounded-xl border-2 border-danfo-lip bg-danfo/20 px-3 py-2 flex flex-col gap-2 text-xs font-bold text-ink">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {syncState === "syncing"
                    ? "Syncing your score to the group..."
                    : syncError ||
                      "Saved locally — tap Sync to upload your score to your friends."}
                </span>
                <button
                  type="button"
                  onClick={() => void syncAttemptToCloud(localAttempt)}
                  className="min-h-[36px] rounded-lg bg-adire text-chalk px-3 py-1 font-display font-extrabold text-xs cursor-pointer"
                >
                  Sync to group
                </button>
              </div>
              {syncError && /already submitted/i.test(syncError) && (
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-danfo-lip">
                  <label htmlFor={`${aliasInputId}-rename`} className="text-[11px] font-extrabold">
                    Change alias:
                  </label>
                  <input
                    id={`${aliasInputId}-rename`}
                    name="pod-member-alias-rename"
                    type="text"
                    maxLength={24}
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    className="min-h-[36px] rounded-lg border border-line-strong bg-surface px-2.5 py-1 font-bold text-xs"
                  />
                  <button
                    type="button"
                    disabled={trimmedAlias.length < 2}
                    onClick={() => {
                      const nextAttempt: LocalPodAttempt = {
                        ...localAttempt,
                        memberAlias: sanitizePodAlias(alias),
                        unlockToken: localAttempt.unlockToken || generatePodUnlockToken(),
                      };
                      saveLocalPodAttempt(nextAttempt);
                      setLocalAttempt(nextAttempt);
                      void syncAttemptToCloud(nextAttempt);
                    }}
                    className="min-h-[36px] rounded-lg bg-leaf text-chalk px-3 py-1 font-display font-extrabold text-xs cursor-pointer disabled:opacity-50"
                  >
                    Sync with New Name
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Ranked Leaderboard */}
          <div className="flex flex-col gap-2">
            <h2 className="font-display font-extrabold text-sm text-ink">
              Group Leaderboard ({effectiveSubmissions.length} finished)
            </h2>
            <ul className="flex flex-col gap-1.5">
              {effectiveSubmissions.map((sub, rank) => {
                const isMe =
                  sub.member_alias.trim().toLowerCase() ===
                  localAttempt.memberAlias.trim().toLowerCase();
                return (
                  <li
                    key={`${sub.id}-${rank}`}
                    data-testid={`pod-rank-row-${rank}`}
                    className={`min-h-[48px] rounded-xl border-2 px-3 py-2 flex items-center justify-between gap-2 ${
                      isMe
                        ? "border-danfo-lip bg-danfo/20 text-ink"
                        : "border-line bg-surface-soft text-ink"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-adire text-chalk font-mono text-xs font-extrabold inline-flex items-center justify-center shrink-0">
                        #{rank + 1}
                      </span>
                      <span className="font-display font-extrabold text-sm truncate">
                        {sub.member_alias}
                        {isMe ? " (You)" : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono text-xs font-bold">
                      <span className="rounded-lg bg-leaf/15 text-leaf px-2 py-0.5">
                        {sub.score}/{sub.total}
                      </span>
                      <span className="text-ink/70">{formatClock(sub.duration_sec)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {!authSession && (
            <div className="rounded-xl border border-adire-lip/40 bg-adire/5 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink/80">
                Save your streak and mastery across devices with a free account.
              </span>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="min-h-[40px] rounded-xl bg-adire text-chalk px-3 py-1 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
              >
                Create Free Account
              </button>
            </div>
          )}
        </section>

        {/* "Who Cracked What" Breakdown (Peer-First Option A) */}
        <section
          aria-label="Question breakdown"
          data-testid="pod-who-cracked-section"
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-0.5">
            <h2 className="font-display font-black text-lg sm:text-xl text-ink">
              Who Cracked What
            </h2>
            <p className="text-xs text-ink/70">
              Ask a friend who cracked a question to snap their paper working or send a voice note in your WhatsApp group — or open the SabiMaths board steps below if everyone got stuck.
            </p>
          </div>

          {breakdown.map((row) => {
            const qNum = row.index + 1;
            const stepsOpen = Boolean(openStepsByIdx[row.index]);
            const waHelpUrl = buildWhatsAppUrl(
              buildPodQuestionHelpWhatsAppText({
                podName,
                challengeTitle: challenge.title,
                questionNumber: qNum,
                promptText: row.problem.prompt[lang],
                solvedBy: row.solvedBy,
                totalAttempts: effectiveSubmissions.length,
                shareUrl,
              }),
            );

            return (
              <article
                key={row.problem.instanceId}
                data-testid={`pod-breakdown-q${qNum}`}
                className={`rounded-2xl border-2 border-b-4 bg-surface p-4 flex flex-col gap-3 ${
                  row.isHardest ? "border-laterite-lip" : "border-line border-b-line-strong"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-lg bg-adire text-chalk px-2.5 py-0.5 font-mono text-xs font-extrabold">
                      Q{qNum}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                        row.viewerCorrect ? "bg-leaf/15 text-leaf" : "bg-laterite/15 text-laterite"
                      }`}
                    >
                      {row.viewerCorrect ? "You solved" : "You missed"}
                    </span>
                    <span className="rounded-full bg-surface-soft border border-line px-2.5 py-0.5 text-xs font-bold text-ink/75">
                      {row.solvedBy.length}/{effectiveSubmissions.length} cracked ({row.solveRatePct}%)
                    </span>
                    {row.isHardest && (
                      <span
                        data-testid="pod-hardest-badge"
                        className="rounded-full bg-laterite text-chalk px-2.5 py-0.5 text-xs font-extrabold"
                      >
                        Hardest Question
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-display font-extrabold text-sm sm:text-base text-ink">
                  <MathText text={row.problem.prompt[lang]} />
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-leaf/10 border border-leaf-lip/40 px-3 py-2">
                    <span className="font-extrabold text-leaf block">Cracked by</span>
                    <span className="font-bold text-ink">
                      {row.solvedBy.length > 0 ? row.solvedBy.join(", ") : "Nobody yet"}
                    </span>
                  </div>
                  <div className="rounded-xl bg-laterite/10 border border-laterite-lip/40 px-3 py-2">
                    <span className="font-extrabold text-laterite block">Missed by</span>
                    <span className="font-bold text-ink">
                      {row.missedBy.length > 0 ? row.missedBy.join(", ") : "Everyone cracked it"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={waHelpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`pod-ask-wa-q${qNum}`}
                    className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3.5 py-2 font-display font-extrabold text-xs inline-flex items-center justify-center ${
                      !row.viewerCorrect
                        ? "border-leaf-lip bg-leaf text-chalk hover:bg-ink"
                        : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                    }`}
                  >
                    {row.solvedBy.length > 0
                      ? `Ask ${row.solvedBy[0]} on WhatsApp →`
                      : `Discuss Q${qNum} on WhatsApp →`}
                  </a>

                  <button
                    type="button"
                    aria-expanded={stepsOpen}
                    data-testid={`pod-toggle-steps-q${qNum}`}
                    onClick={() =>
                      setOpenStepsByIdx((prev) => ({ ...prev, [row.index]: !prev[row.index] }))
                    }
                    className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3.5 py-2 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20"
                  >
                    {stepsOpen
                      ? "Hide SabiMaths board steps"
                      : row.viewerCorrect
                        ? "Check SabiMaths board steps"
                        : "Still stuck? Check SabiMaths steps"}
                  </button>
                </div>

                {stepsOpen && (
                  <ChalkboardWorking
                    testId={`pod-chalkboard-q${qNum}`}
                    title={`On the board · Q${qNum}`}
                    promptText={row.problem.prompt[lang]}
                    steps={row.problem.workingSteps[lang]}
                    answer={row.problem.displayAnswer}
                    board={row.problem.board}
                    highlightLastStep
                  />
                )}
              </article>
            );
          })}
        </section>

        {/* Pod Weak Topics + Rematch */}
        {podWeakTopics.length > 0 && (
          <section
            data-testid="pod-weak-topics"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-extrabold text-base text-ink">
                What Your Group Needs to Practise Next
              </h2>
              <button
                type="button"
                data-testid="pod-rematch-weakest-btn"
                onClick={() => onRematchTopic(podWeakTopics[0]!.topicId)}
                className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
              >
                Set Rematch on Weakest Topic →
              </button>
            </div>
            <ul className="flex flex-col gap-1.5">
              {podWeakTopics.map((wt) => (
                <li
                  key={wt.topicId}
                  className="rounded-xl border border-line bg-surface-soft px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="font-display font-extrabold text-sm text-ink block">
                      {wt.label}
                    </span>
                    <span className="text-xs text-ink/70">
                      Missed {wt.missCount} time{wt.missCount === 1 ? "" : "s"} in this group
                    </span>
                  </div>
                  <Link
                    href={resolveTopicLink(wt.topicId, wt.worldId, wt.band, lang).href}
                    className="min-h-[44px] rounded-xl border border-adire-lip bg-surface px-3 py-2 font-display font-extrabold text-xs text-adire inline-flex items-center hover:bg-danfo/20"
                  >
                    Drill topic →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {authModalOpen && (
          <AccountAuthModal
            open={authModalOpen}
            defaultTab="signup"
            onClose={() => setAuthModalOpen(false)}
          />
        )}
      </div>
    );
  }

  // ---------------- VIEW 2: Pre-Start Anti-Peeking Entry Gate ----------------
  if (!started) {
    return (
      <div className="mx-auto max-w-xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        <button
          type="button"
          onClick={onBackToPod}
          className="self-start min-h-[44px] rounded-xl border-2 border-line bg-surface px-3.5 py-1.5 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20"
        >
          ← Back to {podName}
        </button>

        <section
          data-testid="pod-blind-entry-gate"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-adire text-chalk px-3 py-0.5 font-mono text-xs font-extrabold">
              {podCode}
            </span>
            <span className="rounded-full border border-danfo-lip bg-danfo/30 text-ink px-3 py-0.5 text-xs font-extrabold">
              {CLASS_BAND_META[challenge.class_band].short} · {challenge.question_count} Questions
              {challenge.timer_minutes > 0 ? ` · ${challenge.timer_minutes} min` : " · Untimed"}
            </span>
            {challengeFocus && (
              <span
                data-testid="pod-entry-track-badge"
                className="rounded-full border border-leaf-lip bg-leaf/15 text-leaf px-3 py-0.5 text-xs font-extrabold"
              >
                {formatSecondaryFocusLabel(challengeFocus)}
              </span>
            )}
          </div>

          <div>
            <h1 className="font-display font-black text-2xl text-ink">{challenge.title}</h1>
            <p className="text-sm text-ink/75 mt-1">
              {describePodScope(challenge)}. Set by {challenge.created_by_alias} in {podName}.
            </p>
          </div>

          <div
            data-testid="pod-locked-social-proof"
            className="rounded-xl border-2 border-danfo-lip bg-danfo/20 px-3.5 py-3 text-xs font-bold text-ink"
          >
            {lockedPreview.count > 0 ? (
              <span>
                {lockedPreview.count} friend{lockedPreview.count === 1 ? "" : "s"} already finished (
                {lockedPreview.aliases.join(", ")}) — finish yours to unlock scores and see who cracked each question.
              </span>
            ) : (
              <span>
                Be the first in {podName} to finish! Scores stay blind until each friend submits.
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={aliasInputId} className="text-xs font-extrabold text-ink">
              Your Name on the Group Leaderboard
            </label>
            <input
              id={aliasInputId}
              name="pod-member-alias"
              data-testid="pod-member-alias-input"
              type="text"
              maxLength={24}
              placeholder="Enter your first name (e.g. Kemi)"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm text-ink"
            />
            {trimmedAlias.length < 2 && (
              <p className="text-xs font-bold text-ink/65">
                Enter at least 2 letters so your friends see who solved what.
              </p>
            )}
          </div>

          {!questionsReady && (
            <p className="text-xs font-bold text-ink/65" data-testid="pod-questions-loading" role="status">
              {syllabusFailed ? (
                <>
                  Couldn&apos;t get the questions. Check your data, then{" "}
                  <button
                    type="button"
                    className="underline font-extrabold cursor-pointer"
                    onClick={() => {
                      setSyllabusFailed(false);
                      setSyllabusTry((n) => n + 1);
                    }}
                  >
                    try again
                  </button>
                  .
                </>
              ) : (
                "Getting the questions ready…"
              )}
            </p>
          )}
          <button
            type="button"
            disabled={trimmedAlias.length < 2 || !questionsReady}
            data-testid="pod-start-challenge-btn"
            onClick={() => {
              const cleaned = sanitizePodAlias(alias);
              savePupilDraft({ ...pupilDraft, nickname: sanitizeNickname(cleaned) });
              const existing = loadLocalPodAttempt(challenge.id, cleaned);
              if (existing) {
                setLocalAttempt(existing);
              } else {
                setStarted(true);
              }
            }}
            className="min-h-[52px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-6 py-3 font-display font-black text-base cursor-pointer hover:bg-ink disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start Blind Challenge →
          </button>
        </section>
      </div>
    );
  }

  // ---------------- VIEW 3: Active Blind Solving Session ----------------
  return (
    <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-4 flex flex-col gap-4">
      <div className="rounded-2xl border-2 border-line bg-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="rounded-lg bg-adire text-chalk px-2.5 py-0.5 font-mono text-xs font-extrabold">
            {podCode}
          </span>
          <span className="font-display font-extrabold text-sm truncate text-ink">
            {challenge.title}
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs font-extrabold">
          <span className="rounded-lg bg-surface-soft border border-line px-2.5 py-1 text-ink">
            {answeredCount}/{questions.length} answered
          </span>
          <span className="rounded-lg bg-danfo/30 border border-danfo-lip px-2.5 py-1 text-ink">
            {challenge.timer_minutes > 0 ? formatClock(secondsLeft) : formatClock(elapsedSeconds)}
          </span>
        </div>
      </div>

      {/* Question jump strip */}
      <nav aria-label="Group challenge questions" className="flex flex-wrap gap-1.5">
        {questions.map((_, qIdx) => {
          const isCurrent = qIdx === idx;
          const isAnswered = answers[qIdx] !== undefined;
          return (
            <button
              key={qIdx}
              type="button"
              data-testid={`pod-jump-${qIdx}`}
              onClick={() => {
                setConfirmSubmitOpen(false);
                setIdx(qIdx);
              }}
              className={`min-w-[36px] min-h-[36px] rounded-xl border-2 px-2 font-mono text-xs font-bold cursor-pointer ${
                isCurrent
                  ? "border-adire-lip bg-adire text-chalk"
                  : isAnswered
                    ? "border-leaf-lip bg-leaf/15 text-ink"
                    : "border-line bg-surface text-ink/70 hover:text-ink"
              }`}
            >
              {qIdx + 1}
            </button>
          );
        })}
      </nav>

      {current && (
        <section
          data-testid="pod-solve-card"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-adire/10 text-adire px-3 py-0.5 font-display font-extrabold text-xs">
              Question {idx + 1} of {questions.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  speakText(buildProblemSpeechScript(current, lang), { contentLang: lang })
                }
                className="min-h-[44px] rounded-xl border-2 border-danfo-lip bg-danfo/30 text-ink px-3 py-1 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo"
              >
                Listen
              </button>
              <button
                type="button"
                aria-pressed={scratchOpen}
                onClick={() => {
                  stopSpeech();
                  setScratchOpen((s) => !s);
                }}
                className={`min-h-[44px] rounded-xl border-2 px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
                  scratchOpen
                    ? "border-ink-lip bg-ink text-danfo"
                    : "border-line bg-surface-soft text-ink hover:bg-danfo/20"
                }`}
              >
                Scratchpad
              </button>
            </div>
          </div>

          <h2 className="font-display font-extrabold text-lg sm:text-2xl leading-snug text-ink">
            <MathText text={current.prompt[lang]} />
          </h2>
          <ReportQuestionButton
            className="self-end -mt-1"
            topicLabel={current.topicLabel[lang]}
            topicId={current.topicId}
            questionText={current.prompt[lang]}
          />

          {current.diagram && <VisualDiagram diagram={current.diagram} lang={lang} />}

          {answers[idx] !== undefined && current.interaction.kind !== "choice" && (
            <div className="rounded-xl border-2 border-leaf-lip bg-leaf/15 px-3 py-2 font-mono text-xs font-bold text-ink">
              Saved response: {String(answers[idx])}
              {current.interaction.kind === "keypad" && current.interaction.unit
                ? ` ${current.interaction.unit}`
                : ""}
            </div>
          )}

          <div>
            {current.interaction.kind === "choice" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {current.interaction.options.map((opt, oIdx) => {
                  const selected = answers[idx] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      data-testid={`pod-choice-${oIdx}`}
                      onClick={() => setAnswers((prev) => ({ ...prev, [idx]: opt.id }))}
                      className={`min-h-[54px] rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold text-base flex items-center gap-3 cursor-pointer ${
                        selected
                          ? "border-adire-lip bg-adire text-chalk"
                          : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/15 hover:border-danfo-lip"
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl border-2 font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                          selected
                            ? "border-danfo-lip bg-danfo text-ink"
                            : "border-line-strong bg-surface-soft text-ink"
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span className="min-w-0 break-words">
                        <MathText text={opt.text[lang]} />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {current.interaction.kind === "keypad" && (
              <KeypadInput
                key={current.instanceId}
                unit={current.interaction.unit}
                lang={lang}
                still={still}
                initialValue={answers[idx] !== undefined ? String(answers[idx]) : ""}
                hideSubmitButton
                onDraftChange={(val) =>
                  setAnswers((prev) => {
                    if (!val) {
                      const next = { ...prev };
                      delete next[idx];
                      return next;
                    }
                    return { ...prev, [idx]: val };
                  })
                }
                onSubmit={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
              />
            )}

            {current.interaction.kind === "naira-tray" && (
              <NairaTrayInput
                key={current.instanceId}
                denominations={current.interaction.denominations}
                lang={lang}
                still={still}
                hideSubmitButton
                onDraftChange={setNumericDraft}
                onSubmit={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
              />
            )}

            {current.interaction.kind === "fraction-tray" && (
              <FractionTrayInput
                key={current.instanceId}
                totalCells={current.interaction.totalCells}
                columns={current.interaction.columns}
                itemLabel={current.interaction.itemLabel}
                lang={lang}
                still={still}
                hideSubmitButton
                onDraftChange={setNumericDraft}
                onSubmit={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
              />
            )}

            {current.interaction.kind === "balance-scale" && (
              <BalanceScaleInput
                key={current.instanceId}
                coeffLeft={current.interaction.coeffLeft}
                fixedLeft={current.interaction.fixedLeft}
                variableLabel={current.interaction.variableLabel}
                fixedRight={current.interaction.fixedRight}
                startGuess={current.interaction.startGuess}
                minGuess={current.interaction.minGuess}
                maxGuess={current.interaction.maxGuess}
                step={current.interaction.step}
                unit={current.interaction.unit}
                lang={lang}
                still={still}
                hideSubmitButton
                onDraftChange={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
                onSubmit={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
              />
            )}

            {current.interaction.kind === "binary-switches" && (
              <BinarySwitchInput
                key={current.instanceId}
                bits={current.interaction.bits}
                lang={lang}
                still={still}
                hideSubmitButton
                onDraftChange={setNumericDraft}
                onSubmit={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
              />
            )}
          </div>

          {confirmSubmitOpen && (
            <div
              role="alertdialog"
              aria-label="Confirm group challenge submission"
              className="rounded-2xl border-2 border-danfo-lip bg-danfo/20 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="text-xs font-bold text-ink">
                {answeredCount < questions.length
                  ? `${questions.length - answeredCount} question${questions.length - answeredCount === 1 ? "" : "s"} left unanswered. Submit now and unlock group scores?`
                  : "All questions answered! Submit now to unlock the group scoreboard and breakdown?"}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(false)}
                  className="min-h-[44px] rounded-xl border border-line-strong bg-surface px-3 py-1 font-bold text-xs cursor-pointer"
                >
                  Keep Working
                </button>
                <button
                  type="button"
                  data-testid="pod-confirm-submit-btn"
                  onClick={finishChallenge}
                  className="min-h-[44px] rounded-xl border-2 border-leaf-lip bg-leaf text-chalk px-4 py-1 font-display font-extrabold text-xs cursor-pointer"
                >
                  Submit &amp; Unlock
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-4 py-2 font-display font-extrabold text-xs text-ink cursor-pointer disabled:opacity-45"
            >
              ← Prev
            </button>
            <div className="flex items-center gap-2">
              {idx < questions.length - 1 && (
                <button
                  type="button"
                  data-testid="pod-next-q-btn"
                  onClick={() => setIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-5 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
                >
                  Next →
                </button>
              )}
              <button
                type="button"
                data-testid="pod-submit-challenge-btn"
                onClick={() => setConfirmSubmitOpen(true)}
                className="min-h-[44px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
              >
                Finish &amp; Unlock
              </button>
            </div>
          </div>
        </section>
      )}

      <ScratchpadDrawer
        open={scratchOpen}
        title="Rough Work"
        onClose={() => setScratchOpen(false)}
      />
    </div>
  );
}
