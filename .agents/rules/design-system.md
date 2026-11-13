---
trigger: always_on
description: "Cast, avatars, look and voice for the Nigerian maths game. Read design/CAST.md before drawing any person or writing any character line."
---

<!-- Save as .agents/rules/design-system.md. It REPLACES the old Tactile Workshop rule. Keep the design/ folder in the same folder as .agents/. -->

# Cast, look and voice

Source of truth: `design/CAST.md` (cast, palette, geometry, parts, voice). Read it before drawing any person or writing any character line. If this file and CAST.md disagree, CAST.md wins. The old "Tactile Workshop" look (blueprint, brushed metal, 70/30 Deconstructor) is retired. Do not use it.

## People
1. Every person on screen is rendered by `<Avatar />` (`src/components/avatar/`). Never draw, inline-SVG, emoji or import a picture of a person anywhere else.
2. New people are new entries in `people.ts`, built from existing parts. A missing part is added to the parts sheet (`/dev/parts`) and approved by me before use.
3. No AI-generated raster images of people in the shipped build. Image generation is for exploring only.
4. No stick figures, and never the orange stickman from the reference video (Alan Becker's character) or anything modelled on it. The player is the pupil's own avatar.
5. Pupil avatars store only skin, hair, outfit colour and nickname. No photo upload, no real names.
6. People look capable and proud. No poverty shorthand (rags, dirt, bare feet).

## Look
7. Colours only from the palette tokens in `src/config/palette.ts`. No raw hex, no default Tailwind colours (e.g. `bg-blue-500`).
8. Characters use the geometry in CAST.md section 3: flat fills, ink outline, chalk sticker outline. No gradients, blur, glow or filters. Don't invent new values; ask.
9. Every skin tone x hair x background combination must stay readable (CAST.md section 3). Check on `/dev/parts` before approving a part.
10. Banned: purple or blue-to-purple gradients, glassmorphism, emoji as icons, three equal cards in a row, stock illustrations, placeholder names like "John Doe", round-number placeholder stats.

## Words and numbers
11. Characters speak only in lines that fit their voice in CAST.md section 5. No "Welcome to...", no "Great job!", no emoji. Max 12 words per line in Primary 1-3 content.
12. Pidgin: reuse phrases from CAST.md. Anything new is marked `TODO(voice)` for me to rewrite.
13. Use real Nigerian places, routes and naira prices, but never invent a real-world number. Mark every distance, fare or price `TODO(verify)` until I confirm it.

## How to work
14. New features start in Plan mode with a four-part brief: what done looks like, files and tokens, out of scope, how it will be verified. No application code until I approve the plan.
15. After any visual change: screenshot `/dev/parts` and the changed screen, compare with `design/refs/` if it exists, list the differences, then fix.
16. If a value is not in CAST.md or the palette, ask before inventing it.