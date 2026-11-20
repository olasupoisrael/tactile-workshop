// src/app/diagnostic/page.tsx
import type { Metadata } from "next";
import { PlacementDiagnostic } from "@/components/diagnostic/PlacementDiagnostic";

export const metadata: Metadata = {
  title: "3-Min Level Check",
  description: "Adaptive 6-question placement check to match learners to their exact maths track.",
  alternates: { canonical: "/diagnostic" },
};

export default function DiagnosticPage() {
  return <PlacementDiagnostic />;
}
