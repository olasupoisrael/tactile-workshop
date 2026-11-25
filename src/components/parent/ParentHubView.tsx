// src/components/parent/ParentHubView.tsx
// Dedicated Parent, Ward & Guardian Hub (/parent):
// - Multi-child family phone switcher & Add Child
// - Plain-English readiness & weak-topic digest with 1-tap practice assignment & WhatsApp sharing
// - Shared-phone 4-digit Parent Lock PIN so young learners stay safely inside Student Mode
// - Regional curriculum & currency pack selector (NGN, GHS, KES, Global)
"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { AppShell } from "@/components/nav/AppShell";
import { ProfileSwitcherModal } from "@/components/profiles/ProfileSwitcherModal";
import {
  CLASS_BAND_META,
  useProgress,
  useTodayIsoDate,
} from "@/lib/progress-storage";
import {
  buildProgressSummary,
  buildShareText,
  buildWhatsAppUrl,
} from "@/lib/progress-share";
import { switchLearnerProfile, useProfilesStore } from "@/lib/profiles-storage";
import { buildPersonSpec, usePupilPerson } from "@/lib/pupil-storage";
import {
  REGION_PACKS,
  REGION_PACK_IDS,
  setRegionPackId,
  useRegionPackId,
} from "@/lib/region-packs";
import { saveRolePrefs, setUserRole, useRolePrefs } from "@/lib/role-prefs";

export function ParentHubView() {
  const progress = useProgress();
  const pupilPerson = usePupilPerson();
  const profilesStore = useProfilesStore();
  const rolePrefs = useRolePrefs();
  const regionPackId = useRegionPackId();
  const todayIso = useTodayIsoDate();

  const [profilesModalOpen, setProfilesModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState(rolePrefs.parentPin);
  const [pinMessage, setPinMessage] = useState<string | null>(null);
  const pinId = useId();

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
    const url = buildWhatsAppUrl(buildShareText(summary, origin));
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleSavePin(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = pinInput.replace(/\D/g, "").slice(0, 4);
    if (cleaned.length !== 4) {
      setPinMessage("Enter exactly 4 digits to enable Parent Lock.");
      return;
    }
    saveRolePrefs({ parentPin: cleaned });
    setPinMessage("Parent Lock PIN saved for this phone.");
  }

  function handleClearPin() {
    setPinInput("");
    saveRolePrefs({ parentPin: "" });
    setPinMessage("Parent Lock turned off.");
  }

  return (
    <AppShell active="parent">
      <div
        data-testid="parent-hub-view"
        className="mx-auto max-w-4xl px-3 sm:px-6 py-4 sm:py-7 flex flex-col gap-5"
      >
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
          <Link
            href="/"
            onClick={() => setUserRole("learner")}
            className="min-h-[46px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-5 py-2.5 font-display font-black text-sm inline-flex items-center hover:bg-surface"
          >
            Hand Phone to {pupilPerson.name} &rarr;
          </Link>
        </section>

        {/* Family Children Strip */}
        <section className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-black text-lg text-ink">
                Children on This Device ({profilesStore.profiles.length})
              </h2>
              <p className="text-xs text-ink/65">
                Tap a child to inspect their report or add up to 6 learners on a shared family phone.
              </p>
            </div>
            <button
              type="button"
              data-testid="parent-manage-children-btn"
              onClick={() => setProfilesModalOpen(true)}
              className="min-h-[42px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
            >
              + Add / Manage Children
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {profilesStore.profiles.map((profile) => {
              const isActive = profile.id === profilesStore.activeProfileId;
              const spec = buildPersonSpec(
                profile.pupil,
                CLASS_BAND_META[profile.progress.classBand].avatarSize,
              );
              return (
                <button
                  key={profile.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => switchLearnerProfile(profile.id)}
                  className={`rounded-2xl border-2 p-3 text-left flex items-center gap-3 cursor-pointer ${
                    isActive
                      ? "border-danfo-lip bg-danfo/20 text-ink"
                      : "border-line bg-surface-soft text-ink hover:border-line-strong"
                  }`}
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
                WhatsApp Summary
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
                        href={`/${t.worldId}?topic=${encodeURIComponent(t.topicId)}`}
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

        {/* Parent Lock PIN & Regional Currency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <form
            onSubmit={handleSavePin}
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3"
          >
            <div>
              <h2 className="font-display font-black text-base text-ink">
                Shared-Phone Parent Lock{" "}
                {rolePrefs.parentPin ? "(Active)" : "(Optional)"}
              </h2>
              <p className="text-xs text-ink/70 mt-0.5">
                Set a 4-digit PIN so children in Student Mode cannot open Parent or Teacher settings without your PIN.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor={pinId} className="sr-only">
                4-digit Parent PIN
              </label>
              <input
                id={pinId}
                name="parent-lock-pin"
                data-testid="parent-pin-input"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4));
                  setPinMessage(null);
                }}
                placeholder="4-digit PIN (e.g. 2580)"
                className="flex-1 min-w-0 min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-mono text-sm font-bold"
              />
              <button
                type="submit"
                data-testid="parent-pin-save-btn"
                className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer"
              >
                Save PIN
              </button>
              {rolePrefs.parentPin && (
                <button
                  type="button"
                  onClick={handleClearPin}
                  className="min-h-[44px] rounded-xl border border-line-strong bg-surface-soft text-ink px-3 py-2 font-display font-bold text-xs cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {pinMessage && (
              <p className="text-xs font-bold text-leaf">{pinMessage}</p>
            )}
          </form>

          <section className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3">
            <div>
              <h2 className="font-display font-black text-base text-ink">
                Curriculum &amp; Currency Pack
              </h2>
              <p className="text-xs text-ink/70 mt-0.5">
                Adapts money questions and exam labels for your home country.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Region pack">
              {REGION_PACK_IDS.map((id) => {
                const pack = REGION_PACKS[id];
                const active = regionPackId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRegionPackId(id)}
                    className={`min-h-[42px] rounded-xl border-2 px-2.5 py-1.5 text-left font-display font-extrabold text-xs cursor-pointer ${
                      active
                        ? "border-adire-lip bg-adire text-chalk"
                        : "border-line bg-surface-soft text-ink hover:border-line-strong"
                    }`}
                  >
                    {pack.label} ({pack.currencySymbol})
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {profilesModalOpen && (
        <ProfileSwitcherModal
          open={profilesModalOpen}
          onClose={() => setProfilesModalOpen(false)}
        />
      )}
    </AppShell>
  );
}
