"use client";

// Chalkboard-style working: the layout a teacher writes on the board, such as
// the No. | Log table for log-table sums or the repeated-division ladder for
// changing number bases.
import type { ReactNode } from "react";
import { MathText } from "@/components/math/MathText";
import { ladderRows, type BoardWorking } from "@/lib/past-questions/types";

const SUBSCRIPT_DIGITS = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
const subscript = (n: number) =>
  String(n)
    .split("")
    .map((d) => SUBSCRIPT_DIGITS[Number(d)])
    .join("");

export function BoardWorkingView({ board }: { board: BoardWorking }) {
  return (
    <div
      data-testid="pq-board"
      className="rounded-xl border-4 border-ink-lip bg-ink text-chalk p-3 flex flex-col gap-2 overflow-x-auto"
    >
      <p className="font-display font-extrabold text-xs text-chalk/80">On the board</p>
      {board.kind === "table" ? <BoardTable board={board} /> : <BoardLadder n={board.n} base={board.base} />}
    </div>
  );
}

/** Dark Nigerian classroom chalkboard panel for step-by-step solving + optional tables/ladders. */
export function ChalkboardWorking({
  title = "On the board",
  steps,
  answer,
  board,
  highlightLastStep = false,
  stepCounterLabel,
  footer,
  testId,
  className = "",
}: {
  title?: string;
  steps: readonly string[];
  answer?: string;
  board?: BoardWorking;
  highlightLastStep?: boolean;
  stepCounterLabel?: string;
  footer?: ReactNode;
  testId?: string;
  className?: string;
}) {
  return (
    <div
      data-testid={testId}
      className={`rounded-2xl border-4 border-ink-lip bg-ink text-chalk p-3.5 sm:p-4 flex flex-col gap-2.5 overflow-x-auto ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-chalk/25 pb-2">
        <span className="font-display font-extrabold text-xs text-chalk/90">
          {title}
          {stepCounterLabel ? ` · ${stepCounterLabel}` : ""}
        </span>
        {answer && (
          <span className="rounded-lg bg-danfo text-ink px-2.5 py-0.5 font-mono text-xs font-extrabold">
            Answer: <MathText text={answer} />
          </span>
        )}
      </div>

      {steps.length > 0 && (
        <ol className="flex flex-col gap-1.5 text-xs sm:text-sm font-bold">
          {steps.map((line, i) => {
            const isHighlighted = highlightLastStep && i === steps.length - 1 && steps.length > 1;
            return (
              <li
                key={i}
                className={`flex items-start gap-2 rounded-xl px-2 py-1.5 ${
                  isHighlighted ? "bg-chalk/10" : ""
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-danfo text-ink font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="pt-0.5 min-w-0 flex-1 text-chalk">
                  <MathText text={line} />
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {board && (
        <div
          data-testid="pq-board"
          className="rounded-xl border border-chalk/30 bg-ink-lip/40 p-2.5 flex flex-col gap-2 overflow-x-auto"
        >
          {board.kind === "table" ? <BoardTable board={board} /> : <BoardLadder n={board.n} base={board.base} />}
        </div>
      )}

      {footer}
    </div>
  );
}

function BoardTable({ board }: { board: Extract<BoardWorking, { kind: "table" }> }) {
  if (board.layout === "place") return <PlaceTable board={board} />;
  return (
    <>
      <table className="w-full border-collapse text-sm tabular-nums">
        <thead>
          <tr>
            {board.headers.map((h, i) => (
              <th
                key={i}
                scope="col"
                className={`border-b-2 border-chalk/60 px-2 pb-1 text-left font-display font-extrabold ${
                  i < board.headers.length - 1 ? "border-r-2" : "text-xs text-chalk/70"
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {board.rows.map((row, r) => (
            <tr key={r} className={row.answer ? "font-bold" : undefined}>
              {row.c.map((cell, i) => {
                const last = i === row.c.length - 1;
                return (
                  <td
                    key={i}
                    className={`px-2 py-1 align-top ${!last ? "border-r-2 border-chalk/60 whitespace-nowrap" : "text-xs text-chalk/70"} ${
                      row.line && !last ? "border-t-2 border-t-chalk" : ""
                    } ${row.answer && !last ? "text-danfo" : ""}`}
                  >
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {board.note && <p className="text-xs text-chalk/75">{board.note}</p>}
    </>
  );
}

/** Column addition or subtraction: a sign column, then one column per place value. */
function PlaceTable({ board }: { board: Extract<BoardWorking, { kind: "table" }> }) {
  return (
    <>
      <table className="border-collapse text-base tabular-nums self-start">
        <thead>
          <tr>
            {board.headers.map((h, i) => (
              <th
                key={i}
                scope="col"
                className="border-b-2 border-chalk/60 px-3 pb-1 text-center font-display font-extrabold"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {board.rows.map((row, r) => (
            <tr key={r} className={row.answer ? "font-bold" : undefined}>
              {row.c.map((cell, i) => (
                <td
                  key={i}
                  className={`px-3 py-1 text-center ${i === 0 ? "text-sm text-chalk/80 text-left" : ""} ${
                    row.line ? "border-t-2 border-t-chalk" : ""
                  } ${row.answer && i > 0 ? "text-danfo" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {board.note && <p className="text-xs text-chalk/75">{board.note}</p>}
    </>
  );
}

function BoardLadder({ n, base }: { n: number; base: number }) {
  const rows = ladderRows(n, base);
  return (
    <div className="flex items-stretch gap-3">
      <table
        className="border-collapse font-mono text-sm tabular-nums"
        aria-label={`Dividing ${n} by ${base} repeatedly`}
      >
        <tbody>
          {rows.map((row, i) => {
            const last = i === rows.length - 1;
            return (
              <tr key={i}>
                <td className="pr-2 text-right text-chalk/80">{last ? "" : base}</td>
                <td className={`px-3 py-0.5 text-right ${last ? "" : "border-l-2 border-b-2 border-chalk/70"}`}>
                  {row.value}
                </td>
                <td className="pl-2 text-danfo">
                  {row.remainder === null
                    ? ""
                    : `r ${row.remainder}${row.remainder > 9 ? ` (${row.remainder.toString(base).toUpperCase()})` : ""}`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex flex-col items-center justify-end gap-1 text-xs text-chalk/80">
        <span aria-hidden="true" className="text-lg leading-none">
          ↑
        </span>
        <span>read up</span>
      </div>
      <p className="self-end font-mono text-sm font-bold">
        {n} = {n.toString(base).toUpperCase()}
        {subscript(base)}
      </p>
    </div>
  );
}
