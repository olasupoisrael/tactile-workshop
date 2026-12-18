// src/lib/pupil-storage.ts
// Device-only storage for the learner's avatar choices. Never sends anything
// off the device and strips unknown fields so no personal data is stored.

import { useMemo, useSyncExternalStore } from "react";
import { DEFAULT_PUPIL } from "@/components/avatar/people";
import {
  FACES,
  HAIRS,
  OUTFITS,
  PROPS,
  PUPIL_GENDERS,
  type Face,
  type Hair,
  type Headwear,
  type Outfit,
  type PersonSpec,
  type Prop,
  type PupilGender,
  type Size,
} from "@/components/avatar/pivots";
import { SKINS, TOKENS, type Skin, type Token } from "@/config/palette";
import { CLASS_BAND_META, useProgress } from "@/lib/progress-storage";

export const PUPIL_STORAGE_KEY = "cast.pupil.v0";
export const MAX_NICKNAME_LENGTH = 16;
export const PUPIL_HEADWEARS = [
  "cap",
  "hijab",
  "headtie",
  "fila",
  "hard-hat",
  "nurse-cap",
] as const satisfies readonly Headwear[];

export const PUPIL_OUTFITS = [
  "school-uniform",
  "football-jersey",
  "ankara-wrap",
  "kaftan",
  "agbada",
  "lab-coat",
  "tee-and-jeans",
] as const satisfies readonly Outfit[];

export const PUPIL_PROPS = [
  "school-bag",
  "pen",
  "whistle",
  "set-square",
  "tablet",
  "tape-measure",
  "stethoscope",
] as const satisfies readonly Prop[];

export type PupilHeadwear = (typeof PUPIL_HEADWEARS)[number];
export type PupilOutfit = (typeof PUPIL_OUTFITS)[number];
export type PupilProp = (typeof PUPIL_PROPS)[number];

export type PupilDraft = {
  gender: PupilGender;
  skin: Skin;
  hair: Hair;
  headwear?: PupilHeadwear;
  headwearColor?: Token;
  face?: Face;
  outfit?: PupilOutfit;
  outfitColor: Token;
  prop?: PupilProp;
  nickname: string;
  /** True once the learner (or their parent) picked boy or girl themselves. */
  genderSet?: true;
};

export const DEFAULT_PUPIL_DRAFT: PupilDraft = {
  gender: "boy",
  skin: DEFAULT_PUPIL.skin,
  hair: DEFAULT_PUPIL.hair,
  headwear: undefined,
  headwearColor: "danfo",
  face: undefined,
  outfitColor: DEFAULT_PUPIL.outfitColor ?? "adire",
  nickname: "",
};

const PUPIL_CHANGE_EVENT = "cast:pupil-change";

let cachedRaw: string | null | undefined;
let cachedDraft: PupilDraft = DEFAULT_PUPIL_DRAFT;

function isInList<T>(list: readonly T[], value: unknown): value is T {
  return (list as readonly unknown[]).includes(value);
}

export function sanitizeNickname(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\t]+/g, " ").trim().slice(0, MAX_NICKNAME_LENGTH);
}

export function sanitizePupilDraft(raw: unknown): PupilDraft {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_PUPIL_DRAFT;
  }

  const obj = raw as Record<string, unknown>;
  const gender = isInList(PUPIL_GENDERS, obj.gender)
    ? obj.gender
    : DEFAULT_PUPIL_DRAFT.gender;
  const skin = isInList(SKINS, obj.skin) ? obj.skin : DEFAULT_PUPIL_DRAFT.skin;
  const hair = isInList(HAIRS, obj.hair) ? obj.hair : DEFAULT_PUPIL_DRAFT.hair;
  const headwear = isInList(PUPIL_HEADWEARS, obj.headwear) ? obj.headwear : undefined;
  const headwearColor = headwear
    ? isInList(TOKENS, obj.headwearColor)
      ? obj.headwearColor
      : "danfo"
    : undefined;
  const face = isInList(FACES, obj.face) ? obj.face : undefined;
  const outfit =
    isInList(OUTFITS, obj.outfit) && obj.outfit !== "school-uniform"
      ? (obj.outfit as PupilOutfit)
      : undefined;
  const outfitColor = isInList(TOKENS, obj.outfitColor)
    ? obj.outfitColor
    : DEFAULT_PUPIL_DRAFT.outfitColor;
  const prop =
    isInList(PROPS, obj.prop) &&
      isInList(PUPIL_PROPS, obj.prop) &&
      obj.prop !== "school-bag"
      ? obj.prop
      : undefined;
  const nickname = sanitizeNickname(obj.nickname);
  const genderSet = obj.genderSet === true;

  return {
    gender,
    skin,
    hair,
    ...(headwear ? { headwear, headwearColor } : {}),
    ...(face ? { face } : {}),
    ...(outfit ? { outfit } : {}),
    outfitColor,
    ...(prop ? { prop } : {}),
    nickname,
    ...(genderSet ? { genderSet: true as const } : {}),
  };
}

/**
 * The learner's own boy/girl pick: swaps hair that only suits the other look
 * (and the hijab for boys) and remembers that they chose it.
 */
export function withChosenGender(draft: PupilDraft, gender: PupilGender): PupilDraft {
  if (gender === "girl") {
    return {
      ...draft,
      gender: "girl",
      hair: draft.hair === "short-natural" || draft.hair === "low-cut" ? "braids" : draft.hair,
      genderSet: true,
    };
  }
  const next: PupilDraft = {
    ...draft,
    gender: "boy",
    hair: draft.hair === "braids" ? "short-natural" : draft.hair,
    genderSet: true,
  };
  if (next.headwear === "hijab") {
    delete next.headwear;
    delete next.headwearColor;
  }
  return next;
}

export function parsePupilDraftJson(json: string | null): PupilDraft {
  if (!json) return DEFAULT_PUPIL_DRAFT;
  try {
    return sanitizePupilDraft(JSON.parse(json));
  } catch {
    return DEFAULT_PUPIL_DRAFT;
  }
}

export function buildPersonSpec(
  draft: PupilDraft,
  size: Size = "child",
): PersonSpec {
  const clean = sanitizePupilDraft(draft);
  return {
    id: DEFAULT_PUPIL.id,
    name: clean.nickname || DEFAULT_PUPIL.name,
    size,
    gender: clean.gender,
    skin: clean.skin,
    hair: clean.hair,
    ...(clean.headwear
      ? { headwear: clean.headwear, headwearColor: clean.headwearColor ?? "danfo" }
      : {}),
    ...(clean.face ? { face: clean.face } : {}),
    outfit: clean.outfit ?? "school-uniform",
    outfitColor: clean.outfitColor,
    prop: clean.prop ?? DEFAULT_PUPIL.prop,
  };
}

export function loadPupilDraft(): PupilDraft {
  if (typeof window === "undefined") {
    return DEFAULT_PUPIL_DRAFT;
  }
  try {
    const raw = window.localStorage.getItem(PUPIL_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedDraft;
    }
    cachedRaw = raw;
    cachedDraft = parsePupilDraftJson(raw);
    return cachedDraft;
  } catch {
    return DEFAULT_PUPIL_DRAFT;
  }
}

export function savePupilDraft(draft: PupilDraft): PupilDraft {
  const clean = sanitizePupilDraft(draft);
  const serialized = JSON.stringify(clean);
  cachedRaw = serialized;
  cachedDraft = clean;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PUPIL_STORAGE_KEY, serialized);
    } catch {
      // Keep in-memory state if device storage is unavailable.
    }
    window.dispatchEvent(new Event(PUPIL_CHANGE_EVENT));
  }
  return clean;
}

export function clearPupilDraft(): PupilDraft {
  cachedRaw = null;
  cachedDraft = DEFAULT_PUPIL_DRAFT;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PUPIL_STORAGE_KEY);
    } catch {
      // Ignore storage errors when clearing.
    }
    window.dispatchEvent(new Event(PUPIL_CHANGE_EVENT));
  }
  return DEFAULT_PUPIL_DRAFT;
}

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => { };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PUPIL_STORAGE_KEY) {
      cachedRaw = undefined;
      onStoreChange();
    }
  };
  const onLocalChange = () => onStoreChange();

  window.addEventListener("storage", onStorage);
  window.addEventListener(PUPIL_CHANGE_EVENT, onLocalChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PUPIL_CHANGE_EVENT, onLocalChange);
  };
}

function getServerSnapshot(): PupilDraft {
  return DEFAULT_PUPIL_DRAFT;
}

export function usePupilDraft(): PupilDraft {
  return useSyncExternalStore(subscribe, loadPupilDraft, getServerSnapshot);
}

export function usePupilPerson(): PersonSpec {
  const draft = usePupilDraft();
  const progress = useProgress();
  const size = CLASS_BAND_META[progress.classBand].avatarSize;
  return useMemo(() => buildPersonSpec(draft, size), [draft, size]);
}
