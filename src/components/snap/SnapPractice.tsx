"use client";

// Three questions like the snapped one, made fresh by the class chapter
// generators (the same ones the Question Bank uses), with the board working
// shown after each answer.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChalkboardWorking } from "@/components/past-questions/BoardWorkingView";
import { MathText } from "@/components/math/MathText";
import { classQuestionsFrom } from "@/lib/class-practice/query";
import { resolveTopicLink } from "@/lib/class-practice/resolve-topic";
import { loadSyllabus } from "@/lib/class-practice/syllabus/load";
import { CLASS_LEVEL_META, type ClassQuestion } from "@/lib/class-practice/types";
import type { SnapChapter } from "@/lib/snap-solve";

type Item = { q: ClassQuestion; order: number[] };

function shuffled(seed: number): number[] {
  const order = [0, 1, 2, 3];
  let s = seed;
  for (let i = order.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
}

/** Picks `count` different questions from the chapter (no diagram questions: the picture would be missing here). */
export function pickSimilar(pool: readonly ClassQuestion[], count: number, seed: number): ClassQuestion[] {
  const usable = pool.filter((q) => !q.figure);
  const out: ClassQuestion[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < usable.length && out.length < count; i++) {
    const q = usable[(i * 7 + seed) % usable.length]!;
    if (seen.has(q.prompt)) continue;
    seen.add(q.prompt);
    out.push(q);
  }
  return out;
}

export function SnapPractice({ chapter }: { chapter: SnapChapter }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({});

  useEffect(() => {
    let alive = true;
    const seed = Math.floor(Math.random() * 1000) + 1;
    void loadSyllabus(chapter.level, chapter.track).then((syllabus) => {
      if (!alive) return;
      const pool = classQuestionsFrom(syllabus, { level: chapter.level, track: chapter.track, topic: chapter.title, seed });
      setItems(pickSimilar(pool, 3, seed).map((q, i) => ({ q, order: shuffled(seed + i * 31) })));
    });
    return () => {
      alive = false;
    };
  }, [chapter]);

  const link = resolveTopicLink(chapter.topicId, "workshop", CLASS_LEVEL_META[chapter.level].band);

  return (
    <section data-testid="snap-practice" className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-3">
      <div>
        <p className="font-display font-extrabold text-xs uppercase tracking-wide text-adire">Try 3 like this</p>
        <h2 className="font-display font-black text-lg leading-tight">{chapter.title}</h2>
        <p className="text-xs font-bold text-ink/65">{link.worldTitle}</p>
      </div>

      {items === null && <p className="text-sm font-bold text-ink/70">Getting questions ready…</p>}
      {items !== null && items.length === 0 && (
        <p className="text-sm font-bold text-ink/70">No practice questions for this chapter yet.</p>
      )}

      {items?.map(({ q, order }, n) => {
        const choice = picked[n];
        const answered = choice !== undefined;
        return (
          <div key={q.id} data-testid="snap-practice-q" className="rounded-xl border-2 border-line bg-surface-soft p-3 flex flex-col gap-2">
            <p className="font-bold text-sm text-ink">
              <span className="font-display font-black text-adire mr-1">{n + 1}.</span>
              <MathText text={q.prompt} />
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {order.map((oi, k) => {
                const right = oi === q.answerIndex;
                const mine = choice === oi;
                const look = !answered
                  ? "bg-surface border-line hover:bg-danfo/20"
                  : right
                    ? "bg-leaf text-chalk border-leaf-lip"
                    : mine
                      ? "bg-laterite text-chalk border-laterite-lip"
                      : "bg-surface border-line opacity-70";
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={answered}
                    onClick={() => setPicked((p) => ({ ...p, [n]: oi }))}
                    className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3 py-1.5 text-left text-sm font-bold cursor-pointer disabled:cursor-default ${look}`}
                  >
                    <span className="font-display font-black mr-1.5">{"ABCD"[k]}</span>
                    <MathText text={q.options[oi]!} />
                  </button>
                );
              })}
            </div>
            {answered && (
              <>
                <p className={`font-display font-extrabold text-sm ${choice === q.answerIndex ? "text-leaf" : "text-laterite"}`}>
                  {choice === q.answerIndex ? "Correct!" : "Not quite. Here is the working."}
                </p>
                <ChalkboardWorking steps={q.steps} board={q.board} answer={q.options[q.answerIndex]} enableShare={false} />
              </>
            )}
          </div>
        );
      })}

      <Link
        href={link.href}
        prefetch={false}
        data-testid="snap-practice-more"
        className="min-h-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface px-3 py-2 font-display font-extrabold text-sm text-ink inline-flex items-center justify-center hover:bg-surface-soft"
      >
        Practise more of this chapter
      </Link>
    </section>
  );
}
