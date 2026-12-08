// src/components/profiles/AdultSetupModal.tsx
// Creates the locked parent/teacher profile on this phone: picture, name,
// "I'm a parent / teacher / both", then a 4-digit PIN.
"use client";

import { useId, useState } from "react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { ModalShell } from "@/components/profiles/ModalShell";
import { SetPinModal } from "@/components/profiles/SetPinModal";
import {
  ADULT_AVATARS,
  saveRolePrefs,
  useRolePrefs,
  type AdultAvatar,
  type AdultRole,
} from "@/lib/role-prefs";

export type AdultSetupResult = {
  roles: AdultRole[];
  childName: string;
};

export function AdultSetupModal({
  initialRoles = ["parent"],
  askChildName = false,
  onDone,
  onClose,
}: {
  initialRoles?: AdultRole[];
  askChildName?: boolean;
  onDone: (result: AdultSetupResult) => void;
  onClose: () => void;
}) {
  const prefs = useRolePrefs();
  const nameId = useId();
  const schoolId = useId();
  const childId = useId();
  const [avatar, setAvatar] = useState<AdultAvatar>(
    prefs.adultName ? prefs.adultAvatar : initialRoles.includes("teacher") ? "mr-bello" : "mama-ngozi",
  );
  const [name, setName] = useState(prefs.adultName || prefs.teacherName);
  const [roles, setRoles] = useState<AdultRole[]>(
    prefs.adultRoles.length ? prefs.adultRoles : initialRoles,
  );
  const [school, setSchool] = useState(prefs.schoolName);
  const [childName, setChildName] = useState("");
  const [pinStep, setPinStep] = useState(false);

  function toggleRole(role: AdultRole) {
    setRoles((cur) => {
      if (cur.includes(role)) return cur.length > 1 ? cur.filter((r) => r !== role) : cur;
      return (["parent", "teacher"] as const).filter((r) => r === role || cur.includes(r));
    });
  }

  function saveDetails() {
    const cleanName = name.trim().slice(0, 24);
    saveRolePrefs({
      adultName: cleanName,
      adultRoles: roles,
      adultAvatar: avatar,
      ...(roles.includes("teacher")
        ? { teacherName: cleanName || prefs.teacherName, schoolName: school.trim().slice(0, 40) }
        : {}),
    });
  }

  if (pinStep) {
    return (
      <SetPinModal
        reason="Children will need this PIN to open your profile. Don't share it with them."
        onClose={() => setPinStep(false)}
        onDone={() => onDone({ roles, childName: childName.trim().slice(0, 20) })}
      />
    );
  }

  const inputClass =
    "w-full min-h-[48px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 font-display font-bold text-base text-ink placeholder:text-ink/45 focus-visible:outline-2 focus-visible:outline-adire";

  return (
    <ModalShell label="Set up your profile" testId="adult-setup-modal" onClose={onClose} wide>
      <form
        className="w-full flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          saveDetails();
          if (prefs.parentPinHash) {
            onDone({ roles, childName: childName.trim().slice(0, 20) });
          } else {
            setPinStep(true);
          }
        }}
      >
        <div className="text-center">
          <h2 className="font-display font-black text-xl">Your parent or teacher profile</h2>
          <p className="text-sm font-bold text-ink/60">It stays locked so children can&apos;t open it.</p>
        </div>

        <div className="flex justify-center gap-2" role="radiogroup" aria-label="Your picture">
          {ADULT_AVATARS.map((id) => {
            const active = avatar === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`Picture ${ADULT_AVATARS.indexOf(id) + 1}`}
                data-testid={`adult-avatar-${id}`}
                onClick={() => setAvatar(id)}
                className={`rounded-full p-0.5 border-[3px] cursor-pointer ${active ? "border-danfo-lip" : "border-transparent"}`}
              >
                <AvatarBadge who={id} size={56} ring="ink" bg={active ? "danfo" : "chalk"} mood="happy" still />
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={nameId} className="font-display font-extrabold text-xs">
            Your name
          </label>
          <input
            id={nameId}
            name="adult-name"
            data-testid="adult-name-input"
            required
            maxLength={24}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mr Israel, Mummy Tobi"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-display font-extrabold text-xs">I am a… (pick one or both)</span>
          <div className="grid grid-cols-2 gap-2">
            {(["parent", "teacher"] as const).map((r) => {
              const active = roles.includes(r);
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={active}
                  data-testid={`adult-role-${r}`}
                  onClick={() => toggleRole(r)}
                  className={`min-h-[46px] rounded-xl border-2 border-b-4 px-3 font-display font-extrabold text-sm cursor-pointer ${
                    active
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
                  }`}
                >
                  {r === "parent" ? "Parent / Guardian" : "Teacher"}
                </button>
              );
            })}
          </div>
        </div>

        {roles.includes("teacher") && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={schoolId} className="font-display font-extrabold text-xs">
              School name (optional)
            </label>
            <input
              id={schoolId}
              name="school-name"
              maxLength={40}
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder="e.g. Unity Secondary School"
              className={inputClass}
            />
          </div>
        )}

        {askChildName && roles.includes("parent") && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={childId} className="font-display font-extrabold text-xs">
              Your child&apos;s first name (optional)
            </label>
            <input
              id={childId}
              name="child-name"
              data-testid="adult-child-name-input"
              maxLength={20}
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="e.g. Kemi, Yusuf"
              className={inputClass}
            />
          </div>
        )}

        <button
          type="submit"
          data-testid="adult-setup-next"
          disabled={!name.trim()}
          className="min-h-[50px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk font-display font-black text-base cursor-pointer disabled:opacity-45"
        >
          {prefs.parentPinHash ? "Save" : "Next: choose a PIN"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[38px] font-display font-extrabold text-sm text-ink/70 cursor-pointer"
        >
          Cancel
        </button>
      </form>
    </ModalShell>
  );
}
