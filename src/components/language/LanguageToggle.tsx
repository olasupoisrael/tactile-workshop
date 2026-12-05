// src/components/language/LanguageToggle.tsx
// Accessible language picker (English, Pidgin, Hausa, Yorùbá, Igbo) backed by
// cast.language.v0. Renders a compact select menu in tight headers and a
// wrapping tactile segmented group in expanded sheets.
"use client";

import { useId } from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import {
  UI_LANGUAGES,
  uiLanguageOptionLabel,
  isUiLanguage,
  setUiLanguage,
  useUiLanguage,
} from "@/lib/language-prefs";

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const uiLang = useUiLanguage();
  const selectId = useId();

  if (compact) {
    return (
      <div className="relative inline-flex items-center">
        <label htmlFor={selectId} className="sr-only">
          Language
        </label>
        <select
          id={selectId}
          name="cast-language"
          aria-label="Language"
          data-testid="language-toggle"
          value={uiLang}
          onChange={(e) => {
            if (isUiLanguage(e.target.value)) {
              setUiLanguage(e.target.value);
            }
          }}
          className="appearance-none rounded-xl border-2 border-b-4 border-line border-b-line-strong bg-surface text-ink pl-2.5 pr-7 py-1 min-h-[36px] font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
        >
          {UI_LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {uiLanguageOptionLabel(code)}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="pointer-events-none absolute right-2 h-3 w-3 text-ink"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 4.5 L6 8 L9.5 4.5" />
        </svg>
      </div>
    );
  }

  return (
    <ToggleGroup.Root
      type="single"
      aria-label="Language"
      data-testid="language-toggle"
      value={uiLang}
      onValueChange={(val) => {
        if (isUiLanguage(val)) {
          setUiLanguage(val);
        }
      }}
      className="flex flex-wrap gap-1.5"
    >
      {UI_LANGUAGES.map((code) => {
        const active = uiLang === code;
        return (
          <ToggleGroup.Item
            key={code}
            value={code}
            data-testid={`language-toggle-${code}`}
            className={`rounded-xl border-2 border-b-4 px-2.5 py-1.5 min-h-[36px] font-display font-extrabold text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
              active
                ? "border-adire-lip bg-adire text-chalk"
                : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/25"
            }`}
          >
            {uiLanguageOptionLabel(code)}
          </ToggleGroup.Item>
        );
      })}
    </ToggleGroup.Root>
  );
}
