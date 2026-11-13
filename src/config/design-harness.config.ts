// src/config/design-harness.config.ts
export const WORKSHOP_TOKENS = {
    colors: {
        paper: "#F4EFE6",
        blueprint: "#14213D",
        castIron: "#1E1F22",
        laterite: "#D95D39",
        brass: "#E09F3E",
        patina: "#2A9D8F",
    },
    radii: {
        panel: "2px",
        control: "4px",
    },
    borders: {
        hairline: "1px solid rgba(30, 31, 34, 0.18)",
        heavyFrame: "2px solid #1E1F22",
    },
} as const;

export const MECHANICAL_SPRINGS = {
    heavyDial: { type: "spring", stiffness: 280, damping: 26, mass: 1.2 },
    tactileToggle: { type: "spring", stiffness: 520, damping: 32, mass: 0.6 },
    drawerSlide: { type: "spring", stiffness: 340, damping: 34, mass: 1.0 },
} as const;