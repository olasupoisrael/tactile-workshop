// src/lib/voice-clips.test.ts
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PEOPLE, type NamedPersonId } from "@/components/avatar/people";
import {
  ALL_VOICE_CLIP_FILENAMES,
  HOST_VOICE_PROFILES,
  getVoiceClipKey,
  getVoiceClipUrl,
} from "./voice-clips";

const VOICES_DIR = path.resolve(process.cwd(), "public", "audio", "voices");

describe("native Nigerian voice clips manifest & files", () => {
  it("defines a Nigerian neural voice profile for every named cast host", () => {
    const hosts = Object.keys(PEOPLE) as NamedPersonId[];
    expect(hosts.length).toBe(8);
    for (const host of hosts) {
      const profile = HOST_VOICE_PROFILES[host];
      expect(profile).toBeDefined();
      expect(profile.voice).toMatch(/^en-NG-(Abeo|Ezinne)Neural$/);
    }
  });

  it("maps cast lines deterministically to /audio/voices/*.mp3 for en & pcm and null for ha/yo/ig", () => {
    expect(getVoiceClipUrl("mama-ngozi", "greeting", "en")).toBe(
      "/audio/voices/mama-ngozi-en-greeting.mp3",
    );
    expect(getVoiceClipUrl("mama-ngozi", "greeting", "pcm")).toBe(
      "/audio/voices/mama-ngozi-pcm-greeting.mp3",
    );
    expect(getVoiceClipUrl("aunty-shade", "right", "pcm", 4)).toBe(
      "/audio/voices/aunty-shade-pcm-right-1.mp3",
    );
    expect(getVoiceClipUrl("nurse-funke", "wrong", "en", -5)).toBe(
      "/audio/voices/nurse-funke-en-wrong-2.mp3",
    );
    expect(getVoiceClipUrl("conductor-seyi", "sessionDone", "pcm")).toBe(
      "/audio/voices/conductor-seyi-pcm-sessionDone.mp3",
    );
    expect(getVoiceClipUrl("unknown-host", "streak", "en")).toBe(
      "/audio/voices/conductor-seyi-en-streak.mp3",
    );
    expect(getVoiceClipUrl("mama-ngozi", "greeting", "ha")).toBeNull();
    expect(getVoiceClipUrl("mama-ngozi", "greeting", "yo")).toBeNull();
    expect(getVoiceClipUrl("mama-ngozi", "greeting", "ig")).toBeNull();
    expect(getVoiceClipKey("right", Number.NaN)).toBe("right-0");
  });

  it("has every one of the 144 generated Nigerian MP3 clips present and non-empty on disk", () => {
    expect(ALL_VOICE_CLIP_FILENAMES.length).toBe(144);
    for (const file of ALL_VOICE_CLIP_FILENAMES) {
      const fullPath = path.join(VOICES_DIR, file);
      expect(fs.existsSync(fullPath), `Missing voice clip: ${file}`).toBe(true);
      const stat = fs.statSync(fullPath);
      expect(stat.size, `Voice clip too small: ${file}`).toBeGreaterThan(1024);
    }
  });
});
