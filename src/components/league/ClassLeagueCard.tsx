// src/components/league/ClassLeagueCard.tsx
// Weekly class league: the top 5 pupils this week by homework points (best try
// per homework + questions fixed + 5 per homework, see the league SQL), shown by
// the alias they typed, plus your own place if you're further down (nobody
// sees who is last). Loads once on open; nothing is fetched in Data Saver until
// the pupil taps "Show league".
"use client";

import { useEffect, useState } from "react";
import { useDataSaverActive } from "@/lib/data-saver";
import { fetchClassLeague, forgetPupilClassCode, type ClassLeagueRow } from "@/lib/supabase-cloud";
import { leagueRowsToShow } from "@/lib/league-rows";

type LeagueState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; rows: ClassLeagueRow[] }
  | { status: "error"; error: string };

export function ClassLeagueCard({
  classCode,
  highlightAlias,
  onForget,
}: {
  classCode: string;
  highlightAlias?: string;
  onForget?: () => void;
}) {
  const dataSaver = useDataSaverActive();
  const [state, setState] = useState<LeagueState>({ status: "idle" });
  const [requested, setRequested] = useState(false);
  const shouldLoad = requested || !dataSaver;

  useEffect(() => {
    if (!shouldLoad) return;
    let cancelled = false;
    // Defer so the loading state is not set synchronously inside the effect.
    const t = window.setTimeout(() => {
      setState({ status: "loading" });
      void fetchClassLeague(classCode).then((res) => {
        if (cancelled) return;
        setState(res.ok ? { status: "ready", rows: res.rows } : { status: "error", error: res.error });
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [classCode, shouldLoad]);

  return (
    <section
      aria-label="Class league this week"
      data-testid="class-league-card"
      className="rounded-2xl border-2 border-ankara-lip border-b-4 bg-surface p-3.5 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-display font-extrabold text-sm text-ink">Class league this week</p>
        <span className="font-mono text-[11px] font-bold text-ink/55">{classCode}</span>
      </div>

      {!shouldLoad && (
        <button
          type="button"
          onClick={() => setRequested(true)}
          className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/20"
        >
          Show league (uses a little data)
        </button>
      )}

      {state.status === "loading" && <p className="text-xs text-ink/60">Loading…</p>}
      {state.status === "error" && <p className="text-xs text-ink/70">{state.error}</p>}
      {state.status === "ready" && state.rows.length === 0 && (
        <p className="text-xs text-ink/70">No homework done yet this week. Be the first!</p>
      )}
      {state.status === "ready" && state.rows.length > 0 && (
        <ol className="flex flex-col gap-1" data-testid="class-league-rows">
          {leagueRowsToShow(state.rows, highlightAlias).map(({ row, rank, gap }) => {
            const me = highlightAlias && row.alias === highlightAlias;
            return (
              <li
                key={`${row.alias}-${rank}`}
                data-testid={me ? "class-league-me" : undefined}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm ${
                  me ? "bg-danfo/40 font-extrabold" : rank % 2 === 1 ? "bg-surface-soft" : ""
                } ${gap ? "mt-2" : ""}`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-5 text-right font-mono text-xs text-ink/60">{rank}</span>
                  <span className="truncate">{me ? `${row.alias} (you)` : row.alias}</span>
                </span>
                <span className="font-mono text-xs font-bold">{row.points} pts</span>
              </li>
            );
          })}
        </ol>
      )}
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-ink/60">Your best try on each homework counts. Resets Monday.</p>
        {onForget && (
          <button
            type="button"
            onClick={() => {
              forgetPupilClassCode();
              onForget();
            }}
            className="text-[11px] font-bold text-ink/60 underline cursor-pointer"
          >
            Hide
          </button>
        )}
      </div>
    </section>
  );
}
