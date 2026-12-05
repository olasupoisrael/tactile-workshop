// src/app/clinic/page.tsx
import type { Metadata } from "next";
import { AdaptiveWorldSession } from "@/components/session/AdaptiveWorldSession";

export const metadata: Metadata = {
  title: "Health, Pharmacy & Lab — Statistics, Dosage Rates & Probability",
  description:
    "Work through dosage rates, patient charts, grouped means, cumulative frequency, IQR, standard deviation, and decay with Nurse Funke.",
  alternates: { canonical: "/clinic" },
};

export default function ClinicPage() {
  return <AdaptiveWorldSession worldId="clinic" />;
}
