# SabiMaths

**A Nigerian maths game where the people you meet look and sound like home — from Primary road stops to WAEC Core & Further Maths.**

Built with Next.js App Router, TypeScript, Tailwind CSS, and `motion/react`, adhering strictly to the CAST visual system (`design/CAST.md`).

## Core Features

- **Dual School Portals**:
  - **Primary School (`P1–3`, `P4–6`)**: Tactile winding stop-by-stop road map across Nigerian street worlds.
  - **Secondary Studio (`JSS 1–3`, `SSS 1–3`)**: Structured course path covering BECE, WAEC Core Maths, and **Further Maths** (`SUVAT`, 2D vectors, indices/logs, surds, G.P. series, calculus, cosine rule, statics, matrices, Boolean logic).
- **6 Cast Worlds & Procedural Curriculum**:
  - **Motor Park** (Conductor Seyi) — distances, fares, speed, bearings, coordinates, kinematics, vectors
  - **Market** (Mama Ngozi) — Naira change, fractions, profit/loss %, VAT, indices, surds
  - **Football Field** (Coach Musa) — tallies, bar charts, balance equations, quadratics, series, calculus
  - **Construction Site** (Engr. Ada) — perimeters, areas, volumes, Pythagoras, circle theorems, trig, statics
  - **Solar & Digital Lab** (Tech Amina) — place value, binary/bases, Venn diagrams, matrices, sequences, logic
  - **Exam Hall** (Mr. Bello) — mixed revision & mistake Fix-It queue
- **Interactive Manipulatives**: Naira note tray, puff-puff fraction tray, balance scale, binary bit switches, custom keypad, and multi-choice cards with full keyboard, ARIA, and color-blindness safety.
- **Custom Pupil Avatar Studio (`/pupil`)**: Device-local avatar builder with 6 skin tones, 6 hairstyles, headwear (including earnable hard hat), uniform colours, glasses, and nickname stored in `localStorage`.
- **Multi-Language Support**: UI & cast reactions in English, Nigerian Pidgin, Hausa, Yorùbá, and Igbo.
- **Read-Aloud Audio & Offline PWA**: Optional speech read-aloud (`speechSynthesis`), Web Audio feedback chimes toggleable in Settings, `manifest.webmanifest`, and offline Service Worker (`/sw.js`).

## Scripts

```bash
npm run dev           # Start development server at http://localhost:3000
npm run lint          # Run CAST design token audit + ESLint
npm run audit:tokens  # Check palette/radii/motion token compliance
npm test              # Run Vitest unit & brute-force curriculum audit suite
npm run build         # Build optimized production app
npm start             # Run production build locally
```

## Project Layout

- `src/config/palette.ts` — Canonical CAST palette tokens and WCAG contrast helpers
- `src/config/brand.ts` — App name (`SabiMaths`) and metadata constants
- `src/components/avatar/` — Composable SVG `<Avatar />` & `<AvatarBadge />` system
- `src/lib/curriculum/` — Procedural NERDC & Further Maths generators across all 6 worlds × 4 bands
- `src/components/session/` — `AdaptiveWorldSession`, `FeedbackSheet`, `RoundScorecard`
- `src/app/dev/parts/` — Development-only Cast visual parts & contrast matrix (`notFound()` in production)

## Deploying

This app requires no database or backend environment variables — all progress and avatar profiles live locally on the learner's device (`localStorage`) with offline Service Worker caching in production. Deploy directly to Vercel or any Node/Next.js host from the `tactile-workshop` directory (`npm run build`).
