// src/lib/league-rows.ts
// Which class league rows to show: the top 5, plus your own place when you're
// further down. Nobody sees who is last.
import type { ClassLeagueRow } from "./supabase-cloud";

/** How many names the league shows. Below that, only your own place: nobody sees who is last. */
export const LEAGUE_TOP = 5;

/** The top 5, plus your own row (with its place) when you're further down. */
export function leagueRowsToShow(
  rows: readonly ClassLeagueRow[],
  me?: string,
): { row: ClassLeagueRow; rank: number; gap: boolean }[] {
  const out = rows.slice(0, LEAGUE_TOP).map((row, i) => ({ row, rank: i + 1, gap: false }));
  if (me) {
    const i = rows.findIndex((r) => r.alias === me);
    if (i >= LEAGUE_TOP) out.push({ row: rows[i]!, rank: i + 1, gap: true });
  }
  return out;
}
