// src/components/avatar/people.ts
// Named characters matching the CAST.md section 5 table, plus the default pupil spec.

import type { PersonSpec } from "./pivots";

export const PEOPLE = {
  "conductor-seyi": {
    id: "conductor-seyi",
    name: "Conductor Seyi",
    size: "adult",
    skin: 4,
    hair: "low-cut",
    headwear: "cap",
    headwearColor: "danfo",
    outfit: "tee-and-jeans",
    outfitColor: "adire",
    prop: "naira-notes",
  },
  "mama-ngozi": {
    id: "mama-ngozi",
    name: "Mama Ngozi",
    size: "adult",
    skin: 5,
    hair: "cornrows",
    headwear: "headtie",
    headwearColor: "ankara",
    outfit: "ankara-wrap",
    outfitColor: "laterite",
    prop: "ladle",
  },
  "coach-musa": {
    id: "coach-musa",
    name: "Coach Musa",
    size: "adult",
    skin: 3,
    hair: "low-cut",
    headwear: "cap",
    headwearColor: "chalk",
    outfit: "football-jersey",
    outfitColor: "leaf",
    prop: "whistle",
  },
  "mr-bello": {
    id: "mr-bello",
    name: "Mr. Bello",
    size: "adult",
    skin: 6,
    hair: "short-natural",
    face: "glasses",
    outfit: "kaftan",
    outfitColor: "adire",
    prop: "pen",
  },
  "engr-ada": {
    id: "engr-ada",
    name: "Engr. Ada",
    size: "adult",
    skin: 5,
    hair: "braids",
    headwear: "hard-hat",
    headwearColor: "danfo",
    outfit: "tee-and-jeans",
    outfitColor: "ankara",
    prop: "set-square",
  },
  "tech-amina": {
    id: "tech-amina",
    name: "Tech Amina",
    size: "adult",
    skin: 3,
    hair: "short-natural",
    headwear: "hijab",
    headwearColor: "leaf",
    face: "glasses",
    outfit: "kaftan",
    outfitColor: "adire",
    prop: "tablet",
  },
  "aunty-shade": {
    id: "aunty-shade",
    name: "Aunty Shade",
    size: "adult",
    skin: 4,
    hair: "braids",
    headwear: "headtie",
    headwearColor: "danfo",
    outfit: "ankara-wrap",
    outfitColor: "adire",
    prop: "tape-measure",
  },
  "nurse-funke": {
    id: "nurse-funke",
    name: "Nurse Funke",
    size: "adult",
    skin: 5,
    hair: "cornrows",
    headwear: "nurse-cap",
    headwearColor: "leaf",
    outfit: "lab-coat",
    outfitColor: "leaf",
    prop: "stethoscope",
  },
} as const satisfies Record<string, PersonSpec>;

export type NamedPersonId = keyof typeof PEOPLE;

/** Default pupil avatar before a learner customizes their own. */
export const DEFAULT_PUPIL: PersonSpec = {
  id: "pupil",
  name: "Pupil",
  size: "child",
  skin: 4,
  hair: "short-natural",
  outfit: "school-uniform",
  outfitColor: "adire",
  prop: "school-bag",
};

export function resolvePerson(who: string): PersonSpec | undefined {
  return (PEOPLE as Record<string, PersonSpec>)[who];
}

export function resolveAvatarSpec(
  who: string | undefined,
  person: PersonSpec | undefined,
): PersonSpec {
  const spec = person ?? (who ? resolvePerson(who) : undefined);
  if (!spec) {
    throw new Error(`Unknown avatar character: "${who ?? ""}"`);
  }
  return spec;
}
