# 14 · Declutter and Plain Names

> **Amended by spec 19 (23 Dec 2026): milestones and Record Max Jump.** The test day is now called Record Max Jump (§3). See `19_milestones_and_record_max_jump.md`.

> **Amended by spec 17 (23 Dec 2026, implemented): workout checklists.** Record Max Jump follows the profile (§3), history leaves Me › Advanced (§5.3), and the dunk goal shows once, on the Road to the dunk (§5.6).

**Status:** Approved by the owner 22 Dec 2026 ("Recommend a solution to all open decisions that follow best practice UX. And then approve and build the changes in the order the spec lists."). Decisions D1–D5 taken as recommended in §8. · built 22 Dec 2026 (§9).
**Source:** clutter review of the live site (`main` at `2e2a35b`), 22 Dec 2026, walked as a youth athlete on Basic at phone width (500×900) and desktop (1280×800). Full review with screenshots: "DunkApp clutter review" (Claude Doc).
**Amended by:** spec 15 (22 Dec 2026): Skip rest returns to the timer strip (§5.5 item 2), the pain check sheet (§5.10) is gone, `⋯` lists every exercise.
**Amends:** spec 00 (athlete-facing language), 02 and 03 (session titles), 04 (Micro A/B titles), 05 (quality names, one gold action), 08 (filter groups, entry detail), 10 §7–§9 (Plan, Week detail, Me), 12 §2 (How to do it, rest). Session keys and saved data are unchanged.

---

## 1. Why (owner, 22 Dec 2026)

1. "Ensure the flow will minimize clutter and too much information per page."
2. On the day names: "What does 'stick day' even mean? If I'm doing a jump program it should be way more obvious and self-evident what the day means, e.g. everybody knows what 'leg day' means when going to a gym. Keep it simpler and functional."

Today and the workout screen are already lean (one screen, one gold button). The clutter is in the screens around them.

## 2. Rules for every screen

1. **One gold action per screen.** Gold fills mean "do this next". Selected options use an outline and a tick, not a gold fill (today Youth/Basic and the start button look the same).
2. **Show what applies to this athlete today; hide the rest behind one tap.** Other profiles' or weeks' variations, reference lists and history go in a collapsed section.
3. **Say it once.** No eyebrow that repeats the title, no section headers repeated as chips, no status word three times.
4. **Plain words.** No coach shorthand an athlete has to decode (§3, §4).
5. **Targets ≥ 24×24 px** (WCAG 2.2 · 2.5.8), or display-only.

## 3. Day names (display titles only)

Every workout trains the legs, so a body part can't tell days apart. The kind of jump is what changes, and basketball players already have words for it. Each title gets one plain line under it on Today, Week detail and the schedule.

| Session keys (unchanged) | Now | New | Line under it |
| --- | --- | --- | --- |
| `P1-W1..W4-Mon` | Brake Day | **Landing Day** | Jump and land still · squats · holds |
| `P1-W1..W4-Wed` | Approach Day | **Run-Up Day** | Run-up jumps, some with the ball · deadlifts · core |
| `P1-W1-Fri`, `P1-W4-Fri` | Link It | **Record Max Jump** | Jump test · squats and deadlifts |
| `P1-W2-Fri`, `P1-W3-Fri` | Link It | **Full Jump Day** | Run up, plant, jump · squats and deadlifts |
| `P1-W5..W8-Mon` | Brake & Bounce | **Quick Jump Day** | Land and jump straight back up · one-leg strength |
| `P1-W5..W8-Wed` | Launch | **Layup Day** | One-foot take-offs · squats |
| `P1-W5..W7-Fri` | Game Speed | **Ball Day** | Game-speed jumps with the ball · deadlifts |
| `P1-W8-Fri` | Game Speed | **Record Max Jump** | Jump test · one-foot jumps · deadlifts |
| `P2-Micro_A` | Keep the Engine | **Full Workout** | Your one full session of the week · 15 min |
| `P2-Micro_B` | Prime | **Pre-Practice** | 13-min jump warm-up before practice |
| `P2-W<n>-Holds` | Holds | **Holds** (unchanged) | |

Data: `title` per session in `DATA` and `DATA_BASIC`, plus a new optional `sub` (the line under it). Fallback if the owner prefers more literal names (D1): by lift (Squat Day · Deadlift Day · Record Max Jump) or by contents ("Jumps + Squats").

## 4. Other labels

| Where | Now | New |
| --- | --- | --- |
| Quality names (`QUAL`, Plan, Videos) | Shock Absorbers · Bounce · Engine · Core Link | Landing · Takeoff · Strength · Core |
| Block names (Plan) | Block 1 · Build · Block 2 · Launch | Weeks 1–4 · Control · Weeks 5–8 · Speed |
| Week themes (`theme`, `WEEKS`) | Own the Brake · Build the Approach · Lock It In + Retest · Peak Week + Retest | Jog-In Stops · Faster Approach · First Retest · Final Retest (weeks 1, 3, 5 and 7 keep their names) |
| Gear heading (Today) | Get out | You'll need |
| Jump counts (workout, schedule, Me) | plyo contacts, contacts | jumps |
| Ribbon (Today) | `1 of 3` dots | `Workout 1 of 3 this week` |

## 5. Screen changes

### 5.1 Video page (`viewLibEntry`) — highest priority
Now: 7 Modify cards before the steps (3 "Light day", 2 "Max week"), all 8 Fixes, 6 sessions + "19 more"; about 5 screen heights.
1. Under the title: only the Modify line that applies to this athlete's profile and current week (or none).
2. Then the guide: 3–4 steps, Key cue, Avoid.
3. One collapsed toggle **More about this move**: other Modify lines, Setup, Next, Works, Fixes, In your program.
4. Hide Fixes when it lists all 8.

### 5.2 Video filters (`libFilterSheet`)
Now: 6 groups, 34 chips, for 12 videos; some chips match 0.
1. Sheet keeps **Type** and **Equipment** only. Muscle, Fixes and Where are removed (D2).
2. Chips that match 0 are hidden.
3. Videos list: drop the `VIDEOS` eyebrow and the quality chips (the sections already group by quality). Mark the videos *not* in this week instead of the 10 of 12 that are.

### 5.3 Me (`viewSettings`)
Now: 10 cards, 4 gold buttons, RPE/RIR text, developer tools.
1. Top: name, gear track, youth or adult, Games & practices.
2. Height tracker: youth only.
3. Recovery targets: one row opening a sheet, in plain words (no RPE/RIR). Protein becomes general guidance per profile instead of the fixed "65 kg BW, 4.5h/wk" line; the app does not ask for body weight (D3).
4. **Advanced** (collapsed): Program position, history, backup and import, erase, storage key.
5. One gold button at most (Save only when the name changed).

### 5.4 Workout · How to do it (spec 12 §2 item 5)
Now: a 200 px scroll box over the set rows with 8 labelled parts; Stage 1 said 3 times; Skip exercise hidden inside.
1. Opens as a bottom sheet, not inline.
2. Shows the Modify line (if any), the 3–4 steps and Avoid. Setup, Next and On court stay on the video page.
3. Skip exercise moves to a `⋯` menu next to the exercise name.

### 5.5 Workout · rest (spec 12 §2 item 7)
Now: the timer sits under a scrolling set list while the video keeps ~45% of the height; the button still says `Complete Set 2`.
1. While resting, the video slot shrinks to a thumbnail and the timer strip becomes the main element.
2. The primary button keeps the next action during rest (spec 15 §5); `Skip` sits in the strip.
3. Leaving and reopening the workout during rest resumes the countdown.

### 5.6 Plan (`viewProgram`, spec 10 §7)
1. The current block is expanded; the other block is one row that expands on tap.
2. Quality meters are hidden until at least one workout is logged.
3. Dunk gap appears once (the program card tile); the separate Dunk gap card under the meters goes.
4. The Phase 2 card collapses to one row, `After Week 8 · In-season`, that expands on tap.

### 5.7 Day-by-day schedule (`plan` view)
Week detail already opens and moves each workout, so the schedule's link on Plan goes (D4). The view stays reachable only from the existing move flow until a later cleanup; youth cards drop "Wall + tape (adult test)" and plyo counts there too.

### 5.8 Week detail (`viewPlanWeek`, spec 10 §8)
1. Each row: title, the §3 line under it, and the real date the engine placed it on (today it shows the template weekday, so Mon shows "Today" on a Tuesday).
2. Move goes into a `⋯` menu per row.
3. "More about this week" is collapsed.

### 5.9 Setup sheet
The sheet is a full screen since spec 16 (23 Dec 2026); these rules still hold there.
1. Selection = outline + tick; the one gold button is **Start**.
2. "When does Week 1 start?" becomes a two-way choice above Start.
3. Gear options show the label once: `Basic` · `Wall, step, dumbbells, band`.

### 5.10 Pain check sheet
Retired by spec 15.

### 5.11 Small fixes (no design change)
- Today planned day: "Planned" once, on the date line.
- Session complete: one clean-rep question for the session instead of one card per jump exercise; drop Watch again.
- Workout progress segments: display-only or ≥ 24 px tall.
- The `Set n done · Undo` toast is removed from the page when leaving the workout.
- Today minutes: a `Warm-up · 6 min` row so the rows add up to the header minutes (spec 10 §12 deducts warm-up silently).
- Games sheet: label the weekly row and the date grid as two steps ("Every week", then "One-offs and byes").

## 6. Implementation order (one commit each, `spec14 §x`)

1. §3–§4 data: titles, `sub`, `QUAL` names, themes, block names, labels; data tests (§7).
2. §2.1 one-gold rule: selection style in `styles.css`.
3. §5.1–§5.2 Video page and filters.
4. §5.4–§5.5 workout How to do it and rest.
5. §5.3 Me.
6. §5.6–§5.8 Plan, Week detail, schedule.
7. §5.9–§5.11 setup, small fixes.
8. Docs: specs 00/02/03/04/05/08/10/12 marked amended by 14; ARCHITECTURE.md; CLAUDE.md table; `sw.js` VERSION bump.

## 7. Tests and checks

- Data: every session has a `title` from §3 and a `sub`; no old title strings left in user-facing text; session keys unchanged.
- Screens (390×844): one gold fill per screen on Today, Plan, Week, Videos, video page, Me, setup, workout; video page fits the guide in the first screen; filters sheet has 2 groups; Week detail dates match `rollPlan()`.
- Offline still works; `sw.js` VERSION bumped.

## 8. Decisions

All five recommended by Claude on UX best practice and approved by the owner, 22 Dec 2026.

| # | Question | Decision and reason |
| --- | --- | --- |
| D1 | Day names by jump type (§3), by lift, or by contents | **By jump type, with the sub-line.** Every day is leg day, so the jump is the only word that tells days apart; the sub-line lists the lifts, so the athlete gets both (recognition over recall, Nielsen #6). |
| D2 | Remove the Muscle, Fixes and Where filters, or keep them under "More filters" | **Remove.** 12 videos fit in 4 sections plus search; a filter group that rarely narrows the list only adds choices (Hick's law). Type and Equipment stay because "what can I do with no gear" is a real question. |
| D3 | Protein target from body weight, or a general range | **General guidance, no weight question.** Asking a 13-year-old for body weight to compute a food target is a sensitive data point the app does not need; plain guidance per profile does the job (data minimisation). |
| D4 | Retire the day-by-day schedule | **Retire the link now.** Week detail already shows, opens and moves each workout with its real date (§5.8), so one place does the job (one path per task). |
| D5 | Quality names | **Landing · Takeoff · Strength · Core.** Four plain, functional words; "Takeoff" pairs with "Landing" and matches the take-off cues in the guides, where "Spring" would be another metaphor. |

## 9. Build record (22 Dec 2026)

Built in the §6 order, one commit each (`spec14 §x`), with these deviations:
- **Today sub-line:** the day's sub-line shows on Week detail rows, not on Today, because Today's movement rows already list the same things (rule §2.3). The warm-up is named in the "What you'll do" heading (`· 6-min warm-up first`) instead of an extra row, so Today still fits one screen.
- **Schedule:** only its link on Plan is gone; the `plan` view stays in code for the move flow. Its cards now use the workout name, no plyo counts, and youth drops "(adult test)" gear (`eqFor`).
- **Progress segments** in the workout are display-only (`span`), no longer tap targets; the `plgo` handler is unused.
- **IDEAL** (data.js) is keyed by title, so it was re-keyed to the new titles; the engine classes are unchanged.
- **Ribbon:** `ribbonModel().count` reads `Workout n of N`; the dots stay in the model but are no longer drawn.
- Checks: `tests/engine.test.html` and `tests/data.test.html` updated and extended (new day names, filter groups, video page toggle, How to do it sheet, Skip rest, Me Advanced, planned stop). `tools/screens.js` updated for the new Plan, Week, Me and workout behaviour. These ran headless under jsdom in the build environment (no browser available there); the Playwright runs happen in CI.
