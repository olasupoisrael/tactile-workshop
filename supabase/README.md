# Supabase backend

SabiMaths works fully offline without Supabase. When `NEXT_PUBLIC_SUPABASE_URL`
and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set, it uses Supabase for:

| Feature | Used from | Backend piece |
|---|---|---|
| Cloud accounts (sign up, sign in, profile sync) | `src/lib/supabase-auth.ts` | `user_accounts` table + `instant-auth` Edge Function |
| Teacher classrooms and homework drill scores | `src/lib/supabase-cloud.ts` | `create_classroom`, `submit_drill_result`, `get_classroom_dashboard` functions |
| Anonymous feedback (Settings → Send Feedback) | `src/lib/feedback.ts` | `feedback` table + `submit-feedback` Edge Function (optional email alert via Resend) |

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
- `functions/instant-auth/`: sign-up without a confirmation email. It creates
  the user as confirmed, then signs them in and returns the session.
- `migrations/20261208140000_anonymous_feedback.sql`: the `feedback` table.
  Closed to the browser (RLS on, no policies); only the Edge Function writes it.
  Stores rating, topic, comment, class, page, language and mode. No names,
  emails, phone numbers, IPs or account ids.
- `functions/submit-feedback/`: checks the feedback, strips phone numbers and
  emails, rate-limits per IP (12 an hour), saves it, then emails you if the
  `RESEND_API_KEY` and `FEEDBACK_NOTIFY_EMAIL` secrets are set. If the email
  fails, the feedback is still saved.
- `config.toml`: turns off JWT checks for `instant-auth` and `submit-feedback`,
  because the browser calls them without a user session.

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

## Set up a new project

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push                        # applies migrations/
npx supabase functions deploy instant-auth  # uses config.toml (verify_jwt = false)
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
