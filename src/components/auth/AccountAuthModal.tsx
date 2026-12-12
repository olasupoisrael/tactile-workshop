// src/components/auth/AccountAuthModal.tsx
// Cloud Account modal: Continue with Google, or email + password confirmed with a 6-digit
// code typed into the app (no links to click). Forgot password uses a code too.
"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  isAccountAuthAvailable,
  normaliseEmailCode,
  pullAndMergeCloudAccount,
  requestPasswordReset,
  resendSignupCode,
  signInWithEmailPassword,
  signUpWithEmailCode,
  startGoogleSignIn,
  updateAccountPassword,
  verifyEmailCode,
  useAccountSyncState,
  useAuthSession,
} from "@/lib/supabase-auth";
import { GoogleLogo } from "./GoogleLogo";
import { SignOutModal } from "./SignOutModal";
import { useProfilesStore } from "@/lib/profiles-storage";
import { sanitizeNickname, savePupilDraft, usePupilDraft } from "@/lib/pupil-storage";
import { useRolePrefs } from "@/lib/role-prefs";

const noopSubscribe = () => () => {};
const RESEND_COOLDOWN_SECONDS = 60;

export { AccountSyncBootstrap } from "./AccountSyncBootstrap";

export function AccountAuthModal({
  open,
  defaultTab = "signup",
  onClose,
  onSignedIn,
  emailOnly = false,
}: {
  open: boolean;
  defaultTab?: "signup" | "signin";
  onClose: () => void;
  onSignedIn?: () => void;
  /** Opened from a screen that already shows Continue with Google: show only the email form. */
  emailOnly?: boolean;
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
  const [step, setStep] = useState<"form" | "code" | "reset">("form");
  const [code, setCode] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();
  const newPwId = useId();
  const confirmNewPwId = useId();
  const codeId = useId();
  const resetPwId = useId();
  const resetConfirmId = useId();

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => Math.max(0, n - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  if (!open || !isClient) return null;
  if (signOutOpen) return <SignOutModal onClose={() => setSignOutOpen(false)} />;

  const needsFirstName =
    tab === "signup" && rolePrefs.role !== "teacher" && !pupilDraft.nickname.trim();

  const totalSolvedAll = profilesStore.profiles.reduce(
    (sum, p) => sum + p.progress.totalSolved,
    0,
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMsg(null);
    // Read what is really in the boxes. A phone's saved-password autofill
    // (iPhone home-screen app especially) can fill a box without telling
    // React, so the typed-state copy may be empty or out of date.
    const form = new FormData(e.currentTarget);
    const boxValue = (name: string, fallback: string) => {
      const v = form.get(name);
      return typeof v === "string" && v !== "" ? v : fallback;
    };
    const formEmail = boxValue("auth-email", email);
    const formPassword = boxValue("auth-password", password);
    const formConfirm = boxValue("auth-confirm-password", confirmPassword);
    if (formEmail !== email) setEmail(formEmail);
    if (formPassword !== password) setPassword(formPassword);
    if (tab === "signup" && formPassword !== formConfirm) {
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
        ? await signUpWithEmailCode(formEmail, formPassword)
        : await signInWithEmailPassword(formEmail, formPassword);
    setBusy(false);

    if (!res.ok) {
      if (res.needsCode) {
        openCodeStep("code");
        if (res.error) setStatusMsg({ kind: "err", text: res.error });
        else if (tab === "signin") {
          setStatusMsg({
            kind: "ok",
            text: "This email isn't confirmed yet. We've sent you a new code.",
          });
        }
        return;
      }
      setStatusMsg({ kind: "err", text: res.error });
      return;
    }
    finishSignIn();
  }

  function openCodeStep(next: "code" | "reset") {
    setStep(next);
    setCode("");
    setNewPw("");
    setConfirmNewPw("");
    setResendIn(RESEND_COOLDOWN_SECONDS);
    setStatusMsg(null);
  }

  function finishSignIn() {
    setStep("form");
    setCode("");
    setPassword("");
    setConfirmPassword("");
    setNewPw("");
    setConfirmNewPw("");
    onSignedIn?.();
    onClose();
  }

  async function handleForgotPassword() {
    setStatusMsg(null);
    setBusy(true);
    const res = await requestPasswordReset(email);
    setBusy(false);
    if (!res.ok) {
      setStatusMsg({ kind: "err", text: res.error });
      return;
    }
    openCodeStep("reset");
  }

  async function handleResendCode() {
    setStatusMsg(null);
    setBusy(true);
    const res =
      step === "reset" ? await requestPasswordReset(email) : await resendSignupCode(email);
    setBusy(false);
    if (!res.ok) {
      setStatusMsg({ kind: "err", text: res.error });
      return;
    }
    setCode("");
    setResendIn(RESEND_COOLDOWN_SECONDS);
    setStatusMsg({ kind: "ok", text: "New code sent. Use the newest email." });
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    if (step === "reset") {
      if (newPw !== confirmNewPw) {
        setStatusMsg({ kind: "err", text: "New passwords do not match." });
        return;
      }
      if (newPw.length < 6) {
        setStatusMsg({ kind: "err", text: "Password must be at least 6 characters." });
        return;
      }
    }
    setBusy(true);
    const res = await verifyEmailCode(email, code, step === "reset" ? "recovery" : "signup");
    if (!res.ok) {
      setBusy(false);
      setStatusMsg({ kind: "err", text: res.error });
      return;
    }
    if (step === "reset") {
      const pwRes = await updateAccountPassword(newPw);
      setBusy(false);
      if (!pwRes.ok) {
        // Signed in by the code, but the new password was refused: keep them signed in and say why.
        setStep("form");
        setStatusMsg({ kind: "err", text: `Signed in, but ${pwRes.error.toLowerCase()} Use Change Password to try again.` });
        return;
      }
    } else {
      setBusy(false);
    }
    finishSignIn();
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
      className="fixed inset-0 z-[70] bg-ink/55 p-4 flex items-center justify-center"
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
                : step === "code"
                  ? "Enter Your Code"
                  : step === "reset"
                    ? "Reset Password"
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
                onClick={() => setSignOutOpen(true)}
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
          step !== "form" ? (
            <form
              onSubmit={handleVerifyCode}
              className="flex flex-col gap-3"
              data-testid="account-code-step"
            >
              <div className="rounded-2xl border-2 border-adire/40 bg-adire/10 p-3.5 flex flex-col gap-1">
                <p className="font-display font-extrabold text-sm">
                  {step === "reset" ? "Check your email for a reset code" : "Check your email"}
                </p>
                <p className="text-xs text-ink/80 leading-relaxed">
                  We sent a 6-digit code to{" "}
                  <span className="font-extrabold text-ink break-all" data-testid="account-code-email">
                    {email.trim().toLowerCase()}
                  </span>
                  . Type it below. No link to click. If you can&apos;t see it, look in Spam or
                  Promotions.
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor={codeId} className="text-xs font-extrabold">
                  6-digit code
                </label>
                <input
                  id={codeId}
                  name="auth-email-code"
                  data-testid="account-code-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9 ]*"
                  maxLength={12}
                  required
                  autoFocus
                  placeholder="······"
                  value={code}
                  onChange={(e) => {
                    setCode(normaliseEmailCode(e.target.value));
                    setStatusMsg(null);
                  }}
                  className="min-h-[52px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-center font-display font-black text-2xl tracking-[0.4em]"
                />
              </div>

              {step === "reset" && (
                <>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={resetPwId} className="text-xs font-extrabold">
                      New Password (min 6 chars)
                    </label>
                    <input
                      id={resetPwId}
                      name="auth-reset-password"
                      data-testid="account-reset-password-input"
                      type="password"
                      minLength={6}
                      required
                      autoComplete="new-password"
                      placeholder="Choose a new password"
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                    />
                  </div>
                  <label htmlFor={resetConfirmId} className="sr-only">
                    Confirm new password
                  </label>
                  <input
                    id={resetConfirmId}
                    name="auth-reset-confirm-password"
                    data-testid="account-reset-confirm-input"
                    type="password"
                    minLength={6}
                    required
                    autoComplete="new-password"
                    aria-label="Confirm new password"
                    placeholder="Re-enter new password"
                    value={confirmNewPw}
                    onChange={(e) => setConfirmNewPw(e.target.value)}
                    className="min-h-[46px] rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2 text-sm font-bold"
                  />
                </>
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
                data-testid="account-verify-btn"
                className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-black text-sm cursor-pointer hover:bg-adire hover:border-adire-lip disabled:opacity-50"
              >
                {busy ? "Checking..." : step === "reset" ? "Reset Password" : "Verify & Continue"}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={busy || resendIn > 0}
                  data-testid="account-resend-code-btn"
                  onClick={handleResendCode}
                  className="text-xs font-extrabold text-adire cursor-pointer hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-default"
                >
                  {resendIn > 0 ? `Send a new code (${resendIn}s)` : "Send a new code"}
                </button>
                <button
                  type="button"
                  data-testid="account-code-back-btn"
                  onClick={() => {
                    setStep("form");
                    setCode("");
                    setStatusMsg(null);
                  }}
                  className="text-xs font-extrabold text-ink/70 cursor-pointer hover:underline"
                >
                  Use a different email
                </button>
              </div>
            </form>
          ) : (
          <>
            <p className="text-xs text-ink/75 leading-relaxed">
              {tab === "signup"
                ? "New here? Make a free account so your progress is saved on any phone or computer."
                : "Sign in to load your saved progress on this phone."}
            </p>

            {!emailOnly && (
              <>
            <button
              type="button"
              disabled={busy}
              data-testid="account-google-btn"
              onClick={() => {
                setStatusMsg(null);
                if (needsFirstName) {
                  const cleanName = sanitizeNickname(firstName);
                  if (cleanName) savePupilDraft({ ...pupilDraft, nickname: cleanName });
                }
                setBusy(true);
                const res = startGoogleSignIn();
                if (!res.ok) {
                  setBusy(false);
                  setStatusMsg({ kind: "err", text: res.error });
                }
              }}
              className="min-h-[48px] w-full rounded-2xl border-2 border-line-strong border-b-4 bg-surface text-ink px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-surface-soft disabled:opacity-60 flex items-center justify-center gap-2.5"
            >
              <GoogleLogo />
              {busy ? "Opening Google..." : "Continue with Google"}
            </button>

            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[11px] font-extrabold text-ink/60">or use your email</span>
              <span className="h-px flex-1 bg-line" />
            </div>
              </>
            )}

            {/* Clean 2-Tab Toggle: Create Account vs Sign In */}
            <div className="grid grid-cols-2 gap-1 rounded-xl border-2 border-line bg-surface-soft p-1">
              {(
                [
                  { id: "signin" as const, label: "Sign In" },
                  { id: "signup" as const, label: "New? Create Account" },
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
                  autoComplete={tab === "signin" ? "username" : "email"}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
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
                      onClick={handleForgotPassword}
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
              {tab === "signin" && statusMsg?.kind === "err" && (
                <button
                  type="button"
                  data-testid="account-switch-to-signup"
                  onClick={() => {
                    setTab("signup");
                    setStatusMsg(null);
                  }}
                  className="self-start text-xs font-extrabold text-adire cursor-pointer hover:underline"
                >
                  New to SabiMaths? Create an account with this email
                </button>
              )}

              <button
                type="submit"
                disabled={busy}
                data-testid="account-submit-btn"
                className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-black text-sm cursor-pointer hover:bg-adire hover:border-adire-lip disabled:opacity-50"
              >
                {busy
                  ? tab === "signup"
                    ? "Sending code..."
                    : "Connecting..."
                  : tab === "signup"
                    ? "Create Free Account"
                    : "Sign In"}
              </button>
              <p className="text-center text-[11px] font-bold text-ink/60">
                See what we save in our{" "}
                <a href="/privacy" className="text-adire hover:underline">
                  Privacy Policy
                </a>
                .
              </p>
            </form>
          </>
          )
        )}
      </div>
    </div>,
    document.body,
  );
}
