// src/components/session/ExamCbtRunner.tsx
// Authentic timed Nigerian Exam CBT Simulator (Common Entrance, BECE, WAEC / JAMB):
// countdown timer, question-grid navigator, flag-for-review, scratchpad, formula
// reference sheet, and full post-exam diagnostic grading & misconception review.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BalanceScaleInput } from "@/components/manipulatives/BalanceScaleInput";
import { BinarySwitchInput } from "@/components/manipulatives/BinarySwitchInput";
import { FractionTrayInput } from "@/components/manipulatives/FractionTrayInput";
import { KeypadInput } from "@/components/manipulatives/KeypadInput";
import { NairaTrayInput } from "@/components/manipulatives/NairaTrayInput";
import { VisualDiagram } from "@/components/manipulatives/VisualDiagram";
import { MathFormula, MathText } from "@/components/math/MathText";
import { ScratchpadDrawer } from "@/components/session/ScratchpadDrawer";
import {
  WORLD_META_MAP,
  checkProblemAnswer,
  generateWorldSession,
  type GeneratedProblem,
} from "@/lib/curriculum";
import { diagnoseMisconception } from "@/lib/curriculum/misconceptions";
import type { Language, UiLanguage } from "@/lib/language-prefs";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  completeSession,
  getWeakTopicsForBand,
  recordAttemptOutcome,
  setClassBand,
  setSecondaryFocus,
  type ClassBand,
  type ProgressState,
  type SecondaryFocus,
} from "@/lib/progress-storage";
import { UI_COPY } from "@/lib/ui-copy";
import { getExamPaperFormats, resolveExamPaper, type ExamPaperId } from "@/lib/exam-formats";
import { getBankProblemsForPaper } from "@/lib/past-questions";
import { adaptProblemToRegion, useRegionPackId } from "@/lib/region-packs";

const QUICK_FORMULAS: ReadonlyArray<{ label: string; latex: string }> = [
  { label: "Quadratic Formula", latex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}" },
  { label: "Pythagoras & Distance", latex: "c^2 = a^2 + b^2, \\quad d = \\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}" },
  { label: "Arithmetic & Geometric Series", latex: "T_n = a+(n-1)d, \\quad S_\\infty = \\frac{a}{1-r}" },
  { label: "2×2 Determinant", latex: "\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix} = ad - bc" },
  { label: "Power Rule Calculus", latex: "\\frac{d}{dx}(ax^n)=anx^{n-1}, \\quad \\int x^n\\,dx = \\frac{x^{n+1}}{n+1}" },
  { label: "SUVAT Kinematics", latex: "v=u+at, \\quad s=ut+\\tfrac{1}{2}at^2, \\quad v^2=u^2+2as" },
];

/**
 * Builds a paper of exactly `count` questions: exam-bank and class-practice
 * items, topped up with fresh generated questions from every world.
 */
export function buildExamPaper(params: {
  band: ClassBand;
  paperId: ExamPaperId;
  count: number;
  seed: number;
  weakTopics: ReturnType<typeof getWeakTopicsForBand>;
  secondaryFocus: SecondaryFocus;
}): GeneratedProblem[] {
  const { band, paperId, count, seed, weakTopics, secondaryFocus } = params;
  // Full papers: up to half from the exam bank and class practice. Quick
  // mocks: up to a third from the learner's class band.
  const bank = getBankProblemsForPaper(paperId, seed, Math.floor(count / (paperId === "quick" ? 3 : 2)), {
    band,
    focus: secondaryFocus,
  });
  const generated: GeneratedProblem[] = [];
  const seen = new Set<string>();
  for (let round = 0; generated.length < count - bank.length && round < 6; round++) {
    const batch = generateWorldSession("exam-hall", band, {
      seed: seed + round * 104729,
      weakTopics,
      count: count - bank.length - generated.length,
      secondaryFocus,
    });
    for (const p of batch) {
      const key = `${p.topicId}:${typeof p.prompt === "object" ? p.prompt.en : ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      generated.push({ ...p, instanceId: `${p.instanceId}-r${round}` });
      if (generated.length >= count - bank.length) break;
    }
  }
  // Interleave so bank items are spread through the paper.
  const paper: GeneratedProblem[] = [];
  const step = bank.length > 0 ? Math.max(1, Math.floor((bank.length + generated.length) / bank.length)) : 0;
  let b = 0;
  let g = 0;
  for (let i = 0; i < bank.length + generated.length; i++) {
    if (step > 0 && i % step === 0 && b < bank.length) paper.push(bank[b++]);
    else if (g < generated.length) paper.push(generated[g++]);
    else paper.push(bank[b++]);
  }
  return paper;
}

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function getExamGrade(pct: number, band: ClassBand): { code: string; remark: string } {
  if (band === "p1_3" || band === "p4_6") {
    if (pct >= 80) return { code: "DISTINCTION", remark: "Outstanding readiness" };
    if (pct >= 65) return { code: "CREDIT", remark: "Strong exam footing" };
    if (pct >= 50) return { code: "PASS", remark: "Steady — tighten weak topics" };
    return { code: "BUILDING", remark: "Review worked solutions below" };
  }
  if (pct >= 75) return { code: "A1", remark: "Excellent" };
  if (pct >= 70) return { code: "B2", remark: "Very Good" };
  if (pct >= 65) return { code: "B3", remark: "Good" };
  if (pct >= 60) return { code: "C4", remark: "Credit" };
  if (pct >= 55) return { code: "C5", remark: "Credit" };
  if (pct >= 50) return { code: "C6", remark: "Credit" };
  if (pct >= 45) return { code: "D7", remark: "Pass" };
  if (pct >= 40) return { code: "E8", remark: "Pass" };
  return { code: "F9", remark: "Needs focused drill" };
}

function formatSubmittedChoice(problem: GeneratedProblem, raw: string | number | undefined, lang: Language): string {
  if (raw === undefined || raw === "") return "Not answered";
  if (problem.interaction.kind === "choice") {
    const opt = problem.interaction.options.find((o) => o.id === String(raw));
    return opt ? opt.text[lang] : String(raw);
  }
  if (problem.interaction.kind === "naira-tray") return `₦${raw}`;
  if (problem.interaction.kind === "fraction-tray") {
    return `${raw}/${problem.interaction.totalCells}`;
  }
  return String(raw);
}

export function ExamCbtRunner({
  band,
  secondaryFocus,
  progress,
  lang,
  uiLang,
  still,
  exitPromptNonce = 0,
  onActiveChange,
  onExitExamHall,
}: {
  band: ClassBand;
  secondaryFocus: SecondaryFocus;
  progress: ProgressState;
  lang: Language;
  uiLang: UiLanguage;
  still: boolean;
  exitPromptNonce?: number;
  onActiveChange?: (active: boolean) => void;
  onExitExamHall?: () => void;
}) {
  const copy = UI_COPY[uiLang];
  const regionId = useRegionPackId();
  const [paperId, setPaperId] = useState<ExamPaperId>("quick");
  const paperFormats = getExamPaperFormats(band);
  const spec = resolveExamPaper(band, paperId);
  const paperFocus = spec.focus ?? secondaryFocus;
  const [attemptNo, setAttemptNo] = useState(0);
  const [examStarted, setExamStarted] = useState(false);

  const [questions, setQuestions] = useState<GeneratedProblem[]>(() =>
    generateWorldSession("exam-hall", band, {
      seed: 9109 + progress.totalSessions * 3571 + progress.totalSolved * 131 + band.length * 41,
      weakTopics: getWeakTopicsForBand(progress, band),
      count: spec.count,
      secondaryFocus,
    }),
  );

  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(spec.durationSeconds);
  const [paused, setPaused] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [showFormulas, setShowFormulas] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const gradedRef = useRef(false);

  const rawCurrent = questions[idx];
  const current = useMemo(
    () => (rawCurrent ? adaptProblemToRegion(rawCurrent, regionId) : undefined),
    [rawCurrent, regionId],
  );
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const isLowTime = secondsLeft <= 120;
  const isRunningPaper = examStarted && !submitted;

  useEffect(() => {
    onActiveChange?.(isRunningPaper);
  }, [isRunningPaper, onActiveChange]);

  useEffect(() => {
    if (exitPromptNonce > 0 && isRunningPaper) {
      const t = window.setTimeout(() => setConfirmExitOpen(true), 0);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [exitPromptNonce, isRunningPaper]);

  useEffect(() => {
    if (!isRunningPaper) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (
        typeof navigator !== "undefined" &&
        "userActivation" in navigator &&
        !navigator.userActivation.hasBeenActive
      ) {
        return;
      }
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isRunningPaper]);

  useEffect(() => {
    if (!examStarted || submitted || paused || confirmExitOpen) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [examStarted, submitted, paused, confirmExitOpen]);

  function finalizeExam() {
    if (gradedRef.current) return;
    gradedRef.current = true;
    let correctCount = 0;

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]!;
      const ans = answers[i];
      const ok = ans !== undefined && checkProblemAnswer(q, ans);
      if (ok) correctCount++;
      const diagnosis = !ok && ans !== undefined ? diagnoseMisconception(q, ans) : undefined;
      // Exam-bank items have no world topic to track mastery against.
      if (q.instanceId.startsWith("bank-")) continue;
      recordAttemptOutcome({
        worldId: "exam-hall",
        band,
        topicId: q.topicId,
        solvedFirstTry: ok,
        solvedEventually: ok,
        misconceptionCode: diagnosis?.code,
      });
    }

    completeSession({
      worldId: "exam-hall",
      band,
      firstTryCount: correctCount,
      totalQuestions: questions.length,
    });
    setConfirmSubmitOpen(false);
    setConfirmExitOpen(false);
    setSubmitted(true);
  }

  // Auto-submit cleanly if timer expires
  useEffect(() => {
    if (examStarted && secondsLeft === 0 && !submitted) {
      finalizeExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examStarted, secondsLeft, submitted]);

  function startFreshCbt() {
    const nextAttempt = attemptNo + 1;
    const nextQs = buildExamPaper({
      band,
      paperId: spec.id,
      count: spec.count,
      seed: 9109 + nextAttempt * 7919 + progress.totalSessions * 3571 + band.length * 41,
      weakTopics: getWeakTopicsForBand(progress, band),
      secondaryFocus: paperFocus,
    });
    gradedRef.current = false;
    setAttemptNo(nextAttempt);
    setQuestions(nextQs);
    setIdx(0);
    setAnswers({});
    setFlagged({});
    setSecondsLeft(spec.durationSeconds);
    setPaused(false);
    setSubmitted(false);
    setConfirmSubmitOpen(false);
    setConfirmExitOpen(false);
    setExamStarted(true);
  }

  function discardAndReturnToLobby() {
    gradedRef.current = false;
    setExamStarted(false);
    setSubmitted(false);
    setConfirmExitOpen(false);
    setConfirmSubmitOpen(false);
    setAnswers({});
    setFlagged({});
    setIdx(0);
    setSecondsLeft(spec.durationSeconds);
  }

  const results = useMemo(() => {
    if (!submitted) return null;
    const items = questions.map((q, i) => {
      const raw = answers[i];
      const correct = raw !== undefined && checkProblemAnswer(q, raw);
      const diagnosis = !correct && raw !== undefined ? diagnoseMisconception(q, raw) : null;
      return { problem: q, index: i, raw, correct, diagnosis };
    });
    const correctCount = items.filter((r) => r.correct).length;
    const pct = Math.round((correctCount / Math.max(1, items.length)) * 100);
    const grade = getExamGrade(pct, band);
    const timeUsed = spec.durationSeconds - secondsLeft;
    return { items, correctCount, pct, grade, timeUsed };
  }, [submitted, questions, answers, band, spec.durationSeconds, secondsLeft]);

  if (submitted && results) {
    return (
      <section
        aria-label="Exam CBT Diagnostic Report"
        data-testid="cbt-results-card"
        className="mx-auto max-w-4xl w-full px-3 sm:px-6 py-5 flex flex-col gap-5"
      >
        <div className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-line pb-4">
            <div className="flex flex-col gap-1">
              <span className="w-fit rounded-full bg-adire text-chalk px-3 py-0.5 font-display font-extrabold text-xs">
                {spec.title} · Completed
              </span>
              <h2 className="font-display font-black text-2xl sm:text-3xl">
                Score: {results.correctCount} / {results.items.length} ({results.pct}%)
              </h2>
              <p className="font-mono text-xs font-bold text-ink/70">
                Time used: {formatTimer(results.timeUsed)} · {CLASS_BAND_META[band].label[lang]}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-5 py-3 text-center">
              <div className="text-[11px] font-extrabold text-ink/75">Estimated Grade</div>
              <div className="font-display font-black text-3xl leading-none mt-1">{results.grade.code}</div>
              <div className="text-[11px] font-bold mt-1">{results.grade.remark}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={startFreshCbt}
              className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-adire hover:border-adire-lip"
            >
              Take New CBT Paper
            </button>
            <button
              type="button"
              onClick={discardAndReturnToLobby}
              className="min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/25"
            >
              Exams Lobby
            </button>
            {onExitExamHall && (
              <button
                type="button"
                onClick={onExitExamHall}
                className="min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/25"
              >
                Back to Path
              </button>
            )}
            <Link
              href="/report"
              className="min-h-[48px] rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs inline-flex items-center hover:bg-ink hover:text-danfo"
            >
              {copy.progressReport}
            </Link>
          </div>
        </div>

        {/* Question-by-Question Review */}
        <div className="flex flex-col gap-3">
          <h3 className="font-display font-black text-lg sm:text-xl">
            Full Paper Review &amp; Worked Solutions
          </h3>
          {results.items.map(({ problem, index, raw, correct, diagnosis }) => {
            const sourceWorld =
              Object.values(WORLD_META_MAP).find((w) =>
                w.bandTopics[band].some((t) => t.id === problem.topicId),
              ) ?? WORLD_META_MAP["motor-park"];

            return (
              <article
                key={problem.instanceId}
                className={`rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col gap-2.5 ${correct ? "border-l-8 border-l-leaf" : "border-l-8 border-l-laterite"
                  }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-extrabold text-xs text-adire">
                    Q{index + 1} · {problem.topicLabel[lang]}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-display font-extrabold text-[11px] ${correct ? "bg-leaf text-chalk" : "bg-laterite text-chalk"
                      }`}
                  >
                    {correct ? "Correct" : raw === undefined ? "Skipped" : "Incorrect"}
                  </span>
                </div>

                <p className="font-bold text-sm sm:text-base">
                  <MathText text={problem.prompt[lang]} />
                </p>

                <div className="flex flex-wrap gap-3 font-mono text-xs font-bold">
                  <span>
                    Your answer: <MathText text={formatSubmittedChoice(problem, raw, lang)} />
                  </span>
                  <span className="text-leaf">
                    Correct: <MathText text={problem.displayAnswer} />
                  </span>
                </div>

                {diagnosis && (
                  <p className="rounded-xl border border-danfo-lip bg-danfo/20 px-3 py-2 text-xs sm:text-sm font-bold">
                    Diagnosis ({diagnosis.label[lang]}): <MathText text={diagnosis.explanation[lang]} />
                  </p>
                )}

                <ol className="flex flex-col gap-1 border-t border-line pt-2 text-xs sm:text-sm">
                  {problem.workingSteps[lang].map((step, sIdx) => (
                    <li key={sIdx} className="font-mono">
                      {sIdx + 1}. <MathText text={step} />
                    </li>
                  ))}
                </ol>

                {!correct && (
                  <div className="pt-1">
                    <Link
                      href={`${sourceWorld.route}?topic=${encodeURIComponent(problem.topicId)}`}
                      className="min-h-[44px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-3.5 py-2 font-display font-extrabold text-xs inline-flex items-center hover:bg-ankara"
                    >
                      Drill {problem.topicLabel[lang]} (5 Qs) &rarr;
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  // Pre-Exam Lobby & Assessment Hub (timer does NOT start until candidate confirms!)
  if (!examStarted) {
    return (
      <section
        aria-label="Mock Exams and Placement Hub"
        data-testid="cbt-pre-exam-lobby"
        className="mx-auto max-w-4xl w-full px-3 sm:px-6 py-5 sm:py-7 flex flex-col gap-5"
      >
        <div className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="rounded-full bg-adire/12 text-adire px-3 py-0.5 font-display font-extrabold text-xs">
                Official CBT Simulator · Timer Paused Until Start
              </span>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-ink mt-1.5">
                {spec.title}
              </h1>
              <p className="text-xs sm:text-sm text-ink/70 mt-0.5">
                Choose your exam paper level, review the rules below, and press Start Timed Exam when you are ready.
              </p>
            </div>
            <div className="rounded-2xl border-2 border-danfo-lip bg-danfo/20 px-4 py-2.5 text-center shrink-0">
              <div className="text-[11px] font-extrabold text-ink/70">Paper Spec</div>
              <div className="font-display font-black text-lg text-ink">
                {spec.count} Qs · {Math.round(spec.durationSeconds / 60)} min
              </div>
            </div>
          </div>

          {/* Paper Level Picker */}
          <div className="flex flex-col gap-2 border-t border-line pt-4">
            <span className="font-display font-extrabold text-xs text-ink/75">
              Select Exam Paper Level
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Exam paper level">
              {CLASS_BANDS.map((b) => {
                const active = band === b;
                return (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={active}
                    data-testid={`cbt-lobby-band-${b}`}
                    onClick={() => setClassBand(b)}
                    className={`min-h-[46px] rounded-xl border-2 border-b-4 px-3 py-2 font-display font-extrabold text-xs cursor-pointer ${
                      active
                        ? "border-adire-lip bg-adire text-chalk"
                        : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
                    }`}
                  >
                    {CLASS_BAND_META[b].short}
                  </button>
                );
              })}
            </div>

            {band === "sss" && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-bold text-ink/70">SSS Paper Track:</span>
                {(
                  [
                    { id: "all" as const, label: "Core + Further" },
                    { id: "core" as const, label: "WAEC Core" },
                    { id: "further" as const, label: "Further Maths" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={secondaryFocus === t.id}
                    onClick={() => setSecondaryFocus(t.id)}
                    className={`min-h-[36px] rounded-lg border px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
                      secondaryFocus === t.id
                        ? "border-danfo-lip bg-danfo text-ink"
                        : "border-line bg-surface-soft text-ink/75 hover:text-ink"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Paper length: quick warm-up or the real exam's length and timing */}
          {paperFormats.length > 1 && (
            <div className="flex flex-col gap-2 border-t border-line pt-4">
              <span className="font-display font-extrabold text-xs text-ink/75">Paper length</span>
              <div
                className={`grid grid-cols-1 gap-2 ${paperFormats.length > 3 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}
                role="group"
                aria-label="Paper length"
              >
                {paperFormats.map((f) => {
                  const active = spec.id === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={active}
                      data-testid={`cbt-paper-${f.id}`}
                      onClick={() => {
                        setPaperId(f.id);
                        setSecondsLeft(f.durationSeconds);
                      }}
                      className={`min-h-[56px] rounded-xl border-2 border-b-4 px-3 py-2 text-left cursor-pointer ${
                        active
                          ? "border-adire-lip bg-adire text-chalk"
                          : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
                      }`}
                    >
                      <span className="block font-display font-extrabold text-xs">{f.title}</span>
                      <span className={`block text-[11px] ${active ? "text-chalk/85" : "text-ink/65"}`}>
                        {f.count} Qs · {Math.round(f.durationSeconds / 60)} min
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-ink/65">{spec.note}</p>
            </div>
          )}

          {/* Exam Conditions Checklist */}
          <div className="rounded-2xl border border-line bg-surface-soft p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-bold text-ink/85">
            <div>
              <div className="font-display font-extrabold text-adire">1. Strict Countdown</div>
              <p className="mt-0.5 text-ink/70">
                Clock begins only after you click Start. Paper auto-grades at 00:00.
              </p>
            </div>
            <div>
              <div className="font-display font-extrabold text-adire">2. Exam Tools Ready</div>
              <p className="mt-0.5 text-ink/70">
                Question navigator, Flag for Review, Scratchpad, and Formula Sheet included.
              </p>
            </div>
            <div>
              <div className="font-display font-extrabold text-adire">3. Protected Session</div>
              <p className="mt-0.5 text-ink/70">
                No hints during the paper. Exiting early asks confirmation so work is never lost.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Link
              href="/"
              className="min-h-[46px] rounded-xl border-2 border-line bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs inline-flex items-center hover:bg-danfo/20"
            >
              &larr; Back to Learning Path
            </Link>
            <button
              type="button"
              data-testid="cbt-start-exam-btn"
              onClick={startFreshCbt}
              className="min-h-[52px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-7 py-3 font-display font-black text-base cursor-pointer hover:bg-adire hover:border-adire-lip"
            >
              Start Timed Exam ({spec.count} Qs) &rarr;
            </button>
          </div>
        </div>

        {/* Exam question bank: untimed practice by exam and topic */}
        <Link
          href="/past-questions"
          data-testid="cbt-question-bank-link"
          className="rounded-2xl border-2 border-adire-lip border-b-4 bg-surface p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-adire/10"
        >
          <div>
            <span className="font-display font-extrabold text-xs text-adire">Exam Question Bank</span>
            <h2 className="font-display font-black text-lg text-ink">
              Exam-style questions by topic, plus class practice from Primary 1 to SSS 3
            </h2>
            <p className="text-xs text-ink/70">Untimed, one at a time, with worked steps and examiner warnings after each answer.</p>
          </div>
          <span aria-hidden="true" className="font-display font-black text-adire text-xl">&rarr;</span>
        </Link>

        {/* Companion Placement Diagnostic Card */}
        <div className="rounded-2xl border-2 border-line bg-surface p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-display font-extrabold text-xs text-adire">
              Adaptive Level Finder
            </span>
            <h2 className="font-display font-black text-lg text-ink">
              Not sure which paper fits best? Take the 3-Minute Check
            </h2>
            <p className="text-xs text-ink/70">
              6 adaptive questions across Primary, JSS, and SSS to pinpoint your exact starting level.
            </p>
          </div>
          <Link
            href="/diagnostic"
            data-testid="exams-hub-diagnostic-link"
            className="min-h-[46px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-5 py-2.5 font-display font-extrabold text-xs sm:text-sm inline-flex items-center hover:bg-ankara"
          >
            Start 3-Min Check &rarr;
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div
      data-testid="exam-cbt-runner"
      className="mx-auto max-w-6xl w-full px-3 sm:px-6 py-4 flex flex-col gap-4"
    >
      {/* Top CBT Control Bar */}
      <div className="rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-display font-extrabold text-xs text-danfo">
            {spec.title}
          </span>
          <span className="font-mono text-xs font-bold">
            Answered {answeredCount}/{questions.length} · Flagged {flaggedCount}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="timer"
            aria-live={isLowTime ? "polite" : "off"}
            data-testid="cbt-timer"
            className={`min-h-[44px] rounded-xl border-2 px-3.5 py-2 font-mono text-base font-bold inline-flex items-center ${isLowTime
              ? "border-laterite-lip bg-laterite text-chalk"
              : "border-danfo-lip bg-danfo text-ink"
              }`}
          >
            {formatTimer(secondsLeft)}
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="min-h-[44px] rounded-xl border border-chalk/35 bg-ink/35 text-chalk px-3 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo hover:text-ink"
          >
            {paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            onClick={() => setShowScratchpad((s) => !s)}
            aria-pressed={showScratchpad}
            data-testid="cbt-scratchpad-btn"
            className={`min-h-[44px] rounded-xl border px-3 py-2 font-display font-extrabold text-xs cursor-pointer ${showScratchpad
              ? "border-danfo-lip bg-danfo text-ink"
              : "border-chalk/35 bg-ink/35 text-chalk hover:bg-danfo hover:text-ink"
              }`}
          >
            {copy.scratchpad}
          </button>
          {(band === "jss" || band === "sss") && (
            <button
              type="button"
              onClick={() => setShowFormulas((f) => !f)}
              aria-pressed={showFormulas}
              data-testid="cbt-formula-btn"
              className={`min-h-[44px] rounded-xl border px-3 py-2 font-display font-extrabold text-xs cursor-pointer ${showFormulas
                ? "border-danfo-lip bg-danfo text-ink"
                : "border-chalk/35 bg-ink/35 text-chalk hover:bg-danfo hover:text-ink"
                }`}
            >
              Formulas
            </button>
          )}
          <button
            type="button"
            data-testid="cbt-submit-btn"
            onClick={() => setConfirmSubmitOpen(true)}
            className="min-h-[44px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo hover:text-ink"
          >
            Submit Paper
          </button>
          <button
            type="button"
            data-testid="cbt-exit-btn"
            onClick={() => setConfirmExitOpen(true)}
            className="min-h-[44px] rounded-xl border border-chalk/40 bg-ink/35 text-chalk px-3 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-laterite"
          >
            Exit Exam
          </button>
        </div>
      </div>

      {/* Confirm Early Exit Dialog */}
      {confirmExitOpen && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="Confirm leaving timed exam"
          data-testid="cbt-exit-confirm-dialog"
          className="rounded-2xl border-2 border-laterite-lip border-b-4 bg-laterite text-chalk p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-col gap-0.5">
            <p className="font-display font-black text-sm sm:text-base">
              Leave timed exam early?
            </p>
            <p className="text-xs text-chalk/90">
              Timer is paused at {formatTimer(secondsLeft)}. You have answered {answeredCount} of{" "}
              {questions.length} questions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="cbt-exit-cancel"
              onClick={() => setConfirmExitOpen(false)}
              className="min-h-[44px] rounded-xl border-2 border-line-strong border-b-4 bg-surface text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo"
            >
              Keep Working
            </button>
            {answeredCount > 0 && (
              <button
                type="button"
                data-testid="cbt-exit-grade"
                onClick={finalizeExam}
                className="min-h-[44px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer"
              >
                Grade Answered ({answeredCount})
              </button>
            )}
            <button
              type="button"
              data-testid="cbt-exit-discard"
              onClick={discardAndReturnToLobby}
              className="min-h-[44px] rounded-xl border-2 border-chalk/50 bg-ink text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer"
            >
              Discard &amp; Exit
            </button>
          </div>
        </div>
      )}

      {/* Optional Formula Reference Sheet */}
      {showFormulas && (
        <section
          aria-label="Formula reference sheet"
          className="rounded-2xl border-2 border-line bg-surface p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          {QUICK_FORMULAS.map((f) => (
            <div key={f.label} className="rounded-xl border border-line-strong bg-surface-soft p-3">
              <div className="font-display font-extrabold text-xs text-adire mb-1.5">
                {f.label}
              </div>
              <MathFormula latex={f.latex} />
            </div>
          ))}
        </section>
      )}

      {/* Confirmation Banner */}
      {confirmSubmitOpen && (
        <div
          role="alertdialog"
          aria-label="Confirm paper submission"
          className="rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo/30 text-ink p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="font-bold text-sm">
            {answeredCount < questions.length
              ? `You have ${questions.length - answeredCount} unanswered question(s). Submit paper now?`
              : `All ${questions.length} questions answered. Ready to grade your paper?`}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="cbt-confirm-submit"
              onClick={finalizeExam}
              className="min-h-[44px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer"
            >
              Yes, Grade Now
            </button>
            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(false)}
              className="min-h-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer"
            >
              Keep Working
            </button>
          </div>
        </div>
      )}

      {/* Main CBT Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_270px] gap-4 items-start">
        <div className="flex flex-col gap-3 min-w-0">
          {paused ? (
            <div className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-8 text-center flex flex-col items-center gap-3">
              <h2 className="font-display font-black text-2xl">Exam Paused</h2>
              <p className="text-sm text-ink/75">
                Question hidden while timer is paused. Tap Resume when ready.
              </p>
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-6 py-2 font-display font-extrabold text-sm cursor-pointer"
              >
                Resume Exam
              </button>
            </div>
          ) : (
            current && (
              <div
                data-testid="cbt-active-question"
                className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-adire/10 text-adire px-3 py-0.5 font-display font-extrabold text-xs">
                      Question {idx + 1} of {questions.length}
                    </span>
                    <span className="font-mono text-xs font-bold text-ink/55">
                      {current.nerdcTag}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-pressed={Boolean(flagged[idx])}
                    data-testid="cbt-flag-btn"
                    onClick={() =>
                      setFlagged((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className={`min-h-[44px] rounded-xl border-2 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${flagged[idx]
                      ? "border-danfo-lip bg-danfo text-ink"
                      : "border-line bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                  >
                    {flagged[idx] ? "Flagged" : "Flag for Review"}
                  </button>
                </div>

                <h2 className="font-display font-extrabold text-lg sm:text-2xl leading-snug">
                  <MathText text={current.prompt[lang]} />
                </h2>

                {current.diagram && <VisualDiagram diagram={current.diagram} lang={lang} />}

                {answers[idx] !== undefined && current.interaction.kind !== "choice" && (
                  <div className="rounded-xl border-2 border-leaf-lip bg-leaf/15 px-3 py-2 font-mono text-xs font-bold text-ink">
                    Response recorded: {formatSubmittedChoice(current, answers[idx], lang)}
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
                            data-testid={`cbt-choice-${oIdx}`}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [idx]: opt.id }))
                            }
                            className={`min-h-[54px] rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold text-base flex items-center gap-3 cursor-pointer ${selected
                              ? "border-adire-lip bg-adire text-chalk"
                              : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/15 hover:border-danfo-lip"
                              }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-xl border-2 font-mono text-xs font-bold flex items-center justify-center shrink-0 ${selected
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
                      onDraftChange={(val) =>
                        setAnswers((prev) => {
                          if (val === null) {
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

                  {current.interaction.kind === "fraction-tray" && (
                    <FractionTrayInput
                      key={current.instanceId}
                      totalCells={current.interaction.totalCells}
                      columns={current.interaction.columns}
                      itemLabel={current.interaction.itemLabel}
                      lang={lang}
                      still={still}
                      hideSubmitButton
                      onDraftChange={(val) =>
                        setAnswers((prev) => {
                          if (val === null) {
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
                      onDraftChange={(val) =>
                        setAnswers((prev) => {
                          if (val === null) {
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
                </div>

                {/* Prev / Next Navigation */}
                <div className="flex items-center justify-between gap-2 border-t-2 border-line pt-3">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer disabled:opacity-40 hover:bg-danfo/25"
                  >
                    &larr; Previous
                  </button>
                  {idx < questions.length - 1 ? (
                    <button
                      type="button"
                      data-testid="cbt-next-btn"
                      onClick={() => setIdx((i) => Math.min(questions.length - 1, i + 1))}
                      className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-5 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-ink hover:text-danfo"
                    >
                      Next &rarr;
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmSubmitOpen(true)}
                      className="min-h-[44px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-xs cursor-pointer"
                    >
                      Finish &amp; Grade
                    </button>
                  )}
                </div>
              </div>
            )
          )}

          <ScratchpadDrawer
            open={showScratchpad}
            title={copy.scratchpad}
            onClose={() => setShowScratchpad(false)}
          />
        </div>

        {/* Question Navigator Grid */}
        <aside
          aria-label="Question navigator"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-sm">Question Grid</h3>
            <button
              type="button"
              onClick={() => setConfirmExitOpen(true)}
              className="text-xs font-bold text-adire underline cursor-pointer"
            >
              Exit CBT
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {questions.map((_, qIdx) => {
              const isCurrent = qIdx === idx;
              const isAnswered = answers[qIdx] !== undefined;
              const isFlagged = Boolean(flagged[qIdx]);
              return (
                <button
                  key={qIdx}
                  type="button"
                  onClick={() => setIdx(qIdx)}
                  aria-label={`Question ${qIdx + 1}${isAnswered ? ", answered" : ""}${isFlagged ? ", flagged" : ""}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`min-h-[44px] rounded-xl border-2 font-mono text-xs font-bold cursor-pointer ${isCurrent
                    ? "border-adire-lip bg-adire text-chalk"
                    : isFlagged
                      ? "border-danfo-lip border-dashed bg-danfo text-ink"
                      : isAnswered
                        ? "border-leaf-lip bg-leaf text-chalk"
                        : "border-line bg-surface-soft text-ink hover:bg-danfo/25"
                    }`}
                >
                  {qIdx + 1}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-line text-[11px] font-bold text-ink/70">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-leaf inline-block" />
              Answered
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-danfo border border-danfo-lip border-dashed inline-block" />
              Flagged
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-adire inline-block" />
              Active
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
