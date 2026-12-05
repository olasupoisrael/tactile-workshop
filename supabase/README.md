# Supabase backend

SabiMaths works fully offline without Supabase. When `NEXT_PUBLIC_SUPABASE_URL`
and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set, it uses Supabase for:

| Feature | Used from | Backend piece |
|---|---|---|
| Cloud accounts (sign up, sign in, profile sync) | `src/lib/supabase-auth.ts` | `user_accounts` table + `instant-auth` Edge Function |
| Teacher classrooms and homework drill scores | `src/lib/supabase-cloud.ts` | `create_classroom`, `submit_drill_result`, `get_classroom_dashboard` functions |

## What's here

- `migrations/20261205000100_user_accounts.sql`: one row per signed-in user.
  The browser reads and upserts it directly with the user's own token, and
  row-level security keeps each user to their own row.
- `migrations/20261205000200_classrooms.sql`: `classrooms` and
  `drill_submissions` tables, closed to direct access, plus the three
  `SECURITY DEFINER` functions the app calls. Teacher PINs arrive already
  hashed and are never stored in plain text. Ten wrong PINs in a row lock a
  classroom for 15 minutes. Re-sending the same drill receipt is ignored.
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

These files were written from the app code on 2026-12-05, because the live
database had been set up by hand and its schema was not in the repo. Before
running them against the live project, compare first:

```bash
npx supabase db diff --linked   # shows how the live schema differs
```

The old `save_cloud_backup` / `load_cloud_backup` Sync Code functions are not
included: the app no longer calls them.
