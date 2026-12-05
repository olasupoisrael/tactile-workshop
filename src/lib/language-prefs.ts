// src/lib/language-prefs.ts
// Device-local language preferences: content Language ("en" | "pcm") for
// curriculum BilingualText records, plus expanded UiLanguage ("en" | "pcm" |
// "ha" | "yo" | "ig") for UI labels and cast voice lines.
"use client";

import { useSyncExternalStore } from "react";

export const LANGUAGE_STORAGE_KEY = "cast.language.v0";
export type Language = "en" | "pcm";
export type UiLanguage = "en" | "pcm" | "ha" | "yo" | "ig";

export const UI_LANGUAGES: readonly UiLanguage[] = ["en", "pcm", "ha", "yo", "ig"];

export const UI_LANGUAGE_LABELS: Record<UiLanguage, string> = {
  en: "English",
  pcm: "Pidgin",
  ha: "Hausa",
  yo: "Yorùbá",
  ig: "Igbo",
};

/**
 * Languages whose menus are translated but whose questions, hints and worked
 * steps still fall back to English. Shown as "Beta" so it never feels broken.
 */
export const BETA_UI_LANGUAGES: readonly UiLanguage[] = ["ha", "yo", "ig"];

export function isBetaUiLanguage(code: UiLanguage): boolean {
  return BETA_UI_LANGUAGES.includes(code);
}

export function uiLanguageOptionLabel(code: UiLanguage): string {
  return isBetaUiLanguage(code) ? `${UI_LANGUAGE_LABELS[code]} (Beta)` : UI_LANGUAGE_LABELS[code];
}

export const BETA_LANGUAGE_NOTE = "Beta: menus only. Questions stay in English for now.";

const LANGUAGE_CHANGE_EVENT = "cast:language-change";

let cachedRaw: string | null | undefined;
let cachedUiLang: UiLanguage = "en";

export function isUiLanguage(value: string | null | undefined): value is UiLanguage {
  return value === "en" || value === "pcm" || value === "ha" || value === "yo" || value === "ig";
}

export function parseUiLanguage(raw: string | null): UiLanguage {
  return isUiLanguage(raw) ? raw : "en";
}

export function contentLanguageFor(ui: UiLanguage): Language {
  return ui === "pcm" ? "pcm" : "en";
}

export function parseLanguage(raw: string | null): Language {
  return contentLanguageFor(parseUiLanguage(raw));
}

function readUiSnapshot(): UiLanguage {
  if (typeof window === "undefined") return "en";
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw === cachedRaw) return cachedUiLang;
    cachedRaw = raw;
    cachedUiLang = parseUiLanguage(raw);
    return cachedUiLang;
  } catch {
    return cachedUiLang;
  }
}

function getServerSnapshot(): UiLanguage {
  return "en";
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === LANGUAGE_STORAGE_KEY) callback();
  };
  const onLocal = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, onLocal);
  };
}

export function setUiLanguage(lang: UiLanguage): void {
  const safeLang = parseUiLanguage(lang);
  cachedRaw = safeLang;
  cachedUiLang = safeLang;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, safeLang);
    } catch {
      // Ignore storage quota / private-browsing failures.
    }
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  }
}

export function setLanguage(lang: Language): void {
  setUiLanguage(lang);
}

export function useUiLanguage(): UiLanguage {
  return useSyncExternalStore(subscribe, readUiSnapshot, getServerSnapshot);
}

export function useLanguage(): Language {
  return contentLanguageFor(useUiLanguage());
}
