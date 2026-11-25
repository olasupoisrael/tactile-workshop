// src/components/manipulatives/useManipulativeFeedback.ts
// Shared tactile micro-feedback hook & status badge for all lesson manipulatives:
// horizontal shake on wrong, spring pop + SVG checkmark on right, respecting motion prefs.
"use client";

import { useEffect, useRef } from "react";
import { animate, motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import { useMotionEnabled } from "@/lib/motion-prefs";

export type InputFeedbackStatus = "idle" | "correct" | "wrong";

export type InputFeedbackState = {
  status: InputFeedbackStatus;
  nonce: number;
};

export function useManipulativeFeedback(
  feedback: InputFeedbackState | undefined,
  still?: boolean,
) {
  const motionEnabled = useMotionEnabled();
  const reduced = Boolean(still) || !motionEnabled;
  const scope = useRef<HTMLDivElement | null>(null);

  const status = feedback?.status ?? "idle";
  const nonce = feedback?.nonce ?? 0;

  useEffect(() => {
    const el = scope.current;
    if (!el || reduced || nonce === 0 || status === "idle") return;

    if (status === "wrong") {
      const controls = animate(
        el,
        { x: [0, -10, 10, -7, 7, -3, 0] },
        { duration: 0.42, ease: "easeOut" },
      );
      return () => controls.stop();
    }

    if (status === "correct") {
      const controls = animate(
        el,
        { scale: [1, 1.03, 0.99, 1] },
        { duration: 0.36, ease: "easeOut" },
      );
      return () => controls.stop();
    }
  }, [nonce, reduced, status]);

  const containerToneClass =
    status === "correct"
      ? "border-leaf border-b-leaf-lip border-solid bg-leaf/10"
      : status === "wrong"
        ? "border-laterite border-b-laterite-lip border-dashed bg-laterite/10"
        : "border-line border-b-line-strong border-solid bg-surface-soft";

  return { scope, status, reduced, containerToneClass };
}

export function InputFeedbackBadge({
  status,
  still,
}: {
  status: InputFeedbackStatus;
  still?: boolean;
}) {
  const motionEnabled = useMotionEnabled();
  const reduced = Boolean(still) || !motionEnabled;

  if (status === "idle") return null;

  const isCorrect = status === "correct";

  return (
    <motion.span
      key={status}
      initial={reduced ? false : { scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={reduced ? { duration: 0 } : SPRINGS.snap}
      aria-label={isCorrect ? "Correct answer" : "Try again"}
      data-testid={`input-feedback-${status}`}
      className={`inline-flex items-center justify-center w-7 h-7 rounded-full border-2 shrink-0 ${
        isCorrect
          ? "border-leaf-lip bg-leaf text-chalk"
          : "border-laterite-lip bg-laterite text-chalk"
      }`}
    >
      {isCorrect ? (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 7l10 10M17 7L7 17" />
        </svg>
      )}
    </motion.span>
  );
}
