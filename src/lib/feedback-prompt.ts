// src/lib/feedback-prompt.ts
// When to show the small "How is SabiMaths for you?" card. Rules:
// - only after someone has finished something (a round, a visit to their hub),
// - not before the 3rd such moment,
// - at most once every 14 days, whether they answered or tapped "Not now".

export const FEEDBACK_PROMPT_KEY = "cast.feedback.prompt.v1";
export const FEEDBACK_PROMPT_MIN_MOMENTS = 3;
export const FEEDBACK_PROMPT_GAP_DAYS = 14;

export type FeedbackPromptState = { moments: number; lastAskedAt: string | null };

const EMPTY: FeedbackPromptState = { moments: 0, lastAskedAt: null };

export function parseFeedbackPromptState(raw: string | null): FeedbackPromptState {
  try {
    const obj = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const moments = typeof obj.moments === "number" && obj.moments >= 0 ? Math.floor(obj.moments) : 0;
    const lastAskedAt = typeof obj.lastAskedAt === "string" ? obj.lastAskedAt : null;
    return { moments, lastAskedAt };
  } catch {
    return EMPTY;
  }
}

export function shouldAskForRating(state: FeedbackPromptState, now: Date): boolean {
  if (state.moments < FEEDBACK_PROMPT_MIN_MOMENTS) return false;
  if (!state.lastAskedAt) return true;
  const last = Date.parse(state.lastAskedAt);
  if (Number.isNaN(last)) return true;
  return now.getTime() - last >= FEEDBACK_PROMPT_GAP_DAYS * 86400_000;
}

function read(): FeedbackPromptState {
  if (typeof window === "undefined") return EMPTY;
  try {
    return parseFeedbackPromptState(window.localStorage.getItem(FEEDBACK_PROMPT_KEY));
  } catch {
    return EMPTY;
  }
}

function write(state: FeedbackPromptState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FEEDBACK_PROMPT_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked: the card simply won't show.
  }
}

/** Counts a finished moment and says whether to show the rating card now. */
export function recordMomentAndCheck(now = new Date()): boolean {
  const next = { ...read() };
  next.moments += 1;
  write(next);
  return shouldAskForRating(next, now);
}

/** Called when the card is answered or dismissed. */
export function markRatingAsked(now = new Date()): void {
  write({ ...read(), lastAskedAt: now.toISOString() });
}
