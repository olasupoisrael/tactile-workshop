// src/lib/profiles-storage.ts
// Multi-profile device store ("cast.profiles.v1") for shared family phones:
// supports up to 6 sibling learners on one device with independent avatars,
// class bands, streaks, and spaced-repetition mastery while staying 100% synced
// with cast.progress.v1 and cast.pupil.v0 for full backward compatibility.
"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_PROGRESS_STATE,
  loadProgress,
  sanitizeProgressState,
  saveProgress,
  type ClassBand,
  type ProgressState,
} from "@/lib/progress-storage";
import {
  DEFAULT_PUPIL_DRAFT,
  loadPupilDraft,
  sanitizeNickname,
  sanitizePupilDraft,
  savePupilDraft,
  type PupilDraft,
} from "@/lib/pupil-storage";

export const PROFILES_STORAGE_KEY = "cast.profiles.v1";
export const MAX_PROFILES = 6;

const PROFILES_CHANGE_EVENT = "cast:profiles-change";
const SAFE_PROFILE_ID_RE = /^[a-z0-9_-]{2,32}$/i;

export type LearnerProfile = {
  id: string;
  createdAt: string;
  pupil: PupilDraft;
  progress: ProgressState;
  /**
   * Names this learner was known by before a rename (lower-cased). Lets the
   * cloud merge, which matches learners by name, recognise "Tobi" on another
   * phone as the same child who is now "Tobi Ade" instead of adding a copy.
   */
  formerNames?: string[];
};

export const MAX_FORMER_NAMES = 8;

export function nameKey(name: string): string {
  return name.trim().toLowerCase();
}

/** Cleans a formerNames list: lower-cased, unique, without the current name. */
export function sanitizeFormerNames(raw: unknown, currentName = ""): string[] {
  if (!Array.isArray(raw)) return [];
  const current = nameKey(currentName);
  const out: string[] = [];
  for (const item of raw) {
    const key = nameKey(sanitizeNickname(item));
    if (!key || key === current || out.includes(key)) continue;
    out.push(key);
  }
  return out.slice(-MAX_FORMER_NAMES);
}

/**
 * A name now used by one learner must not stay listed as another learner's
 * former name, or sync could mix the two children up.
 */
function releaseName(profiles: LearnerProfile[], name: string, keepId: string): LearnerProfile[] {
  const key = nameKey(name);
  if (!key) return profiles;
  return profiles.map((p) => {
    if (p.id === keepId || !(p.formerNames ?? []).includes(key)) return p;
    const formerNames = p.formerNames!.filter((n) => n !== key);
    const next: LearnerProfile = { ...p, formerNames };
    if (formerNames.length === 0) delete next.formerNames;
    return next;
  });
}

/** Returns the profile with a new name, remembering the old one. */
function withNickname(profile: LearnerProfile, pupil: PupilDraft): LearnerProfile {
  const oldKey = nameKey(profile.pupil.nickname);
  const newKey = nameKey(pupil.nickname);
  const former = [...(profile.formerNames ?? [])];
  if (oldKey && oldKey !== newKey) former.push(oldKey);
  const formerNames = sanitizeFormerNames(former, pupil.nickname);
  const next: LearnerProfile = { ...profile, pupil };
  if (formerNames.length > 0) next.formerNames = formerNames;
  else delete next.formerNames;
  return next;
}

export type ProfilesStore = {
  activeProfileId: string;
  profiles: LearnerProfile[];
};

const DEFAULT_PROFILE_ID = "learner-1";

export const DEFAULT_PROFILES_STORE: ProfilesStore = {
  activeProfileId: DEFAULT_PROFILE_ID,
  profiles: [
    {
      id: DEFAULT_PROFILE_ID,
      createdAt: "",
      pupil: DEFAULT_PUPIL_DRAFT,
      progress: DEFAULT_PROGRESS_STATE,
    },
  ],
};

let cachedKey: string | undefined;
let cachedStore: ProfilesStore = DEFAULT_PROFILES_STORE;

export function sanitizeProfilesStore(raw: unknown): ProfilesStore {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_PROFILES_STORE;
  }
  const obj = raw as Record<string, unknown>;
  const rawProfiles = Array.isArray(obj.profiles) ? obj.profiles : [];
  const seen = new Set<string>();
  const profiles: LearnerProfile[] = [];

  for (const item of rawProfiles) {
    if (profiles.length >= MAX_PROFILES) break;
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const id =
      typeof rec.id === "string" && SAFE_PROFILE_ID_RE.test(rec.id) && !seen.has(rec.id)
        ? rec.id
        : `learner-${profiles.length + 1}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const pupil = sanitizePupilDraft(rec.pupil);
    const formerNames = sanitizeFormerNames(rec.formerNames, pupil.nickname);
    profiles.push({
      id,
      createdAt: typeof rec.createdAt === "string" ? rec.createdAt.slice(0, 32) : "",
      pupil,
      progress: sanitizeProgressState(rec.progress),
      ...(formerNames.length > 0 ? { formerNames } : {}),
    });
  }

  if (profiles.length === 0) {
    return DEFAULT_PROFILES_STORE;
  }

  const activeProfileId =
    typeof obj.activeProfileId === "string" && profiles.some((p) => p.id === obj.activeProfileId)
      ? obj.activeProfileId
      : profiles[0]!.id;

  return { activeProfileId, profiles };
}

function persistProfilesStore(store: ProfilesStore): ProfilesStore {
  const clean = sanitizeProfilesStore(store);
  const serialized = JSON.stringify(clean);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROFILES_STORAGE_KEY, serialized);
    } catch {
      // Ignore quota errors on restricted devices.
    }
    cachedKey = undefined;
    cachedStore = clean;
    window.dispatchEvent(new Event(PROFILES_CHANGE_EVENT));
  } else {
    cachedStore = clean;
  }
  return clean;
}

/**
 * Loads all profiles, always merging the latest live active pupil + progress
 * from cast.pupil.v0 and cast.progress.v1 so existing writes never drift out of sync.
 */
export function loadProfilesStore(): ProfilesStore {
  if (typeof window === "undefined") {
    return DEFAULT_PROFILES_STORE;
  }
  try {
    const rawProfiles = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    const livePupil = loadPupilDraft();
    const liveProgress = loadProgress();
    const compositeKey = `${rawProfiles ?? ""}|${JSON.stringify(livePupil)}|${JSON.stringify(liveProgress)}`;
    if (compositeKey === cachedKey) {
      return cachedStore;
    }

    let store: ProfilesStore;
    if (!rawProfiles) {
      store = {
        activeProfileId: DEFAULT_PROFILE_ID,
        profiles: [
          {
            id: DEFAULT_PROFILE_ID,
            createdAt: "",
            pupil: livePupil,
            progress: liveProgress,
          },
        ],
      };
    } else {
      const parsed = sanitizeProfilesStore(JSON.parse(rawProfiles));
      store = {
        ...parsed,
        profiles: parsed.profiles.map((p) =>
          p.id === parsed.activeProfileId
            ? { ...p, pupil: livePupil, progress: liveProgress }
            : p,
        ),
      };
    }

    cachedKey = compositeKey;
    cachedStore = store;
    return store;
  } catch {
    return DEFAULT_PROFILES_STORE;
  }
}

export function switchLearnerProfile(profileId: string): ProfilesStore {
  const current = loadProfilesStore();
  const target = current.profiles.find((p) => p.id === profileId);
  if (!target) return current;

  const next: ProfilesStore = {
    activeProfileId: target.id,
    profiles: current.profiles,
  };
  persistProfilesStore(next);
  savePupilDraft(target.pupil);
  saveProgress(target.progress);
  return next;
}

/**
 * Renames one learner. Works for the learner using the phone now (also
 * updates the live pupil draft) and for any other child on the device.
 * The old name is kept in formerNames so cloud sync treats it as a rename.
 */
export function renameLearnerProfile(profileId: string, rawName: string): ProfilesStore {
  const name = sanitizeNickname(rawName);
  const current = loadProfilesStore();
  const target = current.profiles.find((p) => p.id === profileId);
  if (!target || !name || name === target.pupil.nickname) return current;

  const renamed = withNickname(target, { ...target.pupil, nickname: name });
  const next: ProfilesStore = {
    activeProfileId: current.activeProfileId,
    profiles: releaseName(
      current.profiles.map((p) => (p.id === profileId ? renamed : p)),
      name,
      profileId,
    ),
  };
  const saved = persistProfilesStore(next);
  if (profileId === current.activeProfileId) {
    savePupilDraft(renamed.pupil);
  }
  return saved;
}

export function createLearnerProfile(input: {
  nickname: string;
  classBand: ClassBand;
  gender?: PupilDraft["gender"];
  skin?: PupilDraft["skin"];
  outfitColor?: PupilDraft["outfitColor"];
}): ProfilesStore {
  const current = loadProfilesStore();
  if (current.profiles.length >= MAX_PROFILES) {
    return current;
  }

  let seq = current.profiles.length + 1;
  let id = `learner-${seq}`;
  while (current.profiles.some((p) => p.id === id)) {
    seq++;
    id = `learner-${seq}`;
  }

  const nextPupil = sanitizePupilDraft({
    ...DEFAULT_PUPIL_DRAFT,
    nickname: sanitizeNickname(input.nickname) || `Learner ${seq}`,
    gender: input.gender ?? DEFAULT_PUPIL_DRAFT.gender,
    skin: input.skin ?? DEFAULT_PUPIL_DRAFT.skin,
    outfitColor: input.outfitColor ?? DEFAULT_PUPIL_DRAFT.outfitColor,
    ...(input.gender ? { genderSet: true } : {}),
  });

  const nextProgress = sanitizeProgressState({
    ...DEFAULT_PROGRESS_STATE,
    classBand: input.classBand,
    schoolPicked: true,
  });

  const created: LearnerProfile = {
    id,
    createdAt: new Date().toISOString().slice(0, 10),
    pupil: nextPupil,
    progress: nextProgress,
  };

  const next: ProfilesStore = {
    activeProfileId: created.id,
    profiles: [...releaseName(current.profiles, nextPupil.nickname, created.id), created],
  };

  persistProfilesStore(next);
  savePupilDraft(nextPupil);
  saveProgress(nextProgress);
  return next;
}

export function deleteLearnerProfile(profileId: string): ProfilesStore {
  const current = loadProfilesStore();
  if (current.profiles.length <= 1) return current;

  const remaining = current.profiles.filter((p) => p.id !== profileId);
  if (remaining.length === current.profiles.length) return current;

  const switchingActive = current.activeProfileId === profileId;
  const nextActive = switchingActive ? remaining[0]! : remaining.find((p) => p.id === current.activeProfileId) ?? remaining[0]!;

  const next: ProfilesStore = {
    activeProfileId: nextActive.id,
    profiles: remaining,
  };

  persistProfilesStore(next);
  if (switchingActive) {
    savePupilDraft(nextActive.pupil);
    saveProgress(nextActive.progress);
  }
  return next;
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (
      e.key === null ||
      e.key === PROFILES_STORAGE_KEY ||
      e.key === "cast.progress.v1" ||
      e.key === "cast.pupil.v0"
    ) {
      cachedKey = undefined;
      cb();
    }
  };
  const onLocal = () => {
    cachedKey = undefined;
    cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(PROFILES_CHANGE_EVENT, onLocal);
  window.addEventListener("cast:progress-change", onLocal);
  window.addEventListener("cast:pupil-change", onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PROFILES_CHANGE_EVENT, onLocal);
    window.removeEventListener("cast:progress-change", onLocal);
    window.removeEventListener("cast:pupil-change", onLocal);
  };
}

export function useProfilesStore(): ProfilesStore {
  return useSyncExternalStore(subscribe, loadProfilesStore, () => DEFAULT_PROFILES_STORE);
}
