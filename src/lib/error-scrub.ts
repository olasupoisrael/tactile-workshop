/**
 * Privacy scrubbing for crash reports.
 *
 * SabiMaths is used by children, so nothing that can name a person may leave
 * the phone: no emails, no names typed into forms, no sign-in tokens, no
 * one-time codes, no query strings or URL hashes (Supabase puts tokens in the
 * hash after Google sign-in), no cookies, no user object, no IP address.
 *
 * Kept free of any Sentry import so it can be unit-tested in plain Node and
 * so the crash-report chunk stays the only place the SDK is loaded.
 */

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// JWTs (Supabase access tokens) and other long opaque tokens.
const JWT_RE = /\beyJ[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]*/g;
const LONG_TOKEN_RE = /\b[A-Za-z0-9_-]{32,}\b/g;
// 6-digit sign-in / delete-account codes and 4-6 digit PINs typed by parents.
const CODE_RE = /(?<![\d.])\d{4,8}(?![\d.])/g;
// Query string and hash on any URL inside free text.
const URL_TAIL_RE = /(https?:\/\/[^\s?#"'<>]+)[?#][^\s"'<>]*/gi;

/** Removes anything that could identify a learner, parent or teacher. */
export function scrubText(value: string): string {
  return value
    .replace(URL_TAIL_RE, "$1")
    .replace(EMAIL_RE, "[email]")
    .replace(JWT_RE, "[token]")
    .replace(LONG_TOKEN_RE, "[token]")
    .replace(CODE_RE, "[number]");
}

/** Keeps a URL's origin and path only. Relative paths stay relative. */
export function scrubUrl(value: string): string {
  const cut = value.split(/[?#]/)[0] ?? "";
  return cut.replace(EMAIL_RE, "[email]").replace(JWT_RE, "[token]");
}

type Frame = { abs_path?: string; filename?: string; vars?: unknown };
type ExceptionValue = {
  value?: string;
  stacktrace?: { frames?: Frame[] };
};
type Breadcrumb = {
  message?: string;
  data?: Record<string, unknown>;
};

/** Minimal shape of a Sentry event: only the fields we touch. */
export type ScrubbableEvent = {
  message?: string;
  user?: unknown;
  server_name?: string;
  request?: {
    url?: string;
    query_string?: unknown;
    cookies?: unknown;
    data?: unknown;
    headers?: Record<string, string>;
  };
  exception?: { values?: ExceptionValue[] };
  breadcrumbs?: Breadcrumb[];
  extra?: Record<string, unknown>;
  contexts?: Record<string, unknown>;
  tags?: Record<string, unknown>;
};

const ALLOWED_HEADERS = new Set(["user-agent"]);

/** Breadcrumb data keys that may carry URLs. */
const URL_KEYS = ["url", "from", "to"];

export function scrubBreadcrumb<T extends Breadcrumb>(crumb: T): T {
  if (crumb.message) crumb.message = scrubText(crumb.message);
  if (crumb.data) {
    for (const key of Object.keys(crumb.data)) {
      const v = crumb.data[key];
      if (typeof v !== "string") continue;
      crumb.data[key] = URL_KEYS.includes(key) ? scrubUrl(v) : scrubText(v);
    }
  }
  return crumb;
}

/** Strips personal data from an event in place and returns it. */
export function scrubEvent<T extends ScrubbableEvent>(event: T): T {
  delete event.user;
  delete event.server_name;

  if (event.message) event.message = scrubText(event.message);

  if (event.request) {
    const req = event.request;
    if (req.url) req.url = scrubUrl(req.url);
    delete req.query_string;
    delete req.cookies;
    delete req.data;
    if (req.headers) {
      const kept: Record<string, string> = {};
      for (const [name, value] of Object.entries(req.headers)) {
        if (ALLOWED_HEADERS.has(name.toLowerCase())) kept[name] = value;
      }
      req.headers = kept;
    }
  }

  for (const ex of event.exception?.values ?? []) {
    if (ex.value) ex.value = scrubText(ex.value);
    for (const frame of ex.stacktrace?.frames ?? []) {
      delete frame.vars;
      if (frame.abs_path) frame.abs_path = scrubUrl(frame.abs_path);
      if (frame.filename) frame.filename = scrubUrl(frame.filename);
    }
  }

  for (const crumb of event.breadcrumbs ?? []) scrubBreadcrumb(crumb);

  // We never attach extras ourselves except plain tags; drop anything an
  // integration might add (form values, component props).
  delete event.extra;

  return event;
}
