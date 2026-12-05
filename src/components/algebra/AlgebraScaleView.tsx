// src/components/algebra/AlgebraScaleView.tsx
// "Balance to Algebra": solve equations by doing the same move to both pans.
// Pictures first, then pictures with the equation, then the equation alone.
"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AppShell } from "@/components/nav/AppShell";
import {
  SCALE_PUZZLES,
  applyMove,
  describeMove,
  formatEquation,
  getAvailableMoves,
  isSolved,
  loadScaleStars,
  saveScaleStars,
  starsFor,
  type ScaleEquation,
  type ScalePuzzle,
} from "@/lib/algebra-scale";
import { playFeedbackChime, useAudioEnabled } from "@/lib/speech-prefs";

const STAGE_LABEL: Record<ScalePuzzle["stage"], string> = {
  pictures: "Level 1 · Bags and weights",
  "pictures+symbols": "Level 2 · Pictures meet x",
  symbols: "Level 3 · Equations only",
};

function subscribeNothing(): () => void {
  return () => {};
}

const EMPTY: Record<string, number> = {};

function Pan({ bags, weights, label }: { bags: number; weights: number; label: string }) {
  const showDots = weights <= 12;
  return (
    <div
      aria-label={label}
      className="flex-1 min-h-[96px] rounded-2xl border-2 border-line-strong bg-surface-soft p-2 flex flex-wrap content-end items-end justify-center gap-1.5"
    >
      {Array.from({ length: bags }, (_, i) => (
        <span
          key={`b${i}`}
          className="w-9 h-10 rounded-lg border-2 border-laterite-lip bg-laterite text-chalk font-display font-black text-sm flex items-center justify-center"
        >
          ?
        </span>
      ))}
      {showDots ? (
        Array.from({ length: weights }, (_, i) => (
          <span key={`w${i}`} className="w-5 h-5 rounded-full border-2 border-danfo-lip bg-danfo" />
        ))
      ) : (
        <span className="rounded-lg border-2 border-danfo-lip bg-danfo px-2 py-1 font-mono text-sm font-bold">
          {weights}
        </span>
      )}
    </div>
  );
}

export function AlgebraScaleView() {
  const savedStars = useSyncExternalStore(subscribeNothing, loadScaleStars, () => EMPTY);
  const [stars, setStars] = useState<Record<string, number> | null>(null);
  const allStars = stars ?? savedStars;
  const [index, setIndex] = useState(0);
  const [eq, setEq] = useState<ScaleEquation>(SCALE_PUZZLES[0].start);
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState<string[]>([formatEquation(SCALE_PUZZLES[0].start)]);
  const audioOn = useAudioEnabled();

  const puzzle = SCALE_PUZZLES[index];
  const solved = isSolved(eq);
  const showPictures = puzzle.stage !== "symbols";
  const showSymbols = puzzle.stage !== "pictures";

  function load(i: number) {
    const p = SCALE_PUZZLES[i];
    setIndex(i);
    setEq(p.start);
    setMoves(0);
    setHistory([formatEquation(p.start)]);
  }

  function doMove(move: ReturnType<typeof getAvailableMoves>[number]) {
    const next = applyMove(eq, move);
    if (!next) return;
    const count = moves + 1;
    setEq(next);
    setMoves(count);
    setHistory((h) => [...h, formatEquation(next)]);
    if (isSolved(next)) {
      if (audioOn) playFeedbackChime("correct");
      const updated = saveScaleStars(puzzle.id, starsFor(count, puzzle.par));
      setStars(updated);
    }
  }

  const earned = Object.values(allStars).reduce((a, b) => a + b, 0);

  return (
    <AppShell active="learn">
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-display font-black text-2xl text-ink">Balance to Algebra</h1>
            <p className="text-sm text-ink/70">
              Get one bag alone on the left. Whatever you do to one pan, do to the other.
            </p>
          </div>
          <span className="font-display text-sm font-extrabold text-ink/75" data-testid="scale-total-stars">
            ★ {earned} of {SCALE_PUZZLES.length * 3} stars
          </span>
        </header>

        <nav aria-label="Puzzles" className="flex flex-wrap gap-1.5">
          {SCALE_PUZZLES.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-current={i === index ? "step" : undefined}
              onClick={() => load(i)}
              className={`min-h-[40px] min-w-[40px] rounded-xl border-2 border-b-4 px-2 font-display font-extrabold text-xs cursor-pointer ${
                i === index
                  ? "border-adire-lip bg-adire text-chalk"
                  : allStars[p.id]
                    ? "border-leaf-lip bg-leaf/20 text-ink"
                    : "border-line border-b-line-strong bg-surface-soft text-ink"
              }`}
            >
              {i + 1}
              {allStars[p.id] ? ` ${"★".repeat(allStars[p.id])}` : ""}
            </button>
          ))}
        </nav>

        <section
          data-testid="scale-puzzle"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col gap-3"
        >
          <span className="text-xs font-display font-extrabold text-adire">{STAGE_LABEL[puzzle.stage]}</span>

          {showPictures && (
            <div className="flex items-end gap-2">
              <Pan bags={eq.a} weights={eq.b} label="Left pan" />
              <span aria-hidden="true" className="pb-8 font-display font-black text-xl text-ink/60">
                =
              </span>
              <Pan bags={eq.c} weights={eq.d} label="Right pan" />
            </div>
          )}

          {showSymbols && (
            <p
              data-testid="scale-equation"
              className="text-center font-mono text-2xl font-bold text-ink"
              aria-live="polite"
            >
              {formatEquation(eq)}
            </p>
          )}

          {solved ? (
            <div className="rounded-xl border-2 border-leaf-lip bg-leaf/10 p-3 flex flex-col gap-2" data-testid="scale-solved">
              <p className="font-display font-extrabold text-ink">
                {showSymbols ? `x = ${eq.d}` : `Each bag weighs ${eq.d}.`} Solved in {moves} move{moves === 1 ? "" : "s"}{" "}
                {"★".repeat(starsFor(moves, puzzle.par))}
              </p>
              <ol className="text-xs font-mono text-ink/75 list-decimal pl-5">
                {history.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2">
                {index + 1 < SCALE_PUZZLES.length ? (
                  <button
                    type="button"
                    data-testid="scale-next"
                    onClick={() => load(index + 1)}
                    className="min-h-[48px] rounded-2xl border-2 border-b-4 border-danfo-lip bg-danfo px-5 py-2 font-display font-extrabold text-sm cursor-pointer"
                  >
                    Next puzzle
                  </button>
                ) : (
                  <Link
                    href="/football"
                    className="min-h-[48px] rounded-2xl border-2 border-b-4 border-danfo-lip bg-danfo px-5 py-2 font-display font-extrabold text-sm inline-flex items-center"
                  >
                    Try equations in Sports &amp; House Arena
                  </Link>
                )}
                {moves > puzzle.par && (
                  <button
                    type="button"
                    onClick={() => load(index)}
                    className="min-h-[48px] rounded-2xl px-4 py-2 font-display font-extrabold text-sm text-adire cursor-pointer hover:bg-adire/10"
                  >
                    Try in fewer moves
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Moves">
              {getAvailableMoves(eq).map((m) => (
                <button
                  key={`${m.kind}-${"amount" in m ? m.amount : m.groups}`}
                  type="button"
                  data-testid={`scale-move-${m.kind}`}
                  onClick={() => doMove(m)}
                  className="min-h-[52px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft px-3 py-2 text-left font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/20"
                >
                  {describeMove(m, puzzle.stage)}
                </button>
              ))}
            </div>
          )}

          <p className="text-[11px] text-ink/60">
            Moves: {moves} · Best possible: {puzzle.par}. The scale always stays balanced because you change both pans the same way.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
