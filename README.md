# SabiMaths

**A Nigerian maths learning app that takes a learner from Primary 1 counting to WAEC Core and Further Maths, with lessons, practice and worked solutions set in everyday Nigerian scenes.**

Live app: [sabimaths.app](https://sabimaths.app) (no sign-up needed to try it)

---

## What the project does

Many Nigerian pupils learn maths from textbooks and past questions alone, with no one to show the working when they get stuck. SabiMaths is a free web app (installable on Android and iPhone, and usable offline) that:

- **Follows the Nigerian curriculum chapter by chapter**, from Primary 1 to SSS 3, including SSS Further Maths. Every class is checked against its outline so no chapter is skipped.
- **Shows textbook-style working** for every question: log tables laid out as `No. | Log`, division ladders, and step-by-step algebra, the way Nigerian teachers write it on the board.
- **Teaches geometry visually** with "See it first" lessons (solids, mensuration, constructions such as 90°, 45° and 135° angles) before the practice questions.
- **Sets maths in familiar scenes**: bus fares at the motor park, change at the market, measuring fabric at the tailor, charts at the clinic.
- **Speaks Nigerian English and Pidgin**, with guides who read questions aloud for early readers.
- **Works for the whole household and the classroom**: learner profiles on one shared phone, a Parent Hub, and free Live Classrooms and WhatsApp Homework links for teachers.

## How to run it

**Use the live app:** open [sabimaths.app](https://sabimaths.app) on any phone or computer and tap **Try without an account**.

**Run it locally** (needs Node.js 20 or newer):

```bash
git clone https://github.com/olasupoisrael/tactile-workshop.git
cd tactile-workshop
npm install
npm run dev        # open http://localhost:3000
```

The app runs fully on your machine with no keys: progress is saved in the browser. Accounts, classrooms and Study Groups need a Supabase project; to turn them on, put your own `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (the database schema is in `supabase/`).

Other commands:

```bash
npm test           # curriculum coverage, maths generators, accessibility and app tests (Vitest)
npm run lint       # design-token check + ESLint
npm run build      # production build
```

**Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, Motion, KaTeX, Supabase (auth, database, Edge Functions), hosted on Vercel.

## Built during the sprint (14–16 December 2026)

Judges: this is the work to score. Everything in the next section existed before the sprint started.

### Snap and solve

A learner who is stuck on homework takes a photo of the question and sees it worked out the way their teacher would write it on the board.

1. **Snap**: on Home, tap **Snap a question**, then take a photo or pick one from the gallery.
2. **Crop**: drag the box onto one question.
3. **Check**: "Is this your question?" shows the question typed out (maths rendered properly). The learner fixes anything read wrong and confirms the class.
4. **Solve**: the working appears in the app's textbook-style board layout (steps, and a ruled table such as `No. | Log` where the textbooks use one), with the answer and a **Read it to me** button.
5. **Practise**: three fresh questions from the same class chapter, made by the existing chapter generators, each with its own board working, plus a link to the whole chapter.

How it stays safe and accurate:

- **Solved twice.** The server solves every question twice, separately. Working is shown only when both answers agree; otherwise the learner sees **"Let's check this with your teacher"** with a one-tap WhatsApp message to the teacher.
- **No photos kept.** The cropped photo goes to Google Gemini to be read and is never saved by SabiMaths. The privacy page says so, and that Gemini's free tier may use what is sent.
- **Signed-in learners only, 10 snaps a day** per account (plus a per-minute limit), so the free AI quota is shared fairly.
- **The key never reaches the phone.** The app calls a Supabase Edge Function (`supabase/functions/snap-solve`), which holds the Gemini key as a secret.

Code: `src/components/snap/` (screens and crop box), `src/lib/snap-solve.ts` (client, answer check), `supabase/functions/snap-solve/index.ts` (Gemini calls, solve-twice check, limits), tests in `src/lib/snap-solve.test.ts`.

**Turn it on in your own Supabase project:**

1. Get a free Gemini API key at [Google AI Studio](https://aistudio.google.com/apikey).
2. Supabase Dashboard → **Edge Functions → Secrets** → add `GEMINI_API_KEY` = your key. (Optional: `GEMINI_MODEL` to pick a model; by default it uses the latest Gemini Flash.)
3. Deploy the function with JWT checks off (the function checks the learner's sign-in itself): `npx supabase functions deploy snap-solve --no-verify-jwt`, or in the Dashboard create a function named `snap-solve`, paste `supabase/functions/snap-solve/index.ts`, and turn **off** "Verify JWT".

No database change is needed: the daily limit uses the existing `check_rate_limit` function.

## Existing product (built before the sprint)

SabiMaths was already live before the hackathon. These features were built before the sprint started on 14 December 2026 and are listed only for context:

- **Full curriculum coverage, section by section**: question generators for Primary 1–6, JSS 1–3, SSS 1–3 and SSS 1–3 Further Maths, following the class textbooks' chapter order, with a test that fails if any outline section has no questions.
- **Textbook-style "board" solutions**: log tables with bar characteristics, division ladders and laid-out working.
- **WAEC examiner-informed questions** and Quick Tricks, plus a **"New numbers"** button that regenerates any question.
- **"See it first" geometry lessons** for every class, including step-by-step constructions.
- **Question Bank by class → term → chapter**, loading one class at a time, with learners shown only their own stage.
- **"Revise the basics"**: after repeated mistakes, links to the earlier-class chapter the learner needs.
- **Practice that keeps learners going**: sets of 10, a daily goal, one streak, a chapter map and badges.
- **Mock Exams** with a timer and worked review, and a **Daily Challenge** for everyone.
- **Study Groups** with class and term challenges and a **Class League**.
- **Teacher Tools**: "My classes" list, Live Classrooms with a scoreboard, and WhatsApp Homework set by class, term and topic.
- **Accounts**: sign-up with a 6-digit email code or Google, guest mode, sign out, "Reset this phone", and Delete account with a 30-day hold.
- **Parent Hub and profiles**: child and adult profiles on one phone, with a PIN-locked adult profile.
- **Feedback loop**: anonymous in-app feedback, a Report flag on every question, and a short occasional rating.
- **Works offline and installs like an app** on Android and iPhone; synced progress merges across devices.
- **Reliability and privacy**: error tracking with personal data scrubbed, privacy-friendly analytics, a privacy page, and hardened database permissions.
- **New domain**: moved to [sabimaths.app](https://sabimaths.app), carrying learners' saved progress across.
- **Cleaner app**: plain feature names and trimmed pages, checked on phone and desktop widths.

## Since the sprint (17–18 December 2026)

Built after the sprint closed, so not part of the judged work:

- **Snap and solve, clearer working**: log tables show bar characteristics, and each step has a one-line "why".
- **Deeper question bank**: every section from Primary 1 to SSS 3, plus Further Maths, now has at least three kinds of question (a test enforces it). New SSS 3 chapter on Vectors and Transformations, and a full "Angle in a semicircle" section.
- **Swipe Maths**: one question per screen in rounds of 10, mixing the current chapter with review, with combos and surprise Quick Trick cards.
- **Healthy limits for children**: break nudges by age, a "come back tomorrow" card after about an hour, quiet hours from 9 PM to 5 AM, and a daily limit parents can set.
- **Challenge a friend**: send five questions over WhatsApp and compare scores.
- **Kinder streaks** for Primary 1–3 (three days a week counts).
- **Fairer Class League**: shows the top 5 and your own place, and counts only your best try at each homework.
- **Practice reminders**: one daily push notification at a time the parent or learner picks.
- **Boy or girl at sign-up**, so girls get a girl character from the start instead of a boy by default.
- **Deleted accounts are signed out** on the next app open.
- **Faster on slow networks**: on 2G/3G or Data Saver the app stops downloading pages ahead of time.

## How learners will use it, and keep using it

- **They learn the why, not just the answer.** Every question has textbook-style working, and the "See it first" lessons build formulas from the shape, such as unrolling a cylinder to get its volume and surface area.
- **Through teachers and schools.** Teachers set WhatsApp Homework by class and topic, run Live Classrooms, and see a Class League, all free.
- **Through parents.** The Parent Hub shows progress and sets limits. We will explain to parents why maths underpins every other subject, through PTA meetings and parent WhatsApp groups.
- **Through WhatsApp.** Homework links and friend challenges spread from pupil to pupil, and the app works on cheap phones, offline and on slow data.
- **Short, healthy sessions.** Rounds of 10, a daily goal, reminders and gentle streaks bring learners back daily without keeping them up at night.

## What's next

- Pilot with a few schools and collect teacher and learner feedback.
- Short watch-and-try clips for hard topics.
- Licensed WAEC, NECO and BECE past papers, if exam bodies agree.
- Google Play listing.
- A free core for every learner, with paid school dashboards to keep it running.

## AI tools we used

- **Claude (Anthropic)**: writing and reviewing code, and testing layouts on phone and desktop.
- **Google Antigravity**: security reviews and design architecture.
- **Google Gemini (vision)**: reads the snapped question in Snap and solve. It runs inside the `snap-solve` Edge Function, so the key stays on the server.
- **YarnGPT**: Nigerian English and Pidgin voice clips for early readers, made before the sprint (`scripts/generate-nigerian-voices.py`).
- **Figma (AI features)**: designing the look of the app and its characters, before the sprint.

The maths working and practice questions follow the textbook methods we chose. Outside Snap and solve, they come from the app's own question generators, not from an AI while the app runs.

## Team

- Israel Olasupo
- John Osu
