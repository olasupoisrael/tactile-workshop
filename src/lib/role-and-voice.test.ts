// src/lib/role-and-voice.test.ts
import { describe, expect, it } from "vitest";
import { generateMarketProblems } from "@/lib/curriculum/market.gen";
import { createRng } from "@/lib/curriculum/types";
import {
  adultDisplayName,
  adultHomeRole,
  adultRoleHref,
  adultRolesLabel,
  hasAdultProfile,
  hashParentPin,
  hasParentPin,
  needsPinToEnterAdult,
  sanitizeRolePrefs,
  verifyParentPin,
} from "@/lib/role-prefs";
import {
  buildProblemSpeechScript,
  formatSpeechText,
  parseVoiceAccent,
  pickBestSpeechVoice,
} from "@/lib/speech-prefs";

function fakeVoice(name: string, lang: string): SpeechSynthesisVoice {
  return {
    name,
    lang,
    default: false,
    localService: true,
    voiceURI: name,
  };
}

describe("Role workspace preferences & neural multi-accent voice ranking", () => {
  it("sanitizes role preferences, hashes 4-digit Parent PINs, and upgrades legacy plaintext PINs", () => {
    const expectedHash = hashParentPin("2580");
    expect(expectedHash).toMatch(/^[0-9a-f]{64}$/);
    expect(verifyParentPin("2580", expectedHash)).toBe(true);
    expect(verifyParentPin("9999", expectedHash)).toBe(false);

    const upgraded = sanitizeRolePrefs({
      role: "parent",
      teacherName: "Mrs. Okafor\n",
      schoolName: "Unity High",
      parentPin: "2580",
    });
    expect(upgraded).toEqual({
      role: "parent",
      teacherName: "Mrs. Okafor",
      schoolName: "Unity High",
      parentPinHash: expectedHash,
      adultName: "",
      adultRoles: ["parent"],
      adultAvatar: "mr-bello",
    });
    expect(hasParentPin(upgraded)).toBe(true);

    expect(sanitizeRolePrefs({ role: "invalid", parentPin: "12a4" })).toEqual({
      role: "learner",
      teacherName: "",
      schoolName: "",
      parentPinHash: "",
      adultName: "",
      adultRoles: [],
      adultAvatar: "mr-bello",
    });
  });

  it("keeps learners out of parent and teacher areas once a PIN exists", () => {
    const pinHash = hashParentPin("2580");
    const familyPhone = sanitizeRolePrefs({
      role: "learner",
      parentPinHash: pinHash,
      adultName: "Mr Israel",
      adultRoles: ["parent", "teacher", "admin"],
    });
    expect(familyPhone.adultRoles).toEqual(["parent", "teacher"]);
    expect(hasAdultProfile(familyPhone)).toBe(true);
    expect(adultRolesLabel(familyPhone)).toBe("Parent · Teacher");
    expect(adultDisplayName(familyPhone)).toBe("Mr Israel");
    expect(needsPinToEnterAdult(familyPhone)).toBe(true);

    // Moving between parent and teacher, or down to learner, never asks for the PIN.
    expect(needsPinToEnterAdult({ ...familyPhone, role: "teacher" })).toBe(false);

    // A learner's own phone has no adult profile at all.
    const ownPhone = sanitizeRolePrefs({ role: "learner" });
    expect(hasAdultProfile(ownPhone)).toBe(false);
    expect(needsPinToEnterAdult(ownPhone)).toBe(false);

    // Older teacher devices become a teacher profile, landing on the classroom.
    const oldTeacher = sanitizeRolePrefs({ role: "teacher", teacherName: "Mrs. Okafor" });
    expect(oldTeacher.adultRoles).toEqual(["teacher"]);
    expect(adultDisplayName(oldTeacher)).toBe("Mrs. Okafor");
    expect(adultRoleHref(adultHomeRole(oldTeacher))).toBe("/classroom");
  });

  it("ranks neural British, American, and Nigerian OS voices ahead of legacy robotic desktop voices", () => {
    expect(parseVoiceAccent("gb")).toBe("gb");
    expect(parseVoiceAccent("us")).toBe("us");
    expect(parseVoiceAccent("other")).toBe("ng");

    const voices = [
      fakeVoice("Microsoft David Desktop - English (United States)", "en-US"),
      fakeVoice("Microsoft Aria Online (Natural) - English (United States)", "en-US"),
      fakeVoice("Microsoft Sonia Online (Natural) - English (United Kingdom)", "en-GB"),
      fakeVoice("Microsoft Abeo Online (Natural) - English (Nigeria)", "en-NG"),
    ];

    expect(pickBestSpeechVoice(voices, "en", "ng").voice?.name).toContain("Abeo");
    expect(pickBestSpeechVoice(voices, "en", "gb").voice?.name).toContain("Sonia");
    expect(pickBestSpeechVoice(voices, "en", "us").voice?.name).toContain("Aria");
  });

  it("reads full simple-interest and unit prompts naturally without topic-badge prefixes or '5 ess'", () => {
    expect(
      formatSpeechText("Mama saves #4,000 at 4% simple interest per year for 2 years. Find interest."),
    ).toBe("Mama saves 4000 Naira at 4 percent simple interest per year for 2 years. Find interest.");

    expect(formatSpeechText("What is its velocity at 5 s?")).toBe(
      "What is its velocity at 5 seconds?",
    );
    expect(formatSpeechText("Accelerates for 5s and 1 s over 12 m.")).toBe(
      "Accelerates for 5 seconds and 1 second over 12 metres.",
    );
    // Preserves standalone variables like "s" and clock times like "7:30", while expanding ratios "2:3"
    expect(formatSpeechText("Find the distance s covered from 7:30 in ratio 2:3.")).toBe(
      "Find the distance s covered from 7:30 in ratio 2 to 3.",
    );

    const rng = createRng(42);
    const [siProblem] = generateMarketProblems("jss", rng, "mk-simple-interest");
    const script = buildProblemSpeechScript(siProblem!, "en");
    expect(script.toLowerCase()).not.toContain("co-op");
    expect(script).toContain("Naira");
    expect(script).toContain("percent simple interest");
  });
});
