# 19 · Ultimate Milestones and Record Max Jump

**Status:** Implemented 23 Dec 2026 · owner reviews in PR.
**Source:** `docs/plans/2026-12-23-milestones-record-max-jump.md` and the mockup `docs/plans/2026-12-23-milestones-mockup.png` (version A).
**Amends:** spec 17 §2.4 (Road to the dunk), spec 14 §3 (day names), specs 02, 03 and 16 (the test day's name).

## Why

- "Week 1 of 8" beside "Touch the rim" and "Dunk" reads as a promise to dunk in 8 weeks. The heights are long-term goals with no date.
- The old name of the test day read like beta testing of the app. The new one says what you do.

## 1. Ultimate Milestones card (Plan)

1. **Road to the dunk** keeps only dated and weekly steps. In Phase 1 it ends at `Week 8 retest`. `Goal 320 cm`, the meter and the progress line stay.
2. **Ultimate milestones** is its own card straight under it, in Phase 1 and in season. The hero banner (spec 18) stays above both.
   - Top row: `Ultimate milestones` and the outline tag `By height · no date`.
   - One line: "Touch heights to climb towards. They come when your jump gets there, not on a set week."
   - A ladder, dunk on top: Dunk 320 cm (gold) · Touch the rim 305 cm · Touch the backboard 290 cm.
   - A reached height gets a filled gold marker with a tick, and the date of the first test or max touch at or above it.
   - Last row: `Your best touch`, with the height, or `after your first test`.
3. Neutral border and background, no gold gradient: it must read as a different kind of card from the Road.
4. Nothing on it is tappable. A height is never `next` and never gets a predicted date.
5. Data: `roadModel().marks`, highest first, from `MARKS`. `items` has no heights.

## 2. Record Max Jump

The workout day with the Jump Test (was "Test Day") is called **Record Max Jump** everywhere it shows: Welcome, Today, Plan, Week detail, the workout.

- Youth: Friday of Weeks 1, 4 and 8. Adults: Wednesday of Weeks 1, 4 and 8.
- Display text only. Session ids, the `test` flag and saved data don't change.
- No "Day" in the name, on purpose.
- The exercise is still "Jump Test", and the Road rows are still "First jump test" and "Week 4 / Week 8 retest".

## 3. Decisions

| # | Question | Options | Status |
|---|---|---|---|
| D1 | What the Road card shows on the right | **A:** `Goal 320 cm` and the meter stay on the Road card. B: an 8-week target there, and the goal and meter move to Ultimate Milestones | **A** (owner, 23 Dec 2026, per the handover notes) |
