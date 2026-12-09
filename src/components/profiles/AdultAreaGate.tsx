// src/components/profiles/AdultAreaGate.tsx
// Shown instead of the Parent Hub or Teacher Studio when a learner opens
// /parent or /classroom directly. Needs the PIN once one is set; on a phone
// with no parent/teacher profile yet it offers to create one.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdultGateModal } from "@/components/nav/AdultGateModal";
import { AdultSetupModal } from "@/components/profiles/AdultSetupModal";
import { AdultAvatar } from "@/components/profiles/AdultAvatar";
import { LockIcon } from "@/components/nav/settings-icons";
import {
  ADULT_HANDOFF_GRACE_MS,
  hasAdultProfile,
  hasParentPin,
  justLeftAdultArea,
  saveRolePrefs,
  setUserRole,
  useRolePrefs,
  type AdultRole,
} from "@/lib/role-prefs";

export function AdultAreaGate({ target }: { target: AdultRole }) {
  const router = useRouter();
  const prefs = useRolePrefs();
  const adultExists = hasAdultProfile(prefs);
  const pinSet = hasParentPin(prefs);
  const [dismissed, setDismissed] = useState(false);
  // Just handed the phone to a learner: the page is about to move on, so show
  // nothing rather than flash the PIN box (or switch straight back to the adult).
  const [handingOff, setHandingOff] = useState(() => justLeftAdultArea());

  useEffect(() => {
    if (!handingOff) return;
    const t = window.setTimeout(() => setHandingOff(false), ADULT_HANDOFF_GRACE_MS);
    return () => window.clearTimeout(t);
  }, [handingOff]);

  // An adult profile without a PIN (set up before PINs were required) opens freely.
  useEffect(() => {
    if (handingOff) return;
    if (adultExists && !pinSet) {
      if (!prefs.adultRoles.includes(target)) {
        saveRolePrefs({ adultRoles: [...prefs.adultRoles, target] });
      }
      setUserRole(target);
    }
  }, [handingOff, adultExists, pinSet, prefs.adultRoles, target]);

  if (handingOff) return <div aria-busy="true" className="min-h-[50vh]" />;

  const label = target === "teacher" ? "Teacher Studio" : "Parent Hub";

  return (
    <div className="mx-auto max-w-md px-4 py-10 flex flex-col items-center gap-3 text-center" data-testid="adult-area-gate">
      {adultExists ? (
        <AdultAvatar who={prefs.adultAvatar} size={72} locked />
      ) : (
        <span className="w-[72px] h-[72px] rounded-full bg-adire/10 text-adire inline-flex items-center justify-center">
          <LockIcon className="w-8 h-8" />
        </span>
      )}
      <h1 className="font-display font-black text-2xl">{label} is for parents and teachers</h1>
      <p className="text-sm font-bold text-ink/65">
        {adultExists ? "Enter the PIN to open it." : "Set up a locked parent or teacher profile to open it."}
      </p>
      <div className="flex gap-2 pt-2">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="min-h-[46px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft px-4 font-display font-extrabold text-sm cursor-pointer"
        >
          Back to learning
        </button>
        <button
          type="button"
          data-testid="adult-area-unlock"
          onClick={() => setDismissed(false)}
          className="min-h-[46px] rounded-2xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-4 font-display font-extrabold text-sm cursor-pointer"
        >
          {adultExists ? "Enter PIN" : "Set up"}
        </button>
      </div>

      {!dismissed && adultExists && pinSet && (
        <AdultGateModal
          open
          expectedPinHash={prefs.parentPinHash}
          onClose={() => setDismissed(true)}
          onUnlock={() => {
            if (!prefs.adultRoles.includes(target)) {
              saveRolePrefs({ adultRoles: [...prefs.adultRoles, target] });
            }
            setUserRole(target);
          }}
        />
      )}
      {!dismissed && !adultExists && (
        <AdultSetupModal
          initialRoles={[target]}
          onClose={() => setDismissed(true)}
          onDone={({ roles }) => {
            const role = roles.includes(target) ? target : (roles[0] ?? target);
            setUserRole(role);
            if (role !== target) router.push(role === "teacher" ? "/classroom" : "/parent");
          }}
        />
      )}
    </div>
  );
}
