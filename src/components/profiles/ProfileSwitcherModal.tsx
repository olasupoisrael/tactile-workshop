// src/components/profiles/ProfileSwitcherModal.tsx
// Shared-phone multi-profile switcher ("Who's learning?"): lets up to 6 siblings
// share one Android phone with separate avatars, class tracks, streaks, and mastery.
"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { SPRINGS } from "@/config/motion";
import { SKINS, type Skin } from "@/config/palette";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  MAX_PROFILES,
  createLearnerProfile,
  deleteLearnerProfile,
  switchLearnerProfile,
  useProfilesStore,
} from "@/lib/profiles-storage";
import { CLASS_BANDS, CLASS_BAND_META, getLiveStreakDays, getTodayIsoDate, type ClassBand } from "@/lib/progress-storage";
import { buildPersonSpec } from "@/lib/pupil-storage";

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const SKIN_BG_CLASS: Record<Skin, string> = {
  1: "bg-skin1",
  2: "bg-skin2",
  3: "bg-skin3",
  4: "bg-skin4",
  5: "bg-skin5",
  6: "bg-skin6",
};

export function ProfileSwitcherModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);
  const store = useProfilesStore();
  const motionEnabled = useMotionEnabled();
  const still = !motionEnabled;
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const [adding, setAdding] = useState(false);
  const [nickname, setNickname] = useState("");
  const [band, setBand] = useState<ClassBand>("p4_6");
  // No default: a parent picks boy or girl for each child.
  const [gender, setGender] = useState<"boy" | "girl" | null>(null);
  const [skin, setSkin] = useState<Skin>(4);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const nameId = useId();

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!gender) return;
    createLearnerProfile({
      nickname: nickname.trim() || `Learner ${store.profiles.length + 1}`,
      classBand: band,
      gender,
      skin,
    });
    setNickname("");
    setGender(null);
    setAdding(false);
    onClose();
  }

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="profile-switcher-backdrop"
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={still ? undefined : { opacity: 0 }}
          transition={SPRINGS.snap}
          className="fixed inset-0 z-[70] bg-ink/60 p-3 sm:p-6 flex items-center justify-center overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-switcher-title"
            data-testid="profile-switcher-modal"
            initial={still ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={still ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
            transition={SPRINGS.panel}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink p-4 sm:p-6 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-line pb-3">
              <div>
                <span className="inline-block rounded-full border border-danfo-lip bg-danfo/30 text-ink px-2.5 py-0.5 font-display font-extrabold text-[11px]">
                  Shared Device · Up to {MAX_PROFILES} Learners
                </span>
                <h2
                  id="profile-switcher-title"
                  className="font-display font-black text-xl sm:text-2xl mt-1"
                >
                  Who is Learning?
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close learner switcher"
                data-testid="profile-switcher-close"
                className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/25"
              >
                ✕
              </button>
            </div>

            {/* Profile List */}
            <div className="flex flex-col gap-2.5" data-testid="profile-list">
              {store.profiles.map((profile) => {
                const isActive = profile.id === store.activeProfileId;
                const bandMeta = CLASS_BAND_META[profile.progress.classBand];
                const person = buildPersonSpec(profile.pupil, bandMeta.avatarSize);
                const confirmingDelete = confirmDeleteId === profile.id;

                return (
                  <div
                    key={profile.id}
                    data-testid={`profile-item-${profile.id}`}
                    className={`rounded-2xl border-2 border-b-4 p-3 flex flex-col gap-2 ${
                      isActive
                        ? "border-danfo-lip bg-danfo/20"
                        : "border-line border-b-line-strong bg-surface-soft"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          switchLearnerProfile(profile.id);
                          onClose();
                        }}
                        data-testid={`profile-select-${profile.id}`}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <AvatarBadge
                          person={person}
                          size={48}
                          ring="ink"
                          bg={isActive ? "danfo" : "chalk"}
                          mood="happy"
                          still={still}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-display font-extrabold text-base truncate">
                              {person.name}
                            </span>
                            {isActive && (
                              <span className="rounded-full bg-leaf text-chalk px-2 py-0.5 text-[10px] font-extrabold shrink-0">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-ink/70 truncate">
                            {bandMeta.track.en}
                          </div>
                          <div className="font-mono text-[11px] font-bold text-ink/60">
                            {profile.progress.totalSolved} solved · {getLiveStreakDays(profile.progress, getTodayIsoDate())}d streak
                          </div>
                        </div>
                      </button>

                      {store.profiles.length > 1 && !confirmingDelete && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(profile.id)}
                          aria-label={`Remove ${person.name}`}
                          className="min-h-[44px] rounded-xl border border-line-strong bg-surface text-ink/75 px-3 py-1 font-display font-extrabold text-xs cursor-pointer hover:bg-laterite hover:text-chalk hover:border-laterite-lip shrink-0"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {confirmingDelete && (
                      <div className="rounded-xl border border-line-strong bg-surface p-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold">
                          Delete {person.name}&apos;s local progress?
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              deleteLearnerProfile(profile.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[40px] rounded-xl border-2 border-laterite-lip bg-laterite text-chalk px-3 py-1 font-display font-extrabold text-xs cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[40px] rounded-xl border border-line-strong bg-surface-soft text-ink px-3 py-1 font-display font-extrabold text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add Sibling Form */}
            {adding ? (
              <form
                onSubmit={handleCreate}
                data-testid="add-profile-form"
                className="rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-4 flex flex-col gap-3"
              >
                <h3 className="font-display font-extrabold text-base">Add Learner on This Phone</h3>

                <div className="flex flex-col gap-1">
                  <label htmlFor={nameId} className="text-xs font-extrabold text-chalk/90">
                    Name or Nickname
                  </label>
                  <input
                    id={nameId}
                    name="learner-nickname"
                    data-testid="add-profile-name"
                    type="text"
                    maxLength={16}
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="e.g. Amaka, Tobi, Yusuf"
                    className="min-h-[44px] rounded-xl border-2 border-line bg-surface text-ink px-3 py-2 font-bold text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-extrabold text-chalk/90">Class Level</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CLASS_BANDS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        aria-pressed={band === b}
                        data-testid={`add-profile-band-${b}`}
                        onClick={() => setBand(b)}
                        className={`min-h-[44px] rounded-xl border-2 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
                          band === b
                            ? "border-danfo-lip bg-danfo text-ink"
                            : "border-line bg-surface text-ink"
                        }`}
                      >
                        {CLASS_BAND_META[b].short}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-xl border border-line bg-surface p-0.5 gap-0.5">
                    {(["boy", "girl"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={gender === g}
                        data-testid={`add-profile-gender-${g}`}
                        onClick={() => setGender(g)}
                        className={`min-h-[40px] rounded-lg px-3 py-1 font-display font-extrabold text-xs capitalize cursor-pointer ${
                          gender === g ? "bg-adire text-chalk" : "bg-surface text-ink"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5" role="group" aria-label="Skin tone">
                    {SKINS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-label={`Skin tone ${s}`}
                        aria-pressed={skin === s}
                        onClick={() => setSkin(s)}
                        className={`w-8 h-8 rounded-full border-2 cursor-pointer ${SKIN_BG_CLASS[s]} ${
                          skin === s ? "border-danfo ring-2 ring-chalk" : "border-ink"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    data-testid="add-profile-submit"
                    disabled={!gender}
                    className="min-h-[44px] flex-1 rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-4 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Create &amp; Switch
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdding(false)}
                    className="min-h-[44px] rounded-2xl border border-chalk/40 bg-ink/35 text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              store.profiles.length < MAX_PROFILES && (
                <button
                  type="button"
                  data-testid="add-profile-open"
                  onClick={() => setAdding(true)}
                  className="min-h-[48px] w-full rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-ink hover:text-danfo"
                >
                  + Add Sibling / Learner
                </button>
              )
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
