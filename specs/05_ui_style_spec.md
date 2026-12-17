# Spec 05: UI Style (Black & Gold), Exercise Art, Demo Video Register

**Status:** Approved, 17 Dec 2026 (D1–D5 accepted; offline §8 added).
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
| **Ring timer** | 220px, 8px track `--glass-2`, gold arc, Barlow 800 44px digits |
| **Sheet** | Bottom sheet, glass + blur, top radius 22px, grab handle 36×4 ash, ink scrim `rgba(0,0,0,.6)` |
| **Toast** | Glass pill, bone text, bottom above the dock |
| **Inputs** | Glass, trim border, bone text, gold-hi focus ring 2px |
| **Exercise thumb** | 48px (list) / 140px (player), radius 14px, ink background, 1px trim; letter-badge fallback in gold-hi Barlow 800 |

Touch targets are at least 44px. All controls are real `<button>` / `<input>` elements with labels; icon-only buttons have an `aria-label`.

---

## 3. Screens

Phone width first (360–430px). Desktop centres a 480px column.

### 3.1 Home (one screen, no scroll at 390×844)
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

### 3.3 Program Map
Title "The road to the rim". Header stats: `WEEK n OF 8`, sessions done `8 OF 24`, finish date. Four quality meters with a one-line on-court meaning.
Block groups (Block 1 · Block 2 · Phase 2), each with week rows: number badge (gold tick when done, gold ring for the current week, ash when locked) · theme ·
one-line goal · unlock milestones (lock icon + "Needs Green pain + no growth deload"). The current week's row shows day ticks and `›`.
Dunk gap card: `DUNK GAP 42 CM` · best touch · last test date. In season: week rows with ● ◐ ★ and ⚠ for logged overrides.
Link "Plan & move days" opens the games/practices sheet.

### 3.4 Week detail sheet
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
| D4 | Demo start times | Not needed: §7.2 rule 4 picks only ≤ 60 s videos that start on the movement |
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
| Plant & Go | Plant & Go (2-foot), primer | https://youtu.be/fJ1_CjRKr_E | 37 s | Medium: penultimate step lowers you, then drive up | https://youtu.be/iawhSV-iYuA (48 s) |
| Low Box Rebound Jump | Low Box / Step Rebound Jump | https://youtu.be/qHt7MmlCGRY | 34 s | High: "Drop Jump", low box, rebound | https://youtu.be/g8Nm9QOK_zw (20 s) |
| 1-Foot Approach Jump | 1-Foot Approach Jump & Reach, primer | https://youtu.be/jqhnITL9gJg | 44 s | Medium: "Layup Jumps", single-leg take-off (NBA club academy) | https://youtu.be/D1eWN1P7ptU (53 s) |
| 1-Foot Gather Layup Jump | 1-Foot Gather Layup Jump | https://youtu.be/jqhnITL9gJg | 44 s | High: layup jump drill | — |
| Ball Gather Jump | Ball Gather → Jump with Ball / Jump & Reach, primer | https://youtu.be/qGUAWY2iFyw | 49 s | High: "Jump Stop Layup", jump off both feet with the ball (basketball club) | https://youtu.be/4B_mVfbX1Bo (37 s) |
| Loaded Plant-Position Iso | Loaded Plant-Position Iso | https://youtu.be/5hVaPNJUvLs | 28 s | Medium: weighted *Bulgarian* split-squat iso (rear foot raised; ours is floor split stance) | https://youtu.be/sh3RO6QYvew (47 s) |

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
| Tall-Kneeling Press | Tall-Kneeling Wall / Towel Press (BW) | `/tall-kneeling/i` | https://youtu.be/6xwSx5CmACk | 16 s | Medium: tall-kneeling Pallof press (home-resistance version) |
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

