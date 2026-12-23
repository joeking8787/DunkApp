# Specs: Dunk Plan

Numbered, in reading order. These are the source of truth for program content and app behaviour (see `../CLAUDE.md`).

| # | File | Status |
|---|---|---|
| 00 | `00_overview.md` | Reference 21 Dec 2026: why the program looks like this, program overview, scheduling engine, data model, UX direction (moved from `CLAUDE.md`) |
| 01 | `01_liu_scientific_synthesis.md` | Reference: biomechanics of two-foot running jumps (Liu & Zaferiou, 2025) |
| 02 | `02_block1_upgrade_spec.md` | Approved 17 Dec 2026: Block 1, profiles, Dynamic Scheduling Engine |
| 03 | `03_block2_upgrade_spec.md` | Approved 17 Dec 2026: Block 2, speed stages 4–5, Max Touch, Wk 8 retest |
| 04 | `04_phase2_upgrade_spec.md` | Approved 17 Dec 2026: in-season Micro A/B, practices, Max weeks |
| 05 | `05_ui_style_spec.md` | Approved 17 Dec 2026: black/gold UI, exercise art briefs, YouTube demo register, offline + install |
| 06 | `06_exercise_evidence.md` | Reference 18 Dec 2026: purpose, mechanical problem and evidence basis for every exercise |
| 07 | `07_approach_consolidation.md` | Approved and implemented 18 Dec 2026: one exercise per movement (≈50 names → 25), differences as Modify lines; amends 02–06 |
| 08 | `08_video_library.md` | Approved and implemented 18 Dec 2026: athlete-facing Video Library (Videos tab), search + filters by quality, muscle, equipment, type, P1–P8 |
| 09 | `09_no_form_only_drills.md` | Approved and implemented 18 Dec 2026: no form-only drills (constraints-led); Plant-Position Iso, Drop to Stick, Snap-Down retired; amends 02–08 |
| 10 | `10_today_plan_split.md` | Approved and implemented 19 Dec 2026: Today (gear, moves, minutes, one button) split from Plan (active program → blocks → weeks); dock Today · Plan · Videos · Me; amends 05 §3.1/3.3/3.4 |
| 11 | `11_today_day_stepper.md` | Approved and implemented 19 Dec 2026: Today day stepper (‹ › workout days, swipe, TODAY pill), past REVIEW, planned previews; amends 10 §6.1/6.2 |
| 12 | `12_workout_mode.md` | Approved and implemented 21 Dec 2026: workout mode for the Fold cover screen (9:16 video slot + expand, set rows, timer strip, `Complete Set n`, tap guard + Undo, How to do it collapsed); amends 05 §3.6/3.7 |
| 13 | `13_core_movements.md` | Approved and implemented 21 Dec 2026: 11 core movements + Jump Test, variants (`mv`/`vr`) under one log record; Swing and Dead Bug retired, strength sets raised; amends 02–08 (evidence: `../docs/program-review.md`) |
| 14 | `14_declutter_and_plain_names.md` | Approved and implemented 22 Dec 2026: declutter (one gold action per screen, video page, filters, Me, Plan, workout How to do it and rest) and plain names (days by jump type, e.g. Landing Day); amends 00, 02–05, 08, 10, 12 |
| 15 | `15_open_workouts.md` | Approved and implemented 22 Dec 2026: every workout opens in full on any day and in any order, no locks or safety checks; tap any exercise to start there; `Next` never waits for rest; amends 00, 02–05, 07–14 |
| 16 | `16_first_open_welcome.md` | Implemented 23 Dec 2026, owner reviews in PR: first-open Welcome → Set up your plan → Today, with a look at workout 1 when Week 1 starts later; amends 02, 05, 10, 14 §5.9 |
| 17 | `17_workout_checklists.md` | Approved and implemented 23 Dec 2026: workout checklists (warm-up, sets × reps, named switches, saved weights, test-day steps, Road to the dunk on Plan); amends 02, 03, 10, 12–14 (evidence: `../docs/ux-tests/`) |
| 18 | `18_hero_banners.md` | Implemented 23 Dec 2026, owner reviews in PR: the owner's artwork as hero banners on every main screen, with its own picture on rest days; amends 05, 08, 10, 16 |
| 19 | `19_milestones_and_record_max_jump.md` | Implemented 23 Dec 2026, owner reviews in PR: the three heights move from the Road to the dunk to their own Ultimate Milestones card, and the test day is called Record Max Jump; amends 02, 03, 14, 16, 17 |

Rules
- One topic per spec; new specs take the next number.
- Each spec ends with "Decisions" (open or made). Record answers there before coding.
- The repo is the only copy of the specs. (The claude.ai project "Dunk Program Mobile Webapp" no longer mirrors them.)
- Older references to `CLAUDE.md §1–§3`, `§6` and `§7` now point to the same numbered sections in `00_overview.md`;
  `CLAUDE.md §5` is now its "Invariants" section, `§9` its "How to work" section, and `§4` its "Layout" section.
