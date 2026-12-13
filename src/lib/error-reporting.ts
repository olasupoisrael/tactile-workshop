/**
 * Crash reporting to Sentry, kept off the first page load.
 *
 * Learners are on cheap phones and costly data, so the Sentry SDK is not part
 * of the first download. This small file (loaded by instrumentation-client.ts)
 * only listens for crashes and remembers them. The SDK chunk is fetched when
 * the browser is idle after the page has loaded, or straight away if a crash
 * happens first. Remembered crashes are then sent.
 *
 * Nothing runs unless NEXT_PUBLIC_SENTRY_DSN is set at build time, so local
 * builds, tests and forks send nothing.
 */

import { scrubUrl } from "./error-scrub";

const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN ?? "";
const ENVIRONMENT = process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV ?? "production";
const RELEASE = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || undefined;

/** Stop sending after this many reports from one page visit (a loop can't burn the quota). */
const MAX_EVENTS_PER_VISIT = 20;
/** Remember at most this many crashes while the SDK is still loading. */
const MAX_BUFFERED = 10;
/** Load the SDK at most this long after the page's load event, even if never idle. */
const IDLE_TIMEOUT_MS = 8000;

type Captured = { error: unknown; source: string };

let started = false;
let loading: Promise<void> | null = null;
let ready: ((c: Captured) => void) | null = null;
const buffer: Captured[] = [];

function remember(error: unknown, source: string) {
  if (ready) {
    ready({ error, source });
    return;
  }
  if (buffer.length < MAX_BUFFERED) buffer.push({ error, source });
  void loadSdk();
}

function onError(event: ErrorEvent) {
  // Errors from browser extensions and cross-origin scripts carry no stack and
  // only show "Script error." Skip them.
  if (!event.error && (!event.message || event.message === "Script error.")) return;
  remember(event.error ?? new Error(event.message), "window.error");
}

function onRejection(event: PromiseRejectionEvent) {
  remember(event.reason, "unhandledrejection");
}

function deviceTags(): Record<string, string> {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (nav as Navigator & { standalone?: boolean }).standalone === true;
  return {
    page: scrubUrl(window.location.pathname),
    installed_app: standalone ? "yes" : "no",
    online: nav.onLine ? "yes" : "no",
    offline_worker: nav.serviceWorker?.controller ? "yes" : "no",
    save_data: nav.connection?.saveData ? "yes" : "no",
    network: nav.connection?.effectiveType ?? "unknown",
  };
}

function loadSdk(): Promise<void> {
  if (loading) return loading;
  loading = import("./sentry-client")
    .then(({ initSentry }) => {
      const capture = initSentry({
        dsn: DSN,
        environment: ENVIRONMENT,
        release: RELEASE,
        maxEvents: MAX_EVENTS_PER_VISIT,
        tags: deviceTags,
      });

      // Sentry's own handlers take over from here.
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);

      ready = ({ error, source }) => capture(error, source);
      for (const item of buffer.splice(0)) ready(item);
    })
    .catch(() => {
      // Offline before the file was saved, or blocked. Try again next visit.
      loading = null;
    });
  return loading;
}

/** Same rule as lib/data-saver.ts, read directly so this file stays tiny. */
function dataSaverOn(): boolean {
  let pref: string | null = null;
  try {
    pref = window.localStorage.getItem("cast.datasaver.v1");
  } catch {
    // Storage blocked; fall back to the phone's hint.
  }
  if (pref === "on") return true;
  if (pref === "off") return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return Boolean(nav.connection?.saveData);
}

function whenIdle(run: () => void) {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS });
  else setTimeout(run, 3000);
}

/** Called once from instrumentation-client.ts. Cheap: two listeners and a timer. */
export function startErrorReporting(): void {
  if (started || !DSN || typeof window === "undefined") return;
  started = true;
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);

  // With Data Saver on (the app's setting, or the phone's when set to auto),
  // only fetch the SDK if a crash actually happens.
  if (dataSaverOn()) return;

  const schedule = () => whenIdle(() => void loadSdk());
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
}

/**
 * Reports an error that React caught (for example in global-error.tsx), which
 * never reaches window.onerror.
 */
export function reportError(error: unknown, source = "react"): void {
  if (!DSN || typeof window === "undefined") return;
  remember(error, source);
}
