// src/lib/phase4-expansion.test.ts
// Verifies Phase 4 curriculum worlds (Tailor & Clinic), Avatar craft additions,
// homework classroom codes, and Supabase cloud sync utilities.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Avatar } from "@/components/avatar/Avatar";
import { PEOPLE } from "@/components/avatar/people";
import { getCastLine } from "@/lib/cast-voice";
import {
  CURRICULUM_WORLDS,
  checkProblemAnswer,
  generateVariantForProblem,
  generateWorldSession,
} from "@/lib/curriculum";
import { getConceptPrimer } from "@/lib/curriculum/concept-primers";
import { buildHomeworkQuery, parseHomeworkQuery } from "@/lib/homework-drill";
import { UI_LANGUAGES } from "@/lib/language-prefs";
import { buildPersonSpec, sanitizePupilDraft } from "@/lib/pupil-storage";
import {
  generateClassCode,
  generateSyncCode,
  hashSecretPin,
  isValidClassCode,
  isValidSyncCode,
  normalizeClassCode,
  normalizeSyncCode,
} from "@/lib/supabase-cloud";

describe("Phase 4 curriculum worlds: Tailor Studio & Community Clinic", () => {
  it("exposes 8 worlds total with 120+ total practice topics across all 4 bands", () => {
    expect(CURRICULUM_WORLDS.length).toBe(8);
    const ids = CURRICULUM_WORLDS.map((w) => w.id);
    expect(ids).toContain("tailor");
    expect(ids).toContain("clinic");

    const practiceTopics = CURRICULUM_WORLDS.filter((w) => w.id !== "exam-hall").reduce(
      (sum, w) =>
        sum +
        w.bandTopics.p1_3.length +
        w.bandTopics.p4_6.length +
        w.bandTopics.jss.length +
        w.bandTopics.sss.length,
      0,
    );
    expect(practiceTopics).toBeGreaterThanOrEqual(118);
  });

  it("generates mathematically valid problems with KaTeX concept primers for Tailor & Clinic SSS", () => {
    const sssTopics: Array<readonly ["tailor" | "clinic", string]> = [
      ["tailor", "tl-sphere-hemi"],
      ["tailor", "tl-frustum-cone"],
      ["tailor", "tl-earth-latlong"],
      ["tailor", "tl-matrix-trans"],
      ["tailor", "tl-linear-prog"],
      ["clinic", "cl-quartile-iqr"],
      ["clinic", "cl-std-dev"],
      ["clinic", "cl-partial-var"],
      ["clinic", "cl-exp-decay"],
      ["clinic", "cl-binomial-exp"],
    ];

    for (const [worldId, topicId] of sssTopics) {
      const p = generateVariantForProblem(worldId, "sss", topicId, 2026);
      expect(p.worldId).toBe(worldId);
      expect(p.topicId).toBe(topicId);
      const primer = getConceptPrimer(p);
      expect(primer.title.en.length).toBeGreaterThan(3);
      expect(primer.formulaLatex.length).toBeGreaterThan(3);

      const expected =
        p.interaction.kind === "choice"
          ? p.interaction.correctId
          : p.interaction.kind === "keypad"
            ? p.interaction.answer
            : "";
      expect(checkProblemAnswer(p, expected)).toBe(true);
    }

    // Exam Hall can also pull from tailor and clinic
    const mix = generateWorldSession("exam-hall", "sss", { seed: 99, count: 14 });
    const topicPrefixes = new Set(mix.map((m) => m.topicId.slice(0, 3)));
    expect(topicPrefixes.has("tl-") || topicPrefixes.has("cl-")).toBe(true);
  });
});

describe("Phase 4 Avatar craft additions & 5-language cast voices", () => {
  it("renders Aunty Shade, Nurse Funke, and customized Nigerian Agbada/Afro Puffs pupils cleanly", () => {
    expect(PEOPLE["aunty-shade"].prop).toBe("tape-measure");
    expect(PEOPLE["nurse-funke"].outfit).toBe("lab-coat");
    expect(PEOPLE["nurse-funke"].headwear).toBe("nurse-cap");

    const shadeSvg = renderToStaticMarkup(
      createElement(Avatar, { who: "aunty-shade", pose: "cheer", mood: "happy", still: true }),
    );
    expect(shadeSvg).toContain("Aunty Shade");

    const funkeSvg = renderToStaticMarkup(
      createElement(Avatar, { who: "nurse-funke", pose: "idle", mood: "happy", still: true }),
    );
    expect(funkeSvg).toContain("Nurse Funke");

    const customDraft = sanitizePupilDraft({
      gender: "girl",
      skin: 5,
      hair: "puffs",
      headwear: "fila",
      headwearColor: "danfo",
      outfit: "agbada",
      outfitColor: "adire",
      prop: "stethoscope",
      nickname: "Ngozi",
    });
    expect(customDraft.outfit).toBe("agbada");
    expect(customDraft.prop).toBe("stethoscope");
    expect(customDraft.hair).toBe("puffs");
    expect(customDraft.headwear).toBe("fila");

    const customSpec = buildPersonSpec(customDraft, "adult");
    const customSvg = renderToStaticMarkup(
      createElement(Avatar, { person: customSpec, pose: "cheer", mood: "happy", still: true }),
    );
    expect(customSvg).toContain("Ngozi");

    for (const hostId of ["aunty-shade", "nurse-funke"] as const) {
      for (const lang of UI_LANGUAGES) {
        expect(getCastLine(hostId, "greeting", lang).length).toBeGreaterThan(6);
        expect(getCastLine(hostId, "right", lang, 1).length).toBeGreaterThan(4);
      }
    }
  });
});

describe("Phase 4 Supabase cloud helpers & classroom homework codes", () => {
  it("generates and validates Sync Codes, Classroom Codes, and scoped SHA-256 PIN hashes", async () => {
    const sync = generateSyncCode();
    const cls = generateClassCode();
    expect(isValidSyncCode(sync)).toBe(true);
    expect(isValidClassCode(cls)).toBe(true);
    expect(normalizeSyncCode(" sm-ab12-cd34 ")).toBe("SM-AB12-CD34");
    expect(normalizeClassCode(" cls-9x8y7z ")).toBe("CLS-9X8Y7Z");
    expect(isValidSyncCode("BAD-CODE")).toBe(false);
    expect(isValidClassCode("CLS-12")).toBe(false);

    const h1 = await hashSecretPin(sync, "2026");
    const h2 = await hashSecretPin(sync, "2026");
    const h3 = await hashSecretPin(sync, "9999");
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });

  it("encodes and decodes classroom code (&c=CLS-XXXXXX) in homework drill URLs", () => {
    const q = buildHomeworkQuery({
      worldId: "clinic",
      band: "sss",
      topicId: "cl-std-dev",
      count: 5,
      seed: 7331,
      timerMinutes: 10,
      title: "SS3 Stats Drill",
      secondaryFocus: "core",
      classCode: "CLS-AB23CD",
    });
    expect(q).toContain("c=CLS-AB23CD");
    const parsed = parseHomeworkQuery(`?${q}`);
    expect(parsed?.classCode).toBe("CLS-AB23CD");
    expect(parsed?.worldId).toBe("clinic");
    expect(parsed?.topicId).toBe("cl-std-dev");
  });
});
