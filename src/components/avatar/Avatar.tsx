// src/components/avatar/Avatar.tsx
// Flat vector SVG character renderer matching the CAST.md section 6 contract.
// Defaults to Motion spring transitions between poses and moods; pass `still`
// for static SVG rendering on dense sheets like /dev/parts.
"use client";

import { useEffect, type CSSProperties } from "react";
import {
  animate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { SPRINGS } from "@/config/motion";
import { browKey, lipKey, skinKey, v } from "@/config/palette";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  ArmPart,
  BrowsPart,
  EarsPart,
  EyesPart,
  FacePart,
  HairBackPart,
  HairFrontPart,
  HandPart,
  HeadPart,
  HeadwearPart,
  LegPart,
  MouthPart,
  NeckPart,
  OutfitBottomPart,
  OutfitTopPart,
  PropPart,
  ShadowPart,
  ShoePart,
  TorsoPart,
  type AvatarTransforms,
  type PartContext,
} from "./parts";
import { resolveAvatarSpec, type NamedPersonId } from "./people";
import {
  GEOMETRY,
  VIEWBOX,
  VIEWBOX_HEIGHT,
  VIEWBOX_WIDTH,
  type Mood,
  type PersonSpec,
  type Pose,
  type Size,
  type SizeGeometry,
} from "./pivots";
import { POSES_TABLE, type PoseTransform } from "./poses";
import {
  matToCss,
  mulMat,
  rotateAround,
  scaleAround,
  computePoseMatrices,
} from "./transforms";

export type AvatarCrop = "full" | "bust";

export type AvatarProps = (
  | { who: NamedPersonId | (string & {}); person?: never }
  | { person: PersonSpec; who?: never }
) & {
  pose?: Pose;
  mood?: Mood;
  height?: number;
  crop?: AvatarCrop;
  /** Disables Motion animations (used on /dev/parts for 400+ static swatches). */
  still?: boolean;
  className?: string;
};

/**
 * Returns the SVG viewBox and intrinsic dimensions for either the full 200x400
 * standing skeleton or a centred, square head-and-shoulders bust derived from
 * GEOMETRY[size] so headwear and hair never clip inside circular badges.
 */
export function getAvatarViewBox(
  size: Size,
  crop: AvatarCrop = "full",
): { viewBox: string; width: number; height: number } {
  if (crop === "full") {
    return {
      viewBox: VIEWBOX,
      width: VIEWBOX_WIDTH,
      height: VIEWBOX_HEIGHT,
    };
  }
  const geo = GEOMETRY[size];
  const boxSize = Math.round(geo.headHeight + 84);
  const minX = Math.round(geo.headCenter.x - boxSize / 2);
  const minY = Math.round(geo.headTopY - 36);
  return {
    viewBox: `${minX} ${minY} ${boxSize} ${boxSize}`,
    width: boxSize,
    height: boxSize,
  };
}

export function computeAvatarTransforms(
  geo: SizeGeometry,
  pose: PoseTransform,
): Record<keyof AvatarTransforms, string> {
  const m = computePoseMatrices(geo, pose);
  return {
    upperBody: matToCss(m.upperBody),
    torsoSquash: matToCss(m.torsoSquash),
    head: matToCss(m.head),
    armLUpper: matToCss(m.armLUpper),
    armLFore: matToCss(m.armLFore),
    armRUpper: matToCss(m.armRUpper),
    armRFore: matToCss(m.armRFore),
    legLUpper: matToCss(m.legLUpper),
    legLShin: matToCss(m.legLShin),
    legRUpper: matToCss(m.legRUpper),
    legRShin: matToCss(m.legRShin),
  };
}

function CharacterLayers({
  ctx,
  transforms,
  hideHandProp = false,
  bustOnly = false,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
  hideHandProp?: boolean;
  bustOnly?: boolean;
}) {
  const handsOver = Boolean(ctx.pose.handsAboveHead);
  const showProp = !hideHandProp || ctx.spec.prop === "school-bag";
  return (
    <>
      <HairBackPart ctx={ctx} transforms={transforms} />
      {!bustOnly && (
        <>
          <LegPart side="L" ctx={ctx} transforms={transforms} />
          <LegPart side="R" ctx={ctx} transforms={transforms} />
          <ShoePart side="L" ctx={ctx} transforms={transforms} />
          <ShoePart side="R" ctx={ctx} transforms={transforms} />
        </>
      )}
      <TorsoPart ctx={ctx} transforms={transforms} />
      {!bustOnly && <OutfitBottomPart ctx={ctx} transforms={transforms} />}
      <OutfitTopPart ctx={ctx} transforms={transforms} />
      <ArmPart side="L" ctx={ctx} transforms={transforms} />
      {!handsOver && <ArmPart side="R" ctx={ctx} transforms={transforms} />}
      {!bustOnly && (
        <>
          <HandPart side="L" ctx={ctx} transforms={transforms} />
          {!handsOver && <HandPart side="R" ctx={ctx} transforms={transforms} />}
        </>
      )}
      <NeckPart ctx={ctx} transforms={transforms} />
      <HeadPart ctx={ctx} transforms={transforms} />
      <EarsPart ctx={ctx} transforms={transforms} />
      <EyesPart ctx={ctx} transforms={transforms} />
      <BrowsPart ctx={ctx} transforms={transforms} />
      <MouthPart ctx={ctx} transforms={transforms} />
      <HairFrontPart ctx={ctx} transforms={transforms} />
      <HeadwearPart ctx={ctx} transforms={transforms} />
      <FacePart ctx={ctx} transforms={transforms} />
      {handsOver && <ArmPart side="R" ctx={ctx} transforms={transforms} />}
      {handsOver && <HandPart side="R" ctx={ctx} transforms={transforms} />}
      {showProp && (!bustOnly || ctx.spec.prop === "school-bag") && (
        <PropPart ctx={ctx} transforms={transforms} />
      )}
    </>
  );
}

function useSprungScalar(target: number, reduced: boolean): MotionValue<number> {
  const mv = useMotionValue(target);
  useEffect(() => {
    if (reduced) {
      mv.jump(target);
      return;
    }
    const ctrl = animate(mv, target, SPRINGS.pose);
    return () => ctrl.stop();
  }, [mv, target, reduced]);
  return mv;
}

function AvatarSvgShell({
  spec,
  pose,
  mood,
  height,
  crop,
  className,
  baseCtx,
  transforms,
}: {
  spec: PersonSpec;
  pose: Pose;
  mood: Mood;
  height: number;
  crop: AvatarCrop;
  className?: string;
  baseCtx: PartContext;
  transforms: AvatarTransforms;
}) {
  const vb = getAvatarViewBox(spec.size, crop);
  const width = Math.round((height * vb.width) / vb.height);
  const vars = {
    "--avatar-skin": v(skinKey(spec.skin)),
    "--avatar-brow": v(browKey(spec.skin)),
    "--avatar-lip": v(lipKey(spec.skin)),
  } as CSSProperties;
  const stickerCtx: PartContext = { ...baseCtx, stickerPass: true };
  const hideHandProp = crop === "bust" && pose !== "idle";

  return (
    <svg
      viewBox={vb.viewBox}
      width={width}
      height={height}
      role="img"
      aria-label={`${spec.name} (${pose}, ${mood})`}
      data-pose={pose}
      data-mood={mood}
      data-crop={crop}
      className={className}
      style={vars}
    >
      {crop === "full" && <ShadowPart ctx={baseCtx} />}
      <g data-layer="sticker-outline" aria-hidden="true">
        <CharacterLayers
          ctx={stickerCtx}
          transforms={transforms}
          hideHandProp={hideHandProp}
          bustOnly={crop === "bust"}
        />
      </g>
      <CharacterLayers
        ctx={baseCtx}
        transforms={transforms}
        hideHandProp={hideHandProp}
        bustOnly={crop === "bust"}
      />
    </svg>
  );
}

function StaticAvatar({
  spec,
  geo,
  pose,
  poseTransform,
  mood,
  height,
  crop,
  className,
}: {
  spec: PersonSpec;
  geo: SizeGeometry;
  pose: Pose;
  poseTransform: PoseTransform;
  mood: Mood;
  height: number;
  crop: AvatarCrop;
  className?: string;
}) {
  const transforms = computeAvatarTransforms(geo, poseTransform);
  const baseCtx: PartContext = { spec, geo, pose: poseTransform, mood, animated: false };
  return (
    <AvatarSvgShell
      spec={spec}
      pose={pose}
      mood={mood}
      height={height}
      crop={crop}
      className={className}
      baseCtx={baseCtx}
      transforms={transforms}
    />
  );
}

function AnimatedAvatar({
  spec,
  geo,
  pose,
  poseTransform,
  mood,
  height,
  crop,
  className,
}: {
  spec: PersonSpec;
  geo: SizeGeometry;
  pose: Pose;
  poseTransform: PoseTransform;
  mood: Mood;
  height: number;
  crop: AvatarCrop;
  className?: string;
}) {
  const reduced = !useMotionEnabled();
  const neckDeg = useSprungScalar(poseTransform.neckDeg, reduced);
  const headY = useSprungScalar(poseTransform.headY, reduced);
  const torsoDeg = useSprungScalar(poseTransform.torsoDeg, reduced);
  const torsoY = useSprungScalar(poseTransform.torsoY, reduced);
  const torsoScaleX = useSprungScalar(poseTransform.torsoScaleX, reduced);
  const torsoScaleY = useSprungScalar(poseTransform.torsoScaleY, reduced);
  const armLDeg = useSprungScalar(poseTransform.armLDeg, reduced);
  const elbowLDeg = useSprungScalar(poseTransform.elbowLDeg, reduced);
  const armRDeg = useSprungScalar(poseTransform.armRDeg, reduced);
  const elbowRDeg = useSprungScalar(poseTransform.elbowRDeg, reduced);
  const legLDeg = useSprungScalar(poseTransform.legLDeg, reduced);
  const kneeLDeg = useSprungScalar(poseTransform.kneeLDeg, reduced);
  const legRDeg = useSprungScalar(poseTransform.legRDeg, reduced);
  const kneeRDeg = useSprungScalar(poseTransform.kneeRDeg, reduced);

  // Subtle ambient breathing on `idle` when in-app motion is enabled.
  const breath = useMotionValue(0);
  useEffect(() => {
    if (reduced) {
      breath.jump(0);
      return;
    }
    if (pose !== "idle") {
      const ctrl = animate(breath, 0, SPRINGS.pose);
      return () => ctrl.stop();
    }
    const halfCycleSec = spec.size === "child" ? 1.15 : 1.35;
    let rafId = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const elapsedSec = (now - t0) / 1000;
      breath.set(0.5 - 0.5 * Math.cos((elapsedSec * Math.PI) / halfCycleSec));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [breath, pose, reduced, spec.size]);

  const hipY = (geo.hipL.y + geo.hipR.y) / 2;

  const upperBody = useTransform([torsoY, torsoDeg, breath], () => {
    const b = breath.get();
    return matToCss(
      mulMat(
        [1, 0, 0, 1, 0, torsoY.get() - 2.2 * b],
        rotateAround(torsoDeg.get(), 100, hipY),
      ),
    );
  });
  const torsoSquash = useTransform(
    [torsoY, torsoDeg, torsoScaleX, torsoScaleY, breath],
    () => {
      const b = breath.get();
      const ub = mulMat(
        [1, 0, 0, 1, 0, torsoY.get() - 2.2 * b],
        rotateAround(torsoDeg.get(), 100, hipY),
      );
      return matToCss(
        mulMat(
          ub,
          scaleAround(
            torsoScaleX.get() + 0.015 * b,
            torsoScaleY.get() + 0.016 * b,
            100,
            hipY,
          ),
        ),
      );
    },
  );
  const head = useTransform([torsoY, torsoDeg, headY, neckDeg, breath], () => {
    const b = breath.get();
    const ub = mulMat(
      [1, 0, 0, 1, 0, torsoY.get() - 2.2 * b],
      rotateAround(torsoDeg.get(), 100, hipY),
    );
    return matToCss(
      mulMat(
        mulMat(ub, [1, 0, 0, 1, 0, headY.get() - 0.8 * b]),
        rotateAround(neckDeg.get() - 1.2 * b, geo.neck.x, geo.neck.y),
      ),
    );
  });
  const armLUpper = useTransform([torsoY, torsoDeg, armLDeg, breath], () => {
    const b = breath.get();
    const ub = mulMat(
      [1, 0, 0, 1, 0, torsoY.get() - 2.2 * b],
      rotateAround(torsoDeg.get(), 100, hipY),
    );
    return matToCss(
      mulMat(ub, rotateAround(armLDeg.get() + 1.8 * b, geo.shoulderL.x, geo.shoulderL.y)),
    );
  });
  const armLFore = useTransform([torsoY, torsoDeg, armLDeg, elbowLDeg, breath], () => {
    const b = breath.get();
    const ub = mulMat(
      [1, 0, 0, 1, 0, torsoY.get() - 2.2 * b],
      rotateAround(torsoDeg.get(), 100, hipY),
    );
    const au = mulMat(
      ub,
      rotateAround(armLDeg.get() + 1.8 * b, geo.shoulderL.x, geo.shoulderL.y),
    );
    return matToCss(mulMat(au, rotateAround(elbowLDeg.get(), geo.elbowL.x, geo.elbowL.y)));
  });
  const armRUpper = useTransform([torsoY, torsoDeg, armRDeg, breath], () => {
    const b = breath.get();
    const ub = mulMat(
      [1, 0, 0, 1, 0, torsoY.get() - 2.2 * b],
      rotateAround(torsoDeg.get(), 100, hipY),
    );
    return matToCss(
      mulMat(ub, rotateAround(armRDeg.get() - 1.8 * b, geo.shoulderR.x, geo.shoulderR.y)),
    );
  });
  const armRFore = useTransform([torsoY, torsoDeg, armRDeg, elbowRDeg, breath], () => {
    const b = breath.get();
    const ub = mulMat(
      [1, 0, 0, 1, 0, torsoY.get() - 2.2 * b],
      rotateAround(torsoDeg.get(), 100, hipY),
    );
    const au = mulMat(
      ub,
      rotateAround(armRDeg.get() - 1.8 * b, geo.shoulderR.x, geo.shoulderR.y),
    );
    return matToCss(mulMat(au, rotateAround(elbowRDeg.get(), geo.elbowR.x, geo.elbowR.y)));
  });
  const legLUpper = useTransform([torsoY, legLDeg], () =>
    matToCss(
      mulMat(
        [1, 0, 0, 1, 0, torsoY.get()],
        rotateAround(legLDeg.get(), geo.hipL.x, geo.hipL.y),
      ),
    ),
  );
  const legLShin = useTransform([torsoY, legLDeg, kneeLDeg], () => {
    const lu = mulMat(
      [1, 0, 0, 1, 0, torsoY.get()],
      rotateAround(legLDeg.get(), geo.hipL.x, geo.hipL.y),
    );
    return matToCss(mulMat(lu, rotateAround(kneeLDeg.get(), geo.kneeL.x, geo.kneeL.y)));
  });
  const legRUpper = useTransform([torsoY, legRDeg], () =>
    matToCss(
      mulMat(
        [1, 0, 0, 1, 0, torsoY.get()],
        rotateAround(legRDeg.get(), geo.hipR.x, geo.hipR.y),
      ),
    ),
  );
  const legRShin = useTransform([torsoY, legRDeg, kneeRDeg], () => {
    const lu = mulMat(
      [1, 0, 0, 1, 0, torsoY.get()],
      rotateAround(legRDeg.get(), geo.hipR.x, geo.hipR.y),
    );
    return matToCss(mulMat(lu, rotateAround(kneeRDeg.get(), geo.kneeR.x, geo.kneeR.y)));
  });

  const transforms: AvatarTransforms = {
    upperBody,
    torsoSquash,
    head,
    armLUpper,
    armLFore,
    armRUpper,
    armRFore,
    legLUpper,
    legLShin,
    legRUpper,
    legRShin,
  };

  const baseCtx: PartContext = { spec, geo, pose: poseTransform, mood, animated: true };

  return (
    <AvatarSvgShell
      spec={spec}
      pose={pose}
      mood={mood}
      height={height}
      crop={crop}
      className={className}
      baseCtx={baseCtx}
      transforms={transforms}
    />
  );
}

export function Avatar({
  who,
  person,
  pose = "idle",
  mood = "neutral",
  height = 240,
  crop = "full",
  still = false,
  className,
}: AvatarProps) {
  const spec = resolveAvatarSpec(who, person);

  const geo = GEOMETRY[spec.size];
  const poseTransform = POSES_TABLE[pose];

  if (still) {
    return (
      <StaticAvatar
        spec={spec}
        geo={geo}
        pose={pose}
        poseTransform={poseTransform}
        mood={mood}
        height={height}
        crop={crop}
        className={className}
      />
    );
  }

  return (
    <AnimatedAvatar
      spec={spec}
      geo={geo}
      pose={pose}
      poseTransform={poseTransform}
      mood={mood}
      height={height}
      crop={crop}
      className={className}
    />
  );
}
