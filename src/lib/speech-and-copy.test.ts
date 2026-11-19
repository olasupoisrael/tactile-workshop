import { describe, expect, it } from "vitest";
import {
  APP_DESCRIPTION,
  APP_EDITION_LABEL,
  APP_NAME,
  APP_SHORT_NAME,
  APP_TAGLINE,
} from "@/config/brand";
import { generateWorldSession } from "@/lib/curriculum";
import { UI_LANGUAGES } from "@/lib/language-prefs";
import type { WorldId } from "@/lib/progress-storage";
import {
  AUDIO_STORAGE_KEY,
  buildProblemSpeechScript,
  formatSpeechText,
  parseAudioPreference,
  setAudioPreference,
} from "@/lib/speech-prefs";
import {
  UI_COPY,
  WORLD_UI_TITLES,
  getWorldMathCue,
  getWorldTitleForUi,
} from "@/lib/ui-copy";

const WORLD_IDS: readonly WorldId[] = [
  "motor-park",
  "market",
  "football",
  "workshop",
  "solar-lab",
  "tailor",
  "clinic",
  "exam-hall",
];

const EMOJI_RE = /\p{Extended_Pictographic}/u;
const BANNED_UI_PATTERNS: readonly RegExp[] = [
  /\bwelcome\b/i,
  /\bgreat job\b/i,
  /\bgood job\b/i,
  /\bawesome\b/i,
  /\bnice work\b/i,
  /\bclick here\b/i,
];

describe("speech-prefs & brand metadata", () => {
  it("parses and persists audio preferences safely under cast.audio.v0", () => {
    expect(AUDIO_STORAGE_KEY).toBe("cast.audio.v0");
    expect(parseAudioPreference(null)).toBe("off");
    expect(parseAudioPreference("off")).toBe("off");
    expect(parseAudioPreference("loud")).toBe("off");
    expect(parseAudioPreference("on")).toBe("on");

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
      setAudioPreference("on");
      expect(store.get(AUDIO_STORAGE_KEY)).toBe("on");
      expect(parseAudioPreference(store.get(AUDIO_STORAGE_KEY) ?? null)).toBe("on");

      setAudioPreference("off");
      expect(store.get(AUDIO_STORAGE_KEY)).toBe("off");
      expect(events.length).toBe(2);
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  });

  it("formats Naira symbols, units, and math operators into spoken English", () => {
    expect(formatSpeechText("Pay ₦500 for 4 × 3")).toBe("Pay 500 Naira for 4 times 3");
    expect(formatSpeechText("Area = 12 cm² at 60 km/h")).toBe(
      "Area = 12 square centimetres at 60 kilometres per hour",
    );
    expect(formatSpeechText("Angle 45° and √16 − 2 ÷ 1")).toBe(
      "Angle 45 degrees and square root of 16 minus 2 divided by 1",
    );
    expect(formatSpeechText("Volume 8 cm³ ± 1")).toBe("Volume 8 cubic centimetres plus or minus 1");
  });

  it("builds accessible speech scripts with diagram alt text, options, and optional hint", () => {
    const workshopProblems = generateWorldSession("workshop", "jss", {
      count: 4,
      seed: 42,
    });
    const motorProblems = generateWorldSession("motor-park", "p1_3", {
      count: 4,
      seed: 7,
    });

    const withDiagram = workshopProblems.find((p) => Boolean(p.diagram));
    expect(withDiagram).toBeDefined();
    if (withDiagram) {
      const script = buildProblemSpeechScript(withDiagram, "en", { includeHint: true });
      expect(script).toContain(formatSpeechText(withDiagram.prompt.en));
      expect(script).toContain("Hint:");
      expect(script).not.toMatch(/₦|km\/h|cm²/);
    }

    const withChoice = [...motorProblems, ...workshopProblems].find(
      (p) => p.interaction.kind === "choice",
    );
    if (withChoice) {
      const script = buildProblemSpeechScript(withChoice, "en");
      expect(script).toContain("Option A:");
    }
  });

  it("defines complete SabiMaths brand constants without placeholder copy", () => {
    expect(APP_NAME).toBe("SabiMaths");
    expect(APP_SHORT_NAME).toBe("SabiMaths");
    expect(APP_TAGLINE.length).toBeGreaterThan(5);
    expect(APP_DESCRIPTION).toContain("Nigerian");
    expect(APP_EDITION_LABEL).toContain("NERDC");
  });
});

describe("5-language UI copy & world math cues", () => {
  it("provides complete non-empty UI_COPY bundles across all 5 languages without emojis or banned phrases", () => {
    const requiredKeys = Object.keys(UI_COPY.en) as Array<keyof typeof UI_COPY.en>;
    expect(requiredKeys.length).toBeGreaterThan(20);

    for (const lang of UI_LANGUAGES) {
      const bundle = UI_COPY[lang];
      expect(bundle).toBeDefined();
      for (const key of requiredKeys) {
        const value = bundle[key];
        expect(typeof value).toBe("string");
        expect(value.trim().length).toBeGreaterThan(0);
        expect(EMOJI_RE.test(value)).toBe(false);
        for (const pat of BANNED_UI_PATTERNS) {
          expect(pat.test(value)).toBe(false);
        }
      }
    }
  });

  it("provides Hausa, Yorùbá, and Igbo world titles and math cues for all 6 worlds", () => {
    for (const worldId of WORLD_IDS) {
      expect(getWorldTitleForUi(worldId, "Fallback", "en")).toBe("Fallback");
      expect(getWorldTitleForUi(worldId, "Fallback", "pcm")).toBe("Fallback");
      expect(getWorldMathCue(worldId, "en")).toBeNull();
      expect(getWorldMathCue(worldId, "pcm")).toBeNull();

      for (const lang of ["ha", "yo", "ig"] as const) {
        const entry = WORLD_UI_TITLES[worldId][lang];
        expect(entry.title.trim().length).toBeGreaterThan(0);
        expect(entry.cue.trim().length).toBeGreaterThan(0);
        expect(EMOJI_RE.test(entry.title)).toBe(false);
        expect(EMOJI_RE.test(entry.cue)).toBe(false);
        expect(getWorldTitleForUi(worldId, "Fallback", lang)).toBe(entry.title);
        expect(getWorldMathCue(worldId, lang)).toBe(entry.cue);
      }
    }
  });
});
