// src/app/snap/page.tsx
import type { Metadata } from "next";
import { SnapSolveView } from "@/components/snap/SnapSolveView";

export const metadata: Metadata = {
  title: "Snap and solve — photo a maths question, see the working",
  description:
    "Take a photo of one maths question from your textbook or homework and see the working laid out the way Nigerian textbooks teach it, then try 3 questions like it.",
  alternates: { canonical: "/snap" },
};

export default function SnapPage() {
  return <SnapSolveView />;
}
