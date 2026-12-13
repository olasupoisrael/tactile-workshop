// src/app/pods/page.tsx
import type { Metadata } from "next";
import { StudyPodsView } from "@/components/pods/StudyPodsView";

export const metadata: Metadata = {
  title: "Study Groups — Friends Maths Challenges",
  description:
    "Create a Nigerian maths study squad with friends, set deterministic challenges, compare who cracked each question, and share working on WhatsApp.",
  alternates: { canonical: "/pods" },
};

export default function PodsPage() {
  return <StudyPodsView />;
}
