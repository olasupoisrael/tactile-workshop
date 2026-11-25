# CAST: people, look and voice (v0)

Save as `design/CAST.md`, in the same folder as `.agents/`. Add 3–4 reference photos to `design/refs/`.

**Status:** starter defaults written by Claude on 13 Nov 2026 so the build can start. Nothing here is sacred. Lines marked ✎ are the ones most worth rewriting in your own words. When you change a line here, the agents follow the change.

## 1. The idea

A Nigerian maths game where the people you meet look and sound like home. **One body, many people:** every character, and every pupil's own avatar, is the same skeleton wearing different parts. Characters are flat vector shapes (SVG) built from one shared parts library. They are never generated pictures, so they cannot drift from one screen to the next.

## 2. Palette

Tokens live in `src/config/palette.ts`. These are Claude's defaults, taken from Nigerian street colour, not yet sampled from your photos. ✎ Re-check them once `design/refs/` has photos in it.

| token | hex | use |
|---|---|---|
| `ink` | `#1B1B1B` | outlines, text on light |
| `chalk` | `#FFF6E0` | page background, eye whites, sticker outline |
| `danfo` | `#F6B800` | main highlight (Motor Park) |
| `adire` | `#26327A` | deep blue: night scenes, headings |
| `ankara` | `#E8590C` | energy: rewards, accents |
| `laterite` | `#B5452A` | earth red (Market) |
| `leaf` | `#007A45` | correct answers, football field |
| `hairRim` | `#C4B49C` | light edge on hair; brows on deep skin |
| `lipDark` | `#8F2D2D` | mouth on skins 1–3 |
| `lipLight` | `#E8A090` | mouth on skins 4–6 |
| `skin1` … `skin6` | `#F1C27D` `#E0AC69` `#C68642` `#8D5524` `#6B4226` `#4A2C17` | skin tones, light to deep |

Skins 5 and 6 are deep but deliberately not pure dark, so features stay readable in flat art. ✎ If you want them deeper, say so and we will solve readability another way.

Text pairs that pass 4.5:1: `ink` on `chalk` (16.0), `ink` on `danfo` (9.7), `ink` on `ankara` (4.8), `chalk` on `adire` (10.7), `chalk` on `laterite` (5.1), `chalk` on `leaf` (5.0), `danfo` on `adire` (6.5). Large text only: `chalk` on `ankara` (3.3), `ink` on `laterite` (3.2), `ink` on `leaf` (3.2).

## 3. Geometry and readability (characters)

- Canvas `viewBox="0 0 200 400"`, standing. Adult head ≈ 28% of height, child ≈ 38%. ✎
- Flat fills. Ink outline 5 units, round joins and caps. No gradients, blur, glow, filters or textures. Ground shadow: a flat ellipse, `ink` at 15% opacity.
- Eyes: ink ovals on `chalk` whites with one `chalk` highlight dot. Brows: one stroke. Mouth: five shapes, one per mood. Hands: mittens, no fingers. Ears: yes. Nose: a short curve or none.
- Every character also gets a `chalk` **sticker outline**, 3 units wide, outside the ink outline, so it reads on any background.
- Hair is outlined in `hairRim` (2 units) instead of ink. Brows are `ink` on skins 1–3 and `hairRim` on skins 4–6. ✎ In the rough test sketch (`palette-preview.png`) the light brows on deep skin read clearly but look the least natural of these fixes. Judge them on `/dev/parts` and replace them if they look wrong.
- Mouths: `lipDark` on skins 1–3, `lipLight` on skins 4–6.

**Why those rules exist** (measured 13 Nov 2026; contrast ratios, 3.0 is the target for shapes):
- Ink hair against skin: skins 1–3 = 10.5 / 8.4 / 5.7, skin 4 = 2.8, skin 5 = 2.0, skin 6 = 1.4. On deep skin the hair edge disappears, so it gets the light `hairRim` edge: 3.0 / 4.3 / 6.2 on skins 4–6.
- Mouths: `lipDark` on skins 1–3 = 4.9 / 4.0 / 2.7; `lipLight` on skins 4–6 = 2.9 / 4.1 / 5.9. Skins 3 and 4 are close to the line.
- Eye whites read on skins 4–6 (5.6 / 8.0 / 11.7). On skins 1–3 the ink eye outline does the work.
- Backgrounds: ink outline plus chalk sticker give at least 5.0 on `chalk`, `danfo`, `adire`, `laterite` and `leaf`. Without the sticker, ink on `adire` is only 1.5.
- These are first numbers, not final ones. If a combination looks wrong on `/dev/parts`, fix the part, then update this section.

## 4. The body (parts)

One skeleton in two sizes (child, adult). Each part is one `<g id="…">`, filled only with palette variables, with pivots declared in `pivots.ts`.

Layer ids, back to front: `shadow` · `hair-back` · `leg-L` · `leg-R` · `shoe-L` · `shoe-R` · `torso` · `outfit-bottom` · `outfit-top` · `arm-L` · `arm-R` · `hand-L` · `hand-R` · `neck` · `head` · `ears` · `eyes` · `brows` · `mouth` · `hair-front` · `headwear` · `face` · `prop`

| category | shipped options |
|---|---|
| size | child, adult |
| skin | 1–6 |
| hair | low-cut, short-natural, afro, cornrows, braids, puffs, locs, bald |
| headwear | none, cap, headtie (gele-style wrap), hijab, fila, nurse-cap, hard-hat |
| face | none, glasses |
| outfit | school-uniform (pupil picks the colour), football-jersey, ankara-wrap, kaftan, tee-and-jeans, agbada, lab-coat |
| prop | none, naira-notes, ladle, whistle, pen, school-bag, set-square, tablet, tape-measure, stethoscope |
| pose | idle, run, jump, cheer, oops, think |
| mood | neutral, happy, surprised, worried, determined |

Poses move joints (neck, shoulders, hips) with springs. Moods swap eyes, brows and mouth. Energy comes from motion: quick squash-and-stretch, big expressions, speed lines. That is the anime feel from the reel, without its character.

## 4b. UI geometry & tactile surfaces

- **Radii:** Characters remain pure sharp-joined flat vector SVG (`3` above). UI surfaces use structured tactile radii synced in `globals.css` and `scripts/audit-design-tokens.mjs`:
  - `rounded-2xl` (`24px`): primary lesson stage cards, school portal cards, path stop tiles, modals.
  - `rounded-xl` (`18px`): buttons, input keys, nested manipulative trays, diagrams.
  - `rounded-lg` (`12px`): compact stat tiles and badges.
  - `rounded-full`: pills, track filters, progress fills, circular path markers.
  - `rounded-none`: graph axes and ruler scales only.
- **Tactile depth:** Pushable controls use flat solid offset bottom lips (`border-2 border-b-4`) with spring press (`active:translate-y-[2px]`), never soft blurry drop-shadows, gradients, or glassmorphism.
- **Portals:** Primary Mode (`P1–3`, `P4–6`) renders a warm-chalk Duolingo-style winding stop trail; Secondary Studio (`JSS 1–3`, `SSS 1–3` Core + Further Maths) renders a focused `adire`/`ink` STEM domain workspace. Switching between Primary and Secondary uses an explicit portal confirmation/modal so mid-quiz difficulty never shifts accidentally.

## 5. The cast (defaults) ✎

Cast roster: Seyi, Ngozi, Musa, Ada, Amina, Shade, Funke, and Bello. The pupil's own avatar exists from day one.

| person | lives in | teaches | look |
|---|---|---|---|
| **Conductor Seyi** | Motor Park | length, distance, time, speed, bearings, vectors, change | adult, skin 4, low-cut, `danfo` cap, `adire` tee-and-jeans, naira-notes |
| **Mama Ngozi** | Market Stall | money, percentages, fractions, ratio, VAT, indices, surds | adult, skin 5, `ankara` headtie, `laterite` ankara-wrap, ladle |
| **Coach Musa** | Football Pitch | algebra, balance equations, quadratics, graphs, calculus | adult, skin 3, `chalk` cap, `leaf` football-jersey, whistle |
| **Engr. Ada** | Workshop Site | shapes, perimeter, area, volume, Pythagoras, trig, statics | adult, skin 5, braids, `danfo` hard-hat, `ankara` tee-and-jeans, set-square |
| **Tech Amina** | Solar & Digital Lab | place value, bases, Venn, matrices, sequences, logic | adult, skin 3, `leaf` hijab, glasses, `adire` kaftan, tablet |
| **Aunty Shade** | Tailor Studio | symmetry, transformations, scale drawings, 3D nets, cones, linear programming | adult, skin 4, braids, `danfo` headtie, `adire` ankara-wrap, tape-measure |
| **Nurse Funke** | Community Clinic | dosage rates, grouped means, cumulative frequency, IQR, std dev, exponential decay | adult, skin 5, cornrows, `leaf` nurse-cap, `leaf` lab-coat, stethoscope |
| **Mr. Bello** | Exam Hall (boss levels) | Common Entrance, BECE, WAEC & JAMB mixed practice + Timed CBT | adult, skin 6, short-natural, glasses, `adire` kaftan, pen |
| **The pupil** | everywhere | | child or adult, chosen by the pupil; reacts with poses, never speaks |

Who they are, in one line each (dignity first):
- **Seyi** has the fastest mental maths on the bus and is proud of it. Cheeky with friends, respectful to passengers. Never rude, never a joke about being uneducated.
- **Ngozi** runs the busiest stall on the street, knows every price and never short-changes anyone. She is the boss of her numbers.
- **Musa** is an old player turned coach: tough love, always fair.
- **Ada** builds bridges and roofs that hold; she checks every measurement twice.
- **Amina** keeps the solar grid humming with clean logic and sharp pattern sense.
- **Shade** cuts Ankara and Aso-Oke to the millimetre; every fold, angle, and pattern balances cleanly.
- **Funke** runs the neighbourhood clinic with calm precision; every chart and dosage is double-checked.
- **Bello** is calm, dry and never rushes anyone.

**Lines & Native Nigerian Voices (`public/audio/voices/` — 144 EN + Pidgin clips via `en-NG-AbeoNeural` & `en-NG-EzinneNeural`):**

| person | start | right | wrong | signature |
|---|---|---|---|---|
| Seyi | "Yaba, Oshodi! Enter bus make we count." | "You sabi am well!" | "No wahala. Try again, my guy." | "Count every stop, check the clock, balance your change." |
| Ngozi | "Come, my pikin. Make we count am together." | "Ehen! Your head dey work!" | "Eh eh! Count am again, slowly." | "No short-change me, I no short-change you." |
| Musa | "Line up! Today we balance the scale." | "Goal! You see am?" | "Offside! Check the rule again." | "Wetin you do this side, do am that side too." |
| Ada | "Put hard hat! Make we measure this site." | "Level straight! That measure dey strong." | "E shift small. Measure that side again." | "Measure twice before you lay the block." |
| Amina | "Solar check! Make we trace the number code." | "Light on! Your logic work clean." | "E miss small. Follow the pattern step-by-step." | "Check every digit; the circuit always tells the truth." |
| Shade | "Bring tape rule! Make we measure this Ankara." | "Sharp cut! Every seam sit well." | "Hold on, check that tape measure again." | "Every centimetre counts before the scissors touch cloth." |
| Funke | "Clinic don open! Make we check dose carefully." | "Exact dose! Your chart reading sharp." | "Wait small, check the chart unit again." | "Calm reading keeps every patient safe." |
| Bello | "Read the question. Then read am again." | "Correct. Next one." | "Not yet. Show your working well." | "Time is moving. Read carefully." |

**Hausa, Yorùbá, and Igbo voice lines (`src/lib/cast-voice.ts`) — draft — needs native-speaker review:**
- `ha` (Hausa): short greetings and praise (*"Sannu! Mu hau mota mu fara lissafi."*, *"Daidai ne!"*, *"Madalla!"*, *"Ba komai, sake kirgawa a hankali."*) — draft — needs native-speaker review.
- `yo` (Yorùbá): short greetings and praise with diacritics (*"Wọlé o! Ṣé a ṣetán láti kà?"*, *"Ó tọ́!"*, *"O ṣe é!"*, *"Ó fẹ́rẹ̀ tó. Tún kà á."*) — draft — needs native-speaker review.
- `ig` (Igbo): short greetings and praise with diacritics (*"Bata n'ụgbọ! Ka anyị gụọ ọsọ."*, *"Ọ ziri ezi!"*, *"I mere nke ọma!"*, *"Ọ fọrọ ntakịrị. Gụọ ya ọzọ."*) — draft — needs native-speaker review.

Voice rules for everyone:
- Pidgin is seasoning, not the whole meal. A pupil who does not speak Pidgin at home must still understand every line.
- Max 12 words per line in Primary 1–3, 18 in Primary 4–6, 25 above (cast UI reactions in `cast-voice.ts` stay <= 12 words everywhere since they appear to Primary pupils too).
- No "Welcome to…", no "Great job!", no emoji, no jokes about tribes, accents or poverty.
- Lines are spoken to the pupil, not about them.

## 6. The Avatar contract (every feature uses this)

```ts
export type Token = 'ink' | 'chalk' | 'danfo' | 'adire' | 'ankara' | 'laterite' | 'leaf';
export type Pose = 'idle' | 'run' | 'jump' | 'cheer' | 'oops' | 'think';
export type Mood = 'neutral' | 'happy' | 'surprised' | 'worried' | 'determined';

export type PersonSpec = {
  id: string;
  name: string;
  size: 'child' | 'adult';
  skin: 1 | 2 | 3 | 4 | 5 | 6;
  hair: 'low-cut' | 'short-natural' | 'afro' | 'cornrows' | 'braids' | 'bald';
  headwear?: 'cap' | 'headtie' | 'hijab';
  headwearColor?: Token;
  face?: 'glasses';
  outfit: 'school-uniform' | 'football-jersey' | 'ankara-wrap' | 'kaftan' | 'tee-and-jeans';
  outfitColor?: Token;
  prop?: 'naira-notes' | 'ladle' | 'whistle' | 'pen' | 'school-bag';
};

// <Avatar who="conductor-seyi" pose="cheer" mood="happy" height={240} />
// <Avatar person={pupil} pose="jump" />
```

The plan may extend these types. It may not change the call shape.

## 7. Review: the 5-second test

Show `/dev/parts` and the Seyi screen to a real P4 or JSS1 pupil. Within 5 seconds, without reading, can they say who each person is and what he does? Then ask a grown-up: do these look like people from here, or like a template?

Parts-sheet checks, every time a part is added:
1. Do the people look capable and proud, with no poverty shorthand?
2. Do hair, brows and mouth stay readable on every skin tone and every background?
3. Can you tell the outfits apart at 48 px?
4. Does each pose read at a glance (does `jump` look like a jump)?
5. Does it look like it belongs here, and not like a template?

## 8. Open choices ✎

- Reference photos in `design/refs/`: a danfo, ankara cloth, a mama-put signboard, a motor park. Palette and geometry get re-checked against them.
- Fonts: none chosen. Display = chunky, hand-painted-signboard feel; body = very legible. The plan proposes two of each (self-hosted through `next/font`, so there is no external font request); you pick. Until then, no Inter, Roboto or system fonts for display text.
- Real names and lines for the cast, the list of school-uniform colours, and whether the exam teacher is Mr. Bello.

## 9. Later (not v0)

Rive for walk cycles and bendy limbs. Regional skins and scenes (Kano grain market, Onitsha, Port Harcourt jetty, Jos farm). Full Hausa, Yorùbá and Igbo curriculum translation and voice-over (short cast greetings/praise are in draft in `cast-voice.ts`). More people.

## 10. Where things live

- `src/config/palette.ts`: the character/brand palette tokens (`PALETTE`) plus daylight UI surface & 3D button-lip tokens (`UI_SURFACES`)
- `src/components/nav/AppShell.tsx`: persistent Duolingo-style navigation shell (Left Rail on desktop, 5-tab Bottom Bar on mobile)
- `src/components/brand/BrandLogo.tsx`: official Sabi Slash geometric brand mark
- `src/components/avatar/`: `Avatar.tsx`, `parts/`, `poses.ts`, `people.ts`, `pivots.ts`
- `src/app/dev/parts/`: the parts sheet (development only, excluded from robots/sitemap)
- Figma Design System & Cast Board: https://www.figma.com/design/t9clFYPcHCsiivLHhLZJdz
