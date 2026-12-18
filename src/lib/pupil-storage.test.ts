// src/lib/pupil-storage.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_PUPIL_DRAFT,
  MAX_NICKNAME_LENGTH,
  PUPIL_STORAGE_KEY,
  buildPersonSpec,
  clearPupilDraft,
  loadPupilDraft,
  parsePupilDraftJson,
  sanitizeNickname,
  sanitizePupilDraft,
  savePupilDraft,
  withChosenGender,
} from "./pupil-storage";

describe("pupil-storage sanitization and persistence", () => {
  it("falls back safely on null, malformed JSON, and invalid field values", () => {
    expect(parsePupilDraftJson(null)).toEqual(DEFAULT_PUPIL_DRAFT);
    expect(parsePupilDraftJson("{not valid json")).toEqual(DEFAULT_PUPIL_DRAFT);
    expect(sanitizePupilDraft([])).toEqual(DEFAULT_PUPIL_DRAFT);

    expect(
      sanitizePupilDraft({
        gender: "unknown",
        skin: 99,
        hair: "mohawk",
        headwear: "crown",
        headwearColor: "neon",
        face: "monocle",
        outfit: "spacesuit",
        outfitColor: "purple",
        prop: "sword",
        nickname: 12345,
        email: "should-never-persist@example.com",
      }),
    ).toEqual({
      gender: "boy",
      skin: DEFAULT_PUPIL_DRAFT.skin,
      hair: DEFAULT_PUPIL_DRAFT.hair,
      outfitColor: DEFAULT_PUPIL_DRAFT.outfitColor,
      nickname: "",
    });
  });

  it("clamps nickname to 16 characters and strips newlines/tabs", () => {
    expect(MAX_NICKNAME_LENGTH).toBe(16);
    expect(sanitizeNickname("  Oluwatobiloba\nAdeyemi\tJr ")).toBe("Oluwatobiloba Ad");
    expect(sanitizeNickname("  Ada  ")).toBe("Ada");
  });

  it("preserves valid pupil options and omits headwearColor when headwear is unset", () => {
    const withHeadwear = sanitizePupilDraft({
      gender: "girl",
      skin: 6,
      hair: "braids",
      headwear: "hijab",
      headwearColor: "leaf",
      face: "glasses",
      outfitColor: "laterite",
      nickname: "Zainab-01",
      age: 99,
    });
    expect(withHeadwear).toEqual({
      gender: "girl",
      skin: 6,
      hair: "braids",
      headwear: "hijab",
      headwearColor: "leaf",
      face: "glasses",
      outfitColor: "laterite",
      nickname: "Zainab-01",
    });
    expect("age" in withHeadwear).toBe(false);

    const withoutHeadwear = sanitizePupilDraft({
      gender: "boy",
      skin: 2,
      hair: "afro",
      headwearColor: "danfo",
      outfitColor: "ink",
      nickname: "Chidi",
    });
    expect(withoutHeadwear).toEqual({
      gender: "boy",
      skin: 2,
      hair: "afro",
      outfitColor: "ink",
      nickname: "Chidi",
    });
  });

  it("builds a child school-uniform PersonSpec using the pupil's nickname or fallback name", () => {
    const spec = buildPersonSpec({
      gender: "girl",
      skin: 1,
      hair: "cornrows",
      headwear: "cap",
      headwearColor: "ankara",
      face: "glasses",
      outfitColor: "leaf",
      nickname: "Tunde",
    });
    expect(spec).toEqual({
      id: "pupil",
      name: "Tunde",
      size: "child",
      gender: "girl",
      skin: 1,
      hair: "cornrows",
      headwear: "cap",
      headwearColor: "ankara",
      face: "glasses",
      outfit: "school-uniform",
      outfitColor: "leaf",
      prop: "school-bag",
    });

    const fallback = buildPersonSpec(DEFAULT_PUPIL_DRAFT);
    expect(fallback.name).toBe("Pupil");
    expect(fallback.gender).toBe("boy");
  });
});

describe("pupil-storage localStorage roundtrip", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    const fakeWindow = {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      },
      dispatchEvent: vi.fn(),
    };
    vi.stubGlobal("window", fakeWindow);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("saves sanitized JSON locally, reloads it, and resets cleanly", () => {
    savePupilDraft({
      gender: "girl",
      skin: 5,
      hair: "braids",
      headwear: "hijab",
      headwearColor: "chalk",
      outfitColor: "adire",
      nickname: "AminaTheMathWhiz123",
    });

    const raw = window.localStorage.getItem(PUPIL_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw!)).toEqual({
      gender: "girl",
      skin: 5,
      hair: "braids",
      headwear: "hijab",
      headwearColor: "chalk",
      outfitColor: "adire",
      nickname: "AminaTheMathWhiz",
    });

    expect(loadPupilDraft().nickname).toBe("AminaTheMathWhiz");
    clearPupilDraft();
    expect(window.localStorage.getItem(PUPIL_STORAGE_KEY)).toBeNull();
    expect(loadPupilDraft()).toEqual(DEFAULT_PUPIL_DRAFT);
  });
});

describe("boy or girl picked by the learner", () => {
  it("old saved learners have no pick yet, so the app knows to ask", () => {
    expect(sanitizePupilDraft({ gender: "boy", nickname: "Ada" }).genderSet).toBeUndefined();
    expect(sanitizePupilDraft({ gender: "boy", genderSet: "yes" }).genderSet).toBeUndefined();
    expect(sanitizePupilDraft({ gender: "girl", genderSet: true }).genderSet).toBe(true);
  });

  it("picking girl swaps boys' hair and remembers the pick", () => {
    const girl = withChosenGender({ ...DEFAULT_PUPIL_DRAFT, hair: "low-cut" }, "girl");
    expect(girl.gender).toBe("girl");
    expect(girl.hair).toBe("braids");
    expect(sanitizePupilDraft(girl).genderSet).toBe(true);
  });

  it("picking boy drops braids and the hijab", () => {
    const boy = withChosenGender(
      { ...DEFAULT_PUPIL_DRAFT, gender: "girl", hair: "braids", headwear: "hijab", headwearColor: "adire" },
      "boy",
    );
    expect(boy).toMatchObject({ gender: "boy", hair: "short-natural", genderSet: true });
    expect(boy.headwear).toBeUndefined();
  });
});
