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
import { AppShell } from "@/components/nav/AppShell";
import { ProfileSwitcherModal } from "@/components/profiles/ProfileSwitcherModal";
import { AdultFeedbackSection } from "@/components/feedback/AdultFeedbackSection";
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
import { SetPinModal } from "@/components/profiles/SetPinModal";
import { PLAY_LIMITS, setPlayLimit, usePlayLimit } from "@/lib/rest-time";
import { PracticeReminder } from "@/components/parent/PracticeReminder";

export function ParentHubView() {
  const progress = useProgress();
  const pupilPerson = usePupilPerson();
  const profilesStore = useProfilesStore();
  const rolePrefs = useRolePrefs();
  const todayIso = useTodayIsoDate();
  const playLimit = usePlayLimit();

  const [profilesModalOpen, setProfilesModalOpen] = useState(false);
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

        <h1 className="sr-only">Parent Hub</h1>

        {/* Family Children Strip */}
        <section className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-black text-lg text-ink">
                Children on This Device ({profilesStore.profiles.length})
              </h2>
              <p className="text-xs text-ink/65">
                Tap a child to see their report.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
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
                  {pupilPerson.name}&apos;s Readiness{" "}
                  <span className="whitespace-nowrap">({CLASS_BAND_META[band].short})</span>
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

        {/* Daily practice time: a soft limit; the child finishes the round they're on */}
        <section
          data-testid="parent-play-limit"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3"
        >
          <div>
            <h2 className="font-display font-black text-base text-ink">Daily practice time</h2>
            <p className="text-xs text-ink/70 mt-0.5">After this, practice stops for the day once the current round ends.</p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Daily practice time">
            {PLAY_LIMITS.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={playLimit === m}
                data-testid={`parent-play-limit-${m}`}
                onClick={() => setPlayLimit(m)}
                className={`min-h-[40px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
                  playLimit === m
                    ? "border-adire-lip bg-adire text-chalk"
                    : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
                }`}
              >
                {m === 0 ? "No limit" : `${m} min`}
              </button>
            ))}
          </div>
        </section>

        <PracticeReminder />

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
        <AdultFeedbackSection audience="parent" />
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
    </AppShell>
  );
}
