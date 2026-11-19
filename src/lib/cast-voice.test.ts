import { describe, expect, it } from "vitest";
import { PEOPLE, type NamedPersonId } from "@/components/avatar/people";
import { UI_LANGUAGES, type UiLanguage } from "@/lib/language-prefs";
import { countWords } from "@/lib/stop-lesson";
import { CAST_VOICE, getCastLine, type CastLineKind } from "./cast-voice";

const HOSTS = Object.keys(PEOPLE) as NamedPersonId[];
const KINDS: readonly CastLineKind[] = [
  "greeting",
  "right",
  "wrong",
  "streak",
  "sessionDone",
];

const BANNED_LINE_PATTERNS: readonly RegExp[] = [
  /\bwelcome\b/i,
  /\bgreat job\b/i,
  /\bgood job\b/i,
  /\bawesome\b/i,
  /\bnice work\b/i,
  /\bclick here\b/i,
  /distance no dey change/i,
];

const EMOJI_REGEX = /\p{Extended_Pictographic}/u;

describe("cast voice bank (src/lib/cast-voice.ts)", () => {
  it("covers every named host, UI language, and line kind with 3 right/wrong variants", () => {
    expect(HOSTS).toEqual([
      "conductor-seyi",
      "mama-ngozi",
      "coach-musa",
      "mr-bello",
      "engr-ada",
      "tech-amina",
      "aunty-shade",
      "nurse-funke",
    ]);

    for (const host of HOSTS) {
      for (const lang of UI_LANGUAGES) {
        const bank = CAST_VOICE[host][lang];
        expect(bank.greeting.trim().length).toBeGreaterThan(0);
        expect(bank.streak.trim().length).toBeGreaterThan(0);
        expect(bank.sessionDone.trim().length).toBeGreaterThan(0);
        expect(bank.right).toHaveLength(3);
        expect(bank.wrong).toHaveLength(3);
        expect(new Set(bank.right).size).toBe(3);
        expect(new Set(bank.wrong).size).toBe(3);

        for (const kind of KINDS) {
          if (kind === "right" || kind === "wrong") {
            const seen = new Set<string>();
            for (let seed = 0; seed < 3; seed++) {
              const line = getCastLine(host, kind, lang, seed);
              expect(line).toBe(bank[kind][seed]);
              seen.add(line);
            }
            expect(seen.size).toBe(3);
          } else {
            expect(getCastLine(host, kind, lang)).toBe(bank[kind]);
          }
        }
      }
    }
  });

  it("caps every line at <= 12 words, bans template/emoji copy, and keeps diacritics", () => {
    for (const host of HOSTS) {
      for (const lang of UI_LANGUAGES) {
        const bank = CAST_VOICE[host][lang];
        const allLines = [
          bank.greeting,
          ...bank.right,
          ...bank.wrong,
          bank.streak,
          bank.sessionDone,
        ];

        for (const line of allLines) {
          const words = countWords(line);
          expect(words, `Empty line for ${host}/${lang}`).toBeGreaterThan(0);
          expect(words, `Line too long (${words}w): "${line}"`).toBeLessThanOrEqual(12);
          expect(EMOJI_REGEX.test(line), `Emoji found in "${line}"`).toBe(false);
          for (const banned of BANNED_LINE_PATTERNS) {
            expect(line, `Banned pattern ${banned} in "${line}"`).not.toMatch(banned);
          }
        }
      }
    }

    // Sanity check diacritics on Yorùbá and Igbo banks.
    const yoCombined = Object.values(CAST_VOICE)
      .map((h) => h.yo.greeting + " " + h.yo.streak)
      .join(" ");
    expect(yoCombined).toMatch(/[ẹọṣàáèéìíòóùú]/i);

    const igCombined = Object.values(CAST_VOICE)
      .map((h) => h.ig.greeting + " " + h.ig.right.join(" "))
      .join(" ");
    expect(igCombined).toMatch(/[ịọụ]/i);
  });

  it("handles negative seeds and fallback host/language gracefully", () => {
    expect(getCastLine("conductor-seyi", "right", "en", -1)).toBe(
      CAST_VOICE["conductor-seyi"].en.right[1],
    );
    expect(getCastLine("conductor-seyi", "wrong", "en", Number.NaN)).toBe(
      CAST_VOICE["conductor-seyi"].en.wrong[0],
    );
    expect(getCastLine("unknown-host", "greeting", "en")).toBe(
      CAST_VOICE["conductor-seyi"].en.greeting,
    );
    expect(getCastLine("mr-bello", "greeting", "unknown" as UiLanguage)).toBe(
      CAST_VOICE["mr-bello"].en.greeting,
    );
  });
});
