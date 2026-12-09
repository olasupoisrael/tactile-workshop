// src/app/dev/solids/page.tsx
// Development-only sheet of every labelled solid diagram, for visual checks.
import { notFound } from "next/navigation";
import { SolidFigureView } from "@/components/geometry/SolidView";
import type { SolidFigure } from "@/lib/geometry/figures";

const FIGURES: SolidFigure[] = [
  { solid: "cuboid", l: 12, b: 5, h: 4, labels: { l: "12 cm", b: "5 cm", h: "4 cm" } },
  { solid: "cube", a: 6, label: "6 cm" },
  { solid: "tri-prism", a: 3, b: 4, len: 12, labels: { a: "3 cm", b: "4 cm", c: "5 cm", len: "12 cm" } },
  { solid: "cylinder", r: 7, h: 10, labels: { r: "r = 7 cm", h: "h = 10 cm" } },
  { solid: "cone", r: 7, h: 24, labels: { r: "7 cm", h: "24 cm", l: "l" } },
  { solid: "pyramid", s: 6, h: 9, labels: { s: "6 cm", h: "9 cm" } },
  { solid: "sphere", r: 7, label: "7 cm" },
  { solid: "hemisphere", r: 7, label: "7 cm" },
  { solid: "cone-frustum", R: 14, r: 7, h: 9, labels: { R: "14 cm", r: "7 cm", h: "9 cm" } },
  { solid: "cone-frustum", R: 14, r: 7, h: 9, wideTop: true, labels: { R: "14 cm", r: "7 cm", h: "9 cm" } },
  { solid: "pyramid-frustum", a: 10, b: 5, h: 6, labels: { a: "10 cm", b: "5 cm", h: "6 cm" } },
  { solid: "cylinder-hemisphere", r: 3.5, h: 10, labels: { r: "3.5 cm", h: "10 cm" } },
  { solid: "cylinder-cone", r: 7, H: 15, h: 9, labels: { r: "7 cm", H: "15 cm", h: "9 cm" } },
];

export default function DevSolidsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto max-w-5xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
      {FIGURES.map((f, i) => (
        <div key={i} className="flex flex-col gap-1">
          <p className="font-mono text-xs">{f.solid}</p>
          <SolidFigureView figure={f} testId={`dev-solid-${i}`} />
        </div>
      ))}
    </main>
  );
}
