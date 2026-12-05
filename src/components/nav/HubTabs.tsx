// src/components/nav/HubTabs.tsx
// Clean segmented sub-navigation bars for the Me Hub (/report, /pupil)
// and Teachers Hub (/classroom, /drill, /worksheet).
"use client";

import Link from "next/link";

export function MeHubTabs({ active }: { active: "report" | "pupil" }) {
  const tabs: Array<{ id: "report" | "pupil"; label: string; href: string }> = [
    { id: "report", label: "Progress Report", href: "/report" },
    { id: "pupil", label: "Avatar Studio", href: "/pupil" },
  ];

  return (
    <nav
      aria-label="Profile and progress sections"
      data-testid="me-hub-tabs"
      className="rounded-2xl border-2 border-line bg-surface p-1 grid grid-cols-2 gap-1 print:hidden"
    >
      {tabs.map((tab) => {
        const isCurrent = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={isCurrent ? "page" : undefined}
            className={`min-h-[44px] rounded-xl px-3 py-2 font-display font-extrabold text-xs sm:text-sm text-center inline-flex items-center justify-center touch-manipulation ${
              isCurrent
                ? "bg-danfo text-ink border-b-2 border-danfo-lip"
                : "text-ink/70 hover:bg-surface-soft hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function TeacherHubTabs({
  active,
}: {
  active: "classroom" | "drill" | "worksheet";
}) {
  const tabs: Array<{
    id: "classroom" | "drill" | "worksheet";
    label: string;
    shortLabel: string;
    href: string;
  }> = [
    {
      id: "classroom",
      label: "Live Classrooms",
      shortLabel: "Classrooms",
      href: "/classroom",
    },
    {
      id: "drill",
      label: "WhatsApp Drills",
      shortLabel: "Drills",
      href: "/drill",
    },
    {
      id: "worksheet",
      label: "Printable Worksheets",
      shortLabel: "Worksheets",
      href: "/worksheet",
    },
  ];

  return (
    <nav
      aria-label="Teacher tools"
      data-testid="teacher-hub-tabs"
      className="rounded-2xl border-2 border-line bg-surface p-1 grid grid-cols-3 gap-1 print:hidden"
    >
      {tabs.map((tab) => {
        const isCurrent = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={isCurrent ? "page" : undefined}
            className={`min-h-[44px] rounded-xl px-2 sm:px-3 py-2 font-display font-extrabold text-xs sm:text-sm text-center inline-flex items-center justify-center touch-manipulation ${
              isCurrent
                ? "bg-adire text-chalk border-b-2 border-adire-lip"
                : "text-ink/70 hover:bg-surface-soft hover:text-ink"
            }`}
          >
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="sm:hidden">{tab.shortLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Parent workspace: one hub with two views (family overview + full report). */
export function ParentHubTabs({ active }: { active: "family" | "report" }) {
  const tabs: Array<{ id: "family" | "report"; label: string; href: string }> = [
    { id: "family", label: "Family Overview", href: "/parent" },
    { id: "report", label: "Full Report", href: "/report" },
  ];
  return (
    <nav
      aria-label="Parent hub sections"
      data-testid="parent-hub-tabs"
      className="rounded-2xl border-2 border-line bg-surface p-1 grid grid-cols-2 gap-1 print:hidden"
    >
      {tabs.map((tab) => {
        const isCurrent = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={isCurrent ? "page" : undefined}
            className={`min-h-[44px] rounded-xl px-3 py-2 font-display font-extrabold text-xs sm:text-sm text-center inline-flex items-center justify-center touch-manipulation ${
              isCurrent
                ? "bg-danfo text-ink border-b-2 border-danfo-lip"
                : "text-ink/70 hover:bg-surface-soft hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
