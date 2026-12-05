// src/components/auth/AccountAuthModal.tsx
// Instant 1-click Cloud Account modal (zero email confirmation wait) + global auto-sync bootstrap.
"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  consumeOAuthRedirectHashIfPresent,
  isAccountAuthAvailable,
  pullAndMergeCloudAccount,
  pushCloudAccountNow,
  readAuthSession,
  requestPasswordReset,
  signInWithEmailPassword,
  signOutAccount,
  signUpInstant,
  updateAccountPassword,
  useAccountSyncState,
  useAuthSession,
} from "@/lib/supabase-auth";
import { useProfilesStore } from "@/lib/profiles-storage";
import { sanitizeNickname, savePupilDraft, usePupilDraft } from "@/lib/pupil-storage";
import { useRolePrefs } from "@/lib/role-prefs";

const noopSubscribe = () => () => {};

/**
 * Mounted once in RootLayout:
 * 1. Pulls & merges cloud progress on app boot when signed in.
 * 2. Silently auto-syncs local progress, avatar, and family profiles 2.4s after any change.
 */
export function AccountSyncBootstrap(): null {
  useEffect(() => {
    const capturedHash = consumeOAuthRedirectHashIfPresent();
    if (!capturedHash && readAuthSession()) {
      void pullAndMergeCloudAccount();
    }

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const schedulePush = () => {
      if (!readAuthSession()) return;
      if (debounceTimer !== null) {
        clearTimeout(debounceTimer);
      }
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        void pushCloudAccountNow();
      }, 2400);
    };

    const onOnline = () => {
      if (readAuthSession()) {
        void pushCloudAccountNow();
      }
    };

    const events = [
      "cast:progress-change",
      "cast:pupil-change",
      "cast:profiles-change",
      "cast:role-change",
    ];
    for (const ev of events) {
      window.addEventListener(ev, schedulePush);
    }
    window.addEventListener("online", onOnline);

    return () => {
      if (debounceTimer !== null) clearTimeout(debounceTimer);
      for (const ev of events) {
        window.removeEventListener(ev, schedulePush);
      }
      window.removeEventListener("online", onOnline);
    };
  }, []);

  return null;
}

export function AccountAuthModal({
  open,
  defaultTab = "signup",
  onClose,
  onSignedIn,
}: {
  open: boolean;
  defaultTab?: "signup" | "signin";
  onClose: () => void;
  onSignedIn?: () => void;
}) {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const session = useAuthSession();
  const syncState = useAccountSyncState();
  const profilesStore = useProfilesStore();
  const pupilDraft = usePupilDraft();
  const rolePrefs = useRolePrefs();
  const authReady = isAccountAuthAvailable();

  const [tab, setTab] = useState<"signup" | "signin">(defaultTab);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [showChangePw, setShowChangePw] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [confirmNewPw, setConfirmNewPw] = useState("");

  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();
  const newPwId = useId();
  const confirmNewPwId = useId();

  if (!open || !isClient) return null;

  const needsFirstName =
    tab === "signup" && rolePrefs.role !== "teacher" && !pupilDraft.nickname.trim();

  const totalSolvedAll = profilesStore.profiles.reduce(
    (sum, p) => sum + p.progress.totalSolved,
    0,
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    if (tab === "signup" && password !== confirmPassword) {
      setStatusMsg({ kind: "err", text: "Passwords do not match." });
      return;
    }
    if (needsFirstName) {
      const cleanName = sanitizeNickname(firstName);
      if (cleanName) {
        savePupilDraft({ ...pupilDraft, nickname: cleanName });
      }
    }
    setBusy(true);
    const res =
      tab === "signup"
        ? await signUpInstant(email, password)
        : await signInWithEmailPassword(email, password);
    setBusy(false);

    if (!res.ok) {
      setStatusMsg({ kind: "err", text: res.error });
      return;
    }
    onSignedIn?.();
    onClose();
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cloud account sync"
      data-testid="account-auth-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-ink/55 p-4 flex items-center justify-center"
    >
      <div className="w-full max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border-2 border-line-strong bg-surface text-ink p-5 sm:p-6 flex flex-col gap-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-adire/12 text-adire px-2.5 py-0.5 font-display font-extrabold text-xs">
              SabiMaths Account
            </span>
            <h2 className="font-display font-black text-xl mt-1">
              {session
                ? "Account Connected"
                : tab === "signup"
                  ? "Create Free Account"
                  : "Sign In"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close account modal"
            data-testid="account-auth-close"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-full border-2 border-line bg-surface-soft text-ink font-display font-black text-sm cursor-pointer hover:bg-danfo/25"
          >
            ✕
          </button>
        </div>

        {!authReady ? (
          <p className="rounded-xl border border-danfo-lip bg-danfo/20 p-3 text-xs font-bold">
            Cloud accounts are disabled in this offline build. Local storage remains active.
          </p>
        ) : session ? (
          <div className="flex flex-col gap-3.5" data-testid="account-signed-in-panel">
            <div className="rounded-2xl border-2 border-leaf-lip bg-leaf/15 p-4 flex flex-col gap-1.5">
              <p className="font-display font-extrabold text-sm text-ink truncate">
                {session.email || "Signed-in learner"}
              </p>
              <p className="text-xs font-bold text-ink/75">
                {profilesStore.profiles.length} learner profile(s) · {totalSolvedAll} solved ·{" "}
                {syncState.status === "syncing"
                  ? "Syncing now..."
                  : syncState.status === "offline"
                    ? "Offline (will auto-sync when online)"
                    : "Auto-synced across devices"}
              </p>
            </div>

            {statusMsg && (
              <p
                role="status"
                className={`rounded-xl px-3 py-2 text-xs font-bold ${
                  statusMsg.kind === "ok" ? "bg-leaf text-chalk" : "bg-laterite text-chalk"
                }`}
              >
                {statusMsg.text}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                data-testid="account-sync-now-btn"
                onClick={async () => {
                  setBusy(true);
                  const res = await pullAndMergeCloudAccount();
                  setBusy(false);
                  setStatusMsg(
                    res.ok
                      ? { kind: "ok", text: "Synced across devices!" }
                      : { kind: "err", text: res.error ?? "Could not sync right now." },
                  );
                }}
                className="flex-1 min-h-[46px] rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-ink disabled:opacity-50"
              >
                {busy ? "Syncing..." : "Sync Now"}
              </button>
              <button
                type="button"
                data-testid="account-signout-btn"
                onClick={() => {
                  signOutAccount();
                  onClose();
                }}
                className="min-h-[46px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-laterite hover:border-laterite-lip hover:text-chalk"
              >
                Sign Out
              </button>
            </div>

            <div className="border-t border-line pt-3">
              <button
                type="button"
                data-testid="account-toggle-changepw-btn"
                onClick={() => {
                  setShowChangePw((v) => !v);
                  setStatusMsg(null);
                }}
                className="text-xs font-extrabold text-adire cursor-pointer hover:underline"
              >
                {showChangePw ? "Cancel Password Change" : "Change Password"}
              </button>
              {showChangePw && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setStatusMsg(null);
                    if (newPw !== confirmNewPw) {
                      setStatusMsg({ kind: "err", text: "New passwords do not match." });
                      return;
                    }
                    setBusy(true);
                    const res = await updateAccountPassword(newPw);
                    setBusy(false);
                    if (!res.ok) {
                      setStatusMsg({ kind: "err", text: res.error });
                      return;
                    }
                    setNewPw("");
                    setConfirmNewPw("");
                    setShowChangePw(false);
                    setStatusMsg({ kind: "ok", text: "Password updated." });
                  }}
                  className="mt-2.5 flex flex-col gap-2"
                >
                  <label htmlFor={newPwId} className="text-xs font-extrabold">
                    New Password (min 6 chars)
                  </label>
                  <input
                    id={newPwId}
                    name="auth-new-password"
                    type="password"
                    minLength={6}
                    required
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 text-sm font-bold"
                  />
                  <label htmlFor={confirmNewPwId} className="sr-only">
                    Confirm new password
                  </label>
                  <input
                    id={confirmNewPwId}
                    name="auth-confirm-new-password"
                    type="password"
                    minLength={6}
                    required
                    autoComplete="new-password"
                    aria-label="Confirm new password"
                    placeholder="Confirm new password"
                    value={confirmNewPw}
                    onChange={(e) => setConfirmNewPw(e.target.value)}
                    className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 text-sm font-bold"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[44px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer disabled:opacity-50"
                  >
                    {busy ? "Saving..." : "Update Password"}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs text-ink/75 leading-relaxed">
              {tab === "signup"
                ? "Save your streaks, avatar, and learners so you can continue on any phone or computer."
                : "Sign in to load your saved progress on this device."}
            </p>

            {/* Clean 2-Tab Toggle: Create Account vs Sign In */}
            <div className="grid grid-cols-2 gap-1 rounded-xl border-2 border-line bg-surface-soft p-1">
              {(
                [
                  { id: "signup" as const, label: "Create Account" },
                  { id: "signin" as const, label: "Sign In" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`account-tab-${item.id}`}
                  onClick={() => {
                    setTab(item.id);
                    setStatusMsg(null);
                  }}
                  className={`min-h-[40px] rounded-lg px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
                    tab === item.id
                      ? "bg-danfo text-ink"
                      : "text-ink/70 hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              {needsFirstName && (
                <div className="flex flex-col gap-1">
                  <label htmlFor={nameId} className="text-xs font-extrabold">
                    First Name (optional)
                  </label>
                  <input
                    id={nameId}
                    name="auth-first-name"
                    data-testid="account-name-input"
                    type="text"
                    maxLength={20}
                    autoComplete="given-name"
                    placeholder="e.g. Tunde, Amina, Chidi"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label htmlFor={emailId} className="text-xs font-extrabold">
                  Email Address
                </label>
                <input
                  id={emailId}
                  name="auth-email"
                  data-testid="account-email-input"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setStatusMsg(null);
                  }}
                  className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={passwordId} className="text-xs font-extrabold">
                    Password (min 6 chars)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-[11px] font-extrabold text-adire cursor-pointer hover:underline"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  id={passwordId}
                  name="auth-password"
                  data-testid="account-password-input"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={tab === "signup" ? "new-password" : "current-password"}
                  placeholder={tab === "signup" ? "Choose a password" : "Enter your password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setStatusMsg(null);
                  }}
                  className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                />
                {tab === "signin" && (
                  <div className="flex justify-end pt-0.5">
                    <button
                      type="button"
                      disabled={busy}
                      data-testid="account-forgot-pw-btn"
                      onClick={async () => {
                        setStatusMsg(null);
                        setBusy(true);
                        const res = await requestPasswordReset(email);
                        setBusy(false);
                        setStatusMsg(
                          res.ok
                            ? {
                                kind: "ok",
                                text: "If an account uses that email, a password reset link is on its way.",
                              }
                            : { kind: "err", text: res.error },
                        );
                      }}
                      className="text-[11px] font-extrabold text-adire cursor-pointer hover:underline disabled:opacity-50"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </div>

              {tab === "signup" && (
                <div className="flex flex-col gap-1">
                  <label htmlFor={confirmPasswordId} className="text-xs font-extrabold">
                    Confirm Password
                  </label>
                  <input
                    id={confirmPasswordId}
                    name="auth-confirm-password"
                    data-testid="account-confirm-password-input"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setStatusMsg(null);
                    }}
                    className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                  />
                </div>
              )}

              {statusMsg && (
                <p
                  role="status"
                  data-testid="account-status-msg"
                  className={`rounded-xl px-3 py-2 text-xs font-bold ${
                    statusMsg.kind === "ok" ? "bg-leaf text-chalk" : "bg-laterite text-chalk"
                  }`}
                >
                  {statusMsg.text}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                data-testid="account-submit-btn"
                className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-black text-sm cursor-pointer hover:bg-adire hover:border-adire-lip disabled:opacity-50"
              >
                {busy
                  ? "Connecting..."
                  : tab === "signup"
                    ? "Create Free Account"
                    : "Sign In"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
