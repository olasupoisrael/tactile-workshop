# Supabase backend

SabiMaths works fully offline without Supabase. When `NEXT_PUBLIC_SUPABASE_URL`
and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set, it uses Supabase for:

| Feature | Used from | Backend piece |
|---|---|---|
| Cloud accounts (sign up, sign in, profile sync) | `src/lib/supabase-auth.ts` | `user_accounts` table + `instant-auth` Edge Function |
| Teacher classrooms and homework drill scores | `src/lib/supabase-cloud.ts` | `create_classroom`, `submit_drill_result`, `get_classroom_dashboard` functions |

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
- `config.toml`: turns off JWT checks for `instant-auth`, because the browser
  calls it before the user has a session.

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
