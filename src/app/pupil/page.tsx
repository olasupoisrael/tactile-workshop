// src/app/pupil/page.tsx
// Device-only pupil customizer route.
import type { Metadata } from "next";
import { PupilCreator } from "@/components/pupil/PupilCreator";

export const metadata: Metadata = {
  title: "Avatar Studio — Customise Your Maths Avatar",
  description:
    "Personalise your SabiMaths avatar with hairstyles, headwear, school uniforms, agbada, ankara, lab coats, and study props.",
  alternates: { canonical: "/pupil" },
};

export default function PupilPage() {
  return <PupilCreator />;
}
