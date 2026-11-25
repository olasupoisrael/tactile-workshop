// src/app/parent/page.tsx
import type { Metadata } from "next";
import { ParentHubView } from "@/components/parent/ParentHubView";

export const metadata: Metadata = {
  title: "Parent & Guardian Hub",
  description:
    "Track your child's maths readiness, manage siblings on a shared family phone, and configure Parent Lock.",
};

export default function ParentPage() {
  return <ParentHubView />;
}
