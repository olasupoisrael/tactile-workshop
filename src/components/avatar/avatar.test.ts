// src/components/avatar/avatar.test.ts
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Avatar, getAvatarViewBox } from "./Avatar";
import { AvatarBadge } from "./AvatarBadge";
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

  it("covers every option including Phase 4 Nigerian & STEM avatar parts", () => {
    expect(SIZES).toEqual(["child", "adult"]);
    expect(HAIRS).toEqual([
      "low-cut",
      "short-natural",
      "afro",
      "puffs",
      "cornrows",
      "braids",
      "locs",
      "bald",
    ]);
    expect(HEADWEARS).toEqual([
      "cap",
      "headtie",
      "hijab",
      "hard-hat",
      "fila",
      "nurse-cap",
    ]);
    expect(FACES).toEqual(["glasses"]);
    expect(OUTFITS).toEqual([
      "school-uniform",
      "football-jersey",
      "ankara-wrap",
      "kaftan",
      "agbada",
      "lab-coat",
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
      "tape-measure",
      "stethoscope",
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

describe("bust crop and AvatarBadge circular framing", () => {
  it("keeps full viewBox 0 0 200 400 and switches bust viewBox by child vs adult size", () => {
    expect(getAvatarViewBox("adult", "full").viewBox).toBe("0 0 200 400");
    expect(getAvatarViewBox("child", "full").viewBox).toBe("0 0 200 400");

    const adultBust = getAvatarViewBox("adult", "bust");
    const childBust = getAvatarViewBox("child", "bust");

    expect(adultBust.width).toBe(adultBust.height);
    expect(childBust.width).toBe(childBust.height);
    expect(adultBust.viewBox).not.toBe(VIEWBOX);
    expect(childBust.viewBox).not.toBe(VIEWBOX);
    expect(childBust.viewBox).not.toBe(adultBust.viewBox);

    const adultHtml = renderToStaticMarkup(
      createElement(Avatar, { who: "conductor-seyi", crop: "bust", still: true }),
    );
    expect(adultHtml).toContain(`viewBox="${adultBust.viewBox}"`);
    expect(adultHtml).toContain('data-crop="bust"');

    const childHtml = renderToStaticMarkup(
      createElement(Avatar, { person: DEFAULT_PUPIL, crop: "bust", still: true }),
    );
    expect(childHtml).toContain(`viewBox="${childBust.viewBox}"`);
    expect(childHtml).toContain('data-crop="bust"');

    const fullHtml = renderToStaticMarkup(
      createElement(Avatar, { who: "conductor-seyi", still: true }),
    );
    expect(fullHtml).toContain('viewBox="0 0 200 400"');
    expect(fullHtml).toContain('data-crop="full"');
  });

  it("keeps afro, headtie, hard-hat, cap, and hijab points strictly inside the circle for child and adult", () => {
    for (const size of SIZES) {
      const geo = GEOMETRY[size];
      const vb = getAvatarViewBox(size, "bust");
      const [minX, minY, boxW, boxH] = vb.viewBox.split(" ").map(Number) as [
        number,
        number,
        number,
        number,
      ];
      expect(boxW).toBe(boxH);
      const centerX = minX + boxW / 2;
      const centerY = minY + boxH / 2;
      const radius = boxW / 2;
      const rx = geo.headWidth / 2;
      const top = geo.headTopY;

      const criticalPoints: readonly [string, number, number][] = [
        ["afro-top-with-sticker", geo.headCenter.x, top - 26],
        ["afro-side-left", geo.headCenter.x - 56, geo.headCenter.y - 4],
        ["afro-side-right", geo.headCenter.x + 56, geo.headCenter.y - 4],
        ["puffs-left-outer", geo.headCenter.x - 46, top - 12],
        ["puffs-right-outer", geo.headCenter.x + 46, top - 12],
        ["headtie-crown-left", geo.headCenter.x - rx - 10, top - 16],
        ["headtie-knot-left", geo.headCenter.x - rx - 20, top + 10],
        ["headtie-crown-right", geo.headCenter.x + rx + 12, top - 13],
        ["fila-peak-right", geo.headCenter.x + rx + 6, top - 8],
        ["nurse-cap-top", geo.headCenter.x, top - 16],
        ["hard-hat-brim-right", geo.headCenter.x + rx + 23, top + 21],
        ["cap-visor-right", geo.headCenter.x + rx + 21, top + 23],
        ["hijab-top", geo.headCenter.x, top - 16],
      ];

      for (const [label, px, py] of criticalPoints) {
        const d = Math.hypot(px - centerX, py - centerY);
        expect(d, `${size} ${label} distance ${d} >= radius ${radius}`).toBeLessThan(radius);
      }
    }
  });

  it("renders AvatarBadge for all named people and child/adult pupils without clipping raised arms", () => {
    for (const [id, spec] of Object.entries(PEOPLE)) {
      const vb = getAvatarViewBox(spec.size, "bust");
      const html = renderToStaticMarkup(
        createElement(AvatarBadge, { who: id, size: 48, still: true }),
      );
      expect(html).toContain("rounded-full overflow-hidden");
      expect(html).toContain(`viewBox="${vb.viewBox}"`);
      expect(html).toContain('data-mood="happy"');
      expect(html).toContain('data-pose="idle"');
    }

    const childBadge = renderToStaticMarkup(
      createElement(AvatarBadge, {
        person: DEFAULT_PUPIL,
        size: 64,
        ring: "danfo",
        bg: "adire",
        still: true,
      }),
    );
    expect(childBadge).toContain(`viewBox="${getAvatarViewBox("child", "bust").viewBox}"`);
    expect(childBadge).toContain("border-danfo");
    expect(childBadge).toContain("bg-adire");

    const adultPupilBadge = renderToStaticMarkup(
      createElement(AvatarBadge, {
        person: { ...DEFAULT_PUPIL, id: "pupil-adult", size: "adult" },
        size: 64,
        pose: "cheer",
        still: true,
      }),
    );
    expect(adultPupilBadge).toContain(`viewBox="${getAvatarViewBox("adult", "bust").viewBox}"`);
    expect(adultPupilBadge).toContain('data-pose="idle"');
  });
});
