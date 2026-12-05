// src/app/past-questions/page.tsx
import type { Metadata } from "next";
import { PastQuestionsView } from "@/components/past-questions/PastQuestionsView";

export const metadata: Metadata = {
  title: "Exam Question Bank — WAEC, JAMB, BECE & Common Entrance Maths",
  description:
    "Practise WAEC, JAMB, BECE and Common Entrance style maths questions with worked steps, by exam and by topic. Works offline.",
  alternates: { canonical: "/past-questions" },
};

export default function PastQuestionsPage() {
  return <PastQuestionsView />;
}
