// src/components/past-questions/PastQuestionsView.tsx
// Question bank with two ways in: "Exam style" (WAEC Core / Further, JAMB,
// BECE, Common Entrance) and "By class" (Primary 1 – SSS 3, term by term).
// Answer one question at a time, then see the worked steps and, for WAEC
// items, the mistake examiners keep reporting. Light on data: all bundled text.
"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MathText } from "@/components/math/MathText";
import { ChalkboardWorking } from "@/components/past-questions/BoardWorkingView";
import { AppShell } from "@/components/nav/AppShell";
import { WORLD_META_MAP } from "@/lib/curriculum/world-meta";
import {
  CLASS_LEVELS,
  CLASS_LEVEL_META,
  SYLLABI,
  describeClassItem,
  describeFmpScope,
  getClassQuestions,
  getClassTopics,
  hasClassFurther,
  type ClassLevel,
  type Term,
} from "@/lib/class-practice";
import { recordAttemptOutcome, type ClassBand } from "@/lib/progress-storage";
import {
  EXAM_BOARD_LABELS,
  describeSource,
  getBankBoards,
  getBankQuestions,
  getBankTopics,
  hasFurtherTrack,
  type BankTrack,
  type ExamBoard,
} from "@/lib/past-questions";
import {
  WAEC_EXAMINER_INSIGHTS,
  WAEC_EXAMINER_STRENGTHS,
  WAEC_REPORT_LINKS,
} from "@/lib/past-questions/examiner-insights";
import type { BankItem } from "@/lib/past-questions/types";
import { playFeedbackChime, useAudioEnabled } from "@/lib/speech-prefs";

const LETTERS = ["A", "B", "C", "D"] as const;
const TERM_LABELS: Record<Term, string> = {
  1: "1st term",
  2: "2nd term",
  3: "3rd term",
};

type Mode = "exam" | "class";
type CardItem = BankItem & { source: string; examinerNote?: string; section?: string };

const chip = (active: boolean) =>
  `min-h-[42px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
    active
      ? "border-adire-lip bg-adire text-chalk"
      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
  }`;

const selectClass =
  "min-h-[44px] w-full rounded-xl border-2 border-line-strong bg-surface px-3 font-display font-bold text-sm text-ink";

const noopSubscribe = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
};

export function PastQuestionsView() {
  const boards = getBankBoards();
  const search = useSyncExternalStore(
    noopSubscribe,
    () => (typeof window === "undefined" ? "" : window.location.search),
    () => "",
  );
  const urlInit = useMemo(() => {
    const sp = new URLSearchParams(search);
    const m = sp.get("mode");
    const lvl = sp.get("level");
    const tr = sp.get("track");
    const tm = Number(sp.get("term"));
    const tp = sp.get("topic");
    return {
      mode: m === "class" || m === "exam" ? (m as Mode) : null,
      level: lvl && (CLASS_LEVELS as readonly string[]).includes(lvl) ? (lvl as ClassLevel) : null,
      track: tr === "core" || tr === "further" ? (tr as BankTrack) : null,
      term: tm === 0 || tm === 1 || tm === 2 || tm === 3 ? (tm as Term | 0) : null,
      topic: tp ?? null,
    };
  }, [search]);

  const [modeOverride, setMode] = useState<Mode | null>(null);
  const [exam, setExam] = useState<ExamBoard>(boards.includes("waec") ? "waec" : boards[0]);
  const [trackOverride, setTrack] = useState<BankTrack | null>(null);
  const [levelOverride, setLevel] = useState<ClassLevel | null>(null);
  const [termOverride, setTerm] = useState<Term | 0 | null>(null);
  const [topicOverride, setTopic] = useState<string | null>(null);
  const [seed, setSeed] = useState(1);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, done: 0 });
  const audioOn = useAudioEnabled();

  const mode: Mode = modeOverride ?? urlInit.mode ?? "exam";
  const level: ClassLevel = levelOverride ?? urlInit.level ?? "jss1";
  const track: BankTrack = trackOverride ?? urlInit.track ?? "core";
  const term: Term | 0 = termOverride ?? urlInit.term ?? 0;
  const topic: string = topicOverride ?? urlInit.topic ?? "";

  const showTrack = mode === "exam" ? hasFurtherTrack(exam) : hasClassFurther(level);
  const activeTrack: BankTrack | undefined = showTrack ? track : undefined;

  const topics = useMemo(
    () => (mode === "exam" ? getBankTopics(exam, activeTrack) : getClassTopics(level, term || undefined, activeTrack)),
    [mode, exam, activeTrack, level, term],
  );

  const scopeItems: CardItem[] = useMemo(() => {
    if (mode === "exam") {
      return getBankQuestions({ exam, track: activeTrack }).map((q) => ({
        ...q,
        source: describeSource(q),
        examinerNote: q.examinerNote,
      }));
    }
    return getClassQuestions({
      level,
      term: term || undefined,
      track: activeTrack,
      seed,
    }).map((q) => ({
      ...q,
      source: describeClassItem(q),
    }));
  }, [mode, exam, activeTrack, level, term, seed]);

  const hasFreshNumbers = mode === "class" && scopeItems.some((q) => q.section);

  const questions = useMemo(
    () => (topic ? scopeItems.filter((q) => q.topic === topic) : scopeItems),
    [scopeItems, topic],
  );

  const q = questions[idx % Math.max(1, questions.length)];
  const answered = picked !== null;
  const correct = answered && picked === q?.answerIndex;

  function restart() {
    setTopic("");
    setIdx(0);
    setPicked(null);
    setScore({ right: 0, done: 0 });
  }

  function choose(i: number) {
    if (answered || !q) return;
    setPicked(i);
    const ok = i === q.answerIndex;
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), done: s.done + 1 }));
    if (audioOn) playFeedbackChime(ok ? "correct" : "wrong");

    if (mode === "class") {
      const resolvedTrack = activeTrack ?? "core";
      const syllabus = SYLLABI.find((s) => s.level === level && s.track === resolvedTrack);
      const ch = syllabus?.chapters.find((c) => c.title === q.topic);
      const topicKey = ch
        ? `cls-${level}-${resolvedTrack === "further" ? "fm" : "core"}-c${ch.n}`
        : `cls-${level}-${resolvedTrack === "further" ? "fm" : "core"}-mix`;
      recordAttemptOutcome({
        worldId: q.worldId,
        band: CLASS_LEVEL_META[level].band,
        topicId: topicKey,
        solvedFirstTry: ok,
        solvedEventually: ok,
      });
    } else {
      const band: ClassBand =
        exam === "common-entrance" ? "p4_6" : exam === "bece" ? "jss" : "sss";
      const fallbackTopic = WORLD_META_MAP[q.worldId].bandTopics[band][0]?.id ?? `exam-${exam}`;
      recordAttemptOutcome({
        worldId: q.worldId,
        band,
        topicId: fallbackTopic,
        solvedFirstTry: ok,
        solvedEventually: ok,
      });
    }
  }

  const insights = WAEC_EXAMINER_INSIGHTS.filter((i) => i.track === track);

  const trackChips = showTrack && (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Paper">
      {(
        [
          { id: "core", label: "Core (General) Maths" },
          { id: "further", label: "Further Maths" },
        ] as const
      ).map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={track === t.id}
          data-testid={`pq-track-${t.id}`}
          onClick={() => {
            setTrack(t.id);
            restart();
          }}
          className={`min-h-[36px] rounded-lg border px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
            track === t.id
              ? "border-danfo-lip bg-danfo text-ink"
              : "border-line bg-surface-soft text-ink/75 hover:text-ink"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  return (
    <AppShell active="exams">
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h1 className="font-display font-black text-2xl text-ink">Question Bank</h1>
          <p className="text-sm text-ink/70">
            Practise in the style of each exam, or class by class from Primary 1 to SSS 3. Every question has worked
            steps. For a timed paper, use{" "}
            <Link href="/exam-hall" className="font-bold text-adire underline">
              Mock Exams
            </Link>
            .
          </p>
        </header>

        <div
          className="grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-line bg-surface-soft p-1"
          role="group"
          aria-label="Practice by"
        >
          {(
            [
              { id: "exam", label: "Exam style" },
              { id: "class", label: "By class" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              data-testid={`pq-mode-${m.id}`}
              onClick={() => {
                setMode(m.id);
                restart();
              }}
              className={`min-h-[44px] rounded-xl font-display font-extrabold text-sm cursor-pointer ${
                mode === m.id ? "bg-adire text-chalk" : "text-ink/75 hover:bg-danfo/20"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {mode === "exam" ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Exam">
              {boards.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={exam === b}
                  data-testid={`pq-exam-${b}`}
                  onClick={() => {
                    setExam(b);
                    restart();
                  }}
                  className={chip(exam === b)}
                >
                  {EXAM_BOARD_LABELS[b]}
                </button>
              ))}
            </div>
            {trackChips}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-2 sm:items-end">
              <label className="flex flex-col gap-1 text-xs font-display font-extrabold text-ink/75">
                Class
                <select
                  id="pq-class"
                  name="pq-class"
                  value={level}
                  data-testid="pq-class"
                  onChange={(e) => {
                    setLevel(e.target.value as ClassLevel);
                    restart();
                  }}
                  className={selectClass}
                >
                  {CLASS_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {CLASS_LEVEL_META[l].label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Term">
                {([0, 1, 2, 3] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={term === t}
                    data-testid={`pq-term-${t}`}
                    onClick={() => {
                      setTerm(t);
                      restart();
                    }}
                    className={chip(term === t)}
                  >
                    {t === 0 ? "All terms" : TERM_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>
            {trackChips}
            {activeTrack === "further" && describeFmpScope(level, term || undefined) && (
              <p data-testid="pq-fmp-scope" className="text-xs text-ink/70">
                {describeFmpScope(level, term || undefined)}
              </p>
            )}
          </div>
        )}

        <label className="flex flex-col gap-1 text-xs font-display font-extrabold text-ink/75">
          Topic
          <select
            id="pq-topic"
            name="pq-topic"
            value={topic}
            data-testid="pq-topic"
            onChange={(e) => {
              setTopic(e.target.value);
              setIdx(0);
              setPicked(null);
              setScore({ right: 0, done: 0 });
            }}
            className={selectClass}
          >
            <option value="">All topics ({scopeItems.length} questions)</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        {q && (
          <section
            data-testid="pq-card"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-bold text-ink/60">
              <span>
                {q.topic}
                {q.section ? ` · ${q.section}` : ""} · {q.source}
              </span>
              <span>
                Question {(idx % questions.length) + 1} of {questions.length} · Score {score.right}/{score.done}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-base sm:text-lg text-ink">
              <MathText text={q.prompt} />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Answer options">
              {q.options.map((opt, i) => {
                const isAnswer = i === q.answerIndex;
                const state = !answered
                  ? "border-line border-b-line-strong bg-surface-soft hover:bg-danfo/20"
                  : isAnswer
                    ? "border-leaf-lip bg-leaf text-chalk"
                    : i === picked
                      ? "border-laterite-lip bg-laterite text-chalk"
                      : "border-line bg-surface-soft opacity-70";
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={answered}
                    data-testid={`pq-opt-${i}`}
                    onClick={() => choose(i)}
                    className={`min-h-[52px] rounded-2xl border-2 border-b-4 px-3 py-2 text-left font-bold text-sm flex items-center gap-3 cursor-pointer disabled:cursor-default ${state}`}
                  >
                    <span className="w-7 h-7 rounded-lg border-2 border-current flex items-center justify-center font-mono text-xs shrink-0">
                      {LETTERS[i]}
                    </span>
                    <MathText text={opt} />
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className="flex flex-col gap-2.5">
                <div
                  className={`rounded-xl border-2 px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${
                    correct ? "border-leaf-lip bg-leaf/10" : "border-laterite-lip bg-laterite/10"
                  }`}
                >
                  <span className="font-display font-extrabold text-sm text-ink">
                    {correct ? "Correct! See it on the board below." : `Not quite — the answer is ${LETTERS[q.answerIndex]}.`}
                  </span>
                  {!correct && (
                    <Link
                      href={WORLD_META_MAP[q.worldId].route}
                      className="text-xs font-display font-extrabold text-adire underline"
                    >
                      Practise this in {WORLD_META_MAP[q.worldId].title.en}
                    </Link>
                  )}
                </div>

                <ChalkboardWorking
                  testId="pq-steps"
                  title="On the board · Worked steps"
                  steps={q.steps}
                  answer={q.options[q.answerIndex]}
                  board={q.board}
                  highlightLastStep
                />
              </div>
            )}

            {answered && q.tip && (
              <div
                data-testid="pq-tip"
                className="rounded-xl border-2 border-adire-lip bg-adire/10 p-3 flex flex-col gap-1"
              >
                <p className="font-display font-extrabold text-xs text-ink">Quick trick</p>
                <p className="text-sm text-ink/85">
                  <MathText text={q.tip} />
                </p>
              </div>
            )}

            {answered && q.examinerNote && (
              <div
                data-testid="pq-examiner-note"
                className="rounded-xl border-2 border-danfo-lip bg-danfo/15 p-3 flex flex-col gap-1"
              >
                <p className="font-display font-extrabold text-xs text-ink">Examiner&apos;s warning</p>
                <p className="text-sm text-ink/85">
                  <MathText text={q.examinerNote} />
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">
              {hasFreshNumbers && (
                <button
                  type="button"
                  data-testid="pq-fresh"
                  onClick={() => {
                    setSeed((v) => v + 1);
                    setIdx(0);
                    setPicked(null);
                  }}
                  className="min-h-[48px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/20"
                >
                  New numbers
                </button>
              )}
              <button
                type="button"
                data-testid="pq-next"
                disabled={!answered}
                onClick={() => {
                  setIdx((i) => i + 1);
                  setPicked(null);
                }}
                className="min-h-[48px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer disabled:border-line disabled:bg-surface-soft disabled:text-ink/45 disabled:cursor-not-allowed"
              >
                Next question
              </button>
            </div>
          </section>
        )}

        {mode === "exam" && exam === "waec" && (
          <details data-testid="pq-insights" className="rounded-2xl border-2 border-line bg-surface-soft p-4 group">
            <summary className="cursor-pointer font-display font-extrabold text-sm text-ink">
              Where WAEC candidates lose marks ({track === "further" ? "Further Maths" : "Core Maths"})
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              <ul className="flex flex-col gap-2">
                {insights.map((i) => (
                  <li key={i.topic} className="rounded-xl border border-line bg-surface p-3 text-sm">
                    <p className="font-display font-extrabold text-ink">{i.topic}</p>
                    <p className="text-ink/80">{i.weakness}</p>
                    <p className="text-ink/80">
                      <span className="font-bold text-leaf-lip">Fix: </span>
                      <MathText text={i.tip} />
                    </p>
                  </li>
                ))}
              </ul>
              <div className="text-sm text-ink/80">
                <p className="font-display font-extrabold text-ink">Where candidates usually do well</p>
                <ul className="list-disc pl-5">
                  {WAEC_EXAMINER_STRENGTHS.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <p className="text-[11px] text-ink/65">
                Summarised from WAEC Chief Examiners&apos; reports, 2007 to 2023. Read the full reports on{" "}
                <a
                  href={WAEC_REPORT_LINKS[track]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-adire underline"
                >
                  WAEC e-Learning
                </a>{" "}
                (© The West African Examinations Council).
              </p>
            </div>
          </details>
        )}

        <p className="text-[11px] text-ink/60">
          {mode === "exam"
            ? "All questions are SabiMaths originals written in each exam's style. WAEC items target the mistakes examiners report; they are not WAEC past questions."
            : "Original SabiMaths questions. Primary 1 and JSS 1 – SSS 3 follow the chapter order of Learn Africa's New Method and New Concept Mathematics teacher's guides (each book split into three terms); Primary 2–6 follow the NERDC scheme of work; Further Maths follows the chapter order of New Further Mathematics Project 1–3 (each book split into three terms). Quick tricks are SabiMaths summaries of common exam methods."}
        </p>
      </div>
    </AppShell>
  );
}
