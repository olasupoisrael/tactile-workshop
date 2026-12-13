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

- _To be filled in as sprint work lands._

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

## AI tools used

We used AI tools both before and during the sprint:

- **Claude Code (Anthropic Claude)**: planning, writing and reviewing code, writing tests, building the question generators from the curriculum outlines, and checking every page on phone and desktop with automated browser screenshots.
- **Google Antigravity**: AI-assisted coding in the editor while building app features.
- **YarnGPT**: Nigerian text-to-speech for the Nigerian English and Pidgin voice clips (`scripts/generate-nigerian-voices.py`).
- **Figma (AI features)**: designing the look of the app and its characters.

## Team

- Israel Olasupo
- John Osu
