// src/app/dev/settings-preview/page.tsx
// Development-only preview of the proposed Settings + profile switching redesign.
import { notFound } from "next/navigation";
import { SettingsPreview } from "@/components/settings-preview/SettingsPreview";

export default async function SettingsPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { state } = await searchParams;
  return <SettingsPreview state={state ?? "settings"} />;
}
