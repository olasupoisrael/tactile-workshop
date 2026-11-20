// src/app/report/page.tsx
// Parent & teacher progress report with WhatsApp share and backup/restore.
import type { Metadata } from "next";
import { ProgressReport } from "@/components/report/ProgressReport";

export const metadata: Metadata = {
  title: "Progress Report",
  description: "Share a learner's SabiMaths progress and back it up to a new phone.",
  alternates: { canonical: "/report" },
};

export default function ReportPage() {
  return <ProgressReport />;
}
