// src/config/palette.ts
// Single source of truth for every colour in the app. Values copied exactly
// from design/CAST.md section 2. The only file allowed to contain hex literals
// (enforced by scripts/audit-design-tokens.mjs). If CAST.md changes, change it here.

export const PALETTE = {
  ink: "#1B1B1B",
  chalk: "#FFF6E0",
  danfo: "#F6B800",
  adire: "#26327A",
  ankara: "#E8590C",
  laterite: "#B5452A",
  leaf: "#007A45",
  hairRim: "#C4B49C",
  lipDark: "#8F2D2D",
  lipLight: "#E8A090",
  skin1: "#F1C27D",
  skin2: "#E0AC69",
  skin3: "#C68642",
  skin4: "#8D5524",
  skin5: "#6B4226",
  skin6: "#4A2C17",
} as const;

export type PaletteKey = keyof typeof PALETTE;

/**
 * Google's own logo colours, used only for the "Continue with Google" button
 * (Google's sign-in branding rules require the standard multi-colour "G").
 * Not part of the app's design palette.
 */
export const GOOGLE_LOGO_COLORS = {
  yellow: "#FBBC05",
  red: "#EA4335",
  green: "#34A853",
  blue: "#4285F4",
} as const;

/** The seven scene/outfit tokens from the Avatar contract (CAST.md section 6). */
export type Token =
  | "ink"
  | "chalk"
  | "danfo"
  | "adire"
  | "ankara"
  | "laterite"
  | "leaf";

export const TOKENS: readonly Token[] = [
  "ink",
  "chalk",
  "danfo",
  "adire",
  "ankara",
  "laterite",
  "leaf",
];

export type Skin = 1 | 2 | 3 | 4 | 5 | 6;
export const SKINS: readonly Skin[] = [1, 2, 3, 4, 5, 6];

export const skinKey = (skin: Skin): PaletteKey => `skin${skin}` as PaletteKey;

/** CAST.md section 3: brows are ink on skins 1-3, hairRim on skins 4-6. */
export const browKey = (skin: Skin): PaletteKey => (skin <= 3 ? "ink" : "hairRim");

/** CAST.md section 3: mouths are lipDark on skins 1-3, lipLight on skins 4-6. */
export const lipKey = (skin: Skin): PaletteKey => (skin <= 3 ? "lipDark" : "lipLight");

/** CSS custom property name for a palette key, e.g. "ink" -> "--p-ink". */
export const cssVar = (key: PaletteKey) => `--p-${key}` as const;

/** `var(--p-ink)` style reference for SVG fill/stroke attributes. */
export const v = (key: PaletteKey) => `var(--p-${key})` as const;

/**
 * Daylight UI surface & self-coloured 3D button-lip tokens (approved Duolingo-style UX refresh).
 * Keeps character & brand PALETTE intact while giving screens an airy white/stone canvas
 * and tactile colored bottom lips instead of harsh black borders on every box.
 */
export const UI_SURFACES = {
  canvas: "#F7F7F5",
  surface: "#FFFFFF",
  surfaceSoft: "#F0EFEA",
  line: "#E4E1D8",
  lineStrong: "#CCC7B8",
  danfoLip: "#C89200",
  leafLip: "#005932",
  adireLip: "#172054",
  ankaraLip: "#B54006",
  lateriteLip: "#852F1B",
  inkLip: "#000000",
} as const;

export type UiSurfaceKey = keyof typeof UI_SURFACES;
export const uiCssVar = (key: UiSurfaceKey) => `--u-${key}` as const;
export const uv = (key: UiSurfaceKey) => `var(--u-${key})` as const;
