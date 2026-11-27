// src/components/auth/AccountAuthModal.tsx
// Seamless Cloud Account modal + global background auto-sync bootstrap.
"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  consumeOAuthRedirectHashIfPresent,
  isAccountAuthAvailable,
  pullAndMergeCloudAccount,
  pushCloudAccountNow,
  readAuthSession,
  requestEmailOtp,
  signInWithEmailPassword,
  signOutAccount,
  signUpWithEmailPassword,
  startGoogleOAuthRedirect,
  useAccountSyncState,
  useAuthSession,
  verifyEmailOtp,
} from "@/lib/supabase-auth";
import { useProfilesStore } from "@/lib/profiles-storage";

const noopSubscribe = () => () => {};

/**
 * Mounted once in RootLayout:
 * 1. Captures OAuth/Magic-Link URL hash tokens on return.
 * 2. Pulls & merges cloud progress on app boot when signed in.
 * 3. Silently auto-syncs local progress, avatar, and family profiles 2.5s after any change.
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
      "cast:role-prefs-change",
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
  onClose,
  onSignedIn,
}: {
  open: boolean;
  onClose: () => void;
  onSignedIn?: () => void;
}) {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const session = useAuthSession();
  const syncState = useAccountSyncState();
  const profilesStore = useProfilesStore();
  const authReady = isAccountAuthAvailable();

  const [tab, setTab] = useState<"signin" | "signup" | "otp">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const emailId = useId();
  const passwordId = useId();
  const otpId = useId();

  if (!open || !isClient) return null;

  const totalSolvedAll = profilesStore.profiles.reduce(
    (sum, p) => sum + p.progress.totalSolved,
    0,
  );

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    setBusy(true);
    if (tab === "signup") {
      const res = await signUpWithEmailPassword(email, password);
      setBusy(false);
      if (!res.ok) {
        setStatusMsg({ kind: "err", text: res.error });
        return;
      }
      if (res.needsOtp) {
        setTab("otp");
        setOtpSent(true);
        setStatusMsg({ kind: "ok", text: res.message });
        return;
      }
      onSignedIn?.();
      onClose();
      return;
    }

    const res = await signInWithEmailPassword(email, password);
    setBusy(false);
    if (!res.ok) {
      setStatusMsg({ kind: "err", text: res.error });
      return;
    }
    onSignedIn?.();
    onClose();
  }

  async function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    setBusy(true);
    if (!otpSent) {
      const res = await requestEmailOtp(email);
      setBusy(false);
      if (!res.ok) {
        setStatusMsg({ kind: "err", text: res.error });
        return;
      }
      setOtpSent(true);
      setStatusMsg({
        kind: "ok",
        text: `Sent a 6-digit login code to ${email.trim().toLowerCase()}.`,
      });
      return;
    }

    const res = await verifyEmailOtp(email, otpCode);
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
              Cloud Account · Auto-Sync
            </span>
            <h2 className="font-display font-black text-xl mt-1">
              {session ? "Account Connected" : "Save Progress to Your Account"}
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
                      ? { kind: "ok", text: "Cloud account synced up to date!" }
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
          </div>
        ) : (
          <>
            <p className="text-xs text-ink/75 leading-relaxed">
              Sign in once to automatically back up your streaks, avatar, and up to 6 children
              across phones and laptops. Existing device progress merges automatically.
            </p>

            {/* Auth Method Tabs */}
            <div className="grid grid-cols-3 gap-1 rounded-xl border-2 border-line bg-surface-soft p-1">
              {(
                [
                  { id: "signin" as const, label: "Sign In" },
                  { id: "signup" as const, label: "Create Account" },
                  { id: "otp" as const, label: "Email Code" },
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
                  className={`min-h-[38px] rounded-lg px-2 py-1 font-display font-extrabold text-xs cursor-pointer ${
                    tab === item.id
                      ? "bg-danfo text-ink"
                      : "text-ink/70 hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === "otp" ? (
              <form onSubmit={handleOtpSubmit} className="flex flex-col gap-3">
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
                    placeholder="parent.or.student@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (otpSent) setOtpSent(false);
                    }}
                    className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                  />
                </div>

                {otpSent && (
                  <div className="flex flex-col gap-1">
                    <label htmlFor={otpId} className="text-xs font-extrabold">
                      6-Digit Email Code
                    </label>
                    <input
                      id={otpId}
                      name="auth-otp"
                      data-testid="account-otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      required
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 font-mono text-base font-bold tracking-widest"
                    />
                  </div>
                )}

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

                <button
                  type="submit"
                  disabled={busy}
                  data-testid="account-submit-btn"
                  className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-black text-sm cursor-pointer hover:bg-adire hover:border-adire-lip disabled:opacity-50"
                >
                  {busy
                    ? "Please wait..."
                    : otpSent
                      ? "Verify Code & Sync"
                      : "Send 6-Digit Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-3">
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
                    placeholder="parent.or.student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor={passwordId} className="text-xs font-extrabold">
                    Password (min 6 chars)
                  </label>
                  <input
                    id={passwordId}
                    name="auth-password"
                    data-testid="account-password-input"
                    type="password"
                    required
                    minLength={6}
                    autoComplete={tab === "signup" ? "new-password" : "current-password"}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                  />
                </div>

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
                      ? "Create Account & Auto-Sync"
                      : "Sign In & Restore Progress"}
                </button>
              </form>
            )}

            <div className="border-t border-line pt-3 flex flex-col gap-2">
              <button
                type="button"
                data-testid="account-google-btn"
                onClick={startGoogleOAuthRedirect}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/25"
              >
                Continue with Google
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
