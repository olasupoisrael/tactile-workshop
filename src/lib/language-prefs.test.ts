import { describe, expect, it } from "vitest";
import {
  LANGUAGE_STORAGE_KEY,
  UI_LANGUAGES,
  UI_LANGUAGE_LABELS,
  contentLanguageFor,
  parseLanguage,
  parseUiLanguage,
  setLanguage,
  setUiLanguage,
} from "./language-prefs";

describe("cast.language.v0 preference parsing & UI language expansion", () => {
  it("defaults content language to English when unset, unknown, or non-Pidgin UI language", () => {
    expect(parseLanguage(null)).toBe("en");
    expect(parseLanguage("unknown")).toBe("en");
    expect(parseLanguage("en")).toBe("en");
    expect(parseLanguage("ha")).toBe("en");
    expect(parseLanguage("yo")).toBe("en");
    expect(parseLanguage("ig")).toBe("en");
  });

  it("keeps backward-compatible Pidgin content parsing for pcm", () => {
    expect(parseLanguage("pcm")).toBe("pcm");
  });

  it("exposes all 5 UI languages with labels and contentLanguageFor mapping", () => {
    expect(UI_LANGUAGES).toEqual(["en", "pcm", "ha", "yo", "ig"]);
    expect(UI_LANGUAGE_LABELS).toEqual({
      en: "English",
      pcm: "Pidgin",
      ha: "Hausa",
      yo: "Yorùbá",
      ig: "Igbo",
    });

    expect(contentLanguageFor("en")).toBe("en");
    expect(contentLanguageFor("pcm")).toBe("pcm");
    expect(contentLanguageFor("ha")).toBe("en");
    expect(contentLanguageFor("yo")).toBe("en");
    expect(contentLanguageFor("ig")).toBe("en");
  });

  it("parses all UI language codes and falls back safely", () => {
    for (const code of UI_LANGUAGES) {
      expect(parseUiLanguage(code)).toBe(code);
    }
    expect(parseUiLanguage(null)).toBe("en");
    expect(parseUiLanguage("fr")).toBe("en");
    expect(parseUiLanguage("")).toBe("en");
  });

  it("persists UI language updates safely under cast.language.v0", () => {
    const store = new Map<string, string>();
    const prevWindow = (globalThis as { window?: unknown }).window;
    const events: string[] = [];

    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, val: string) => {
          store.set(key, val);
        },
      },
      dispatchEvent: (ev: Event) => {
        events.push(ev.type);
        return true;
      },
    };

    try {
      setUiLanguage("yo");
      expect(store.get(LANGUAGE_STORAGE_KEY)).toBe("yo");
      expect(parseUiLanguage(store.get(LANGUAGE_STORAGE_KEY) ?? null)).toBe("yo");
      expect(parseLanguage(store.get(LANGUAGE_STORAGE_KEY) ?? null)).toBe("en");

      setLanguage("pcm");
      expect(store.get(LANGUAGE_STORAGE_KEY)).toBe("pcm");
      expect(parseUiLanguage(store.get(LANGUAGE_STORAGE_KEY) ?? null)).toBe("pcm");
      expect(parseLanguage(store.get(LANGUAGE_STORAGE_KEY) ?? null)).toBe("pcm");
      expect(events.length).toBe(2);
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  });
});
