// src/components/manipulatives/KeypadInput.tsx
"use client";

import { useState } from "react";
import type { Language } from "@/lib/language-prefs";

export function KeypadInput({
  unit,
  allowNegative,
  allowDecimal,
  allowFraction,
  lang,
  disabled,
  onSubmit,
}: {
  unit?: string;
  allowNegative?: boolean;
  allowDecimal?: boolean;
  allowFraction?: boolean;
  lang: Language;
  disabled?: boolean;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState("");

  function appendChar(ch: string) {
    if (disabled || value.length >= 12) return;
    if (ch === "-" && allowNegative) {
      setValue((prev) => (prev.startsWith("-") ? prev.slice(1) : `-${prev}`));
      return;
    }
    if (ch === "." && (!allowDecimal || value.includes("."))) return;
    if (ch === "/" && (!allowFraction || value.includes("/") || value.length === 0)) return;
    setValue((prev) => `${prev}${ch}`);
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
      <div className="flex items-stretch gap-2">
        <input
          type="text"
          inputMode={allowDecimal || allowNegative ? "text" : "numeric"}
          value={value}
          disabled={disabled}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9./-]/g, "");
            setValue(raw.slice(0, 12));
          }}
          placeholder={lang === "pcm" ? "Type answer" : "Enter answer"}
          aria-label="Answer input"
          data-testid="keypad-input"
          className="flex-1 min-w-0 border-2 border-ink bg-chalk px-3 py-2.5 font-mono text-xl font-bold text-ink placeholder:text-ink placeholder:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
        />
        {unit && (
          <span className="border-2 border-ink bg-danfo text-ink px-3 flex items-center font-mono text-sm font-bold">
            {unit}
          </span>
        )}
      </div>

      {/* Tactile on-screen keypad (quick tap on mobile, optional beside keyboard) */}
      <div className="grid grid-cols-3 gap-1.5 max-w-xs">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            disabled={disabled}
            onClick={() => appendChar(k)}
            className="border-2 border-ink bg-chalk text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo disabled:opacity-50"
          >
            {k}
          </button>
        ))}

        {allowNegative ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => appendChar("-")}
            className="border-2 border-ink bg-chalk text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo disabled:opacity-50"
          >
            +/-
          </button>
        ) : allowDecimal ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => appendChar(".")}
            className="border-2 border-ink bg-chalk text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo disabled:opacity-50"
          >
            .
          </button>
        ) : allowFraction ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => appendChar("/")}
            className="border-2 border-ink bg-chalk text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo disabled:opacity-50"
          >
            /
          </button>
        ) : (
          <button
            type="button"
            disabled={disabled || value.length === 0}
            onClick={() => setValue("")}
            className="border-2 border-ink bg-chalk text-ink py-2 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-ink hover:text-chalk disabled:opacity-40"
          >
            CLR
          </button>
        )}

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendChar("0")}
          className="border-2 border-ink bg-chalk text-ink py-2 font-mono text-base font-bold cursor-pointer hover:bg-danfo disabled:opacity-50"
        >
          0
        </button>

        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={() => setValue((prev) => prev.slice(0, -1))}
          className="border-2 border-ink bg-chalk text-ink py-2 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-ink hover:text-chalk disabled:opacity-40"
        >
          DEL
        </button>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          data-testid="submit-answer"
          className="border-2 border-ink bg-ink text-danfo px-5 py-2 font-display text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:text-chalk"
        >
          {lang === "pcm" ? "Check Am" : "Check Answer"}
        </button>
      </div>
    </form>
  );
}
