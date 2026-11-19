// src/lib/diagram-a11y.ts
// Generates complete, natural spoken/screen-reader descriptions for every
// VisualDiagramSpec variant so blind and low-vision learners receive all values,
// labels, coordinates, vectors, and geometric features.

import type { VisualDiagramSpec } from "@/lib/curriculum/types";
import type { Language } from "@/lib/language-prefs";

function assertNever(val: never): never {
  throw new Error(`Unhandled diagram variant: ${JSON.stringify(val)}`);
}

export function describeVisualDiagram(
  diagram: VisualDiagramSpec,
  lang: Language,
): string {
  switch (diagram.kind) {
    case "route-strip": {
      const stopsText = diagram.stops
        .map((stop, idx) => {
          const role =
            idx === diagram.activeIndex
              ? " (current stop)"
              : idx < diagram.activeIndex
                ? " (passed)"
                : "";
          return `${idx + 1}: ${stop}${role}`;
        })
        .join(", ");
      const extras = [
        diagram.speedLabel ? `Speed ${diagram.speedLabel}` : "",
        diagram.kmMarks && diagram.kmMarks.length > 0
          ? `Distance marks: ${diagram.kmMarks.join(", ")}`
          : "",
      ]
        .filter(Boolean)
        .join(". ");
      return extras
        ? `Route map with stops ${stopsText}. ${extras}.`
        : `Route map with stops ${stopsText}.`;
    }

    case "coord-grid": {
      const [x1, y1] = diagram.p1;
      const [x2, y2] = diagram.p2;
      return `Coordinate grid showing point A at (${x1}, ${y1}) and point B at (${x2}, ${y2}), with dashed horizontal and vertical step lines between them.`;
    }

    case "market-crate": {
      const summary = diagram.items
        .map((item) => `${item.label[lang]}: ${item.value}`)
        .join(", ");
      return `Market item values: ${summary}.`;
    }

    case "bar-chart": {
      const summary = diagram.bars
        .map((bar) => `${bar.label}: ${bar.value} ${diagram.unit}`.trim())
        .join(", ");
      return `Bar chart measured in ${diagram.unit}: ${summary}.`;
    }

    case "shape-measure": {
      const cleanLabels = diagram.labels.filter((l) => l.trim().length > 0);
      const labelsPart = cleanLabels.join(", ");
      const anglePart = diagram.angleArc ? ` Angle ${diagram.angleArc}.` : "";
      switch (diagram.shape) {
        case "rectangle":
          return `Rectangle with measurements ${labelsPart}.${anglePart}`;
        case "right-triangle":
          return `Right-angled triangle with measurements ${labelsPart}.${anglePart}`;
        case "angle-line":
          return `Angles on a straight line showing ${labelsPart}.${anglePart}`;
        case "circle-chord":
          return `Circle theorem diagram showing ${labelsPart}.${anglePart}`;
        case "bearing":
          return `Compass bearing clockwise from North showing ${[diagram.angleArc, ...cleanLabels].filter(Boolean).join(", ")}.`;
        case "cylinder":
          return `Cylinder with dimensions ${labelsPart}.${anglePart}`;
        case "cone":
          return `Cone with dimensions ${labelsPart}.${anglePart}`;
        case "sphere":
          return `Sphere with dimensions ${labelsPart}.${anglePart}`;
        case "sector":
          return `Circle sector with ${[diagram.angleArc ? `angle ${diagram.angleArc}` : "", labelsPart].filter(Boolean).join(", ")}.`;
      }
    }

    case "place-blocks": {
      const parts = [
        diagram.hundreds !== undefined ? `${diagram.hundreds} hundreds` : "",
        `${diagram.tens} tens`,
        `${diagram.ones} units`,
      ].filter(Boolean);
      return `Place-value blocks showing ${parts.join(", ")}.`;
    }

    case "venn-2": {
      const outsideText =
        diagram.outside !== undefined ? `, outside both sets = ${diagram.outside}` : "";
      return `Two-circle Venn diagram comparing ${diagram.setALabel} and ${diagram.setBLabel}: only ${diagram.setALabel} = ${diagram.onlyA}, both sets = ${diagram.both}, only ${diagram.setBLabel} = ${diagram.onlyB}${outsideText}.`;
    }

    case "matrix-2x2": {
      return `2 by 2 matrix M. Top row: ${diagram.a}, ${diagram.b}. Bottom row: ${diagram.c}, ${diagram.d}.`;
    }

    case "sequence-tiles": {
      return `Sequence of terms: ${diagram.terms.join(", ")}.`;
    }

    case "vector-grid": {
      const vecList = diagram.vectors
        .map((vec) => `${vec.label} = (${vec.dx}, ${vec.dy})`)
        .join("; ");
      return `2D vector grid from origin (0, 0): ${vecList}.`;
    }

    case "calculus-curve": {
      const modeName =
        diagram.mode === "tangent"
          ? "tangent slope"
          : diagram.mode === "turning-point"
            ? "turning point where dy/dx = 0"
            : "definite integral shaded area";
      const highlightText =
        diagram.highlightX !== undefined ? `, marked at x = ${diagram.highlightX}` : "";
      const rawNote = diagram.note?.trim();
      const noteText = rawNote
        ? ` ${/[.!?]$/.test(rawNote) ? rawNote : `${rawNote}.`}`
        : "";
      return `Calculus graph (${modeName}) for ${diagram.fnLabel} across x from ${diagram.xStart} to ${diagram.xEnd}${highlightText}.${noteText}`;
    }

    case "force-diagram": {
      const forces = [
        diagram.leftForce ? `left force ${diagram.leftForce}` : "",
        diagram.rightForce ? `right force ${diagram.rightForce}` : "",
        diagram.upLabel ? `upward ${diagram.upLabel}` : "",
        diagram.accelLabel ? `resulting motion ${diagram.accelLabel}` : "",
      ]
        .filter(Boolean)
        .join(", ");
      return `Free-body force diagram for ${diagram.bodyLabel}${forces ? `: ${forces}` : ""}.`;
    }

    default:
      return assertNever(diagram);
  }
}
