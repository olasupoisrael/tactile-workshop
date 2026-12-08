// src/components/profiles/PinPad.tsx
// Big-button 4-digit PIN keypad shared by the unlock and set-PIN screens.
// Works with taps and with a hardware keyboard.
"use client";

import { useEffect } from "react";
import { BackIcon } from "@/components/nav/settings-icons";

export const PIN_LENGTH = 4;

export function PinDots({ filled, error = false }: { filled: number; error?: boolean }) {
  return (
    <div className="flex gap-3 my-1" aria-hidden="true">
      {Array.from({ length: PIN_LENGTH }, (_, i) => (
        <span
          key={i}
          className={`w-4 h-4 rounded-full border-2 ${
            error
              ? "border-laterite bg-laterite/25"
              : i < filled
                ? "bg-adire border-adire-lip"
                : "border-line-strong"
          }`}
        />
      ))}
    </div>
  );
}

export function PinPad({
  value,
  onChange,
  disabled = false,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (disabled) return;
      if (/^\d$/.test(e.key) && value.length < PIN_LENGTH) {
        onChange(value + e.key);
      } else if (e.key === "Backspace") {
        onChange(value.slice(0, -1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled, onChange, value]);

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
  return (
    <div className="grid grid-cols-3 gap-2 w-full" data-testid="pin-pad">
      {keys.map((k, i) =>
        k === "" ? (
          <span key={i} />
        ) : (
          <button
            key={i}
            type="button"
            disabled={disabled}
            aria-label={k === "del" ? "Delete last digit" : k}
            data-testid={k === "del" ? "pin-key-del" : `pin-key-${k}`}
            onClick={() => {
              if (k === "del") onChange(value.slice(0, -1));
              else if (value.length < PIN_LENGTH) onChange(value + k);
            }}
            className="min-h-[56px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft inline-flex items-center justify-center font-display font-black text-xl cursor-pointer touch-manipulation active:translate-y-[2px] active:border-b-2 hover:bg-danfo/20 disabled:opacity-45"
          >
            {k === "del" ? <BackIcon className="w-5 h-5" /> : k}
          </button>
        ),
      )}
    </div>
  );
}
