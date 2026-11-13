# Brief: Cast v0 (paste into Antigravity)

## How to use (about 5 minutes)

1. Put the files in place. `.agents/`, `design/` and `src/` must sit in the same folder, the one you open in Antigravity.
   - `.agents/rules/design-system.md`: replace the old file's contents with the new `design-system.md`.
   - `design/CAST.md`
   - `design/BRIEF-cast-v0.md` (this file)
   - Optional: 3–4 photos in `design/refs/`.

   Your PDF showed the workspace opened one folder above the project (`my-app` instead of `tactile-workshop`). If that is still true, move `.agents` into `tactile-workshop` and open that folder.
2. In Antigravity: Agent panel, mode **Plan**, model **Claude Opus 5.5**.
3. Paste the **test message** below. It should list the palette, the people and the rules about people. If it cannot, the rules file is not being read: check that it starts with the `---` header and sits in `.agents/rules/`.
4. Paste **Part A**. Read the plan. Approve it, or tell it what to change.
5. Build one gate at a time with the **Part C** lines. Look at the screenshots between gates.
6. Optional: **Part B** shows which of your models draws best.

## Test message

Confirm you can read `.agents/rules/design-system.md` and `design/CAST.md`. List: (1) every palette token with its hex, (2) the named people and where each lives, (3) the rules about people. Don't plan anything yet.

## Part A: the Plan-mode brief (paste this)

We are starting in Plan Mode. Do NOT write or edit application code yet.

Read `.agents/rules/design-system.md` and `design/CAST.md` first. Then plan "Cast v0": the avatar system every feature will use to show people.

**0. Housekeeping**
The old "Tactile Workshop" look is retired. List every file that still carries it (colour tokens and radii in `src/config/design-harness.config.ts`, the 70/30 Deconstructor page, blueprint or brushed-metal styles) and propose how to replace it with `src/config/palette.ts`. Keep the spring constants only if you can name a use for them. Don't delete anything yet.

**1. What "done" looks like**
- `/dev/parts` (development only) shows every v0 part from CAST.md section 4: both sizes, six skin tones, six hairstyles, headwear, outfits, props, six poses and five moods, each at three sizes (large, phone, 48 px) and on three backgrounds (chalk, adire, danfo).
- `<Avatar />` renders any `PersonSpec` or a named person (`who="conductor-seyi"`) with a `pose` and a `mood`, and moves between poses with springs.
- Conductor Seyi exists as a named person and matches CAST.md.
- A pupil creator screen: skin, hair, uniform colour, nickname. Saved on the device only.
- One placeholder screen, "Motor Park: guess the distance", where Seyi talks and reacts (happy or worried) to a right or wrong answer. Every distance and fare on it is `TODO(verify)`.

**2. Files and tokens**
- Palette only from `src/config/palette.ts`, built from CAST.md section 2. Expose it to Tailwind the way this repo's Tailwind version expects (check the version first).
- Avatar code in `src/components/avatar/`: `Avatar.tsx`, `parts/`, `poses.ts`, `people.ts`, `pivots.ts`.
- Routes: `src/app/dev/parts` and `src/app/motor-park`.
- Stack: the existing Next.js App Router, TypeScript, Tailwind and Motion. No new dependencies without asking.

**3. Out of scope**
- No Rive, no 3D, no raster images of people, no image generation in the shipped build.
- No accounts, backend, database or photo upload.
- No real maths content and no real distances or fares.
- Mama Ngozi, Coach Musa and Mr. Bello: add them to `people.ts` as data only. Don't build their screens.

**4. Verification**
- Typecheck and lint pass.
- Browser agent: open `/dev/parts` at phone width (360 px) and desktop, take screenshots, check every skin x hair x background combination for readability, and list the problems before fixing any.
- Compare with `design/refs/` if it exists and list the differences.
- Show me screenshots at the end of each gate.

**Plan format**
Numbered steps in three gates. Stop at the end of each gate for my approval.
- Gate 1: `palette.ts`, the skeleton and the parts sheet.
- Gate 2: `Avatar`, poses and moods, Seyi, the pupil creator.
- Gate 3: the Motor Park placeholder screen.

Also list your risks, anything in CAST.md you would change and why, and your questions for me. Never invent a value that is missing from CAST.md. Ask.

## Part B: which model draws best (optional, 15 minutes)

Use Act mode and a new chat for each model. Paste this each time:

Read `design/CAST.md` and `.agents/rules/design-system.md`. Draw Conductor Seyi (adult, standing, `idle`, `happy`) as ONE standalone SVG saved to `bake-off/<your-model-name>.svg`.
- `viewBox="0 0 200 400"`. Palette, geometry, outline rules and layer ids exactly as CAST.md sections 2–4, including the chalk sticker outline and the `hairRim` hair outline.
- No gradients, filters, images or text.
- Reply with the file name and one line on what you would improve. Nothing else.

Open each SVG in a browser tab and pick the one you like. That model draws the parts in Gate 1. Delete `bake-off/` afterwards.

## Part C: the gate lines

After the plan is approved (switch to Act mode, with the model you picked):

**Gate 1:** "Approved. Build Gate 1 only: `palette.ts`, the skeleton and `/dev/parts`. Stop when `/dev/parts` works at 360 px and on desktop. Send me the screenshots and the list of problems you found. Don't start Gate 2."

**Gate 2:** "Gate 1 approved with these changes: [your notes]. Build Gate 2 only: `Avatar`, poses and moods, Seyi and the pupil creator. Stop and send screenshots."

**Gate 3:** "Gate 2 approved. Build Gate 3 only: the Motor Park placeholder screen. Every number is `TODO(verify)`. Stop and send screenshots."

## When something looks generic

Paste: "This looks like a template. Re-read `design-system.md` and CAST.md section 3, list which rules it breaks, then fix only those."
