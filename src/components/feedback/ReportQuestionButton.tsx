// src/components/feedback/ReportQuestionButton.tsx
// Small "Report" flag on every question (like the report flag on exercises in
// Duolingo or Khan Academy). One tap opens a short sheet: pick what's wrong,
// optionally say more, send. The question text, topic and class go with it,
// so a wrong answer can be found and fixed. Anonymous and works offline.
"use client";

import { useId, useState } from "react";
import { usePathname } from "next/navigation";
import { FlagIcon } from "@/components/nav/settings-icons";
import { ModalShell } from "@/components/profiles/ModalShell";
import { buildFeedbackPayload, sendFeedback, type FeedbackCategory } from "@/lib/feedback";
import { useUiLanguage } from "@/lib/language-prefs";
import { useProgress } from "@/lib/progress-storage";
import { useRolePrefs } from "@/lib/role-prefs";

const REASONS: ReadonlyArray<{ id: string; label: string; category: FeedbackCategory }> = [
  { id: "answer", label: "The answer is wrong", category: "wrong_answer" },
  { id: "question", label: "The question is confusing", category: "wrong_answer" },
  { id: "picture", label: "The picture is wrong", category: "wrong_answer" },
  { id: "bug", label: "Something isn't working", category: "bug" },
];

/** Builds the comment sent with a question report. Exported for tests. */
export function buildQuestionReportMessage(input: {
  reasonLabel: string;
  topicLabel: string;
  topicId?: string;
  questionText: string;
  comment: string;
}): string {
  const lines = [
    `[Question report] ${input.reasonLabel}`,
    `Topic: ${input.topicLabel}${input.topicId ? ` (${input.topicId})` : ""}`,
    `Question: ${input.questionText.replace(/\s+/g, " ").trim().slice(0, 500)}`,
  ];
  const comment = input.comment.trim();
  if (comment) lines.push(`Comment: ${comment}`);
  return lines.join("\n");
}

export function ReportQuestionButton({
  topicLabel,
  topicId,
  questionText,
  className = "",
}: {
  topicLabel: string;
  topicId?: string;
  questionText: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        data-testid="report-question-btn"
        aria-label="Report a problem with this question"
        onClick={() => setOpen(true)}
        className={`min-h-[32px] rounded-full px-2.5 inline-flex items-center gap-1 text-[11px] font-extrabold text-ink/60 hover:text-laterite hover:bg-laterite/10 cursor-pointer ${className}`}
      >
        <FlagIcon className="w-3.5 h-3.5" />
        Report
      </button>
      {open && (
        <ReportQuestionSheet
          topicLabel={topicLabel}
          topicId={topicId}
          questionText={questionText}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function ReportQuestionSheet({
  topicLabel,
  topicId,
  questionText,
  onClose,
}: {
  topicLabel: string;
  topicId?: string;
  questionText: string;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const progress = useProgress();
  const uiLang = useUiLanguage();
  const rolePrefs = useRolePrefs();
  const commentId = useId();
  const [reason, setReason] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [stage, setStage] = useState<"form" | "sending" | "done">("form");
  const [error, setError] = useState<string | null>(null);

  async function send() {
    const picked = REASONS.find((r) => r.id === reason);
    if (!picked || stage === "sending") return;
    const payload = buildFeedbackPayload({
      category: picked.category,
      rating: null,
      message: buildQuestionReportMessage({
        reasonLabel: picked.label,
        topicLabel,
        topicId,
        questionText,
        comment,
      }),
      band: progress.exactLevel ?? progress.classBand,
      page: pathname,
      lang: uiLang,
      appRole: rolePrefs.role,
    });
    if (!payload) return;
    setStage("sending");
    setError(null);
    const res = await sendFeedback(payload);
    if (res.status === "error") {
      setError(res.message);
      setStage("form");
      return;
    }
    setStage("done");
  }

  if (stage === "done") {
    return (
      <ModalShell label="Report sent" testId="report-question-sheet" onClose={onClose}>
        <h2 className="font-display font-black text-xl text-center">Thank you!</h2>
        <p className="text-sm font-bold text-ink/70 text-center leading-snug">
          We&apos;ll check this question and fix it.
        </p>
        <button
          type="button"
          data-testid="report-question-done"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-2xl border-2 border-b-4 border-adire-lip bg-adire text-chalk font-display font-black text-sm cursor-pointer"
        >
          Back to the question
        </button>
      </ModalShell>
    );
  }

  return (
    <ModalShell label="Report this question" testId="report-question-sheet" onClose={onClose}>
      <h2 className="font-display font-black text-xl text-center">What&apos;s wrong?</h2>
      <div className="w-full flex flex-col gap-2" role="radiogroup" aria-label="What's wrong">
        {REASONS.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={reason === r.id}
            data-testid={`report-reason-${r.id}`}
            onClick={() => setReason(r.id)}
            className={`min-h-[46px] rounded-xl border-2 border-b-4 px-3.5 text-left font-display font-extrabold text-sm cursor-pointer ${
              reason === r.id
                ? "border-adire-lip bg-adire text-chalk"
                : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      <label htmlFor={commentId} className="sr-only">
        Tell us more (optional)
      </label>
      <textarea
        id={commentId}
        name="report-comment"
        data-testid="report-question-comment"
        rows={2}
        maxLength={300}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Tell us more (optional)"
        className="w-full rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 text-sm font-bold text-ink placeholder:text-ink/45 focus-visible:outline-2 focus-visible:outline-adire"
      />
      {error && (
        <p role="status" className="w-full rounded-xl bg-laterite/10 border-2 border-laterite-lip px-3 py-2 text-xs font-bold">
          {error}
        </p>
      )}
      <div className="w-full flex gap-2">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[46px] flex-1 rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink font-display font-extrabold text-sm cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          data-testid="report-question-send"
          disabled={!reason || stage === "sending"}
          onClick={send}
          className="min-h-[46px] flex-1 rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk font-display font-extrabold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {stage === "sending" ? "Sending…" : "Send"}
        </button>
      </div>
    </ModalShell>
  );
}
