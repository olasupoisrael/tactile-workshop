// src/components/parent/ParentHubView.tsx
// Dedicated Parent, Ward & Guardian Hub (/parent):
// - Multi-child family phone switcher & Add Child
// - Plain-English readiness & weak-topic digest with 1-tap practice assignment & WhatsApp sharing
// - Profile PIN so young learners stay safely inside learner mode
// - Regional curriculum & currency pack selector (NGN, GHS, KES, Global)
"use client";

import { useState } from "react";
import Link from "next/link";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { AccountAuthModal } from "@/components/auth/AccountAuthModal";
import { AppShell } from "@/components/nav/AppShell";
import { ProfileSwitcherModal } from "@/components/profiles/ProfileSwitcherModal";
import { RenameLearnerModal } from "@/components/profiles/RenameLearnerModal";
import { PencilIcon } from "@/components/nav/settings-icons";
import {
  CLASS_BAND_META,
  useProgress,
  useTodayIsoDate,
} from "@/lib/progress-storage";
import {
  buildProgressSummary,
  buildWhatsAppUrl,
  buildParentWeeklyText,
} from "@/lib/progress-share";
import { switchLearnerProfile, useProfilesStore } from "@/lib/profiles-storage";
import { buildPersonSpec, usePupilPerson } from "@/lib/pupil-storage";
import { ParentHubTabs } from "@/components/nav/HubTabs";
import { hasParentPin, setUserRole, useRolePrefs } from "@/lib/role-prefs";
import { openProfilePicker } from "@/lib/profile-picker-events";
import { SetPinModal } from "@/components/profiles/SetPinModal";
import { useAuthSession } from "@/lib/supabase-auth";

export function ParentHubView() {
  const progress = useProgress();
  const pupilPerson = usePupilPerson();
  const profilesStore = useProfilesStore();
  const rolePrefs = useRolePrefs();
  const authSession = useAuthSession();
  const todayIso = useTodayIsoDate();

  const [profilesModalOpen, setProfilesModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [renameId, setRenameId] = useState<string | null>(null);

  const band = progress.classBand;
  const summary = buildProgressSummary(progress, pupilPerson.name, band, todayIso);
  const overallMastery = Math.round(
    summary.worlds.reduce((acc, w) => acc + w.masteryPct, 0) /
      Math.max(1, summary.worlds.length),
  );
  const strongestWorlds = [...summary.worlds]
    .filter((w) => w.masteryPct > 0)
    .sort((a, b) => b.masteryPct - a.masteryPct)
    .slice(0, 2);

  function handleShareWhatsApp() {
    const origin = typeof window !== "undefined" ? window.location.origin : undefined;
    const url = buildWhatsAppUrl(buildParentWeeklyText(summary, origin));
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <AppShell active="parent">
      <div
        data-testid="parent-hub-view"
        className="mx-auto max-w-4xl px-3 sm:px-6 py-4 sm:py-7 flex flex-col gap-5"
      >
        <ParentHubTabs active="family" />

        {/* Header Banner */}
        <section className="rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-danfo text-ink px-3 py-0.5 font-display font-extrabold text-xs">
              Parent &amp; Guardian Hub
            </span>
            <h1 className="font-display font-black text-2xl sm:text-3xl mt-1.5">
              Family Learning Overview
            </h1>
            <p className="text-xs sm:text-sm text-chalk/85 mt-0.5">
              Track your child&apos;s maths mastery, manage siblings on one phone, and lock adult settings.
            </p>
          </div>
          <button
            type="button"
            data-testid="parent-hand-phone-btn"
            onClick={openProfilePicker}
            className="min-h-[46px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-5 py-2.5 font-display font-black text-sm inline-flex items-center cursor-pointer hover:bg-surface"
          >
            Give phone to a child &rarr;
          </button>
        </section>

        {/* Family Children Strip */}
        <section className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-black text-lg text-ink">
                Children on This Device ({profilesStore.profiles.length})
              </h2>
              <p className="text-xs text-ink/65">
                Tap a child to see their report, or Rename to change their name. Up to 6 learners per phone.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="parent-account-sync-btn"
                onClick={() => setAuthModalOpen(true)}
                className={`min-h-[42px] max-w-full rounded-xl border-2 border-b-4 px-4 py-2 font-display font-extrabold text-xs cursor-pointer [overflow-wrap:anywhere] ${
                  authSession
                    ? "border-leaf-lip bg-leaf text-chalk hover:bg-ink"
                    : "border-danfo-lip bg-danfo text-ink hover:bg-ankara hover:border-ankara-lip"
                }`}
              >
                {authSession ? `Account Synced (${authSession.email})` : "Save Family to Account"}
              </button>
              <button
                type="button"
                data-testid="parent-manage-children-btn"
                onClick={() => setProfilesModalOpen(true)}
                className="min-h-[42px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
              >
                + Add / Manage Children
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {profilesStore.profiles.map((profile) => {
              const isActive = profile.id === profilesStore.activeProfileId;
              const spec = buildPersonSpec(
                profile.pupil,
                CLASS_BAND_META[profile.progress.classBand].avatarSize,
              );
              return (
                <div
                  key={profile.id}
                  data-testid={`parent-child-card-${profile.id}`}
                  className={`rounded-2xl border-2 overflow-hidden flex items-stretch ${
                    isActive
                      ? "border-danfo-lip bg-danfo/20 text-ink"
                      : "border-line bg-surface-soft text-ink hover:border-line-strong"
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => switchLearnerProfile(profile.id)}
                    className="min-w-0 flex-1 p-3 text-left flex items-center gap-3 cursor-pointer"
                  >
                    <AvatarBadge person={spec} size={42} ring="ink" bg="danfo" mood="happy" still />
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-extrabold text-sm truncate">{spec.name}</p>
                      <p className="text-xs font-bold text-ink/65">
                        {CLASS_BAND_META[profile.progress.classBand].short} ·{" "}
                        {profile.progress.totalSolved} solved
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    data-testid={`parent-rename-child-${profile.id}`}
                    aria-label={`Change ${spec.name}'s name`}
                    onClick={() => setRenameId(profile.id)}
                    className="shrink-0 min-w-[48px] px-2 flex flex-col items-center justify-center gap-0.5 border-l-2 border-line text-adire font-display font-extrabold text-[11px] cursor-pointer hover:bg-adire/10"
                  >
                    <PencilIcon className="w-4 h-4" />
                    Rename
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Active Child Weekly Readiness Summary */}
        <section className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex items-center gap-3">
              <AvatarBadge person={pupilPerson} size={52} ring="ink" bg="danfo" mood="happy" still />
              <div>
                <h2 className="font-display font-black text-xl text-ink">
                  {pupilPerson.name}&apos;s Readiness ({CLASS_BAND_META[band].short})
                </h2>
                <p className="text-xs font-bold text-ink/65">
                  {summary.streakDays}d streak · {summary.totalSolved} questions solved ·{" "}
                  {overallMastery}% overall curriculum mastery
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="min-h-[42px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
              >
                Weekly Update on WhatsApp
              </button>
              <Link
                href="/report"
                className="min-h-[42px] rounded-xl border-2 border-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs inline-flex items-center hover:bg-danfo/25"
              >
                Full Printable Report &amp; Sync
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-line bg-surface-soft p-3.5 flex flex-col gap-2">
              <h3 className="font-display font-extrabold text-sm text-leaf">
                Strongest Areas
              </h3>
              {strongestWorlds.length === 0 ? (
                <p className="text-xs text-ink/70">
                  Complete one 5-question round with {pupilPerson.name} to unlock strengths.
                </p>
              ) : (
                <ul className="flex flex-col gap-1.5 text-xs font-bold">
                  {strongestWorlds.map((w) => (
                    <li
                      key={w.worldId}
                      className="rounded-xl bg-surface px-3 py-2 flex items-center justify-between"
                    >
                      <span>{w.title}</span>
                      <span className="font-mono text-leaf">{w.masteryPct}%</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-surface-soft p-3.5 flex flex-col gap-2">
              <h3 className="font-display font-extrabold text-sm text-laterite">
                Topics Needing Practice Next
              </h3>
              {summary.weakTopics.length === 0 ? (
                <p className="text-xs text-ink/70">
                  No weak topics flagged right now — steady progress!
                </p>
              ) : (
                <ul className="flex flex-col gap-1.5 text-xs">
                  {summary.weakTopics.slice(0, 3).map((t) => (
                    <li
                      key={`${t.worldId}-${t.topicId}`}
                      className="rounded-xl bg-surface px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <span className="font-bold truncate">{t.topicLabel}</span>
                      <Link
                        href={t.href}
                        onClick={() => setUserRole("learner")}
                        className="shrink-0 rounded-lg bg-danfo text-ink px-2.5 py-1 font-display font-extrabold text-[11px]"
                      >
                        Start 5-Q Fix &rarr;
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Profile PIN: keeps children out of the parent/teacher profile */}
        <section className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="font-display font-black text-base text-ink">
              Profile PIN {hasParentPin(rolePrefs) ? "(On)" : "(Not set)"}
            </h2>
            <p className="text-xs text-ink/70 mt-0.5">
              Children need this 4-digit PIN to open your parent or teacher profile.
            </p>
          </div>
          <button
            type="button"
            data-testid="parent-pin-save-btn"
            onClick={() => setPinModalOpen(true)}
            className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer shrink-0"
          >
            {hasParentPin(rolePrefs) ? "Change PIN" : "Set PIN"}
          </button>
        </section>
      </div>

      {pinModalOpen && (
        <SetPinModal
          title={hasParentPin(rolePrefs) ? "Choose a new PIN" : undefined}
          onClose={() => setPinModalOpen(false)}
          onDone={() => setPinModalOpen(false)}
        />
      )}

      {renameId && <RenameLearnerModal profileId={renameId} onClose={() => setRenameId(null)} />}

      {profilesModalOpen && (
        <ProfileSwitcherModal
          open={profilesModalOpen}
          onClose={() => setProfilesModalOpen(false)}
        />
      )}

      {authModalOpen && (
        <AccountAuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />
      )}
    </AppShell>
  );
}
