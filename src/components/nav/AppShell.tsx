// src/components/nav/AppShell.tsx
// Role-isolated persistent navigation shell:
// - Learner Mode: Dedicated 4-tab student workspace (Learn, Daily, Exams, Me) — zero adult clutter
// - Parent Mode: Dedicated family workspace (/parent, /report, /worksheet, /guide) + 1-tap Child Mode handoff
// - Teacher Studio: Dedicated school workspace (/classroom, /drill, /worksheet, /guide) — zero student clutter
"use client";

import { type ReactNode, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { APP_NAME } from "@/config/brand";
import { useLanguage } from "@/lib/language-prefs";
import { getLiveStreakDays, getTodayIsoDate, useProgress } from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";
import { useRolePrefs, type UserRole } from "@/lib/role-prefs";
import { openProfilePicker } from "@/lib/profile-picker-events";
import { AdultAreaGate } from "@/components/profiles/AdultAreaGate";
import { useAuthSession } from "@/lib/supabase-auth";

const AccountAuthModal = dynamic(
  () => import("@/components/auth/AccountAuthModal").then((m) => m.AccountAuthModal),
  { ssr: false },
);

export type AppNavKey =
  | "learn"
  | "daily"
  | "pods"
  | "exams"
  | "me"
  | "parent"
  | "teachers"
  | "drill"
  | "worksheet"
  | "guide";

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

function FamilyShieldIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="7.5" r="3" />
      <circle cx="16.5" cy="9" r="2.3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <path d="M14 19a4.5 4.5 0 0 1 7 0" />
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

function SquadPodsIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <circle cx="16.5" cy="9" r="2.4" />
      <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" />
      <path d="M14.5 19.5a4 4 0 0 1 6 0" />
    </svg>
  );
}

function inferActiveKey(pathname: string): AppNavKey {
  if (pathname.startsWith("/parent")) return "parent";
  if (pathname.startsWith("/daily")) return "daily";
  if (pathname.startsWith("/pods")) return "pods";
  if (pathname.startsWith("/exam-hall") || pathname.startsWith("/diagnostic") || pathname.startsWith("/past-questions")) return "exams";
  if (pathname.startsWith("/pupil") || pathname.startsWith("/report")) return "me";
  if (pathname.startsWith("/drill")) return "drill";
  if (pathname.startsWith("/worksheet")) return "worksheet";
  if (pathname.startsWith("/classroom")) return "teachers";
  if (pathname.startsWith("/guide")) return "guide";
  return "learn";
}

const subscribeNothing = () => () => {};

export function AppShell({
  active,
  topSlot,
  rightRail,
  immersive = false,
  children,
}: {
  active?: AppNavKey;
  topSlot?: ReactNode;
  rightRail?: ReactNode;
  immersive?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname() || "/";
  const current = active ?? inferActiveKey(pathname);
  const lang = useLanguage();
  const progress = useProgress();
  const pupilPerson = usePupilPerson();
  const rolePrefs = useRolePrefs();
  const authSession = useAuthSession();
  const isPcm = lang === "pcm";
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const effectiveMode: UserRole = rolePrefs.role;
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const homeHref =
    effectiveMode === "parent"
      ? "/parent"
      : effectiveMode === "teacher"
        ? "/classroom"
        : "/";

  const learnerNavItems: Array<{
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
      key: "pods",
      href: "/pods",
      label: isPcm ? "Study Squad" : "Study Pods",
      shortLabel: "Pods",
      icon: <SquadPodsIcon />,
    },
    {
      key: "exams",
      href: "/exam-hall",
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
  ];

  const parentNavItems: Array<{
    key: AppNavKey;
    href: string;
    label: string;
    shortLabel: string;
    icon: ReactNode;
  }> = [
    {
      key: "parent",
      href: "/parent",
      label: "Parent & Family Hub",
      shortLabel: "Family",
      icon: <FamilyShieldIcon />,
    },
    {
      key: "worksheet",
      href: "/worksheet",
      label: "Print Worksheets",
      shortLabel: "Print",
      icon: <ShieldExamIcon />,
    },
    {
      key: "guide",
      href: "/guide",
      label: "How to Use",
      shortLabel: "Guide",
      icon: <CompassGuideIcon />,
    },
  ];

  const teacherNavItems: Array<{
    key: AppNavKey;
    href: string;
    label: string;
    shortLabel: string;
    icon: ReactNode;
  }> = [
    {
      key: "teachers",
      href: "/classroom",
      label: "Live Classrooms",
      shortLabel: "Classes",
      icon: <BoardTeacherIcon />,
    },
    {
      key: "drill",
      href: "/drill",
      label: "WhatsApp Drills",
      shortLabel: "Drills",
      icon: <BoltCalendarIcon />,
    },
    {
      key: "worksheet",
      href: "/worksheet",
      label: "Printable Worksheets",
      shortLabel: "Sheets",
      icon: <ShieldExamIcon />,
    },
    {
      key: "guide",
      href: "/guide",
      label: "Teacher Guide",
      shortLabel: "Guide",
      icon: <CompassGuideIcon />,
    },
  ];

  const lockedArea: "parent" | "teacher" | null =
    effectiveMode === "learner" && current === "parent"
      ? "parent"
      : effectiveMode === "learner" && current === "teachers"
        ? "teacher"
        : null;
  // The server can't see this phone's profile, so it always renders as a
  // learner. Wait for the real profile before deciding to lock an adult page,
  // otherwise a reload of /parent flashes the lock screen.
  const isAdultRoute = current === "parent" || current === "teachers";
  const pageContent =
    isAdultRoute && !hydrated ? (
      <div aria-busy="true" className="min-h-[50vh]" />
    ) : lockedArea ? (
      <AdultAreaGate target={lockedArea} />
    ) : (
      children
    );

  const navItems =
    effectiveMode === "parent"
      ? parentNavItems
      : effectiveMode === "teacher"
        ? teacherNavItems
        : learnerNavItems;

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      {!immersive && (
        <aside
          aria-label="Primary navigation"
          data-testid="app-left-rail"
          className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-surface border-r-2 border-line px-4 py-5 print:hidden"
        >
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2 px-2">
              <Link
                href={homeHref}
                className="flex items-center gap-2.5 py-1 rounded-xl focus-visible:outline-2 focus-visible:outline-adire"
              >
                <BrandLogo size={36} variant="dark" className="shrink-0" />
                <span className="font-display font-black text-2xl tracking-tight text-ink">
                  {APP_NAME}
                </span>
              </Link>
            </div>

            {effectiveMode !== "learner" && (
              <div className="rounded-xl border border-adire-lip bg-adire/10 px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-display font-extrabold text-xs text-adire">
                  {effectiveMode === "parent" ? "Parent Hub" : "Teacher Studio"}
                </span>
                <button
                  type="button"
                  data-testid="switch-to-learner-btn"
                  onClick={openProfilePicker}
                  className="rounded-lg bg-adire text-chalk px-2.5 py-1 font-display font-extrabold text-[11px] cursor-pointer touch-manipulation hover:bg-ink"
                >
                  Give to a child
                </button>
              </div>
            )}

            <nav className="flex flex-col gap-1.5">
              {navItems.map((item) => {
                const isActive = current === item.key;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    data-testid={`nav-rail-${item.key}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`min-h-[48px] rounded-2xl px-3.5 py-2.5 flex items-center gap-3 font-display font-extrabold text-sm tracking-tight touch-manipulation ${
                      isActive
                        ? "bg-danfo/25 text-ink border-2 border-danfo-lip hover:bg-danfo/35"
                        : "text-ink/75 border-2 border-surface hover:bg-danfo/12 hover:border-danfo-lip/55 hover:text-ink"
                    }`}
                  >
                    <span className={isActive ? "text-adire" : "text-ink/70"}>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t-2 border-line">
            {effectiveMode === "teacher" ? (
              <div
                data-testid="teacher-identity-card"
                className="min-h-[48px] rounded-2xl border-2 border-line bg-surface-soft px-3 py-2 flex items-center gap-2.5"
              >
                <span className="w-8 h-8 rounded-full bg-adire text-chalk inline-flex items-center justify-center shrink-0">
                  <BoardTeacherIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display font-extrabold text-sm leading-tight truncate">
                    {rolePrefs.teacherName || "Teacher"}
                  </div>
                  <div className="text-[11px] font-bold text-ink/65 truncate">
                    {rolePrefs.schoolName || "School Workspace"}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                href="/pupil"
                className="min-h-[48px] rounded-2xl border-2 border-line bg-surface-soft px-3 py-2 flex items-center gap-2.5 touch-manipulation hover:border-line-strong"
              >
                <AvatarBadge person={pupilPerson} size={32} ring="ink" bg="danfo" mood="happy" still />
                <div className="min-w-0 flex-1">
                  <div className="font-display font-extrabold text-sm leading-tight truncate">
                    {pupilPerson.name}
                  </div>
                  <div className="text-[11px] font-bold text-ink/65">
                    {getLiveStreakDays(progress, getTodayIsoDate())}d streak · Avatar
                  </div>
                </div>
              </Link>
            )}

            <button
              type="button"
              data-testid="rail-account-btn"
              title={authSession ? authSession.email : "Sign in or create a free account"}
              onClick={() => setAuthModalOpen(true)}
              className={`w-full min-h-[40px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer touch-manipulation ${
                authSession
                  ? "border-leaf-lip bg-leaf/15 text-ink hover:bg-leaf hover:text-chalk"
                  : "border-adire-lip bg-adire text-chalk hover:bg-ink"
              }`}
            >
              {authSession ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-leaf shrink-0" aria-hidden="true" />
                  <span className="min-w-0 text-left leading-tight [overflow-wrap:anywhere]">{authSession.email}</span>
                </>
              ) : (
                <span className="truncate">Sign In / Save Progress</span>
              )}
            </button>

            <div className="flex items-center justify-between gap-2">
              {effectiveMode === "learner" ? (
                <Link
                  href="/guide"
                  prefetch={false}
                  data-testid="nav-rail-guide"
                  aria-current={current === "guide" ? "page" : undefined}
                  className={`flex-1 min-h-[44px] rounded-xl px-3 py-2 inline-flex items-center gap-2 font-display font-bold text-xs touch-manipulation ${
                    current === "guide"
                      ? "bg-danfo/25 text-ink border-2 border-danfo-lip hover:bg-danfo/35"
                      : "bg-surface-soft text-ink/80 border-2 border-surface hover:bg-danfo/12 hover:border-danfo-lip/55 hover:text-ink"
                  }`}
                >
                  <CompassGuideIcon className="w-4 h-4 shrink-0" />
                  <span>How to Use</span>
                </Link>
              ) : (
                <span className="text-[11px] font-bold text-ink/55 px-1">
                  Settings &amp; Voice
                </span>
              )}
              <SettingsMenu tone="light" />
            </div>
          </div>
        </aside>
      )}

      {/* Mobile Top Status Bar */}
      {!immersive && (
        <header className="lg:hidden sticky top-0 z-30 bg-surface/95 border-b-2 border-line px-3 py-2 print:hidden">
          <div className="mx-auto max-w-3xl flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                href={homeHref}
                aria-label="SabiMaths Home"
                className="shrink-0 touch-manipulation"
              >
                <BrandLogo size={30} variant="dark" />
              </Link>
              {topSlot ? (
                <div className="min-w-0 flex items-center gap-1.5">{topSlot}</div>
              ) : (
                <span className="font-display font-black text-base min-[360px]:text-lg tracking-tight truncate">
                  {effectiveMode === "parent"
                    ? "Parent Hub"
                    : effectiveMode === "teacher"
                      ? "Teacher Studio"
                      : APP_NAME}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {effectiveMode !== "learner" && (
                <button
                  type="button"
                  data-testid="mobile-student-view-btn"
                  onClick={openProfilePicker}
                  className="min-h-[34px] rounded-full bg-adire text-chalk px-2.5 py-1 font-display font-extrabold text-xs inline-flex items-center whitespace-nowrap cursor-pointer touch-manipulation"
                >
                  Give to child
                </button>
              )}
              {effectiveMode === "learner" && (
                <span className="hidden sm:inline-flex rounded-full bg-danfo/25 px-2.5 py-1 font-display font-extrabold text-xs text-ink">
                  {getLiveStreakDays(progress, getTodayIsoDate())}d
                </span>
              )}
              <button
                type="button"
                data-testid="mobile-header-auth-btn"
                onClick={() => setAuthModalOpen(true)}
                className={`min-h-[34px] rounded-full border-2 px-2.5 py-1 font-display font-extrabold text-xs whitespace-nowrap cursor-pointer touch-manipulation ${
                  authSession
                    ? "border-leaf-lip bg-leaf/15 text-ink"
                    : "border-adire-lip bg-adire text-chalk"
                } ${authSession ? "hidden sm:inline-flex sm:items-center" : ""}`}
              >
                {authSession ? "Synced" : "Sign In"}
              </button>
              {effectiveMode === "learner" && (
                <Link
                  href="/pupil"
                  aria-label="Customise Avatar"
                  className="rounded-full touch-manipulation"
                >
                  <AvatarBadge person={pupilPerson} size={34} ring="ink" bg="danfo" mood="happy" still />
                </Link>
              )}
              <SettingsMenu tone="light" />
            </div>
          </div>
        </header>
      )}

      {/* Main Content + Optional Desktop Right Rail */}
      <div className={`flex-1 min-w-0 ${immersive ? "" : "pb-24 lg:pb-10"} print:pb-0`}>
        {rightRail && !immersive ? (
          <div className="mx-auto max-w-5xl px-3 sm:px-6 py-4 lg:py-7 grid grid-cols-1 xl:grid-cols-[1fr_310px] gap-6 items-start">
            <main id="main-content" tabIndex={-1} className="min-w-0 focus:outline-none">
              {pageContent}
            </main>
            <aside aria-label="Study summary" className="hidden xl:flex flex-col gap-4 sticky top-6 print:hidden">
              {rightRail}
            </aside>
          </div>
        ) : (
          <main id="main-content" tabIndex={-1} className="min-w-0 focus:outline-none">
            {pageContent}
          </main>
        )}
      </div>

      {/* Mobile Persistent Bottom Navigation Bar */}
      {!immersive && (
        <nav
          aria-label="Mobile bottom navigation"
          data-testid="app-bottom-nav"
          className={`lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t-2 border-line px-2 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] grid ${navItems.length === 5 ? "grid-cols-5" : navItems.length === 3 ? "grid-cols-3" : "grid-cols-4"} gap-1 print:hidden`}
        >
          {navItems.map((item) => {
            const isActive = current === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                data-testid={`bottom-nav-${item.key}`}
                aria-current={isActive ? "page" : undefined}
                className={`min-h-[52px] rounded-xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 font-display font-extrabold text-[11px] leading-tight touch-manipulation ${
                  isActive
                    ? "bg-danfo/25 text-ink border border-danfo-lip"
                    : "text-ink/65 border border-surface hover:bg-danfo/12 hover:border-danfo-lip/45 hover:text-ink"
                }`}
              >
                <span className={isActive ? "text-adire" : "text-ink/60"}>{item.icon}</span>
                <span className="truncate max-w-full">{item.shortLabel}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {authModalOpen && (
        <AccountAuthModal
          open={authModalOpen}
          defaultTab={authSession ? "signin" : "signup"}
          onClose={() => setAuthModalOpen(false)}
        />
      )}
    </div>
  );
}
