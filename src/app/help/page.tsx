// src/app/help/page.tsx
import type { Metadata } from "next";
import { HomeworkHelperView } from "@/components/help/HomeworkHelperView";

export const metadata: Metadata = {
  title: "Homework Helper — Find the Method for Any Maths Question",
  description:
    "Type a maths homework question and SabiMaths shows the topic, the rule, a worked example of the same kind and focused practice. Works offline.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  return <HomeworkHelperView />;
}
