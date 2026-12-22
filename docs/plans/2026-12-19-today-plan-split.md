# Today vs Plan Split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split the app into **Today** (gear, moves, minutes, one button) and **Plan** (active program → blocks → weeks → workouts), with a **Me** tab for games, height and settings, as specified in spec 10.

**Architecture:** Pure model functions (`exType`, `gearList`, `todayGroups`, `ribbonModel`, `todayLine`, `todayState`) are added to the `app.js` IIFE and exported on `window.__dunk`. The existing views are rewritten to render from them: `viewHome` → Today, `viewProgram` → Plan, new `viewPlanWeek` replaces `weekSheet`, `viewSettings` → Me. The engine, state, Player and Library are untouched.

**Tech Stack:** Plain HTML/CSS/JS (classic scripts, one IIFE in `app.js`), browser test pages in `tests/`, Node + the pre-installed Playwright for the headless runner and screen checks.

**Spec:** `specs/10_today_plan_split.md` (approved 19 Dec 2026). Mockups: https://claude.ai/artifact/NRtavwzNkquuAGrfkDVdmd

## Global Constraints

- No build tools, no modules, no CDNs, no network fonts, no fetch/XHR, no analytics (CLAUDE.md §5).
- No new localStorage keys and no new state fields. `ui.wk` is UI-only (not saved).
- Session IDs never renamed. `ui.view` keys `home`, `program`, `plan`, `settings`, `library`, `libent`, `player` keep their names; new key `planweek`.
- Safety unchanged: pain check auto-opens before any `c > 0` exercise; Amber −50% contacts; Red locks jumps; growth deload −35%; tests and Max Touch gated; every override logged in `S.overrideLog`; nothing in CLAUDE.md §5's "never overridable" list becomes overridable.
- Cues (`q`) under 60 characters; every `DEMO_MATCH` id resolves (existing data tests keep passing).
- Every utility class used in `app.js` strings lives in `styles.css`. New CSS goes in one block headed `/* spec10 Today · Plan · Me */`, using existing tokens only (ink `#050505`, glass `rgba(255,255,255,.045)`, trim `rgba(201,162,74,.30)`, gold `#C9A24A`, gold-hi `#E6C36A`, bone `#F4F1EA`, ash `#9C978C`, pain green/amber/red always with words).
- Type: Barlow Condensed 700–800 uppercase for headings/numbers, Inter 400–600 body (already self-hosted).
- Inline stroke SVG icons in `ICONS`, no emoji. Touch targets ≥ 44 px.
- Today at 390×844: no vertical scroll, exactly one gold primary button.
- `sw.js` `VERSION` bumped in the last task (cached files change).
- Commits: one per task, message prefix `spec10 §x:`, ending with the session's attribution lines.

## Review Focus

1. **Longest Today:** adult · Advanced · Phase 2 Micro A with a scaled-session line, 4 gear chips and 4 groups must still fit 390×844 with no scroll. → screen check in Task 3.
2. **Focused session from Week view:** tapping a not-yet-due workout on Week detail must show that workout on Today (via `ui.focus`), not the rest-day card. → screen check in Task 6.
3. **Moved test:** a session carrying an owed test (`carryTest`, +8 min) must list a `Jump test` group and its minutes must still add up. → engine test in Task 1.
4. **Bodyweight mode:** switching an exercise to BW in the Player changes Today's gear chips (dumbbell drops out). → engine test in Task 1.
5. **Phase 2:** after `switchToSeason`, the ribbon says `PHASE 2 · IN-SEASON`, Plan's active card is Phase 2 and Phase 1 shows as completed. → engine test in Task 1 (ribbon) and screen check in Task 5.

---

### Task 1: Headless test runner and Today model functions (spec 10 §6.3–6.4, §6.1 ribbon)

**Files:**
- Create: `tools/run-tests.js`
- Modify: `data.js` (add `TODAY_N`, `EQ_SHORT`, `TODAY_GROUP` after `EQ`)
- Modify: `app.js` (helpers near `exInfo`; refactor `scaleSession` warm-up and `libIndex` type rule to use them; add exports)
- Test: `tests/engine.test.html`, `tests/data.test.html`

**Interfaces:**
- Produces (exported on `window.__dunk`):
  - `WU() -> number` (6 youth, 9 adult; replaces the literal in `scaleSession`)
  - `exType(ex) -> "Test" | "Jump" | "Hold" | "Strength"` (row rule: `ex.test` → Test; `ex.c > 0` → Jump; `ex.u === "sec"` → Hold; else Strength). `libIndex` uses it for its `test`/`jump` checks.
  - `todayName(name) -> string` (`TODAY_N[name] || shortN(name)`)
  - `gearList(sid, def, track) -> string[]` (`track` defaults to `P.track`; `def` defaults to `runDef(sid)`)
  - `todayGroups(sid, def) -> Array<{ type, label, names: string[], mins: number, done: boolean, lock: boolean }>`
  - `ribbonModel(it) -> { eyebrow: string, line: string, dots: Array<"done"|"today"|"todo">, count: string }` (`it` = an item from `homeSession()` / `curItems()`)
- Data: `TODAY_N` (name → ≤ 16-char label), `EQ_SHORT` (`{ step: "Step", ball: "Ball" }`, others fall back to `EQ`), `TODAY_GROUP = { Test: "Jump test", Jump: "Jumps", Strength: "Strength", Hold: "Holds" }`.

- [ ] **Step 1: Write the runner**

`tools/run-tests.js`: starts `python3 -m http.server 8765` in the repo root (child process, killed at exit), opens `tests/engine.test.html?test` and `tests/data.test.html?test` in Playwright Chromium, waits for `window.__result`, prints `engine <pass> passed, <fail> failed` and each `.bad` line, exits 1 if any fail.

- [ ] **Step 2: Run it on the untouched code**

Run: `node tools/run-tests.js`
Expected: `engine 278 passed, 0 failed` and `data 39 passed, 0 failed`.

- [ ] **Step 3: Write the failing engine tests** (in `tests/engine.test.html`, before the summary lines; the test page runs on the Advanced track, youth profile)

```js
/* ---- spec10 §6.3–6.4 Today model ---- */
fresh({ started: true });
const BMON = DATA_BASIC.sessions.find((s) => s.key === "P1-W1-Mon");
t("gearList Basic Mon", JSON.stringify(D.gearList("P1-W1-Mon", BMON, "basic")) === JSON.stringify(["Dumbbell 6–10 kg", "Step", "Wall"]), D.gearList("P1-W1-Mon", BMON, "basic"));
t("gearList Advanced Mon: kettlebell first", D.gearList("P1-W1-Mon")[0] === "Kettlebell 12–16 kg", D.gearList("P1-W1-Mon"));
const gm = D.todayGroups("P1-W1-Mon");
t("groups Mon: Jumps, Strength, Holds", gm.map((g) => g.label).join() === "Jumps,Strength,Holds", gm.map((g) => g.label));
t("groups Mon: names", JSON.stringify(gm.map((g) => g.names)) === JSON.stringify([["Approach Jump", "Pogo Hops"], ["Goblet Squat", "Step-Down"], ["Wall Sit", "Calf Hold"]]), gm.map((g) => g.names));
t("groups Mon: minutes = session − warm-up, none 0", gm.reduce((a, g) => a + g.mins, 0) === D.runDef("P1-W1-Mon").mins - D.WU() && gm.every((g) => g.mins >= 1));
const gf = D.todayGroups("P1-W1-Fri");
t("groups Fri: Jumps first, Jump test present", gf[0].label === "Jumps" && gf.some((g) => g.label === "Jump test"), gf.map((g) => g.label));
t("groups ≤ 4 rows for every Phase 1 session", DATA.sessions.filter((s) => s.phase === "Phase 1").every((s) => D.todayGroups(s.key).length <= 4));
// scaled session (spec 10 §11): with a game tomorrow the groups follow runDef
fresh({ started: true, settings: Object.assign(D.defState().settings, { gameDates: [D.addDays(D.today(), 1)] }) });
const gs = D.todayGroups("P1-W1-Mon");
t("scaled: minutes follow runDef", gs.reduce((a, g) => a + g.mins, 0) === D.runDef("P1-W1-Mon").mins - D.WU());
fresh({ started: true, pain: { "P1-W1-Mon": { v: 6, d: D.today() } } });
t("Red pain: jump group locked", D.todayGroups("P1-W1-Mon")[0].lock === true);
// Review Focus 3: moved test (same fixture as the existing carryTest tests: W1F done with no test → owed, rides on W2M)
fresh({ done: { "P1-W1-Fri": D.today() } });
const gw = D.todayGroups("P1-W2-Mon");
t("moved test: Jump test group on W2 Mon", gw.some((g) => g.label === "Jump test"), gw.map((g) => g.label));
t("moved test: minutes still add up", gw.reduce((a, g) => a + g.mins, 0) === D.runDef("P1-W2-Mon").mins - D.WU());
// Review Focus 4: bodyweight mode drops the kettlebell (S.bw is keyed by bwKey(sid, o); export bwKey)
fresh({ started: true, bw: { [D.bwKey("P1-W1-Mon", "3A")]: true } });
t("BW Goblet Squat: no kettlebell chip", !D.gearList("P1-W1-Mon").some((x) => /Kettlebell/.test(x)), D.gearList("P1-W1-Mon"));
// Review Focus 5: Phase 2 ribbon
fresh({ started: true }); D.switchToSeason();
t("Phase 2 ribbon", D.ribbonModel(D.curItems()[0]).eyebrow === "PHASE 2 · IN-SEASON", D.ribbonModel(D.curItems()[0]));
// Phase 1 ribbon
fresh({ started: true });
const rb = D.ribbonModel(D.curItems()[0]);
t("Phase 1 ribbon", rb.eyebrow === "PHASE 1 · PRE-SEASON" && rb.line === "Week 1: Walk-In Jumps" && rb.dots.length === 3 && rb.count === "1 of 3", rb);
```

Add `curItems`, `today`, `addDays` and `bwKey` to the exports alongside the new functions. If the `fresh({ done: … })` fixture doesn't make `P1-W2-Mon` the carrying session on the test date, copy the exact fixture from the existing `carryTest` tests (around line 318) instead; the assertions stay as written.

- [ ] **Step 4: Write the failing data test** (in `tests/data.test.html`)

`t("spec10: every exercise has a Today label ≤ 16 chars", probs)` over every `n` in `DATA`, `DATA_BASIC`, `BW_MAP`, `HOLDS.ex` and `MONTHLY_EX`, using `D.todayName(n).length > 16` as the problem.

- [ ] **Step 5: Run to verify the new tests fail**

Run: `node tools/run-tests.js`
Expected: FAIL lines for the spec10 tests (`D.gearList is not a function` and the like); the 278 + 39 old tests still pass.

- [ ] **Step 6: Add the data maps to `data.js`**

Starting `TODAY_N` values (the data test finds any you miss): `Slow Eccentric Step-Down (15-20 cm)` → `Step-Down`, `Bent-Knee Single-Leg Calf Isometric` → `Calf Hold`, `Approach Jump with Ball` → `Ball Jump`, `Jump-and-Reach Test` → `Jump Test`, `Eccentric Calf Lower` → `Calf Lower`, `Heavy Slow Calf Raise` → `Calf Raise`, `Pallof Press Isometric Hold` → `Pallof Hold`, `1-Foot Approach Jump` → `1-Foot Jump`, `1-Foot Gather Layup Jump` → `Layup Jump`, `Single-Leg Lateral Bound to Stick` → `Side Bound`, `Explosive Broad Jump to Stick` → `Broad Jump`, `Single-Leg Bodyweight Good Morning` → `Good Morning`, `Tall-Kneeling Press-Out` → `Press-Out`, `Glute Bridge March` → `Bridge March`.

- [ ] **Step 7: Implement the functions in `app.js`**

- `gearList`: walk `def.ex` in order → `exInfo(sid, ex)` (skip `skip` rows) → the `LIB` entry for the row: in bodyweight mode (`i.e.bwd`) use `LIB[i.e.bwd.n]` when the swap has its own name, else no gear (an unnamed swap keeps the original name, whose entry still lists the dumbbell); otherwise `LIB[i.e.n]`; resolve `eq` objects by `track`; keep first occurrence of each key; label = `EQ_SHORT[k] || EQ[k]`; for `db`/`kb` append ` ` + the first row's `l` with `-` → `–` + ` kg` when `l` has a digit. Missing `LIB` entry → no gear from that row.
- `todayGroups`: group run rows by `exType(i.e)`, ordered by first appearance; names via `todayName`, de-duplicated; seconds per group = Σ `estSec(i.e)`; minutes = round(total × group share) where total = `def.mins − WU()`, minimum 1, remainder (±) to the largest group; `done` = every row's sets logged (`setsOf`); `lock` = any row `lock === "red" || lock === "test"`.
- `ribbonModel`: Phase 1 → eyebrow `PHASE 1 · PRE-SEASON`, line `Week <n>: <theme>`; Phase 2 → `PHASE 2 · IN-SEASON`, line `Season week <n> · Max week` / `· Sub-max week` (`isMaxWeek`). Dots from `curItems()` for the item's week: `S.done` → done, the item's own sid → today, else todo. Count = `<index of the item + 1> of <items>`.

- [ ] **Step 8: Run to verify all pass**

Run: `node tools/run-tests.js`
Expected: `engine <278 + new> passed, 0 failed`, `data 40 passed, 0 failed`.

- [ ] **Step 9: Commit**

```bash
git add tools/run-tests.js data.js app.js tests/engine.test.html tests/data.test.html
git commit -m "spec10 §6.3–6.4: Today model (gearList, todayGroups, ribbonModel) + headless test runner"
```

---

### Task 2: Dock and routing (spec 10 §5)

**Files:**
- Modify: `app.js` (`NAV`, `ICONS`, `drawNav`, `render`, exports)
- Test: `tests/engine.test.html`

**Interfaces:**
- Consumes: nothing new.
- Produces: `NAV` = `[["home","Today","today"],["program","Plan","road"],["library","Videos","vid"],["settings","Me","me"]]`; `ICONS.today` (clock), `ICONS.me` (person); `drawNav` maps `plan` and `planweek` → `program`; `render` routes `planweek` → `viewPlanWeek()` (a stub returning `viewProgram()` until Task 6); `render` exported as `D.render`.

- [ ] **Step 1: Write the failing test**

```js
D.ui.view = "home"; D.render();
t("dock labels", [...document.querySelectorAll("#nav .nav-b span")].map((s) => s.textContent).join() === "Today,Plan,Videos,Me");
D.ui.view = "planweek"; D.ui.wk = 1; D.render();
t("planweek lights Plan", document.querySelector("#nav .nav-on span").textContent === "Plan");
```

- [ ] **Step 2: Run, verify FAIL** — `node tools/run-tests.js` → the two dock tests fail.
- [ ] **Step 3: Implement** the `NAV`/`ICONS`/`drawNav`/`render` changes above.
- [ ] **Step 4: Run, verify PASS** — `node tools/run-tests.js` → 0 failed.
- [ ] **Step 5: Commit** — `git commit -m "spec10 §5: dock Today · Plan · Videos · Me, planweek route"` (add `app.js tests/engine.test.html`).

---

### Task 3: Today screen (spec 10 §6.1–6.2)

**Files:**
- Modify: `app.js` (`viewHome`, `holdsCard`, `weekDoneHTML`; remove `goalStrip`, `qualRows`, `painPill` from Home; keep `painSheet`)
- Modify: `styles.css` (new block `/* spec10 Today · Plan · Me */`: `.td-*` classes for header, ribbon, title, gear chips, group list, CTA spacing)
- Create: `tools/screens.js`
- Test: `tests/engine.test.html`, `tools/screens.js`

**Interfaces:**
- Consumes: `gearList`, `todayGroups`, `ribbonModel`, `WU` (Task 1); `D.render` (Task 2).
- Produces: `todayState(it) -> "workout" | "rest" | "game" | "holds" | "weekdone"` (exported). `it == null` → `weekdone`; `it.holds && !S.done[it.sid]` → `holds`; `isGame(today())` and no session placed today → `game`; session's effective date after today and no `ui.focus` → `rest`; else `workout`.
  Markup hooks used by the screen checks: `.td-ribbon` (button, `data-act="tab" data-v="program"`), `.td-gear .chip`, `.td-groups li`, `.cta` (the only gold primary button).

- [ ] **Step 1: Write the failing engine tests** for `todayState`: fresh start on a Monday-week session due today → `"workout"`; all week done → `"weekdone"`; a rest day between sessions (use the existing date-shifting pattern the engine tests use for `rollPlan`) → `"rest"`; a game date today with nothing placed → `"game"`.
- [ ] **Step 2: Write `tools/screens.js`** (Playwright, 390×844, `page.clock.setFixedTime`, serves the repo like `run-tests.js`; onboard through the welcome sheet; drive state with `__dunk.setState` + `__dunk.render()` on `/index.html?test`). Checks per state, for youth·Basic and adult·Advanced:
  - `document.scrollingElement.scrollHeight <= 844` (no scroll)
  - exactly one `.cta`
  - workout state: `.td-gear .chip` texts equal `gearList(...)`; `.td-groups li` count equals `todayGroups(...).length`; title text is the session title upper-cased; button text `LET'S GO` (fresh), `KEEP GOING` (one set logged), `REVIEW` (done)
  - rest state: text `REST DAY` and `NEXT WORKOUT`
  - tapping `.td-ribbon` sets `ui.view === "program"`
  - tapping `.cta` on a jump-first session opens the pain sheet before the first jump (`#sheet` contains `Pain check`)
  - **Review Focus 1:** adult · Advanced · Phase 2 Micro A, game tomorrow (scaled) → no scroll, one `.cta`
  Prints `PASS`/`FAIL` lines, exits 1 on any fail.
- [ ] **Step 3: Run both, verify FAIL** — `node tools/run-tests.js` (todayState fails), `node tools/screens.js` (old Home fails the checks).
- [ ] **Step 4: Implement** `todayState` and the Today markup exactly as spec 10 §6.1–6.2 (copy strings verbatim from the spec: `TODAY`, `then you're done`, `GET OUT`, `WHAT YOU'LL DO`, `LET'S GO` / `KEEP GOING` / `REVIEW`, done-state line `Next: <title> · <weekday>`, `REST DAY` sentence, `NEXT WORKOUT · <WEEKDAY>`, `SEE MY PLAN`, `GAME DAY`, `No training today. Play well!`, `Moved to <weekday>` + button `MOVE DAY` (existing `move` action) when a session was due on the game day, `WEEK DONE`, `Every workout this week is finished.`, `START WEEK n+1` / `START PHASE 2 · IN-SEASON`, `Before practice only`, `Games and practices fill this week · holds only`, `Move Micro A anyway`). No context line yet (Task 4).
- [ ] **Step 5: Run both, verify PASS.**
- [ ] **Step 6: Commit** — `git commit -m "spec10 §6.1–6.2: Today screen and day states"` (add `app.js styles.css tools/screens.js tests/engine.test.html`).

---

### Task 4: Today context line and override (spec 10 §6.5–6.6)

**Files:**
- Modify: `app.js`, `styles.css`
- Test: `tests/engine.test.html`, `tools/screens.js`

**Interfaces:**
- Consumes: Task 3 Today markup.
- Produces: `todayLine(sid, def) -> null | { kind: "red"|"deload"|"scaled"|"test"|"amber"|"advisory", text: string, force: boolean }` (exported). Priority and texts exactly as spec 10 §6.5. `force` = the existing `canForce` condition from the old `viewHome`. Markup: `.td-line.td-<kind>`; when `force`, a `button.lnk[data-act="force"]` with text `Do full session anyway`.

- [ ] **Step 1: Failing engine tests:** Red pain → `kind "red"`, text `No jumping today. Tell your parent or coach.`; Red + deload → still `"red"`; deload alone → `"deload"` with text starting `Growth deload · fewer jumps until`; game tomorrow (existing `gameDates` fixture) → `"scaled"`, `force === true`; Friday test session → `"test"`, text `Test day · jump-and-reach`; Amber → `"amber"`; nothing → `null`.
- [ ] **Step 2: Failing screen check:** game-tomorrow state → `.td-line.td-scaled` visible; tap `Do full session anyway` → override sheet → Continue → `getState().overrideLog.length === 1`; Red pain state → `.td-line.td-red` visible and no `[data-act="force"]`.
- [ ] **Step 3: Run, verify FAIL.**
- [ ] **Step 4: Implement** `todayLine` and render it above the `.cta`.
- [ ] **Step 5: Run both runners, verify PASS.**
- [ ] **Step 6: Commit** — `git commit -m "spec10 §6.5–6.6: Today context line and override link"`.

---

### Task 5: Plan screen (spec 10 §7)

**Files:**
- Modify: `app.js` (`viewProgram`, `weekRow`), `styles.css`
- Test: `tests/engine.test.html`, `tools/screens.js`

**Interfaces:**
- Consumes: `phaseProgress`, `finishInfo`, `jumpSummary`, `qualMeters`, `jumpCard`, `seasonMapHTML`, `weekSessions`, `WEEKS` (existing).
- Produces: `programModel() -> { phase: "Phase 1"|"Phase 2", week: number, done: number, total: number, gap: string, finish: string, next: "Phase 2"|null, completed: "Phase 1"|null }` (exported). Week rows are `button[data-act="planwk"][data-w]` (sets `ui.view = "planweek"`, `ui.wk = w`). Markup hooks: `.pl-active`, `.pl-wk`, `.pl-next`, `.pl-track`.

- [ ] **Step 1: Failing engine tests:** fresh Phase 1 → `programModel()` gives `phase "Phase 1"`, `week 1`, `total 24`, `next "Phase 2"`, `completed null`, `gap` = `Test <weekday>` before any test; after a logged test with `appTouch` 278 → `gap === "42 cm"`; after `switchToSeason` → `phase "Phase 2"`, `next null`, `completed "Phase 1"`.
- [ ] **Step 2: Failing screen checks:** Plan shows `.pl-active` containing `PHASE 1` and `PRE-SEASON`; 8 `.pl-wk` rows; `.pl-next` containing `PHASE 2 · IN-SEASON`; no `Height tracker` or `Recovery targets` text; tapping row 1 → `ui.view === "planweek"`, `ui.wk === 1`. **Review Focus 5:** after `switchToSeason`, `.pl-active` contains `IN-SEASON` and a `COMPLETED · PHASE 1 · PRE-SEASON` card exists.
- [ ] **Step 3: Run, verify FAIL.**
- [ ] **Step 4: Implement** `programModel` and the Plan markup per spec 10 §7 (sections in order: title, active card, children, next/completed card, `HOW YOU'RE TRACKING` with `qualMeters` + `jumpCard`, link `Day-by-day schedule` → `plan` view). Week status strings: `<done>/<n> · now` (current), `<done>/<n>`, `Test` (weeks 4, 8 when not done), `Max` (week 7 when not done).
- [ ] **Step 5: Run both runners, verify PASS.**
- [ ] **Step 6: Commit** — `git commit -m "spec10 §7: Plan opens on the active program"`.

---

### Task 6: Week detail view (spec 10 §8)

**Files:**
- Modify: `app.js` (new `viewPlanWeek`, remove `weekSheet` and its `week` sheet type and `data-act="week"` handler, replace the Task 2 stub), `data.js` (`WEEKS[w].unlock`), `styles.css`
- Test: `tests/engine.test.html`, `tests/data.test.html`, `tools/screens.js`

**Interfaces:**
- Consumes: `todayGroups` (Task 1), `ui.wk` (Task 2), `ui.focus` + existing `open`/`move` actions.
- Produces: `viewPlanWeek()` reading `ui.wk`; markup hooks `.pw-back` (`data-act="tab" data-v="program"`), `.pw-row` (one per session; the current/next one has `.pw-row-on` and `data-act="focus" data-sid`), `.pw-more`. `views.viewPlanWeek` replaces `views.weekSheet` in the exports (update any engine test that called `weekSheet`).
- Data: `WEEKS[w].unlock = { t, s }` for weeks 1–8. Week 1: `{ t: "Unlock jog-in speed", s: "One clean workout: every plant ahead, landing quiet, no pain." }`. Weeks 2–8: one plain-word line pair each from that week's `lock`/`goal` (week 5 and 6 have no `lock`: use the speed stage they unlock, or omit `unlock`).

- [ ] **Step 1: Failing data test:** every `WEEKS[w].unlock`, when present, has `t` ≤ 40 chars and `s` ≤ 90 chars; week 1 has one.
- [ ] **Step 2: Failing screen checks:** Plan → row 1 → `.pw-row` count 3, each row's subline starts with its weekday (`Mon`, `Wed`, `Fri`) followed by the `todayGroups` labels joined with ` · `; `Unlock jog-in speed` visible; `.pw-more` contains `What changes` and `On court`; `.pw-back` returns to Plan. **Review Focus 2:** with Monday done and the clock on Tuesday, tap the `.pw-row-on` (Wednesday) → `ui.view === "home"` and Today shows `APPROACH DAY` with a `.cta`, not `REST DAY`.
- [ ] **Step 3: Run, verify FAIL.**
- [ ] **Step 4: Implement** `viewPlanWeek` per spec 10 §8 and the `unlock` copy.
- [ ] **Step 5: Run both runners, verify PASS.**
- [ ] **Step 6: Commit** — `git commit -m "spec10 §8: Week detail screen replaces the week sheet"`.

---

### Task 7: Me screen (spec 10 §9)

**Files:**
- Modify: `app.js` (`viewSettings`; move `heightCard`, `recoveryCard` calls here; new `gamesCard()`), `styles.css`
- Test: `tools/screens.js`

**Interfaces:**
- Consumes: `heightCard`, `recoveryCard`, `profileCard`, `whoGamesCard`, `historyCard`, existing `games` action.
- Produces: `gamesCard() -> string`: glass card, heading `Games & practices`, summary line `Games <days> · Practice <days>` from `S.settings.games` / `S.settings.practices` (`No games set` / `No practices set` when empty), button `data-act="games"` `Edit`.

- [ ] **Step 1: Failing screen checks:** Me page: heading `ME`; sections in order `Games & practices`, `Height tracker`, `Recovery targets`, then `Program position`, `History`, `Backup`; tapping `Edit` opens the games sheet; with in-season defaults the summary reads `Games Sat, Sun · Practice Wed, Fri`.
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement** the reordered `viewSettings` per spec 10 §9.
- [ ] **Step 4: Run both runners, verify PASS.**
- [ ] **Step 5: Commit** — `git commit -m "spec10 §9: Me tab with games, height and recovery"`.

---

### Task 8: Docs, cache bump and final checks (spec 10 §10 step 8, §11)

**Files:**
- Modify: `specs/05_ui_style_spec.md` (§3.1, §3.3, §3.4 headings get `· **Superseded by spec 10 (19 Dec 2026)**`), `CLAUDE.md` (§7 Home/Program Map/nav bullets → Today/Plan/Week/Me per spec 10; §4 note `tools/run-tests.js`, `tools/screens.js`), `ARCHITECTURE.md` (views list, new model functions, test runners), `specs/10_today_plan_split.md` (status line `· built <date>` + a short "Build record" section listing any deviation), `sw.js` (`VERSION` bump)
- Test: both runners, offline check

- [ ] **Step 1: Offline check in `tools/screens.js`:** load once online, then `context.setOffline(true)`, reload → Today renders with `.cta`, Plan and Me open.
- [ ] **Step 2: Run** `node tools/run-tests.js && node tools/screens.js` → all PASS.
- [ ] **Step 3: CLAUDE.md §9 checklist:** pain gate on jump drills (data test passes), Amber/deload scaling (engine tests pass), override logged and can't bypass gates (Task 4 checks), no cue ≥ 60 chars, every DEMO id resolves, works offline (Step 1).
- [ ] **Step 4: Update the docs and bump `sw.js` `VERSION`.**
- [ ] **Step 5: Commit** — `git commit -m "spec10 §10: docs, spec 05 superseded sections, sw cache bump"` (add the files above).
