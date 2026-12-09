// src/lib/learner-rename.test.ts
// Renaming a learner after the profile exists, and keeping the rename when
// the account syncs with another phone that still has the old name.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PROFILES_STORAGE_KEY,
  createLearnerProfile,
  loadProfilesStore,
  renameLearnerProfile,
  sanitizeProfilesStore,
  type LearnerProfile,
  type ProfilesStore,
} from "./profiles-storage";
import { DEFAULT_PROGRESS_STATE } from "./progress-storage";
import { DEFAULT_PUPIL_DRAFT, loadPupilDraft } from "./pupil-storage";
import { mergeProfilesStores } from "./supabase-auth";

function learner(id: string, nickname: string, totalSolved = 0, formerNames?: string[]): LearnerProfile {
  return {
    id,
    createdAt: "2026-12-01",
    pupil: { ...DEFAULT_PUPIL_DRAFT, nickname },
    progress: { ...DEFAULT_PROGRESS_STATE, classBand: "jss", schoolPicked: true, totalSolved },
    ...(formerNames ? { formerNames } : {}),
  };
}

function memoryWindow() {
  const data = new Map<string, string>();
  const localStorage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
  };
  return {
    localStorage,
    dispatchEvent: () => true,
    addEventListener: () => {},
    removeEventListener: () => {},
  };
}

describe("renaming a learner on this phone", () => {
  beforeEach(() => {
    vi.stubGlobal("window", memoryWindow());
    createLearnerProfile({ nickname: "Tobi", classBand: "jss" });
    createLearnerProfile({ nickname: "Ada", classBand: "p4_6" });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("lets a parent rename a child who is not using the phone", () => {
    const store = loadProfilesStore();
    const tobi = store.profiles.find((p) => p.pupil.nickname === "Tobi")!;
    renameLearnerProfile(tobi.id, "  Tobiloba ");
    const after = loadProfilesStore();
    const renamed = after.profiles.find((p) => p.id === tobi.id)!;
    expect(renamed.pupil.nickname).toBe("Tobiloba");
    expect(renamed.formerNames).toEqual(["tobi"]);
    // Ada is still the one using the phone, and keeps her name.
    expect(loadPupilDraft().nickname).toBe("Ada");
    expect(JSON.parse(window.localStorage.getItem(PROFILES_STORAGE_KEY)!).profiles).toHaveLength(after.profiles.length);
  });

  it("lets the learner using the phone rename themselves", () => {
    const store = loadProfilesStore();
    renameLearnerProfile(store.activeProfileId, "Adaeze");
    expect(loadPupilDraft().nickname).toBe("Adaeze");
    const me = loadProfilesStore().profiles.find((p) => p.id === store.activeProfileId)!;
    expect(me.pupil.nickname).toBe("Adaeze");
    expect(me.formerNames).toEqual(["ada"]);
  });

  it("ignores empty names and keeps progress", () => {
    const store = loadProfilesStore();
    const before = store.profiles.find((p) => p.id === store.activeProfileId)!;
    renameLearnerProfile(store.activeProfileId, "   ");
    const after = loadProfilesStore().profiles.find((p) => p.id === store.activeProfileId)!;
    expect(after.pupil.nickname).toBe(before.pupil.nickname);
    expect(after.progress).toEqual(before.progress);
  });

  it("frees an old name when a new child takes it", () => {
    const tobi = loadProfilesStore().profiles.find((p) => p.pupil.nickname === "Tobi")!;
    renameLearnerProfile(tobi.id, "Tobiloba");
    createLearnerProfile({ nickname: "Tobi", classBand: "p1_3" });
    const renamed = loadProfilesStore().profiles.find((p) => p.id === tobi.id)!;
    expect(renamed.formerNames ?? []).not.toContain("tobi");
  });
});

describe("syncing a renamed learner with another phone", () => {
  it("keeps the new name and does not add a copy of the child", () => {
    const thisPhone: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [learner("learner-1", "Tobi", 50)],
    };
    const cloud: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [learner("learner-1", "Tobiloba", 20, ["tobi"])],
    };
    const merged = mergeProfilesStores(thisPhone, cloud);
    expect(merged.profiles).toHaveLength(1);
    expect(merged.profiles[0]!.pupil.nickname).toBe("Tobiloba");
    expect(merged.profiles[0]!.progress.totalSolved).toBe(50);
    expect(merged.profiles[0]!.formerNames).toEqual(["tobi"]);
  });

  it("pushes a rename made on this phone over the old cloud name", () => {
    const thisPhone: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [learner("learner-1", "Adaeze", 3, ["ada"])],
    };
    const cloud: ProfilesStore = {
      activeProfileId: "learner-1",
      profiles: [learner("learner-1", "Ada", 40), learner("learner-2", "Kemi", 5)],
    };
    const merged = mergeProfilesStores(thisPhone, cloud);
    expect(merged.profiles.map((p) => p.pupil.nickname)).toEqual(["Adaeze", "Kemi"]);
  });

  it("keeps formerNames through sanitising and drops the current name from it", () => {
    const clean = sanitizeProfilesStore({
      activeProfileId: "learner-1",
      profiles: [learner("learner-1", "Tobi", 0, ["TOBI", "tunde", "tunde", 7 as unknown as string])],
    });
    expect(clean.profiles[0]!.formerNames).toEqual(["tunde"]);
  });
});
