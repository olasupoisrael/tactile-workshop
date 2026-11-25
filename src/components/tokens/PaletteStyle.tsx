import {
  PALETTE,
  UI_SURFACES,
  cssVar,
  uiCssVar,
  type PaletteKey,
  type UiSurfaceKey,
} from "@/config/palette";

/**
 * Server Component that writes every character/brand palette token (--p-*) and
 * daylight UI surface token (--u-*) from src/config/palette.ts into :root.
 */
export function PaletteStyle() {
  const pLines = (Object.keys(PALETTE) as PaletteKey[]).map(
    (key) => `  ${cssVar(key)}: ${PALETTE[key]};`,
  );
  const uLines = (Object.keys(UI_SURFACES) as UiSurfaceKey[]).map(
    (key) => `  ${uiCssVar(key)}: ${UI_SURFACES[key]};`,
  );

  return (
    <style href="palette-tokens" precedence="default">
      {`:root {\n${[...pLines, ...uLines].join("\n")}\n}`}
    </style>
  );
}
