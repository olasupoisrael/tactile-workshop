// src/components/nav/AppShell.tsx
// Role-aware persistent navigation shell:
// - Learner Mode (default): Clean 4-tab student navigation (Learn, Daily, Exams, Me) — zero adult clutter
// - Parent / Guardian Mode: Dedicated family & readiness workspace (/parent, Child's Path, Sync, Avatar)
// - Teacher Studio Mode: Dedicated classroom, WhatsApp drill & printable worksheet workspace
"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { AccountAuthModal } from "@/components/auth/AccountAuthModal";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { AdultGateModal } from "@/components/nav/AdultGateModal";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { APP_NAME } from "@/config/brand";
import { useLanguage } from "@/lib/language-prefs";
import { useProgress } from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";
import { setUserRole, useRolePrefs, type UserRole } from "@/lib/role-prefs";
import { useAuthSession } from "@/lib/supabase-auth";

export type AppNavKey =
  | "learn"
  | "daily"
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

function inferActiveKey(pathname: string): AppNavKey {
  if (pathname.startsWith("/parent")) return "parent";
  if (pathname.startsWith("/daily")) return "daily";
  if (pathname.startsWith("/exam-hall") || pathname.startsWith("/diagnostic")) return "exams";
  if (pathname.startsWith("/pupil") || pathname.startsWith("/report")) return "me";
  if (pathname.startsWith("/drill")) return "drill";
  if (pathname.startsWith("/worksheet")) return "worksheet";
  if (pathname.startsWith("/classroom")) return "teachers";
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
  const rolePrefs = useRolePrefs();
  const authSession = useAuthSession();
  const isPcm = lang === "pcm";
  const [gateTarget, setGateTarget] = useState<UserRole | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const onTeacherRoute =
    pathname.startsWith("/classroom") ||
    pathname.startsWith("/drill") ||
    pathname.startsWith("/worksheet");
  const onParentRoute = pathname.startsWith("/parent");

  const effectiveMode: UserRole = onParentRoute
    ? "parent"
    : onTeacherRoute
      ? "teacher"
      : rolePrefs.role;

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
      key: "me",
      href: "/report",
      label: "Progress Report",
      shortLabel: "Report",
      icon: <UserStarIcon />,
    },
    {
      key: "learn",
      href: "/",
      label: "Child's Path",
      shortLabel: "Path",
      icon: <PathIcon />,
    },
    {
      key: "teachers",
      href: "/worksheet",
      label: "Print Worksheets",
      shortLabel: "Print",
      icon: <BoardTeacherIcon />,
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
      key: "learn",
      href: "/",
      label: "Preview Student Path",
      shortLabel: "Student",
      icon: <PathIcon />,
    },
  ];

  const navItems =
    effectiveMode === "parent"
      ? parentNavItems
      : effectiveMode === "teacher"
        ? teacherNavItems
        : learnerNavItems;

  const pinLockActive =
    effectiveMode === "learner" && rolePrefs.parentPin.length === 4;

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary navigation"
        data-testid="app-left-rail"
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-surface border-r-2 border-line px-4 py-5 print:hidden"
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2 px-2">
            <Link
              href={effectiveMode === "parent" ? "/parent" : effectiveMode === "teacher" ? "/classroom" : "/"}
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
                {effectiveMode === "parent" ? "Parent Mode" : "Teacher Studio"}
              </span>
              <Link
                href="/"
                data-testid="switch-to-learner-btn"
                onClick={() => setUserRole("learner")}
                className="rounded-lg bg-adire text-chalk px-2.5 py-1 font-display font-extrabold text-[11px] touch-manipulation hover:bg-ink"
              >
                Student View
              </Link>
            </div>
          )}

          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive =
                current === item.key ||
                (effectiveMode === "teacher" &&
                  item.key === "teachers" &&
                  current === "teachers");
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  data-testid={`nav-rail-${item.key}`}
                  aria-current={isActive ? "page" : undefined}
                  className={`min-h-[48px] rounded-2xl px-3.5 py-2.5 flex items-center gap-3 font-display font-extrabold text-sm tracking-tight touch-manipulation ${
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

        <div className="flex flex-col gap-2 pt-4 border-t-2 border-line">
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
                {progress.streakDays}d streak · Avatar
              </div>
            </div>
          </Link>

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
                <span className="min-w-0 truncate">{authSession.email}</span>
              </>
            ) : (
              <span className="truncate">Sign In / Save Progress</span>
            )}
          </button>

          {effectiveMode === "learner" && (
            <div className="grid grid-cols-2 gap-1.5">
              {pinLockActive ? (
                <>
                  <button
                    type="button"
                    data-testid="rail-parent-btn"
                    onClick={() => setGateTarget("parent")}
                    className="min-h-[36px] rounded-xl border border-line bg-surface-soft px-2.5 py-1 font-display font-bold text-[11px] text-ink/75 cursor-pointer touch-manipulation hover:border-line-strong hover:text-ink"
                  >
                    Parents
                  </button>
                  <button
                    type="button"
                    data-testid="rail-teacher-btn"
                    onClick={() => setGateTarget("teacher")}
                    className="min-h-[36px] rounded-xl border border-line bg-surface-soft px-2.5 py-1 font-display font-bold text-[11px] text-ink/75 cursor-pointer touch-manipulation hover:border-line-strong hover:text-ink"
                  >
                    Teachers
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/parent"
                    data-testid="rail-parent-btn"
                    onClick={() => setUserRole("parent")}
                    className="min-h-[36px] rounded-xl border border-line bg-surface-soft px-2.5 py-1 font-display font-bold text-[11px] text-ink/75 inline-flex items-center justify-center touch-manipulation hover:border-line-strong hover:text-ink"
                  >
                    Parents
                  </Link>
                  <Link
                    href="/classroom"
                    data-testid="rail-teacher-btn"
                    onClick={() => setUserRole("teacher")}
                    className="min-h-[36px] rounded-xl border border-line bg-surface-soft px-2.5 py-1 font-display font-bold text-[11px] text-ink/75 inline-flex items-center justify-center touch-manipulation hover:border-line-strong hover:text-ink"
                  >
                    Teachers
                  </Link>
                </>
              )}
            </div>
          )}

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
            <Link
              href={effectiveMode === "parent" ? "/parent" : effectiveMode === "teacher" ? "/classroom" : "/"}
              aria-label="SabiMaths Home"
              className="shrink-0 touch-manipulation"
            >
              <BrandLogo size={30} variant="dark" />
            </Link>
            {topSlot ? (
              <div className="min-w-0 flex items-center gap-1.5">{topSlot}</div>
            ) : (
              <span className="font-display font-black text-lg tracking-tight truncate">
                {effectiveMode === "parent"
                  ? "Parent Hub"
                  : effectiveMode === "teacher"
                    ? "Teacher Studio"
                    : APP_NAME}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {effectiveMode !== "learner" ? (
              <Link
                href="/"
                data-testid="mobile-student-view-btn"
                onClick={() => setUserRole("learner")}
                className="min-h-[34px] rounded-full bg-adire text-chalk px-3 py-1 font-display font-extrabold text-xs inline-flex items-center touch-manipulation"
              >
                Student View
              </Link>
            ) : (
              <span className="hidden sm:inline-flex rounded-full bg-danfo/25 px-2.5 py-1 font-display font-extrabold text-xs text-ink">
                {progress.streakDays}d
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
              }`}
            >
              {authSession ? "Synced" : "Sign In"}
            </button>
            <Link
              href="/pupil"
              aria-label="Customise Avatar"
              className="rounded-full touch-manipulation"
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

      {/* Mobile Persistent 4-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        data-testid="app-bottom-nav"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t-2 border-line px-2 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] grid grid-cols-4 gap-1 print:hidden"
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

      {gateTarget && (
        <AdultGateModal
          open={Boolean(gateTarget)}
          expectedPin={rolePrefs.parentPin}
          destinationLabel={gateTarget === "parent" ? "Parent Hub" : "Teacher Studio"}
          destinationHref={gateTarget === "parent" ? "/parent" : "/classroom"}
          onClose={() => setGateTarget(null)}
          onUnlock={() => {
            const target = gateTarget;
            setGateTarget(null);
            setUserRole(target);
          }}
        />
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
