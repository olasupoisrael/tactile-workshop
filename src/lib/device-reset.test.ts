import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  joinNames,
  learnerKeysToClear,
  shouldShowSignInGate,
  summariseLocalProgress,
} from "./device-reset";
import { DEFAULT_PROFILES_STORE, type ProfilesStore } from "./profiles-storage";
import { DEFAULT_PROGRESS_STATE } from "./progress-storage";
import { DEFAULT_PUPIL_DRAFT } from "./pupil-storage";

const base = {
  authAvailable: true,
  signedIn: false,
  guest: false,
  pathname: "/",
  hash: "",
};

describe("sign-in front door", () => {
  it("shows sign-in to anyone not signed in", () => {
    expect(shouldShowSignInGate(base)).toBe(true);
    expect(shouldShowSignInGate({ ...base, pathname: "/motor-park" })).toBe(true);
  });

  it("stays out of the way once signed in, in guest mode, or with no account server", () => {
    expect(shouldShowSignInGate({ ...base, signedIn: true })).toBe(false);
    expect(shouldShowSignInGate({ ...base, guest: true })).toBe(false);
    expect(shouldShowSignInGate({ ...base, authAvailable: false })).toBe(false);
  });

  it("keeps the privacy page open and waits while Google hands back the session", () => {
    expect(shouldShowSignInGate({ ...base, pathname: "/privacy" })).toBe(false);
    expect(shouldShowSignInGate({ ...base, pathname: "/offline" })).toBe(false);
    expect(shouldShowSignInGate({ ...base, pathname: "/privacyx" })).toBe(true);
    expect(shouldShowSignInGate({ ...base, hash: "#access_token=abc&refresh_token=x" })).toBe(false);
  });
});

describe("sign out / reset this phone", () => {
  it("clears learner data and the session but keeps phone settings", () => {
    const keys = [
      "cast.progress.v1",
      "cast.pupil.v0",
      "cast.profiles.v1",
      "cast.role.v1",
      "cast.onboarded.v1",
      "cast.auth.session.v1",
      "cast.guest.v1",
      "cast.study-pods.v1",
      "cast.pod-attempt.v1.abc",
      "cast.daily.v1",
      "cast.classroom.pupil.v1",
      "cast.pinreset.v1",
      "cast.language.v0",
      "cast.ui-lang.v0",
      "cast.audio.v0",
      "cast.autoread.v0",
      "cast.voice-accent.v1",
      "cast.motion.v0",
      "cast.datasaver.v1",
      "cast.datasaver.v1.pack",
      "cast.region.v0",
      "cast.feedback.queue.v1",
      "sabimaths:hw-submissions:v1",
    ];
    const cleared = learnerKeysToClear(keys);
    expect(cleared).toEqual([
      "cast.progress.v1",
      "cast.pupil.v0",
      "cast.profiles.v1",
      "cast.role.v1",
      "cast.onboarded.v1",
      "cast.auth.session.v1",
      "cast.guest.v1",
      "cast.study-pods.v1",
      "cast.pod-attempt.v1.abc",
      "cast.daily.v1",
      "cast.classroom.pupil.v1",
      "cast.pinreset.v1",
    ]);
  });

  it("every storage key the app writes is either cleared or deliberately kept", () => {
    // Guards against a new learner key being left behind after sign-out by mistake.
    const keyFiles = [
      "data-saver.ts",
      "language-prefs.ts",
      "speech-prefs.ts",
      "motion-prefs.ts",
      "region-packs.ts",
      "feedback.ts",
    ];
    for (const f of keyFiles) {
      const src = readFileSync(path.join(__dirname, f), "utf8");
      const found = src.match(/"cast\.[a-z0-9.-]+"/gi) ?? [];
      for (const raw of found) {
        const key = raw.slice(1, -1);
        expect(learnerKeysToClear([key]), `${key} in ${f} should be kept`).toEqual([]);
      }
    }
  });
});

describe("returning learner summary", () => {
  it("counts progress saved only on this phone", () => {
    const store: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [
        {
          id: "learner-1",
          createdAt: "",
          pupil: { ...DEFAULT_PUPIL_DRAFT, nickname: "Tobi" },
          progress: { ...DEFAULT_PROGRESS_STATE, totalSolved: 120, streakDays: 5 },
        },
        {
          id: "learner-2",
          createdAt: "",
          pupil: { ...DEFAULT_PUPIL_DRAFT, nickname: "Ada" },
          progress: { ...DEFAULT_PROGRESS_STATE, totalSolved: 30, streakDays: 2 },
        },
      ],
    };
    expect(summariseLocalProgress(store)).toEqual({
      names: ["Tobi", "Ada"],
      totalSolved: 150,
      bestStreak: 5,
      hasProgress: true,
    });
    expect(summariseLocalProgress(DEFAULT_PROFILES_STORE).hasProgress).toBe(false);
  });

  it("joins names the way people say them", () => {
    expect(joinNames([])).toBe("");
    expect(joinNames(["Tobi"])).toBe("Tobi");
    expect(joinNames(["Tobi", "Ada"])).toBe("Tobi and Ada");
    expect(joinNames(["Tobi", "Ada", "Kemi"])).toBe("Tobi, Ada and Kemi");
  });
});
