// src/components/brand/BrandLogo.tsx
// Official SabiMaths "Sabi Slash" geometric brand mark (flat CAST.md vector,
// zero gradients or filters, crisp from 16px favicon to billboard scale).

import { v } from "@/config/palette";

export type BrandLogoVariant = "dark" | "danfo" | "mono-ink" | "mono-chalk";

export const SABI_SLASH_PATHS = {
  upperS:
    "M 86 27 C 71 17, 45 19, 32 33 C 21 44, 22 61, 34 69 L 51 54 C 45 49, 46 42, 53 38 C 61 33, 73 34, 81 39 Z",
  lowerS:
    "M 94 59 L 77 74 C 83 79, 82 86, 75 90 C 66 95, 52 94, 42 88 L 34 100 C 49 111, 77 111, 93 96 C 106 84, 106 67, 94 59 Z",
  slash:
    "M 19 106 C 47 84, 77 54, 109 18 C 91 52, 65 83, 32 109 C 26 111, 20 109, 19 106 Z",
} as const;

export function BrandLogo({
  size = 28,
  variant = "dark",
  className = "",
  decorative = true,
}: {
  size?: number;
  variant?: BrandLogoVariant;
  className?: string;
  decorative?: boolean;
}) {
  const isMono = variant === "mono-ink" || variant === "mono-chalk";
  const tileFill = variant === "danfo" ? v("danfo") : v("ink");
  const sFill =
    variant === "dark"
      ? v("chalk")
      : variant === "danfo"
        ? v("ink")
        : variant === "mono-ink"
          ? v("ink")
          : v("chalk");
  const slashFill =
    variant === "dark"
      ? v("danfo")
      : variant === "danfo"
        ? v("chalk")
        : sFill;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      className={className}
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "SabiMaths logo"}
    >
      {!isMono && (
        <rect
          x="4"
          y="4"
          width="120"
          height="120"
          rx="28"
          fill={tileFill}
          stroke={variant === "danfo" ? v("ink") : undefined}
          strokeWidth={variant === "danfo" ? 6 : undefined}
        />
      )}
      <path d={SABI_SLASH_PATHS.upperS} fill={sFill} />
      <path d={SABI_SLASH_PATHS.lowerS} fill={sFill} />
      <path d={SABI_SLASH_PATHS.slash} fill={slashFill} />
    </svg>
  );
}
