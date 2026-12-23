# UX test: start, do, track

23 Dec 2026 · build `8ec0811` (main) · one simulated tester, not a sample of users.
Sam: 13, Youth, Basic, 390×844. Alex: 39, Adult, Advanced, 344×882.

## 1. Verdict

1. **Start a workout: yes.** Three taps from first open, one tap after that. But the 6–9 minute warm-up it promises does not exist anywhere in the app.
2. **Know what to do and when: mostly.** One exercise is clear. The joins are not: screens change exercise without saying so, names change between screens, and the adult Test Day has no test.
3. **Check progress toward the dunk: no, not quickly.** The numbers are saved, but the goal height is never shown, the change since the first test is at the bottom of Plan, and lift history is under Me › Advanced.

## 2. Tasks

Taps count from Today, except T1 (first open), T3 (first exercise on screen) and T4 (finish screen). T6–T9 used a real log: 12 workouts and 2 jump tests tapped through the interface from 21 Dec to 15 Jan, no seeded state.

| Task | Person | Result | Taps | Screens | Scrolls | Notes and wrong turns |
|---|---|---|---|---|---|---|
| T1 First open to first exercise | Sam | Done | 6 | 4 | 1 | 3 taps with the defaults. `START` is below the fold |
| | Alex | Done | 6 | 4 | 1 | As Sam |
| T2 What is today | Sam | Done | 0 | 1 | 0 | Name, minutes, gear and moves on one screen |
| | Alex | Done on normal days, wrong on Test Day | 0 | 1 | 0 | F2 |
| T3 One exercise start to finish | Sam | Done with difficulty | 3 | 2 | 0 | Looked for the warm-up first. How: video, cue, sheet. How many: set row. Rest: timer strip. What is next: not named |
| | Alex | Done with difficulty | 6 | 2 | 0 | How heavy: small text in the set row. Cue cut off |
| T4 Finish, learn what is next | Sam | Done with difficulty | 1 | 2 | 0 | Looked on the finish screen first; it is a small grey link on Today |
| | Alex | Done with difficulty | 1 | 2 | 0 | As Sam |
| T5 Leave, reload, carry on | Sam | Done with difficulty | 1 | 2 | 0 | Same set; the rest countdown was gone |
| | Alex | Failed | 1 | 2 | 0 | Left on Single-Leg Squat set 1, came back on Squat set 2. No logged set lost |
| T6 Miss a week, come back | Sam | Done | 0 | 1 | 0 | Offered Workout 2 of 3 first, no reason given (F13) |
| | Alex | Done | 0 | 1 | 0 | Finish date moved from 12 to 19 Feb by itself |
| T7 Closer to dunking? | Sam | Failed: goal not shown | 1 | 2 | 2 | Tapped the `Dunk gap` tile first; nothing happened |
| | Alex | Failed: goal not shown | 1 | 2 | 2 | As Sam. Now and change were found |
| T8 On track, next target | Sam | Done with difficulty | 2 | 3 | 1 | Position in 1 tap. Test date only inside Week 8. "On track" not answered |
| | Alex | Done with difficulty | 2 | 3 | 1 | As Sam |
| T9 Stronger on squat? | Sam | Done with difficulty | 3 | 2 | 2 | Tried Videos › Squat, then Review of an old workout |
| | Alex | Done with difficulty | 3 | 2 | 2 | 16 → 32 kg found, among backup and erase tools |

## 3. Findings

Types: **bug** breaks a spec · **friction** works as designed but costs the athlete · **owner decision** the fix reverses a recorded decision.

### Severity 3: most people would likely struggle

**F1 · The warm-up is promised but never shown** · sev 3 · bug for adults, friction for youth · Today, workout
- Today says `6-min warm-up first` (9 for Alex). `LET'S GO` opens straight on jumps. No screen lists a warm-up.
- Cost: Sam would likely jump cold or hunt for it. It is also 6 of his 22 minutes. Spec 02 defines the adult extra (calf raises, ankle rocks, pogo hops, easy jumps) and it sits in `data.js` as `pf.adult.note`, but nothing displays it. The specs reviewed give no list for the base 6 minutes.
- Smallest fix: a first `Warm-up` step in the workout with 3–4 lines and a timer, skippable with `Next`. The youth list must be written first.
- ![Today and the first exercise](img/f01-warm-up.jpg)

**F2 · The adult Test Day has no jump test** · sev 3 · bug · Today, Plan, Week
- For adults in Weeks 1 and 4 the Jump Test is in Run-Up Day. The next workout is still called `TEST DAY`, and Week detail says "Jump test · squats and deadlifts".
- Cost: Alex meets a maximum test on a day that did not announce it, then finds none on the day that did. This is his baseline.
- Smallest fix: for adults, swap the title and sub-line of those two days. Keep the Wednesday test (spec 02, decision 7).
- ![Alex's Test Day without a test](img/f02-adult-test-day.jpg)

**F3 · The long-term goal is missing from the progress numbers** · sev 3 · friction, part owner decision · Plan
- Plan shows `Dunk gap 74 CM`. The gap is measured to 320 cm (305 cm rim plus 15 cm), and no screen says so. Someone who knows a rim is 305 cm gets 59, not 74.
- The change is about 1.3 screens lower, under the eight-week list: `74 CM`, then `+5 cm since your first test`, which can read as a gap that grew. The starting gap (79 cm) is not shown. The tile does not react to a tap.
- Cost: "Am I closer?" takes scrolling and arithmetic. Today shows nothing about the goal.
- Smallest fix: make the tile say `Touch 246 → 320 cm · 5 cm closer since 25 Dec`, and open the test list on tap.
- Owner decision: spec 14 §5.6 removes the lower Dunk gap card, but it is still in the build. It is the only place with the change, so move its content before removing it.
- ![Top and bottom of Plan](img/f03-plan-progress.jpg)

**F4 · "How you're tracking" measures attendance but reads as ability** · sev 3 · friction · Plan
- `STRENGTH 87% · Leg strength that pushes you higher`. The figure is sets ticked off, up to and including the current week. Sam squatted 6 kg every time and has 87%. After his first workout Core read 50%.
- It also drops when a new week opens: with all 12 due workouts done, the meters read 76–87%.
- Cost: false proof for Alex, and a false setback every week.
- Smallest fix: rename to `Sets done so far`, and count only weeks already finished plus sets logged this week.
- Shown in the F3 image.

**F5 · Lift history is hidden among the settings** · sev 3 · owner decision · Me
- Path: Me › `Advanced` › scroll past Program position › Squat. Rows have no sign that they open. Entries read `Block 1 Wk 4 Fri · Goblet · 32 kg`; there is no first-to-latest line.
- `Advanced` is also the name of the gear track on the same screen. Videos › Squat shows no history.
- Smallest fix: one line on the exercise in the workout and on its video page: `16 kg → 32 kg since 21 Dec`, opening the full list.
- Reverses spec 14 §5.3 item 4 (history under Advanced).
- ![Me, and history inside Advanced](img/f05-weight-history.jpg)

**F6 · A weight that looks filled in is not saved** · sev 3 · friction · Workout
- After logging 14 kg on set 1, set 2 shows `14` in grey. `Complete Set 2` saves no weight for it. If nothing is typed at all, the set counts as done and history shows the date with no kg. There is no warning.
- Cost: a quick user would likely build a log with no weights, so F5 has nothing to show.
- Smallest fix: start with last time's weight as a real value and save it on Complete. For a first time, leave the box empty with `kg`, not `8-12`.
- The grey `14` is on the right side of the F8 image.

**F7 · The workout changes exercise without saying so** · sev 3 · friction · Workout
- The last set opens the next exercise at once. The message `Set 2 done` then sits on a new exercise whose button says `COMPLETE SET 1`.
- Paired exercises are worse: after one of two Side Plank sets, Calf Raise appears with no rest, then Side Plank returns. The only explanation is a line in the How to do it sheet: "Superset A: no rest between partners".
- Cost: Sam would likely think he skipped a set or broke something.
- Smallest fix: during the switch say `Next: Calf Raise`, and on pairs show `Pair: swap after each set`.
- ![Side Plank set 1, then Calf Raise](img/f07-pair-switch.jpg)

### Severity 2: slows people down

**F8 · Coming back can open a different exercise** · sev 2 · friction, plus one bug · Workout
- Leaving on the second exercise of a pair and tapping `KEEP GOING` opens the first. After jumping ahead, it returns to exercise 1. A reload also drops the running rest timer, though closing with ✕ keeps it (spec 14 §5.5 says reopening resumes the countdown).
- Smallest fix: save the open exercise and the rest end time with the workout.
- ![Before leaving, after returning](img/f08-resume.jpg)

**F9 · The finish screen does not say what comes next** · sev 2 · friction · Session complete, Today
- It shows time, sets and jumps, then half a screen of black. Next workout and day appear only after `BACK TO HOME`, in small grey text under a gold `REVIEW`. Today still says `22 MIN · then you're done` and `warm-up first`.
- After a jump test, the finish screen leaves out the result.
- Smallest fix: add `Next: Landing Day · Monday`, plus the test result on test days.
- ![Finish screen and Today afterwards](img/f09-session-complete.jpg)

**F10 · The jump test result flashes past** · sev 2 · friction · Jump Test
- `Approach jump 57 cm · dunk gap 28 cm` is a short message on top of the next exercise, never explained. The form wants centimetres but not how to measure a touch mark; `You'll need` lists a wall, no tape or chalk. The guide asks for 60–90 s between tries, with no timer.
- Smallest fix: a result card (`Touch 292 cm · goal 320 cm`) with `Next exercise`, and tape and chalk in the gear list.
- ![Test form, then the result message](img/f10-jump-test-result.jpg)

**F11 · The next milestone has no date on Plan** · sev 2 · friction · Plan
- Plan gives `WEEK 5 OF 8`, `12 / 24` and a finish date. The next test (12 Feb) is dated only inside Week 8, and nothing says ahead, on time or behind.
- Smallest fix: one line in the top card: `Next: first max touches, week of 1 Feb · retest Fri 12 Feb`.

**F12 · One exercise, two names** · sev 2 · friction · Today, workout
- Today: Deadlift, Ball Jump, Side Plank, Calf Hold, Split Squat. In the workout: Hinge, Approach Jump, Trunk Hold, Calf Raise, Single-Leg Squat, with the familiar name in small type.
- Smallest fix: use Today's name as the workout heading. The one-record-per-movement rule in spec 13 is not affected.

**F13 · The plan can start on Workout 2 without a reason** · sev 2 · friction · Today
- Sam opened the app on a Wednesday and got Run-Up Day, Workout 2 of 3, although Welcome promised Landing Day first. After a missed week he again got Workout 2 first.
- Alex, starting the same Wednesday, was sent from Workout 1 to Workout 3.
- Smallest fix: offer the lowest unfinished workout, or add one line saying why.

**F14 · The one-line cue is often cut off** · sev 2 · owner decision · Workout
- `Plant, sink, jump, land and freeze …`, `Sit low, pause 2s, drive up. 2-3 rep…`. It affects many exercises on Alex's phone and several on Sam's.
- Smallest fix: allow two lines. Reverses the single-line rule in spec 12, item 4.

**F15 · Words a 13-year-old would not know** · sev 2 · friction · Workout
- `Iso`, `Reactive`, `~70%`, `BW`, `Tempo`, `Hinge`, "today's stage speed", "Every plant ahead, sunk, landed quiet?". That last question decides whether the jump gets harder.
- Smallest fix: `Hold still`, `Quick bounce`, `Easy, about 70%`, `No weight`, `Did you land every jump quietly and hold it?`

**F16 · Review is a live workout, not a record** · sev 2 · friction · Today, workout
- `REVIEW` on a finished day opens the workout at `0:00` with `FINISH WORKOUT`. Finished sets show reps but not the weight lifted.
- Smallest fix: show kg on finished set rows and label the button `Close`.

### Severity 1: cosmetic

**F17 · Small targets and text** · sev 1 · friction
- 36 px tall: How to do it, See my plan, Edit, Filters, In my program. Text at 10–11 px: `EXPLAINER`, `Not this week`. `START` on the setup screen is below the fold.

## 4. What works: do not break

1. Today answers what, how long and what to get out on one screen, with one gold button.
2. Three taps from first open to the first exercise, with sensible defaults.
3. Rest starts by itself, stays adjustable, and never blocks the next step.
4. Hold timers count each side and announce `SWITCH SIDES`.
5. A missed week brings no blame: Today offers a workout and the finish date moves.

## 5. Not tested

- Videos: YouTube was blocked, so the clips and how well they teach were not judged.
- Beeps, vibration, screen lock and real sunlight: no physical phone. No findings on whether the end of a rest is noticed.
- Offline and install: outside this topic.
- Weeks 5–8 past the first exercises, the in-season phase, max-touch logging and youth height tracking.
- Real athletes. Severity is a judgement; watching two or three people do T3 and T7 would test it.
- Alex's logged weights rose faster than real ones would. No finding depends on the amounts.
