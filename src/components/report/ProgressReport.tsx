// src/components/report/ProgressReport.tsx
// Parent & teacher progress report: printable summary, WhatsApp sharing, and a
// zero-account backup code to move progress to a new phone.
"use client";

import { useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { AccountAuthModal } from "@/components/auth/AccountAuthModal";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { AppShell } from "@/components/nav/AppShell";
import { MeHubTabs } from "@/components/nav/HubTabs";
import { APP_NAME } from "@/config/brand";
import {
  CLASS_BAND_META,
  CLASS_BANDS,
  saveProgress,
  useProgress,
  useTodayIsoDate,
  type ClassBand,
} from "@/lib/progress-storage";
import {
  MAX_BACKUP_BYTES,
  buildBackupCode,
  buildProgressSummary,
  buildShareText,
  buildWhatsAppUrl,
  extractBackupCode,
  parseBackupCode,
} from "@/lib/progress-share";
import { savePupilDraft, usePupilDraft, usePupilPerson } from "@/lib/pupil-storage";
import { setRegionPackId, useRegionPackId } from "@/lib/region-packs";
import { useAuthSession } from "@/lib/supabase-auth";
import {
  generateSyncCode,
  getSavedSyncCode,
  isCloudSyncConfigured,
  loadCloudBackup,
  saveCloudBackup,
} from "@/lib/supabase-cloud";

type RestoreStatus =
  | { kind: "idle" }
  | { kind: "invalid" }
  | { kind: "confirm"; code: string; solved: number; savedAt: string | null }
  | { kind: "done" };

function getSiteUrl(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return window.location.origin;
}

let cachedTodayLabel: string | null = null;
function getTodayLabel(): string {
  if (cachedTodayLabel === null) {
    cachedTodayLabel = new Date().toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return cachedTodayLabel;
}
const noopSubscribe = () => () => {};

function useTodayLabel(): string {
  return useSyncExternalStore(noopSubscribe, getTodayLabel, () => "");
}

let cachedDefaultSyncCode: string | null = null;
function getClientDefaultSyncCode(): string {
  if (cachedDefaultSyncCode === null) {
    cachedDefaultSyncCode = getSavedSyncCode() || generateSyncCode();
  }
  return cachedDefaultSyncCode;
}
function useDefaultSyncCode(): string {
  return useSyncExternalStore(noopSubscribe, getClientDefaultSyncCode, () => "");
}

function MasteryBar({ pct, label }: { pct: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-3 w-full rounded-full border border-line-strong bg-surface-soft overflow-hidden"
    >
      <div className="h-full bg-leaf rounded-full" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ProgressReport() {
  const progress = useProgress();
  const pupilDraft = usePupilDraft();
  const pupilPerson = usePupilPerson();
  const regionPackId = useRegionPackId();
  const authSession = useAuthSession();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [bandChoice, setBand] = useState<ClassBand | null>(null);
  const band = bandChoice ?? progress.classBand;
  const [copied, setCopied] = useState<"none" | "share" | "backup" | "cloud">("none");
  const [restoreInput, setRestoreInput] = useState("");
  const [restore, setRestore] = useState<RestoreStatus>({ kind: "idle" });
  const defaultSyncCode = useDefaultSyncCode();
  const [cloudSyncCodeOverride, setCloudSyncCode] = useState<string | null>(null);
  const cloudSyncCode = cloudSyncCodeOverride ?? defaultSyncCode;
  const [cloudPin, setCloudPin] = useState("");
  const [cloudRestoreCode, setCloudRestoreCode] = useState("");
  const [cloudBusy, setCloudBusy] = useState<"idle" | "saving" | "loading">("idle");
  const [cloudStatus, setCloudStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const restoreId = useId();
  const fileId = useId();
  const cloudCodeId = useId();
  const cloudPinId = useId();
  const cloudRestoreId = useId();
  const cloudAvailable = isCloudSyncConfigured();

  const todayIso = useTodayIsoDate();
  const summary = buildProgressSummary(progress, pupilPerson.name, band, todayIso);
  const today = useTodayLabel();

  async function copyText(text: string, which: "share" | "backup" | "cloud") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      window.setTimeout(() => setCopied("none"), 2200);
    } catch {
      setCopied("none");
    }
  }

  async function handleCloudSave(e: React.FormEvent) {
    e.preventDefault();
    setCloudStatus(null);
    setCloudBusy("saving");
    const res = await saveCloudBackup({
      syncCode: cloudSyncCode,
      pin: cloudPin,
      progress,
      pupil: pupilDraft,
      regionPack: regionPackId,
    });
    setCloudBusy("idle");
    if (!res.ok) {
      setCloudStatus({ kind: "err", text: res.error });
      return;
    }
    setCloudSyncCode(res.syncCode);
    setCloudStatus({
      kind: "ok",
      text: `Synced to cloud under ${res.syncCode}. Keep your code and PIN safe.`,
    });
  }

  async function handleCloudRestore(e: React.FormEvent) {
    e.preventDefault();
    setCloudStatus(null);
    setCloudBusy("loading");
    const res = await loadCloudBackup(cloudRestoreCode);
    setCloudBusy("idle");
    if (!res.ok) {
      setCloudStatus({ kind: "err", text: res.error });
      return;
    }
    saveProgress(res.progress);
    savePupilDraft(res.pupil);
    setRegionPackId(res.regionPack);
    setBand(null);
    setCloudSyncCode(res.syncCode);
    setCloudStatus({
      kind: "ok",
      text: `Restored ${res.nickname}'s cloud progress (${res.progress.totalSolved} solved) from ${res.syncCode}.`,
    });
  }

  async function handleShare() {
    const shareText = buildShareText(summary, getSiteUrl());
    const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: `${APP_NAME} progress`, text: shareText });
        return;
      } catch {
        // User cancelled or share unsupported: fall through to WhatsApp link.
      }
    }
    window.open(buildWhatsAppUrl(shareText), "_blank", "noopener,noreferrer");
  }

  function handleDownloadBackup() {
    const code = buildBackupCode(progress, pupilDraft);
    const blob = new Blob(
      [
        `${APP_NAME} backup for ${summary.pupilName}\n`,
        `Saved ${new Date().toISOString()}\n\n`,
        `${code}\n`,
      ],
      { type: "text/plain" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sabimaths-backup-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function checkRestore(raw: string) {
    if (raw.length > MAX_BACKUP_BYTES) {
      setRestore({ kind: "invalid" });
      return;
    }
    const match = extractBackupCode(raw);
    const parsed = match ? parseBackupCode(match) : null;
    if (!parsed || !match) {
      setRestore({ kind: "invalid" });
      return;
    }
    setRestore({
      kind: "confirm",
      code: match,
      solved: parsed.progress.totalSolved,
      savedAt: parsed.savedAt,
    });
  }

  function applyRestore(code: string) {
    const parsed = parseBackupCode(code);
    if (!parsed) {
      setRestore({ kind: "invalid" });
      return;
    }
    saveProgress(parsed.progress);
    savePupilDraft(parsed.pupil);
    setBand(parsed.progress.classBand);
    setRestoreInput("");
    setRestore({ kind: "done" });
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      setRestore({ kind: "invalid" });
      return;
    }
    const text = await file.text();
    const extracted = extractBackupCode(text);
    setRestoreInput(extracted ?? "");
    checkRestore(text);
  }

  return (
    <AppShell active="me">
      <div className="mx-auto w-full max-w-4xl px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5 print:p-0">
        <MeHubTabs active="report" />

        {/* Report Card */}
        <section
          aria-label="Progress summary"
          data-testid="report-card"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-5 print:border-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <AvatarBadge person={pupilPerson} size={60} ring="ink" bg="danfo" mood="happy" still />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink/65 inline-flex items-center gap-1.5">
                  <BrandLogo size={18} variant="dark" className="shrink-0" />
                  <span>
                    {APP_NAME}
                    {today ? ` · ${today}` : ""}
                  </span>
                </p>
                <h1 className="font-display font-black text-xl sm:text-2xl leading-tight truncate">
                  {summary.pupilName}
                </h1>
                <p className="text-xs font-bold text-adire">{CLASS_BAND_META[band].track.en}</p>
              </div>
            </div>

            <div
              role="group"
              aria-label="Class level shown in report"
              className="inline-flex flex-wrap rounded-xl border-2 border-line bg-surface-soft p-0.5 gap-0.5 print:hidden"
            >
              {CLASS_BANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={band === b}
                  data-testid={`report-band-${b}`}
                  onClick={() => setBand(b)}
                  className={`min-h-[40px] rounded-lg px-2.5 py-1 font-display font-extrabold text-xs cursor-pointer ${
                    band === b
                      ? "bg-danfo text-ink"
                      : "text-ink/70 hover:text-ink"
                  }`}
                >
                  {CLASS_BAND_META[b].short}
                  {summary.practicedBands.includes(b) && band !== b ? " ·" : ""}
                </button>
              ))}
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: "Questions solved", value: String(summary.totalSolved) },
              { label: "Rounds played", value: String(summary.totalSessions) },
              { label: "Day streak", value: `${summary.streakDays}d` },
              { label: "Stamps earned", value: `${summary.stampsInBand}/${summary.worlds.length}` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-line bg-surface-soft p-3.5">
                <dt className="text-xs font-bold text-ink/65">{s.label}</dt>
                <dd className="font-display font-black text-2xl mt-0.5">{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display font-extrabold text-base sm:text-lg">Mastery by stop</h2>
              <div className="flex items-center gap-2 font-mono text-xs font-bold">
                <span>
                  {summary.readinessGrade} · {summary.overallMasteryPct}%
                </span>
                <span
                  data-testid="report-verification-tag"
                  className="rounded-full border border-danfo-lip bg-danfo/30 px-2.5 py-0.5 text-[10px]"
                >
                  Ref {summary.verificationTag}
                </span>
              </div>
            </div>
            <ul className="flex flex-col gap-2.5">
              {summary.worlds.map((w) => (
                <li key={w.worldId} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-sm font-bold">
                    <span className="truncate">
                      {w.title}
                      {w.stampEarned && (
                        <span className="ml-2 rounded-full bg-leaf text-chalk px-2 py-0.5 text-[10px] font-extrabold">
                          Stamp
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-xs text-ink/70 shrink-0">
                      {w.masteryPct}% · {w.practicedTopics}/{w.totalTopics} topics
                    </span>
                  </div>
                  <MasteryBar pct={w.masteryPct} label={`${w.title} mastery`} />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2 border-t-2 border-line pt-4">
            <h2 className="font-display font-extrabold text-base sm:text-lg">Practise next</h2>
            {summary.weakTopics.length === 0 ? (
              <p className="text-sm text-ink/75">
                No missed topics yet at this level. Keep playing one round a day.
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5" data-testid="report-weak-topics">
                {summary.weakTopics.map((t) => (
                  <li
                    key={`${t.worldId}-${t.topicId}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-soft px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-bold">
                      {t.topicLabel} <span className="font-normal text-ink/65">· {t.worldTitle}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold shrink-0">
                        missed {t.missedCount}x
                      </span>
                      <Link
                        href={`/${t.worldId}?topic=${encodeURIComponent(t.topicId)}`}
                        className="min-h-[40px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-3 py-1 font-display font-extrabold text-xs inline-flex items-center hover:bg-ankara hover:border-ankara-lip print:hidden"
                      >
                        Drill &rarr;
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              data-testid="report-share-btn"
              onClick={handleShare}
              className="min-h-[44px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-ink"
            >
              Share on WhatsApp
            </button>
            <button
              type="button"
              onClick={() => copyText(buildShareText(summary, getSiteUrl()), "share")}
              className="min-h-[44px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-danfo/25"
            >
              {copied === "share" ? "Copied!" : "Copy Summary"}
            </button>
            <button
              type="button"
              data-testid="report-print-btn"
              onClick={() => window.print()}
              className="min-h-[44px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-danfo/25"
            >
              Print / Save PDF
            </button>
          </div>
        </section>

        {/* Unified Sync & Transfer Card (Cloud Sync primary + Offline Code/File accordion) */}
        <section
          aria-label="Sync and device transfer"
          data-testid="cloud-sync-card"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink p-4 sm:p-6 flex flex-col gap-4 print:hidden"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-leaf text-chalk px-3 py-0.5 text-xs font-extrabold">
                Seamless Cloud Sync &amp; Offline Backup
              </span>
              <h2 className="font-display font-black text-lg sm:text-xl mt-1">
                Save Progress to Your Account
              </h2>
              <p className="text-xs sm:text-sm text-ink/75 mt-0.5">
                Sign in with email to automatically sync streaks, avatars, and family profiles across phones and laptops — or use a no-email Sync Code below.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="report-account-sync-btn"
                onClick={() => setAuthModalOpen(true)}
                className={`min-h-[42px] rounded-xl border-2 border-b-4 px-4 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
                  authSession
                    ? "border-leaf-lip bg-leaf text-chalk hover:bg-ink"
                    : "border-danfo-lip bg-danfo text-ink hover:bg-ankara hover:border-ankara-lip"
                }`}
              >
                {authSession
                  ? `Auto-Synced (${authSession.email})`
                  : "Sign In / Create Account"}
              </button>
              <Link
                href="/parent"
                className="min-h-[42px] rounded-xl border-2 border-adire-lip bg-adire text-chalk px-3.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center hover:bg-ink"
              >
                Parent &amp; Family Hub &rarr;
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <form
              onSubmit={handleCloudSave}
              className="rounded-2xl border-2 border-line bg-surface-soft p-4 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={cloudCodeId} className="text-xs font-extrabold">
                  Your Sync Code
                </label>
                <button
                  type="button"
                  onClick={() => copyText(cloudSyncCode, "cloud")}
                  className="rounded-lg border border-line-strong bg-surface px-2.5 py-0.5 text-[11px] font-bold cursor-pointer hover:bg-danfo/30"
                >
                  {copied === "cloud" ? "Copied" : "Copy"}
                </button>
              </div>
              <input
                id={cloudCodeId}
                name="cloud-sync-code"
                data-testid="cloud-sync-code-input"
                type="text"
                maxLength={14}
                value={cloudSyncCode}
                onChange={(e) => setCloudSyncCode(e.target.value.toUpperCase())}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface px-3 py-2 font-mono text-sm font-bold uppercase"
              />
              <label htmlFor={cloudPinId} className="text-xs font-extrabold">
                Protect With PIN (4–12 chars)
              </label>
              <input
                id={cloudPinId}
                name="cloud-sync-pin"
                data-testid="cloud-sync-pin-input"
                type="password"
                maxLength={12}
                required
                placeholder="e.g. 2026"
                value={cloudPin}
                onChange={(e) => setCloudPin(e.target.value)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface px-3 py-2 font-mono text-sm font-bold"
              />
              <button
                type="submit"
                disabled={!cloudAvailable || cloudBusy !== "idle"}
                data-testid="cloud-save-btn"
                className="min-h-[44px] rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-ink disabled:opacity-50"
              >
                {cloudBusy === "saving" ? "Saving..." : "Save to Cloud"}
              </button>
            </form>

            <form
              onSubmit={handleCloudRestore}
              className="rounded-2xl border-2 border-line bg-surface-soft p-4 flex flex-col gap-2.5 justify-between"
            >
              <div className="flex flex-col gap-2">
                <label htmlFor={cloudRestoreId} className="text-xs font-extrabold">
                  Restore From Another Phone
                </label>
                <p className="text-xs text-ink/70">
                  Type an existing Sync Code (like SM-XXXX-XXXX) to pull that learner&apos;s saved
                  progress onto this device.
                </p>
                <input
                  id={cloudRestoreId}
                  name="cloud-restore-code"
                  data-testid="cloud-restore-input"
                  type="text"
                  maxLength={14}
                  required
                  placeholder="SM-XXXX-XXXX"
                  value={cloudRestoreCode}
                  onChange={(e) => setCloudRestoreCode(e.target.value.toUpperCase())}
                  className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface px-3 py-2 font-mono text-sm font-bold uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={!cloudAvailable || cloudBusy !== "idle"}
                data-testid="cloud-restore-btn"
                className="min-h-[44px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-ink disabled:opacity-50"
              >
                {cloudBusy === "loading" ? "Restoring..." : "Restore From Cloud"}
              </button>
            </form>
          </div>

          {cloudStatus && (
            <p
              role="status"
              data-testid="cloud-sync-status"
              className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold ${
                cloudStatus.kind === "ok" ? "bg-leaf text-chalk" : "bg-laterite text-chalk"
              }`}
            >
              {cloudStatus.text}
            </p>
          )}

          {/* Collapsed Offline Code / File Transfer */}
          <details
            data-testid="report-backup"
            className="rounded-2xl border border-line bg-surface-soft p-3.5"
          >
            <summary className="font-display font-extrabold text-xs sm:text-sm text-ink cursor-pointer">
              No internet? Transfer offline via Backup File or Code
            </summary>

            <div className="pt-3 flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="report-copy-backup"
                  onClick={() => copyText(buildBackupCode(progress, pupilDraft), "backup")}
                  className="min-h-[42px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer"
                >
                  {copied === "backup" ? "Backup code copied" : "Copy Offline Code"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="min-h-[42px] rounded-xl border-2 border-line-strong bg-surface text-ink px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/25"
                >
                  Download Backup File
                </button>
              </div>

              <div className="flex flex-col gap-2 border-t border-line pt-3">
                <label htmlFor={restoreId} className="text-xs font-extrabold text-ink/80">
                  Restore from offline backup code
                </label>
                <textarea
                  id={restoreId}
                  name="backup-code"
                  data-testid="report-restore-input"
                  value={restoreInput}
                  onChange={(e) => {
                    setRestoreInput(e.target.value);
                    setRestore({ kind: "idle" });
                  }}
                  rows={2}
                  placeholder="Paste a code starting with SABI2. or SABI1."
                  className="w-full rounded-xl border-2 border-line-strong bg-surface text-ink p-2.5 font-mono text-xs"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="report-restore-check"
                    onClick={() => checkRestore(restoreInput)}
                    disabled={!restoreInput.trim()}
                    className="min-h-[42px] rounded-xl border-2 border-line-strong bg-surface text-ink px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer disabled:opacity-50"
                  >
                    Check Code
                  </button>
                  <label
                    htmlFor={fileId}
                    className="min-h-[42px] rounded-xl border border-line-strong bg-surface px-3.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center cursor-pointer hover:bg-danfo/20"
                  >
                    Or Open Backup File
                  </label>
                  <input
                    id={fileId}
                    name="backup-file"
                    type="file"
                    accept=".txt,text/plain"
                    className="sr-only"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </div>

                <div aria-live="polite" className="min-h-[1rem]">
                  {restore.kind === "invalid" && (
                    <p className="rounded-xl bg-surface text-ink px-3 py-2 text-xs font-bold border-l-8 border-l-laterite">
                      That code is not a valid {APP_NAME} backup. Check it was copied fully.
                    </p>
                  )}
                  {restore.kind === "confirm" && (
                    <div className="rounded-2xl bg-surface text-ink p-3 flex flex-col gap-2 border border-line-strong">
                      <p className="text-xs font-bold">
                        Backup found: {restore.solved} questions solved
                        {restore.savedAt ? ` (saved ${restore.savedAt.slice(0, 10)})` : ""}. This
                        replaces the progress on this phone.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          data-testid="report-restore-confirm"
                          onClick={() => applyRestore(restore.code)}
                          className="min-h-[40px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer"
                        >
                          Restore Now
                        </button>
                        <button
                          type="button"
                          onClick={() => setRestore({ kind: "idle" })}
                          className="min-h-[40px] rounded-xl border border-line-strong bg-surface-soft text-ink px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  {restore.kind === "done" && (
                    <p
                      data-testid="report-restore-done"
                      className="rounded-xl bg-surface text-ink px-3 py-2 text-xs font-bold border-t-4 border-t-leaf"
                    >
                      Progress restored on this device.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </details>
        </section>
      </div>

      {authModalOpen && (
        <AccountAuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />
      )}
    </AppShell>
  );
}
