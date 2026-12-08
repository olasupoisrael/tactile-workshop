// src/components/feedback/FeedbackModal.tsx
// Anonymous feedback form: emoji rating, topic, optional comment.
// No name, email, or phone fields. Works offline (queued until data returns).
"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_MAX_MESSAGE,
  FEEDBACK_RATINGS,
  buildFeedbackPayload,
  sendFeedback,
  type FeedbackCategory,
  type FeedbackRating,
} from "@/lib/feedback";
import { useUiLanguage } from "@/lib/language-prefs";
import { useProgress } from "@/lib/progress-storage";
import { useRolePrefs } from "@/lib/role-prefs";

type Stage = "form" | "sending" | "sent" | "queued";

function FeedbackDialogInner({ onClose }: { onClose: () => void }) {
  const titleId = useId();
  const messageId = useId();
  const honeypotId = useId();
  const pathname = usePathname();
  const progress = useProgress();
  const uiLang = useUiLanguage();
  const rolePrefs = useRolePrefs();

  const [rating, setRating] = useState<FeedbackRating | null>(null);
  const [category, setCategory] = useState<FeedbackCategory | null>(null);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [stage, setStage] = useState<Stage>("form");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Topic is optional: a face or a comment on its own is enough.
  const canSend = rating !== null || message.trim().length > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (stage === "sending") return;
    if (website.trim()) {
      // Bot filled the hidden field: pretend it worked.
      setStage("sent");
      return;
    }
    const payload = buildFeedbackPayload({
      category: category ?? "other",
      rating,
      message,
      band: progress.exactLevel ?? progress.classBand,
      page: pathname,
      lang: uiLang,
      appRole: rolePrefs.role,
    });
    if (!payload) {
      setError("Tap a face or write a short comment.");
      return;
    }
    setError(null);
    setStage("sending");
    const result = await sendFeedback(payload);
    if (result.status === "sent") setStage("sent");
    else if (result.status === "queued") setStage("queued");
    else {
      setError(result.message);
      setStage("form");
    }
  }

  const done = stage === "sent" || stage === "queued";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-testid="feedback-modal"
      className="fixed inset-0 z-50 bg-ink/55 p-3 sm:p-4 flex items-end sm:items-center justify-center"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border-2 border-line-strong bg-surface text-ink p-4 sm:p-5 flex flex-col gap-3.5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="rounded-full bg-leaf/15 text-ink px-2.5 py-0.5 font-display font-extrabold text-xs">
              Anonymous
            </span>
            <h2 id={titleId} className="font-display font-black text-lg mt-1">
              {done ? "Thank you!" : "Tell us what you think"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close feedback"
            data-testid="feedback-close"
            onClick={onClose}
            className="w-10 h-10 shrink-0 rounded-full border-2 border-line bg-surface-soft inline-flex items-center justify-center font-display font-black text-base cursor-pointer touch-manipulation hover:bg-danfo/25"
          >
            ×
          </button>
        </div>

        {done ? (
          <div className="flex flex-col gap-3" data-testid="feedback-done">
            <p className="text-sm text-ink/80">
              {stage === "sent"
                ? "Your feedback has been sent. It helps us make SabiMaths better for everyone."
                : "We couldn't send it right now, so it is saved on this phone. It will send by itself when you have data again."}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer touch-manipulation"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <p className="text-xs text-ink/70 -mt-1.5">
              We don&apos;t ask for your name. Please don&apos;t type your name, phone number or school.
            </p>

            <fieldset className="flex flex-col gap-1.5">
              <legend className="font-display font-extrabold text-xs text-ink/80 mb-1.5">
                How do you feel about SabiMaths?
              </legend>
              <div className="grid grid-cols-4 gap-1.5">
                {FEEDBACK_RATINGS.map((r) => {
                  const active = rating === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      aria-pressed={active}
                      data-testid={`feedback-rating-${r.value}`}
                      onClick={() => setRating(active ? null : r.value)}
                      className={`min-h-[64px] rounded-xl border-2 border-b-4 px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer touch-manipulation ${
                        active
                          ? "border-danfo-lip bg-danfo text-ink"
                          : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
                      }`}
                    >
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {r.emoji}
                      </span>
                      <span className="font-display font-extrabold text-[11px]">{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-1.5">
              <legend className="font-display font-extrabold text-xs text-ink/80 mb-1.5">
                What is it about? (optional)
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {FEEDBACK_CATEGORIES.map((c) => {
                  const active = category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={active}
                      data-testid={`feedback-category-${c.id}`}
                      onClick={() => setCategory(active ? null : c.id)}
                      className={`min-h-[44px] rounded-xl border-2 px-3 py-1.5 text-left font-display font-extrabold text-xs cursor-pointer touch-manipulation ${
                        active
                          ? "border-adire-lip bg-adire text-chalk"
                          : "border-line bg-surface-soft text-ink hover:bg-danfo/20"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1">
              <label htmlFor={messageId} className="font-display font-extrabold text-xs text-ink/80">
                Tell us more (optional)
              </label>
              <textarea
                id={messageId}
                name="feedback-message"
                data-testid="feedback-message"
                rows={4}
                maxLength={FEEDBACK_MAX_MESSAGE}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  category === "wrong_answer"
                    ? "Which question? What should the answer be?"
                    : "What happened, or what would you like?"
                }
                className="rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 text-sm resize-y min-h-[96px]"
              />
              <span className="text-[11px] text-ink/55 self-end">
                {message.length}/{FEEDBACK_MAX_MESSAGE}
              </span>
            </div>

            {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
              <label htmlFor={honeypotId}>Website</label>
              <input
                id={honeypotId}
                tabIndex={-1}
                autoComplete="off"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-bold text-laterite">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-4 py-2 font-display font-bold text-xs cursor-pointer touch-manipulation hover:bg-danfo/20"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="feedback-submit"
                disabled={!canSend || stage === "sending"}
                className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-5 py-2 font-display font-extrabold text-xs cursor-pointer touch-manipulation disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {stage === "sending" ? "Sending…" : "Send feedback"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function FeedbackModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open || typeof document === "undefined") return null;
  return <FeedbackDialogInner onClose={onClose} />;
}
