// src/components/manipulatives/BinarySwitchInput.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import type { Language } from "@/lib/language-prefs";
import {
  InputFeedbackBadge,
  useManipulativeFeedback,
  type InputFeedbackState,
} from "./useManipulativeFeedback";

export function BinarySwitchInput({
  bits,
  lang,
  disabled,
  still,
  feedback,
  submitLabel,
  hideSubmitButton = false,
  onDraftChange,
  onSubmit,
}: {
  bits: readonly number[];
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  feedback?: InputFeedbackState;
  submitLabel?: string;
  hideSubmitButton?: boolean;
  onDraftChange?: (decimalValue: number | null) => void;
  onSubmit: (decimalValue: number) => void;
}) {
  const [onFlags, setOnFlags] = useState<boolean[]>(() =>
    bits.map(() => false),
  );
  const { scope, status, reduced, containerToneClass } = useManipulativeFeedback(
    feedback,
    still,
  );

  const decimalValue = bits.reduce(
    (sum, weight, idx) => (onFlags[idx] ? sum + weight : sum),
    0,
  );
  const binaryString = onFlags.map((flag) => (flag ? "1" : "0")).join("");
  const cols = Math.max(1, Math.min(bits.length, 5));

  function toggleBit(idx: number) {
    if (disabled) return;
    const next = onFlags.map((f, i) => (i === idx ? !f : f));
    setOnFlags(next);
    const val = bits.reduce((sum, weight, i) => (next[i] ? sum + weight : sum), 0);
    onDraftChange?.(next.some(Boolean) ? val : null);
  }

  return (
    <div className="flex flex-col gap-3" data-testid="manip-binary-switches">
      <div
        ref={scope}
        className={`rounded-2xl border-2 border-b-4 p-3 sm:p-3.5 flex flex-col gap-3 ${containerToneClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold">
          <span>
            BASE-2:{" "}
            <strong className="text-base text-adire">{binaryString}₂</strong>
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded-xl border-2 border-adire-lip bg-adire text-chalk px-3 py-0.5 text-sm">
              = {decimalValue} W
            </span>
            <InputFeedbackBadge status={status} still={reduced} />
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          Binary switches set to {binaryString} base 2, equal to {decimalValue} watts
        </p>

        <div
          role="group"
          aria-label="Binary power switches"
          className="grid gap-1.5 sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {bits.map((weight, idx) => {
            const isOn = onFlags[idx]!;
            return (
              <motion.button
                key={weight}
                type="button"
                role="switch"
                disabled={disabled}
                aria-checked={isOn}
                aria-label={`${weight} watt switch`}
                onClick={() => toggleBit(idx)}
                whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
                transition={SPRINGS.snap}
                data-testid={`bin-bit-${weight}`}
                className={`min-w-[44px] min-h-[64px] rounded-xl border-2 border-b-4 py-2.5 px-1 flex flex-col items-center justify-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${isOn
                    ? "border-leaf-lip bg-leaf text-chalk"
                    : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/25"
                  }`}
              >
                <span
                  className={`w-4 h-1.5 rounded-full ${isOn ? "bg-danfo" : "bg-ink/20"
                    }`}
                  aria-hidden="true"
                />
                <span className="font-mono text-xl font-bold leading-none">
                  {isOn ? "1" : "0"}
                </span>
                <span className="font-mono text-[11px] font-bold">
                  {weight} W
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <motion.button
          type="button"
          disabled={disabled || decimalValue === 0}
          onClick={() => {
            setOnFlags(bits.map(() => false));
            onDraftChange?.(null);
          }}
          whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
          transition={SPRINGS.snap}
          className="min-w-[44px] min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer disabled:opacity-40 hover:bg-danfo/20"
        >
          {lang === "pcm" ? "Reset switches" : "Reset"}
        </motion.button>
        {!hideSubmitButton && (
          <motion.button
            type="button"
            disabled={disabled}
            onClick={() => onSubmit(decimalValue)}
            whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
            transition={SPRINGS.snap}
            data-testid="submit-answer"
            className="min-w-[140px] min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-6 py-2 font-display font-extrabold text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:border-adire-lip"
          >
            {submitLabel ?? (lang === "pcm" ? "Power Bus" : "Check Switches")}
          </motion.button>
        )}
      </div>
    </div>
  );
}
