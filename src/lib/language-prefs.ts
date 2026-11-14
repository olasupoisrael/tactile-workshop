// src/lib/language-prefs.ts
// Device-local UI and dialogue language preference ("en" default | "pcm" Pidgin).
"use client";

import { useSyncExternalStore } from "react";

export const LANGUAGE_STORAGE_KEY = "cast.language.v0";
export type Language = "en" | "pcm";

const LANGUAGE_CHANGE_EVENT = "cast:language-change";

let cachedRaw: string | null | undefined;
let cachedLang: Language = "en";

export function parseLanguage(raw: string | null): Language {
  return raw === "pcm" ? "pcm" : "en";
}

function readSnapshot(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw === cachedRaw) return cachedLang;
    cachedRaw = raw;
    cachedLang = parseLanguage(raw);
    return cachedLang;
  } catch {
    return cachedLang;
  }
}

function getServerSnapshot(): Language {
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

export function setLanguage(lang: Language): void {
  cachedRaw = lang;
  cachedLang = lang;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Ignore storage quota / private-browsing failures.
    }
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  }
}

export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, readSnapshot, getServerSnapshot);
}
