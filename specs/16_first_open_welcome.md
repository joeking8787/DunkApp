# 16 · First Open: Welcome, Setup, First Look

> **Amended by spec 19 (23 Dec 2026): milestones and Record Max Jump.** The third workout on Welcome is now called Record Max Jump. See `19_milestones_and_record_max_jump.md`.

**Status:** Built 23 Dec 2026 on the owner's request ("Create a design, technical spec build and then execute a DunkApp first time opening new user welcome screen with similar flow as the example images"). The decisions in §9 are Claude's calls; the owner reviews them in the pull request.
**Amends:** spec 14 §5.9 (setup sheet becomes a full screen), spec 02 §6.10 D25 (weekly games and practices can also be set at first open), spec 10 §6 (one new Today state), spec 05 §6 (two hero images).
**Amended by:** spec 18 (Welcome and Setup images are the owner's artwork; `hero_setup.jpg` and `tools/hero-art.py` are retired).
**Reference:** three screenshots of the owner's "Next Play" app: Welcome → Parent Setup → Today. This spec takes the flow and the structure, not the look: Dunk Plan stays black and gold (spec 05).

## 1. Why

Today a new athlete lands on a bottom sheet with four questions on top of a workout they have never seen explained. Nothing says what the program is, how a week goes, how a workout works, or where their data goes.

## 2. Goals and non-goals

**Goals**
1. In one scroll, a 13-year-old knows: what this is, what week 1 looks like, how a workout runs.
2. From first open to Today in three taps: `Get started` → `Skip` (or name + `Start`) → Today.
3. When Week 1 starts later, Today shows the first workout to look at instead of a rest day.

**Non-goals:** no account, no coach marks or tour, no notifications, no new program content, no new localStorage keys or state fields, no change to session ids. No faith, mood or parent-PIN content from the reference app.

## 3. Flow

| # | Screen | Leaves by |
|---|---|---|
| 1 | **Welcome** (§4) | `Get started` → 2 |
| 2 | **Set up your plan** (§5) | `Start` or `Skip. Use the defaults.` → 3 · `‹` → 1 |
| 3 | **Today** (§6) | the app as normal |

- Shown when the saved state is not `started`: first open, and after *Erase all data*. An athlete with a saved plan never sees it.
- Closing the app before Start shows it again next time. Answers are not saved until Start.
- The dock is hidden on screens 1 and 2.

## 4. Welcome

Top to bottom, one gold button (spec 14 §2):

1. **Hero image** (`img/hero_welcome.jpg`): an athlete dunking in front of a large low sun, fading to ink. Over the fade: `WELCOME TO DUNK PLAN`, then "Three workouts a week, about 20 minutes each. The goal: a 10 ft rim."
2. **Bold line:** "You don't need to dunk yet. Start at your level."
3. **Your first week**, a vertical timeline. Titles and lines come from Week 1 in `data.js`, so they can't drift from the program:
   - `Landing Day` · Workout 1 · its `sub`
   - `Run-Up Day` · Workout 2 · its `sub`
   - basketball icon, dotted line: `You play` · "Games and practices. Your workouts are planned around them."
   - `Record Max Jump` · Workout 3 · its `sub`
4. **Card "In every workout":** `Watch · Do it · Next`. "Each exercise has a short video. Do a set, then tap the gold button. The rest timer starts by itself."
5. **Lock line:** "No account. Your name, workouts and jump results stay on this phone."
6. **Pinned bar:** `GET STARTED`. Always on screen, so nobody has to scroll to go on.

## 5. Set up your plan

Hero image (`img/hero_setup.jpg`, an athlete dribbling toward a hoop), a back button, eyebrow `ABOUT YOU · 1 MIN`, title `SET UP YOUR PLAN`. Then:

| Field | Control | Default |
|---|---|---|
| First name | text, max 20 | empty; needed for `Start` |
| Who's training? | Youth (growing) · Adult / Masters | Youth |
| Your gear | Basic · Advanced, with what each needs | Basic |
| When does Week 1 start? | This week · Next week | This week |
| Practice days (optional) | Mon–Sun chips, any number | none |
| Game days (optional) | Mon–Sun chips, any number | none |

- Under the chips: "Workouts are planned around these. Change them any time in Me."
- Selected = outline (spec 14 §2). Chips are at least 44 px tall and carry `aria-pressed`.
- `START` is the one gold button. With no name, "Enter your first name" shows under the field, which gets focus.
- `Skip. Use the defaults.` ignores whatever was tapped and starts with the table's defaults under the name "Athlete" (rename in Me).
- **Name already saved on this device:** `Start` opens that plan. Profile, games and practices change only if they were tapped here. If gear wasn't tapped, a plan saved on just one gear track opens on that track.

## 6. Today before the first workout

New state `first` in `todayState()`: nothing has ever been logged and the first workout is planned for a later day. Before, this said "Rest day".

- Line under the title: "First workout in 5 days. Here's a look while you wait." (`tomorrow` for 1 day.)
- Below it, the full first workout, as on any planned day (spec 11 §5.3). `LET'S GO` works: nothing is locked (spec 15).
- A game today still shows Game day.
- `›` steps to workout 2: the first workout is not listed twice.

## 7. Technical design

- **View:** `ui.view = "welcome"` with `ui.wel = { step: 1|2, name, track, profile, start, games, practices }` in memory. `track`, `profile`, `games`, `practices` are `null` until tapped, which is how §5's "only if tapped" works. `render()` draws `viewWelcome()` in `#main`; `body.is-wel` removes the page padding and hides the dock and court lines.
- **Actions:** `welnext`, `welback`, `welprof`, `weltrack`, `welstart`, `welday` (`data-k` = `games`|`practices`), `start`, `welskip`. Typing a name does not redraw the screen.
- **Finish:** `applyProfile(name, track, weekStart, profile, {games, practices})`. Games and practices go into the existing `settings` arrays (Mon–Sun order).
- **`firstLook(it)`:** true when no session has `done` or any set, and `it.eff > today`. `todayShown()` treats `first` like `workout`.
- **Art:** two JPEGs, 1200 px wide, ≤ 120 KB each, built by `tools/hero-art.py` from the existing figures in `img/sheet_4.jpeg`. Added to `sw.js` `FILES`; `VERSION` bumped. If an image is missing, the ink background and the text still work.
- **CSS:** one block `/* spec16 */` using existing tokens. Same 448 px column as the rest of the app, so the Fold's inner screen shows a centred column as in the reference.

## 8. Tests

- `engine.test.html` "spec 16": `firstLook` true for a fresh plan that starts next week, false today, false once a set is logged; game day wins; the first workout appears once in `dayStops()`.
- `tools/screens.js` `welcomeChecks` at 390×844 and 344×882: Welcome first with no dock and one gold button in view; timeline titles = Week 1 in data; back keeps the name; `Start` without a name stays; chosen games and practices are saved; Skip uses the defaults; next-week start shows the countdown; a returning athlete skips Welcome and keeps their settings; no sideways scroll; works offline.

## 9. Decisions

| # | Decision | Why |
|---|---|---|
| D1 | Same flow as the reference, in Dunk Plan's black and gold | One visual system per app (spec 05) |
| D2 | The timeline shows Week 1, not a day | This program runs three workouts a week, not a daily habit |
| D3 | No parent screen or PIN | Nothing here is locked or private from anyone (spec 15) |
| D4 | Skip is allowed, under the name "Athlete" | Looking around should not need typing |
| D5 | Gear defaults to Basic | It needs the least equipment; one tap changes it |
| D6 | Practice and game days are asked here, optional | They move the suggested dates from day one |
