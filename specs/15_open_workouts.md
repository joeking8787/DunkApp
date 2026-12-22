# 15 · Open Workouts: Start Anything, Any Day, Nothing Locked

**Status:** Approved (owner's request, 22 Dec 2026) · implemented 22 Dec 2026
**Amends:** specs 00, 02–05, 07–14 and CLAUDE.md. Where an older spec describes a pain check, a lock, a load cut-back or an override, this spec wins.

## 1. Why (owner, 22 Dec 2026)

> "Override any safety checks, and change the UX so that the User is able to click on any exercise and start the workout."
> "Simply click 'next' during a workout to get to the next one without the Rest ever blocking them."
> "Any icon or word that describes a workout, especially from the Planning page should immediately take the User to that days workout, even if its in the future."
> "The user can execute any workout even if its out of chronological order. The workouts are NEVER to be locked."

## 2. Goals and non-goals

**Goals:** any workout starts in at most two taps from where it is named; any exercise can be the first one; `Next` always works.
**Non-goals:** no change to exercises, sets or loads, session ids, localStorage keys, offline use or the video register.

## 3. Every workout, in full, any day

1. Every session runs as written on every day: game day, the day after a game, practice day, two workouts in one day, any week, any phase, any order.
2. **Removed:** the pain check and its Green / Amber / Red levels, the extra holds, the growth cut-back, the heel and Achilles rules, the single-leg cap,
   light-day versions, the lock on the jump test, the conditions on Max Touch (Stage 5, pain, growth, full day, games that week),
   the override sheet and its log, the Start early sheet, one workout a day, the 2-day gap warning, and locked weeks.
3. **The scheduling engine only suggests dates** around games and practices. It never changes or refuses a workout.
4. **Kept as program design. None of it stops a workout from being opened, done or finished:**
   - speed stages and the top stage per week: they set the approach the drill describes;
   - Max Touch is the Wk 7+ / every-2nd-season-week version of Approach Jump, once a week; otherwise the same drill runs at ~85%;
   - youth and adult doses (sets, box height, calf work), shown as *Modify · Youth* / *Modify · Adult*;
   - the height tracker (youth), as a log only.
5. **Order and the plan:** starting the week right after a finished one moves the plan on. Any other out-of-order workout is logged and leaves the plan's week where it is.
6. Old saves may hold `pain`, `force` and `overrideLog`. They are kept in the JSON and never read. A workout logged as a lighter version before this spec still reviews as it was run.

## 4. Open anything, tap any exercise

| Tap | Result |
|---|---|
| An exercise on Today (or on any previewed day) | The workout starts on that exercise |
| `‹ ›` to a planned day → `LET'S GO` | That workout starts |
| Plan: a workout in a week row, a day or star on the season map, the Dunk gap / test tile | That day's workout |
| Week detail: a workout row, the goal line | That day's workout |
| Me → History row | That workout |
| Video page: `START · <workout>`, or a row under "In your program" | That workout on that exercise, or that day's workout |
| `⋯` in a workout | List of all its exercises; tap one to go to it |

## 5. Next, and rest

1. `Next` sits beside the main button on every exercise and always goes to the next exercise, with sets left, during a rest or during a hold. On the last one it reads `Finish`.
2. Rest starts by itself and never changes the main button: it stays `Complete Set n+1` / `Next exercise`. `Skip` sits in the timer strip with −15 and +15.
3. The clean-rep question never blocks `Next`.
4. Leaving a workout with sets open is fine. The finish screen says "Workout ended" and the workout can be resumed.

## 6. Tests

- `engine.test.html`, "spec 15": every session opens in full with old pain, growth and game-day data in the save, and out of order; `Next` during rest; `begin(sid, j)` starts on exercise `j`.
- `tools/screens.js` `openChecks`: Today exercise, Plan day, week row, History and video page each reach the right workout.

## 7. Decisions

| # | Decision | Status |
|---|---|---|
| D1 | All safety checks go, for both profiles (reverses spec 04 §4.4 and spec 11 D3) | **Made** (owner, 22 Dec 2026) |
| D2 | The engine stays as a date planner only | **Made** (Claude's call: games and practices still need a plan) |
| D3 | Max Touch frequency and weekly speed stages stay as program content | **Made** (Claude's call: they pick the version of a drill and lock nothing) |
| D4 | Out-of-order workouts do not move the plan's week | **Made** (Claude's call: trying a Week 6 workout should not skip Weeks 2–5) |
