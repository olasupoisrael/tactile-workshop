// src/lib/supabase-auth.test.ts
import { describe, expect, it } from "vitest";
import { DEFAULT_PROFILES_STORE, type ProfilesStore } from "@/lib/profiles-storage";
import { DEFAULT_PROGRESS_STATE } from "@/lib/progress-storage";
import { DEFAULT_PUPIL_DRAFT, withChosenGender } from "@/lib/pupil-storage";
import { DEFAULT_ROLE_PREFS } from "@/lib/role-prefs";
import { accountAlreadySetUp, isUntouchedGuestStore, mergeProfilesStores } from "@/lib/supabase-auth";

describe("supabase-auth conflict-free profile & progress merging", () => {
  it("adopts cloud profiles cleanly when signing in on a fresh untouched device", () => {
    expect(isUntouchedGuestStore(DEFAULT_PROFILES_STORE)).toBe(true);

    const cloudStore: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [
        {
          id: "learner-1",
          createdAt: "2026-11-26",
          pupil: { ...DEFAULT_PUPIL_DRAFT, nickname: "Kemi" },
          progress: {
            ...DEFAULT_PROGRESS_STATE,
            classBand: "sss",
            schoolPicked: true,
            totalSolved: 32,
            streakDays: 5,
            unlockedStamps: ["stamp:market:sss"],
          },
        },
      ],
    };

    const merged = mergeProfilesStores(DEFAULT_PROFILES_STORE, cloudStore);
    expect(merged.profiles).toHaveLength(1);
    expect(merged.profiles[0]!.pupil.nickname).toBe("Kemi");
    expect(merged.profiles[0]!.progress.totalSolved).toBe(32);
    expect(merged.profiles[0]!.progress.classBand).toBe("sss");
  });

  it("merges guest progress and sibling profiles into an existing cloud account without losing XP or stamps", () => {
    const localGuest: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [
        {
          id: "learner-1",
          createdAt: "2026-11-27",
          pupil: { ...DEFAULT_PUPIL_DRAFT, nickname: "Kemi" },
          progress: {
            ...DEFAULT_PROGRESS_STATE,
            classBand: "sss",
            schoolPicked: true,
            totalSolved: 40,
            streakDays: 2,
            unlockedStamps: ["stamp:football:sss"],
            topicMastery: {
              "sss:fb-quad-root": {
                topicId: "fb-quad-root",
                worldId: "football",
                band: "sss",
                attempts: 4,
                firstTryWins: 4,
                mastered: true,
                masteryPct: 90,
                lastPracticedDate: "2026-11-27",
                box: 3,
                nextReviewDate: "2026-11-30",
              },
            },
          },
        },
        {
          id: "learner-2",
          createdAt: "2026-11-27",
          pupil: { ...DEFAULT_PUPIL_DRAFT, nickname: "Yusuf" },
          progress: {
            ...DEFAULT_PROGRESS_STATE,
            classBand: "p4_6",
            schoolPicked: true,
            totalSolved: 8,
          },
        },
      ],
    };

    const cloudStore: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [
        {
          id: "learner-1",
          createdAt: "2026-11-20",
          pupil: { ...DEFAULT_PUPIL_DRAFT, nickname: "Kemi" },
          progress: {
            ...DEFAULT_PROGRESS_STATE,
            classBand: "sss",
            schoolPicked: true,
            totalSolved: 25,
            streakDays: 6,
            unlockedStamps: ["stamp:market:sss"],
            topicMastery: {
              "sss:fb-quad-root": {
                topicId: "fb-quad-root",
                worldId: "football",
                band: "sss",
                attempts: 2,
                firstTryWins: 1,
                mastered: false,
                masteryPct: 45,
                lastPracticedDate: "2026-11-25",
                box: 1,
                nextReviewDate: "2026-11-26",
              },
            },
          },
        },
      ],
    };

    const merged = mergeProfilesStores(localGuest, cloudStore);
    expect(merged.profiles).toHaveLength(2);
    const kemi = merged.profiles.find((p) => p.pupil.nickname === "Kemi")!;
    expect(kemi.progress.totalSolved).toBe(40);
    expect(kemi.progress.streakDays).toBe(6);
    expect(kemi.progress.unlockedStamps).toEqual(
      expect.arrayContaining(["stamp:market:sss", "stamp:football:sss"]),
    );
    expect(kemi.progress.topicMastery["sss:fb-quad-root"]?.masteryPct).toBe(90);
    expect(merged.profiles.some((p) => p.pupil.nickname === "Yusuf")).toBe(true);
  });
});

describe("returning accounts skip the Who are you? welcome", () => {
  const blank = DEFAULT_PROFILES_STORE;
  const withProgress = (patch: Partial<typeof DEFAULT_PROGRESS_STATE>): ProfilesStore => ({
    ...blank,
    profiles: [{ ...blank.profiles[0]!, progress: { ...DEFAULT_PROGRESS_STATE, ...patch } }],
  });

  it("asks a brand-new account", () => {
    expect(accountAlreadySetUp(blank, null, null)).toBe(false);
    expect(accountAlreadySetUp(blank, DEFAULT_ROLE_PREFS, {})).toBe(false);
  });

  it("skips when the cloud says the welcome was finished", () => {
    expect(accountAlreadySetUp(blank, null, { onboarded: true })).toBe(true);
  });

  it("skips a learner who only picked a class", () => {
    expect(accountAlreadySetUp(withProgress({ schoolPicked: true }), null, null)).toBe(true);
  });

  it("skips a parent or teacher whose children have no progress yet", () => {
    expect(accountAlreadySetUp(blank, { ...DEFAULT_ROLE_PREFS, role: "parent" }, null)).toBe(true);
    expect(
      accountAlreadySetUp(blank, { ...DEFAULT_ROLE_PREFS, adultName: "Mr Israel", adultRoles: ["teacher"] }, null),
    ).toBe(true);
  });

  it("keeps a girl a girl when the phone with more progress still has the old boy default", () => {
    const profile = (pupil: typeof DEFAULT_PUPIL_DRAFT, totalSolved: number) => ({
      id: "learner-1",
      createdAt: "2026-12-01",
      pupil,
      progress: { ...DEFAULT_PROGRESS_STATE, classBand: "jss" as const, schoolPicked: true, totalSolved },
    });
    const local: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [profile({ ...DEFAULT_PUPIL_DRAFT, nickname: "Zainab" }, 50)],
    };
    const cloud: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [profile(withChosenGender({ ...DEFAULT_PUPIL_DRAFT, nickname: "Zainab" }, "girl"), 10)],
    };
    const merged = mergeProfilesStores(local, cloud);
    expect(merged.profiles[0]!.pupil).toMatchObject({ gender: "girl", genderSet: true });
  });
});
