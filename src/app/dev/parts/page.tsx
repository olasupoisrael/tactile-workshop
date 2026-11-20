// src/app/dev/parts/page.tsx
// Development-only visual parts sheet & readability matrix (CAST.md sections 4 & 7).

import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar/Avatar";
import { DevPartsSandbox } from "@/components/avatar/DevPartsSandbox";
import { DEFAULT_PUPIL, PEOPLE } from "@/components/avatar/people";
import {
  GEOMETRY,
  HAIRS,
  HEADWEARS,
  LAYER_IDS,
  MOODS,
  OUTFITS,
  POSES,
  PROPS,
  SIZES,
  type Hair,
  type Mood,
  type PersonSpec,
  type Pose,
} from "@/components/avatar/pivots";
import { POSES_TABLE } from "@/components/avatar/poses";
import {
  PALETTE,
  SKINS,
  TOKENS,
  browKey,
  lipKey,
  skinKey,
  v,
  type PaletteKey,
  type Token,
} from "@/config/palette";

const BACKGROUNDS: readonly { token: Token; label: string; bgClass: string; textClass: string }[] = [
  { token: "chalk", label: "chalk", bgClass: "bg-chalk", textClass: "text-ink" },
  { token: "adire", label: "adire", bgClass: "bg-adire", textClass: "text-chalk" },
  { token: "danfo", label: "danfo", bgClass: "bg-danfo", textClass: "text-ink" },
];

const SIZES_PX = [
  { px: 240, label: "240" },
  { px: 120, label: "120" },
  { px: 48, label: "48" },
] as const;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: PaletteKey, b: PaletteKey): number {
  const [hi, lo] = [luminance(PALETTE[a]), luminance(PALETTE[b])].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 10) / 10;
}

function SpecimenBand({
  bg,
  person,
  pose,
  mood,
  className = "",
}: {
  bg: (typeof BACKGROUNDS)[number];
  person: PersonSpec;
  pose: Pose;
  mood: Mood;
  className?: string;
}) {
  return (
    <div className={`${bg.bgClass} ${bg.textClass} p-3 flex flex-col justify-between gap-2 ${className}`}>
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider">
        <span>bg: {bg.label}</span>
        <span>240 / 120 / 48 px</span>
      </div>
      <div className="flex items-end justify-around gap-2 pt-1">
        {SIZES_PX.map((s) => (
          <div key={s.px} className="flex flex-col items-center gap-1">
            <Avatar person={person} pose={pose} mood={mood} height={s.px} still />
            <span className="font-mono text-xs">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SpecimenRow({
  label,
  sublabel,
  person,
  pose = "idle",
  mood = "neutral",
}: {
  label: string;
  sublabel?: string;
  person: PersonSpec;
  pose?: Pose;
  mood?: Mood;
}) {
  const [chalkBg, adireBg, danfoBg] = BACKGROUNDS;
  return (
    <div className="border-2 border-ink bg-chalk">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink bg-ink px-3 py-1.5 text-chalk">
        <span className="font-mono text-sm font-bold">{label}</span>
        {sublabel && <span className="font-mono text-xs text-danfo">{sublabel}</span>}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-ink">
        <SpecimenBand bg={chalkBg} person={person} pose={pose} mood={mood} className="justify-center" />
        <div className="flex flex-col divide-y-2 divide-ink">
          <SpecimenBand bg={adireBg} person={person} pose={pose} mood={mood} />
          <SpecimenBand bg={danfoBg} person={person} pose={pose} mood={mood} />
        </div>
      </div>
    </div>
  );
}

const BASE_ADULT: PersonSpec = {
  id: "spec-adult",
  name: "Adult Specimen",
  size: "adult",
  skin: 4,
  hair: "short-natural",
  outfit: "tee-and-jeans",
  outfitColor: "adire",
};

const BASE_CHILD: PersonSpec = {
  ...DEFAULT_PUPIL,
  id: "spec-child",
  name: "Child Specimen",
  prop: undefined,
};

function skinHairLabel(hair: Hair, skin: (typeof SKINS)[number]) {
  return `s${skin} · ${hair}`;
}

export default function DevPartsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const paletteKeys = Object.keys(PALETTE) as PaletteKey[];
  const castList: PersonSpec[] = [
    PEOPLE["conductor-seyi"],
    PEOPLE["mama-ngozi"],
    PEOPLE["coach-musa"],
    PEOPLE["engr-ada"],
    PEOPLE["tech-amina"],
    PEOPLE["aunty-shade"],
    PEOPLE["nurse-funke"],
    PEOPLE["mr-bello"],
    DEFAULT_PUPIL,
  ];

  const contrastRows = SKINS.map((s) => {
    const sk = skinKey(s);
    const bk = browKey(s);
    const lk = lipKey(s);
    return {
      skin: s,
      hairVsSkin: contrastRatio("ink", sk),
      rimVsSkin: contrastRatio("hairRim", sk),
      browToken: bk,
      browVsSkin: contrastRatio(bk, sk),
      lipToken: lk,
      lipVsSkin: contrastRatio(lk, sk),
      eyeVsSkin: contrastRatio("chalk", sk),
    };
  });

  return (
    <main className="min-h-screen bg-chalk text-ink p-3 sm:p-6 flex flex-col gap-10 max-w-7xl mx-auto w-full">
      {/* Header with signature danfo double stripe */}
      <header className="border-2 border-ink bg-danfo flex flex-col">
        <div className="p-4 sm:p-6 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="bg-ink text-danfo px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wider">
              DEV ONLY // /dev/parts
            </span>
            <span className="font-mono text-xs font-bold">
              viewBox 0 0 200 400 · {LAYER_IDS.length} ordered layers · 0 filters / 0 gradients
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl tracking-tight">
            Cast v0 — Parts &amp; Readability Sheet
          </h1>
          <p className="text-sm sm:text-base max-w-3xl">
            Every v0 option from CAST.md section 4 at 240 px, 120 px and 48 px across{" "}
            <span className="font-mono font-bold">chalk</span>,{" "}
            <span className="font-mono font-bold">adire</span> and{" "}
            <span className="font-mono font-bold">danfo</span>, plus the 6 &times; 6 &times; 3
            skin &times; hair &times; background readability matrix.
          </p>
        </div>
        <div className="h-2 bg-ink" />
        <div className="h-1.5 bg-danfo" />
        <div className="h-1 bg-ink" />
      </header>

      {/* 0. Live Motion Spring Stage */}
      <DevPartsSandbox />

      {/* 1. Palette Swatches & Live Contrast */}
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-lg sm:text-2xl border-b-2 border-ink pb-1">
          1. Palette Tokens (src/config/palette.ts)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 border-2 border-ink">
          {paletteKeys.map((key) => (
            <div key={key} className="border border-ink p-2 flex flex-col gap-1 bg-chalk">
              <div
                className="h-10 w-full border-2 border-ink"
                style={{ backgroundColor: v(key) }}
              />
              <span className="font-mono text-xs font-bold">{key}</span>
              <span className="font-mono text-xs">{PALETTE[key]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Named Cast + Default Pupil */}
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-lg sm:text-2xl border-b-2 border-ink pb-1">
          2. Named Cast (CAST.md section 5) + Pupil
        </h2>
        <div className="flex flex-col gap-4">
          {castList.map((person) => (
            <SpecimenRow
              key={person.id}
              label={person.name}
              sublabel={`${person.size} · skin ${person.skin} · ${person.hair} · ${person.headwear ?? "no headwear"} · ${person.outfit} (${person.outfitColor ?? "default"}) · ${person.prop ?? "no prop"}`}
              person={person}
            />
          ))}
        </div>
      </section>

      {/* 3. Readability Matrix: 6 skins x 6 hairs x 3 backgrounds */}
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-lg sm:text-2xl border-b-2 border-ink pb-1">
          3. Readability Matrix (6 skins &times; 6 hairs &times; 3 backgrounds = 108 cells)
        </h2>

        {/* Live Contrast Table: compact grid on 360px phones, full table on sm+ */}
        <div className="sm:hidden grid grid-cols-2 border-2 border-ink divide-x divide-y divide-ink font-mono text-xs">
          {contrastRows.map((r) => (
            <div key={r.skin} className="p-2 flex flex-col gap-0.5 bg-chalk">
              <div className="font-bold">skin{r.skin}</div>
              <div>hair: {r.hairVsSkin} · rim: {r.rimVsSkin}</div>
              <div>
                brow ({r.browToken}): {r.browVsSkin}
              </div>
              <div className={r.lipVsSkin < 3.0 ? "bg-ankara text-ink px-1 font-bold" : ""}>
                lip ({r.lipToken}): {r.lipVsSkin} {r.lipVsSkin < 3.0 ? "(LOW; ink-edged)" : ""}
              </div>
              <div>eye: {r.eyeVsSkin}</div>
            </div>
          ))}
        </div>
        <div className="hidden sm:block overflow-x-auto border-2 border-ink bg-chalk">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="bg-ink text-chalk">
                <th className="p-2 border border-ink">skin</th>
                <th className="p-2 border border-ink">ink hair / skin</th>
                <th className="p-2 border border-ink">hairRim / skin</th>
                <th className="p-2 border border-ink">brow token</th>
                <th className="p-2 border border-ink">brow / skin</th>
                <th className="p-2 border border-ink">lip token</th>
                <th className="p-2 border border-ink">lip / skin (target 3.0)</th>
                <th className="p-2 border border-ink">chalk eye / skin</th>
              </tr>
            </thead>
            <tbody>
              {contrastRows.map((r) => (
                <tr key={r.skin} className="border-t border-ink">
                  <td className="p-2 border border-ink font-bold">skin{r.skin}</td>
                  <td className="p-2 border border-ink">{r.hairVsSkin}</td>
                  <td className="p-2 border border-ink">{r.rimVsSkin}</td>
                  <td className="p-2 border border-ink">{r.browToken}</td>
                  <td className="p-2 border border-ink">{r.browVsSkin}</td>
                  <td className="p-2 border border-ink">{r.lipToken}</td>
                  <td
                    className={`p-2 border border-ink font-bold ${r.lipVsSkin < 3.0 ? "bg-ankara text-ink" : ""
                      }`}
                  >
                    {r.lipVsSkin} {r.lipVsSkin < 3.0 ? "(LOW <3.0; ink-edged)" : ""}
                  </td>
                  <td className="p-2 border border-ink">{r.eyeVsSkin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 108 Matrix Cells grouped by background */}
        {BACKGROUNDS.map((bg) => (
          <div key={bg.token} className="border-2 border-ink">
            <div className="bg-ink text-chalk px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider">
              Matrix on {bg.label} (phone 120 px height · 36 cells)
            </div>
            <div
              className={`${bg.bgClass} ${bg.textClass} grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-y divide-ink`}
            >
              {SKINS.flatMap((skin) =>
                HAIRS.map((hair) => {
                  const spec: PersonSpec = {
                    ...BASE_ADULT,
                    id: `m-s${skin}-${hair}`,
                    name: skinHairLabel(hair, skin),
                    skin,
                    hair,
                  };
                  return (
                    <div
                      key={`${bg.token}-s${skin}-${hair}`}
                      className="p-2 flex flex-col items-center gap-1"
                    >
                      <Avatar person={spec} height={120} mood="happy" still />
                      <span className="font-mono text-xs font-bold">
                        {skinHairLabel(hair, skin)}
                      </span>
                    </div>
                  );
                }),
              )}
            </div>
          </div>
        ))}
      </section>

      {/* 4. 48 px Outfit Distinguishability Strip */}
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-lg sm:text-2xl border-b-2 border-ink pb-1">
          4. Outfit Distinguishability at 48 px (CAST.md section 7 check #3)
        </h2>
        <div className="border-2 border-ink divide-y-2 divide-ink">
          {BACKGROUNDS.map((bg) => (
            <div
              key={bg.token}
              className={`${bg.bgClass} ${bg.textClass} p-3 flex flex-wrap items-end gap-6`}
            >
              <span className="font-mono text-xs font-bold w-20">bg: {bg.label}</span>
              {OUTFITS.map((outfit) => (
                <div key={outfit} className="flex flex-col items-center gap-1">
                  <Avatar
                    person={{
                      ...BASE_ADULT,
                      outfit,
                      outfitColor: undefined,
                    }}
                    height={48}
                    still
                  />
                  <span className="font-mono text-xs">{outfit}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 5. Every Part Category at 240 / 120 / 48 on chalk / adire / danfo */}
      <section className="flex flex-col gap-6">
        <h2 className="font-display text-lg sm:text-2xl border-b-2 border-ink pb-1">
          5. All v0 Part Categories
        </h2>

        {/* Sizes */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Size ({SIZES.length})
          </h3>
          {SIZES.map((size) => (
            <SpecimenRow
              key={size}
              label={`size: ${size}`}
              sublabel={`head ratio ${(GEOMETRY[size].headRatio * 100).toFixed(1)}%`}
              person={size === "adult" ? BASE_ADULT : BASE_CHILD}
            />
          ))}
        </div>

        {/* Skins */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Skin Tones ({SKINS.length})
          </h3>
          {SKINS.map((skin) => (
            <SpecimenRow
              key={skin}
              label={`skin ${skin}`}
              sublabel={`brow: ${browKey(skin)} · lip: ${lipKey(skin)}`}
              person={{ ...BASE_ADULT, skin }}
              mood="happy"
            />
          ))}
        </div>

        {/* Hairstyles */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Hairstyles ({HAIRS.length})
          </h3>
          {HAIRS.map((hair) => (
            <SpecimenRow
              key={hair}
              label={`hair: ${hair}`}
              person={{ ...BASE_ADULT, hair }}
            />
          ))}
        </div>

        {/* Headwear */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Headwear (none + {HEADWEARS.length})
          </h3>
          <SpecimenRow label="headwear: none" person={{ ...BASE_ADULT, headwear: undefined }} />
          {HEADWEARS.map((headwear) => (
            <SpecimenRow
              key={headwear}
              label={`headwear: ${headwear}`}
              person={{
                ...BASE_ADULT,
                headwear,
                headwearColor:
                  headwear === "cap" || headwear === "hard-hat"
                    ? "danfo"
                    : headwear === "headtie"
                      ? "ankara"
                      : "leaf",
              }}
            />
          ))}
        </div>

        {/* Face */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Face (none + glasses)
          </h3>
          <SpecimenRow label="face: none" person={{ ...BASE_ADULT, face: undefined }} />
          <SpecimenRow label="face: glasses" person={{ ...BASE_ADULT, face: "glasses" }} />
        </div>

        {/* Outfits */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Outfits ({OUTFITS.length})
          </h3>
          {OUTFITS.map((outfit) => (
            <SpecimenRow
              key={outfit}
              label={`outfit: ${outfit}`}
              person={{
                ...(outfit === "school-uniform" ? BASE_CHILD : BASE_ADULT),
                outfit,
                outfitColor: undefined,
              }}
            />
          ))}
        </div>

        {/* Uniform Colours */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            School Uniform Tokens ({TOKENS.length})
          </h3>
          {TOKENS.map((tok) => (
            <SpecimenRow
              key={tok}
              label={`school-uniform: ${tok}`}
              person={{ ...BASE_CHILD, outfit: "school-uniform", outfitColor: tok }}
            />
          ))}
        </div>

        {/* Props */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Props (none + {PROPS.length})
          </h3>
          <SpecimenRow label="prop: none" person={{ ...BASE_ADULT, prop: undefined }} />
          {PROPS.map((prop) => (
            <SpecimenRow
              key={prop}
              label={`prop: ${prop}`}
              person={{ ...BASE_ADULT, prop }}
            />
          ))}
        </div>

        {/* Poses */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Poses ({POSES.length})
          </h3>
          {POSES.map((pose) => (
            <SpecimenRow
              key={pose}
              label={`pose: ${pose}`}
              person={PEOPLE["conductor-seyi"]}
              pose={pose}
              mood={pose === "oops" ? "worried" : pose === "cheer" ? "happy" : "neutral"}
            />
          ))}
        </div>

        {/* Moods */}
        <div className="flex flex-col gap-3">
          <h3 className="font-mono text-sm font-bold uppercase bg-ink text-chalk px-2 py-1 w-fit">
            Moods ({MOODS.length})
          </h3>
          {MOODS.map((mood) => (
            <SpecimenRow
              key={mood}
              label={`mood: ${mood}`}
              person={BASE_ADULT}
              mood={mood}
            />
          ))}
        </div>
      </section>

      {/* 6. Geometry & Proportions Table for Sign-off */}
      <section className="flex flex-col gap-4 pb-8">
        <h2 className="font-display text-lg sm:text-2xl border-b-2 border-ink pb-1">
          6. Skeleton Proportions &amp; Pose Angles (for sign-off)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="overflow-x-auto border-2 border-ink bg-chalk">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-ink text-chalk">
                  <th className="p-2">metric</th>
                  <th className="p-2">adult</th>
                  <th className="p-2">child</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border-t border-ink">standing height</td>
                  <td className="p-2 border-t border-ink">{GEOMETRY.adult.totalHeight}</td>
                  <td className="p-2 border-t border-ink">{GEOMETRY.child.totalHeight}</td>
                </tr>
                <tr>
                  <td className="p-2 border-t border-ink">head H &times; W</td>
                  <td className="p-2 border-t border-ink">
                    {GEOMETRY.adult.headHeight} &times; {GEOMETRY.adult.headWidth}
                  </td>
                  <td className="p-2 border-t border-ink">
                    {GEOMETRY.child.headHeight} &times; {GEOMETRY.child.headWidth}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 border-t border-ink">head / height</td>
                  <td className="p-2 border-t border-ink">
                    {(GEOMETRY.adult.headRatio * 100).toFixed(1)}%
                  </td>
                  <td className="p-2 border-t border-ink">
                    {(GEOMETRY.child.headRatio * 100).toFixed(1)}%
                  </td>
                </tr>
                <tr>
                  <td className="p-2 border-t border-ink">torso W</td>
                  <td className="p-2 border-t border-ink">{GEOMETRY.adult.torsoWidth}</td>
                  <td className="p-2 border-t border-ink">{GEOMETRY.child.torsoWidth}</td>
                </tr>
                <tr>
                  <td className="p-2 border-t border-ink">arm / leg W</td>
                  <td className="p-2 border-t border-ink">
                    {GEOMETRY.adult.armWidth} / {GEOMETRY.adult.legWidth}
                  </td>
                  <td className="p-2 border-t border-ink">
                    {GEOMETRY.child.armWidth} / {GEOMETRY.child.legWidth}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto border-2 border-ink bg-chalk">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-ink text-chalk">
                  <th className="p-2">pose</th>
                  <th className="p-2">torsoY / deg</th>
                  <th className="p-2">armL / R</th>
                  <th className="p-2">legL / R</th>
                </tr>
              </thead>
              <tbody>
                {POSES.map((p) => {
                  const t = POSES_TABLE[p];
                  return (
                    <tr key={p} className="border-t border-ink">
                      <td className="p-2 font-bold">{p}</td>
                      <td className="p-2">
                        {t.torsoY} / {t.torsoDeg}&deg;
                      </td>
                      <td className="p-2">
                        {t.armLDeg}&deg; / {t.armRDeg}&deg;
                      </td>
                      <td className="p-2">
                        {t.legLDeg}&deg; / {t.legRDeg}&deg;
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
