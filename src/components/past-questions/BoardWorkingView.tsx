"use client";

// Chalkboard-style working: the layout a teacher writes on the board, such as
// the No. | Log table for log-table sums or the repeated-division ladder for
// changing number bases.
import { useState, type ReactNode } from "react";
import { MathText } from "@/components/math/MathText";
import { buildWhatsAppUrl } from "@/lib/progress-share";
import { ladderRows, type BoardLine, type BoardWorking } from "@/lib/past-questions/types";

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
      <BoardBody board={board} />
    </div>
  );
}

function BoardBody({ board }: { board: BoardWorking }) {
  if (board.kind === "table") return <BoardTable board={board} />;
  if (board.kind === "lines") return <BoardLines rows={board.rows} note={board.note} />;
  return <BoardLadder n={board.n} base={board.base} />;
}

/** Plain-text formatter for sharing dark-board steps cleanly on WhatsApp/SMS. */
export function formatChalkboardShareText(params: {
  promptText?: string;
  steps: readonly string[];
  answer?: string;
}): string {
  const lines: string[] = [];
  if (params.promptText) {
    lines.push(`Question: ${params.promptText}`);
  }
  lines.push("Worked steps:");
  params.steps.forEach((step, idx) => {
    lines.push(`${idx + 1}. ${step}`);
  });
  if (params.answer) {
    lines.push(`Answer: ${params.answer}`);
  }
  lines.push("Practise free on SabiMaths: https://sabimaths.vercel.app");
  return lines.join("\n");
}

/** Dark Nigerian classroom chalkboard panel for step-by-step solving + optional tables/ladders. */
export function ChalkboardWorking({
  title = "On the board",
  promptText,
  steps,
  answer,
  board,
  highlightLastStep = false,
  enableShare = true,
  stepCounterLabel,
  footer,
  testId,
  className = "",
}: {
  title?: string;
  promptText?: string;
  steps: readonly string[];
  answer?: string;
  board?: BoardWorking;
  highlightLastStep?: boolean;
  enableShare?: boolean;
  stepCounterLabel?: string;
  footer?: ReactNode;
  testId?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const shareText =
    enableShare && steps.length > 0
      ? formatChalkboardShareText({ promptText, steps, answer })
      : "";
  const waShareHref = shareText ? buildWhatsAppUrl(shareText) : "";

  async function handleCopySteps() {
    if (!shareText) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted browser views.
    }
  }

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

      {board?.kind === "lines" && (
        <div data-testid="pq-board">
          <BoardLines rows={board.rows} note={board.note} />
        </div>
      )}

      {steps.length > 0 && board?.kind !== "lines" && (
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

      {board && board.kind !== "lines" && (
        <div
          data-testid="pq-board"
          className="rounded-xl border border-chalk/30 bg-ink-lip/40 p-2.5 flex flex-col gap-2 overflow-x-auto"
        >
          <BoardBody board={board} />
        </div>
      )}

      {enableShare && steps.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-chalk/20">
          <button
            type="button"
            data-testid="chalkboard-copy-btn"
            onClick={handleCopySteps}
            className="min-h-[36px] rounded-xl border border-chalk/30 bg-chalk/10 text-chalk px-3 py-1 font-display font-bold text-xs cursor-pointer hover:bg-danfo hover:text-ink"
          >
            {copied ? "Copied!" : "Copy steps"}
          </button>
          <a
            href={waShareHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="chalkboard-wa-btn"
            className="min-h-[36px] rounded-xl border border-danfo-lip bg-danfo text-ink px-3 py-1 font-display font-extrabold text-xs inline-flex items-center hover:bg-ankara"
          >
            Share on WhatsApp
          </a>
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

/**
 * Working written line under line, the way it goes on the board: every line lined up
 * on its = sign, with a short side note. On a phone the note drops under its line.
 */
function BoardLines({ rows, note }: { rows: readonly BoardLine[]; note?: string }) {
  const hasTag = rows.some((r) => r.tag);
  return (
    <>
      <div
        className={`grid items-baseline gap-y-0.5 [&>div>span]:px-1 text-sm sm:text-base font-bold tabular-nums ${
          hasTag
            ? "grid-cols-[repeat(3,max-content)] sm:grid-cols-[repeat(4,max-content)_minmax(10rem,1fr)]"
            : "grid-cols-[repeat(3,max-content)] sm:grid-cols-[repeat(3,max-content)_minmax(10rem,1fr)]"
        }`}
      >
        {rows.map((row, i) => {
          const rel = row.rel ?? "=";
          const rule = row.line ? "border-t-2 border-t-chalk pt-1 mt-1" : "";
          return (
            <div key={i} className="contents">
              {hasTag &&
                (row.tag ? (
                  <span className="col-span-full sm:col-span-1 pt-1 sm:pt-0 text-xs font-mono text-danfo whitespace-nowrap sm:!pr-3">
                    {row.tag}
                  </span>
                ) : (
                  <span className="hidden sm:block" />
                ))}
              <span className={`text-right whitespace-nowrap ${rule}`}>
                {row.l ?? ""}
              </span>
              <span className={`text-center ${rule}`}>{rel}</span>
              <span className={`whitespace-nowrap ${rule} ${row.answer ? "text-danfo" : "text-chalk"}`}>
                {row.r}
              </span>
              {row.note ? (
                <span className="col-span-full w-0 min-w-full sm:col-span-1 sm:w-auto sm:min-w-0 pb-1 sm:pb-0 text-xs font-semibold italic text-chalk/70">
                  <span aria-hidden="true" className="hidden sm:inline">
                    ←{" "}
                  </span>
                  {row.note}
                </span>
              ) : (
                <span className="hidden sm:block" />
              )}
            </div>
          );
        })}
      </div>
      {note && <p className="text-xs text-chalk/75 pt-1">{note}</p>}
    </>
  );
}
