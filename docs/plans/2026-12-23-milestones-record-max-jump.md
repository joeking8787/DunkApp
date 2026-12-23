# DunkApp handover: Ultimate Milestones card + "Record Max Jump"

**For:** Claude Code, working in `joeking8787/DunkApp`.
**From:** a design review of the live app (GitHub Pages, `sw.js` VERSION `2026-12-23.3`), 23 Dec 2026. Notes checked against `main` at `00fa385` (VERSION `2026-12-23.5`, after the spec 18 hero banners).
**Files on this branch:** these notes at `docs/plans/2026-12-23-milestones-record-max-jump.md`, the mockup at `docs/plans/2026-12-23-milestones-mockup.png`.
**Mockup:** `docs/plans/2026-12-23-milestones-mockup.png`. Build **version A**. Version B is an option the owner may ask for later; don't build it unless they say so.

Two small, user-visible changes, in **one pull request into `main`**. The owner reviews and merges. Don't merge it yourself.

---

## Paste-in prompt

> Read `CLAUDE.md`, then `docs/plans/2026-12-23-milestones-record-max-jump.md` and look at `docs/plans/2026-12-23-milestones-mockup.png`. Make both changes on the branch `claude/milestones-record-max-jump` (it already holds these two files): (1) move the three height goals (Touch the backboard 290 cm, Touch the rim 305 cm, Dunk 320 cm) out of the "Road to the dunk" card into their own "Ultimate Milestones" card on Plan, as in version A of the mockup; (2) rename the workout day "Test Day" to "Record Max Jump" everywhere it shows. Write a short spec 19 first (repo rule), then the code, update the tests, run `node tools/run-tests.js` and `node tools/screens.js`, bump `sw.js` VERSION, and open one PR into `main` with before/after screenshots. Don't merge.

---

## 0. Spec first (repo rule)

Add `specs/19_milestones_and_record_max_jump.md` (status "Implemented · owner reviews in PR", like spec 16). Keep it short:

- **Why:** "Week 1 of 8" beside "Touch the rim / Dunk" reads as a promise to dunk in 8 weeks. The heights are long-term goals with no date. "Test Day" reads like beta testing of the app.
- **What:** §1 Ultimate Milestones card, §2 the rename, exactly as below.
- **Amends:** spec 17 §2.4 (Road to the dunk), spec 14 §3 (day names), spec 02, 03, 16 where they say "Test Day".
- **Decisions:** D1 version A (height goal stays as "Goal 320 cm" on the Road card) vs B (8-week target on the Road card, goal and bar move to Milestones). Owner picked A.
- Add the row to `specs/README.md` and to the spec table in `CLAUDE.md`. Add a one-line "Amended by spec 19" note at the top of specs 02, 03, 14, 16 and 17 and change their "Test Day" mentions to "Record Max Jump".
- Link the mockup `docs/plans/2026-12-23-milestones-mockup.png` from the spec. The mockup doesn't show the spec 18 hero banner at the top of Plan: keep the banner as it is, above the Road card.

## 1. Ultimate Milestones card (Plan)

### Now
`roadModel()` (app.js ~2699) adds the `MARKS` heights (data.js ~1311) as items `cm290`, `cm305`, `cm320` at the end of the Road list, so `roadHTML()` (~2752) draws them as the last three rows of the "Road to the dunk · Week 1 of 8" card.

### Change
**Model** (`roadModel`):
- Stop adding `MARKS` to `items`. Return them separately as `marks`, highest first:
  `marks: [{k:"cm320", t:"Dunk", cm:320, done, d}, {k:"cm305", …}, {k:"cm290", …}]`, with `done`/`d` worked out exactly as today (first test or max touch at or above the height).
- `next` is chosen from `items` only, as today. Heights are never `next` and never get a predicted date.
- Everything else in `roadModel` stays the same (`goal`, `now`, `start`, `gained`, `gap`).

**View**: a new `milestonesHTML()` drawn straight after `roadHTML()` in `viewProgram` (app.js ~2534: `banHTML(…) + roadHTML() + milestonesHTML() + liftsCard()`).

Card content, top to bottom (see mockup A, callout 2):
1. Top row: eyebrow `Ultimate milestones` (same `pl-eb` style, gold) and an outline tag `By height · no date` (ash text, thin neutral border, not the gold badge).
2. One line, 14 px, `#c9c4b8`: "Touch heights to climb towards. They come when your jump gets there, not on a set week."
3. A ladder of the three heights, **Dunk on top**: a marker on the left joined by a thin vertical line, the name, and the height on the right in Barlow Condensed (`320` large + `CM` small).
   - Dunk row in gold (`--gold-hi` text, gold ring marker).
   - Reached heights: filled gold marker with a tick, and the date in ash under or beside the height, as the Road rows do now.
4. Bottom row of the ladder, "where you are": small ash dot, `Your best touch`, and on the right `NNN cm` (`bestTouch()`) or, before any test, `after your first test`.
5. No buttons, no links, no checkboxes. Rows are not tappable.

**Look:** it must read as a different kind of card from the gold Road card.
- Background `rgba(255,255,255,0.035)` (no gold gradient), border `1px solid rgba(255,255,255,0.16)`, radius 18 px, padding 14 px 16 px, `margin-bottom: 14px`.
- New classes, prefix `ms` (`.ms`, `.ms-top`, `.ms-tag`, `.ms-l`, `.ms-list`, `.ms-i`, `.ms-m`, `.ms-t`, `.ms-cm`, `.ms-on`, `.ms-top-i`, `.ms-you`). Put every class in `styles.css` next to the `.rd` rules (the CSS class check fails otherwise).
- Accessible name: `<section class="ms" aria-label="Ultimate milestones">`. The ladder is a `<ul>`.

**Road card after the change:** unchanged except it ends at the last 8-week step ("Week 8 retest" in Phase 1). Keep "Goal 320 cm", the meter and the progress line exactly as now (version A).

**Phase 2 (in-season):** the Milestones card shows the same way under the Road card.

### Not in scope (version B, only if the owner asks later)
Road card right side shows a target from the first jump test (`+5 cm by <Week 8 retest date>`, extra line "Aim for about +5 cm by your Week 8 retest."), and the `Goal 320 cm` headline plus the meter move into the Milestones card above the ladder.

## 2. Rename "Test Day" → "Record Max Jump"

Display text only. Session ids (`P1-W1-Fri` etc.) and the `test` exercise flag do **not** change.

| File | Where | Change |
|---|---|---|
| `data.js` | `title: "Test Day"` on the youth test sessions in `DATA` and `DATA_BASIC` (lines ~81, 298, 584, 719, 936, 1222) | `"Record Max Jump"` |
| `data.js` | `pf: { adult: { title: "Test Day", … } }` (lines ~63, 280, 567, 701, 918, 1205) | `"Record Max Jump"` |
| `data.js` | `IDEAL` map (~1360), key `"Test Day": "MOD"` | rename the key to `"Record Max Jump"` so the map stays in step with the titles (`idealOf` looks titles up here) |
| `tests/engine.test.html` | ~924–925, `d.title === "Test Day"` and the test name | `"Record Max Jump"` |
| `tests/data.test.html` | ~403, the `NEW` names list | `"Record Max Jump"` |
| `tools/screens.js` | ~501, `/TEST DAY/i` on `.td-title` | `/RECORD MAX JUMP/i` |
| specs 02, 03, 14, 16, 17 | every "Test Day" | "Record Max Jump" (with the "Amended by spec 19" note) |
| `ARCHITECTURE.md` | spec 17 line | mention spec 19 and `marks` in `roadModel()` |

Leave `docs/ux-tests/*.md` alone: they are dated records of past tests.

Run `grep -rn "Test Day" --exclude-dir=.git --exclude-dir=docs .` at the end: it should find nothing outside spec 19's own "was Test Day" line.

The name has no "Day" in it, on purpose: it says what you do. Keep it exactly `Record Max Jump` (title case in data; screens that uppercase it show `RECORD MAX JUMP`).

## 3. Tests to update or add

`tests/engine.test.html`, the "Road to the dunk" block (~959–981):
- "heights have no predicted date": read from `r.marks`, not `r.items`.
- "reached heights tick": `r.marks.find((x) => x.k === "cm305").done && !r.marks.find(… "cm320").done`.
- New: `r.items` has no `cm…` item, in Phase 1 and in season.
- New: `r.marks` is ordered 320, 305, 290.
- New: before any test, `viewProgram()` contains `Ultimate milestones` and `after your first test`; after the 306 cm test it shows `306 cm` as the best touch.
- Existing spec 17 test (~924): "Record Max Jump = the day with the Jump Test, every week" passes for youth and adult.

`tools/screens.js` (spec 17 Road group, ~490–501):
- The "next step and Week 8 retest on screen without scrolling" check should still pass (the card is now shorter).
- New: `.ms` sits directly after `.rd`, and contains the three heights with Dunk first.
- New: at 344 px and 390 px wide, the Today title `RECORD MAX JUMP` fits without overflow (this page had the N1 overflow bug at 344 px; check `scrollWidth <= clientWidth` on the card), and the Week chips `Landing Day · Run-Up Day · Record Max Jump` don't overflow (wrapping to a second line is fine).

## 4. Acceptance checks

1. Plan, fresh athlete: the gold Road card lists only the 8-week steps, ending at "Week 8 retest". Below it, a separate neutral "Ultimate Milestones" card shows Dunk 320, Touch the rim 305, Touch the backboard 290 and "Your best touch · after your first test".
2. After a jump test with touch 306: Rim and Backboard are ticked with the date, Dunk is not, best touch reads 306 cm.
3. No "Test Day" text anywhere in the app: Plan week chips, Today title and stepper, Week detail, first-open Welcome, workout heading.
4. Adults still get "Record Max Jump" on the Wednesday of Weeks 1, 4 and 8; youth on the Friday of Weeks 1, 4 and 8.
5. Every workout that names "Record Max Jump" still opens that day's workout (CLAUDE.md invariant).
6. Works offline; `sw.js` VERSION bumped.
7. `node tools/run-tests.js` passes; `node tools/screens.js` passes.

## 5. Pull request

- Branch `claude/milestones-record-max-jump` (already exists with these notes; build on it), small commits naming the spec section (`spec19 §1: marks out of roadModel`, `spec19 §2: Record Max Jump`).
- One PR into `main`, titled "Ultimate Milestones card and Record Max Jump". Before/after screenshots of Plan (top) and of a Record Max Jump day on Today.
- Don't merge. Merging publishes the app.

## Related labels (not part of this change)

These also use "test" and could cause the same mix-up with app testing. Left as they are; listed so the owner can decide later:
- Road card rows: "First jump test", "Week 4 retest", "Week 8 retest"; headline "No test yet"; line "Your first jump test sets your start."
- Week themes "First Retest" (Week 4) and "Final Retest" (Week 8), and the `Test` status on the Week 4 and 8 tiles.
- The exercise name "Jump Test", the Videos filter type "Test", and the `sub` lines "Jump test · deadlifts · core".
- "All tests and moves" on Plan, "Test saved" on the result screen, and session notes like "Baseline test day".
