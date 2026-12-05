import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildDueReviewLinks } from "@/components/home/HomeTodayStrip";
import { formatDailyDate } from "./daily-challenge";
import {
  VOICE_PACK_BYTES,
  getOfflinePackUrls,
  isDataSaverActive,
  parseDataSaverPreference,
} from "./data-saver";
import { getManualInstallHint } from "./install-prompt";
import { isBetaUiLanguage, uiLanguageOptionLabel } from "./language-prefs";
import { DEFAULT_PROGRESS_STATE, type ProgressState } from "./progress-storage";
import { ALL_VOICE_CLIP_FILENAMES } from "./voice-clips";

describe("data saver", () => {
  it("resolves auto against the browser Save-Data hint", () => {
    expect(parseDataSaverPreference(null)).toBe("auto");
    expect(isDataSaverActive("auto", true)).toBe(true);
    expect(isDataSaverActive("auto", false)).toBe(false);
    expect(isDataSaverActive("off", true)).toBe(false);
    expect(isDataSaverActive("on", false)).toBe(true);
  });

  it("states the voice pack size within 10% of the real files", () => {
    const dir = join(process.cwd(), "public/audio/voices");
    const total = readdirSync(dir)
      .filter((f) => f.endsWith(".mp3"))
      .reduce((sum, f) => sum + statSync(join(dir, f)).size, 0);
    expect(Math.abs(total - VOICE_PACK_BYTES) / total).toBeLessThan(0.1);
  });

  it("offline pack includes every voice clip only when asked", () => {
    expect(getOfflinePackUrls(true).length).toBe(getOfflinePackUrls(false).length + ALL_VOICE_CLIP_FILENAMES.length);
  });
});

describe("home review strip", () => {
  it("links due topics to a focused drill in their world", () => {
    const progress: ProgressState = {
      ...DEFAULT_PROGRESS_STATE,
      classBand: "p4_6",
      topicMastery: {
        "p4_6:fb-mean-goals": {
          topicId: "fb-mean-goals",
          worldId: "football",
          band: "p4_6",
          attempts: 3,
          firstTryWins: 1,
          mastered: false,
          masteryPct: 40,
          lastPracticedDate: "2026-12-01",
          box: 1,
          nextReviewDate: "2026-12-02",
        },
      },
    };
    const { total, links } = buildDueReviewLinks(progress, "en", "2026-12-05");
    expect(total).toBe(1);
    expect(links[0]).toEqual({ topicId: "fb-mean-goals", label: "Mean goals", href: "/football?topic=fb-mean-goals" });
    expect(buildDueReviewLinks(progress, "en", "2026-12-01").total).toBe(0);
  });
});

describe("copy fixes", () => {
  it("formats the daily date for people, not as an edition number", () => {
    expect(formatDailyDate("2026-12-05")).toBe("Saturday 5 December");
  });

  it("labels partially translated languages as Beta", () => {
    expect(isBetaUiLanguage("ha")).toBe(true);
    expect(uiLanguageOptionLabel("yo")).toBe("Yorùbá (Beta)");
    expect(uiLanguageOptionLabel("pcm")).toBe("Pidgin");
  });

  it("provides browser-appropriate manual PWA install guidance", () => {
    expect(
      getManualInstallHint("Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 [FBAN/Messenger]"),
    ).toContain("Open in Chrome");
    expect(
      getManualInstallHint("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"),
    ).toContain("Share");
    expect(
      getManualInstallHint("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36"),
    ).toContain("Add to Home screen");
  });
});
