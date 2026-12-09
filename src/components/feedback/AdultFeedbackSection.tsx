// src/components/feedback/AdultFeedbackSection.tsx
// Feedback spot for parents (Parent Hub) and teachers (Classroom):
// an occasional one-tap rating, and an always-there "Send feedback" card
// asking what would make SabiMaths more useful for them.
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ChatIcon } from "@/components/nav/settings-icons";
import { QuickRatingCard } from "@/components/feedback/QuickRatingCard";

const FeedbackModal = dynamic(
  () => import("@/components/feedback/FeedbackModal").then((m) => m.FeedbackModal),
  { ssr: false },
);

const COPY = {
  parent: {
    rating: "How is SabiMaths working for your family?",
    ask: "What would make SabiMaths more useful for you and your children?",
  },
  teacher: {
    rating: "How is SabiMaths working for your class?",
    ask: "What would make SabiMaths more useful in your classroom?",
  },
} as const;

export function AdultFeedbackSection({ audience }: { audience: "parent" | "teacher" }) {
  const [open, setOpen] = useState(false);
  const copy = COPY[audience];
  return (
    <>
      <QuickRatingCard question={copy.rating} context={`${audience} visit`} offerMore={false} />
      <section
        data-testid={`${audience}-feedback-card`}
        className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden"
      >
        <div className="min-w-0 flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-adire/10 text-adire inline-flex items-center justify-center shrink-0">
            <ChatIcon className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display font-black text-base">Help us improve SabiMaths</h2>
            <p className="text-xs text-ink/70 mt-0.5">{copy.ask}</p>
          </div>
        </div>
        <button
          type="button"
          data-testid={`${audience}-feedback-btn`}
          onClick={() => setOpen(true)}
          className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 font-display font-extrabold text-xs cursor-pointer shrink-0"
        >
          Send feedback
        </button>
      </section>
      {open && <FeedbackModal open onClose={() => setOpen(false)} />}
    </>
  );
}
