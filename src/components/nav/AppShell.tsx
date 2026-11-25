// src/components/nav/AppShell.tsx
// Persistent Duolingo-style navigation shell:
// - Desktop (lg+): fixed 240px left rail with Sabi Slash wordmark + 5 primary destinations + Guide & Settings
// - Mobile (<lg): clean sticky top bar + fixed 5-tab bottom bar (Learn, Daily, Exams, Me, Teachers)
"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { APP_NAME } from "@/config/brand";
import { useLanguage } from "@/lib/language-prefs";
import { useProgress } from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";

export type AppNavKey = "learn" | "daily" | "exams" | "me" | "teachers" | "guide";

function PathIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A3.5 3.5 0 0 1 7.5 16h9a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H18" />
      <circle cx="18" cy="4" r="2.2" fill="currentColor" />
      <circle cx="5" cy="19.5" r="2.2" fill="currentColor" />
    </svg>
  );
}

function BoltCalendarIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="17" rx="3" />
      <path d="M8 2v4M16 2v4M3 9h18" />
      <path d="M13 12l-2.5 3.5h3L11 19" />
    </svg>
  );
}

function ShieldExamIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l8 3.5v5.5c0 5-3.4 8.2-8 9.8-4.6-1.6-8-4.8-8-9.8V6.5L12 3z" />
      <path d="M9 12.2l2 2 4-4.2" />
    </svg>
  );
}

function UserStarIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

function BoardTeacherIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="2.5" />
      <path d="M8 20h8M12 16v4M7 9h5M7 12h3" />
    </svg>
  );
}

function CompassGuideIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2.2 5.2-5.2 2.2 2.2-5.2 5.2-2.2z" />
    </svg>
  );
}

function inferActiveKey(pathname: string): AppNavKey {
  if (pathname.startsWith("/daily")) return "daily";
  if (pathname.startsWith("/exam-hall") || pathname.startsWith("/diagnostic")) return "exams";
  if (pathname.startsWith("/pupil") || pathname.startsWith("/report")) return "me";
  if (
    pathname.startsWith("/classroom") ||
    pathname.startsWith("/drill") ||
    pathname.startsWith("/worksheet")
  ) {
    return "teachers";
  }
  if (pathname.startsWith("/guide")) return "guide";
  return "learn";
}

export function AppShell({
  active,
  topSlot,
  rightRail,
  children,
}: {
  active?: AppNavKey;
  topSlot?: ReactNode;
  rightRail?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname() || "/";
  const current = active ?? inferActiveKey(pathname);
  const lang = useLanguage();
  const progress = useProgress();
  const pupilPerson = usePupilPerson();
  const isPcm = lang === "pcm";

  const navItems: Array<{
    key: AppNavKey;
    href: string;
    label: string;
    shortLabel: string;
    icon: ReactNode;
  }> = [
    {
      key: "learn",
      href: "/",
      label: isPcm ? "Learn Path" : "Learn",
      shortLabel: "Learn",
      icon: <PathIcon />,
    },
    {
      key: "daily",
      href: "/daily",
      label: isPcm ? "Daily Sabi" : "Daily Challenge",
      shortLabel: "Daily",
      icon: <BoltCalendarIcon />,
    },
    {
      key: "exams",
      href: "/exam-hall?mode=cbt",
      label: isPcm ? "Exam CBT" : "Mock Exams",
      shortLabel: "Exams",
      icon: <ShieldExamIcon />,
    },
    {
      key: "me",
      href: "/report",
      label: isPcm ? "My Progress" : "Profile & Progress",
      shortLabel: "Me",
      icon: <UserStarIcon />,
    },
    {
      key: "teachers",
      href: "/classroom",
      label: isPcm ? "Teachers" : "Teachers & Print",
      shortLabel: "Teachers",
      icon: <BoardTeacherIcon />,
    },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar (Duolingo-style clean persistent rail) */}
      <aside
        aria-label="Primary navigation"
        data-testid="app-left-rail"
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-surface border-r-2 border-line px-4 py-5 print:hidden"
      >
        <div className="flex flex-col gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-2 py-1 rounded-xl focus-visible:outline-2 focus-visible:outline-adire"
          >
            <BrandLogo size={36} variant="dark" className="shrink-0" />
            <span className="font-display font-black text-2xl tracking-tight text-ink">
              {APP_NAME}
            </span>
          </Link>

          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = current === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  prefetch={item.key === "learn" ? undefined : false}
                  data-testid={`nav-rail-${item.key}`}
                  aria-current={isActive ? "page" : undefined}
                  className={`min-h-[48px] rounded-2xl px-3.5 py-2.5 flex items-center gap-3 font-display font-extrabold text-sm tracking-tight ${
                    isActive
                      ? "bg-danfo/20 text-ink border-2 border-danfo-lip"
                      : "text-ink/75 border-2 border-surface hover:bg-surface-soft hover:text-ink"
                  }`}
                >
                  <span className={isActive ? "text-adire" : "text-ink/70"}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2.5 pt-4 border-t-2 border-line">
          <Link
            href="/pupil"
            prefetch={false}
            className="min-h-[48px] rounded-2xl border-2 border-line bg-surface-soft px-3 py-2 flex items-center gap-2.5 hover:border-line-strong"
          >
            <AvatarBadge person={pupilPerson} size={32} ring="ink" bg="danfo" mood="happy" still />
            <div className="min-w-0 flex-1">
              <div className="font-display font-extrabold text-sm leading-tight truncate">
                {pupilPerson.name}
              </div>
              <div className="text-[11px] font-bold text-ink/65">
                {progress.streakDays}d streak · Customise
              </div>
            </div>
          </Link>

          <div className="flex items-center justify-between gap-2">
            <Link
              href="/guide"
              prefetch={false}
              data-testid="nav-rail-guide"
              className={`flex-1 min-h-[44px] rounded-xl px-3 py-2 inline-flex items-center gap-2 font-display font-bold text-xs ${
                current === "guide"
                  ? "bg-adire text-chalk"
                  : "bg-surface-soft text-ink/80 hover:text-ink"
              }`}
            >
              <CompassGuideIcon className="w-4 h-4 shrink-0" />
              <span>How to Use</span>
            </Link>
            <SettingsMenu tone="light" />
          </div>
        </div>
      </aside>

      {/* Mobile Top Status Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface/95 border-b-2 border-line px-3 py-2 print:hidden">
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link href="/" aria-label="SabiMaths Home" className="shrink-0">
              <BrandLogo size={30} variant="dark" />
            </Link>
            {topSlot ? (
              <div className="min-w-0 flex items-center gap-1.5">{topSlot}</div>
            ) : (
              <span className="font-display font-black text-lg tracking-tight truncate">
                {APP_NAME}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="rounded-full bg-danfo/25 px-2.5 py-1 font-display font-extrabold text-xs text-ink">
              {progress.streakDays}d
            </span>
            <Link
              href="/pupil"
              prefetch={false}
              aria-label="Customise Avatar"
              className="rounded-full"
            >
              <AvatarBadge person={pupilPerson} size={34} ring="ink" bg="danfo" mood="happy" still />
            </Link>
            <SettingsMenu tone="light" />
          </div>
        </div>
      </header>

      {/* Main Content + Optional Desktop Right Rail */}
      <div className="flex-1 min-w-0 pb-24 lg:pb-10 print:pb-0">
        {rightRail ? (
          <div className="mx-auto max-w-5xl px-3 sm:px-6 py-4 lg:py-7 grid grid-cols-1 xl:grid-cols-[1fr_310px] gap-6 items-start">
            <main id="main-content" tabIndex={-1} className="min-w-0 focus:outline-none">
              {children}
            </main>
            <aside aria-label="Study summary" className="hidden xl:flex flex-col gap-4 sticky top-6 print:hidden">
              {rightRail}
            </aside>
          </div>
        ) : (
          <main id="main-content" tabIndex={-1} className="min-w-0 focus:outline-none">
            {children}
          </main>
        )}
      </div>

      {/* Mobile Persistent 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        data-testid="app-bottom-nav"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t-2 border-line px-1.5 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1 print:hidden"
      >
        {navItems.map((item) => {
          const isActive = current === item.key;
          return (
            <Link
              key={item.key}
              href={item.href}
              prefetch={item.key === "learn" ? undefined : false}
              data-testid={`bottom-nav-${item.key}`}
              aria-current={isActive ? "page" : undefined}
              className={`min-h-[52px] rounded-xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-extrabold text-[11px] leading-tight ${
                isActive
                  ? "bg-danfo/25 text-ink"
                  : "text-ink/65 hover:text-ink"
              }`}
            >
              <span className={isActive ? "text-adire" : "text-ink/60"}>{item.icon}</span>
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
