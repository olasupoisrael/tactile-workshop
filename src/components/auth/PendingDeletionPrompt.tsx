// src/components/auth/PendingDeletionPrompt.tsx
// Mounted once in RootLayout. After someone signs in to an account that is
// due to be deleted (Settings → Delete account), asks whether to keep it.
// Keeping it cancels the deletion; otherwise the phone is signed out again.
"use client";

import { useEffect, useState } from "react";
import { ModalShell } from "@/components/profiles/ModalShell";
import { clearLearnerDataOnThisPhone } from "@/lib/device-reset";
import {
  cancelAccountDeletion,
  formatDeletionDate,
  readPendingAccountDeletion,
  signOutAccount,
  useAuthSession,
} from "@/lib/supabase-auth";

export function PendingDeletionPrompt() {
  const session = useAuthSession();
  const userId = session?.userId ?? "";
  const [due, setDue] = useState<{ userId: string; date: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void readPendingAccountDeletion().then((date) => {
      if (alive && date) setDue({ userId, date });
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  if (!due || due.userId !== userId) return null;

  async function keep() {
    setBusy(true);
    setError(false);
    const ok = await cancelAccountDeletion();
    setBusy(false);
    if (ok) setDue(null);
    else setError(true);
  }

  function leave() {
    signOutAccount();
    clearLearnerDataOnThisPhone();
    window.location.replace(`${window.location.origin}/`);
  }

  return (
    <ModalShell label="Keep your account?" testId="pending-deletion-modal" wide>
      <div className="w-full flex flex-col gap-3">
        <h2 className="font-display font-black text-xl text-center">Keep your account?</h2>
        <p className="text-sm font-bold text-ink/75 leading-snug text-center">
          <span className="text-ink [overflow-wrap:anywhere]">{session?.email}</span> is set to be deleted on{" "}
          <span className="text-ink">{formatDeletionDate(due.date)}</span>.
        </p>
        {error && (
          <p role="status" className="rounded-xl border-2 border-laterite-lip bg-laterite/10 px-3 py-2 text-xs font-bold text-ink">
            Couldn&apos;t reach your account. Check the internet and try again.
          </p>
        )}
        <button
          type="button"
          disabled={busy}
          data-testid="pending-deletion-keep"
          onClick={keep}
          className="min-h-[50px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-4 font-display font-black text-sm cursor-pointer disabled:opacity-60"
        >
          {busy ? "Saving…" : "Keep my account"}
        </button>
        <button
          type="button"
          disabled={busy}
          data-testid="pending-deletion-leave"
          onClick={leave}
          className="min-h-[44px] font-display font-extrabold text-sm text-ink/70 cursor-pointer disabled:opacity-50"
        >
          No, delete it and sign out
        </button>
      </div>
    </ModalShell>
  );
}
