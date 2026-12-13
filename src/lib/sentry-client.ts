/**
 * The Sentry SDK setup. Only ever loaded with a dynamic import from
 * error-reporting.ts, so it is a separate code file that is not part of the
 * first page load. Named imports (not `import * as Sentry`) let the bundler
 * drop the parts of the SDK we don't use (tracing, replay, feedback widget).
 */
import {
  breadcrumbsIntegration,
  browserApiErrorsIntegration,
  captureException,
  dedupeIntegration,
  eventFiltersIntegration,
  functionToStringIntegration,
  globalHandlersIntegration,
  httpContextIntegration,
  init,
  linkedErrorsIntegration,
  makeBrowserOfflineTransport,
  makeFetchTransport,
} from "@sentry/browser";
import { scrubBreadcrumb, scrubEvent } from "./error-scrub";

export type SentrySetup = {
  dsn: string;
  environment: string;
  release?: string;
  /** Stop sending after this many reports from one page visit. */
  maxEvents: number;
  /** Tags describing the page and device, read when each report is made. */
  tags: () => Record<string, string>;
};

/** Starts Sentry and returns a function that reports an error. */
export function initSentry(setup: SentrySetup): (error: unknown, source: string) => void {
  let sent = 0;
  init({
    dsn: setup.dsn,
    environment: setup.environment,
    release: setup.release,
    // Collect no user details, cookies, bodies, query strings or local
    // variables. Only the browser's user-agent header (for device and OS).
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: { request: { allow: ["user-agent"] }, response: false },
      httpBodies: [],
      urlQueryParams: false,
      stackFrameVariables: false,
    },
    // Errors only: no performance tracing, no session replay, and no
    // per-visit session pings (the session integration is left out below).
    // Keeps data use and quota low.
    tracesSampleRate: 0,
    defaultIntegrations: false,
    integrations: [
      eventFiltersIntegration(),
      functionToStringIntegration(),
      browserApiErrorsIntegration(),
      // Tap breadcrumbs can contain names shown on screen, and console
      // capture is left out for the same reason. Only page moves and network
      // calls (query strings stripped) are kept.
      breadcrumbsIntegration({ dom: false, fetch: true, xhr: true, history: true, sentry: true }),
      globalHandlersIntegration(),
      linkedErrorsIntegration(),
      dedupeIntegration(),
      httpContextIntegration(),
    ],
    // Crashes that happen offline are kept on the phone and sent later.
    transport: makeBrowserOfflineTransport(makeFetchTransport),
    maxBreadcrumbs: 30,
    ignoreErrors: [
      "ResizeObserver loop limit exceeded",
      "ResizeObserver loop completed with undelivered notifications",
      "AbortError",
    ],
    denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//, /^safari(-web)?-extension:\/\//],
    beforeBreadcrumb(crumb) {
      return scrubBreadcrumb(crumb);
    },
    beforeSend(event) {
      if (sent >= setup.maxEvents) return null;
      sent += 1;
      event.tags = { ...event.tags, ...setup.tags() };
      return scrubEvent(event);
    },
  });

  return (error, source) => {
    captureException(error, { mechanism: { handled: false, type: source } });
  };
}
