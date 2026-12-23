# Dunk Plan PWA (`dunk-plan`): Claude Code brief

Offline-first jump-training web app for basketball athletes who want to dunk on a 10 ft rim.
Two athlete profiles: **Youth** (≈13, still growing) and **Adult/Masters** (≈39).
Plain HTML/CSS/JS, no build tools, hosted on GitHub Pages from `main` / repo root. **Unreleased.**

## Source of truth

`specs/` defines program content and app behaviour. **If code and a spec disagree, the spec wins:
change the spec first (and get approval), then the code.** The repo is the only copy of the specs.

- `specs/00_overview.md`: why the program looks like this, program overview, scheduling engine, data model, UX and visual direction.
  Read it before touching program content, the engine, state or screens. Skip it for small fixes.
- `ARCHITECTURE.md`: the **current** code (schema, functions, flows). Read the parts you need.
- UX design canvas: https://claude.ai/artifact/USwhaMpvjUQi6983EhpmP1

| Spec | Covers | Status |
|---|---|---|
| `specs/01_liu_scientific_synthesis.md` | Biomechanics of two-foot running jumps; mechanical problems P1–P8 | Reference |
| `specs/02_block1_upgrade_spec.md` | Block 1 (Wks 1–4), profiles, **Dynamic Scheduling Engine** (§6.10: suggests dates only), tests | Approved |
| `specs/03_block2_upgrade_spec.md` | Block 2 (Wks 5–8), speed stages 4–5, Max Touch, Wk 8 retest | Approved |
| `specs/04_phase2_upgrade_spec.md` | Phase 2 in-season Micro A/B, practices, Max weeks, Holds routine | Approved · implemented |
| `specs/05_ui_style_spec.md` | Black/gold UI tokens + screens, sprite-art briefs, YouTube demo register, offline/install (§8) | Approved |
| `specs/06_exercise_evidence.md` | Purpose, mechanical problem (P1–P8) and evidence basis for every exercise; new exercises get a row first | Reference |
| `specs/07_approach_consolidation.md` | **One exercise per movement**: merged catalogue (≈50 names → 25), Modify lines (`md`) for youth/adult/week/no-equipment; amends 02–06 | Approved · implemented |
| `specs/08_video_library.md` | Athlete-facing **Video Library**: Videos tab, search, filters (quality, muscle, equipment, type, P1–P8, where), detail with video slot + guide + Modify lines; `LIB` tags | Approved · implemented |
| `specs/09_no_form_only_drills.md` | **No form-only drills** (constraints-led): every skill rep is the whole jump; position holds, landing-only drills and form drills retired; capacity work stays | Approved · implemented |
| `specs/10_today_plan_split.md` | **Today vs Plan**: nav Today · Plan · Videos · Me; one-screen Today (gear, moves, minutes, one button); Plan starts on the active program; Week detail; Me; supersedes spec 05 §3.1/3.3/3.4 | Approved · implemented |
| `specs/11_today_day_stepper.md` | **Today day stepper**: ‹ › (and swipe) between workout days, TODAY pill back; past = REVIEW, future = planned preview you can start | Approved · implemented |
| `specs/12_workout_mode.md` | **Workout mode** (Fold cover first): 9:16 video slot for Shorts + Expand, set rows, timer strip (rest −15/+15/Skip), `Complete Set n` → `Next exercise`, 600 ms tap guard + Undo, How to do it collapsed; amends 05 §3.6–3.7 | Approved · implemented |
| `specs/13_core_movements.md` | **Core movements**: 11 movements + Jump Test, variants (`mv`/`vr`) under one log record; Swing and Dead Bug retired; strength sets raised; evidence in `docs/program-review.md`; amends 02–08 | Approved · implemented |
| `specs/14_declutter_and_plain_names.md` | **Declutter and plain names**: one gold action per screen; video page, filters, Me, Plan, Week, How to do it and rest trimmed; days named by jump type (Landing Day, Run-Up Day, Layup Day…); amends 00, 02–05, 08, 10, 12 | Approved · implemented |
| `specs/15_open_workouts.md` | **Open workouts**: every workout opens in full, any day, any order, never locked; tap any exercise to start there; every workout name or icon opens that day's workout; `Next` never waits for rest; amends 00, 02–05, 07–14 | Approved · implemented |
| `specs/16_first_open_welcome.md` | **First open**: full-screen Welcome (first week, how a workout runs) → Set up your plan (chips, defaults, Skip) → Today, with a look at workout 1 when Week 1 starts later; amends 14 §5.9, 10 §6 | Implemented · owner reviews in PR |
| `specs/17_workout_checklists.md` | **Workout checklists**: warm-up step, sets × reps on Today, named switches and pairs, saved weights, resume, test card, **Road to the dunk** (start, now, goal, next milestone) and lift history on Plan; from the UX tests in `docs/ux-tests/`; amends 02, 03, 10, 12–14 | Approved · implemented |
| `specs/18_hero_banners.md` | **Hero banners**: owner's artwork on Welcome, Setup, Today (own picture on rest days), Plan, Week, Videos and Me; Today's banner takes only the room the workout leaves over; ribbon under the banner; amends 05, 08, 10, 16 | Approved · implemented |
| `specs/19_milestones_and_record_max_jump.md` | **Ultimate Milestones** card on Plan (heights by height, no date) apart from the 8-week Road to the dunk; the test day is called **Record Max Jump**; amends 02, 03, 14, 16, 17 | Implemented · owner reviews in PR |

## Commands

- **Test:** `node tools/run-tests.js` (CSS class check + `tests/engine.test.html` + `tests/data.test.html`, headless; exits 1 on failure).
  Runs on every pull request in GitHub Actions (`.github/workflows/test.yml`).
- **Screens:** `node tools/screens.js` (Playwright screen checks, incl. offline). `ONLY=<regex> PORT=<n>` runs some groups, so several can run side by side.
- **UX test:** the `ux-tester` agent (`.claude/agents/ux-tester.md`) walks the app as an athlete and reports to `docs/ux-tests/`.
- **Run:** `python -m http.server 8000` → `http://localhost:8000` at phone width; also test with the network off.

## Layout

`index.html` shell · `styles.css` tokens + utilities · `data.js` all program data · `app.js` all logic (one IIFE) ·
`sw.js` service worker · `manifest.webmanifest` · `fonts/` · `img/` sprite sheets + icons · `tests/` · `tools/` ·
`specs/` · `docs/plans/`. Classic scripts, load order `data.js` → `app.js`. Folder names lowercase (GitHub Pages is case-sensitive).

## Invariants (do not break)

- **localStorage keys:** `dunk_v1_<slug>_<track>`, `dunk_athlete_name`, `dunk_track`, `haydyn_dunk_v1`.
  New per-athlete data goes **inside** the state JSON, not into new keys.
- **Session IDs never renamed:** `P1-W1-Mon` … `P1-W8-Fri`, `P2-Micro_A`, `P2-Micro_B` (runtime `P2-W<n>-Micro_A/B`).
  Same keys in `DATA` (Advanced: KB/trap bar) and `DATA_BASIC` (Basic: DB/bands).
- **Offline-first:** no CDNs, network fonts, fetch/XHR or analytics. Fonts self-hosted (woff2). YouTube demos degrade to a message offline.
  `sw.js` caches same-origin files only: bump its `VERSION` (and extend `FILES`) whenever a cached file changes.
- **Workouts are never locked** (spec 15): any workout and any exercise can be started on any day, in any order, in full. The scheduling engine only suggests dates.
  Rest never blocks `Next`. Anything on screen that names a workout opens that day's workout. Don't add checks, locks or confirmations in front of a workout.
- **One exercise per movement** (spec 07): same end-to-end movement + same video = one exercise, one name, one demo. Profile, week, gear track, dose, height, load, speed and effort go in a Modify line (`md`: "Instead of …, …"), never a new name.
- **No form-only drills** (spec 09): a drill that teaches the jump is the jump (approach/drop → take-off → landing); change constraints (speed, effort, height, landing goal, ball), never cut out the take-off. Strength, tendon and core work is capacity, not technique.
- **Core movements** (spec 13): program rows name a movement + variant (`mv`/`vr`) from `MOVES`, never a free-text `n` (names are derived). Logs stay keyed by session id + `o`; `logMeta` records the variant done.
- **Cues** (`q`) under 60 characters. Every `MOVES` demo id (`dm`) must exist in `DEMO_MAP`.
- **Video Library** (spec 08, spec 13): one entry per `MOVES` movement, every `DEMO_MAP` id belongs to exactly one variant, one quality per movement. A video page can start the workout on that exercise.
- **Guides** (spec 05 §7.6): Modify (when it applies) · Setup · 3–4 steps (one action each, no meta-notes) · Key cue · Avoid; progression rules go in `nx` ("Next"), never in the steps.
- Markup is built in `app.js` strings: keep every utility class in `styles.css`, even ones that look unused.

## How to work

- **Design before code:** for anything user-visible, write or update the spec, get approval, then implement.
  New specs take the next number and end with "Decisions"; add them to `specs/README.md`.
- **Plans** go in `docs/plans/YYYY-MM-DD-<topic>.md` (also when a skill or plugin suggests another folder).
- **Small fixes** (a bug, copy, a cue, a video id) skip the plan and spec: fix, test, commit.
- Work on a `claude/<topic>` branch. Small commits naming the spec section (e.g. `spec02 §6.10: allowance()`).
- Unit-test pure engine functions (`allowance`, placement) with the example weeks in specs 02 and 04.
- Before finishing, run the tests and check: every workout opens from every place that names it, `Next` works during rest,
  no cue ≥ 60 chars, every DEMO id resolves, the app works offline.
- **Finish with a pull request; don't merge it.** Summarise what changed and add screenshots for UI changes.
  The user reviews and merges (merging to `main` publishes the app).
- If a new request is unrelated to the work in this session, suggest starting a fresh session first.
