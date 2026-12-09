// src/components/profiles/RenameLearnerModal.tsx
// Change a learner's name after the profile was made. Used by the learner
// (their own name, from Settings) and by a parent (any child, in Parent Hub).
"use client";

import { useId, useState } from "react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { ModalShell } from "@/components/profiles/ModalShell";
import { renameLearnerProfile, useProfilesStore } from "@/lib/profiles-storage";
import { CLASS_BAND_META } from "@/lib/progress-storage";
import { MAX_NICKNAME_LENGTH, buildPersonSpec, sanitizeNickname } from "@/lib/pupil-storage";

export function RenameLearnerModal({
  profileId,
  own = false,
  onClose,
}: {
  profileId: string;
  /** true when the learner is renaming themselves ("Your name"). */
  own?: boolean;
  onClose: () => void;
}) {
  const store = useProfilesStore();
  const profile = store.profiles.find((p) => p.id === profileId);
  const [name, setName] = useState(profile?.pupil.nickname ?? "");
  const inputId = useId();

  if (!profile) return null;

  const spec = buildPersonSpec(
    { ...profile.pupil, nickname: name },
    CLASS_BAND_META[profile.progress.classBand].avatarSize,
  );
  const clean = sanitizeNickname(name);
  const unchanged = clean === profile.pupil.nickname;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!clean) return;
    renameLearnerProfile(profileId, clean);
    onClose();
  }

  return (
    <ModalShell label={own ? "Change your name" : "Change child's name"} testId="rename-learner-modal" onClose={onClose}>
      <AvatarBadge person={spec} size={64} ring="ink" bg="danfo" mood="happy" still />
      <form onSubmit={handleSave} className="w-full flex flex-col gap-3">
        <div className="text-center">
          <h2 className="font-display font-black text-xl">
            {own ? "Change your name" : `Rename ${profile.pupil.nickname || "this learner"}`}
          </h2>
          <p className="text-sm font-bold text-ink/60 leading-snug">
            {own ? "Use your first name or a nickname." : "Their progress and streak stay the same."}
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={inputId} className="font-display font-extrabold text-sm">
              Name
            </label>
            <span className="font-mono text-xs font-bold text-ink/60">
              {name.length}/{MAX_NICKNAME_LENGTH}
            </span>
          </div>
          <input
            id={inputId}
            name="learner-name"
            data-testid="rename-learner-input"
            type="text"
            value={name}
            maxLength={MAX_NICKNAME_LENGTH}
            autoComplete="off"
            spellCheck={false}
            autoFocus
            onChange={(e) => setName(e.target.value.replace(/[\r\n\t]+/g, " ").slice(0, MAX_NICKNAME_LENGTH))}
            className="w-full rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2.5 text-base font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            data-testid="rename-learner-cancel"
            onClick={onClose}
            className="min-h-[46px] flex-1 rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink font-display font-extrabold text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            data-testid="rename-learner-save"
            disabled={!clean || unchanged}
            className="min-h-[46px] flex-1 rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk font-display font-extrabold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save name
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
