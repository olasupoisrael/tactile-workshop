import { WORKSHOP_TOKENS } from "@/config/design-harness.config";

/**
 * Server Component that projects WORKSHOP_TOKENS from design-harness.config.ts
 * into root CSS custom properties. Uses React 19 stylesheet hoisting so there
 * is zero client runtime overhead and no hex literals duplicated in CSS files.
 */
export function WorkshopTokenStyle() {
  const css = `:root {
  --wk-paper: ${WORKSHOP_TOKENS.colors.paper};
  --wk-blueprint: ${WORKSHOP_TOKENS.colors.blueprint};
  --wk-cast-iron: ${WORKSHOP_TOKENS.colors.castIron};
  --wk-laterite: ${WORKSHOP_TOKENS.colors.laterite};
  --wk-brass: ${WORKSHOP_TOKENS.colors.brass};
  --wk-patina: ${WORKSHOP_TOKENS.colors.patina};
  --wk-radius-panel: ${WORKSHOP_TOKENS.radii.panel};
  --wk-radius-control: ${WORKSHOP_TOKENS.radii.control};
  --wk-border-hairline: ${WORKSHOP_TOKENS.borders.hairline};
  --wk-border-heavy-frame: ${WORKSHOP_TOKENS.borders.heavyFrame};
}`;

  return (
    <style href="workshop-tokens" precedence="default">
      {css}
    </style>
  );
}
