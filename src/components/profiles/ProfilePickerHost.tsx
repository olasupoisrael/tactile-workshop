// src/components/profiles/ProfilePickerHost.tsx
// Mounted once in the root layout: opens the "Who is using SabiMaths?" picker
// when asked, and finishes a "Forgot PIN?" reset after the adult signs in again.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProfilePickerModal } from "@/components/profiles/ProfilePickerModal";
import { SetPinModal } from "@/components/profiles/SetPinModal";
import { OPEN_PROFILE_PICKER_EVENT } from "@/lib/profile-picker-events";
import { clearPinResetPending, isPinResetPending } from "@/lib/pin-reset";
import {
  adultHomeRole,
  adultRoleHref,
  loadRolePrefs,
  saveRolePrefs,
} from "@/lib/role-prefs";
import { useAccountSyncState, useAuthSession } from "@/lib/supabase-auth";

export function ProfilePickerHost() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [newPinOpen, setNewPinOpen] = useState(false);
  const session = useAuthSession();
  const sync = useAccountSyncState();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_PROFILE_PICKER_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_PROFILE_PICKER_EVENT, onOpen);
  }, []);

  // Signed in again after "Forgot PIN?": wait for the cloud copy to land (it may
  // carry the old PIN), then clear it and ask for a new one.
  useEffect(() => {
    if (!session || sync.status === "syncing" || !isPinResetPending()) return;
    clearPinResetPending();
    const prefs = loadRolePrefs();
    const role = adultHomeRole(prefs);
    saveRolePrefs({ parentPinHash: "", role });
    const t = window.setTimeout(() => {
      setNewPinOpen(true);
      router.push(adultRoleHref(role));
    }, 0);
    return () => window.clearTimeout(t);
  }, [router, session, sync.status]);

  return (
    <>
      {open && <ProfilePickerModal onClose={() => setOpen(false)} />}
      {newPinOpen && (
        <SetPinModal
          title="Choose a new PIN"
          onClose={() => setNewPinOpen(false)}
          onDone={() => setNewPinOpen(false)}
        />
      )}
    </>
  );
}
