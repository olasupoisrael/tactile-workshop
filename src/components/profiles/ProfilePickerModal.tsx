// src/components/profiles/ProfilePickerModal.tsx
// "Who is using SabiMaths?" Each child taps their own picture and goes
// straight in. The parent/teacher profile carries a padlock: learners need the
// PIN to open it. Going from a parent/teacher profile to a child never needs a PIN.
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { AdultAvatar } from "@/components/profiles/AdultAvatar";
import { AdultSetupModal } from "@/components/profiles/AdultSetupModal";
import { ModalShell } from "@/components/profiles/ModalShell";
import { SetPinModal } from "@/components/profiles/SetPinModal";
import { CloseIcon, LockIcon, PlusIcon } from "@/components/nav/settings-icons";
import { MAX_PROFILES, switchLearnerProfile, useProfilesStore } from "@/lib/profiles-storage";
import { CLASS_BAND_META, EXACT_CLASS_LABELS, getLiveStreakDays, getTodayIsoDate } from "@/lib/progress-storage";
import { buildPersonSpec } from "@/lib/pupil-storage";
import {
  adultDisplayName,
  adultHomeRole,
  adultRoleHref,
  adultRolesLabel,
  hasAdultProfile,
  hasParentPin,
  needsPinToEnterAdult,
  setUserRole,
  useRolePrefs,
  type AdultRole,
} from "@/lib/role-prefs";

const AdultGateModal = dynamic(
  () => import("@/components/nav/AdultGateModal").then((m) => m.AdultGateModal),
  { ssr: false },
);
const ProfileSwitcherModal = dynamic(
  () => import("@/components/profiles/ProfileSwitcherModal").then((m) => m.ProfileSwitcherModal),
  { ssr: false },
);

const tileBase =
  "relative rounded-2xl border-2 border-b-4 p-3 flex flex-col items-center text-center gap-1.5 cursor-pointer touch-manipulation active:translate-y-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire";

export function ProfilePickerModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const store = useProfilesStore();
  const prefs = useRolePrefs();
  const [gateOpen, setGateOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [pendingChildId, setPendingChildId] = useState<string | null>(null);

  const inAdultMode = prefs.role !== "learner";
  const adultExists = hasAdultProfile(prefs);
  const pinSet = hasParentPin(prefs);
  const canAddLearners = inAdultMode || !adultExists;

  function enterChild(id: string) {
    switchLearnerProfile(id);
    setUserRole("learner");
    onClose();
    router.push("/");
  }

  function pickChild(id: string) {
    // Handing the phone over without a PIN would let the child walk straight back in.
    if (inAdultMode && !pinSet) {
      setPendingChildId(id);
      return;
    }
    enterChild(id);
  }

  function enterAdult(role: AdultRole) {
    setUserRole(role);
    onClose();
    router.push(adultRoleHref(role));
  }

  function pickAdult() {
    const role = adultHomeRole(prefs);
    if (needsPinToEnterAdult(prefs)) {
      setGateOpen(true);
      return;
    }
    enterAdult(role);
  }

  if (pendingChildId) {
    return (
      <SetPinModal
        title="First, choose a PIN"
        reason="So children can't get back into your profile after you hand over the phone."
        onClose={() => setPendingChildId(null)}
        onDone={() => enterChild(pendingChildId)}
      />
    );
  }

  return (
    <ModalShell label="Who is using SabiMaths?" testId="profile-picker" onClose={onClose} full>
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display font-black text-2xl sm:text-3xl">Who is using SabiMaths?</h2>
            <p className="text-sm font-bold text-ink/60 mt-1">Tap your picture to start.</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            data-testid="profile-picker-close"
            onClick={onClose}
            className="w-11 h-11 shrink-0 rounded-full border-2 border-b-4 border-line border-b-line-strong bg-surface inline-flex items-center justify-center cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {store.profiles.map((profile) => {
            const active = !inAdultMode && profile.id === store.activeProfileId;
            const meta = CLASS_BAND_META[profile.progress.classBand];
            const person = buildPersonSpec(profile.pupil, meta.avatarSize);
            const streak = getLiveStreakDays(profile.progress, getTodayIsoDate());
            return (
              <button
                key={profile.id}
                type="button"
                data-testid={`picker-learner-${profile.id}`}
                aria-current={active ? "true" : undefined}
                onClick={() => pickChild(profile.id)}
                className={`${tileBase} ${
                  active ? "border-danfo-lip bg-danfo/20" : "border-line border-b-line-strong bg-surface hover:border-danfo-lip"
                }`}
              >
                <AvatarBadge person={person} size={76} ring="ink" bg={active ? "danfo" : "chalk"} mood="happy" still />
                <span className="font-display font-black text-base leading-tight">{person.name}</span>
                <span className="text-[11px] font-bold text-ink/60 leading-tight">
                  {profile.progress.exactLevel ? EXACT_CLASS_LABELS[profile.progress.exactLevel].short : meta.short}
                  {streak > 0 ? ` · ${streak}-day streak` : ""}
                </span>
              </button>
            );
          })}

          {adultExists ? (
            <button
              type="button"
              data-testid="picker-adult"
              onClick={pickAdult}
              className={`${tileBase} ${
                inAdultMode ? "border-danfo-lip bg-danfo/20" : "border-adire-lip/40 bg-adire/5 hover:border-adire-lip"
              }`}
            >
              <AdultAvatar who={prefs.adultAvatar} size={76} locked={pinSet && !inAdultMode} />
              <span className="font-display font-black text-base leading-tight">{adultDisplayName(prefs)}</span>
              <span className="text-[11px] font-bold text-ink/60 leading-tight">{adultRolesLabel(prefs)}</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="picker-adult-setup"
              onClick={() => setSetupOpen(true)}
              className={`${tileBase} border-dashed border-line-strong bg-surface-soft hover:border-adire-lip`}
            >
              <span className="w-[76px] h-[76px] rounded-full bg-adire/10 text-adire inline-flex items-center justify-center">
                <LockIcon className="w-8 h-8" />
              </span>
              <span className="font-display font-black text-sm leading-tight">Parent or teacher?</span>
              <span className="text-[11px] font-bold text-ink/60 leading-tight">Set up a locked profile</span>
            </button>
          )}

          {canAddLearners && store.profiles.length < MAX_PROFILES && (
            <button
              type="button"
              data-testid="picker-add-learner"
              onClick={() => setManageOpen(true)}
              className={`${tileBase} border-dashed border-line-strong bg-surface-soft hover:border-leaf-lip`}
            >
              <span className="w-[76px] h-[76px] rounded-full bg-leaf/10 text-leaf inline-flex items-center justify-center">
                <PlusIcon className="w-8 h-8" />
              </span>
              <span className="font-display font-black text-sm leading-tight">Add a child</span>
              <span className="text-[11px] font-bold text-ink/60 leading-tight">Up to {MAX_PROFILES} on one phone</span>
            </button>
          )}
        </div>

        {adultExists && pinSet && (
          <div className="rounded-2xl border-2 border-line bg-surface p-3 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-adire/10 text-adire inline-flex items-center justify-center shrink-0">
              <LockIcon className="w-5 h-5" />
            </span>
            <p className="text-xs font-bold text-ink/70 leading-snug">
              The profile with a lock belongs to a parent or teacher. Children need the PIN to open it.
            </p>
          </div>
        )}
        {inAdultMode && !pinSet && (
          <div className="rounded-2xl border-2 border-danfo-lip bg-danfo/15 p-3 text-xs font-bold text-ink leading-snug">
            You haven&apos;t set a PIN yet. You&apos;ll be asked to choose one before you hand the phone to a child.
          </div>
        )}
      </div>

      {gateOpen && (
        <AdultGateModal
          open={gateOpen}
          expectedPinHash={prefs.parentPinHash}
          onClose={() => setGateOpen(false)}
          onUnlock={() => {
            setGateOpen(false);
            enterAdult(adultHomeRole(prefs));
          }}
        />
      )}
      {setupOpen && (
        <AdultSetupModal
          onClose={() => setSetupOpen(false)}
          onDone={({ roles }) => {
            setSetupOpen(false);
            enterAdult(roles[0] ?? "parent");
          }}
        />
      )}
      {manageOpen && <ProfileSwitcherModal open={manageOpen} onClose={() => setManageOpen(false)} />}
    </ModalShell>
  );
}
