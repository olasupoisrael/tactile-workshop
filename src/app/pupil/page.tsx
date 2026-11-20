// src/app/pupil/page.tsx
// Device-only pupil customizer route.
import type { Metadata } from "next";
import { PupilCreator } from "@/components/pupil/PupilCreator";

export const metadata: Metadata = {
  title: "Pupil Studio — Customise Your Nigerian Maths Avatar",
  description:
    "Personalise your SabiMaths avatar with Nigerian hairstyles, headwear, school uniforms, agbada, ankara, lab coats, and study props — saved privately on your device.",
  alternates: { canonical: "/pupil" },
};

export default function PupilPage() {
  return <PupilCreator />;
}
