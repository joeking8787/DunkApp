# 10 · Today vs Plan: Separate "Do It" From "Where You're Going"

**Status:** Approved by the owner 19 Dec 2026 ("Approve spec 10"). Mockups approved the same day. · built 19 Dec 2026
**Amended by:** spec 11 (header row → day stepper; past and planned day stops); spec 14 (Plan opens the current block only, Week detail rows show the real date, Me keeps rare tools under Advanced, Day-by-day link retired).
**Amends:** spec 05 §3.1 (Home), §3.3 (Program Map), §3.4 (Week detail sheet) and the dock in §3.1 item 6; CLAUDE.md §7 (Home, Program Map, nav).
**Mockups:** https://claude.ai/artifact/NRtavwzNkquuAGrfkDVdmd. Four 390 px phone screens: Today (workout day), Today (rest day), Plan (active program), Plan › Week 1.

---

## 1. Why (owner, 19 Dec 2026)

> "Even for me as an adult I find my current design confusing." Keep **Goals and Planning** apart from **Today**.
> Avoid "being lost in the detail of TODAY, and not knowing how I am tracking towards the Macro Goals."
> "I want all the information, but at different times and in different screens."
> Most of the time: "TODAY I need to get my dumbbells out only, and all I'm doing are squats, jumps and then … 20 mins I'll be done. OK let's go."
> The **active phase** is where PLAN starts, with its sessions shown as children of it (like a program page in the Nike Training app).
> Today it is not clear which routines belong to Phase 1 (pre-season) and which to Phase 2 (in-season).

The main user is a 12-year-old who uses the app daily and manages it alone: schedule, games, gear, tests and height (owner, 19 Dec 2026).
So nothing moves behind a "parent area". Each item shows up on the day it matters and stays out of sight the rest of the time.

## 2. Review findings (current build, youth · Basic, 390×844)

| Screen | Problem |
|---|---|
| Home | About 15 pieces of information before Begin: track pill, Pain pill, a week strip with quality icons and day ticks, `TODAY · SESSION 1 OF 24 · READY TODAY · ROLLED FORWARD`, three pills (minutes, jumps, gear list), a note, quality rows with per-row counts, speed stage line, two planning links. |
| Home | Quality names (Shock Absorbers, Bounce, Engine, Core Link) group exercises by *why*, but the athlete needs *what and in what order*. |
| Home | Training is 3 days a week but the app is opened daily. A rest day still shows a full session card ("Rest day · ready tomorrow"). |
| Program | About 2.5 screens long. Program position, quality meters, dunk gap, week list, Phase 2 as one line, height tracker and recovery targets are all on one page. Phase 1 and Phase 2 aren't shown as separate programs. |
| Player | Out of scope here, but noted: up to 9 layers of text per exercise; 11-button pain scale. A later spec. |

## 3. Goals, non-goals, anti-goals

**Goals**
1. **Today** answers three questions: *what gear*, *what moves, in what order*, *how long*. It has one button and fits one screen with no scroll.
2. **Plan** starts on the **active program** (Phase 1 or Phase 2), with its blocks, weeks and workouts nested under it. Progress towards the program's goal is visible at a glance.
3. Today always shows where it sits in the Plan through a one-line **context ribbon** (Phase › Week › workout n of 3), which opens Plan.
4. Every piece of information that exists today stays somewhere: on Plan, on Week detail, on Me, or on Today *only on the day it applies*.

**Non-goals**
- No change to program content, the scheduling engine, safety logic, the Player, the Video Library or saved data.
- No new localStorage keys or state fields (CLAUDE.md §5).

**Anti-goals (failure even if it works)**
- Today needs scrolling, or shows more than one primary button.
- A safety rule becomes harder to reach: pain check before jumps, Amber/Red, growth deload, test and Max Touch gates, override logging.
- The athlete can't find games, practices, height or the override.

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | Rework the existing views in `app.js`: `viewHome` becomes Today, `viewProgram` becomes Plan, the week sheet becomes a full Week view, Settings becomes Me. Add pure model functions (`todayModel`, `programModel`) that the views render. | Smallest change, reuses the engine and sheets as they are, view keys stay stable. Fits "no build tools, one IIFE". |
| B | Build new screens next to the old ones behind a setting, then delete the old ones. | Safer roll-back, but doubles the markup during the build in an unreleased app that needs no migration. Not worth it. |
| C | Split into separate HTML pages per tab. | Breaks the single-shell offline model (`sw.js` FILES, shared state, sheets). Rejected. |

## 5. Navigation

Dock: **Today · Plan · Videos · Me** (was Home · Program · Videos · Settings).

| Dock item | `ui.view` key (unchanged) | Icon |
|---|---|---|
| Today | `home` | clock (new `ICONS.today`) |
| Plan | `program` (+ `planweek`, `plan` as sub-views) | `road` |
| Videos | `library` / `libent` | `vid` |
| Me | `settings` | person (new `ICONS.me`) |

Internal keys stay as they are, so links (`data-act="tab" data-v="program"`) and tests keep working. Only labels and icons change.
New sub-view `planweek` (state `ui.wk`) shows the Plan tab as active.

## 6. Today (`viewHome`)

### 6.1 Layout (390×844, no scroll; mockup artboard 1)
1. **Header row:** date (`MONDAY 14 DEC`, Barlow 700 15, ash) · athlete name (right). Track pill and Pain pill removed from here.
2. **Context ribbon** (glass, one tap → Plan, `data-act="tab" data-v="program"`):
   - Phase 1: eyebrow `PHASE 1 · PRE-SEASON` (gold-hi) / line `Week 1: Walk-In Jumps` / session dots (filled = done, gold ring = today's, ash ring = to come) / `1 of 3` / chevron.
   - Phase 2: `PHASE 2 · IN-SEASON` / `Season week 6 · Max week` (or `Sub-max week`) / dots / `n of 2`.
3. **Title block:** eyebrow `TODAY` · session title (Barlow 800 56, e.g. `BRAKE DAY`) · `22 MIN · then you're done`.
4. **Get out:** gear chips (§6.3), at most 4 on one row, wrapping if needed. With no gear, one chip: `No gear`.
5. **What you'll do:** a numbered glass list, one row per movement group in workout order (§6.4): number badge · group label (Barlow 800 19) · exercise short names joined by ` · ` (Inter 13 ash) · `n min`. Groups finished in a started session show a gold tick in place of the number.
6. **One context line, only when one applies** (§6.5), above the button.
7. **Primary button** (gold, 60 px): `LET'S GO` / `KEEP GOING` (sets logged) / `REVIEW` (done).
8. Dock.

The note line (`def.note`), the pills (minutes / jumps / equipment), the quality rows, the speed stage line and the `Plan & move days` / `Games & practices` links are removed from Today.
The speed stage stays visible in the Player and on Week detail.

### 6.2 Day states (one card each)

| State | Today shows |
|---|---|
| Workout ready / resumable / done | §6.1. Done: tick badges on all groups, button `REVIEW`, and under it the line `Next: <title> · <weekday>`. |
| Rest day (no session placed today) | Moon icon · `REST DAY` · one line ("Your legs get stronger while you rest. Shoot around if you like, no jumping drills.") · glass card `NEXT WORKOUT · <WEEKDAY>` with title, minutes, gear words · secondary button `SEE MY PLAN`. Mockup artboard 2. |
| Game day | `GAME DAY` · "No training today. Play well!" · next-workout card. If a session was due today, the card line reads `Moved to <weekday>` and the button is `MOVE DAY` (existing move sheet). |
| Practice day with Micro B | Normal workout card. Context line: `Before practice only`. |
| Full week (Holds) | Workout card for the 8-min Holds routine (gear chips, one group `Holds`). Context line: `Games and practices fill this week · holds only`. Link `Move Micro A anyway`. |
| Week complete | `WEEK DONE` · "Every workout this week is finished." · button `START WEEK n+1` (or `START PHASE 2 · IN-SEASON`). This stays on Today because it is the next action. |

### 6.3 Gear chips (pure function `gearList(sid, def)`)
- Union of `LIB[name].eq` over the session's run exercises (`runDef(sid).ex` → `exInfo(sid, ex).name`), in workout order, with the track resolved (`eq.basic` / `eq.advanced`). Exercises in bodyweight mode (`ex.bwd`) use their swap's entry.
- Labels from `EQ` (`Dumbbell`, `Step or box` → shown as `Step`, `Wall`, `Basketball` → `Ball`, …). A `today` short-label map lives in `data.js` next to `EQ`.
- Load: for `db`/`kb`, add the range of the first loaded exercise that uses it (`ex.l` "6-10" → `6–10 kg`).
- Profile-only extras (adult warm-up, `Wall + tape (adult test)`) come from the exercises themselves, so `def.eq` is no longer read by Today. It stays in data for the Week view.

### 6.4 Movement groups (pure function `todayGroups(sid, def)`)
- Each run exercise gets the Library's type rule (app.js `libIndex`, currently line 384), lifted into a shared helper `exType(ex)`: `Test` → `Jump test`, `Jump` → `Jumps`, all-`sec` → `Holds`, else `Strength`.
- Group = consecutive-or-not exercises of one type, ordered by the type's first appearance in the session. At most 4 rows.
- Names: a Today label from a new map `TODAY_N` in `data.js` (≤ 16 characters, e.g. `Slow Eccentric Step-Down (15-20 cm)` → `Step-Down`, `Bent-Knee Single-Leg Calf Isometric` → `Calf Hold`), falling back to `shortN(name)`. De-duplicated (Approach Jump once, even if it appears in two supersets). Data test: every program exercise name either has a `TODAY_N` entry or a `shortN` of ≤ 16 characters.
- Minutes: `estSec` per group, scaled so the group minutes add up to the session minutes (`runDef(sid).mins`) minus the profile warm-up. Rounded; the rounding remainder goes to the largest group. A group never shows `0 min` (minimum 1).
- Locked exercises (Red pain, test moved) stay listed, with a lock icon in place of the minutes.

### 6.5 Context line (at most one, priority order)
1. Red pain logged today → `No jumping today. Tell your parent or coach.` (red, with words).
2. Growth deload → `Growth deload · fewer jumps until <date>` (amber).
3. Engine scaled the session → `Game tomorrow · short version` (`scaleWhy` text) plus a ghost link `Do full session anyway` (existing override flow, still logged, still blocked for safety gates).
4. Test or monthly check in this session → `Test day · jump-and-reach` (gold).
5. Amber pain logged today → `Amber · fewer jumps, extra holds` (amber).
6. 48 h advisory (`ADVISORY`).

Only the highest applies. The others stay visible in the Player, on Week detail or on Me, which is where they were set.

### 6.6 Safety (unchanged behaviour)
- The pain check still auto-opens before the first jump exercise (existing `c > 0` gate on entering a jump step). With the Pain pill gone from Today, the check is reached only through the workout, which is the gate it guards.
- Override: reachable from Today (§6.5 item 3) and from Week detail. Same `overrideSheet`, same `S.overrideLog`.
- Nothing listed in CLAUDE.md §5 as not overridable changes.

## 7. Plan (`viewProgram`, mockup artboard 3)

Top to bottom:
1. Title `PLAN`.
2. **Active program card** (gold border, faint gold wash):
   - Phase 1: `YOUR PROGRAM · ACTIVE` · `Week n of 8` badge · `PHASE 1` / `PRE-SEASON` · one-line description (8 weeks · 3 workouts a week · about 22 min, and the goal sentence) · progress bar `Workouts done x / 24` · two tiles: **Dunk gap** (`42 cm`, or `Test <weekday>` before the first test) and **Finishes** (finish date).
   - Phase 2: `PHASE 2` / `IN-SEASON` · `Season week n` · description (Keep the Engine 15 min · Prime 13 min · Max every 2nd week) · tiles **Dunk gap** and **Best touch**, plus `n in a row`.
3. **The program's children:**
   - Phase 1: `BLOCK 1 · BUILD` (weeks 1–4) and `BLOCK 2 · LAUNCH` (weeks 5–8). One row per week: badge (gold tick done · gold fill current · ash ring to come) · theme · short goal · status (`1/3 · now`, `0/3`, `Test`, `Max`). Tap → Week detail.
   - Phase 2: the existing in-season map (`seasonMapHTML`: this week + next 2, game ● practice ◐ session ★ override ⚠), then rows for this week's two workouts.
4. **Next / other program card:**
   - In Phase 1: `NEXT PROGRAM · PHASE 2 · IN-SEASON`, dashed border, lock icon, `Starts after Week 8`, the three bullet lines.
   - In Phase 2: `COMPLETED · PHASE 1 · PRE-SEASON` (collapsed, tap → the Phase 1 week list read-only).
5. **Progress** section: the four quality meters (`qualMeters`, unchanged) and the dunk gap history (`jumpCard`, unchanged), under one heading `HOW YOU'RE TRACKING`.
6. Link `Day-by-day schedule` → existing `plan` view (move days).

Height tracker and recovery targets move to Me.

## 8. Week detail (new view `planweek`, mockup artboard 4)

Replaces the week bottom sheet with a full screen (back link `‹ Phase 1 · Pre-season`):
1. Eyebrow `BLOCK 1 · WEEK 1 OF 8` · theme (Barlow 800 44) · goal sentence (`WEEKS[w].goal`).
2. **This week's workouts:** one row per session: status badge (tick / number) · title · `Mon · Jumps · Strength · Holds` (weekday + `todayGroups` labels) · status (`Done`, `Today`, `Next`, `Test day`, `Locked`). The row for today's or the next workout is gold and opens Today focused on it (existing `ui.focus`). Other open rows open the session preview, with `Move` where the engine allows it (existing actions).
3. **What you're working towards:** the unlock milestone (`WEEKS[w].lock`, rewritten in plain words: "Unlock jog-in speed · one clean workout: every plant ahead, landing quiet, no pain") and the week's test or Max Touch line.
4. **More about this week** (below the fold): `What changes` (`WEEKS[w].changes`), `On court` (`WEEKS[w].court`), the quality chips, `Videos for this week`, `Next week · <theme>`.

Plain-word milestone text is a new optional field `WEEKS[w].unlock` ({ t, s }); when it's missing, `lock` is shown as today.

## 9. Me (`viewSettings`)

Order: athlete card (name, profile, gear track) → **Games & practices** (opens the existing games sheet; summary line `Games Sat, Sun · Practice Wed, Fri`) → **Height tracker** (`heightCard`, moved from Program) → **Recovery targets** (`recoveryCard`, moved) → Program position → History (override log) → Backup → Erase.
Heading `ME`. No behaviour change.

## 10. Implementation order (one commit each, `spec10 §x`)

1. §6.3–6.4 pure functions `exType`, `gearList`, `todayGroups`, `ribbon` (`todayModel`) exported on `window.__dunk`, plus `TODAY_N` and the gear short labels in `data.js`, with engine and data tests first (§11).
2. §5 dock labels and icons, `planweek` sub-view key, `drawNav` mapping.
3. §6.1–6.2 Today rewrite of `viewHome` + `holdsCard` + `weekDoneHTML`; new CSS block `/* spec10 Today */` in `styles.css` using existing tokens.
4. §6.5 context line, override link, safety check (pain gate on Begin still fires).
5. §7 Plan rewrite of `viewProgram` (active program card, block rows, next program card, tracking section).
6. §8 Week view `viewPlanWeek` replacing `weekSheet`, plus `WEEKS[w].unlock` copy for weeks 1–8.
7. §9 Me: move height and recovery cards, games summary card.
8. Docs: spec 05 §3.1/3.3/3.4 marked superseded by spec 10; CLAUDE.md §7; ARCHITECTURE.md; `specs/README.md` row; `sw.js` VERSION bump.

## 11. Tests and checks

**Engine tests** (`tests/engine.test.html`):
- `gearList("P1-W1-Mon")` on Basic → `["Dumbbell 6–10 kg", "Step", "Wall"]`; on Advanced → kettlebell first.
- `todayGroups("P1-W1-Mon")` → labels `["Jumps", "Strength", "Holds"]`, names `[["Approach Jump","Pogo Hops"],["Goblet Squat","Step-Down"],["Wall Sit","Calf Hold"]]`, minutes add up to session minutes minus warm-up, none 0.
- `todayGroups("P1-W1-Fri")` → first group `Jumps`, a `Jump test` group present.
- Scaled session (game tomorrow): groups shrink and minutes follow `runDef`.
- Red pain: jump group shows locked; the context line is the Red line.
- Bodyweight mode on Goblet Squat → gear list drops `Dumbbell`.

**Screen checks** (Playwright, 390×844, youth Basic and adult Advanced): Today has no vertical scroll in every §6.2 state; exactly one gold primary button; ribbon opens Plan; week row opens Week view; Begin → pain sheet before the first jump; override logged from Today; app works offline. CLAUDE.md §9 checklist after the data change (`WEEKS.unlock`).

## 12. Build record (19 Dec 2026)

Built as written, with these deviations:
- `todayName` already named the weekday helper, so the Today label helper is `todayLabel`.
- "Week done" = every current-week item done and the next item belongs to another week (`rollPlan` already queues next week).
- Week detail rows use the existing `open` action (sets `ui.focus`, goes to Today). Only rows of the current week (and done rows) are tappable; future-week rows show as locked text.
- Today's minutes = session minutes − warm-up (`WU()`: 6 youth / 9 adult), so group minutes add up to less than the header minutes by the warm-up.
- Me: the "Season started early" switch stays in the athlete card (`whoCard`); games get their own card (`gamesCard`).
- Checks: `node tools/run-tests.js` (engine + data pages, headless) and `node tools/screens.js` (Today, Plan, Week, Me, offline).

## 13. Decisions

| # | Question | Status |
|---|---|---|
| D1 | Group Today by movement type (Jumps · Strength · Holds) instead of the four qualities | **Made** (Claude's call shown in the mockups; owner approved the mockups). Qualities stay on Plan. |
| D2 | Pain pill removed from Today; pain check only through the workout gate | **Made** (as above). Open to reversal if the owner wants a daily check-in. |
| D3 | Games & practices, height, gear move to Me | **Made** (as above). |
| D4 | The owner's example ends "with stretches". The program has no stretch or cool-down block. Add one? | **Open.** Out of scope for this spec; it would be a program change (specs 02–04 + 06 evidence row). |
| D5 | Player simplification (9 text layers, 11-button pain scale → e.g. 3 faces mapped to 0–10) | **Open.** A separate spec (11). The 0–10 scale is a §5 invariant, so a change needs its own approval. |
| D6 | Phase 2 Plan layout drawn only in words (no mockup) | **Open.** Built from §7 as written unless the owner wants a mockup first. |
