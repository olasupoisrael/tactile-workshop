// src/lib/region-packs.ts
// Curriculum & Region Pack adapter ("cast.region.v0"): keeps Nigeria (NERDC/WAEC/₦)
// as the flagship default while letting schools across Ghana, Kenya, and international
// (IGCSE / Common Core / SAT) adopt SabiMaths without rewriting any math generator.
"use client";

import { useSyncExternalStore } from "react";
import type { GeneratedProblem, VisualDiagramSpec } from "@/lib/curriculum/types";
import type { ClassBand } from "@/lib/progress-storage";

export const REGION_STORAGE_KEY = "cast.region.v0";
/** V1 launch stays 100% focused on Nigeria (₦ / NERDC / WAEC); flip true for multi-country rollout. */
export const MULTI_REGION_UI_ENABLED = false;
export const REGION_PACK_IDS = ["ng", "gh", "ke", "global"] as const;
export type RegionPackId = (typeof REGION_PACK_IDS)[number];

export type RegionPack = {
  readonly id: RegionPackId;
  readonly shortLabel: string;
  readonly label: string;
  readonly currencySymbol: string;
  readonly currencyWord: string;
  readonly syllabusName: string;
  readonly seniorExamName: string;
  readonly juniorExamName: string;
  readonly primaryExamName: string;
  readonly bandTrackLabel: Record<ClassBand, string>;
  readonly cityMap: Readonly<Record<string, string>>;
};

export const REGION_PACKS: Record<RegionPackId, RegionPack> = {
  ng: {
    id: "ng",
    shortLabel: "NG · ₦",
    label: "Nigeria (NERDC / WAEC)",
    currencySymbol: "₦",
    currencyWord: "Naira",
    syllabusName: "NERDC",
    seniorExamName: "WAEC / JAMB",
    juniorExamName: "BECE",
    primaryExamName: "Common Entrance",
    bandTrackLabel: {
      p1_3: "Primary 1–3 · Foundations",
      p4_6: "Primary 4–6 · Common Entrance",
      jss: "JSS 1–3 · BECE Track",
      sss: "SSS 1–3 · WAEC & Further",
    },
    cityMap: {},
  },
  gh: {
    id: "gh",
    shortLabel: "GH · ₵",
    label: "Ghana (NaCCA / WASSCE)",
    currencySymbol: "₵",
    currencyWord: "Cedis",
    syllabusName: "NaCCA",
    seniorExamName: "WASSCE",
    juniorExamName: "BECE",
    primaryExamName: "Basic 4–6",
    bandTrackLabel: {
      p1_3: "Basic 1–3 · Foundations",
      p4_6: "Basic 4–6 · Upper Primary",
      jss: "JHS 1–3 · BECE Track",
      sss: "SHS 1–3 · WASSCE & Elective",
    },
    cityMap: {
      Oshodi: "Circle",
      Yaba: "Kaneshie",
      Obalende: "Madina",
      Ikeja: "Accra",
      Maryland: "Spintex",
      CMS: "Tema",
      Wuse: "Kumasi",
      Garki: "Adum",
      Maitama: "Tech",
      "Ring Road": "Takoradi",
      Challenge: "Cape Coast",
      Dugbe: "Kasoa",
      Rumuola: "Tamale",
      Garrison: "Bolga",
      Town: "Central",
      Danfo: "Trotro",
    },
  },
  ke: {
    id: "ke",
    shortLabel: "KE · KSh",
    label: "Kenya (CBC / KCSE)",
    currencySymbol: "KSh ",
    currencyWord: "Shillings",
    syllabusName: "CBC",
    seniorExamName: "KCSE",
    juniorExamName: "Junior Sec",
    primaryExamName: "KPSEA",
    bandTrackLabel: {
      p1_3: "Grade 1–3 · Lower Primary",
      p4_6: "Grade 4–6 · KPSEA Track",
      jss: "Grade 7–9 · Junior Secondary",
      sss: "Form 1–4 · KCSE & Further",
    },
    cityMap: {
      Oshodi: "Westlands",
      Yaba: "CBD",
      Obalende: "Kilimani",
      Ikeja: "Karen",
      Maryland: "Ngong",
      CMS: "Rongai",
      Wuse: "Mombasa",
      Garki: "Nyali",
      Maitama: "Likoni",
      "Ring Road": "Kisumu",
      Challenge: "Kondele",
      Dugbe: "Milimani",
      Rumuola: "Nakuru",
      Garrison: "Eldoret",
      Town: "Town",
      Danfo: "Matatu",
    },
  },
  global: {
    id: "global",
    shortLabel: "INTL · $",
    label: "Global (IGCSE / SAT)",
    currencySymbol: "$",
    currencyWord: "Dollars",
    syllabusName: "Global Core",
    seniorExamName: "IGCSE / SAT",
    juniorExamName: "Middle / KS3",
    primaryExamName: "Upper Elem.",
    bandTrackLabel: {
      p1_3: "Grades 1–3 · Foundations",
      p4_6: "Grades 4–6 · Upper Primary",
      jss: "Grades 7–9 · KS3 / Middle",
      sss: "Grades 10–12 · IGCSE / SAT",
    },
    cityMap: {
      Oshodi: "Northgate",
      Yaba: "Midtown",
      Obalende: "Harbor",
      Ikeja: "Central",
      Maryland: "Parkview",
      CMS: "Metro",
      Wuse: "Westside",
      Garki: "Civic",
      Maitama: "Hilltop",
      "Ring Road": "Loop",
      Challenge: "Station",
      Dugbe: "Market Sq",
      Rumuola: "Eastside",
      Garrison: "Bridge",
      Town: "Downtown",
      Danfo: "Shuttle",
      "puff-puff": "muffins",
      "Puff-puff": "Muffins",
    },
  },
};

const REGION_CHANGE_EVENT = "cast:region-change";
let cachedRaw: string | null | undefined;
let cachedPackId: RegionPackId = "ng";

export function parseRegionPackId(raw: string | null): RegionPackId {
  if (raw && (REGION_PACK_IDS as readonly string[]).includes(raw)) {
    return raw as RegionPackId;
  }
  return "ng";
}

function readSnapshot(): RegionPackId {
  if (!MULTI_REGION_UI_ENABLED) return "ng";
  if (typeof window === "undefined") return "ng";
  try {
    const raw = window.localStorage.getItem(REGION_STORAGE_KEY);
    if (raw === cachedRaw) return cachedPackId;
    cachedRaw = raw;
    cachedPackId = parseRegionPackId(raw);
    return cachedPackId;
  } catch {
    return cachedPackId;
  }
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === REGION_STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(REGION_CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(REGION_CHANGE_EVENT, cb);
  };
}

export function setRegionPackId(id: RegionPackId): void {
  const clean = parseRegionPackId(id);
  cachedRaw = clean;
  cachedPackId = clean;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(REGION_STORAGE_KEY, clean);
    } catch {
      // Ignore private-browsing storage errors.
    }
    window.dispatchEvent(new Event(REGION_CHANGE_EVENT));
  }
}

export function useRegionPackId(): RegionPackId {
  return useSyncExternalStore(subscribe, readSnapshot, () => "ng");
}

export function useRegionPack(): RegionPack {
  return REGION_PACKS[useRegionPackId()];
}

function adaptText(input: string, pack: RegionPack): string {
  if (pack.id === "ng") return input;
  let out = input
    .replace(/₦/g, pack.currencySymbol)
    .replace(/\bNaira\b/g, pack.currencyWord)
    .replace(/\bNERDC\b/g, pack.syllabusName)
    .replace(/\bWAEC\b/g, pack.seniorExamName);

  for (const [from, to] of Object.entries(pack.cityMap)) {
    if (out.includes(from)) {
      out = out.split(from).join(to);
    }
  }
  return out;
}

function adaptDiagram(
  diagram: VisualDiagramSpec | undefined,
  pack: RegionPack,
): VisualDiagramSpec | undefined {
  if (!diagram || pack.id === "ng") return diagram;
  if (diagram.kind === "route-strip") {
    return {
      ...diagram,
      stops: diagram.stops.map((s) => adaptText(s, pack)),
      kmMarks: diagram.kmMarks?.map((k) => adaptText(k, pack)),
      speedLabel: diagram.speedLabel ? adaptText(diagram.speedLabel, pack) : undefined,
    };
  }
  return diagram;
}

export function adaptProblemToRegion(
  problem: GeneratedProblem,
  regionId: RegionPackId,
): GeneratedProblem {
  if (regionId === "ng") return problem;
  const pack = REGION_PACKS[regionId];

  const adaptedInteraction =
    problem.interaction.kind === "choice"
      ? {
          ...problem.interaction,
          options: problem.interaction.options.map((opt) => ({
            ...opt,
            text: {
              en: adaptText(opt.text.en, pack),
              pcm: adaptText(opt.text.pcm, pack),
            },
          })),
        }
      : problem.interaction.kind === "keypad" && problem.interaction.unit
        ? {
            ...problem.interaction,
            unit: adaptText(problem.interaction.unit, pack),
          }
        : problem.interaction;

  return {
    ...problem,
    nerdcTag: adaptText(problem.nerdcTag, pack),
    topicLabel: {
      en: adaptText(problem.topicLabel.en, pack),
      pcm: adaptText(problem.topicLabel.pcm, pack),
    },
    prompt: {
      en: adaptText(problem.prompt.en, pack),
      pcm: adaptText(problem.prompt.pcm, pack),
    },
    hint: {
      en: adaptText(problem.hint.en, pack),
      pcm: adaptText(problem.hint.pcm, pack),
    },
    workingSteps: {
      en: problem.workingSteps.en.map((s) => adaptText(s, pack)),
      pcm: problem.workingSteps.pcm.map((s) => adaptText(s, pack)),
    },
    rightReaction: {
      en: adaptText(problem.rightReaction.en, pack),
      pcm: adaptText(problem.rightReaction.pcm, pack),
    },
    wrongReaction: {
      en: adaptText(problem.wrongReaction.en, pack),
      pcm: adaptText(problem.wrongReaction.pcm, pack),
    },
    diagram: adaptDiagram(problem.diagram, pack),
    interaction: adaptedInteraction,
    displayAnswer: adaptText(problem.displayAnswer, pack),
  };
}
