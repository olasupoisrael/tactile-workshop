// src/components/avatar/parts/OutfitParts.tsx
// All five outfits from CAST.md section 4, built so each silhouette reads at 48 px.

import { v, type Token } from "@/config/palette";
import { STROKE } from "../pivots";
import { sleeveFraction } from "./BodyParts";
import { PoseGroup } from "./PoseGroup";
import type { AvatarTransforms, PartContext } from "./types";

function outfitStyle(fill: string, stickerPass?: boolean) {
  if (stickerPass) {
    return {
      fill: v("chalk"),
      stroke: v("chalk"),
      strokeWidth: STROKE.stickerUnderInk,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };
  }
  return {
    fill,
    stroke: v("ink"),
    strokeWidth: STROKE.ink,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

function defaultOutfitToken(outfit: PartContext["spec"]["outfit"]): Token {
  switch (outfit) {
    case "school-uniform":
      return "adire";
    case "football-jersey":
      return "leaf";
    case "ankara-wrap":
      return "laterite";
    case "kaftan":
      return "adire";
    case "agbada":
      return "adire";
    case "lab-coat":
      return "leaf";
    case "tee-and-jeans":
      return "adire";
  }
}

export function OutfitBottomPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { spec, geo, stickerPass } = ctx;
  const id = stickerPass ? undefined : "outfit-bottom";
  const colorToken = spec.outfitColor ?? defaultOutfitToken(spec.outfit);
  const color = v(colorToken);
  const legW = geo.legWidth + 6;
  const hipL = geo.hipL;
  const hipR = geo.hipR;
  const kneeL = geo.kneeL;
  const kneeR = geo.kneeR;
  const ankleL = geo.ankleL;
  const ankleR = geo.ankleR;

  if (spec.outfit === "ankara-wrap") {
    // Nigerian iro wrapper skirt with diagonal waist wrap drape & geometric ankara motifs (ankara.jpg ref).
    const topY = geo.torsoBottomY - 12;
    const botY = ankleL.y - 4;
    const hw = geo.torsoWidth / 2 + 4;
    const bw = hw + 8;
    const skirtPath = `M ${100 - hw} ${topY} L ${100 + hw} ${topY} L ${100 + bw} ${botY} L ${100 - bw} ${botY} Z`;
    const motifY = topY + (botY - topY) * 0.56;
    const trimAccent = v(colorToken === "danfo" ? "adire" : "danfo");

    return (
      <PoseGroup id={id} transform={transforms.torsoSquash}>
        <path d={skirtPath} {...outfitStyle(color, stickerPass)} />
        {!stickerPass && (
          <g>
            {/* Tied iro waist band */}
            <rect
              x={100 - hw + 2}
              y={topY + 2}
              width={hw * 2 - 4}
              height={11}
              fill={trimAccent}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            {/* Diagonal wrapper overlap seam */}
            <path
              d={`M ${100 - hw + 2} ${topY + 13} Q ${100 + 2} ${topY + 30} ${100 + bw - 3} ${topY + 46}`}
              fill="none"
              stroke={v("ink")}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path
              d={`M ${100 - hw + 2} ${topY + 20} Q ${100} ${topY + 36} ${100 + bw - 4} ${topY + 52}`}
              fill="none"
              stroke={trimAccent}
              strokeWidth={4}
              strokeLinecap="round"
            />
            {/* Repeating geometric wax-print medallions */}
            <circle
              cx={100 - 15}
              cy={motifY}
              r={10}
              fill={trimAccent}
              stroke={v("ink")}
              strokeWidth={2.4}
            />
            <circle cx={100 - 15} cy={motifY} r={4} fill={v("chalk")} stroke={v("ink")} strokeWidth={1.8} />
            <circle
              cx={100 + 15}
              cy={motifY + 6}
              r={10}
              fill={v("chalk")}
              stroke={v("ink")}
              strokeWidth={2.4}
            />
            <circle cx={100 + 15} cy={motifY + 6} r={4} fill={trimAccent} stroke={v("ink")} strokeWidth={1.8} />
            {/* Contrast lower hem border */}
            <rect
              x={100 - bw + 3}
              y={botY - 14}
              width={bw * 2 - 6}
              height={9}
              fill={trimAccent}
              stroke={v("ink")}
              strokeWidth={2.2}
            />
          </g>
        )}
      </PoseGroup>
    );
  }

  if (spec.outfit === "football-jersey") {
    // Athletic shorts + knee-high striped football socks.
    const shortColor = colorToken === "ink" ? v("adire") : v("ink");
    const stripeColor = colorToken === "chalk" ? v("danfo") : v("chalk");
    const shortEndL = kneeL.y - 8;
    const shortEndR = kneeR.y - 8;
    const sockTop = kneeL.y + 8;

    return (
      <g id={id}>
        <PoseGroup transform={transforms.legLUpper}>
          <rect
            x={hipL.x - legW / 2}
            y={hipL.y - 8}
            width={legW}
            height={shortEndL - hipL.y + 8}
            rx={4}
            {...outfitStyle(shortColor, stickerPass)}
          />
          {!stickerPass && (
            <line
              x1={hipL.x - legW / 2 + 4}
              y1={hipL.y - 4}
              x2={hipL.x - legW / 2 + 4}
              y2={shortEndL - 4}
              stroke={stripeColor}
              strokeWidth={3.5}
            />
          )}
        </PoseGroup>
        <PoseGroup transform={transforms.legRUpper}>
          <rect
            x={hipR.x - legW / 2}
            y={hipR.y - 8}
            width={legW}
            height={shortEndR - hipR.y + 8}
            rx={4}
            {...outfitStyle(shortColor, stickerPass)}
          />
          {!stickerPass && (
            <line
              x1={hipR.x + legW / 2 - 4}
              y1={hipR.y - 4}
              x2={hipR.x + legW / 2 - 4}
              y2={shortEndR - 4}
              stroke={stripeColor}
              strokeWidth={3.5}
            />
          )}
        </PoseGroup>
        {!stickerPass && (
          <>
            <PoseGroup transform={transforms.legLShin}>
              <rect
                x={ankleL.x - (geo.legWidth * 0.9) / 2}
                y={sockTop}
                width={geo.legWidth * 0.9}
                height={ankleL.y - sockTop}
                fill={v("chalk")}
                stroke={v("ink")}
                strokeWidth={3}
              />
              <line
                x1={ankleL.x - (geo.legWidth * 0.9) / 2 + 1}
                y1={sockTop + 5}
                x2={ankleL.x + (geo.legWidth * 0.9) / 2 - 1}
                y2={sockTop + 5}
                stroke={color}
                strokeWidth={6}
              />
            </PoseGroup>
            <PoseGroup transform={transforms.legRShin}>
              <rect
                x={ankleR.x - (geo.legWidth * 0.9) / 2}
                y={sockTop}
                width={geo.legWidth * 0.9}
                height={ankleR.y - sockTop}
                fill={v("chalk")}
                stroke={v("ink")}
                strokeWidth={3}
              />
              <line
                x1={ankleR.x - (geo.legWidth * 0.9) / 2 + 1}
                y1={sockTop + 5}
                x2={ankleR.x + (geo.legWidth * 0.9) / 2 - 1}
                y2={sockTop + 5}
                stroke={color}
                strokeWidth={6}
              />
            </PoseGroup>
          </>
        )}
      </g>
    );
  }

  if (spec.outfit === "school-uniform") {
    // Pleated knee-length skirt (girl) or tailored shorts (boy) + high white socks on shins.
    const shortEnd = kneeL.y - 4;
    const sockTop = kneeL.y + 18;
    const skirtTopY = geo.torsoBottomY - 11;
    const skirtBotY = kneeL.y - 1;
    const skirtHw = geo.torsoWidth / 2 + 2.5;
    const skirtBw = skirtHw + 11.5;
    const skirtPath = `M ${100 - skirtHw} ${skirtTopY} L ${100 + skirtHw} ${skirtTopY} L ${100 + skirtBw} ${skirtBotY} L ${100 - skirtBw} ${skirtBotY} Z`;
    const pleatInk = colorToken === "ink" ? v("chalk") : v("ink");

    return (
      <g id={id}>
        {spec.gender === "girl" ? (
          <PoseGroup transform={transforms.torsoSquash}>
            <path d={skirtPath} {...outfitStyle(color, stickerPass)} />
            {!stickerPass && (
              <g>
                <rect
                  x={100 - skirtHw + 1.5}
                  y={skirtTopY + 1.5}
                  width={skirtHw * 2 - 3}
                  height={8}
                  fill={color}
                  stroke={pleatInk}
                  strokeWidth={2.2}
                />
                <path
                  d={`M ${100 - 11} ${skirtTopY + 10} L ${100 - 15} ${skirtBotY - 2} M 100 ${skirtTopY + 10} L 100 ${skirtBotY - 2} M ${100 + 11} ${skirtTopY + 10} L ${100 + 15} ${skirtBotY - 2}`}
                  fill="none"
                  stroke={pleatInk}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
              </g>
            )}
          </PoseGroup>
        ) : (
          <>
            <PoseGroup transform={transforms.legLUpper}>
              <rect
                x={hipL.x - legW / 2}
                y={hipL.y - 10}
                width={legW}
                height={shortEnd - hipL.y + 10}
                rx={4}
                {...outfitStyle(color, stickerPass)}
              />
            </PoseGroup>
            <PoseGroup transform={transforms.legRUpper}>
              <rect
                x={hipR.x - legW / 2}
                y={hipR.y - 10}
                width={legW}
                height={shortEnd - hipR.y + 10}
                rx={4}
                {...outfitStyle(color, stickerPass)}
              />
            </PoseGroup>
          </>
        )}
        {!stickerPass && (
          <>
            <PoseGroup transform={transforms.legLShin}>
              <rect
                x={ankleL.x - (geo.legWidth * 0.9) / 2}
                y={sockTop}
                width={geo.legWidth * 0.9}
                height={ankleL.y - sockTop}
                fill={v("chalk")}
                stroke={v("ink")}
                strokeWidth={3}
              />
            </PoseGroup>
            <PoseGroup transform={transforms.legRShin}>
              <rect
                x={ankleR.x - (geo.legWidth * 0.9) / 2}
                y={sockTop}
                width={geo.legWidth * 0.9}
                height={ankleR.y - sockTop}
                fill={v("chalk")}
                stroke={v("ink")}
                strokeWidth={3}
              />
            </PoseGroup>
          </>
        )}
      </g>
    );
  }

  // Full trousers for kaftan, agbada, lab-coat, and tee-and-jeans.
  const pantColor =
    spec.outfit === "kaftan" || spec.outfit === "agbada"
      ? color
      : spec.outfit === "lab-coat"
        ? v("adire")
        : colorToken === "adire"
          ? v("ink")
          : v("adire");

  return (
    <g id={id}>
      <PoseGroup transform={transforms.legLUpper}>
        <rect
          x={hipL.x - legW / 2}
          y={hipL.y - 8}
          width={legW}
          height={kneeL.y - hipL.y + 14}
          rx={6}
          {...outfitStyle(pantColor, stickerPass)}
        />
      </PoseGroup>
      <PoseGroup transform={transforms.legLShin}>
        <rect
          x={kneeL.x - legW / 2 + 1}
          y={kneeL.y - 4}
          width={legW - 2}
          height={ankleL.y - kneeL.y + 4}
          rx={5}
          {...outfitStyle(pantColor, stickerPass)}
        />
      </PoseGroup>
      <PoseGroup transform={transforms.legRUpper}>
        <rect
          x={hipR.x - legW / 2}
          y={hipR.y - 8}
          width={legW}
          height={kneeR.y - hipR.y + 14}
          rx={6}
          {...outfitStyle(pantColor, stickerPass)}
        />
      </PoseGroup>
      <PoseGroup transform={transforms.legRShin}>
        <rect
          x={kneeR.x - legW / 2 + 1}
          y={kneeR.y - 4}
          width={legW - 2}
          height={ankleR.y - kneeR.y + 4}
          rx={5}
          {...outfitStyle(pantColor, stickerPass)}
        />
      </PoseGroup>
    </g>
  );
}

export function OutfitTopPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { spec, geo, stickerPass } = ctx;
  const id = stickerPass ? undefined : "outfit-top";
  const colorToken = spec.outfitColor ?? defaultOutfitToken(spec.outfit);
  const color = v(colorToken);
  const top = geo.torsoTopY - 2;
  const bot = geo.torsoBottomY + 4;
  const hw = geo.torsoWidth / 2 + 2;

  const shirtFill =
    spec.outfit === "school-uniform" || spec.outfit === "lab-coat"
      ? v("chalk")
      : color;
  const tunicBottom =
    spec.outfit === "kaftan" || spec.outfit === "agbada"
      ? geo.kneeL.y + 8
      : spec.outfit === "lab-coat"
        ? geo.kneeL.y - 2
        : bot;
  const flare =
    spec.outfit === "agbada"
      ? 10
      : spec.outfit === "kaftan" || spec.outfit === "lab-coat"
        ? 4
        : spec.outfit === "ankara-wrap"
          ? 4
          : 0;

  // Natural collar-to-shoulder slope matching BodyParts TorsoPart.
  const torsoPath = `M ${100 - 14} ${top} L ${100 + 14} ${top} Q ${100 + hw} ${top + 2} ${100 + hw} ${top + 13} L ${100 + hw + flare} ${tunicBottom} L ${100 - hw - flare} ${tunicBottom} L ${100 - hw} ${top + 13} Q ${100 - hw} ${top + 2} ${100 - 14} ${top} Z`;

  const sleeveLen = sleeveFraction(spec.outfit);
  const slL = geo.shoulderL;
  const elL = geo.elbowL;
  const slR = geo.shoulderR;
  const elR = geo.elbowR;
  const sw = geo.armWidth / 2 + 2.5;

  const sleeveEndL = {
    x: slL.x + (elL.x - slL.x) * sleeveLen,
    y: slL.y + (elL.y - slL.y) * sleeveLen,
  };
  const sleeveEndR = {
    x: slR.x + (elR.x - slR.x) * sleeveLen,
    y: slR.y + (elR.y - slR.y) * sleeveLen,
  };
  const angleL = (Math.atan2(elL.y - slL.y, elL.x - slL.x) * 180) / Math.PI - 90;
  const angleR = (Math.atan2(elR.y - slR.y, elR.x - slR.x) * 180) / Math.PI - 90;
  const sleeveDistL = Math.hypot(sleeveEndL.x - slL.x, sleeveEndL.y - slL.y);
  const sleeveDistR = Math.hypot(sleeveEndR.x - slR.x, sleeveEndR.y - slR.y);
  const accentGold = colorToken === "danfo" ? v("chalk") : v("danfo");

  return (
    <g id={id}>
      {/* Main garment over torso */}
      <PoseGroup transform={transforms.torsoSquash}>
        <path d={torsoPath} {...outfitStyle(shirtFill, stickerPass)} />

        {!stickerPass && spec.outfit === "school-uniform" && (
          <g>
            {/* Neat pointed uniform collar + slim tapered tie + pocket crest */}
            <polygon
              points={`88,${top + 1} 100,${top + 13} 91,${top + 17}`}
              fill={v("chalk")}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <polygon
              points={`112,${top + 1} 100,${top + 13} 109,${top + 17}`}
              fill={v("chalk")}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <polygon
              points={`97,${top + 12} 103,${top + 12} 104,${top + 42} 100,${top + 49} 96,${top + 42}`}
              fill={colorToken === "chalk" ? v("adire") : color}
              stroke={v("ink")}
              strokeWidth={2.4}
            />
            <rect
              x={109}
              y={top + 26}
              width={11}
              height={12}
              fill={v("chalk")}
              stroke={v("ink")}
              strokeWidth={2}
            />
          </g>
        )}

        {!stickerPass && spec.outfit === "football-jersey" && (
          <g>
            {/* Athletic V-neck + center jersey sash + left chest crest */}
            <rect
              x={94}
              y={top + 2}
              width={12}
              height={bot - top - 6}
              fill={colorToken === "chalk" ? v("leaf") : v("chalk")}
            />
            <path
              d={`M 86 ${top + 2} L 100 ${top + 20} L 114 ${top + 2}`}
              fill="none"
              stroke={v("danfo")}
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x={109}
              y={top + 22}
              width={10}
              height={12}
              rx={3}
              fill={v("danfo")}
              stroke={v("ink")}
              strokeWidth={2}
            />
          </g>
        )}

        {!stickerPass && spec.outfit === "ankara-wrap" && (
          <g>
            {/* Relaxed Nigerian buba boat neckline + geometric sash medallion */}
            <path
              d={`M 85 ${top + 3} Q 100 ${top + 18} 115 ${top + 3}`}
              fill="none"
              stroke={accentGold}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            <polygon
              points={`100,${top + 24} 112,${top + 36} 100,${top + 48} 88,${top + 36}`}
              fill={accentGold}
              stroke={v("ink")}
              strokeWidth={2.6}
            />
            <circle cx={100} cy={top + 36} r={4} fill={v("ink")} />
          </g>
        )}

        {!stickerPass && spec.outfit === "kaftan" && (
          <g>
            {/* Nigerian Senator / Kaftan: mandarin collar, tailored placket, pocket trim & hem slit */}
            <rect
              x={90}
              y={top - 3}
              width={20}
              height={7}
              rx={2}
              fill={color}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <rect
              x={95}
              y={top + 4}
              width={10}
              height={spec.size === "adult" ? 64 : 46}
              fill={accentGold}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <line
              x1={100}
              y1={top + 8}
              x2={100}
              y2={top + (spec.size === "adult" ? 62 : 44)}
              stroke={v("ink")}
              strokeWidth={2.2}
            />
            <line
              x1={110}
              y1={top + 28}
              x2={122}
              y2={top + 28}
              stroke={accentGold}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <line
              x1={100 - hw - 1}
              y1={tunicBottom - 6}
              x2={100 + hw + 1}
              y2={tunicBottom - 6}
              stroke={accentGold}
              strokeWidth={3.2}
            />
          </g>
        )}

        {!stickerPass && spec.outfit === "agbada" && (
          <g>
            {/* Iconic Nigerian Agbada: grand embroidered V-placket, twin chest diamonds & hem border */}
            <path
              d={`M 84 ${top + 2} L 100 ${top + 24} L 116 ${top + 2}`}
              fill="none"
              stroke={accentGold}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x={95}
              y={top + 20}
              width={10}
              height={spec.size === "adult" ? 66 : 48}
              fill={accentGold}
              stroke={v("ink")}
              strokeWidth={2.4}
            />
            <polygon
              points={`84,${top + 38} 91,${top + 48} 84,${top + 58} 77,${top + 48}`}
              fill={accentGold}
              stroke={v("ink")}
              strokeWidth={2}
            />
            <polygon
              points={`116,${top + 38} 123,${top + 48} 116,${top + 58} 109,${top + 48}`}
              fill={accentGold}
              stroke={v("ink")}
              strokeWidth={2}
            />
            <line
              x1={100 - hw - flare + 3}
              y1={tunicBottom - 8}
              x2={100 + hw + flare - 3}
              y2={tunicBottom - 8}
              stroke={accentGold}
              strokeWidth={4.5}
            />
          </g>
        )}

        {!stickerPass && spec.outfit === "lab-coat" && (
          <g>
            {/* Medical / STEM white coat over coloured inner top, lapels, buttons & ID clip */}
            <polygon
              points={`88,${top + 1} 112,${top + 1} 100,${top + 32}`}
              fill={colorToken === "chalk" ? v("leaf") : color}
              stroke={v("ink")}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <line
              x1={100}
              y1={top + 32}
              x2={100}
              y2={tunicBottom - 2}
              stroke={v("ink")}
              strokeWidth={2.6}
            />
            <circle cx={105} cy={top + 46} r={2.4} fill={v("ink")} />
            <circle cx={105} cy={top + 64} r={2.4} fill={v("ink")} />
            <rect
              x={108}
              y={top + 26}
              width={13}
              height={10}
              rx={2}
              fill={colorToken === "chalk" ? v("leaf") : color}
              stroke={v("ink")}
              strokeWidth={2}
            />
            <rect
              x={108}
              y={bot - 16}
              width={15}
              height={16}
              rx={2}
              fill={v("chalk")}
              stroke={v("ink")}
              strokeWidth={2.2}
            />
            <rect
              x={100 - hw + 6}
              y={bot - 16}
              width={15}
              height={16}
              rx={2}
              fill={v("chalk")}
              stroke={v("ink")}
              strokeWidth={2.2}
            />
          </g>
        )}

        {!stickerPass && spec.outfit === "tee-and-jeans" && (
          <g>
            {/* Ringer crew collar, chest pocket, and belt */}
            <path
              d={`M 86 ${top + 2} Q 100 ${top + 16} 114 ${top + 2}`}
              fill="none"
              stroke={colorToken === "chalk" ? v("adire") : v("chalk")}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <rect
              x={108}
              y={top + 24}
              width={13}
              height={14}
              fill={accentGold}
              stroke={v("ink")}
              strokeWidth={2.4}
            />
            <rect
              x={100 - hw + 1}
              y={bot - 10}
              width={hw * 2 - 2}
              height={10}
              fill={v("ink")}
            />
            <rect
              x={94}
              y={bot - 10}
              width={12}
              height={10}
              fill={v("danfo")}
              stroke={v("ink")}
              strokeWidth={2}
            />
          </g>
        )}
      </PoseGroup>

      {/* Left & right sleeves follow upper arm transforms, concentric at shoulder */}
      <PoseGroup transform={transforms.armLUpper}>
        <g transform={`rotate(${angleL.toFixed(1)}, ${slL.x}, ${slL.y})`}>
          <rect
            x={slL.x - sw}
            y={slL.y - sw * 0.65}
            width={sw * 2}
            height={sleeveDistL + sw * 0.65}
            rx={sw * 0.85}
            {...outfitStyle(shirtFill, stickerPass)}
          />
          {!stickerPass && spec.outfit === "kaftan" && (
            <line
              x1={slL.x - sw + 2}
              y1={slL.y + sleeveDistL - 5}
              x2={slL.x + sw - 2}
              y2={slL.y + sleeveDistL - 5}
              stroke={accentGold}
              strokeWidth={3.5}
            />
          )}
        </g>
      </PoseGroup>
      <PoseGroup transform={transforms.armRUpper}>
        <g transform={`rotate(${angleR.toFixed(1)}, ${slR.x}, ${slR.y})`}>
          <rect
            x={slR.x - sw}
            y={slR.y - sw * 0.65}
            width={sw * 2}
            height={sleeveDistR + sw * 0.65}
            rx={sw * 0.85}
            {...outfitStyle(shirtFill, stickerPass)}
          />
          {!stickerPass && spec.outfit === "kaftan" && (
            <line
              x1={slR.x - sw + 2}
              y1={slR.y + sleeveDistR - 5}
              x2={slR.x + sw - 2}
              y2={slR.y + sleeveDistR - 5}
              stroke={accentGold}
              strokeWidth={3.5}
            />
          )}
        </g>
      </PoseGroup>
    </g>
  );
}
