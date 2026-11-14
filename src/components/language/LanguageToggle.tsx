// src/components/language/LanguageToggle.tsx
// Accessible English / Pidgin switcher backed by cast.language.v0.
"use client";

import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { setLanguage, useLanguage, type Language } from "@/lib/language-prefs";

const LANG_OPTIONS: readonly { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "pcm", label: "Pidgin" },
];

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const lang = useLanguage();

  return (
    <ToggleGroup.Root
      type="single"
      aria-label="Language"
      data-testid="language-toggle"
      value={lang}
      onValueChange={(val) => {
        if (val === "en" || val === "pcm") {
          setLanguage(val);
        }
      }}
      className="inline-flex border-2 border-ink bg-chalk"
    >
      {LANG_OPTIONS.map((opt, idx) => {
        const active = lang === opt.value;
        return (
          <ToggleGroup.Item
            key={opt.value}
            value={opt.value}
            data-testid={`language-toggle-${opt.value}`}
            className={`font-mono text-xs font-bold uppercase cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
              idx > 0 ? "border-l-2 border-ink" : ""
            } ${compact ? "px-2.5 py-1 sm:px-3 sm:py-1.5" : "px-3 py-1.5"} ${
              active
                ? "bg-adire text-chalk"
                : "bg-chalk text-ink hover:bg-danfo"
            }`}
          >
            {opt.label}
          </ToggleGroup.Item>
        );
      })}
    </ToggleGroup.Root>
  );
}
