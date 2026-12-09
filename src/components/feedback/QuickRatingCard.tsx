// src/components/feedback/QuickRatingCard.tsx
// "How is SabiMaths for you?" with four faces. Shown rarely (see
// src/lib/feedback-prompt.ts) right after someone finishes something:
// a learner's round, a parent's or teacher's visit to their page.
// One tap sends the rating; "Tell us more" opens the full feedback form.
"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import {
  buildFeedbackPayload,
  FEEDBACK_RATINGS,
  sendFeedback,
  type FeedbackRating,
} from "@/lib/feedback";
import { markRatingAsked, recordMomentAndCheck } from "@/lib/feedback-prompt";
import { useUiLanguage } from "@/lib/language-prefs";
import { useProgress } from "@/lib/progress-storage";
import { useRolePrefs } from "@/lib/role-prefs";

const FeedbackModal = dynamic(
  () =>
    import("@/components/feedback/FeedbackModal").then((m) => m.FeedbackModal),
  { ssr: false },
);

export function QuickRatingCard({
  question = "How is SabiMaths for you?",
  context,
  offerMore = true,
}: {
  question?: string;
  context: string;
  /** Hide "Tell us more" where a feedback button already sits right below. */
  offerMore?: boolean;
}) {
  const [show, setShow] = useState(false);
  const counted = useRef(false);
  // Count this moment once (after hydration) and decide whether to ask.
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off read of local storage
    if (recordMomentAndCheck()) setShow(true);
  }, []);
  const [sent, setSent] = useState<FeedbackRating | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const pathname = usePathname();
  const progress = useProgress();
  const uiLang = useUiLanguage();
  const rolePrefs = useRolePrefs();

  if (!show && !moreOpen) return null;

  function rate(value: FeedbackRating) {
    markRatingAsked();
    setSent(value);
    const payload = buildFeedbackPayload({
      category: "other",
      rating: value,
      message: `[Quick rating] ${context}`,
      band: progress.exactLevel ?? progress.classBand,
      page: pathname,
      lang: uiLang,
      appRole: rolePrefs.role,
    });
    if (payload) void sendFeedback(payload);
  }

  function dismiss() {
    markRatingAsked();
    setShow(false);
  }

  return (
    <>
      {show && (
        <section
          data-testid="quick-rating-card"
          aria-label="Rate SabiMaths"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col gap-3 print:hidden"
        >
          {sent === null ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-black text-base">
                  {question}
                </h2>
                <button
                  type="button"
                  data-testid="quick-rating-dismiss"
                  onClick={dismiss}
                  className="min-h-[36px] shrink-0 whitespace-nowrap px-2 font-display font-extrabold text-xs text-ink/60 cursor-pointer hover:text-ink"
                >
                  Not now
                </button>
              </div>
              <div
                className="grid grid-cols-4 gap-2"
                role="group"
                aria-label={question}
              >
                {FEEDBACK_RATINGS.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    data-testid={`quick-rating-${r.value}`}
                    aria-label={r.label}
                    onClick={() => rate(r.value)}
                    className="min-h-[60px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:bg-danfo/20"
                  >
                    <span className="text-2xl leading-none" aria-hidden="true">
                      {r.emoji}
                    </span>
                    <span className="text-[11px] font-extrabold text-ink/70">
                      {r.label}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div
              className="flex flex-wrap items-center justify-between gap-2"
              data-testid="quick-rating-thanks"
            >
              <p className="font-display font-black text-base">Thank you!</p>
              {offerMore && (
                <button
                  type="button"
                  data-testid="quick-rating-more"
                  onClick={() => {
                    setMoreOpen(true);
                    setShow(false);
                  }}
                  className="min-h-[40px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-3.5 font-display font-extrabold text-xs cursor-pointer"
                >
                  Tell us more
                </button>
              )}
            </div>
          )}
        </section>
      )}
      {moreOpen && <FeedbackModal open onClose={() => setMoreOpen(false)} />}
    </>
  );
}
