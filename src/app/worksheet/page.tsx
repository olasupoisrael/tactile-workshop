// src/app/worksheet/page.tsx
import type { Metadata } from "next";
import { WorksheetStudio } from "@/components/worksheet/WorksheetStudio";

export const metadata: Metadata = {
  title: "Printable Maths Worksheets & Teacher Answer Keys",
  description:
    "Generate free printable Nigerian maths practice sheets and worked teacher answer keys for Primary 1–6, Common Entrance, JSS 1–3 BECE, and SSS 1–3 WAEC.",
  alternates: { canonical: "/worksheet" },
};

export default function WorksheetPage() {
  return <WorksheetStudio />;
}
