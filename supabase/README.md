# Supabase backend

SabiMaths works fully offline without Supabase. When `NEXT_PUBLIC_SUPABASE_URL`
and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set, it uses Supabase for:

| Feature | Used from | Backend piece |
|---|---|---|
| Cloud accounts (sign up, sign in, profile sync) | `src/lib/supabase-auth.ts` | `user_accounts` table + Supabase Auth (email code or Google) |
| Teacher classrooms and homework drill scores | `src/lib/supabase-cloud.ts` | `create_classroom`, `submit_drill_result`, `get_classroom_dashboard` functions |
| Anonymous feedback (Settings → Send Feedback) | `src/lib/feedback.ts` | `feedback` table + `submit-feedback` Edge Function (optional email alert via Resend) |
| Snap and solve (photo of a question → working) | `src/lib/snap-solve.ts` | `snap-solve` Edge Function (Gemini, secret `GEMINI_API_KEY`) |

## What's here

- `migrations/20261119043501_sabimaths_cloud_sync_and_classrooms.sql`: `classrooms` and
  `drill_submissions` tables, closed to direct access, plus the classroom &
  weekly league `SECURITY DEFINER` functions the app calls. Teacher PINs arrive
  already hashed and are never stored in plain text. Ten wrong PINs in a row
  lock a classroom for 15 minutes. Re-sending the same drill receipt is ignored.
- `migrations/20261127032147_create_user_accounts_table.sql`: one row per
  signed-in user. The browser reads and upserts it directly with the user's own
  token, and row-level security keeps each user to their own row.
- `migrations/20261205101248_study_pods.sql`: Study Pods (`POD-XXXXXX`),
  challenges, and blind peer submissions via `SECURITY DEFINER` RPCs.
- `migrations/20261205181735_security_hardening_tables.sql` and
  `migrations/20261205181838_security_hardening_rpcs.sql`: table privilege
  revocations, payload size check, legacy `cloud_backups` RPC retirement,
  sliding-window Postgres rate limits, and Study Pods `unlock_token` verification.
- `migrations/20261205195000_drop_duplicate_drill_index.sql`: drops the
  legacy duplicate `(class_code, submitted_at desc)` index on `drill_submissions`.
- `templates/`: the "Confirm signup", "Reset Password" and "Magic Link" (Delete account code) emails. They show a
  6-digit code (`{{ .Token }}`) and no link. Paste them into the dashboard (see
  below).
- `migrations/20261213090000_owner_needs_teacher_pin.sql`: the teacher who owns a
  class must also type the right Teacher PIN to open its dashboard. Run it once
  in the SQL Editor.
- `migrations/20261213100000_my_classes_open_without_pin.sql`: `my_classrooms()` lists the
  classes the signed-in teacher owns for "My classes" in Teacher Studio, and the owner's
  account opens its classes with no class PIN (replaces 20261213090000). Run it once in
  the SQL Editor.
- `migrations/20261208140000_anonymous_feedback.sql`: the `feedback` table.
  Closed to the browser (RLS on, no policies); only the Edge Function writes it.
  Stores rating, topic, comment, class, page, language and mode. No names,
  emails, phone numbers, IPs or account ids.
- `functions/submit-feedback/`: checks the feedback, strips phone numbers and
  emails, rate-limits per IP (12 an hour), saves it, then emails you if the
  `RESEND_API_KEY` and `FEEDBACK_NOTIFY_EMAIL` secrets are set. If the email
  fails, the feedback is still saved.
- `config.toml`: turns off JWT checks for `submit-feedback`,
  because the browser calls it without a user session.

## Turn on feedback (live project)

1. SQL Editor: run `migrations/20261208140000_anonymous_feedback.sql`.
2. Deploy the function: `npx supabase functions deploy submit-feedback`
   (or Dashboard → Edge Functions → Deploy new function, name it
   `submit-feedback`, paste `functions/submit-feedback/index.ts`, and turn
   off "Verify JWT").
3. For email alerts: sign up free at resend.com with the email you want alerts
   at, create an API key, then in Dashboard → Edge Functions → Secrets add
   `RESEND_API_KEY` = the key and `FEEDBACK_NOTIFY_EMAIL` = that same email.
   Without a verified domain, Resend only delivers to your own Resend login
   email.
4. Read all feedback in Table Editor → `feedback` (Export → CSV).

## Turn on Snap and solve (live project)

1. Get a free API key in Google AI Studio (aistudio.google.com → Get API key).
2. Dashboard → Edge Functions → Secrets → add `GEMINI_API_KEY` = the key.
   Optional: `GEMINI_MODEL` (e.g. `gemini-2.5-flash`) to choose the model;
   without it the function uses `gemini-flash-latest` and falls back down a list.
3. Deploy: `npx supabase functions deploy snap-solve --no-verify-jwt`, or
   Dashboard → Edge Functions → Deploy a new function → Via editor, name it
   `snap-solve`, paste `functions/snap-solve/index.ts`, deploy, then open the
   function's Details/Settings and turn **off** "Verify JWT" (the function
   checks the learner's token itself, like `delete-account`).

No SQL to run: limits (10 photo reads and 20 solves a day per account, 4 calls
a minute) use the existing `check_rate_limit()`. Photos are never stored.

## Turn on Delete account (live project)

Settings → More settings → Delete account works like this:

1. The app emails a 6-digit code to the account's email (Supabase sends it,
   using the **Magic Link** template). Only whoever reads that inbox can go on.
2. With the code, the `delete-account` Edge Function puts the account in
   `public.account_deletions` with a date 30 days away, signs it out on every
   phone, and emails you an alert (if the feedback Resend secrets are set).
3. Signing in again before then shows "Keep my account?". Keeping it removes
   the row.
4. A pg_cron job runs every day at 02:00 UTC and deletes accounts whose date
   has passed. Their `user_accounts` row goes with them. Classrooms, homework
   and Study Pods aren't linked to accounts, so they stay.

Setup, once:

1. SQL Editor: run `migrations/20261209030000_account_deletions.sql`
   (creates the table, the keep/cancel functions and the daily job; it turns
   on the `pg_cron` extension, which the free plan includes).
2. Deploy the function: `npx supabase functions deploy delete-account`
   (or Dashboard → Edge Functions → Deploy new function, name it
   `delete-account`, paste `functions/delete-account/index.ts`, and turn off
   "Verify JWT"; the function checks the token itself).
3. Authentication → Emails → **Magic Link**: set Subject to
   `Your SabiMaths code` and paste `templates/magic-link.html`. (The app only
   uses this email for Delete account.)

To see pending deletions: Table Editor → `account_deletions`. To check the job:
Database → Cron Jobs → `sabimaths-delete-due-accounts`.

## Sign-up: email code and Google (live project)

New accounts must prove their email. Two ways, both on the free plan:

- **Continue with Google.** Google has already checked the email.
- **Email + password.** Supabase emails a 6-digit code. The user types it into
  SabiMaths. There is no link to click, so nothing can open a blank page.
  Forgot password works the same way.

Accounts made before this change keep signing in as before.

Supabase's built-in mailer only sends to your own team's emails (2 an hour), so
real users need your own mail server (SMTP). Resend only sends to strangers
once you own a domain and verify it, so until then use Gmail (free, about 500
emails a day).

1. **Gmail app password.** On the Google account that will send the emails,
   turn on 2-Step Verification (myaccount.google.com → Security), then open
   myaccount.google.com/apppasswords, name it `SabiMaths`, and copy the
   16-letter password.
2. **SMTP.** Supabase → Authentication → Emails → SMTP Settings → turn on
   Custom SMTP. Sender email = that Gmail address, Sender name = `SabiMaths`,
   Host = `smtp.gmail.com`, Port = `587`, Username = the Gmail address,
   Password = the app password. Save.
3. **Templates.** Authentication → Emails → Templates. In **Confirm signup**,
   set Subject to `Your SabiMaths code` and paste `templates/confirm-signup.html`
   as the body. In **Reset Password**, set Subject to
   `Your SabiMaths password reset code` and paste `templates/reset-password.html`.
4. **Turn on codes.** Authentication → Sign In / Providers → Email: turn on
   **Confirm email**, set **Email OTP Length** to `6`, and **Email OTP
   Expiration** to `3600`. Save.
5. **Rate limit.** Authentication → Rate Limits: set emails per hour to `100`.
6. **URLs.** Authentication → URL Configuration: Site URL =
   `https://sabimaths.app`. Under Redirect URLs, add
   `https://sabimaths.app/**` (this sends Google users back to the page
   they were on, not to a blank page).
7. **Google.** At console.cloud.google.com, create a project (any name). Open
   Google Auth Platform → Get started: app name `SabiMaths`, your email,
   Audience **External**. Then Clients → Create client → Web application.
   Authorised JavaScript origins: `https://sabimaths.app`. Authorised
   redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback` (Supabase
   shows this exact URL on its Google provider page). Copy the Client ID and
   Client secret. In Audience, press **Publish app** so anyone can sign in.
8. **Google in Supabase.** Authentication → Sign In / Providers → Google →
   turn on, paste the Client ID and Client secret. Save.
9. **Retire the old function.** Once the new site is live, delete the
   `instant-auth` Edge Function (Edge Functions → instant-auth → Delete).
   It made accounts without any email check, so leaving it up lets people
   skip the code.

If you later buy a domain, verify it in Resend and swap step 2 for Resend's
SMTP (`smtp.resend.com`, port `465`, username `resend`, password = an API key).

## Set up a new project

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push                        # applies migrations/
npx supabase functions deploy submit-feedback  # uses config.toml (verify_jwt = false)
```

Then put the project URL and publishable key in `.env.local` (and in Vercel).

## Note on the live project

The live project was set up by hand before these migrations existed. On
2026-12-05 its schema was compared with this folder. It matched apart from the
PIN lockout columns, duplicate-receipt protection and the classroom function
bodies, which `manual/20261205_align_live_project.sql` brings in line. Run that
once in the SQL Editor; it changes no data and is safe to run again.

The live project still has the old `cloud_backups` table and
`save_cloud_backup` / `load_cloud_backup` functions. The app no longer calls
them, so they are not in the migrations. The upgrade script locks the table.
