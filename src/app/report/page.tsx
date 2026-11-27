// src/app/report/page.tsx
// Parent & teacher progress report with WhatsApp share and backup/restore.
import type { Metadata } from "next";
import { ProgressReport } from "@/components/report/ProgressReport";

export const metadata: Metadata = {
  title: "Progress Report",
  description: "View mastery by topic, share progress on WhatsApp, and sync across devices with your SabiMaths account.",
  alternates: { canonical: "/report" },
};

export default function ReportPage() {
  return <ProgressReport />;
}
