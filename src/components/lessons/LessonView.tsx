// src/components/lessons/LessonView.tsx
// A "See it first" lesson: one step per textbook section. Each step asks a
// quick guess, shows a picture to move, explains why in a few lines, gives the
// formula, then a fresh question with hints and board working.
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { FigureView } from "@/components/geometry/FigureView";
import { MathFormula, MathText } from "@/components/math/MathText";
import { AppShell } from "@/components/nav/AppShell";
import { ChalkboardWorking } from "@/components/past-questions/BoardWorkingView";
import { getLoadedSyllabus, loadSyllabus, subscribeSyllabi } from "@/lib/class-practice/syllabus/load";
import type { ClassLevel, ClassTrack } from "@/lib/class-practice/types";
import { createRng } from "@/lib/curriculum/types";
import { hashString } from "@/lib/past-questions/shuffle";
import type { Lesson, LessonStep } from "@/lib/lessons";
import { VISUALS } from "./visuals";

const LETTERS = ["A", "B", "C", "D"] as const;

function Card({ title, children, testId, tone = "line" }: { title: string; children: React.ReactNode; testId: string; tone?: "line" | "adire" | "danfo" }) {
  const border = tone === "adire" ? "border-adire-lip bg-adire/5" : tone === "danfo" ? "border-danfo-lip bg-danfo/10" : "border-line bg-surface";
  return (
    <section data-testid={testId} className={`rounded-2xl border-2 border-b-4 ${border} p-3.5 sm:p-4 flex flex-col gap-2.5`}>
      <h3 className="font-display font-extrabold text-sm text-ink">{title}</h3>
      {children}
    </section>
  );
}

function ThinkFirst({ step }: { step: LessonStep }) {
  const [picked, setPicked] = useState<number | null>(null);
  // Fixed shuffle per question so the answer is not always first.
  const order = useMemo(
    () => step.think.options.map((_, i) => i).sort((a, b) => hashString(`${step.section}:${a}`) - hashString(`${step.section}:${b}`)),
    [step],
  );
  return (
    <Card title="Think first" testId="lesson-think" tone="danfo">
      <p className="text-sm sm:text-base font-bold text-ink">{step.think.q}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Your guess">
        {order.map((oi, k) => {
          const isAnswer = oi === step.think.answer;
          const state =
            picked === null
              ? "border-line border-b-line-strong bg-surface hover:bg-danfo/20"
              : isAnswer
                ? "border-leaf-lip bg-leaf text-chalk"
                : oi === picked
                  ? "border-laterite-lip bg-laterite text-chalk"
                  : "border-line bg-surface opacity-60";
          return (
            <button
              key={oi}
              type="button"
              disabled={picked !== null}
              data-testid={`think-opt-${k}`}
              onClick={() => setPicked(oi)}
              className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3 py-1.5 text-left font-bold text-sm cursor-pointer disabled:cursor-default ${state}`}
            >
              {step.think.options[oi]}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className="text-sm font-bold text-ink" data-testid="think-after">
          {picked === step.think.answer ? "Good guess. " : "Not quite, and that's fine: guessing first helps it stick. "}
          {step.think.after}
        </p>
      )}
    </Card>
  );
}

function TryOne({ step, level, track, chapter }: { step: LessonStep; level: string; track: string; chapter: number }) {
  // Only this lesson's class is downloaded, not every class's question makers.
  const syl = useSyncExternalStore(
    subscribeSyllabi,
    () => getLoadedSyllabus(level as ClassLevel, track as ClassTrack),
    () => undefined,
  );
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadSyllabus(level as ClassLevel, track as ClassTrack).catch(() => {
      if (!cancelled) setLoadFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [level, track]);
  const makers = useMemo(
    () => syl?.chapters.find((c) => c.n === chapter)?.sections.find((s) => s.title === step.section)?.makers ?? [],
    [chapter, step.section, syl],
  );
  const [seed, setSeed] = useState(1);
  const [picked, setPicked] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const q = useMemo(() => {
    if (makers.length === 0) return null;
    const made = makers[(seed - 1) % makers.length](createRng(hashString(`lesson|${step.section}|${seed}`)));
    const order = [0, 1, 2, 3].sort((a, b) => hashString(`${made.prompt}:${a}`) - hashString(`${made.prompt}:${b}`));
    return { ...made, order, answer: order.indexOf(0) };
  }, [makers, seed, step.section]);
  if (!q) {
    if (syl || loadFailed) return null;
    return (
      <Card title="Try one" testId="lesson-try">
        <p className="text-sm font-bold text-ink/65" role="status" data-testid="lesson-try-loading">
          Getting a question ready…
        </p>
      </Card>
    );
  }
  const answered = picked !== null;
  // Hints: every working line but the last.
  const hintLines = q.steps.slice(0, Math.max(1, q.steps.length - 1));
  return (
    <Card title="Try one" testId="lesson-try">
      {q.figure && <FigureView key={`${step.section}-${seed}`} figure={q.figure} testId="try-figure" />}
      <p className="font-display font-extrabold text-base text-ink">
        <MathText text={q.prompt} />
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Answer options">
        {q.order.map((oi, k) => {
          const isAnswer = k === q.answer;
          const state = !answered
            ? "border-line border-b-line-strong bg-surface-soft hover:bg-danfo/20"
            : isAnswer
              ? "border-leaf-lip bg-leaf text-chalk"
              : k === picked
                ? "border-laterite-lip bg-laterite text-chalk"
                : "border-line bg-surface-soft opacity-70";
          return (
            <button
              key={k}
              type="button"
              disabled={answered}
              data-testid={`try-opt-${k}`}
              onClick={() => setPicked(k)}
              className={`min-h-[48px] rounded-2xl border-2 border-b-4 px-3 py-2 text-left font-bold text-sm flex items-center gap-3 cursor-pointer disabled:cursor-default ${state}`}
            >
              <span className="w-7 h-7 rounded-lg border-2 border-current flex items-center justify-center font-mono text-xs shrink-0">{LETTERS[k]}</span>
              <MathText text={q.options[oi]} />
            </button>
          );
        })}
      </div>
      {!answered && hints > 0 && (
        <ol className="flex flex-col gap-1 list-decimal pl-5 text-sm text-ink/85" data-testid="try-hints">
          {hintLines.slice(0, hints).map((h, i) => (
            <li key={i}>
              <MathText text={h} />
            </li>
          ))}
        </ol>
      )}
      {answered && (
        <ChalkboardWorking
          testId="try-board"
          title={picked === q.answer ? "Correct. On the board:" : `The answer is ${LETTERS[q.answer]}. On the board:`}
          promptText={q.prompt}
          steps={q.steps}
          answer={q.options[0]}
          board={q.board}
          highlightLastStep
          enableShare={false}
        />
      )}
      <div className="flex flex-wrap gap-2 justify-end">
        {!answered && hints < hintLines.length && (
          <button
            type="button"
            data-testid="try-hint"
            onClick={() => setHints((h) => h + 1)}
            className="min-h-[44px] rounded-xl border-2 border-b-4 border-adire-lip bg-adire/10 text-ink px-4 font-display font-extrabold text-sm cursor-pointer hover:bg-adire/20"
          >
            {hints === 0 ? "Give me a hint" : "Next hint"}
          </button>
        )}
        <button
          type="button"
          data-testid="try-another"
          onClick={() => {
            setSeed((s) => s + 1);
            setPicked(null);
            setHints(0);
          }}
          className="min-h-[44px] rounded-xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft text-ink px-4 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/20"
        >
          Another one
        </button>
      </div>
    </Card>
  );
}

export function LessonView({ lesson, practiceHref }: { lesson: Lesson; practiceHref: string }) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = lesson.steps[stepIdx];
  const last = stepIdx === lesson.steps.length - 1;
  const go = (i: number) => {
    setStepIdx(i);
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };
  return (
    <AppShell active="learn">
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4" data-testid="lesson-view">
        <header className="flex flex-col gap-1">
          <p className="font-mono text-[11px] font-bold text-ink/55">{lesson.chapterLabel} · See it first</p>
          <h1 className="font-display font-black text-xl sm:text-2xl text-ink">{lesson.title}</h1>
          <p className="text-sm text-ink/75">{lesson.intro}</p>
        </header>

        <nav aria-label="Lesson steps" className="flex flex-wrap gap-1.5">
          {lesson.steps.map((s, i) => (
            <button
              key={s.section}
              type="button"
              data-testid={`lesson-step-${i + 1}`}
              aria-current={i === stepIdx ? "step" : undefined}
              onClick={() => go(i)}
              className={`min-h-[40px] rounded-xl border-2 border-b-4 px-3 py-1 text-left font-display font-extrabold text-xs cursor-pointer ${
                i === stepIdx ? "border-adire-lip bg-adire text-chalk" : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/20"
              }`}
            >
              {i + 1}. {s.short}
            </button>
          ))}
        </nav>

        <div key={step.section} className="flex flex-col gap-3">
          <h2 className="font-display font-extrabold text-lg text-ink" data-testid="lesson-step-title">
            {stepIdx + 1}. {step.section}
          </h2>
          <ThinkFirst step={step} />
          <Card title="See it" testId="lesson-see">
            {step.visuals.map((id) => {
              const Visual = VISUALS[id];
              return <Visual key={id} />;
            })}
          </Card>
          <Card title="Why it works" testId="lesson-why">
            <ul className="flex flex-col gap-1.5 list-disc pl-5 text-sm text-ink/90">
              {step.why.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </Card>
          <Card title="The formula" testId="lesson-formula" tone="adire">
            <div className="flex flex-col gap-1 text-ink text-[15px] sm:text-lg" data-testid="lesson-formulas">
              {step.formulas.map((f) => (
                // Room above and below so powers and fractions are never cut off.
                <div key={f} className="max-w-full overflow-x-auto overflow-y-hidden px-0.5 pt-2 pb-1.5 leading-normal">
                  <MathFormula latex={f} />
                </div>
              ))}
            </div>
            {step.key && <p className="text-xs font-bold text-ink/70">{step.key}</p>}
          </Card>
          <TryOne key={`try-${step.section}`} step={step} level={lesson.level} track={lesson.track} chapter={lesson.chapter} />
          <div data-testid="lesson-watch" className="rounded-xl border-2 border-danfo-lip bg-danfo/15 p-3 flex flex-col gap-1">
            <p className="font-display font-extrabold text-xs text-ink">Exam watch-out</p>
            <p className="text-sm text-ink/85">{step.watch}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            data-testid="lesson-prev"
            disabled={stepIdx === 0}
            onClick={() => go(stepIdx - 1)}
            className="min-h-[48px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface text-ink px-4 font-display font-extrabold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-default"
          >
            &larr; Back
          </button>
          {last ? (
            <Link
              href={practiceHref}
              data-testid="lesson-practise"
              className="min-h-[48px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-4 font-display font-extrabold text-sm inline-flex items-center"
            >
              Practise the whole chapter &rarr;
            </Link>
          ) : (
            <button
              type="button"
              data-testid="lesson-next"
              onClick={() => go(stepIdx + 1)}
              className="min-h-[48px] rounded-2xl border-2 border-b-4 border-danfo-lip bg-danfo text-ink px-4 font-display font-extrabold text-sm cursor-pointer hover:bg-ankara"
            >
              Next: {lesson.steps[stepIdx + 1].short} &rarr;
            </button>
          )}
        </div>
      </div>
    </AppShell>
  );
}
