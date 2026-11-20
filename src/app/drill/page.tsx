// src/app/drill/page.tsx
import type { Metadata } from "next";
import { HomeworkDrillRunner } from "@/components/drill/HomeworkDrillRunner";

export const metadata: Metadata = {
  title: "Teacher Homework Drill",
  description: "Build and complete deterministic offline SabiMaths homework assignments shared over WhatsApp.",
  alternates: { canonical: "/drill" },
};

export default function DrillPage() {
  return <HomeworkDrillRunner />;
}
