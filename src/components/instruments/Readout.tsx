"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

interface ReadoutProps {
  testId: string;
  label: string;
  textbookLabel?: string;
  curriculumMode?: boolean;
  /** Target (instant) numeric value from the mathematical oracle */
  targetValue: number | null;
  /** Optional sprung MotionValue for smooth 60fps DOM text updates without React re-renders */
  sprungValue?: MotionValue<number>;
  format: (val: number) => string;
  nullFallback?: string;
  tone?: "patina" | "brass" | "laterite" | "cast-iron";
}

const TONE_BADGE_CLASSES: Record<NonNullable<ReadoutProps["tone"]>, string> = {
  patina: "border-l-4 border-l-patina bg-patina/10",
  brass: "border-l-4 border-l-brass bg-brass/10",
  laterite: "border-l-4 border-l-laterite bg-laterite/10",
  "cast-iron": "border-l-4 border-l-cast-iron bg-cast-iron/5",
};

/**
 * High-precision monospace telemetry readout with tabular-nums. Exposes
 * data-value, data-target, and data-settled for deterministic browser verification.
 */
export function Readout({
  testId,
  label,
  textbookLabel,
  curriculumMode = false,
  targetValue,
  sprungValue,
  format,
  nullFallback = "NONE (Δ < 0)",
  tone = "cast-iron",
}: ReadoutProps) {
  const valueNodeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = valueNodeRef.current;
    if (!el) return;

    if (targetValue === null) {
      el.textContent = nullFallback;
      el.dataset.value = "NaN";
      el.dataset.target = "NaN";
      el.dataset.settled = "true";
      return;
    }

    el.dataset.target = targetValue.toFixed(4);

    if (!sprungValue) {
      el.textContent = format(targetValue);
      el.dataset.value = targetValue.toFixed(4);
      el.dataset.settled = "true";
      return;
    }

    const updateFromSpring = (latest: number) => {
      if (!valueNodeRef.current) return;
      const settled = Math.abs(latest - targetValue) <= Math.max(0.005, Math.abs(targetValue) * 0.002);
      const displayVal = settled ? targetValue : latest;
      valueNodeRef.current.textContent = format(displayVal);
      valueNodeRef.current.dataset.value = displayVal.toFixed(4);
      valueNodeRef.current.dataset.settled = settled ? "true" : "false";
    };

    updateFromSpring(sprungValue.get());
    const unsubscribe = sprungValue.on("change", updateFromSpring);
    return () => unsubscribe();
  }, [targetValue, sprungValue, format, nullFallback]);

  const initialFormatted =
    targetValue === null ? nullFallback : format(targetValue);
  const initialDataVal =
    targetValue === null ? "NaN" : targetValue.toFixed(4);

  return (
    <div
      className={`p-2 border border-cast-iron/20 rounded-panel ${TONE_BADGE_CLASSES[tone]}`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cast-iron/80">
          {curriculumMode && textbookLabel ? textbookLabel : label}
        </span>
      </div>
      <div
        ref={valueNodeRef}
        data-testid={testId}
        data-value={initialDataVal}
        data-target={initialDataVal}
        data-settled="true"
        className="mt-0.5 font-mono text-sm font-bold text-cast-iron tabular-nums tracking-tight"
      >
        {initialFormatted}
      </div>
    </div>
  );
}
