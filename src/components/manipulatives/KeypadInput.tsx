// src/components/manipulatives/KeypadInput.tsx
"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import { MathText } from "@/components/math/MathText";
import { SPRINGS } from "@/config/motion";
import type { Language } from "@/lib/language-prefs";
import {
  InputFeedbackBadge,
  useManipulativeFeedback,
  type InputFeedbackState,
} from "./useManipulativeFeedback";

export function KeypadInput({
  unit,
  allowNegative = true,
  allowDecimal = true,
  allowFraction = true,
  lang,
  disabled,
  still,
  feedback,
  initialValue = "",
  submitLabel,
  hideSubmitButton = false,
  onDraftChange,
  onSubmit,
}: {
  unit?: string;
  allowNegative?: boolean;
  allowDecimal?: boolean;
  allowFraction?: boolean;
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  feedback?: InputFeedbackState;
  initialValue?: string;
  submitLabel?: string;
  hideSubmitButton?: boolean;
  onDraftChange?: (value: string) => void;
  onSubmit: (value: string) => void;
}) {
  const inputId = useId();
  const [value, setValue] = useState(initialValue);
  const { scope, status, reduced, containerToneClass } = useManipulativeFeedback(
    feedback,
    still,
  );

  function commitDraft(next: string) {
    setValue(next);
    onDraftChange?.(next.trim());
  }

  function appendChar(ch: string) {
    if (disabled || value.length >= 12) return;
    if (ch === "-" && allowNegative) {
      commitDraft(value.startsWith("-") ? value.slice(1) : `-${value}`);
      return;
    }
    if (ch === "." && (!allowDecimal || value.includes(".") || value.includes("/"))) return;
    if (
      ch === "/" &&
      (!allowFraction ||
        value.includes("/") ||
        value.includes(".") ||
        value.length === 0 ||
        value === "-")
    ) {
      return;
    }
    commitDraft(`${value}${ch}`);
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (disabled || !value.trim()) return;
    onSubmit(value.trim());
  }

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return (
    <form
      onSubmit={handleFormSubmit}
      className="flex flex-col gap-3"
      data-testid="manip-keypad"
    >
      <div
        ref={scope}
        className={`flex items-center gap-2 rounded-2xl border-2 p-1.5 ${containerToneClass}`}
      >
        <label htmlFor={inputId} className="sr-only">
          Enter your answer{unit ? `, measured in ${unit}` : ""}
        </label>
        <input
          id={inputId}
          name="math-answer"
          type="text"
          autoComplete="off"
          inputMode={allowDecimal || allowNegative ? "text" : "numeric"}
          value={value}
          disabled={disabled}
          aria-invalid={status === "wrong"}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9./-]/g, "");
            commitDraft(raw.slice(0, 12));
          }}
          placeholder={lang === "pcm" ? "Type answer (e.g. 2.5 or 3/4)" : "Enter answer (e.g. 2.5 or 3/4)"}
          aria-label={unit ? `Answer input in ${unit}` : "Answer input"}
          data-testid="keypad-input"
          className="flex-1 min-w-0 min-h-[48px] rounded-xl border-2 border-line-strong bg-surface px-3.5 py-2 font-mono text-xl font-bold text-ink placeholder:text-ink/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
        />
        {unit && (
          <span className="min-h-[48px] rounded-xl border-2 border-danfo-lip bg-danfo/30 text-ink px-3.5 flex items-center font-mono text-sm font-bold shrink-0">
            <MathText text={unit} />
          </span>
        )}
        <InputFeedbackBadge status={status} still={reduced} />
      </div>

      {/* Tactile on-screen keypad (quick tap on mobile, optional beside keyboard) */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-xs mx-auto sm:mx-0">
        {keys.map((k) => (
          <motion.button
            key={k}
            type="button"
            disabled={disabled}
            onClick={() => appendChar(k)}
            whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
            transition={SPRINGS.snap}
            className="min-w-[44px] min-h-[48px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo/25 hover:border-danfo-lip disabled:opacity-50"
          >
            {k}
          </motion.button>
        ))}

        <motion.button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={() => commitDraft("")}
          aria-label="Clear answer"
          whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
          transition={SPRINGS.snap}
          className="min-w-[44px] min-h-[48px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink/80 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-laterite hover:border-laterite-lip hover:text-chalk disabled:opacity-40"
        >
          Clear
        </motion.button>

        <motion.button
          type="button"
          disabled={disabled}
          onClick={() => appendChar("0")}
          whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
          transition={SPRINGS.snap}
          className="min-w-[44px] min-h-[48px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo/25 hover:border-danfo-lip disabled:opacity-50"
        >
          0
        </motion.button>

        <motion.button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={() => commitDraft(value.slice(0, -1))}
          aria-label="Delete last character"
          whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
          transition={SPRINGS.snap}
          className="min-w-[44px] min-h-[48px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink/80 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/30 disabled:opacity-40"
        >
          Del
        </motion.button>

        {(allowNegative || allowDecimal || allowFraction) && (
          <div className="col-span-3 flex flex-wrap gap-2">
            {allowNegative && (
              <motion.button
                type="button"
                disabled={disabled}
                onClick={() => appendChar("-")}
                aria-label="Toggle negative sign"
                data-testid="keypad-neg"
                whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
                transition={SPRINGS.snap}
                className="flex-1 min-w-[44px] min-h-[48px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo/25 text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo disabled:opacity-50"
              >
                +/−
              </motion.button>
            )}
            {allowDecimal && (
              <motion.button
                type="button"
                disabled={disabled}
                onClick={() => appendChar(".")}
                aria-label="Decimal point"
                data-testid="keypad-dot"
                whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
                transition={SPRINGS.snap}
                className="flex-1 min-w-[44px] min-h-[48px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo/25 text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo disabled:opacity-50"
              >
                .
              </motion.button>
            )}
            {allowFraction && (
              <motion.button
                type="button"
                disabled={disabled}
                onClick={() => appendChar("/")}
                aria-label="Fraction slash"
                data-testid="keypad-slash"
                whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
                transition={SPRINGS.snap}
                className="flex-1 min-w-[44px] min-h-[48px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo/25 text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo disabled:opacity-50"
              >
                /
              </motion.button>
            )}
          </div>
        )}
      </div>

      {!hideSubmitButton && (
        <div className="flex justify-end pt-1">
          <motion.button
            type="submit"
            disabled={disabled || !value.trim()}
            whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
            transition={SPRINGS.snap}
            data-testid="submit-answer"
            className="w-full sm:w-auto min-w-[140px] min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-6 py-2.5 font-display font-extrabold text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:border-adire-lip"
          >
            {submitLabel ?? (lang === "pcm" ? "Check Am" : "Check Answer")}
          </motion.button>
        </div>
      )}
    </form>
  );
}
