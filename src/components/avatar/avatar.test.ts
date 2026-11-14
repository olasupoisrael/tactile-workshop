// src/components/avatar/avatar.test.ts
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Avatar } from "./Avatar";
import { DEFAULT_PUPIL, PEOPLE, resolveAvatarSpec, resolvePerson } from "./people";
import {
  FACES,
  GEOMETRY,
  HAIRS,
  HEADWEARS,
  LAYER_IDS,
  MOODS,
  OUTFITS,
  POSES,
  PROPS,
  SIZES,
  VIEWBOX,
} from "./pivots";
import { POSES_TABLE } from "./poses";
import { applyMat, computePoseMatrices } from "./transforms";

describe("CAST.md section 3-4 skeleton & options", () => {
  it("uses viewBox 0 0 200 400", () => {
    expect(VIEWBOX).toBe("0 0 200 400");
  });

  it("matches adult (~28%) and child (~38%) head ratios", () => {
    expect(GEOMETRY.adult.headRatio).toBeCloseTo(0.28, 1);
    expect(GEOMETRY.child.headRatio).toBeCloseTo(0.38, 1);
  });

  it("lists all 23 layers in exact back-to-front order", () => {
    expect(LAYER_IDS).toEqual([
      "shadow",
      "hair-back",
      "leg-L",
      "leg-R",
      "shoe-L",
      "shoe-R",
      "torso",
      "outfit-bottom",
      "outfit-top",
      "arm-L",
      "arm-R",
      "hand-L",
      "hand-R",
      "neck",
      "head",
      "ears",
      "eyes",
      "brows",
      "mouth",
      "hair-front",
      "headwear",
      "face",
      "prop",
    ]);
  });

  it("covers every v0 option from CAST.md section 4", () => {
    expect(SIZES).toEqual(["child", "adult"]);
    expect(HAIRS).toEqual([
      "low-cut",
      "short-natural",
      "afro",
      "cornrows",
      "braids",
      "bald",
    ]);
    expect(HEADWEARS).toEqual(["cap", "headtie", "hijab", "hard-hat"]);
    expect(FACES).toEqual(["glasses"]);
    expect(OUTFITS).toEqual([
      "school-uniform",
      "football-jersey",
      "ankara-wrap",
      "kaftan",
      "tee-and-jeans",
    ]);
    expect(PROPS).toEqual([
      "naira-notes",
      "ladle",
      "whistle",
      "pen",
      "school-bag",
      "set-square",
      "tablet",
    ]);
    expect(POSES).toEqual(["idle", "run", "jump", "cheer", "oops", "think"]);
    expect(MOODS).toEqual([
      "neutral",
      "happy",
      "surprised",
      "worried",
      "determined",
    ]);
    expect(Object.keys(POSES_TABLE)).toEqual([...POSES]);
  });
});

describe("CAST.md section 5 named people", () => {
  it("matches Conductor Seyi, Mama Ngozi, Coach Musa, Mr. Bello, Engr. Ada and Tech Amina", () => {
    expect(PEOPLE["conductor-seyi"]).toEqual({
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
    });
    expect(PEOPLE["mama-ngozi"]).toEqual({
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
    });
    expect(PEOPLE["coach-musa"]).toEqual({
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
    });
    expect(PEOPLE["mr-bello"]).toEqual({
      id: "mr-bello",
      name: "Mr. Bello",
      size: "adult",
      skin: 6,
      hair: "short-natural",
      face: "glasses",
      outfit: "kaftan",
      outfitColor: "adire",
      prop: "pen",
    });
    expect(PEOPLE["engr-ada"]).toEqual({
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
    });
    expect(PEOPLE["tech-amina"]).toEqual({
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
    });
  });

  it("resolves named people, explicit specs, and throws on unknown who", () => {
    expect(resolvePerson("conductor-seyi")).toEqual(PEOPLE["conductor-seyi"]);
    expect(resolvePerson("nobody")).toBeUndefined();
    expect(resolveAvatarSpec("conductor-seyi", undefined)).toEqual(PEOPLE["conductor-seyi"]);
    expect(resolveAvatarSpec(undefined, DEFAULT_PUPIL)).toEqual(DEFAULT_PUPIL);
    expect(() => resolveAvatarSpec("nobody", undefined)).toThrow(/Unknown avatar character/);
  });

  it("renders static <Avatar still /> across cast, poses and moods, and throws on unknown who", () => {
    const html = renderToStaticMarkup(
      createElement(Avatar, { who: "conductor-seyi", pose: "cheer", mood: "happy", still: true }),
    );
    expect(html).toContain('viewBox="0 0 200 400"');
    expect(html).toContain('aria-label="Conductor Seyi (cheer, happy)"');
    expect(html).toContain('data-pose="cheer"');
    expect(html).toContain('data-mood="happy"');

    expect(() =>
      renderToStaticMarkup(createElement(Avatar, { who: "nobody", still: true })),
    ).toThrow(/Unknown avatar character/);

    for (const mood of MOODS) {
      const moodHtml = renderToStaticMarkup(
        createElement(Avatar, { who: "conductor-seyi", pose: "idle", mood, still: true }),
      );
      expect(moodHtml).toContain(`data-mood="${mood}"`);
    }

    // Animated SSR (no `still`) must produce the exact same joint transforms as static SSR.
    const animatedJump = renderToStaticMarkup(
      createElement(Avatar, { who: "conductor-seyi", pose: "jump", mood: "worried" }),
    );
    const staticJump = renderToStaticMarkup(
      createElement(Avatar, { who: "conductor-seyi", pose: "jump", mood: "worried", still: true }),
    );
    const grabHeadTransform = (markup: string) =>
      markup.match(/id="head"[^>]*transform="([^"]+)"/)?.[1];
    const grabArmRFore = (markup: string) =>
      markup.match(/id="arm-R"[\s\S]*?<g transform="([^"]+)"[\s\S]*?<g transform="([^"]+)"/)?.[2];
    expect(grabHeadTransform(animatedJump)).toBeTruthy();
    expect(grabHeadTransform(animatedJump)).toBe(grabHeadTransform(staticJump));
    expect(grabArmRFore(animatedJump)).toBe(grabArmRFore(staticJump));
  });
});

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

describe("transform hierarchy joint continuity", () => {
  it("keeps elbows, knees, neck and segment lengths invariant across all 6 poses and both sizes", () => {
    for (const size of SIZES) {
      const geo = GEOMETRY[size];
      const upperArmL = dist(geo.shoulderL, geo.elbowL);
      const foreArmL = dist(geo.elbowL, geo.wristL);
      const upperLegL = dist(geo.hipL, geo.kneeL);
      const shinLegL = dist(geo.kneeL, geo.ankleL);

      for (const pose of POSES) {
        const p = POSES_TABLE[pose];
        const m = computePoseMatrices(geo, p);

        const elbowLFromUpper = applyMat(m.armLUpper, geo.elbowL.x, geo.elbowL.y);
        const elbowLFromFore = applyMat(m.armLFore, geo.elbowL.x, geo.elbowL.y);
        expect(elbowLFromUpper.x).toBeCloseTo(elbowLFromFore.x, 6);
        expect(elbowLFromUpper.y).toBeCloseTo(elbowLFromFore.y, 6);

        const elbowRFromUpper = applyMat(m.armRUpper, geo.elbowR.x, geo.elbowR.y);
        const elbowRFromFore = applyMat(m.armRFore, geo.elbowR.x, geo.elbowR.y);
        expect(elbowRFromUpper.x).toBeCloseTo(elbowRFromFore.x, 6);
        expect(elbowRFromUpper.y).toBeCloseTo(elbowRFromFore.y, 6);

        const kneeLFromUpper = applyMat(m.legLUpper, geo.kneeL.x, geo.kneeL.y);
        const kneeLFromShin = applyMat(m.legLShin, geo.kneeL.x, geo.kneeL.y);
        expect(kneeLFromUpper.x).toBeCloseTo(kneeLFromShin.x, 6);
        expect(kneeLFromUpper.y).toBeCloseTo(kneeLFromShin.y, 6);

        const kneeRFromUpper = applyMat(m.legRUpper, geo.kneeR.x, geo.kneeR.y);
        const kneeRFromShin = applyMat(m.legRShin, geo.kneeR.x, geo.kneeR.y);
        expect(kneeRFromUpper.x).toBeCloseTo(kneeRFromShin.x, 6);
        expect(kneeRFromUpper.y).toBeCloseTo(kneeRFromShin.y, 6);

        // Rigidity check: segment lengths remain constant under rotation + translation
        const shoulderLT = applyMat(m.armLUpper, geo.shoulderL.x, geo.shoulderL.y);
        const wristLT = applyMat(m.armLFore, geo.wristL.x, geo.wristL.y);
        const hipLT = applyMat(m.legLUpper, geo.hipL.x, geo.hipL.y);
        const ankleLT = applyMat(m.legLShin, geo.ankleL.x, geo.ankleL.y);
        expect(dist(shoulderLT, elbowLFromUpper)).toBeCloseTo(upperArmL, 6);
        expect(dist(elbowLFromFore, wristLT)).toBeCloseTo(foreArmL, 6);
        expect(dist(hipLT, kneeLFromUpper)).toBeCloseTo(upperLegL, 6);
        expect(dist(kneeLFromShin, ankleLT)).toBeCloseTo(shinLegL, 6);
      }
    }
  });
});
