// src/components/help/HomeworkHelperView.tsx
// Homework helper: type (or paste) a question, get the closest topic, the rule,
// a worked example of the same kind and a focused practice link. It shows the
// method on a similar question rather than answering the pupil's own one.
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MathText } from "@/components/math/MathText";
import { AppShell } from "@/components/nav/AppShell";
import { findHomeworkMatches } from "@/lib/homework-helper";
import { CLASS_BAND_META, useProgress } from "@/lib/progress-storage";

export function HomeworkHelperView() {
  const progress = useProgress();
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const matches = useMemo(
    () => (submitted.trim() ? findHomeworkMatches(submitted, progress.classBand) : []),
    [submitted, progress.classBand],
  );

  return (
    <AppShell active="learn">
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h1 className="font-display font-black text-2xl text-ink">Homework Helper</h1>
          <p className="text-sm text-ink/70">
            Type your homework question. SabiMaths finds the topic, shows the rule and a worked example
            of the same kind, then lets you practise until you can do yours.
          </p>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(text);
          }}
          className="flex flex-col gap-2"
        >
          <label htmlFor="homework-text" className="sr-only">
            Your homework question
          </label>
          <textarea
            id="homework-text"
            name="homework-text"
            data-testid="helper-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={400}
            placeholder="e.g. Solve x² − 5x + 6 = 0, or: A bus travels 120 km in 2 hours. Find its speed."
            className="rounded-xl border-2 border-line-strong bg-surface px-3 py-2 text-base text-ink placeholder:text-ink/45"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-ink/60">
              Searching {CLASS_BAND_META[progress.classBand].short} first · works offline
            </span>
            <button
              type="submit"
              data-testid="helper-submit"
              disabled={!text.trim()}
              className="min-h-[48px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer disabled:opacity-50"
            >
              Find the method
            </button>
          </div>
        </form>

        {submitted && matches.length === 0 && (
          <p className="rounded-xl border-2 border-line bg-surface-soft p-3 text-sm text-ink/75">
            I couldn&apos;t match that yet. Try the key words from the question (for example
            &quot;simple interest&quot;, &quot;angle&quot;, &quot;ratio&quot;) or browse the{" "}
            <Link href="/past-questions" className="font-bold text-adire underline">
              exam question bank
            </Link>
            .
          </p>
        )}

        {matches.map((m, i) => (
          <section
            key={m.topicId}
            data-testid="helper-match"
            className={`rounded-2xl border-2 border-b-4 bg-surface p-4 flex flex-col gap-2 ${
              i === 0 ? "border-adire-lip" : "border-line"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-extrabold text-base text-ink">{m.topicLabel}</h2>
              <span className="text-[11px] font-bold text-ink/60">
                {m.worldTitle} · {CLASS_BAND_META[m.band].short}
              </span>
            </div>
            {m.bigIdea && <p className="text-sm text-ink/80">{m.bigIdea}</p>}
            {m.example && (
              <div className="rounded-xl bg-surface-soft p-3 flex flex-col gap-1">
                <p className="text-xs font-display font-extrabold text-adire">Worked example</p>
                <p className="text-sm font-bold text-ink">
                  <MathText text={m.example.prompt} />
                </p>
                <ol className="list-decimal pl-5 text-sm text-ink/85">
                  {m.example.steps.map((s, k) => (
                    <li key={k}>
                      <MathText text={s.replace(/^\d+\.\s*/, "")} />
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <Link
              href={m.practiceHref}
              className="self-start min-h-[44px] rounded-xl border-2 border-b-4 border-danfo-lip bg-danfo text-ink px-4 py-2 font-display font-extrabold text-sm inline-flex items-center"
            >
              Practise 5 like this
            </Link>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
