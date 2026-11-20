// src/components/drill/HomeworkDrillRunner.tsx
// Zero-login WhatsApp Teacher Homework Drills:
// - Builder mode (/drill): pick band, world, topic, count, timer & title -> shareable WhatsApp link
// - Student mode (/drill?w=...&b=...&n=...&s=...): deterministic offline homework set -> verified teacher receipt
"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ClassroomDashboard } from "@/components/classroom/ClassroomDashboard";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { MathText } from "@/components/math/MathText";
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
  parseHomeworkQuery,
  type HomeworkConfig,
  type HomeworkCount,
  type HomeworkTimerMinutes,
} from "@/lib/homework-drill";
import { useLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import { buildWhatsAppUrl } from "@/lib/progress-share";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  recordAttemptOutcome,
  type ClassBand,
  type WorldId,
} from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";
import { useRegionPack } from "@/lib/region-packs";
import {
  getSavedClassroomCode,
  isValidClassCode,
  normalizeClassCode,
  submitDrillResultToClassroom,
} from "@/lib/supabase-cloud";

function subscribeSearch(cb: () => void): () => void {
  if (typeof window === "undefined") return () => { };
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
  const savedClassCode = useSavedClassCodeClient();
  const region = useRegionPack();
  const [teacherTab, setTeacherTab] = useState<"builder" | "classroom">("builder");
  const [band, setBand] = useState<ClassBand>("sss");
  const [worldId, setWorldId] = useState<WorldId>("football");
  const [topicId, setTopicId] = useState<string>("");
  const [count, setCount] = useState<HomeworkCount>(10);
  const [timerMinutes, setTimerMinutes] = useState<HomeworkTimerMinutes>(15);
  const [seed, setSeed] = useState(4821);
  const [title, setTitle] = useState("Class Maths Assignment");
  const [classCodeOverride, setClassCode] = useState<string | null>(null);
  const queryClassCandidate = new URLSearchParams(search).get("class");
  const defaultClassCode =
    queryClassCandidate && isValidClassCode(normalizeClassCode(queryClassCandidate))
      ? normalizeClassCode(queryClassCandidate)
      : savedClassCode;
  const classCode = classCodeOverride ?? defaultClassCode;
  const [copied, setCopied] = useState(false);

  const titleId = useId();
  const classCodeId = useId();
  const worldSelectId = useId();
  const topicSelectId = useId();

  const worldMeta = WORLD_META_MAP[worldId];
  const availableTopics = worldId === "exam-hall" ? [] : worldMeta.bandTopics[band];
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
    secondaryFocus: "all",
    ...(isValidClassCode(cleanClassCode) ? { classCode: cleanClassCode } : {}),
  };

  const relativePath = `/drill?${buildHomeworkQuery(cfg)}`;
  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}${relativePath}` : relativePath;

  const whatsappInvite = [
    `SabiMaths Homework: ${cfg.title || worldMeta.title.en}`,
    `Level: ${region.bandTrackLabel[band]} · ${count} questions${timerMinutes > 0 ? ` · ${timerMinutes} min` : ""}`,
    `Set #${seed} (works offline once opened).`,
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
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-chalk text-ink flex flex-col">
      <header className="border-b-4 border-ink bg-adire text-chalk">
        <div className="mx-auto max-w-4xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="min-h-[44px] rounded-xl border-2 border-chalk/50 bg-ink/40 text-chalk px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-danfo hover:text-ink"
          >
            <span aria-hidden="true">&larr;</span> Map
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size={26} variant="danfo" className="shrink-0" />
            <h1 className="font-display text-base sm:text-xl tracking-tight truncate">
              Teacher Homework Builder
            </h1>
          </div>
          <SettingsMenu tone="dark" />
        </div>
      </header>

      <div className="mx-auto max-w-4xl w-full px-3 sm:px-6 pt-5 flex items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={teacherTab === "builder"}
          data-testid="teacher-tab-builder"
          onClick={() => setTeacherTab("builder")}
          className={`min-h-[44px] rounded-xl border-2 border-ink border-b-4 px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer ${teacherTab === "builder" ? "bg-danfo text-ink" : "bg-chalk text-ink hover:bg-danfo/30"
            }`}
        >
          Homework Builder
        </button>
        <button
          type="button"
          aria-pressed={teacherTab === "classroom"}
          data-testid="teacher-tab-classroom"
          onClick={() => setTeacherTab("classroom")}
          className={`min-h-[44px] rounded-xl border-2 border-ink border-b-4 px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer ${teacherTab === "classroom" ? "bg-adire text-chalk" : "bg-chalk text-ink hover:bg-danfo/30"
            }`}
        >
          Live Classrooms
        </button>
      </div>

      {teacherTab === "classroom" ? (
        <ClassroomDashboard embedded />
      ) : (
        <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-5 flex flex-col gap-5">
          <section
            data-testid="homework-builder-card"
            className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-6 flex flex-col gap-4"
          >
            <div>
              <span className="inline-block rounded-full border-2 border-ink bg-danfo text-ink px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase">
                Zero Login · WhatsApp Native
              </span>
              <h2 className="font-display text-xl sm:text-2xl mt-1">
                Build a Shareable Class Drill
              </h2>
              <p className="text-sm text-ink/80 mt-1">
                Every student who opens your link gets the exact same numbered questions (Set #{seed})
                offline and sends back a verified score receipt.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={titleId} className="font-mono text-xs font-bold uppercase">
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
                  className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk px-3 py-2 font-bold text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={classCodeId} className="font-mono text-xs font-bold uppercase">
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
                  className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk px-3 py-2 font-mono font-bold text-sm uppercase"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs font-bold uppercase">Class Level</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CLASS_BANDS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={band === b}
                    data-testid={`homework-band-${b}`}
                    onClick={() => setBand(b)}
                    className={`min-h-[44px] rounded-xl border-2 border-ink border-b-4 px-3 py-2 font-mono text-xs font-bold cursor-pointer ${band === b ? "bg-adire text-chalk" : "bg-chalk text-ink hover:bg-danfo/30"
                      }`}
                  >
                    {CLASS_BAND_META[b].short}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={worldSelectId} className="font-mono text-xs font-bold uppercase">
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
                  className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk px-3 py-2 font-bold text-sm"
                >
                  {CURRICULUM_WORLDS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={topicSelectId} className="font-mono text-xs font-bold uppercase">
                  Topic Focus
                </label>
                <select
                  id={topicSelectId}
                  name="homework-topic"
                  value={validTopicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk px-3 py-2 font-bold text-sm"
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
                <span className="font-mono text-xs font-bold uppercase">Questions</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {HOMEWORK_COUNTS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={count === n}
                      onClick={() => setCount(n)}
                      className={`min-h-[44px] rounded-xl border-2 border-ink font-mono text-xs font-bold cursor-pointer ${count === n ? "bg-ink text-danfo" : "bg-chalk text-ink"
                        }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-xs font-bold uppercase">Timer</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {HOMEWORK_TIMERS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={timerMinutes === m}
                      onClick={() => setTimerMinutes(m)}
                      className={`min-h-[44px] rounded-xl border-2 border-ink font-mono text-xs font-bold cursor-pointer ${timerMinutes === m ? "bg-ink text-danfo" : "bg-chalk text-ink"
                        }`}
                    >
                      {m === 0 ? "Untimed" : `${m} min`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Generated Link Box */}
            <div className="rounded-xl border-2 border-ink bg-danfo/20 p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase">
                  Student Link · Set #{seed}
                </span>
                <button
                  type="button"
                  onClick={() => setSeed((s) => ((s * 37 + 193) % 9000) + 1000)}
                  className="min-h-[36px] rounded-lg border-2 border-ink bg-chalk px-2.5 py-1 font-mono text-[11px] font-bold uppercase cursor-pointer hover:bg-danfo"
                >
                  New Numbers
                </button>
              </div>
              <code
                data-testid="homework-link-preview"
                className="block rounded-lg border border-ink/30 bg-chalk px-2.5 py-2 font-mono text-xs break-all"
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
                className="min-h-[48px] flex-1 sm:flex-none rounded-xl border-2 border-ink border-b-4 bg-leaf text-chalk px-5 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center hover:bg-ink"
              >
                Share to Class WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                {copied ? "Link Copied" : "Copy Link"}
              </button>
              <button
                type="button"
                data-testid="homework-preview-btn"
                onClick={() => onStartPreview(cfg)}
                className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2.5 font-display text-sm uppercase cursor-pointer hover:bg-ankara"
              >
                Preview as Student
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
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

  const questions = useMemo(
    () => generateHomeworkQuestions(cfg, region.id),
    [cfg, region.id],
  );

  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  const [secondsLeft, setSecondsLeft] = useState(cfg.timerMinutes * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [scratchOpen, setScratchOpen] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [cloudSubmitState, setCloudSubmitState] = useState<
    "idle" | "sending" | "synced" | "offline"
  >("idle");
  const recordedRef = useRef(false);
  const cloudSentRef = useRef(false);

  const current = questions[idx];

  useEffect(() => {
    if (submitted) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (cfg.timerMinutes > 0) {
        setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [submitted, cfg.timerMinutes]);

  function finishHomework() {
    if (recordedRef.current) return;
    recordedRef.current = true;
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]!;
      const ans = answers[i];
      const ok = ans !== undefined && checkProblemAnswer(q, ans);
      recordAttemptOutcome({
        worldId: cfg.worldId,
        band: cfg.band,
        topicId: q.topicId,
        solvedFirstTry: ok,
        solvedEventually: ok,
      });
    }
    setSubmitted(true);
  }

  useEffect(() => {
    if (cfg.timerMinutes > 0 && secondsLeft === 0 && !submitted) {
      finishHomework();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, cfg.timerMinutes, submitted]);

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
    });
  }, [submitted, graded, cfg, pupilPerson.name, elapsedSeconds]);

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-chalk text-ink flex flex-col">
      <header className="border-b-4 border-ink bg-danfo text-ink">
        <div className="mx-auto max-w-4xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          {showBuilderReturn ? (
            <button
              type="button"
              onClick={onBackToBuilder}
              className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk px-3 py-1.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-ink hover:text-danfo"
            >
              &larr; Builder
            </button>
          ) : (
            <Link
              href="/"
              className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center hover:bg-ink hover:text-danfo"
            >
              &larr; Map
            </Link>
          )}
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size={24} variant="dark" className="shrink-0" />
            <h1 className="font-display text-sm sm:text-lg tracking-tight truncate">
              {cfg.title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {cfg.timerMinutes > 0 && !submitted && (
              <span className="rounded-xl border-2 border-ink bg-ink text-danfo px-2.5 py-1.5 font-mono text-xs font-bold">
                {formatClock(secondsLeft)}
              </span>
            )}
            <SettingsMenu tone="light" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-5 flex flex-col gap-4">
        {submitted && graded ? (
          <section
            data-testid="homework-receipt-card"
            className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-5 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/15 pb-3">
              <div className="flex items-start gap-3">
                <BrandLogo size={40} variant="dark" className="shrink-0 mt-0.5" />
                <div>
                  <span className="rounded-full border-2 border-ink bg-leaf text-chalk px-2.5 py-0.5 font-mono text-xs font-bold uppercase">
                    Homework Complete · {graded.receipt.receiptCode}
                  </span>
                  <h2 className="font-display text-2xl mt-1">
                    Score: {graded.correctCount} / {graded.rows.length} (
                    {Math.round((graded.correctCount / Math.max(1, graded.rows.length)) * 100)}%)
                  </h2>
                  <p className="font-mono text-xs font-bold text-ink/75">
                    Student: {pupilPerson.name} · Set #{cfg.seed} · Time {formatClock(elapsedSeconds)}
                  </p>
                </div>
              </div>
            </div>

            {cfg.classCode && (
              <div
                data-testid="homework-cloud-sync-status"
                className={`rounded-xl border-2 border-ink px-3 py-2 font-mono text-xs font-bold ${cloudSubmitState === "synced"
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

            <pre className="rounded-xl border-2 border-ink bg-danfo/20 p-3 font-mono text-xs whitespace-pre-wrap">
              {graded.receipt.shareText}
            </pre>

            <div className="flex flex-wrap gap-2">
              <a
                href={buildWhatsAppUrl(graded.receipt.shareText)}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="homework-send-receipt"
                className="min-h-[48px] flex-1 sm:flex-none rounded-xl border-2 border-ink border-b-4 bg-leaf text-chalk px-5 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center hover:bg-ink"
              >
                Send Score to Teacher (WhatsApp)
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(graded.receipt.shareText);
                    setCopiedReceipt(true);
                    window.setTimeout(() => setCopiedReceipt(false), 2000);
                  } catch { }
                }}
                className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                {copiedReceipt ? "Receipt Copied" : "Copy Receipt"}
              </button>
            </div>
          </section>
        ) : (
          current && (
            <>
              <section
                data-testid="homework-student-card"
                className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-ink text-danfo px-2.5 py-0.5 font-mono text-xs font-bold uppercase">
                    Q{idx + 1} / {questions.length} · Set #{cfg.seed}
                  </span>
                  <button
                    type="button"
                    aria-pressed={scratchOpen}
                    onClick={() => setScratchOpen((s) => !s)}
                    className={`min-h-[40px] rounded-xl border-2 border-ink px-3 py-1 font-mono text-xs font-bold uppercase cursor-pointer ${scratchOpen ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                      }`}
                  >
                    Scratchpad
                  </button>
                </div>

                <h2 className="font-display text-lg sm:text-2xl leading-snug">
                  <MathText text={current.prompt[lang]} />
                </h2>

                {current.diagram && <VisualDiagram diagram={current.diagram} lang={lang} />}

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
                            className={`min-h-[54px] rounded-xl border-2 border-ink border-b-4 px-4 py-3 text-left font-bold text-base flex items-center gap-3 cursor-pointer ${selected ? "bg-adire text-chalk" : "bg-chalk text-ink hover:bg-danfo"
                              }`}
                          >
                            <span className="w-8 h-8 rounded-lg border-2 border-ink bg-danfo text-ink font-mono text-xs font-bold flex items-center justify-center shrink-0">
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
                      allowNegative={current.interaction.allowNegative}
                      allowDecimal={current.interaction.allowDecimal}
                      allowFraction={current.interaction.allowFraction}
                      lang={lang}
                      still={still}
                      onSubmit={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
                    />
                  )}

                  {current.interaction.kind === "naira-tray" && (
                    <NairaTrayInput
                      key={current.instanceId}
                      denominations={current.interaction.denominations}
                      lang={lang}
                      still={still}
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
                      onSubmit={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
                    />
                  )}

                  {current.interaction.kind === "binary-switches" && (
                    <BinarySwitchInput
                      key={current.instanceId}
                      bits={current.interaction.bits}
                      lang={lang}
                      still={still}
                      onSubmit={(val) => setAnswers((prev) => ({ ...prev, [idx]: val }))}
                    />
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t-2 border-ink/15 pt-3">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk text-ink px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer disabled:opacity-40"
                  >
                    &larr; Prev
                  </button>

                  {idx < questions.length - 1 ? (
                    <button
                      type="button"
                      data-testid="hw-next-btn"
                      onClick={() => setIdx((i) => i + 1)}
                      className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-ink text-danfo px-5 py-2 font-mono text-xs font-bold uppercase cursor-pointer"
                    >
                      Next &rarr;
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="hw-submit-btn"
                      onClick={finishHomework}
                      className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-leaf text-chalk px-5 py-2 font-mono text-xs font-bold uppercase cursor-pointer"
                    >
                      Submit Homework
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
