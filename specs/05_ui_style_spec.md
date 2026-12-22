# Spec 05: UI Style (Black & Gold), Exercise Art, Demo Video Register

> **Amended by spec 13 (21 Dec 2026, implemented): core movements.** Exercises are grouped as 11 movements + the Jump Test with variants under one record; art and demo rows for Swing, Dead Bug, Single-Leg Good Morning and Hanging Knee Raise retire; Player shows movement + variant. See `13_core_movements.md`.

> **Amended by spec 09 (18 Dec 2026): no form-only drills.** Plant-Position Iso, Drop to Stick and In-Place Snap-Down to Stick are retired; every skill rep is the whole jump (see `09_no_form_only_drills.md`).

**Status:** Approved, 17 Dec 2026 (D1–D5 accepted; offline §8 added).
**Amended by:** spec 14 (22 Dec 2026): quality names Landing · Takeoff · Strength · Core; one gold fill per screen, selected options use an outline and a tick.
**Covers:** the black/gold restyle, Home / Program Map / Player / Week sheet layouts, sprite-sheet art briefs, and the YouTube demo register.
**Source of truth:** this spec is the single source for styling. CLAUDE.md §7 summarises it. The UX canvas
(https://claude.ai/artifact/USwhaMpvjUQi6983EhpmP1: Style tile, Home, Player, Program Map, Week detail) is the visual reference.
Where the canvas and this spec disagree, this spec wins. Program copy (week themes, day titles, exercise names) always comes from
`data.js` and specs 02–04, never from the canvas. Some canvas copy is out of date, e.g. "Build the Springs" and "Learn the Moves".

---

## 1. Goals and non-goals

**Goals**
1. Replace the navy/orange theme (`--bg #0b1020`, `--hoop #ff7a1a`) with the black + glass + gold look in every view, sheet and toast.
2. Use one quality language everywhere: Shock Absorbers · Bounce · Engine · Core Link, each with its own icon.
3. Nav becomes `Home · Program · Settings`. The Program Map replaces the Progress tab.
4. Redraw the exercise art in the new style (§6), and add sheets 3–4 for drills that have no art yet.
5. Complete the demo video register (§7).
6. Make the app work fully offline after the first visit and installable to the home screen (§8).

**Non-goals.** No change to the program, the engine, safety logic, state shape, localStorage keys or session IDs (CLAUDE.md §5).
No network fonts, CDNs or analytics. The service worker (§8) caches only same-origin files.

---

## 2. Design tokens

All tokens live in `styles.css :root`. Code uses the variables, never raw hex values.

### 2.1 Colour

| Token | Value | Use |
|---|---|---|
| `--ink` | `#050505` | Page background, `theme-color` meta, manifest background |
| `--glass` | `rgba(255,255,255,.045)` | Cards, nav dock, sheets, inputs |
| `--glass-2` | `rgba(255,255,255,.08)` | Pressed / raised glass, selected rows |
| `--trim` | `rgba(201,162,74,.30)` | 1px border on every glass panel |
| `--trim-soft` | `rgba(201,162,74,.14)` | Row dividers inside panels |
| `--gold` | `#C9A24A` | Primary CTA fill, done ticks, progress fill, active trim |
| `--gold-hi` | `#E6C36A` | Icons, active nav item, links, focus ring |
| `--bone` | `#F4F1EA` | Primary text |
| `--ash` | `#9C978C` | Secondary text, inactive nav |
| `--pain-green` | `#5FBF7A` | Pain Green, always with the word |
| `--pain-amber` | `#E0A33A` | Pain Amber, always with the word |
| `--pain-red` | `#E05A4F` | Pain Red, always with the word |
| `--court` | `rgba(201,162,74,.07)` | Court-line background layer |

Keep the `-rgb` triplet companions (`--gold-rgb: 201 162 74`, `--ink-rgb: 5 5 5`, and so on) so existing opacity utilities keep working.
Map the old names onto the new ones during the change (`--bg`→`--ink`, `--panel`→`--glass`, `--hoop`→`--gold`, `--line`→`--trim`), then remove them.

**Rules**
- Gold is only for **action, progress and active state**, never decoration. One filled gold button per screen at most.
- Pain and status colours always come with a word ("Pain 1 · Green"). Colour alone never carries meaning.
- Contrast: body text (bone/ash on ink) at least 4.5:1. Ash `#9C978C` on `#050505` passes (≈7:1). Gold text on ink is for labels ≥ 12px bold only.
- No orange, navy or slate is left anywhere. After the restyle, `grep -n "hoop\|slate-\|#ff7a1a\|#0b1020\|#131a2e" app.js styles.css index.html` returns nothing.

### 2.2 Glass, blur, court lines

- `.glass`: `background: var(--glass); border: 1px solid var(--trim); border-radius: 18px; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px)`.
- Fallback for devices without `backdrop-filter`: `background: rgba(20,18,14,.92)`, applied with `@supports not (backdrop-filter: blur(1px))`.
- **Court-line layer:** one fixed, `pointer-events:none` inline SVG behind `#main` (half-court: key, free-throw circle, 3-pt arc), drawn with 1px `--court` lines.
  Glass panels sit over it, so the transparency shows. It is decor only (`aria-hidden="true"`), with no image file.
- Radii: panels 18px, inner cards and thumbs 14px, buttons 14px, pills 999px.

### 2.3 Type

| Role | Font | Weight | Case / tracking | Sizes |
|---|---|---|---|---|
| Headings, numbers, labels, eyebrows | **Barlow Condensed** | 700, 800 | UPPERCASE, `letter-spacing:.08em` (eyebrows), `.02em` (headings) | 11 · 12 · 14 · 18 · 22 · 28 · 44 (timer) |
| Body, cues, buttons, inputs | **Inter** | 400, 500, 600 | Sentence case | 13 · 14 · 16 |

- Self-host as woff2 in `fonts/` (lowercase): `barlow-condensed-700.woff2`, `barlow-condensed-800.woff2`, `inter-var.woff2` (or 400/500/600).
  Use `@font-face` with `font-display: swap`. Fallback stacks: `"Barlow Condensed", "Arial Narrow", sans-serif` and `Inter, system-ui, sans-serif`.
  Include the OFL licence files in `fonts/`.
- Numbers use `font-variant-numeric: tabular-nums` (timer, cm, counts).

### 2.4 Icons

Inline stroke SVG, 24 viewBox, `stroke: currentColor`, width 1.8, round caps and joins, colour `--gold-hi` (active) or `--ash`. **No emoji** in the UI, including ✓ × ⓘ ← characters.
Each one is replaced by an SVG from one `ICONS` map in `app.js`.

| Icon | Meaning |
|---|---|
| Shock Absorbers | spring / coil |
| Bounce | arc with a dot (ball bounce) |
| Engine | piston / bolt |
| Core Link | chain link |
| Game ● / Practice ◐ / Session ★ | filled dot, half dot, star (Program Map, in season) |
| Override ⚠ | triangle (Program Map and History) |
| Home · Program · Settings | house · road/path · sliders |
| Check, close, back, info, play, pause, lock | standard set |

### 2.5 Components

| Component | Spec |
|---|---|
| **Primary button** | Gold fill, ink text, Barlow 800 uppercase 16px, height 52px, radius 14px, full width at the bottom of cards |
| **Secondary button** | Glass, 1px trim, bone text |
| **Ghost / text link** | Gold-hi text, no border |
| **Pill** | 999px, glass, trim, Barlow 700 12px uppercase (e.g. `20 MIN`, track pill `ADVANCED`) |
| **Pain pill** | Glass with a 1px border in the pain colour, dot + "Pain 1 · Green"; "Pain?" in ash when unset |
| **Quality row** | Icon · quality name (Barlow 700) · exercises in Inter 13 ash · status at the right (`✓ Done` SVG tick gold, `Next` gold-hi, or rounds) |
| **Progress meter** | 6px track `--glass-2`, fill `--gold`, radius 999 |
| **Ring timer** | 176px, 8px track `--glass-2`, gold arc (green while holding), Barlow 800 44px digits; shown only while holding or resting (§3.6) |
| **Sheet** | Bottom sheet, glass + blur, top radius 22px, grab handle 36×4 ash, ink scrim `rgba(0,0,0,.6)` |
| **Toast** | Glass pill, bone text, bottom above the dock |
| **Inputs** | Glass, trim border, bone text, gold-hi focus ring 2px |
| **Exercise thumb** | 48px (list) / 140px (player), radius 14px, ink background, 1px trim; letter-badge fallback in gold-hi Barlow 800 |

Touch targets are at least 44px. All controls are real `<button>` / `<input>` elements with labels; icon-only buttons have an `aria-label`.

---

## 3. Screens

Phone width first (360–430px). Desktop centres a 480px column.

### 3.1 Home (one screen, no scroll at 390×844) · **Superseded by spec 10 (19 Dec 2026)**
1. Header: athlete name (Barlow 800 22) · track pill · Pain pill (right).
2. **Week strip** (glass, tappable → Program Map): `WEEK 3 OF 8 · <theme>`, sessions done `2/3 ›`, quality icons of the week, Mon–Sun ticks (gold done, ring today).
   In season: `SEASON WEEK N`, with game ● and practice ◐ markers on the day ticks.
3. **Today card** (glass): eyebrow `TODAY · SESSION 9 OF 24`; day title (Barlow 800 28); pills `20 MIN` · `32 JUMPS` · equipment;
   one-line "why today" (Inter 14 bone). If the engine scaled the session, add a line in amber text with a word ("Game tomorrow · Primer version")
   and a ghost link "Do full session anyway" (the override flow from spec 04).
4. Four quality rows with exercises listed under each.
5. Primary button `BEGIN WORKOUT` / `RESUME WORKOUT`.
6. Dock: `Home · Program · Settings`, glass with blur and a gold-hi active item.

### 3.2 Player
Back · `WEEK 3 · <theme>` · `3 OF 8`. Quality eyebrow (icon + name) · exercise name (Barlow 800 28) · "On court:" line (Inter 14 ash).
Thumb at 140px, or a demo video slot · ring timer (rest/work) · stat row `TARGET / SET / LOAD` (Barlow numbers) · pills `Demo · BW · Guide` ·
cue (Inter 16 bone, under 60 characters) · "Up next" card (glass, thumb 48 + name + `2 × 4`) · bottom bar `Prev · COMPLETE SET (gold) · Next`.
The progression tap (Plant & Stick / Plant & Go) and the best-touch input (Max Touch) appear as glass cards above the bottom bar.

> **Superseded by §3.6** (implemented 18 Dec 2026). The paragraph above describes the old Player.

### 3.6 Player v2: one-button workout flow (18 Dec 2026) · **Approved and implemented 18 Dec 2026**

**Problem.** The current Player shows a 220px ring labelled `60s · REST` *before* the athlete has done anything, a row of optional rest
pills (`45s 60s 90s 120s`) that each start a timer at once, a ring that starts/stops a rest when tapped, and `Prev · Complete Set · Next`
as three equal-looking choices. Rest already starts by itself after **Complete Set**, so every one of those controls is optional,
and the screen reads as "pick a rest time".

**Research (workout-app patterns, Dec 2026).**
- Set loggers (Hevy, Strong, JEFIT) start the rest countdown **automatically when a set is marked done**; the only rest controls are
  small ±15 s steps and **Skip**. JEFIT's rest timer cannot even be paused. Rest is something that happens to you, not something you choose.
- Guided-class players (Apple Fitness+) keep a small **workout clock** (elapsed or remaining) in a corner, with controls hidden until needed.
- Timer UX analysis: give each state its own single control (ready → Start, running → Skip/adjust, paused → Resume), and never show a
  default duration as if it were a live countdown.
- Keep **what comes next** visible during rest; signal the end of rest with sound and vibration so the athlete can look away from the phone.

Sources: hevyapp.com/features/workout-rest-timer · help.hevyapp.com (Rest Timer, Live Activity) · jefit.com/features/rest-timer ·
support.apple.com/guide/fitness-plus/apd12f665e17 · screensdesign.com/articles/workout-app-rest-timer-controls-ux ·
support.stronglifts.com/article/25-rest-timer.

**Principles.**
1. **One primary button**, full width at the bottom, whose label always says the next action. No other control is needed to finish a workout.
2. **The workout clock is the always-on timer**, small in the header. A countdown appears only while something is counting down (a hold or a rest).
3. **Rest is automatic and prescribed** by the program (`ex.r`). The athlete can only skip it or add 15 s; there is no rest picker.
4. **The next thing is always visible** during rest.

#### 3.6.1 States of one exercise screen

| State | Hero (centre of screen) | Primary button | Secondary | Goes to |
|---|---|---|---|---|
| **Ready · reps** | Target as the big number: `4` `REPS / LEG` · `SET 2 OF 3` · tempo or load underneath (`3s down` · `16 kg`) | `SET DONE` | — | Rest (or superset partner, no rest) |
| **Ready · hold** (`u: "sec"`) | `20s` `HOLD` · `SET 2 OF 3` | `START HOLD` | — | Holding |
| **Holding** | Gold ring counting down, `0:14` `HOLD` | `STOP` (ends early, the set still counts) | — | At 0: beep + vibrate, set logged → Rest |
| **Resting** | Ring counting down, `0:45` `REST` · below it **Up next**: `Set 3 of 3` or the next exercise (thumb + name + `2 × 4`) | `SKIP REST` | `+15s` text button | At 0: beep + vibrate → Ready (next set or next exercise, automatically) |
| **Exercise done, waiting on a check** (progression tap; the best-touch input is optional) | The check card | `NEXT EXERCISE` (disabled until the progression tap is answered) | — | Next exercise |
| **Test** (`ex.test`) | Test form (unchanged) | `SAVE TEST` | — | Rest → next |
| **Locked · Red** | Stop card (unchanged wording) | `SKIP · NO JUMPING TODAY` | — | Next exercise |
| **Locked · pain gate** | Gate card + `Pain?` | `LOG PAIN CHECK` (opens the pain sheet) | — | Ready |
| **Last set of the workout** | as Ready | `FINISH WORKOUT` | — | Finish screen |

- Superset members (`ss: true`) keep today's rule: no rest between members; the rest runs after the last member of the round.
- The ring is shown **only** in Holding and Resting. In Ready states there is no ring and no idle duration.
- `+15s` adds to the current rest only (it does not change the program).

#### 3.6.2 Layout (390×844, no scroll)

1. **Header:** `‹` exit (progress kept) · session title (`Brake Day`) · **workout clock** `12:34` with a pause icon · `3/8`.
   Under it a thin segmented progress bar, one segment per exercise (gold done, gold-hi current).
2. **Exercise block:** quality eyebrow (icon + name) · exercise name (Barlow 800 26) · thumb 48px beside the name ·
   at most two chips, only for things that change how to do it: `MAX INTENT`, speed stage, `Bodyweight mode`, Amber `Extra 45s hold`.
   `Superset A`, tempo and contacts/set move into the hero sub-line or the Guide sheet.
3. **Hero** per the state table. Set dots under the hero (tap a done dot to undo it). The `kg lifted` field stays under the hero for loaded moves.
4. **Cue** (Inter 16 bone) · pills `Demo · BW · Guide`.
5. **Primary button** (gold, 56px, full width).

The "On court:" line moves into the Guide sheet (top line) to keep the screen calm. `Prev` / `Next` leave the bottom bar:
moving between exercises is done from the progress bar (tap a segment) or by swiping the exercise block; `Skip exercise` sits in the Guide sheet.

#### 3.6.3 Workout clock and pause
- Starts on **Begin / Resume workout**, counts up `mm:ss`. Kept inside the existing state JSON (`S.clock = { sid, ms, at }`) so Resume continues it.
- Tap the clock → **Paused** overlay: `RESUME` (primary) · `End workout` (ghost; progress kept, back to Home). Pause freezes the clock and any running hold or rest.
- The finish screen shows the total time: `21:40 · 14/14 sets · 37 plyo contacts`.

#### 3.6.4 Signals and screen
- End of hold or rest: the existing triple beep **plus** `navigator.vibrate([200,100,200])` where supported (Android; iOS ignores it).
  Short ticks at 3-2-1 before the end of a rest.
- **Screen Wake Lock** (`navigator.wakeLock.request("screen")`) while the Player is open, released on exit or pause; silently skipped when unsupported.
  Both are on-device APIs: no network, offline-first is unchanged.
- Timers stay wall-clock based (`Date.now()`), so a locked or backgrounded phone shows the right time when it comes back.

#### 3.6.5 Removed
- Rest pills `45s 60s 90s 120s` (`PILLS` in `data.js` and the `timer` action).
- Tap-the-ring to start/stop a rest.
- Settings → "Auto-start rest timer" (rest is always automatic; `SKIP REST` is the opt-out). `settings.autoRest` is ignored, not deleted.
- The `EXTRA` set label: Amber extra holds now read `Set 3 of 3` like any other set.
- Bottom-bar `Prev` / `Next` (see §3.6.2).

#### 3.6.6 Unchanged (safety and program logic)
Pain check before any jump exercise (`c > 0`), Amber / Red / growth-deload scaling and locks, gates on tests and Max Touch, the progression tap,
the best-touch input, superset logic, prescribed rests, saved sets and session IDs. The new primary-button labels never bypass a lock.

#### 3.6.7 Implementation order (each step one commit, `spec05 §3.6`)
1. State model + primary button + hero (Ready / Holding / Resting), remove pills and ring tap.
2. Header clock, pause overlay, progress bar, finish-screen time.
3. Vibrate, 3-2-1 ticks, wake lock. 4. Settings clean-up, CLAUDE.md §7 + ARCHITECTURE.md, `sw.js` VERSION, tests
   (engine: a set done starts the prescribed rest; supersets skip rest; Red/gate/test locks keep their primary labels).

### 3.7 Video-first Player (18 Dec 2026) · **Requested by the owner, implemented 18 Dec 2026**

> **Amended by spec 12 (21 Dec 2026):** workout mode replaces the layout below (9:16 slot for Shorts, set rows, timer strip, How to do it collapsed, `Complete Set n`).

**Why.** Teenagers do not learn a movement from a name and a 1-rep guide; they copy what they see. The demo video becomes part of the
Player instead of a pill that opens a sheet.

**Layout (top to bottom), replacing §3.6.2 items 2–4:**
1. Header (unchanged): `‹` exit · session title · position · workout clock.
2. Progress bar (unchanged).
3. **Video slot, always visible:** 16:9, full width, radius 12, the exercise's demo embedded from `youtube-nocookie.com`.
   - When the exercise has an explainer, a segmented switch `DEMO | EXPLAINER` sits right under the video. Demo is selected on every new exercise.
   - The **Demo** starts muted and loops (`autoplay=1&mute=1&loop=1&playlist=<id>&playsinline=1`) so the movement shows without a tap;
     the athlete can unmute. The **Explainer** never autoplays (it talks).
   - *Amended 20 Dec 2026 (§7.8):* a Demo with a loop window (`s`/`e`) loops **that window**, not the whole video.
   - **Offline:** the slot shows the exercise art (sprite cell or letter badge) with "Video needs internet · Guide works offline" and a Guide button.
   - **No video for this exercise** (`u` empty): the slot shows the exercise art at the same size.
   - The video is **not reloaded** by anything that happens on the same exercise (set done, hold, rest, pause, typing kg): the Player updates
     the parts around it. Changing exercise, switching Demo/Explainer, or going on/offline loads the slot again.
4. Exercise block: quality eyebrow · name · up to two chips (no thumb: the video shows the move).
5. Hero (target 64px, or the countdown ring at 150px), set dots, checks, kg input.
6. Cue · pills `BW · Guide` (the Demo pill goes: the video is already on screen; the Guide sheet keeps its Demo buttons for a larger view).
7. Primary button (fixed, unchanged).

The page may scroll below the video at 390×844; the primary button stays fixed, so the athlete never needs to scroll to act.

### 3.3 Program Map · **Superseded by spec 10 (19 Dec 2026)**
Title "The road to the rim". Header stats: `WEEK n OF 8`, sessions done `8 OF 24`, finish date. Four quality meters with a one-line on-court meaning.
Block groups (Block 1 · Block 2 · Phase 2), each with week rows: number badge (gold tick when done, gold ring for the current week, ash when locked) · theme ·
one-line goal · unlock milestones (lock icon + "Needs Green pain + no growth deload"). The current week's row shows day ticks and `›`.
Dunk gap card: `DUNK GAP 42 CM` · best touch · last test date. In season: week rows with ● ◐ ★ and ⚠ for logged overrides.
Link "Plan & move days" opens the games/practices sheet.

### 3.4 Week detail sheet · **Superseded by spec 10 (19 Dec 2026)**
Title `WEEK 3 · BLOCK 1` · theme · quality chips · **What changes** · **On court** · one row per session (day, date, status, `View`/`Move`/`Resume`) ·
footer "Next week · <theme>".

### 3.5 Other views
Settings, History (override log), the Jump-and-Reach test form, the Holds routine and every sheet use the same tokens. These have no canvas
artboard: build them from the components in §2.5 with no extra decoration.

---

## 4. Implementation order (each step one commit, `spec05 §x`)

1. §2.1–2.3: tokens, `@font-face` + `fonts/`, `theme-color` `#050505`, icon map (`ICONS`) and emoji removal.
2. §2.5: components (buttons, pills, glass, sheet, toast, inputs, thumb). Keep every existing utility class (CLAUDE.md §5) and re-point colours.
3. §3.1 Home + dock (`progress` view renamed to `program`; the `ui.view` value can change because it is not persisted, but check before renaming).
4. §3.3 Program Map + §3.4 week sheet.
5. §3.2 Player.
6. §6: drop in the new sprite sheets (CSS `.ex-sprite[data-s="3"|"4"]`, `sp` on the drills listed in §6.4).
7. §7: fill the demo register.
8. §8: service worker + web manifest.

**Checks after each step:** works offline (fonts load with the network off); no emoji; the grep in §2.1 comes back empty after step 2;
pain gate, Amber/deload scaling and override logging work as before; no cue ≥ 60 chars; every `DEMO_MATCH` id resolves;
contrast spot check; 390×844 Home fits without scrolling.

---

## 5. Decisions

| # | Question | Proposal |
|---|---|---|
| D1 | Variable Inter or static weights? | Static 400/500/600: smaller cache, no wide variable axes needed |
| D2 | Court-line layer on every view, or Home and Map only? | Every view except the Player (keep focus) |
| D3 | Thumb background for new art: black JPEG cells or transparent PNG? | JPEG, black ground (matches the ink background, smaller file) |
| D4 | Demo start times | Not needed: §7.2 rule 4 picks only ≤ 60 s videos that start on the movement. **Reopened and approved 20 Dec 2026:** jumping demos are Shorts up to 93 s with intros and replays; §7.8 sets a loop window per jump demo |
| D5 | Sheet 3 figures are drawn in a slightly different style (no hair) | Ship as is (17 Dec 2026); redraw later if wanted |

All proposals accepted 17 Dec 2026.

---

## 6. Exercise art: sprite briefs

### 6.1 Sheet format (all sheets)
- **One image per sheet, 1024 × 1024 px, a 3 × 3 grid**, so each cell is ≈ 341 × 341 px. Cell `col,row` runs 0–2 from the top-left.
  The CSS uses `background-position: col·50% row·50%`, so cells must be **exactly equal** in size, with **no gutters, borders or labels** between them.
- Delivered art may be larger (the 17 Dec sheets are 2048 px with thin grey cell lines on sheets 2 and 4): downscale to 1024 px and paint the cell lines ink before committing.
- Save as JPEG (quality ≈ 80, under 450 KB) to `img/sheet_<n>.jpeg`. Sheets 1–2 keep their file names and cell positions.
- Each cell shows one figure doing one movement at its **key moment**, centred, with ~8% padding. Figures must read at 48 × 48 px.

### 6.2 Style prompt (prefix every request to the image model)

> Flat vector-style sports illustration on a pure black background (#050505). A single athletic teenage basketball player figure
> drawn as clean line art: gold (#C9A24A) outline strokes with bone-white (#F4F1EA) highlights, minimal interior detail, no face details,
> no text, no numbers, no logos, no brand marks. Simple gold motion arcs or arrows show the direction of movement. Equipment
> (box, kettlebell, dumbbell, wall, basketball, hoop) drawn in the same thin gold line style. Side or three-quarter view so the joint angles
> are clear. Consistent figure size and line weight across all panels. Layout: a 3 × 3 grid of nine equal square panels on one
> 1024 × 1024 image, with no borders, gutters or captions between panels.

Then list the nine panels by position, e.g. "Top-left: …; top-centre: …", using the descriptions below.
For a single cell, ask for a 1024 × 1024 single panel and compose the grid yourself.

**Technique accuracy (check every panel):** knees track over the toes (no knees caving in); spine neutral on hinges; on plants, the **first foot lands ahead of the hips**;
landings show bent knees and hips back; no arched lower backs on core drills.

### 6.3 Redraw of sheets 1–2 (same cells, same meaning)

**Sheet 1: strength, iso, core** (`img/sheet_1.jpeg`)

| Cell | Used by | Panel description |
|---|---|---|
| 0,0 | KB/DB Goblet Squat, BW Tempo Squat | Deep goblet squat at the bottom: kettlebell held at the chest, elbows inside the knees, chest up, heels flat |
| 1,0 | Trap-Bar / DB Suitcase Deadlift, BW SL Good Morning | Trap-bar deadlift mid-lift: standing inside a hexagonal bar, flat back, hips and chest rising together |
| 2,0 | RFE / Bulgarian Split Squat, BW Split Squat | Rear-foot-elevated split squat at the bottom: back foot on a bench, front shin vertical, back knee just above the floor, dumbbell in the opposite hand |
| 0,1 | Bilateral Wall Sit | Wall sit: back flat against a wall, knees bent about 60° (higher than a chair), arms crossed |
| 1,1 | Single-Leg Wall Sit | Wall sit with one foot lifted just off the floor, hips level |
| 2,1 | Bent-Knee SL Calf Isometric | One foot on a step edge, knee bent ~20°, heel raised halfway and held, a hand on the wall for balance |
| 0,2 | Heavy Slow Calf Raise, Eccentric Heel Drop, BW SL Calf Lower | Both feet on a step edge, heels rising high, with a small up/down arrow showing slow tempo |
| 1,2 | Dead Bug | Lying on the back, lower back flat, opposite arm and leg extended, the other limbs at 90° |
| 2,2 | Side Plank | Side plank on the forearm, body in a straight line, hips high |

**Sheet 2: plyo, jumps, BW swaps** (`img/sheet_2.jpeg`)

| Cell | Used by | Panel description |
|---|---|---|
| 0,0 | Ankle Pogo Hops (2-leg) | Small two-foot hop on the balls of the feet, knees nearly straight, short bounce arcs under the feet |
| 1,0 | Single-Leg Pogo Hops | The same small hop on one leg, other knee lifted slightly |
| 2,0 | Single-Leg Lateral Bound to Stick | Mid-air sideways bound from one foot toward the other, a dashed landing spot and arc |
| 0,1 | Box/Step Drop to Stick, BW Snap-Down | Landing after stepping off a low box: quarter-squat, knees out, arms forward, box behind, "freeze" pose |
| 1,1 | *(unused; spare)* | Leave as a neutral basketball-on-black emblem so the sheet looks complete |
| 2,1 | BW Explosive Broad Jump to Stick | Two-foot broad jump landing, deep stick with a forward arc behind |
| 0,2 | Russian KB Swing, DB Swing / Pull-Through | Kettlebell swing at the top: hips snapped forward, bell floating at chest height, arms loose |
| 1,2 | BW Glute Bridge March | On the back in a bridge, hips high, one knee lifted toward the chest |
| 2,2 | Pallof Press Hold, BW Tall-Kneeling Press | Standing side-on to an anchored band, arms pressed straight out at chest height, torso square |

### 6.4 New sheets 3–4 (drills with no art today)

These drills currently show the letter-badge fallback. After the art lands, add `sp: { sheet, col, row }` to each listed exercise name in **both** `DATA` and `DATA_BASIC`
(and to `PRE_MAP` variants where named). Rebound jumps move off the shared drop cell to their own cell.

**Sheet 3: approach skills and tests** (`img/sheet_3.jpeg`)

| Cell | Exercises (names in `data.js`) | Panel description |
|---|---|---|
| 0,0 | Approach Footwork Walk-Through / Jog-Through / (game pace) | Mid-stride approach seen side-on: long, low second-to-last step, dashed footprints on the floor showing 3 steps toward a mark |
| 1,0 | Penultimate Plant & Stick; Plant & Stick (easy pace) | Two-foot plant frozen at the bottom: first foot planted clearly **ahead of the hips**, second foot blocking, hips low, arms swung back, "freeze" lines |
| 2,0 | Sub-Max Approach Jump & Reach; 2-Foot Approach Jump & Reach; primers | Two-foot take-off rising, one arm reaching up to a wall mark, a gold dashed height line, controlled (not max) effort |
| 0,1 | Ball Gather → 2-Foot Plant & Stick | Basketball gathered to the chest with both hands while planting both feet, hips low, frozen |
| 1,1 | Ball Gather → Jump with Ball; Ball Gather → 2-Foot Jump & Reach; Ball Gather Jump (Primer) | Rising off two feet holding the ball high overhead with both hands |
| 2,1 | Plant & Go (2-foot); Plant & Go (easy pace) | Sequence in one panel: faint ghost figure in the sink, solid figure driving straight up, upward arrow |
| 0,2 | Slow Eccentric Step-Down (15–20 cm) | Standing on one leg on a low step, the other heel lowering to tap the floor, knee over toes, slow-tempo arrow |
| 1,2 | Split-Stance Plant Iso | Long split stance, front foot ahead of the hips, hips low, chest up, held (no weights) |
| 2,2 | Jump-and-Reach Test; Retest; Monthly Jump-and-Reach Check | Athlete side-on to a wall with height marks, one arm reaching to touch a vane/tape mark, measuring tape on the wall |

**Sheet 4: Block 2 power and max** (`img/sheet_4.jpeg`)

| Cell | Exercises | Panel description |
|---|---|---|
| 0,0 | Loaded Plant-Position Iso (DBs / backpack) | Same split-stance plant as sheet 3 (1,2) but holding a dumbbell in each hand |
| 1,0 | 1-Foot Approach Jump & Reach; 1-Foot Approach Jump (Primer) | One-foot take-off like a layup: plant leg driving, free knee driven high, one arm reaching up |
| 2,0 | 1-Foot Gather Layup Jump | One-foot layup take-off with the ball held high in both hands toward a hoop outline |
| 0,1 | Low Box / Step Rebound Jump (20 / 30 cm) | Landing off a low box and immediately driving back up: small box behind, landing figure ghosted, rising figure solid |
| 1,1 | Max Rim/Target Touch | Full-effort two-foot jump, fingertips touching the rim of a hoop outline, gold burst lines at the touch point |
| 2,1 | Max Ball Gather Jump & Touch | Full-effort two-foot jump holding the ball, touching it to the rim/backboard |
| 0,2 | Approach Footwork with Dribble | Approach steps while dribbling the ball, dashed footprints |
| 1,2 | Heavy Slow Calf Raise (adult, loaded) | Calf raise on a step edge holding a dumbbell at the side (gives adults their own cell, separate from the heel drop) |
| 2,2 | *(spare)* | Neutral basketball-on-black emblem; reserved for future drills |

---

## 7. YouTube demo register

### 7.1 How demos work today
- `DEMO_MAP` in `data.js` maps a demo **id** (its key) to `{ u: <url>, r: <1-rep guide> }`. `DEMO_MATCH` maps exercise-name regexes to ids (first match wins).
- An empty `u` means no Demo pill; the Guide still shows. Videos embed through `youtube-nocookie.com`. Offline, a message points to the Guide.
- Accepted URL shapes (`ytId`): `youtu.be/<id>`, `youtube.com/watch?v=<id>`, `youtube.com/shorts/<id>`, `youtube.com/embed/<id>`.

### 7.2 Video requirements (what to look for)
1. **Embeddable:** the uploader allows embedding (otherwise the app shows "Video unavailable"). Test with `https://www.youtube-nocookie.com/embed/<id>`.
2. **Matches our technique**, not just the name: plant ahead of the hips, knees over toes, soft two-foot landings, "sink then drive" (never "be quick off the ground").
3. **Age-appropriate:** no profanity, no supplement/betting ads inside the video, no unsafe youth loading (no heavy depth jumps for kids).
4. **Two tiers per skill drill:**
   - **Demo (primary, strict):** ≤ 60 s, the movement shown within ~3 s, no talking-head intro or sponsor read before the first rep. Every exercise gets one where possible.
   - **Explainer (optional, longer):** allowed over 60 s **only** if it is basketball-specific (a basketball, dunk or vertical-jump coach) or explains the
     movement clearly better than any short demo. Used for the approach / plant / gather / take-off skills and the test, not for strength or iso drills,
     where a short demo is enough. Shown as a second tab in the Demo sheet (the app already renders tabs when `DEMO_MATCH` lists two ids).
   - If an explainer's cue conflicts with ours (e.g. "be quick off the ground"), the in-app cue and guide win. Our cue is "sink, then drive hard".
5. **Equipment matches the track:** Advanced = KB / trap bar / box; Basic = DB / bands / step. If one video can't serve both, give two ids.
6. **Stable source:** coaching channels, physio or S&C organisations; avoid re-uploads.
7. **No brand impersonation:** the app never names the channel; the video is shown as-is.

### 7.3 Register (searched and verified 17 Dec 2026)

**Method.** Candidates came from web search. Each was checked automatically on its YouTube watch page for length (`lengthSeconds`) and embedding permission
(`playableInEmbed`). Only videos that passed **≤ 60 s and embeddable** were picked. Nobody watched the picks: the content match comes from the title and
description, so the confidence column says how directly the title names our drill. Videos over 60 s were rejected however relevant they looked
(e.g. 4–6 min penultimate-step explainers).

**Existing ids:** all 25 current URLs pass (6–43 s, all embeddable). `cMneykx-2wk` (12 s approach vertical jump) fits both Max entries. No change.

**Ids that had no URL**

| Demo id (`DEMO_MAP` key) | Covers exercises | URL | Length | Confidence | Backup |
|---|---|---|---|---|---|
| Approach Footwork | Approach Footwork Walk / Jog / game pace / with Dribble | https://youtu.be/AAokfpVLD00 | 40 s | Medium: "Continuous Two Foot Jump", taught as a 2-foot jump approach | https://youtu.be/vTrZF7MOk9w (19 s) |
| Plant & Stick | Penultimate Plant & Stick, primer | https://youtu.be/aZl5jzW0HcY | 20 s | Medium: penultimate step demo (already used for the 3-step approach) | https://youtu.be/iawhSV-iYuA (48 s) |
| Approach Jump & Reach | Sub-Max / 2-Foot Approach Jump & Reach, primers | https://youtu.be/vTrZF7MOk9w | 19 s | High: "2 Foot Gather Jump", approach technique | https://youtu.be/AAokfpVLD00 (40 s) |
| Ball Gather | Ball Gather → 2-Foot Plant & Stick | https://youtu.be/dCL9BvAT_KI | 43 s | Medium: "1-2 Stop" load and launch with the ball | https://youtu.be/4B_mVfbX1Bo (37 s) |
| Slow Eccentric Step-Down | Slow Eccentric Step-Down | https://youtu.be/FAZpljV-n9w | 56 s | High: "Eccentric step down", physio clinic | https://youtu.be/oJmY2IyjGgg (7 s) |
| Split-Stance Plant Iso | Split-Stance Plant Iso | https://youtu.be/zoq3_Evm0Uk | 22 s | High: "Isometric Split Squat [How To]" | https://youtu.be/nBWvsoXVk58 (28 s) |
| Heavy Slow Calf Raise | Heavy Slow Calf Raise (adult) | https://youtu.be/iwkeoXrKXdk | 31 s | High: "Heavy Slow Resistance Heel Raise", physio | https://youtu.be/wH-nG_PNVlc (75 s, over limit) |
| Jump-and-Reach Test | Jump-and-Reach Test / Retest / Monthly Check | https://youtu.be/je0I9Ro-ruU | 99 s | High: step-by-step (standing reach → warm-up jumps at 25/50/75% → 2–4 max → subtract). Over 60 s, accepted under the explainer rule: no short wall test exists and it matches our protocol | https://youtu.be/XYepsZiJ2Rw (71 s, wall + sticky notes) |
| Plant & Go | Plant & Go (2-foot), primer | https://youtu.be/vTrZF7MOk9w | 19 s | High: 2-foot gather jump (was `fJ1_CjRKr_E`, a talking head with no drill; replaced per §7.5) | https://youtu.be/iawhSV-iYuA (48 s) |
| Low Box Rebound Jump | Low Box / Step Rebound Jump | https://youtu.be/g8Nm9QOK_zw | 20 s | High: low depth jump, quarter-squat landing, rebound (was `qHt7MmlCGRY`, stiff-knee rebound; replaced per §7.5) | — |
| 1-Foot Approach Jump | 1-Foot Approach Jump & Reach, primer | https://youtu.be/jqhnITL9gJg | 44 s | Medium: "Layup Jumps", single-leg take-off (NBA club academy) | https://youtu.be/D1eWN1P7ptU (53 s) |
| 1-Foot Gather Layup Jump | 1-Foot Gather Layup Jump | https://youtu.be/jqhnITL9gJg | 44 s | High: layup jump drill | — |
| Ball Gather Jump | Ball Gather → Jump with Ball / Jump & Reach, primer | https://youtu.be/qGUAWY2iFyw | 49 s | High: "Jump Stop Layup", jump off both feet with the ball (basketball club) | https://youtu.be/4B_mVfbX1Bo (37 s) |
| Loaded Plant-Position Iso | Loaded Plant-Position Iso | https://youtu.be/zoq3_Evm0Uk | 22 s | High: floor isometric split squat (was `5hVaPNJUvLs`, Bulgarian; replaced per §7.5) | https://youtu.be/sh3RO6QYvew (47 s) |

**Explainers (second tab, basketball-specific, reviewed 17 Dec 2026)**

New `DEMO_MAP` ids named `<id> · Explainer`, each with the same `r` guide as its demo. Each was checked for length and embedding.
Selection used title, channel and description; nobody watched them.

| Explainer for | URL | Length | Channel / why chosen |
|---|---|---|---|
| Approach Footwork | https://youtu.be/7NqL8OelCR4 | 230 s | Flight Lab Hoops, "Mastering the 2 Foot Dunk, Part I: The Approach": keys of the two-foot approach |
| Plant & Stick | https://youtu.be/risKwf7fbis | 383 s | THINCPRO Basketball: two-foot vertical by lengthening the second-to-last step (our P3/P4 plant) |
| Approach Jump & Reach | https://youtu.be/payi-29Q7nE | 333 s | THINCPRO Basketball: jump higher off two feet |
| Plant & Go | https://youtu.be/dllhCH2pSnc | 239 s | Simple Speed Coach: quick step (not T-step) into a two-foot approach jump |
| Ball Gather | https://youtu.be/CGdY7tC3uAo | 94 s | BTG Basketball: the two-foot jump stop going downhill (control, finishing) |
| Ball Gather Jump | https://youtu.be/YzSXr6uNNVQ | 290 s | Coach Ashworth: layup drill, play off two feet |
| 1-Foot Approach Jump | https://youtu.be/o4BZJSmzyjc | 245 s | THINCPRO Basketball: one-leg dunk, speed of approach |
| 1-Foot Gather Layup Jump | https://youtu.be/N0yqOFD1ELQ | 333 s | THINCPRO Basketball: one-leg take-off balance |
| Jump-and-Reach Test | https://youtu.be/5mI2ztFC4RA | 242 s | Simple Speed Coach: where and how to reach, stance for the test |

Considered and not used: `dN1gatltwNg` (539 s, too long), `kJB6DIGre7o` (973 s), `Qi5JYzM4FFs` (353 s, overlaps THINCPRO),
`ffe9O1pSk9k` (channel retired), `hW2WJUZinFc` (strength exercises, not technique), `FRXDTRQwQrg` (440 s, overlaps).

**Exercises with no demo id at all** (`DEMO_MATCH` finds nothing). Add an id + guide text + URL:

| New id | Exercise | Match regex | URL | Length | Confidence |
|---|---|---|---|---|---|
| Tempo Squat | Tempo Squat with 3s Pause (BW) | `/tempo squat/i` | https://youtu.be/-NXefli_faE | 40 s | High: pause bodyweight squat |
| SL Good Morning | Single-Leg Bodyweight Good Morning (BW) | `/good morning/i` | https://youtu.be/MMvgOrX7At4 | 14 s | High: unweighted 1-leg good morning |
| Snap-Down to Stick | In-Place Snap-Down to Stick (BW) | `/snap-down/i` | https://youtu.be/ZPXOms4Qoso | 12 s | High: snap-down landing drill |
| Glute Bridge March | Glute Bridge March (BW) | `/bridge march/i` | https://youtu.be/_VPcIP3usHQ | 20 s | High |
| Broad Jump to Stick | Explosive Broad Jump to Stick (BW) | `/broad jump/i` | https://youtu.be/Fhz-s_Hqo8I | 6 s | High: standing broad jump → stick |
| Tall-Kneeling Press | Tall-Kneeling Press-Out (BW) | `/tall-kneeling/i` | https://youtu.be/6xwSx5CmACk | 16 s | Medium: tall-kneeling Pallof press (home-resistance version) |
| *(reuse)* Jump-and-Reach Test | Monthly Jump-and-Reach Check | widen `/jump-and-reach (test\|check)/i` | — | — | — |

Rejected for embedding: `x8iyDWw8kPE` (glute bridge march, `playableInEmbed: false`).

### 7.4 Brief to give Claude Code

> Update the demo register per `specs/05_ui_style_spec.md` §7 using the URLs in §7.3 (the URL column; ignore Backup).
> 1. For each row, set `DEMO_MAP["<id>"].u` to the URL exactly as given (any shape `ytId()` accepts). Leave `r` (guide text) unchanged.
> 2. For each new id, add a `DEMO_MAP` entry with `u` and a 3-step `r` guide in our style ("1. … 2. … 3. … = 1 rep"), and add its `DEMO_MATCH` row
>    **above** any broader regex that would catch it first. Widen the Jump-and-Reach regex to include "check".
> 3. Add each Explainer as a `DEMO_MAP` id `<id> · Explainer` (copy `r` from its demo) and append it as the **second** id in that drill's `DEMO_MATCH` rows,
>    so the Demo sheet shows `Demo | Explainer` tabs. The short demo stays first (it opens by default).
> 4. Verify: every `DEMO_MATCH` id exists in `DEMO_MAP`; every non-empty `u` yields an 11-char id from `ytId()`; every exercise in
>    `DATA`, `DATA_BASIC`, `BW_MAP`, `PRE_MAP` and `MONTHLY_EX` resolves to at least one demo id; the app still works offline (Demo shows the offline message).
> 5. Commit as `spec05 §7: demo register`.

### 7.5 Guide and cue review against the videos (18 Dec 2026) · **Approved and implemented 18 Dec 2026**

**Method.** For every id in `DEMO_MAP` (50 ids, 49 unique videos) the YouTube watch page was read for title, channel, length,
embedding and description, and four still frames per video (YouTube's 25 / 50 / 75 % storyboard stills + cover) were inspected.
**Transcripts could not be read** (the caption API returns nothing to scripts), so spoken cues are unverified; nobody watched the videos end to end.
Text that the guide shows: `DEMO_MAP[id].r` (equipment tracks) or `BW_MAP[k].r` (bodyweight mode). Cues are `q`.

**A. Text changes (video and text disagree; the text moves to the video unless it would break our technique)**

| Demo id / where | Current text | What the video shows | Proposed text |
|---|---|---|---|
| Bilateral Wall Sit · `r` | 1. Back flat on wall, knees at ~60° (higher than a chair). 2. Push heels down, brace abs. 3. Hold still… without hands on thighs. | Slides down until the quads work, thighs about level; arms held up. (Our cue already says "Thighs level".) | 1. Back flat on the wall, slide down until your thighs are about level. 2. Heels flat, arms up or crossed, no hands on thighs. 3. Hold still for the full timer, breathe. |
| Single-Leg Wall Sit · `r` | 1. 60° wall sit, lift one foot 2-3 in off floor. 2. Keep hips level. 3. Hold… then switch legs. | Shallow wall sit, free leg straightened out in front, foot just off the floor. | 1. Wall sit, then straighten one leg out in front, foot just off the floor. 2. Keep hips level and back on the wall. 3. Hold still for the full timer, then switch legs. |
| Bent-Knee Calf Hold · `r` | 1. Ball of one foot on step edge, knee bent ~20°. 2. Raise heel halfway up. 3. Hold still… | On the **flat floor** (no step), hands on a wall, one foot, knee bent, heel lifted. | 1. Hands on a wall, stand on one foot, knee bent ~20°. 2. Lift the heel about halfway up. 3. Hold still without bouncing for the full timer. |
| Bent-Knee Calf Hold · `q` (all 4 copies + spec 02 §4 tables) | Heel off the step edge, knee soft, hold still. | as above | Hands on wall, knee bent, heel half up. Hold still. |
| Low Box Rebound Jump · **URL** + `r` | `qHt7MmlCGRY`: drop jump. Guide: land, sink a little, drive up hard. | Video: hands on hips, rebound "**without bending at the knees**", ankles only. Contradicts our "sink, then drive hard". | Swap to `g8Nm9QOK_zw` (20 s, embeddable): step off a low box, land in a quarter squat, rebound with an arm swing onto a taller box. `r`: 1. Step off a low box (20 cm youth, 30 cm adult). 2. Land on 2 feet in a quarter squat. 3. Swing your arms and drive up hard, straight up or onto a taller box. Land soft = 1 rep. |
| Plant & Go · **URL** | `fJ1_CjRKr_E` | A talking head explaining the penultimate step; no drill is shown (fails §7.2 "movement within 3 s"). | Use `vTrZF7MOk9w` (19 s 2-foot gather jump, already the Approach Jump & Reach demo). Guide unchanged. Explainer tab (`dllhCH2pSnc`) stays. |
| Loaded Plant-Position Iso · **URL** + `r` | `5hVaPNJUvLs` (weighted **Bulgarian** iso). Guide: long split stance, push both feet down. | Rear foot on a bench, DBs at sides. "Push both feet down" cannot apply; our plant position is a floor split stance (spec 03). | Use `zoq3_Evm0Uk` (floor isometric split squat, back knee ~1 in off the floor). `r`: 1. Hold dumbbells at your sides (or wear a loaded backpack). 2. Step into a long split stance, front foot ahead, back knee just off the floor. 3. Push both feet down and hold for the timer. |
| Split-Stance Plant Iso · `r` | …2. Sink your hips low, chest up. | Back knee hovers ~1 in off the floor, tailbone tucked. | 1. Step into a long split stance, front foot ahead of your hips. 2. Sink until the back knee is just off the floor, chest up. 3. Push both feet into the floor and hold for the timer. |
| Split Squat · `r` (Rear-Foot Elevated / DB Bulgarian) | 1. Back foot laces on bench, weight in opposite hand. 2. Lower 3s… 3. Push through front heel. | Bodyweight, hands on hips; set-up tip: sit on the bench and stretch a leg out to find the front-foot spot; back-foot laces down. | 1. Sit on the bench and stretch one leg out: that is your front-foot spot. Stand, back-foot laces on the bench, hold weights at your sides if loaded. 2. Lower 3s until the back knee hovers above the floor, pause 1s. 3. Push up through the whole front foot = 1 rep. |
| `BW_MAP.lunge` `r` (Split Squat / Reverse Lunge) | 1. Step back into a lunge… | Matches the Split Squat video above (rear foot on a bench), not a lunge. | 1. Back-foot laces on a chair or bench (or step back into a lunge). 2. Lower for 3s, front knee over toes. 3. Push up through the front foot = 1 rep. |
| Ball Gather · `r` | 2. Gather the ball to your chest as you plant both feet. 3. Freeze 2s… | "1-2 stop": first foot, then second foot, low and balanced (then a pull-up shot). | 1. Dribble in at today's pace. 2. Gather the ball as you plant 1-2: first foot ahead, second foot beside it. 3. Freeze 2s low and balanced, ball tight (no shot; jump with the ball from Week 3) = 1 rep. |
| Ball Gather Jump · `r` | 3. Sink, then rise with the ball and reach high. | Jump stop, then a layup off both feet. | 3. Sink, then rise off both feet with the ball and reach high, or finish a 2-foot layup = 1 rep. |
| Kettlebell Goblet Squat · `r` | 1. Hold KB tight to chest, elbows tucked. | Holds the bell by the horns at the chest. | 1. Hold the KB by the horns at your chest, elbows in. (2–3 unchanged.) |
| Dumbbell Goblet Squat · `r` | 2. Lower 3s to parallel… | "As deep as you can while keeping a neutral spine." | 2. Lower 3s as deep as you can with a flat back, pause 2s. |
| Eccentric Heel Drop · `r` | 3. Lower single heel slowly for 3s below step edge. | Captions: "pause at bottom", "lift back up with both legs". | 3. Lower the heel for 3s below the step, pause, then rise on both feet = 1 rep. |
| `BW_MAP.calf` `r` | 3. Lower the heel for 4s. | as above | 3. Lower the heel for 4s, pause, then rise on both feet = 1 rep. |
| Band Pallof Press Hold · `r` | 1. Stand sideways to anchored band. | Wide athletic half-squat stance, side-on to the band. | 1. Stand side-on to the anchored band, feet wide, knees bent. (2–3 unchanged.) |
| Lateral Bound to Stick · `r` | 3. Land quietly & freeze 3 seconds… | (video fine) Cue and `tp` say 2 s: guide disagrees with our own prescription. | 3. Land quietly and freeze 2s without wobbling = 1 rep. |
| Snap-Down · `BW_MAP.snap` `q` and `DEMO_MAP` `r` | `q`: Jump up, snap down to a quiet landing, freeze 3s. `r` (demo): freeze 2s. | Stand tall, arms overhead, pull arms down fast, drop into a quarter squat. **No jump.** | `q`: Reach tall, snap arms down, land quiet. Freeze 3s. · demo `r` step 3: freeze 3s (matches `tp` Stick 3s). |
| SL Good Morning · `BW_MAP.goodmorning` `r` | 1. Stand on 1 leg, hands behind head. | Frames: hands at the hips (description allows overhead or a weight). Low confidence. | 1. Stand on 1 leg, hands on hips, knee soft. (Matches the demo `r`.) |
| Tall-Kneeling Press · `BW_MAP.press` `n`, `q`, `r` | n: Tall-Kneeling Wall / Towel Press · q: Press out, resist the twist, ribs down. · r: Kneel tall beside a wall, towel at chest… | Kneeling tall, pressing a held weight (ball / jug) straight out from the chest; no wall, towel or band. | n: Tall-Kneeling Press-Out · q: Press out, ribs down, don't lean back. · r: 1. Kneel tall, glutes tight, hold a ball or filled jug at your chest. 2. Press it straight out, ribs down, no leaning. 3. Bring it back = 1 rep. (Becomes anti-extension rather than anti-rotation; `/tall-kneeling/i` still matches.) |

**B. Flagged, text kept (the video is only a partial match; our protocol wins)**

| Demo id | Mismatch | Why the text stays |
|---|---|---|
| Plant & Stick (+ 3-Step Approach to Stick) · `aZl5jzW0HcY` | Shows an NBA penultimate step **into a dunk**, no stick. | Illustrates the long, low penultimate step well; the freeze is our drill. Look for a stick-specific short later. |
| Approach Footwork · `AAokfpVLD00` | "Continuous two-foot jump": the approach ends in a jump. | Footwork is the same; walk-through stops at the plant by design (speed stages). |
| 1-Foot Gather Layup Jump · `jqhnITL9gJg` | Same video as 1-Foot Approach Jump: no ball, no dribble. | Take-off matches; the ball parts are ours. No short, embeddable ball version found. |
| Jump-and-Reach Test · `je0I9Ro-ruU` | Vane pole, warm-up jumps at 25/50/75 %, then 2–4 max attempts. | Spec 02 fixes wall + best of 3 and the contact count (`c: 6`). |
| Heavy Slow Calf Raise · `iwkeoXrKXdk` | Barbell on the back; frames do not show whether a step is used. | Unverified; guide already says "hold a weight if loaded". |
| Dumbbell Suitcase Deadlift · `VTvv5Uc2edQ` | Lowers the dumbbells to the floor. | Ours is the elevated version (to mid-shin) by design. |
| Max Rim/Target Touch · `cMneykx-2wk` | Approach jump on a contact mat, no rim. | Approach and take-off match. |
| Ankle / Single-Leg Pogo cues | "Quick bounce" wording. | Pogos are reactive ankle drills by design (`tp: Reactive`); the "never quick off the ground" rule is for approach jumps. |
| All 9 explainers | Talking-head coaching clips, 94–383 s. | Title / description match their drill; spoken content unverified. |

**C. Matches (no change):** Slow Eccentric Step-Down, Approach Jump & Reach, 1-Foot Approach Jump, Drop to Stick, Lateral Bound (video), Ankle Pogo,
Single-Leg Pogo, Trap-Bar Deadlift, Russian KB Swing, Banded Pull-Through, KB / DB RDL, Single-Leg RDL, Dead Bug, Hanging Knee Raise,
Side Plank, Tempo Squat, Glute Bridge March, Broad Jump to Stick, Max Jump entries.

### 7.6 Guide rewrite and video audit (18 Dec 2026) · **Requested by the owner, implemented 18 Dec 2026**

**Guide format** (every `DEMO_MAP` demo id and every `BW_MAP` entry; the Guide sheet shows them in this order):
- **Modify · <reason>** (`md`, added by spec 07 §2, shown first and only when it applies): "Instead of …, …" for youth safety, adult, week, light day, no equipment or max week. One exercise per movement: these differences never get their own name or demo.
- **Setup** (`set`): start position, distance, ball and body posture, one line.
- **Today's approach** (speed drills only): `Stage n · label: STAGE_HOW[n]`, so the stage badge and the steps describe the same run-in.
- **Steps** (`r`): 3–4 numbered steps, one physical action each, no parentheses or meta-notes.
- **Key cue** (`k`, < 40 chars): one phrase to think about mid-rep.
- **Don't** (`x`): the most common mistake.
- **Next** (`nx`, optional): a progression rule kept out of the steps (e.g. Ball Gather: later weeks add the jump).

All rewrites follow spec 01: plant the first foot ahead of the hips (P3), second foot blocks and brakes (P2), sink low (P4),
"sink, then drive hard" rather than "be quick off the ground" (P5), ball pinned to the hip on the gather (P7).
Demo ids may carry `s`/`e` (start/end second): the embed jumps to the demonstration. A Demo with a start/end plays once instead of looping.

**Audit**

| Exercise (demo id) | What was confusing / wrong | Video match |
|---|---|---|
| Ball Gather → 2-Foot Plant & Stick | One step crammed walk-dribble, gather, 1-2 plant and freeze; meta-note "(no shot; jump with the ball from Week 3)"; badge "Walk-in, 1 step" vs "dribble in at today's pace" | Partial: `dCL9BvAT_KI` shows the 1-2 stop but ends in a shot and a promo → cut at 38 s. **Explainer `CGdY7tC3uAo` removed** (TV game highlights, no drill) |
| Plant & Stick · 3-Step Approach to Stick | Stage speed undefined in the steps; plant and block in one line | **No → replaced.** `aZl5jzW0HcY` is an NBA dunk montage; now `B1aa-2W4hRA` (penultimate jab drill, side view) from 34 s |
| Approach Footwork (walk / jog / game pace / dribble) | "Walk or jog in" contradicted the stage badge; switch-lead rule inside a step | Partial: `AAokfpVLD00` continuous 2-foot jumps (footwork right, ends in a jump). Explainer `7NqL8OelCR4` now starts at 1:04 (cadence + footwork demos) |
| Approach Jump & Reach (sub-max, 2-foot, primers) | "At the stated effort" vague; plant + sink + drive in one line | Partial: `vTrZF7MOk9w` opens lying prone → start at 9 s. Explainer `payi-29Q7nE` from 0:45 to 4:36 |
| Plant & Go | Same as above | Same video, from 9 s. Explainer `dllhCH2pSnc` 0:18–3:48 (skips title cards and recap) |
| Ball Gather Jump · Jump with Ball | "or finish a 2-foot layup" mixed two endings into one step | Partial: `qGUAWY2iFyw` team drill, high angle → cut to 11–43 s. **Explainer `YzSXr6uNNVQ` replaced** (whole-court camp camera, players too small) by `4B_mVfbX1Bo` (2-foot power layups, close side view) |
| 1-Foot Approach Jump · 1-Foot Gather Layup Jump | Gather layup steps lacked a setup; both said "switch legs" inside a step | Partial: `jqhnITL9gJg` youth layup-jump warm-up, no ball → cut to 5–38 s. Explainers `o4BZJSmzyjc` from 0:36, `N0yqOFD1ELQ` from 1:05 |
| Jump-and-Reach Test | Protocol fine; no setup line | Yes. Explainer `5mI2ztFC4RA` from 0:18 |
| Max Rim/Target Touch · 3-Step Max Jump | Gate rules mixed into steps | Yes (`cMneykx-2wk`, contact mat, no rim). Gate moved to **Next** |
| Slow Eccentric Step-Down | Fine; tightened | Yes, from 7 s (skips talking intro) |
| Heavy Slow Calf Raise | Achilles stop rule inside a step → Don't | Yes, from 11 s (skips logo) |
| Low Box Rebound Jump | "Straight up or onto a taller box" two options in one step | Yes |
| Split-Stance / Loaded Plant-Position Iso, Wall sits, Calf hold, Pogos, Drop / Lateral Bound to Stick | Robotic wording ("= 1 rep", "&"), no setup line | Yes |
| Strength + core (goblet squats, deadlifts, split squat, swings, RDLs, heel drop, dead bug, knee raise, side plank, Pallof) | Same | Yes (heel drop, swing, side plank are short clips from the front; acceptable) |
| BW mode (tempo squat, bridge march, split squat/lunge, broad jump, good morning, calf lower, press-out, snap-down) | Same | Yes |

**Still to find (owner to approve):**
1. **Plant & Stick demo**: a ≤ 30 s side-view clip of an approach that ends in a **two-foot stick with no jump**. Search: `penultimate step stick drill`, `approach plant and stick basketball`, `two foot plant deceleration drill side view`.
2. **Ball Gather explainer**: a coach explaining the **1-2 (first foot, second foot) gather stop** off the dribble, close side view, < 3 min. Search: `1-2 stop gather basketball footwork tutorial`, `inside foot outside foot gather two foot finish`.
3. **Approach Footwork demo**: a walk-through or jog-through of the 2-foot approach **without the jump**. Search: `two foot approach footwork walk through`, `penultimate step walk-through drill`.
4. **1-Foot Gather Layup Jump demo**: a layup-jump drill **with the ball and a dribble**. Search: `layup footwork drill gather one foot jump youth side view`.


### 7.7 Jumping demos: dunk-technique Shorts (18 Dec 2026) · **Requested by the owner, implemented 18 Dec 2026**

Every approach and take-off drill now shows a YouTube Short of **dunk technique** (approach, gather/plant, launch, landing),
checked for embedding, length and content from storyboard frames. The owner picked `zoV-kYEF3DY` for the two-foot jump.
Guides keep the §7.6 format; the reach steps now say "reach for the rim".

| Demo id | Short | Length | What it shows |
|---|---|---|---|
| Approach Jump & Reach | https://youtube.com/shorts/zoV-kYEF3DY | 93 s | 2-foot dunk jump: approach, gather, launch, landing (owner's pick) |
| Plant & Go | https://youtube.com/shorts/7rgoH9TRgmA | 73 s | How to dunk off 2 feet: gather, launch, flush, side view |
| Approach Footwork | https://youtube.com/shorts/SUEtlrbbOVM | 60 s | Coach walks the penultimate step slowly, then at speed (fits Stage 1–2) |
| Plant & Stick · 3-Step Approach to Stick | https://youtube.com/shorts/DEUmkK8JXng | 26 s | Penultimate step for dunking: slow-motion plant, absorb force, then explode |
| Ball Gather | https://youtube.com/shorts/JNsvZ0YbRQM | 59 s (from 0:07) | Dunk off the dribble: gather into the 2-foot plant |
| Ball Gather · Explainer | https://youtu.be/cM76MnUy8Do | 317 s | Dunk off the dribble, technique and progressions (fills the empty tab) |
| Ball Gather Jump | https://youtube.com/shorts/6VMbfA3XF1o | 16 s | 2-foot dunk with the ball from a short approach |
| 1-Foot Approach Jump | https://youtube.com/shorts/CoXqIZ8yyeU | 53 s | 1-foot dunk approach and take-off, side view |
| 1-Foot Gather Layup Jump | https://youtube.com/shorts/Lwp8lniv9Ww | 20 s | Drive the knee, finish a 1-foot layup with the ball |
| Max Rim/Target Touch · 3-Step Max Jump | https://youtube.com/shorts/ow4yYVAUv80 | 39 s (to 0:29) | Approach jumps touching the rim (end card cut) |

**Owner change (20 Dec 2026):** `Approach Jump` and `Approach Jump with Ball` both show only https://youtube.com/shorts/DEUmkK8JXng
(26 s, penultimate step: slow-motion plant, absorb force, then explode). Their Explainers (`payi-29Q7nE`, `4B_mVfbX1Bo`) and review-page
candidates are removed. The Short has no ball, so the ball parts of `Approach Jump with Ball` come from its guide.

**Owner change (20 Dec 2026, second):** `1-Foot Approach Jump` and `1-Foot Gather Layup Jump` both show https://youtube.com/shorts/LqGxWHQ_Mzs
(their Explainers stay); `Lateral Bound to Stick` loops 0:07–0:10 only (§7.8 window); `SL Good Morning` shows only https://youtube.com/shorts/7yw5Yn-hOPY;
`Tall-Kneeling Press` shows only https://youtube.com/shorts/NDD_Q9DFp-k.

**Kept:** landing and reactive drills (rebound jump, drop / lateral bound / broad jump to stick, pogos, snap-down) are not take-offs, so their
demos stay; the Jump-and-Reach Test keeps its wall protocol video. Long explainers stay on the second tab.
**Caveat:** picks come from frames and titles; nobody watched them end to end, and no Short shows a stick-and-freeze after the plant.

### 7.8 Demo loop windows for jumping drills (20 Dec 2026) · **Approved 20 Dec 2026 · steps 1 and 3 implemented, step 2 awaits the owner's review**

**Why.** The jump demos (§7.7) are Shorts of 16–93 s: title cards, talking, slow-motion replays and several angles around the rep.
The Player autoplays the Demo muted and loops it (§3.7), so the athlete sees whatever the video happens to show, often not the jump.
A jump demo should loop **one clean whole jump** (spec 09). Strength, hold and core demos are already short, tight clips, so they only get a seam check.

**Today's gap.** `DEMO_MAP` already takes `s` / `e` (start / end second), but `ytSrc()` drops `loop=1` when a demo has a cut, so a trimmed Demo
plays once and stops. YouTube's own `loop=1&playlist=<id>` cannot loop a window: every repeat after the first restarts at 0:00 and ignores `start`.

#### 7.8.1 Loop-window rule (adds §7.2 rule 8)

8. **Loop window (jump demos).** Every demo of a skill drill (`c > 0`, `spd`, `ball` or `test` on any row it serves) has a reviewed window `s`–`e` that:
   1. **starts** about 0.5 s before the first approach step (for a drop or rebound jump, before stepping off the box; for pogos or bounds, before the first contact);
   2. contains the **whole jump**: approach or drop → plant → take-off → flight → landing (never cut at take-off, spec 09);
   3. **ends** about 0.5 s after the landing is stuck (or after the last contact of a hop series);
   4. holds **1–3 whole reps** of one angle, and is **2–15 s** long;
   5. has **no** talking head, title or end card, sponsor read or slow-motion replay inside it (on-screen text over the rep is fine);
   6. shows **our technique**: plant ahead of the hips, sink then drive, quiet two-foot landing with knees over toes (§7.2 rule 2).

   Embeds take **whole seconds** only: round the start down and the end up. If no window in the video passes 1–6, the demo is **replaced**
   (§7.2 still applies to the replacement) rather than trimmed.

   **Capacity demos** (strength, tendon, core) need no window. The review only checks that the loop restarts cleanly (no end card,
   no long black frame); a demo that fails gets a window under the same rule.

#### 7.8.2 Player change (after the windows are set)

- A Demo with `s` or `e` **loops its window**: it loads with `start` / `end` and `enablejsapi=1`; when it reaches `e` (or ends) the page sends the
  embedded player `seekTo(s)` + `playVideo` through `postMessage`. **No YouTube script is loaded** (the IFrame API file is a remote script and breaks the
  offline-first rule), so only the embed's own message channel is used.
- If the player does not answer, the window plays once and stops (today's behaviour). A Demo without `s` / `e` loops as today (`loop=1&playlist`).
- Explainers are unchanged: they never autoplay, so `start` / `end` alone is right for them.
- The Library detail (spec 08) and the Guide sheet's Demo button use the same embed, so they loop the same window.
- `sw.js` `VERSION` is bumped. Nothing is cached from YouTube; offline behaviour (§3.7) does not change.

#### 7.8.3 Review method

1. **Triage** (automatic): `tests/videos.html` marks each demo **Skill** or **Capacity** from the rows it serves (its existing Intent panel).
2. **Owner review** in `tests/videos.html` (served locally, network on). Each Skill demo card has a **Loop window** panel:
   *Edit* loads the whole video; **Set start** / **Set end** take the current play time (rounded down / up), or type `m:ss` / seconds;
   **Preview loop** loops the proposed window; a 6-item checklist (rule 8.1–8.6); verdict **Keep** (current window is right) · **Trim** (use the proposed window) ·
   **Replace** (no window passes; name a candidate or link in the note). Capacity cards ask only **Loops cleanly? Yes / No**.
3. **Export** `tests/video-review.json`. Its `loop` list holds, per demo: kind, current and proposed window, checklist, verdict, note.
4. **Apply** (Claude Code): write each Trim window into `DEMO_MAP` (`s`, `e`); Replace verdicts come back to the owner as a short candidate list, §7.2 checks first.
5. **Guard** (`tests/data.test.html`): every Skill demo whose video runs longer than 15 s has `s` and `e`, with `e > s` and `2 ≤ e − s ≤ 15`.
   Video lengths are not known offline, so the test keeps a small list of reviewed ids with their length, written from the review file.
6. **Verify on a phone:** each jump demo loops its window in the Player and the Library; offline still shows the exercise art and Guide.

#### 7.8.4 Implementation order (each step one commit, `spec05 §7.8`)

1. Review page: Loop window panel, capacity seam check, `loop` export (dev tool, no app change). *Done 20 Dec 2026 with this draft.*
2. After the owner's review: `DEMO_MAP` windows from `video-review.json`, plus the "over 15 s needs a window" half of the guard (it needs the reviewed lengths).
3. `ytSrc()` window loop via `postMessage` + guard test (window 2–15 s with an end; windowed Demos use `enablejsapi`, uncut ones `loop=1`, Explainers never loop) + `sw.js` bump. *Done 20 Dec 2026.*

---

## 8. Offline and install (added 17 Dec 2026)

**Goal.** After one online visit the whole app (shell, scripts, styles, fonts, sprite sheets, icons) opens and works with no network,
and can be added to the home screen as a standalone app. YouTube demos still need the network and show the offline message (§7.1).

**Service worker** (`sw.js`, repo root, registered from `app.js` with a relative path `./sw.js` so it works under the GitHub Pages sub-path):
- One versioned cache, `dunk-<VERSION>` (`VERSION` is a constant at the top of `sw.js`; bump it in every commit that changes a cached file).
- `install`: pre-cache the fixed list `./`, `index.html`, `styles.css`, `data.js`, `app.js`, `manifest.webmanifest`, `img/sheet_1–4.jpeg`, `img/icon-192.png`, `img/icon-512.png`, the `fonts/*.woff2`; then `skipWaiting()`.
- `activate`: delete every other `dunk-*` cache; `clients.claim()`.
- `fetch`: same-origin GET only. Navigations: network first, fall back to cached `index.html`. Other files: cache first, then network (and store the reply).
  Cross-origin requests (YouTube) are never touched or cached.
- No push, no background sync, no analytics. localStorage data is unaffected by cache updates.
- Updates: a new version activates on the next load; the app shows the toast "App updated" once when the controller changes.

**Manifest** (`manifest.webmanifest`, linked from `index.html`): `name` "Dunk Plan", `short_name` "Dunk Plan", `start_url` "./", `scope` "./",
`display` "standalone", `background_color` and `theme_color` `#050505`, icons 192 and 512 PNG (gold ball line mark on ink, `purpose: "any maskable"`).
The existing base64 apple-touch icon stays.

**Checks.** Load once online, switch the network off, reload: the app opens, fonts and sprites show, a session can be run and logged.
DevTools → Application shows the manifest as installable and one `dunk-*` cache. The `tests/` pages are not cached.

