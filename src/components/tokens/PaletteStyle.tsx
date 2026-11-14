import { PALETTE, cssVar, type PaletteKey } from "@/config/palette";

/**
 * Server Component that writes every palette token from src/config/palette.ts
 * into :root as --p-* custom properties. globals.css maps them into Tailwind's
 * @theme, and avatar SVG parts reference them as var(--p-*). No hex is
 * duplicated anywhere else.
 */
export function PaletteStyle() {
  const lines = (Object.keys(PALETTE) as PaletteKey[])
    .map((key) => `  ${cssVar(key)}: ${PALETTE[key]};`)
    .join("\n");

  return (
    <style href="palette-tokens" precedence="default">
      {`:root {\n${lines}\n}`}
    </style>
  );
}
