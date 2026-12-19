# 11 · Today Day Stepper: Look Back, Look Ahead, Start Early

**Status:** Approved by the owner 19 Dec 2026 (design and the start-early question answered in chat; "Do not ask me to approve. Just get it done."). · built 19 Dec 2026
**Amends:** spec 10 §6.1 item 1 (header row) and §6.2 (day states); CLAUDE.md §7 (Today).

---

## 1. Why (owner, 19 Dec 2026)

> "I want the ability to flexibly view 'Previous Workout Days' and 'Next Workout day'."
> "The 'REST' day is good, but is annoying if I want to simply check ahead or go backwards."
> "If I'm previewing future workout days or viewing past exercise days, there must be a simple method to 'Go back to TODAY'."
> Start early: "allow user to just start that exercise early, and allow them to OVERRIDE any safety scaling. An athlete knows their body best."

Today keeps its job (spec 10: gear, moves, minutes, one button). This spec adds a way to step through the other workout days
without leaving Today, and to start an upcoming workout today.

## 2. Goals, non-goals, anti-goals

**Goals**
1. From Today, step to the previous and next **workout day** in one tap or swipe. Rest days are skipped; today is always a stop.
2. A past workout shows what was done (`REVIEW`). A future workout shows gear, moves and minutes as planned for that day.
3. A future workout of the current program week can be started today, and the athlete chooses the full or the lighter version.
4. Whenever the screen shows a day other than today, one tap returns to today.

**Non-goals**
- No change to program content, the scheduling engine's placement, the Player, Plan, Week detail, saved data or localStorage keys.
  Which day is on screen lives in `ui` (memory only), so a fresh app open always starts on today.
- No editing of days from Today (moving stays in the Day-by-day schedule and Week detail).

**Anti-goals**
- A preview looks like today's workout and gets started by accident.
- Stepping hides the way back to today.
- Starting early gets past a rule CLAUDE.md §5 lists as never overridable.

## 3. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | Stops = workout days. A pure `dayStops()` builds one ordered list: finished workouts (date from `S.done`), today, then the planned workouts from `rollPlan()` (date `eff`). `ui.day` holds the stop on screen. `viewHome` renders today as now and a past/future stop with the workout card in a "done" or "planned" form. | Uses data the app already has; no engine change. Future days stop where `rollPlan()` stops (end of Phase 1 + 2 weeks of Phase 2, or 3 season weeks in Phase 2). |
| B | Calendar stepper: every date, rest days included. | Mostly rest cards: the exact annoyance the owner named. Rejected. |
| C | A horizontal week strip of dates on Today. | Brings back the busy strip spec 10 removed and breaks the one-screen fit. Rejected. |

## 4. Stops (`dayStops()`, pure)

- **Past:** every key of `S.done` with a session definition (`defOf(sid)`) and a date ≤ today, kind `done`, excluding the session today's card shows as its workout.
  Sorted by date (ties keep program order). Missed workouts are never past stops: the engine already moved them forward.
- **Today:** exactly one stop, kind `today`, date `today()`. It renders what spec 10 §6 renders now (workout, rest, game, Holds, week done, `ui.focus`).
- **Future:** every `rollPlan()` item with `eff ≥ today()`, kind `plan`, in `rollPlan()` order, excluding the session today's card shows as its
  workout and Micro A of a full (Holds) season week (`holds: true`).
- "The session today's card shows" = the workout only when today's state is `workout` (or the Holds routine). On a rest, game or week-done day
  the next workout is **not** excluded, so it is the first future stop (`at + 1`).
- Each stop resolves to its program item (`itemOf(sid)`: phase and week from the id) for the ribbon; past Holds stops show no ribbon.
- Returns `{ stops, at }`, where `at` is the index of the today stop. Each stop: `{ kind, d, sid }` (`sid` is `null` for a today stop with no session).

`ui.day` = `{ sid, d }` of the stop on screen, or `null` for today. If the stop no longer exists (finished, moved, undone), Today falls back to today.

## 5. Today screen changes

### 5.1 Header row (replaces spec 10 §6.1 item 1)
`‹`  date  `›` on the left; on the right the athlete name on today, or a gold **`TODAY`** pill (`data-act="day0"`, with a back icon) on any other stop.
- Arrows: 44 px tap targets, `aria-label` "Previous workout day" / "Next workout day", disabled at either end.
- The date reads `MONDAY 14 DEC` on today, `DONE · MON 14 DEC` on a past stop, `PLANNED · WED 23 DEC` on a future stop.
- Swipe left on Today = next stop, swipe right = previous (70 px horizontal, < 50 px vertical, same thresholds as the Player).
- Tapping the Today tab in the dock always returns to today.

### 5.2 Past stop (`done`)
The spec 10 workout card for that session as it was run: eyebrow `DONE`, ticks on every group, gold button `REVIEW` (opens the Player in review, as now).
No context line and no "Next:" line. The ribbon shows that session's week.

### 5.3 Future stop (`plan`)
The workout card as the engine plans it **for that day** (`runDef` at the day's placed ceiling), with:
- eyebrow `PLANNED` and, under the minutes, the ash line `Planned for <weekday> · dates move with games and missed days`.
- **No gold button.** The footer holds one secondary button (`cta-2`):
  - `DO IT TODAY` when the session belongs to the current program week, or to the next one once every workout of the current week is done
    (`canStartEarly`; progression stays earned, weeks are not skipped; starting a next-week workout moves the program on through `advanceTo`);
  - otherwise no button and the line `Opens in Week n` (or `Opens in Phase 2`).
  - On a game day (`allowance(today()).lc === "NONE"`) the button is replaced by `Game day today · no training`.
  - **One workout a day:** when a workout is due today, started today or finished today (`dayBusy`), the line `One workout a day · today's comes first`.
- An owed jump test (`carryTest`) shows on the first planned FULL workout only, not on every preview.

### 5.4 Start early (owner: "allow them to override any safety scaling")
`DO IT TODAY` compares today's ceiling for the session (`ceilOf(sid, true, true)`) with its full version (`idealOf(sid)`):
- **Same or higher:** starts the workout (existing `begin` action).
- **Lower** (today is a lighter day: game tomorrow, after a game, practice, density cap…): opens the **Start early** sheet:
  `Today is a lighter day` · the reason (`allowance(today()).why`) and the version the engine picked · two buttons
  `Lighter version` (starts as scaled) and `Full session` (calls `overrideSession(sid)`, then starts). The full choice is an override: it is
  written to `S.overrideLog`, shows ⚠ on the Plan season map and in Me → History, exactly like "Do full session anyway".
  Line under the buttons: `Full is logged. Pain checks, the growth deload, tests and Max Touch gates still apply.`

- **Workout yesterday** (48 h spacing, spec 02 §6.10): the same sheet titled `Workout yesterday`, buttons `Not today` / `Full session`; Full logs an
  override with rule `SPACING`.

**What the override covers:** every load-management scale-down (spec 04 §4.4). **What it does not:** the rules CLAUDE.md §5 and §3 list as never
overridable: Pain Red, the pain check before jump drills, the growth deload, and the gates on tests and Max Touch; game days stay
no-training days (spec 04 §4.4: an override never applies on a game day). These protect a growing 12-year-old's tendons and growth plates and
are safety invariants, not load scaling. Changing them needs its own spec decision (see D3).

### 5.5 What doesn't change
The today stop is spec 10 §6 as built (rest card, game card, Holds, week done, `Next up` link, context line). On the rest and game cards the
`Next workout` card becomes a button that steps to that stop (`data-act="day" data-k="1"`).

### 5.6 Where `ui.day` is set and cleared
- `open` (Week detail, Day-by-day, History): an unfinished workout planned after today opens as its planned stop; one finished before today opens
  as its past stop; anything else keeps `ui.focus` as before. So a future workout never appears as "Today" with a gold `LET'S GO`.
- Cleared by the Today tab, the `TODAY` pill, `begin`, `nextweek` and `season`.

## 6. Implementation

1. `dayStops()` pure function + `ui.day` + `dayView()` (resolves `ui.day` to a stop index, falls back to today), exported on `window.__dunk`.
2. Header row with arrows and the `TODAY` pill; `day` / `day0` actions; dock Today resets `ui.day`; swipe on `.td`.
3. Past and future stop rendering in `viewHome` (`workoutHTML` gains a mode: `today` | `done` | `plan`).
4. `DO IT TODAY`, the Start early sheet (`ui.sheet.type = "early"`), `earlygo` action (full → `overrideSession` → begin).
5. CSS block `/* spec11 day stepper */` in `styles.css` with existing tokens; `sw.js` VERSION bump.
6. Docs: spec 10 note, CLAUDE.md §7 + specs table, `specs/README.md`, ARCHITECTURE.md.

## 7. Tests and checks

**Engine tests**
- Fresh athlete, nothing done: `at === 0`, no past stops, future stops in `rollPlan()` order, all `eff > today`.
- W1 Mon done 3 days ago, today a rest day: one past stop (`P1-W1-Mon`), today stop, future stops start with the next workout.
- A session due today is not repeated as a future stop; a session done today shown on the today card is not a past stop.
- Start early on a lighter day: `overrideSession` logs `{ from: <scaled>, to: "FULL" }` and `ceilOf` becomes `FULL`; Red pain still locks jump steps
  (`exInfo(...).lock === "red"`) after the override; game day: no override.
- Startable rule: current-week future session → startable; a later-week session → not.

**Screen checks** (390×844): Today shows `‹ ›`; `›` moves to a planned workout with no gold button and the `TODAY` pill; `TODAY` returns; dock Today
returns; `‹` reaches a done workout with `REVIEW`; no vertical scroll on past/future stops; `DO IT TODAY` with a game tomorrow opens the
Start early sheet, `Full session` logs an override and opens the Player; offline still works.

## 8. Build record (19 Dec 2026)

Built as written. Plan review (fresh reviewer agent, before coding finished) added §5.3 one-workout-a-day, the owed-test rule, the spacing sheet,
§5.6 and the Holds/rest-day stop rules; all are in the text above.
- Residual noted by the review: an early start reads today's allowance, so a Max Touch session started early is gated by today's rules
  (Stage 5, Pain Green, no deload, FULL day, one max a week), not the original day's. Still within the gates.
- Swipe is wired with the Player's thresholds; screen checks drive the arrows, the pill, the dock and the next-workout card (no touch emulation).
- Code review (fresh reviewer agent) fixes: a workout opened today (sets, a full-session override, or a start-early begin; `startedToday()`)
  is today's workout wherever it was planned, so it can be resumed from Today and blocks a second early start; `earlyFull` never logs twice for
  one session and logs the spacing case as "Workout yesterday · 2-day gap → Full"; only Micro A of a Holds week is dropped from the stops;
  `ui.day` resets wherever `ui.focus` does (erase, athlete or track switch, import).
- Checks: `node tools/run-tests.js`, `node tools/screens.js` (`dayChecks`).

## 9. Decisions

| # | Question | Status |
|---|---|---|
| D1 | Stops are workout days (rest days skipped), today always a stop | **Made** (owner, 19 Dec 2026) |
| D2 | Future workouts can be started today, and the athlete can override the lighter version | **Made** (owner, 19 Dec 2026: "An athlete knows their body best.") Logged as an override. |
| D3 | The owner asked to override "any safety scaling". Pain Red, the pre-jump pain check, the growth deload, test/Max Touch gates and game-day no-training stay non-overridable (CLAUDE.md §5 invariants, spec 04 §4.4). | **Made** (Claude's call, flagged to the owner). Reversing it needs an explicit owner decision recorded here and in CLAUDE.md §3/§5. |
| D4 | Start early only within the current program week (or the next once the week is done), matching Week detail | **Made** (Claude's call: progression is earned, never scheduled). |
