# Dunk Plan PWA (`dunk-plan`): Claude Code brief

Offline-first jump-training web app for basketball athletes who want to dunk on a 10 ft rim.
Two athlete profiles: **Youth** (≈13, still growing) and **Adult/Masters** (≈39, playing weekly games).
Plain HTML/CSS/JS, no build tools, hosted on GitHub Pages from `main` / repo root. **Unreleased.**

---

## 0. Source of truth (read first)

Program content and app behaviour are defined by `specs/`. **If code and a spec disagree, the spec wins:
change the spec first (and get approval), then the code.**

| Spec | Covers | Status |
|---|---|---|
| `specs/01_liu_scientific_synthesis.md` | Biomechanics of two-foot running jumps; mechanical problems P1–P8 | Reference |
| `specs/02_block1_upgrade_spec.md` | Block 1 (Wks 1–4), profiles, **Dynamic Scheduling Engine** (§6.10), tests | Approved |
| `specs/03_block2_upgrade_spec.md` | Block 2 (Wks 5–8), speed stages 4–5, gated Max Touch, Wk 8 retest | Approved |
| `specs/04_phase2_upgrade_spec.md` | Phase 2 in-season Micro A/B, practices, Max weeks, overrides + log, Holds routine | Approved · implemented |
| `specs/05_ui_style_spec.md` | Black/gold UI tokens + screens, sprite-art briefs, YouTube demo register, offline/install (§8) | Approved |
| `specs/06_exercise_evidence.md` | Purpose, mechanical problem (P1–P8) and evidence basis for every exercise; new exercises get a row first | Reference |
| `specs/07_approach_consolidation.md` | **One exercise per movement**: merged catalogue (≈50 names → 25), Modify lines (`md`) for youth/adult/week/light-day/no-equipment; amends 02–06 | Approved · implemented |
| `specs/08_video_library.md` | Athlete-facing **Video Library**: Videos tab, search, filters (quality, muscle, equipment, type, P1–P8, where), detail with video slot + guide + Modify lines; `LIB` tags | Approved · implemented |
| `specs/09_no_form_only_drills.md` | **No form-only drills** (constraints-led): every skill rep is the whole jump; position holds, landing-only drills and form drills retired; capacity work stays | Approved · implemented |
| `specs/10_today_plan_split.md` | **Today vs Plan**: nav Today · Plan · Videos · Me; one-screen Today (gear, moves, minutes, one button); Plan starts on the active program; Week detail; Me; supersedes spec 05 §3.1/3.3/3.4 | Approved · implemented |
| `specs/11_today_day_stepper.md` | **Today day stepper**: ‹ › (and swipe) between workout days, TODAY pill back; past = REVIEW, future = planned preview + DO IT TODAY (Start early sheet, Full = logged override) | Approved · implemented |
| `specs/12_workout_mode.md` | **Workout mode** (Fold cover first): 9:16 video slot for Shorts + Expand, set rows, timer strip (rest −15/+15/Skip), `Complete Set n` → `Next exercise`, 600 ms tap guard + Undo, How to do it collapsed; amends 05 §3.6–3.7 | Approved · implemented |
| `specs/13_core_movements.md` | **Core movements**: 11 movements + Jump Test, variants (`mv`/`vr`) under one log record; Swing and Dead Bug retired; strength sets raised; evidence in `docs/program-review.md`; amends 02–08 | Approved · implemented |

`ARCHITECTURE.md` describes the **current** code. Where it differs from the specs, the specs describe the target.
UX design canvas (screens + style tile): https://claude.ai/artifact/USwhaMpvjUQi6983EhpmP1

---

## 1. Why the program looks like this (core reasoning)

- **Evidence base:** Liu & Zaferiou (2025). Among basketball players, higher two-foot running jumps went with:
  more controllable approach speed (**P1**), stronger braking/backward impulse, especially from the 2nd leg (**P2**),
  the first foot planted further ahead of the body (**P3**), a lower bottom position (**P4**), high *average* force on the way up (**P5**),
  either leg able to plant or block (**P6**), force with the ball in hand (**P7**) and regular specific max-height practice (**P8**).
- **Contact time did not predict jump height; average force did.** Cue "sink, then drive hard", never "be quick off the ground".
- **Limits:** adult, correlational, two-foot jumps only. One-foot (layup) take-offs are included as skill practice, outside that data.
  Doses for youth are conservative coaching judgement, not study values.
- **Realistic expectations:** a dunk needs standing reach + jump ≈ **320 cm** (305 cm rim + ~15 cm clearance). For most 12–13-year-olds
  that is years away; growth closes much of the gap. The app shows a measured **dunk gap** (`320 − best approach touch`)
  and celebrates cm gained, rather than promising a dunk.
- **Safety first, especially for growing athletes:** tendons adapt more slowly than muscle (youth tendon/growth-plate risk:
  Osgood-Schlatter, Sever's); recreational basketball is the leading cause of adult Achilles ruptures. Hence earned speed,
  gated max efforts, pain-location checks and load placement away from games.

---

## 2. Program overview

Athlete-facing language: **Shock Absorbers** (tendons, landing) · **Bounce** (reactive, approach) · **Engine** (strength) · **Core Link**.
Each exercise carries one quality tag (`ql`), not each superset.

| Phase / Block | Weeks | Days (default slots) | Week themes |
|---|---|---|---|
| Phase 1 · Block 1 | 1–4 | Mon **Brake** · Wed **Approach** · Fri **Link It** (≈22 min youth / 25 adult) | Walk-In Jumps · Own the Brake · Add Speed · Lock It In + Retest |
| Phase 1 · Block 2 | 5–8 | Mon **Brake & Bounce** · Wed **Launch** · Fri **Game Speed** (with ball) | One-Leg Takeoff · Build the Approach · Max Rim Touch · Peak Week + Retest |
| Phase 2 · In-season | repeating | **Micro A** "Keep the Engine" (≈15 min) · **Micro B** "Prime" (≈13 min, pre-practice) | Season week N; Max weeks (every 2nd week, both profiles) |

- **Progression is earned, never scheduled:** speed stages 1 walk-in → 2 jog/2-step → 3 controlled 3-step → 4 game-pace 3-step →
  5 full approach. Advance only after a clean session (every plant ahead and stuck/quiet, Pain Green, no growth deload, `FULL`/`MOD` day).
  Week caps: youth max Stage 3 in Block 1.
- **Max Touch** (max-effort approach jump to touch rim/backboard/wall target, best cm logged): only Wk 7+ in Phase 1,
  and only with Stage 5 + Pain Green + no deload + `FULL` day. In season: **every second week for youth and adults**;
  sub-max approach jumps (~85%) in the weeks between.
- **Measurement:** jump-and-reach tests Wk 1, Wk 4, Wk 8, then monthly in season (standing reach, standing touch,
  approach touch, best of 3). Every Max Touch is logged to `touches`.

### Profiles
- **Youth:** bodyweight, tempo-controlled eccentrics in Block 1; rebound box ≤ 20 cm; ≤ 1 max session/week; single-leg contacts
  ≈ ≤ 40/session; heel or below-kneecap pain lasting into the next morning → Amber; growth deload freezes speed stage and postpones tests.
- **Adult:** +2–3 min calf/Achilles warm-up; heavy slow calf raises every week; next-morning Achilles stiffness check (≥3/10 → sub-max);
  no max work within 48 h before a game.

---

## 3. Scheduling engine (spec 02 §6.10, extended in spec 04 §4)

- **Load classes** per exercise (`lc`): `ISO` < `PRIMER` < `MOD` < `FULL`. **Day allowance** from games and practices
  (game day `NONE`, G+1 `ISO`, G−1 `PRIMER`, G−2 `MOD`, else `FULL`; practice day `PRIMER` pre-practice only, P+1 cap `MOD`).
  The most restrictive rule wins; exercises above the allowance swap to their `pre`/`iso` variant or are skipped.
- **Game and practice days are flexible:** several per week, recurring weekdays plus one-off dates and byes, editable by athletes.
  In-season defaults: games Sat + Sun, practices Wed + Fri.
- **Placement:** ≥ 2 days between sessions; look up to 2 days ahead for a day that fits; swap sessions within a program week if that fits better;
  Phase 1 density cap (games + `MOD`/`FULL` sessions ≤ 4 per 7 days); Phase 2 hard-day cap (games + practices + `MOD`/`FULL` ≤ 5) and
  one guaranteed empty rest day; overloaded weeks offer the **8-min Holds routine**.
- **Athlete override:** athletes may always override *load-management* decisions ("Do full session anyway"). **Every override is logged**
  (`S.overrideLog`, ⚠ on the Plan season map, list in Me → History).
  **Never overridable:** Pain Red, the pain check before jump drills, the growth deload, and the gates on tests and Max Touch.

---

## 4. Repo layout

```
DunkApp/                 ← repo root = what GitHub Pages serves
├── CLAUDE.md            this file
├── specs/               numbered specs (source of truth) + README index
├── index.html           shell, meta, manifest link, court-line SVG, #main #dock #sheet #toast
├── styles.css           theme tokens (:root), utilities, app CSS
├── data.js              DATA, DATA_BASIC, MOVES, BW_MAP/BW_MATCH, DEMO_MAP, QUAL, WEEKS, DAYS, TEMPO, MAXJ
├── app.js               one IIFE: state, dates, program model, pain/deload, timer, views, sheets, backup, events
├── sw.js                service worker (versioned cache; bump VERSION when a cached file changes)
├── manifest.webmanifest install manifest
├── ARCHITECTURE.md      current schema + invariant cheat sheet
├── fonts/               Barlow Condensed + Inter woff2, OFL licences
├── tests/               data.test.html, engine.test.html (open via the local server)
├── tools/               run-tests.js (headless test pages) · screens.js (Playwright screen checks, incl. offline)
└── img/                 sheet_1–4.jpeg (3×3 sprite sheets, 1024 px, black/gold) + icon-192/512.png
```

- Folder names are **lowercase** (`img/`): GitHub Pages is case-sensitive even though Windows is not.
- Load order: `styles.css` in `<head>`, then `data.js` → `app.js` at the end of `<body>` (classic scripts, no modules).
- Test locally: `python -m http.server 8000` in this folder → `http://localhost:8000` at phone width; also test with the network off.

---

## 5. Invariants (do not break)

- **localStorage keys:** `dunk_v1_<slug>_<track>`, `dunk_athlete_name`, `dunk_track`, `haydyn_dunk_v1`.
  New per-athlete data goes **inside** the state JSON, not into new keys.
- **Session IDs never renamed:** `P1-W1-Mon` … `P1-W8-Fri`, `P2-Micro_A`, `P2-Micro_B` (runtime `P2-W<n>-Micro_A/B`).
  Same keys in `DATA` (Advanced: KB/trap bar) and `DATA_BASIC` (Basic: DB/bands).
- **Offline-first:** no CDNs, network fonts, fetch/XHR or analytics. Fonts self-hosted (woff2). YouTube demos degrade to a message offline.
  `sw.js` caches same-origin files only: bump its `VERSION` (and extend `FILES`) whenever a cached file changes.
- **Safety logic:** 0–10 pain check auto-prompts before any jump exercise (`c > 0`); Amber (3–4) −50% contacts + extra holds;
  Red (≥5 or limp) = no jumping/sprinting/deep knee flexion until cleared by a physio; growth ≥ 0.5 cm/month → −35% contacts.
  Profiles and the engine layer on top. They never remove these.
- **One exercise per movement** (spec 07): same end-to-end movement + same video = one exercise, one name, one demo. Profile, week, gear track, dose, height, load, speed, effort and engine scaling go in a Modify line (`md`: "Instead of …, …"), never a new name.
- **No form-only drills** (spec 09): a drill that teaches the jump is the jump (approach/drop → take-off → landing); change constraints (speed, effort, height, landing goal, ball), never cut out the take-off. Strength, tendon and core work is capacity, not technique.
- **Core movements** (spec 13): program rows name a movement + variant (`mv`/`vr`) from `MOVES`, never a free-text `n` (names are derived). Logs stay keyed by session id + `o`; `logMeta` records the variant done.
- **Cues** (`q`) under 60 characters. Every `MOVES` demo id (`dm`) must exist in `DEMO_MAP`.
- **Video Library** (spec 08, spec 13): one entry per `MOVES` movement, every `DEMO_MAP` id belongs to exactly one variant, one quality per movement. The Library is watch-only: it never starts, logs or unlocks work.
- **Guides** (spec 05 §7.6): Modify (when it applies) · Setup · 3–4 steps (one action each, no meta-notes) · Key cue · Avoid; progression rules go in `nx` ("Next"), never in the steps.
- Markup is built in `app.js` strings: keep every utility class in `styles.css`, even ones that look unused.

---

## 6. Data model additions (target; details in specs)

- **Exercise fields:** `ql` quality · `mp` mechanical problems solved · `lc` load class · `pre`/`iso` scaled variants ·
  `pf` profile overrides · `spd` uses speed stage · `ball` · `foot` "1"/"2" · `sl` single-leg contacts · `max` + `mx` gated max version ·
  `touch` logs best touch · `mv`/`vr` movement + variant (spec 13) · `md` Modify line (spec 07) · `off` drops a row for a profile · `dm` demo id override · `test` renders the test form · `wk` week overrides · `alt` odd/even-week alternation (Phase 2) · `gate`.
- **Session fields:** `title` (day job), `theme` (week name), `stageCap`.
- **State (inside the existing JSON):** `settings.profile` (`youth`|`adult`, default youth), `settings.games` / `gameDates` / `noGame`,
  `settings.practices` / `practiceDates` / `noPractice`, `stage`, `clean`, `ran` (engine ceiling a session started at), `tests`, `touches`, `overrideLog`, `logMeta` (spec 13), `lastKg` keyed `mv:vr`, pain `loc`
  (Knee bump · Heel · Achilles · Other).
- **Remove** the old max hook (`week >= 7 && ex.o === "2A"`); `MAXJ` becomes copy text only.
- **No migration:** the app is unreleased, so program data can be rewritten freely within §5.

---

## 7. UX and visual design

- **Today vs Plan (spec 10, supersedes spec 05 §3.1/3.3/3.4).** Nav = `Today · Plan · Videos · Me`.
- **Day stepper (spec 11):** `‹ date ›` in Today's header steps between workout days (finished → today → planned; rest days skipped),
  swipe does the same, and a gold `TODAY` pill (or the dock) returns. Planned days have no gold button: `DO IT TODAY` (current week only,
  one workout a day) opens a Start early sheet on lighter/spacing days; `Full session` is a logged override. `ui.day` is memory-only.
- **Today** (one screen, no scroll, one gold button): a ribbon (phase · week · dots) → Plan; the day's job and minutes; gear chips
  ("get out" list); the moves grouped Jumps · Strength · Holds (+ Jump test) with minutes; one context line (Red > deload > scaled +
  override > test > Amber > advisory); Begin/Resume. Rest, game, practice, Holds and week-done days have their own card.
- **Plan** starts on the active program (Phase 1 pre-season or Phase 2 in-season) with its blocks and weeks as children, the other
  phase as a next/completed card, then quality meters and the jump card. A week row opens **Week detail** (`ui.view="planweek"`):
  the week's workouts, what it unlocks (`WEEKS[w].unlock`), then "More about this week" (what changes / on court / videos).
- **Me**: athlete + gear track, who's training, Games & practices, Height tracker, Recovery targets, Program position, History, Backup.
- **Player (spec 05 §3.6–3.7, amended by spec 12 workout mode):** one exercise per screen, fixed to one screen (only the set list scrolls);
  header = exit · exercise name · clock/pause, then "Exercise n of N" + segmented progress (tap or swipe to move); **demo video always on screen**
  (9:16 slot for Shorts, 16:9 otherwise; Demo autoplays muted, loops, no YouTube controls; `Demo | Explainer` switch; Expand = our own full-screen
  overlay, same iframe; offline → exercise art); one-line cue; **How to do it ▾** collapsed (Modify lines, guide, On court, Skip exercise);
  **set rows** (done ✓ tap to undo · current gold with kg input · upcoming); **one 64px primary button** (`Complete Set n` · `Start hold · Set n` · `Stop` ·
  `Next exercise` · `Finish workout`; locks keep their own labels); rest is automatic and prescribed and **never blocks** (timer strip with −15 · +15 · Skip;
  holds show in the same strip); 600 ms tap guard + 5 s Undo toast; progression tap after Approach Jump (spec 07, `gate: "aj"`);
  best-touch input after Max Touch; screen wake lock + vibration where supported.
- **Visual direction:** dark, black + translucent glass + gold trim. Inspired by the look of a premium basketball academy app,
  with no third-party names or logos.
  Tokens: ink `#050505` · glass `rgba(255,255,255,.045)` + 1px `rgba(201,162,74,.30)` border + 14px blur · gold `#C9A24A` (CTA, done, trim) ·
  gold bright `#E6C36A` (icons, active) · bone `#F4F1EA` text · ash `#9C978C` secondary · pain green `#5FBF7A` / amber `#E0A33A` / red `#E05A4F`
  (always with words). Type: Barlow Condensed 700–800 uppercase for headings and numbers, Inter 400–600 for body, both self-hosted.
  Gold only for action, progress and active state. Faint gold court lines behind glass panels. Inline stroke SVG icons, no emoji.
- **Exercise art (decided 17 Dec 2026):** redraw sprite sheets 1–2 in the black/gold scheme (black ground, gold/bone line figures),
  replacing the navy/orange art. New drills get new cells (sheet 3/4) in the same style; the letter-badge fallback covers them meanwhile.

---

## 8. Build order

1. Spec 02 §6.9: profile + state fields → `effEx` layering → Block 1 data (both tracks) → speed stages → **scheduling engine** → tests → demos.
2. Spec 03 §6.8: Block 2 data → max gating (remove `2A` hook) → stages 4–5 → `touches` → pain location + youth single-leg cap → Wk 8 retest.
3. Spec 04 §6.5: practices in `allowance()` → `placeWeekP2` + caps + rest-day → Micro A/B data → monthly check → in-season map →
   override + log + Holds routine.
4. Black/gold restyle, Program Map, sprite sheets 3–4, offline/install (spec 05, done 17 Dec 2026).

---

## 9. Working agreements

- **Design before code:** for anything user-visible, write or update the spec, get approval, then implement.
- Small per-feature commits naming the spec section (e.g. `spec02 §6.10: allowance()`).
- Unit-test pure engine functions (`allowance`, placement, scaling, caps) with the example weeks in specs 02 and 04.
- After any data or logic change check: the pain gate triggers on new jump drills, Amber/deload scaling applies, overrides are logged
  and can't bypass safety gates, no cue ≥ 60 chars, every DEMO id resolves, the app works with the network off.
- Specs are mirrored in the claude.ai project "Dunk Program Mobile Webapp" (`research/`). Keep both in sync.
