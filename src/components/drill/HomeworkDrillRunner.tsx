// src/components/drill/HomeworkDrillRunner.tsx
// Zero-login WhatsApp Teacher Homework Drills:
// - Builder mode (/drill): pick band, world, topic, count, timer & title -> shareable WhatsApp link
// - Student mode (/drill?w=...&b=...&n=...&s=...): deterministic offline homework set -> verified teacher receipt
"use client";

import { ReportQuestionButton } from "@/components/feedback/ReportQuestionButton";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { MathText } from "@/components/math/MathText";
import { AppShell } from "@/components/nav/AppShell";
import { ClassLeagueCard } from "@/components/league/ClassLeagueCard";
import { TeacherHubTabs } from "@/components/nav/HubTabs";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { ScratchpadDrawer } from "@/components/session/ScratchpadDrawer";
import {
  CURRICULUM_WORLDS,
  WORLD_META_MAP,
  checkProblemAnswer,
} from "@/lib/curriculum";
import {
  HOMEWORK_COUNTS,
  HOMEWORK_TIMERS,
  buildHomeworkQuery,
  buildHomeworkReceipt,
  generateHomeworkQuestions,
  loadLockedHomeworkAttempt,
  parseHomeworkQuery,
  saveLockedHomeworkAttempt,
  sanitizeHomeworkTitle,
  type HomeworkConfig,
  type HomeworkCount,
  type HomeworkTimerMinutes,
} from "@/lib/homework-drill";
import { useLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import { buildWhatsAppUrl } from "@/lib/progress-share";
import { buildProblemSpeechScript, speakText, stopSpeech } from "@/lib/speech-prefs";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  recordAttemptOutcome,
  useProgress,
  type ClassBand,
  type SecondaryFocus,
  type WorldId,
} from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";
import { TERMS, TERM_LABELS, WEEKS_PER_TERM, getSchemeWeek, type Term } from "@/lib/scheme-of-work";
import { useRegionPack } from "@/lib/region-packs";
import { useSiteOrigin } from "@/lib/use-site-origin";
import {
  getSavedClassroomCode,
  isValidClassCode,
  normalizeClassCode,
  submitDrillResultToClassroom,
  rememberPupilClassCode,
} from "@/lib/supabase-cloud";

function subscribeSearch(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}

function useSearchQuery(): string {
  return useSyncExternalStore(
    subscribeSearch,
    () => (typeof window === "undefined" ? "" : window.location.search),
    () => "",
  );
}

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function HomeworkDrillRunner() {
  const search = useSearchQuery();
  const parsedFromUrl = useMemo(() => parseHomeworkQuery(search), [search]);
  const [previewCfg, setPreviewCfg] = useState<HomeworkConfig | null>(null);
  const activeCfg = previewCfg ?? parsedFromUrl;

  if (activeCfg) {
    return (
      <StudentHomeworkSession
        key={`${activeCfg.worldId}:${activeCfg.band}:${activeCfg.topicId ?? "mix"}:${activeCfg.seed}:${activeCfg.count}`}
        cfg={activeCfg}
        onBackToBuilder={() => setPreviewCfg(null)}
        showBuilderReturn={Boolean(previewCfg)}
      />
    );
  }

  return <TeacherHomeworkBuilder onStartPreview={(cfg) => setPreviewCfg(cfg)} />;
}

const noopSubscribe = () => () => {};
function useSavedClassCodeClient(): string {
  return useSyncExternalStore(noopSubscribe, getSavedClassroomCode, () => "");
}

function TeacherHomeworkBuilder({
  onStartPreview,
}: {
  onStartPreview: (cfg: HomeworkConfig) => void;
}) {
  const search = useSearchQuery();
  const siteOrigin = useSiteOrigin();
  const savedClassCode = useSavedClassCodeClient();
  const progress = useProgress();
  const region = useRegionPack();
  const [bandOverride, setBandOverride] = useState<ClassBand | null>(null);
  const [focusOverride, setFocusOverride] = useState<SecondaryFocus | null>(null);
  const [worldId, setWorldId] = useState<WorldId>("football");
  const [topicId, setTopicId] = useState<string>("");
  const [count, setCount] = useState<HomeworkCount>(10);
  const [timerMinutes, setTimerMinutes] = useState<HomeworkTimerMinutes>(15);
  const [seed, setSeed] = useState(4821);
  const [title, setTitle] = useState("Class Maths Assignment");
  const [classCodeOverride, setClassCode] = useState<string | null>(null);
  const band = bandOverride ?? progress.classBand;
  const secondaryFocus: SecondaryFocus = focusOverride ?? progress.secondaryFocus;
  const queryClassCandidate = new URLSearchParams(search).get("class");
  const defaultClassCode =
    queryClassCandidate && isValidClassCode(normalizeClassCode(queryClassCandidate))
      ? normalizeClassCode(queryClassCandidate)
      : savedClassCode;
  const classCode = classCodeOverride ?? defaultClassCode;
  const [copied, setCopied] = useState(false);
  const [schemeTerm, setSchemeTerm] = useState<Term>(1);
  const [schemeWeek, setSchemeWeek] = useState(1);

  const titleId = useId();
  const classCodeId = useId();
  const worldSelectId = useId();
  const topicSelectId = useId();

  const worldMeta = WORLD_META_MAP[worldId];
  const rawTopics = worldId === "exam-hall" ? [] : worldMeta.bandTopics[band];
  const availableTopics =
    band === "sss" && secondaryFocus !== "all"
      ? rawTopics.filter((t) => (t.track ?? "core") === secondaryFocus)
      : rawTopics;
  const validTopicId = availableTopics.some((t) => t.id === topicId) ? topicId : "";
  const cleanClassCode = normalizeClassCode(classCode);

  const cfg: HomeworkConfig = {
    worldId,
    band,
    topicId: validTopicId || undefined,
    count,
    seed,
    timerMinutes,
    title,
    secondaryFocus: band === "sss" ? secondaryFocus : "all",
    ...(isValidClassCode(cleanClassCode) ? { classCode: cleanClassCode } : {}),
  };

  const relativePath = `/drill?${buildHomeworkQuery(cfg)}`;
  const shareUrl = `${siteOrigin}${relativePath}`;

  const whatsappInvite = [
    `SabiMaths Homework: ${cfg.title || worldMeta.title.en}`,
    `Level: ${region.bandTrackLabel[band]} · ${count} questions${timerMinutes > 0 ? ` · ${timerMinutes} min` : ""}`,
    `Set ${seed} (works offline once opened).`,
    `Start here: ${shareUrl}`,
  ].join("\n");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <AppShell active="drill">
      <div className="mx-auto max-w-4xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
        <TeacherHubTabs active="drill" />

        <section
          data-testid="homework-builder-card"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
        >
          <div>
            <span className="inline-block rounded-full border border-danfo-lip bg-danfo/30 text-ink px-3 py-0.5 text-xs font-extrabold">
              Zero Login · WhatsApp Native
            </span>
            <h1 className="font-display font-black text-xl sm:text-2xl mt-1">
              Build a WhatsApp Homework Link
            </h1>
            <p className="text-sm text-ink/75 mt-1">
              Every student who opens your link gets the exact same numbered questions (Set {seed})
              offline and sends back a verified score receipt.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={titleId} className="text-xs font-extrabold">
                Assignment Title
              </label>
              <input
                id={titleId}
                name="homework-title"
                data-testid="homework-title-input"
                type="text"
                maxLength={48}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor={classCodeId} className="text-xs font-extrabold">
                Live Classroom Code (Optional)
              </label>
              <input
                id={classCodeId}
                name="homework-class-code"
                data-testid="homework-class-code-input"
                type="text"
                maxLength={12}
                placeholder="CLS-XXXXXX (auto-logs scores)"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-mono font-bold text-sm uppercase"
              />
            </div>
          </div>

          {/* Term & week planner: one tap sets world, topic and title from the scheme */}
          <div
            data-testid="scheme-planner"
            className="rounded-xl border-2 border-adire-lip bg-adire/5 p-3 flex flex-col gap-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display font-extrabold text-xs text-adire">
                Plan by term and week
              </span>
              <span className="text-[11px] text-ink/60">Suggested order · {region.bandTrackLabel[band]}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                id="scheme-term"
                name="scheme-term"
                aria-label="Term"
                data-testid="scheme-term"
                value={schemeTerm}
                onChange={(e) => setSchemeTerm(Number(e.target.value) as Term)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface px-2 font-bold text-sm"
              >
                {TERMS.map((t) => (
                  <option key={t} value={t}>
                    {TERM_LABELS[t]}
                  </option>
                ))}
              </select>
              <select
                id="scheme-week"
                name="scheme-week"
                aria-label="Week"
                data-testid="scheme-week"
                value={schemeWeek}
                onChange={(e) => setSchemeWeek(Number(e.target.value))}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface px-2 font-bold text-sm"
              >
                {Array.from({ length: WEEKS_PER_TERM }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>
                    Week {w}
                  </option>
                ))}
              </select>
              <button
                type="button"
                data-testid="scheme-apply"
                onClick={() => {
                  const plan = getSchemeWeek(band, schemeTerm, schemeWeek);
                  setWorldId(plan.worldId);
                  setTopicId(plan.topicId ?? "");
                  setTitle(
                    sanitizeHomeworkTitle(
                      `${region.bandTrackLabel[band]} T${schemeTerm} Wk${schemeWeek}: ${plan.topicLabel}`,
                    ),
                  );
                }}
                className="min-h-[44px] rounded-xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
              >
                Use this week
              </button>
            </div>
            <p className="text-[11px] text-ink/70" data-testid="scheme-preview">
              {(() => {
                const plan = getSchemeWeek(band, schemeTerm, schemeWeek);
                return plan.revision
                  ? `Week ${schemeWeek}: ${plan.topicLabel}.`
                  : `Week ${schemeWeek}: ${plan.topicLabel} (${WORLD_META_MAP[plan.worldId].title.en}).`;
              })()}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-extrabold">Class Level</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CLASS_BANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={band === b}
                  data-testid={`homework-band-${b}`}
                  onClick={() => setBandOverride(b)}
                  className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3 py-2 font-display font-extrabold text-xs cursor-pointer ${
                    band === b
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                  }`}
                >
                  {CLASS_BAND_META[b].short}
                </button>
              ))}
            </div>
            {band === "sss" && (
              <div
                role="group"
                aria-label="SSS Maths track"
                className="flex flex-wrap items-center gap-1.5 pt-1"
              >
                <span className="text-xs font-extrabold text-ink/70 pr-1">SSS Track:</span>
                {(
                  [
                    { id: "core" as const, label: "Core Maths" },
                    { id: "further" as const, label: "Further Maths" },
                    { id: "all" as const, label: "Core + Further" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={secondaryFocus === f.id}
                    data-testid={`homework-focus-${f.id}`}
                    onClick={() => setFocusOverride(f.id)}
                    className={`min-h-[38px] rounded-lg border px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
                      secondaryFocus === f.id
                        ? "border-danfo-lip bg-danfo text-ink"
                        : "border-line bg-surface-soft text-ink/75 hover:text-ink"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={worldSelectId} className="text-xs font-extrabold">
                World / Domain
              </label>
              <select
                id={worldSelectId}
                name="homework-world"
                value={worldId}
                onChange={(e) => {
                  setWorldId(e.target.value as WorldId);
                  setTopicId("");
                }}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
              >
                {CURRICULUM_WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor={topicSelectId} className="text-xs font-extrabold">
                Topic Focus
              </label>
              <select
                id={topicSelectId}
                name="homework-topic"
                value={validTopicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
              >
                <option value="">Mixed Topics in {worldMeta.title.en}</option>
                {availableTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold">Questions</span>
              <div className="grid grid-cols-4 gap-1.5">
                {HOMEWORK_COUNTS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={count === n}
                    onClick={() => setCount(n)}
                    className={`min-h-[44px] rounded-xl border-2 font-display font-extrabold text-xs cursor-pointer ${
                      count === n
                        ? "border-danfo-lip bg-danfo text-ink"
                        : "border-line bg-surface-soft text-ink"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold">Timer</span>
              <div className="grid grid-cols-3 gap-1.5">
                {HOMEWORK_TIMERS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={timerMinutes === m}
                    onClick={() => setTimerMinutes(m)}
                    className={`min-h-[44px] rounded-xl border-2 font-display font-extrabold text-xs cursor-pointer ${
                      timerMinutes === m
                        ? "border-danfo-lip bg-danfo text-ink"
                        : "border-line bg-surface-soft text-ink"
                    }`}
                  >
                    {m === 0 ? "Untimed" : `${m} min`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generated Link Box */}
          <div className="rounded-2xl border-2 border-line bg-surface-soft p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold">
                Student Link · Set {seed}
              </span>
              <button
                type="button"
                onClick={() => setSeed((s) => ((s * 37 + 193) % 9000) + 1000)}
                className="min-h-[36px] rounded-xl border border-line-strong bg-surface px-3 py-1 text-xs font-extrabold cursor-pointer hover:bg-danfo/30"
              >
                New Numbers
              </button>
            </div>
            <code
              data-testid="homework-link-preview"
              className="block rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs break-all"
            >
              {relativePath}
            </code>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={buildWhatsAppUrl(whatsappInvite)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="homework-whatsapp-share"
              className="min-h-[48px] flex-1 sm:flex-none rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-extrabold text-sm inline-flex items-center justify-center hover:bg-ink"
            >
              Share to Class WhatsApp
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/25"
            >
              {copied ? "Link Copied!" : "Copy Link"}
            </button>
            <button
              type="button"
              data-testid="homework-preview-btn"
              onClick={() => onStartPreview(cfg)}
              className="min-h-[48px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-ankara hover:border-ankara-lip"
            >
              Preview as Student
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function StudentHomeworkSession({
  cfg,
  onBackToBuilder,
  showBuilderReturn,
}: {
  cfg: HomeworkConfig;
  onBackToBuilder: () => void;
  showBuilderReturn: boolean;
}) {
  const lang = useLanguage();
  const region = useRegionPack();
  const pupilPerson = usePupilPerson();
  const motionEnabled = useMotionEnabled();
  const still = !motionEnabled;
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const questions = useMemo(
    () => generateHomeworkQuestions(cfg, region.id),
    [cfg, region.id],
  );

  const priorLockedAttempt =
    isClient && !showBuilderReturn ? loadLockedHomeworkAttempt(cfg, pupilPerson.name) : null;

  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  const [secondsLeft, setSecondsLeft] = useState(cfg.timerMinutes * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [scratchOpen, setScratchOpen] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [cloudSubmitState, setCloudSubmitState] = useState<
    "idle" | "sending" | "synced" | "offline"
  >("idle");
  const recordedRef = useRef(false);
  const cloudSentRef = useRef(false);

  const current = questions[idx];
  const isFinished = submitted || Boolean(priorLockedAttempt);
  const answeredCount = Object.keys(answers).length;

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

  useEffect(() => {
    if (isFinished) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (cfg.timerMinutes > 0) {
        setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isFinished, cfg.timerMinutes]);

  function finishHomework() {
    if (recordedRef.current || priorLockedAttempt) return;
    recordedRef.current = true;
    let correctCount = 0;
    const missedTopicLabels: string[] = [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]!;
      const ans = answers[i];
      const ok = ans !== undefined && checkProblemAnswer(q, ans);
      if (ok) {
        correctCount += 1;
      } else {
        missedTopicLabels.push(q.topicLabel.en);
      }
      recordAttemptOutcome({
        worldId: cfg.worldId,
        band: cfg.band,
        topicId: q.topicId,
        solvedFirstTry: ok,
        solvedEventually: ok,
      });
    }
    if (!showBuilderReturn) {
      const built = buildHomeworkReceipt({
        cfg,
        pupilName: pupilPerson.name,
        correctCount,
        totalCount: questions.length,
        timeUsedSeconds: elapsedSeconds,
        missedTopicLabels,
      });
      saveLockedHomeworkAttempt(cfg, pupilPerson.name, {
        receiptCode: built.receiptCode,
        shareText: built.shareText,
        correctCount,
        totalCount: questions.length,
        elapsedSeconds,
        submittedAt: new Date().toISOString(),
      });
    }
    setConfirmSubmitOpen(false);
    setSubmitted(true);
  }

  useEffect(() => {
    if (cfg.timerMinutes > 0 && secondsLeft === 0 && !isFinished) {
      finishHomework();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, cfg.timerMinutes, isFinished]);

  const graded = useMemo(() => {
    if (!submitted) return null;
    const rows = questions.map((q, i) => ({
      q,
      raw: answers[i],
      correct: answers[i] !== undefined && checkProblemAnswer(q, answers[i]!),
    }));
    const correctCount = rows.filter((r) => r.correct).length;
    const missedTopicLabels = rows.filter((r) => !r.correct).map((r) => r.q.topicLabel.en);
    const receipt = buildHomeworkReceipt({
      cfg,
      pupilName: pupilPerson.name,
      correctCount,
      totalCount: rows.length,
      timeUsedSeconds: elapsedSeconds,
      missedTopicLabels,
    });
    return { rows, correctCount, receipt };
  }, [submitted, questions, answers, cfg, pupilPerson.name, elapsedSeconds]);

  const activeReceiptSummary = graded
    ? {
        receiptCode: graded.receipt.receiptCode,
        shareText: graded.receipt.shareText,
        correctCount: graded.correctCount,
        totalCount: graded.rows.length,
        durationSeconds: elapsedSeconds,
      }
    : priorLockedAttempt
      ? {
          receiptCode: priorLockedAttempt.receiptCode,
          shareText: priorLockedAttempt.shareText,
          correctCount: priorLockedAttempt.correctCount,
          totalCount: priorLockedAttempt.totalCount,
          durationSeconds: priorLockedAttempt.elapsedSeconds,
        }
      : null;

  useEffect(() => {
    if (!submitted || !graded || !cfg.classCode || cloudSentRef.current) return;
    cloudSentRef.current = true;
    const pct = Math.round((graded.correctCount / Math.max(1, graded.rows.length)) * 100);
    const missedLabels = graded.rows
      .filter((r) => !r.correct)
      .map((r) => r.q.topicLabel.en);
    setCloudSubmitState("sending");
    void submitDrillResultToClassroom({
      classCode: cfg.classCode,
      receiptCode: graded.receipt.receiptCode,
      studentAlias: pupilPerson.name,
      drillTitle: cfg.title,
      worldId: cfg.worldId,
      band: cfg.band,
      seed: cfg.seed,
      score: graded.correctCount,
      total: graded.rows.length,
      accuracyPct: pct,
      durationSec: elapsedSeconds,
      weakTopics: missedLabels,
    }).then((res) => {
      setCloudSubmitState(res.ok ? "synced" : "offline");
      if (res.ok && cfg.classCode) rememberPupilClassCode(cfg.classCode);
    });
  }, [submitted, graded, cfg, pupilPerson.name, elapsedSeconds]);

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="sticky top-0 z-20 border-b-2 border-line bg-surface text-ink">
        <div className="mx-auto max-w-4xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          {showBuilderReturn ? (
            <button
              type="button"
              onClick={onBackToBuilder}
              className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3.5 py-1.5 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-danfo/20"
            >
              &larr; Builder
            </button>
          ) : (
            <Link
              href="/"
              className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3.5 py-1.5 font-display font-extrabold text-xs sm:text-sm inline-flex items-center hover:bg-danfo/20"
            >
              &larr; Map
            </Link>
          )}
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size={26} variant="dark" className="shrink-0" />
            <h1 className="font-display font-extrabold text-sm sm:text-lg tracking-tight truncate">
              {cfg.title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {cfg.timerMinutes > 0 && !isFinished && (
              <span className="rounded-xl bg-adire text-chalk px-2.5 py-1.5 font-mono text-xs font-bold">
                {formatClock(secondsLeft)}
              </span>
            )}
            <SettingsMenu tone="light" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-5 flex flex-col gap-4">
        {activeReceiptSummary ? (
          <section
            data-testid="homework-receipt-card"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-5 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-line pb-3">
              <div className="flex items-start gap-3">
                <BrandLogo size={40} variant="dark" className="shrink-0 mt-0.5" />
                <div>
                  <span className="rounded-full bg-leaf text-chalk px-2.5 py-0.5 font-mono text-xs font-bold">
                    Homework Complete · {activeReceiptSummary.receiptCode}
                  </span>
                  <h2 className="font-display font-black text-2xl mt-1">
                    Score: {activeReceiptSummary.correctCount} / {activeReceiptSummary.totalCount} (
                    {Math.round(
                      (activeReceiptSummary.correctCount /
                        Math.max(1, activeReceiptSummary.totalCount)) *
                        100,
                    )}
                    %)
                  </h2>
                  <p className="text-xs font-bold text-ink/70">
                    Student: {pupilPerson.name} · Set {cfg.seed} · Time{" "}
                    {formatClock(activeReceiptSummary.durationSeconds)}
                  </p>
                </div>
              </div>
              <span
                data-testid="homework-strict-lock-badge"
                className="rounded-full border border-danfo-lip bg-danfo/25 text-ink px-3 py-1 text-[11px] font-extrabold"
              >
                1 attempt recorded · Answers hidden
              </span>
            </div>

            {cfg.classCode && submitted && (
              <div
                data-testid="homework-cloud-sync-status"
                className={`rounded-xl px-3.5 py-2.5 text-xs font-bold ${
                  cloudSubmitState === "synced"
                    ? "bg-leaf text-chalk"
                    : cloudSubmitState === "offline"
                      ? "bg-danfo/30 text-ink"
                      : "bg-adire text-chalk"
                }`}
              >
                {cloudSubmitState === "synced"
                  ? `Score automatically synced to Live Classroom ${cfg.classCode}.`
                  : cloudSubmitState === "offline"
                    ? `Offline — classroom ${cfg.classCode} could not be reached. Send your WhatsApp receipt below.`
                    : `Syncing score to Live Classroom ${cfg.classCode}...`}
              </div>
            )}

            {cfg.classCode && submitted && cloudSubmitState === "synced" && (
              <ClassLeagueCard classCode={cfg.classCode} highlightAlias={pupilPerson.name} />
            )}

            <pre className="rounded-2xl border-2 border-line bg-surface-soft p-3.5 font-mono text-xs whitespace-pre-wrap">
              {activeReceiptSummary.shareText}
            </pre>

            <div className="flex flex-wrap gap-2">
              <a
                href={buildWhatsAppUrl(activeReceiptSummary.shareText)}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="homework-send-receipt"
                className="min-h-[48px] flex-1 sm:flex-none rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-extrabold text-sm inline-flex items-center justify-center hover:bg-ink"
              >
                Send Score to Teacher (WhatsApp)
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(activeReceiptSummary.shareText);
                    setCopiedReceipt(true);
                    window.setTimeout(() => setCopiedReceipt(false), 2000);
                  } catch {}
                }}
                className="min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/25"
              >
                {copiedReceipt ? "Receipt Copied!" : "Copy Receipt"}
              </button>
            </div>
          </section>
        ) : (
          current && (
            <>
              {/* Compact Question Jump Strip */}
              <nav
                aria-label="Assignment questions"
                className="flex flex-wrap gap-1.5"
              >
                {questions.map((_, qIdx) => {
                  const isCurrent = qIdx === idx;
                  const isAnswered = answers[qIdx] !== undefined;
                  return (
                    <button
                      key={qIdx}
                      type="button"
                      data-testid={`hw-jump-${qIdx}`}
                      aria-label={`Question ${qIdx + 1}${isAnswered ? ", answered" : ""}`}
                      aria-current={isCurrent ? "step" : undefined}
                      onClick={() => {
                        setConfirmSubmitOpen(false);
                        setIdx(qIdx);
                      }}
                      className={`min-w-[36px] min-h-[36px] rounded-xl border-2 px-2 font-mono text-xs font-bold cursor-pointer touch-manipulation ${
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

              <section
                data-testid="homework-student-card"
                className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-adire/10 text-adire px-3 py-0.5 font-display font-extrabold text-xs">
                    Question {idx + 1} of {questions.length} · Set {cfg.seed}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="hw-listen-btn"
                      onClick={() =>
                        speakText(buildProblemSpeechScript(current, lang), { contentLang: lang })
                      }
                      className="min-h-[40px] rounded-xl border-2 border-danfo-lip bg-danfo/30 text-ink px-3 py-1 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo"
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
                      className={`min-h-[40px] rounded-xl border-2 px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
                        scratchOpen
                          ? "border-ink-lip bg-ink text-danfo"
                          : "border-line bg-surface-soft text-ink hover:bg-danfo/20"
                      }`}
                    >
                      Scratchpad
                    </button>
                  </div>
                </div>

                <h2 className="font-display font-extrabold text-lg sm:text-2xl leading-snug">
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
                  <div
                    data-testid="hw-saved-answer-pill"
                    className="rounded-xl border-2 border-leaf-lip bg-leaf/15 px-3 py-2 font-mono text-xs font-bold text-ink"
                  >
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
                            data-testid={`hw-choice-${oIdx}`}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [idx]: opt.id }))
                            }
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
                    aria-label="Confirm homework submission"
                    data-testid="hw-confirm-submit-dialog"
                    className="rounded-2xl border-2 border-danfo-lip bg-danfo/20 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="text-xs font-bold text-ink">
                      {answeredCount < questions.length
                        ? `You answered ${answeredCount} of ${questions.length} questions (${questions.length - answeredCount} unanswered). `
                        : `All ${questions.length} questions answered. `}
                      Only 1 submission is allowed and answers stay hidden.
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmSubmitOpen(false)}
                        className="min-h-[40px] rounded-xl border-2 border-line-strong bg-surface px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer"
                      >
                        Review
                      </button>
                      <button
                        type="button"
                        data-testid="hw-confirm-submit-btn"
                        onClick={finishHomework}
                        className="min-h-[40px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-1.5 font-display font-extrabold text-xs cursor-pointer"
                      >
                        Confirm Submit
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 border-t-2 border-line pt-3">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      setConfirmSubmitOpen(false);
                      setIdx((i) => Math.max(0, i - 1));
                    }}
                    className="min-h-[44px] rounded-2xl border-2 border-line bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer disabled:opacity-40"
                  >
                    &larr; Previous
                  </button>

                  {idx < questions.length - 1 ? (
                    <button
                      type="button"
                      data-testid="hw-next-btn"
                      onClick={() => {
                        setConfirmSubmitOpen(false);
                        setIdx((i) => i + 1);
                      }}
                      className="min-h-[44px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-5 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer"
                    >
                      Next &rarr;
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="hw-submit-btn"
                      onClick={() => setConfirmSubmitOpen(true)}
                      className="min-h-[44px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer"
                    >
                      Submit Homework ({answeredCount}/{questions.length})
                    </button>
                  )}
                </div>
              </section>

              <ScratchpadDrawer
                open={scratchOpen}
                title="Rough Work"
                onClose={() => setScratchOpen(false)}
              />
            </>
          )
        )}
      </div>
    </main>
  );
}
