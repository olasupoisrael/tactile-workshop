import type React from "react";

export type Subject = "mathematics" | "physics" | "chemistry";
export type CameraPreset = "orthographic-2d" | "perspective-3d";

export interface WorldBounds2D {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

export interface DeconstructorShellProps {
  /** Subject domain badge and attribute (mathematics | physics | chemistry) */
  subject: Subject;
  /** Primary module title displayed in the workshop header plate */
  title: string;
  /** Configurable curriculum/syllabus alignment string (e.g. SS2 Mathematics — WAEC / NERDC) */
  curriculumRef?: string;
  /** Configurable local currency or unit symbol (e.g. ₦) */
  currencySymbol?: string;
  /** Local workshop or community site label */
  siteBadge?: string;
  /** Camera mode for the 70% R3F simulation viewport */
  camera: CameraPreset;
  /** Optional 2D world bounds used to frame orthographic mathematical viewports */
  worldBounds?: WorldBounds2D;
  /** Lazily enables Rapier physics only when true; false keeps math viewports lightweight */
  physics?: boolean;
  /** R3F scene children rendered inside the 70% Blueprint Indigo <Canvas> */
  scene: React.ReactNode;
  /** Interactive 2D SVG/DOM HUD & telemetry overlays layered over the 70% viewport */
  overlay?: React.ReactNode;
  /** Instrument deck controls and formula plates rendered inside the 30% Cast Iron deck */
  deck: React.ReactNode;
}
