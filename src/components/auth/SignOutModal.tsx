// src/components/auth/SignOutModal.tsx
// "Sign out of this phone" (signed in) or "Reset this phone" (no account).
// Saves the latest progress to the account first, then removes every learner's
// progress, names and PIN from this phone and goes back to the sign-in screen.
// If the phone has a PIN and a learner is using it, the PIN is asked first.
"use client";

import { useState } from "react";
import { AdultGateModal } from "@/components/nav/AdultGateModal";
import { ModalShell } from "@/components/profiles/ModalShell";
import { clearLearnerDataOnThisPhone, joinNames, summariseLocalProgress } from "@/lib/device-reset";
import { useProfilesStore } from "@/lib/profiles-storage";
import { hasParentPin, needsPinToEnterAdult, useRolePrefs } from "@/lib/role-prefs";
import { pullAndMergeCloudAccount, signOutAccount, useAuthSession } from "@/lib/supabase-auth";

function finishAndRestart(signedIn: boolean) {
  if (signedIn) signOutAccount();
  clearLearnerDataOnThisPhone();
  // Full reload (not router.push) so no old progress stays in memory.
  window.location.replace(`${window.location.origin}/`);
}

export function SignOutModal({ onClose }: { onClose: () => void }) {
  const session = useAuthSession();
  const prefs = useRolePrefs();
  const store = useProfilesStore();
  const [unlocked, setUnlocked] = useState(() => !needsPinToEnterAdult(prefs));
  const [busy, setBusy] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  if (!unlocked) {
    return (
      <AdultGateModal
        open
        expectedPinHash={prefs.parentPinHash}
        onUnlock={() => setUnlocked(true)}
        onClose={onClose}
      />
    );
  }

  const summary = summariseLocalProgress(store);
  const who = joinNames(summary.names);
  const signedIn = Boolean(session);

  async function handleConfirm() {
    if (!signedIn) {
      finishAndRestart(false);
      return;
    }
    setBusy(true);
    setSaveFailed(false);
    // Merge with the cloud copy first so a newer save from another phone is kept.
    const res = await pullAndMergeCloudAccount();
    if (res.ok) {
      finishAndRestart(true);
      return;
    }
    setBusy(false);
    setSaveFailed(true);
  }

  return (
    <ModalShell
      label={signedIn ? "Sign out of this phone" : "Reset this phone"}
      testId="sign-out-modal"
      onClose={busy ? undefined : onClose}
      wide
    >
      <div className="w-full flex flex-col gap-3">
        <h2 className="font-display font-black text-xl text-center">
          {signedIn ? "Sign out of this phone?" : "Reset this phone?"}
        </h2>

        {signedIn ? (
          <p className="text-sm font-bold text-ink/75 leading-snug text-center">
            We&apos;ll save the latest progress to{" "}
            <span className="text-ink break-all">{session?.email || "your account"}</span>, then remove
            {who ? ` ${who}'s` : " all"} progress{hasParentPin(prefs) ? ", names and PIN" : " and names"} from
            this phone. Sign in again on any phone to get it all back.
          </p>
        ) : (
          <p className="text-sm font-bold text-ink/75 leading-snug text-center">
            This phone has no account, so {who ? `${who}'s` : "the"} progress
            {summary.totalSolved > 0 ? ` (${summary.totalSolved} answers)` : ""} is only saved here.
            Resetting deletes it for good and opens the sign-in screen.
          </p>
        )}

        {saveFailed && (
          <p
            role="status"
            data-testid="sign-out-offline"
            className="rounded-xl border-2 border-laterite-lip bg-laterite/10 px-3 py-2 text-xs font-bold text-ink leading-snug"
          >
            We couldn&apos;t reach your account, so the newest progress isn&apos;t saved yet. Connect to
            the internet and try again. If you sign out anyway, anything since the last save is lost.
          </p>
        )}

        <button
          type="button"
          disabled={busy}
          data-testid="sign-out-confirm"
          onClick={handleConfirm}
          className="min-h-[50px] rounded-2xl border-2 border-b-4 border-laterite-lip bg-laterite text-chalk px-4 font-display font-black text-sm cursor-pointer disabled:opacity-60"
        >
          {busy
            ? "Saving progress…"
            : saveFailed
              ? "Try again"
              : signedIn
                ? "Save and sign out"
                : "Delete progress and reset"}
        </button>
        {saveFailed && (
          <button
            type="button"
            data-testid="sign-out-anyway"
            onClick={() => finishAndRestart(true)}
            className="min-h-[44px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 font-display font-extrabold text-sm cursor-pointer"
          >
            Sign out anyway
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          data-testid="sign-out-cancel"
          onClick={onClose}
          className="min-h-[44px] font-display font-extrabold text-sm text-ink/70 cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </ModalShell>
  );
}
