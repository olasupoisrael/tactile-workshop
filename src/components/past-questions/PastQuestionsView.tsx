// src/components/past-questions/PastQuestionsView.tsx
// Exam question bank: pick an exam and topic, answer one question at a time,
// then see the worked steps. Light on data: everything is bundled text.
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MathText } from "@/components/math/MathText";
import { AppShell } from "@/components/nav/AppShell";
import { WORLD_META_MAP } from "@/lib/curriculum/world-meta";
import {
  EXAM_BOARD_LABELS,
  describeSource,
  getBankBoards,
  getBankQuestions,
  getBankTopics,
  type ExamBoard,
} from "@/lib/past-questions";
import { playFeedbackChime, useAudioEnabled } from "@/lib/speech-prefs";

const LETTERS = ["A", "B", "C", "D"] as const;

export function PastQuestionsView() {
  const boards = getBankBoards();
  const [exam, setExam] = useState<ExamBoard>(boards.includes("waec") ? "waec" : boards[0]);
  const [topic, setTopic] = useState<string>("");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, done: 0 });
  const audioOn = useAudioEnabled();

  const topics = useMemo(() => getBankTopics(exam), [exam]);
  const questions = useMemo(
    () => getBankQuestions({ exam, topic: topic || undefined }),
    [exam, topic],
  );
  const q = questions[idx % Math.max(1, questions.length)];
  const answered = picked !== null;
  const correct = answered && picked === q?.answerIndex;

  function reset(nextExam: ExamBoard, nextTopic: string) {
    setExam(nextExam);
    setTopic(nextTopic);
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
  }

  return (
    <AppShell active="exams">
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h1 className="font-display font-black text-2xl text-ink">Exam Question Bank</h1>
          <p className="text-sm text-ink/70">
            Practise in the style of WAEC, JAMB, BECE and Common Entrance. Every question has worked steps.
            For a timed paper, use{" "}
            <Link href="/exam-hall" className="font-bold text-adire underline">
              Mock Exams
            </Link>
            .
          </p>
        </header>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Exam">
          {boards.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={exam === b}
              data-testid={`pq-exam-${b}`}
              onClick={() => reset(b, "")}
              className={`min-h-[42px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
                exam === b
                  ? "border-adire-lip bg-adire text-chalk"
                  : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
              }`}
            >
              {EXAM_BOARD_LABELS[b]}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1 text-xs font-display font-extrabold text-ink/75">
          Topic
          <select
            id="pq-topic"
            name="pq-topic"
            value={topic}
            data-testid="pq-topic"
            onChange={(e) => reset(exam, e.target.value)}
            className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface px-3 font-display font-bold text-sm text-ink"
          >
            <option value="">All topics ({getBankQuestions({ exam }).length} questions)</option>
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
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-ink/60">
              <span>
                {q.topic} · {describeSource(q)}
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
              <div
                data-testid="pq-steps"
                className={`rounded-xl border-2 p-3 flex flex-col gap-1.5 ${
                  correct ? "border-leaf-lip bg-leaf/10" : "border-laterite-lip bg-laterite/10"
                }`}
              >
                <p className="font-display font-extrabold text-sm text-ink">
                  {correct ? "Correct!" : `The answer is ${LETTERS[q.answerIndex]}.`} Worked steps:
                </p>
                <ol className="list-decimal pl-5 text-sm text-ink/85 flex flex-col gap-0.5">
                  {q.steps.map((step, i) => (
                    <li key={i}>
                      <MathText text={step} />
                    </li>
                  ))}
                </ol>
                {!correct && (
                  <Link
                    href={WORLD_META_MAP[q.worldId].route}
                    className="text-xs font-display font-extrabold text-adire underline"
                  >
                    Practise this in {WORLD_META_MAP[q.worldId].title.en}
                  </Link>
                )}
              </div>
            )}

            <div className="flex justify-end">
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

        <p className="text-[11px] text-ink/60">
          These are SabiMaths questions written in each exam&apos;s style. Official past papers will be
          marked with their year and paper number when added.
        </p>
      </div>
    </AppShell>
  );
}
