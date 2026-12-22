# 11 · Today Day Stepper: Look Back, Look Ahead, Start Any Day

**Status:** Approved by the owner 19 Dec 2026 (design and the start-early question answered in chat; "Do not ask me to approve. Just get it done."). · built 19 Dec 2026
**Amends:** spec 10 §6.1 item 1 (header row) and §6.2 (day states); CLAUDE.md §7 (Today).

> **Amended by spec 15 (22 Dec 2026, implemented): open workouts.** Any day's workout starts from its stop, in full. The Start early sheet, the override and its log, one workout a day and the current-week limit are gone. See `15_open_workouts.md`.

---

## 1. Why (owner, 19 Dec 2026)

> "I want the ability to flexibly view 'Previous Workout Days' and 'Next Workout day'."
> "The 'REST' day is good, but is annoying if I want to simply check ahead or go backwards."
> "If I'm previewing future workout days or viewing past exercise days, there must be a simple method to 'Go back to TODAY'."
> Start early: "allow user to just start that exercise early […]. An athlete knows their body best."

Today keeps its job (spec 10: gear, moves, minutes, one button). This spec adds a way to step through the other workout days
without leaving Today, and to start an upcoming workout today.

## 2. Goals, non-goals, anti-goals

**Goals**
1. From Today, step to the previous and next **workout day** in one tap or swipe. Rest days are skipped; today is always a stop.
2. A past workout shows what was done (`REVIEW`). A future workout shows gear, moves and minutes as planned for that day.
3. Any future workout can be started today, in full.
4. Whenever the screen shows a day other than today, one tap returns to today.

**Non-goals**
- No change to program content, the scheduling engine's placement, the Player, Plan, Week detail, saved data or localStorage keys.
  Which day is on screen lives in `ui` (memory only), so a fresh app open always starts on today.
- No editing of days from Today (moving stays in the Day-by-day schedule and Week detail).

**Anti-goals**
- A preview looks like today's workout and gets started by accident.
- Stepping hides the way back to today.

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
- **One gold button**, `LET'S GO`, on every planned day (spec 15); each listed exercise starts the workout there.
- An owed jump test (`carryTest`) shows on the first planned workout only, not on every preview.

### 5.4 Start early
Retired by spec 15: starting a planned day is the normal `LET'S GO`, with no sheet, limit or log.

### 5.5 What doesn't change
The today stop is spec 10 §6 as built (rest card, game card, Holds, week done, `Next up` link, context line). On the rest and game cards the
`Next workout` card becomes a button that steps to that stop (`data-act="day" data-k="1"`).

### 5.6 Where `ui.day` is set and cleared
- `open` (Week detail, Day-by-day, History): an unfinished workout planned after today opens as its planned stop; one finished before today opens
  as its past stop; anything else keeps `ui.focus` as before. 
- Cleared by the Today tab, the `TODAY` pill, `begin`, `nextweek` and `season`.

## 6. Implementation

1. `dayStops()` pure function + `ui.day` + `dayView()` (resolves `ui.day` to a stop index, falls back to today), exported on `window.__dunk`.
2. Header row with arrows and the `TODAY` pill; `day` / `day0` actions; dock Today resets `ui.day`; swipe on `.td`.
3. Past and future stop rendering in `viewHome` (`workoutHTML` gains a mode: `today` | `done` | `plan`).
4. `LET'S GO` on planned stops (`begin`).
5. CSS block `/* spec11 day stepper */` in `styles.css` with existing tokens; `sw.js` VERSION bump.
6. Docs: spec 10 note, CLAUDE.md §7 + specs table, `specs/README.md`, ARCHITECTURE.md.

## 7. Tests and checks

**Engine tests**
- Fresh athlete, nothing done: `at === 0`, no past stops, future stops in `rollPlan()` order, all `eff > today`.
- W1 Mon done 3 days ago, today a rest day: one past stop (`P1-W1-Mon`), today stop, future stops start with the next workout.
- A session due today is not repeated as a future stop; a session done today shown on the today card is not a past stop.
- Every planned session is startable.

**Screen checks** (390×844): Today shows `‹ ›`; `›` moves to a planned workout with `LET'S GO` and the `TODAY` pill; `TODAY` returns; dock Today
returns; `‹` reaches a done workout with `REVIEW`; no vertical scroll on past/future stops; `LET'S GO` with a game tomorrow opens the Player; offline still works.

## 8. Build record (19 Dec 2026)

Built as written, then simplified by spec 15.
- Swipe is wired with the Player's thresholds; screen checks drive the arrows, the pill, the dock and the next-workout card (no touch emulation).
- A workout opened today (`startedToday()`) is today's workout wherever it was planned, so it can be resumed from Today;
  `ui.day` resets wherever `ui.focus` does (erase, athlete or track switch, import).
- Checks: `node tools/run-tests.js`, `node tools/screens.js` (`dayChecks`).

## 9. Decisions

| # | Question | Status |
|---|---|---|
| D1 | Stops are workout days (rest days skipped), today always a stop | **Made** (owner, 19 Dec 2026) |
| D2 | Future workouts can be started today | **Made** (owner, 19 Dec 2026: "An athlete knows their body best.") |
| D3, D4 | Rules that still held after an override; current week only | **Reversed** by the owner, 22 Dec 2026 (spec 15 D1). |
