// src/app/classroom/page.tsx
import type { Metadata } from "next";
import { ClassroomDashboard } from "@/components/classroom/ClassroomDashboard";

export const metadata: Metadata = {
  title: "Live Teacher Classrooms — Free Nigerian School Scoreboards",
  description:
    "Create a free PIN-protected classroom code in seconds, share WhatsApp maths drills, and monitor student mastery heatmaps with zero student accounts.",
  alternates: { canonical: "/classroom" },
};

export default function ClassroomPage() {
  return <ClassroomDashboard />;
}
