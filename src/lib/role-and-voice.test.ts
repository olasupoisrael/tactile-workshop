// src/lib/role-and-voice.test.ts
import { describe, expect, it } from "vitest";
import { sanitizeRolePrefs } from "@/lib/role-prefs";
import { parseVoiceAccent, pickBestSpeechVoice } from "@/lib/speech-prefs";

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
  it("sanitizes role preferences and enforces 4-digit Parent PIN format", () => {
    expect(
      sanitizeRolePrefs({
        role: "parent",
        teacherName: "Mrs. Okafor\n",
        schoolName: "Unity High",
        parentPin: "2580",
      }),
    ).toEqual({
      role: "parent",
      teacherName: "Mrs. Okafor",
      schoolName: "Unity High",
      parentPin: "2580",
    });

    expect(sanitizeRolePrefs({ role: "invalid", parentPin: "12a4" })).toEqual({
      role: "learner",
      teacherName: "",
      schoolName: "",
      parentPin: "",
    });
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
});
