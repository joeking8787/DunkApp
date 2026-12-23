# 17 · Workout Checklists: Start, Do, Track

> **Amended by spec 19 (23 Dec 2026): milestones and Record Max Jump.** The heights leave the Road to the dunk (§2.4) for their own Ultimate Milestones card, and the test day is now called Record Max Jump. See `19_milestones_and_record_max_jump.md`.

**Status:** Approved by the owner 23 Dec 2026 ("approve spec 17 as written and start building"); D1–D4 as recommended · built 23 Dec 2026 (§8).
**Source:** owner's request, 23 Dec 2026 (§1) and the UX test `docs/ux-tests/2026-12-23-start-do-track.md` (findings F1–F17).
**Amends:** 02 (warm-up), 10 §6–§7 (Today, Plan), 12 §2 (workout), 13 (exercise names on screen), 14 §3, §5.3, §5.6 (adult Record Max Jump, lift history, dunk gap).

## 1. Why (owner, 23 Dec 2026)

> "Create a list of 'workout' User checklists so that the User is able to start a workout, knows easily what to do and when to do it and also can track longterm progress against longer term goals quickly."

What the UX test found:

| Need | Today | Gap |
|---|---|---|
| Start a workout | 3 taps from first open, then 1 | The warm-up is promised but not in the app (F1). The adult Record Max Jump has no test (F2) |
| Know what to do and when | One exercise at a time is clear | The switches between exercises are not (F7), names change between screens (F12), the finish screen does not say what is next (F9) |
| Track the long-term goal | The data is saved | The 320 cm goal is never shown, and "am I closer?" takes a tap, two scrolls and arithmetic (F3, F5) |

## 2. The checklists

Four lists. Each one answers one question. Items tick themselves from what the athlete already does; only the warm-up is ticked by hand.

### 2.1 Every workout: "What do I do now?"

| # | Item | Ticked when |
|---|---|---|
| 1 | **Get your gear:** the `You'll need` list | (shown, no tick) |
| 2 | **Warm up:** §2.2 | the last warm-up line is ticked, or `Next` |
| 3 | **Jumps:** each exercise with sets × reps, while the legs are fresh | its last set is done |
| 4 | **Strength:** each exercise with sets × reps × weight; pairs are marked as pairs | its last set is done |
| 5 | **Holds:** each exercise with sets × seconds | its last set is done |
| 6 | **One question:** "Did you land every jump quietly and hold it?" (weeks that ask it) | answered |
| 7 | **Done. Next: Run-Up Day · Wednesday** | (shown, no tick) |

Example from the program, Week 1 · Landing Day · Youth · Basic · 22 min:

```
YOU'LL NEED   Dumbbell 6–10 kg · Step · Wall

[ ] Warm-up                               6 min
JUMPS
[ ] Approach Jump          3 × 3          rest 60 s
[ ] Pogo Hops              2 × 10         rest 45 s
STRENGTH · pair: swap after each set
[ ] Goblet Squat           2 × 8 · 6–10 kg
[ ] Step-Down              2 × 5 each leg rest 60 s
HOLDS · pair: swap after each set
[ ] Wall Sit               2 × 40 s
[ ] Calf Hold              2 × 30 s       rest 30 s
```

The list is built from `data.js` for all 24 Phase 1 workouts, the in-season workouts and Holds, for both ages and both gear tracks. Nothing is typed twice, so it cannot drift from the program.

### 2.2 Warm-up (new content, D2)

Until now only the adult extra was written down (`pf.adult.note`, never shown). The youth lines are a proposal.

| | Youth · 6 min | Adult · 9 min |
|---|---|---|
| 1 | Jog or dribble, easy · 3 min | same |
| 2 | Squats, no weight × 10 | same |
| 3 | Walking lunges × 5 each leg | same |
| 4 | | Calf raises 2 × 15 |
| 5 | | Ankle rocks × 10 each side |
| 6 | Pogo hops, small × 10 | same |
| 7 | Easy approach jumps × 2 | same |

It is capacity and whole-jump work only, as spec 09 asks. Before a build it needs a row in `specs/06_exercise_evidence.md`.

### 2.3 Test day: "How do I get a true number?"

Weeks 1, 4 and 8. Shown inside the Jump Test exercise.

1. Tape or chalk, and a tape measure, at the wall.
2. Same shoes and same wall as last time.
3. **Standing reach:** flat feet, arm up. Mark it, measure it.
4. **Standing touch:** 3 tries, rest 60–90 s, keep the best.
5. **Approach touch:** 3 tries, rest 60–90 s, keep the best.
6. Save. The result stays on screen: `Touch 246 cm · goal 320 cm · 5 cm closer than your first test`.

### 2.4 Road to the dunk: "Am I closer, and what is next?"

One list at the top of Plan, one tap from Today. The next open item is highlighted and dated.

```
ROAD TO THE DUNK
Touch 246 cm ━━━━━━━──────── 320 cm
Started at 241 · 5 cm closer since 25 Dec · 74 cm to go

[x] First jump test                        25 Dec
[x] Jog, 2 steps
[x] Controlled 3-step run-up
[x] Week 4 retest · +5 cm                  15 Jan
[ ] 3-step at game pace        NEXT · Week 5
[ ] First max touches                  about 5 Feb
[ ] Week 8 retest                      about 12 Feb
```

- Speed stages tick when earned (`S.stage.plant`); tests and touches from `S.tests` and `S.touches`; dates from `rollPlan()`.
- The three heights (290, 305, 320 cm) are on the Ultimate Milestones card under this one (spec 19 §1). One that has not been reached has no date. The app does not predict when a 13-year-old will dunk.
- Under the list, one line per lift: `Squat 16 → 32 kg since 21 Dec`. Tap for its history.
- It is a map, not a gate: nothing on it locks a workout (spec 15).

## 3. Approaches

| | What | Trade-off |
|---|---|---|
| **A (recommended)** | Turn the screens that exist into the checklists: Today's list, the workout, the finish screen, the top of Plan | No new screen to learn. Touches four screens |
| B | A new Checklists tab | Quick to add. Repeats Today, and the athlete has two places to look |
| C | Printable sheets | Good on a driveway wall. Ticks on paper never reach the progress numbers |

## 4. Screen changes (approach A)

| Screen | Change | Fixes |
|---|---|---|
| Today | `Warm-up · 6 min` as row 1. Adults get the title Record Max Jump on the day that has the test (Weeks 1 and 4) | F1, F2 |
| Workout | Warm-up as the first step, `Next` skips it. `⋯` list shows sets × reps and ticks. At a switch: `Next: Calf Hold`; on pairs: `Pair: swap after each set` | F1, F7 |
| Workout | The heading uses the same name as Today (Deadlift, not Hinge). Logs keep their keys | F12 |
| Workout | Last time's weight is filled in for real and saved with the set. First time: empty box, `kg` | F6 |
| Workout | A reload keeps the open exercise and the rest countdown | F8 |
| Jump test | §2.3 list, and a result card that stays until `Next` | F10 |
| Finish | `Next: <workout> · <day>`, and the result after a test | F9 |
| Plan | §2.4 replaces the `Dunk gap` tile and the lower Dunk gap card. The quality meters become `Sets done so far`, counting only what was due | F3, F4, F11 |
| Plan | Lift lines under the list. The history moves here from Me › Advanced | F5 |

Kept: one gold button per screen, Today without scrolling, rest that never blocks `Next`, session ids and localStorage keys.
Not in this spec: F13–F17 (plan order, cue length, wording, Review, small targets). They can be small fixes later.

## 5. Order of work

1. **Start:** warm-up, Record Max Jump title (F1, F2).
2. **Do:** names, switches, weight, reload, finish, test card (F6–F10, F12).
3. **Track:** Road to the dunk, lift lines, meters (F3–F5, F11).
4. Run the `ux-tester` agent again on T1–T9.

## 6. Done when

- T7 and T8 ("am I closer", "what is next") are answered one tap from Today with no scrolling, at 390×844 and 344×882.
- Every workout, for both ages and tracks, shows its warm-up and all its exercises with sets and reps (unit test over `DATA` and `DATA_BASIC`).
- Every day titled Record Max Jump contains a Jump Test for that athlete, and every test is on a day titled so (unit test).
- Completing a set with a filled-in weight saves that weight.
- Today still fits one screen with one gold button.

## 7. Decisions

| # | Question | Recommendation | Status |
|---|---|---|---|
| D1 | A, B or C (§3) | A | **Made** (owner, 23 Dec 2026) |
| D2 | Warm-up content (§2.2), above all the youth lines | As written | **Made** (owner, 23 Dec 2026) |
| D3 | Lift history moves from Me › Advanced to Plan (reverses spec 14 §5.3 item 4) | Yes | **Made** (owner, 23 Dec 2026) |
| D4 | Rows of heights: backboard 290, rim 305, dunk 320 cm | Yes | **Made** (owner, 23 Dec 2026) |

## 8. Build notes (23 Dec 2026)

- **Week 8 too.** The adult retest was on Layup Day and Record Max Jump had none, as in Weeks 1 and 4. §6 asks for every Record Max Jump, so all three weeks are fixed. The adult Friday becomes Full Jump Day (Weeks 1 and 4) and Layup Day (Week 8).
- **Today:** each exercise shows its sets × reps. To keep one screen, the heading "What you'll do" went (the numbered list says it) and a planned day reads `22 min · start any time` on one line.
- **Speed stage 5** (Full approach) is on the road as well; the sketch in §2.4 left it out.
- **Dates on the road** come from the plan and move with it. A speed stage has no date: it takes one clean workout from the week that allows it.
- **Warm-up ticks** last for the day: a workout reopened another day, with no sets logged, warms up again. A tapped exercise starts there, without the warm-up (spec 15).
- **Holds** has no warm-up; Today used to announce one.
- **Season started early:** the Phase 1 retests leave the road and the monthly jump check takes their place.
- **A cleared weight box stays empty**, and that set is saved without a weight.
- **After the retest** (`docs/ux-tests/2026-12-23-retest.md`): a saved jump test can be corrected from its result card, keeping its checkpoint and date; on phones up to 380 px wide every exercise group is stacked; a meter with nothing due yet is hidden.
