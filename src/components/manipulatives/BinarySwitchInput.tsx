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
  onSubmit,
}: {
  bits: readonly number[];
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  feedback?: InputFeedbackState;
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
    setOnFlags((prev) => prev.map((f, i) => (i === idx ? !f : f)));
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
            <strong className="text-base">{binaryString}₂</strong>
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded-lg border-2 border-ink bg-ink text-danfo px-2.5 py-0.5 text-sm">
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
                className={`min-w-[44px] min-h-[64px] rounded-xl border-2 border-ink border-b-4 py-2.5 px-1 flex flex-col items-center justify-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                  isOn ? "bg-leaf text-chalk" : "bg-chalk text-ink hover:bg-danfo/30"
                }`}
              >
                <span
                  className={`w-4 h-1.5 rounded-full border border-ink ${
                    isOn ? "bg-danfo" : "bg-ink/20"
                  }`}
                  aria-hidden="true"
                />
                <span className="font-mono text-xl font-bold leading-none">
                  {isOn ? "1" : "0"}
                </span>
                <span className="font-mono text-[11px] font-bold uppercase">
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
          onClick={() => setOnFlags(bits.map(() => false))}
          whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
          transition={SPRINGS.snap}
          className="min-w-[44px] min-h-[46px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer disabled:opacity-40 hover:bg-ink hover:text-chalk"
        >
          {lang === "pcm" ? "Reset switches" : "Reset"}
        </motion.button>
        <motion.button
          type="button"
          disabled={disabled}
          onClick={() => onSubmit(decimalValue)}
          whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
          transition={SPRINGS.snap}
          data-testid="submit-answer"
          className="min-w-[44px] min-h-[46px] rounded-xl border-2 border-ink border-b-4 bg-ink text-danfo px-5 py-2 font-display text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:text-chalk"
        >
          {lang === "pcm" ? "Power Bus" : "Check Switches"}
        </motion.button>
      </div>
    </div>
  );
}
