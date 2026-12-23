# Workout Checklists · Plan

**Spec:** `specs/17_workout_checklists.md` (approved 23 Dec 2026). Built inline, test first.

**Rules that hold throughout:** session ids, `o` codes and localStorage keys unchanged; nothing locks a workout (spec 15);
Today fits 390×844 with one gold button; cues < 60 characters; offline.

**New state (inside the state JSON):** `warm = {sid, d, on: [0|1…], ok}` (the warm-up being ticked) ·
`pos = {sid, o, rest, tot}` (open exercise, rest end time in ms, rest length in s). Both are `null` when unused.

- [x] 1. **Start.** `data.js`: `WARMUP`, adult `title`/`sub` in `pf.adult` (Weeks 1, 4 and 8). `app.js`: `localDef()` behind `defOf`/`weekSessions`,
      `wuMins(sid)` (0 for Holds), `warmList()`, warm-up row on Today, warm-up step in the Player.
- [x] 2. **Do.** `exInfo().label` as the Player heading, pair line, `Next: …` toast, `kgFor()` saved on Complete, `savePos()` and resume,
      numbered test form, result card that stays, `Next: … · day` on the finish screen.
- [x] 3. **Track.** `MARKS`, `roadModel()` / `roadHTML()` on top of Plan, `liftsCard()` (history out of Me), `Sets done so far`.
- [x] 4. Tests: `engine.test.html` "spec 17"; `tools/screens.js` `checklistChecks` at 390×844 and 344×882.
- [x] 5. Docs, `sw.js` VERSION, screenshots, `ux-tester` run on T1–T9, pull request.

**Watch for:** a first test skipped or taken late · a season started early · weights typed, cleared or never entered · leaving during a rest ·
a warm-up left half done and reopened the next day.
