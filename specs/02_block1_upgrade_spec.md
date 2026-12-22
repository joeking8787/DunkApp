# 02 · Block 1 Upgrade Spec: Pre-Take-off Mechanics
**Program:** Dunk Plan · Phase 1 · Block 1 (Weeks 1–4)
**Builds on:** `research/01_liu_scientific_synthesis.md` (Liu & Zaferiou, 2025)
**Status:** Proposal, decisions applied 17 Dec 2026 (see §7). No app code changed.
**Amended by:** spec 14 (22 Dec 2026): session titles are now Landing Day, Run-Up Day, Test Day / Full Jump Day; quality names Landing · Takeoff · Strength · Core.
**Date:** 17 Dec 2026

> **Amended by spec 13 (21 Dec 2026, implemented): core movements.** Exercises are grouped as 11 movements + the Jump Test with variants under one record; Swing and Dead Bug are retired; strength sets rise (B1 Mon Squat 3 sets from Wk 3, B1 Wed Hinge 3 sets from Wk 2). See `13_core_movements.md`.

> **Amended by spec 09 (18 Dec 2026): no form-only drills.** Plant-Position Iso, Drop to Stick and In-Place Snap-Down to Stick are retired; every skill rep is the whole jump (see `09_no_form_only_drills.md`).

> **Amended by spec 07 (18 Dec 2026): one exercise per movement.** Exercise names in this spec that §3 of spec 07 merges (e.g. Approach Footwork, Plant & Stick, Plant & Go, Sub-Max / 2-Foot Approach Jump & Reach → **Approach Jump**; Ball Gather drills → **Approach Jump with Ball**) are one exercise; youth, adult, week, light-day and no-equipment differences become a **Modify line** (`md`), not a new name. The §4.1 progression gate applies to the last **Approach Jump** set (`gate: "aj"`), not Plant & Stick. **Built 18 Dec 2026:** names and o-codes in the tables below are pre-merge history; spec 07 §3 (names) and §4 (approach rows) plus `data.js` are the reference.

---

## 0. Summary

The current Block 1 trains the **end** of the jump (vertical force, landing, tendon holds) but none of the **pre-take-off chain** that best separated high jumpers in the Liu data:

```
controllable approach speed → foot planted ahead of body → braking (2nd-leg block)
→ low bottom position → high average force on the way up
```

The upgraded Block 1:

1. **Keeps the weekly skeleton**: 3 sessions in the Mon / Wed / Fri slots, at least 48 h apart, with the same rest days.
2. **Gives each day a real job**: **Mon = BRAKE**, **Wed = APPROACH**, **Fri = LINK IT**. The current Block 1 runs the same session three times a week.
3. **Progresses week to week**: the current weeks 1–4 are identical. The new version moves from walk-in → jog → 2-step → 3-step approach, gated on quality.
4. **Adds the measurement the app lacks**: a baseline jump-and-reach test in Week 1 and a retest in Week 4.
5. **Scales by athlete profile**: **Youth (13, growing)** and **Adult / Masters (39, playing weekly games)** run the same drills with different speed, volume, eccentric load and game-proximity rules.
6. **Keeps every app invariant**: same session IDs (`P1-W1-Mon`…`P1-W4-Fri`), same localStorage keys, pain gate, growth deload and offline-first.

---

## 1. The mechanical problems (from doc 01)

| # | Problem | Liu evidence (between-athlete correlations, adults) |
|---|---|---|
| **P1** | Carry more approach speed into the plant, **but only what you can redirect** | Forward COM velocity r = 0.91–0.92 |
| **P2** | Big **braking (backward) impulse**, especially the **second leg as a block** | Net backward r = 0.73–0.74; 2nd-leg backward r = 0.62 *with ball* (only per-leg variable that held) |
| **P3** | Plant the **first foot well ahead of the body** | Plant angle r ≈ −0.74 (smaller angle = foot further forward = higher) |
| **P4** | Reach a **lower bottom position** without slowing (longer push) | COM ascent distance r = 0.71–0.76 |
| **P5** | High **average force during the upward push** (not shorter contact) | Ascent-phase impulse p < 0.002; contact time not related |
| **P6** | **Both legs** able to plant or block (R-L and L-R) | Multiple valid force-sharing patterns |
| **P7** | Keep producing force **with the ball** in hand | About 4 cm lower jump with the ball; per-leg patterns individual |
| **P8** | **Regular, specific max-height approach-jump practice** | Top jumpers reported it (interview data) |

---

## 2. Side-by-side: Old Block 1 vs Upgraded Block 1

### 2.1 Structure

| | **Old Block 1** | **Upgraded Block 1** |
|---|---|---|
| Sessions/week | 3 (Mon/Wed/Fri) | 3 (Mon/Wed/Fri), same slots and spacing |
| Day themes | None (Mon = Wed = Fri) | Mon **BRAKE** · Wed **APPROACH** · Fri **LINK IT** |
| Week-to-week change | None (Wk 1 = Wk 4) | Speed stage, volume and intent progress weekly; Wk 4 = consolidate + retest |
| Session length | 20 min | Youth ≈ 22 min · Adult ≈ 25 min (longer warm-up) |
| Approach / run-up work | **None** | Every session (footwork → plant → jump) |
| Horizontal braking | **None** (only vertical box drop) | Plant & Stick every week, speed-gated |
| With-ball work | **None** | Ball Gather → Plant from Week 1 (walk), jumping with ball from Wk 3 |
| Leg order | n/a | Alternate R-L and L-R every set |
| Testing | None | Wk 1 baseline + Wk 4 retest (jump-and-reach) |
| Weekly foot contacts | ≈96 (all low-intensity pogo/drop) | ≈100–110 youth, fewer pogos and more high-intent plant/approach contacts |
| Problems covered | P5 (partly), P2 (vertical only) | P1–P8 all covered |

### 2.2 Drill-by-drill mapping

| Slot | **Old exercise** | **Upgraded exercise** | Solves | Why the change |
|---|---|---|---|---|
| Prep | none | **Approach Footwork Walk-Through** (R-L and L-R) | P3, P6 | Rehearses the penultimate step and a forward first-foot plant with zero load |
| A | Wall Sit + Bent-Knee Calf Hold (every day) | **Mon:** Wall Sit + Calf Hold (kept) · **Wed:** **Split-Stance Plant Iso** · **Fri:** Calf Hold | P3, P4 (+ tendon base) | Keeps the tendon holds; adds an isometric in the exact plant position (front foot ahead, hips low) |
| B1 | Ankle Pogo Hops 2×12 | **Ankle Pogo Hops**, reduced (2×10 youth, 2×8 adult), not on adult primer days | P5 (stiffness base) | Still useful ankle stiffness, but these are the lowest-value contacts, so trimmed to make room |
| B2 | Box Drop to Stick 2×4 | **Mon:** Box Drop to Stick (kept Wk 1–2) → **Penultimate Plant & Stick** (main drill) | **P2, P3, P4**, P6 | Drop-stick only brakes *vertical* speed. Plant & Stick brakes *forward* momentum from a run-up: the 2nd-leg block and low bottom position the data rewards |
| B3 | none | **Sub-Max Approach Jump & Reach** (1-step → 3-step) | **P1, P3, P5, P8** | Specific practice of the actual skill, progressing speed only when braking holds |
| B4 | none | **Ball Gather → 2-Foot Plant & Stick** (→ jump with ball Wk 3+) | **P7**, P2 | Only with-ball reps teach force production when the arms are busy |
| C1 | Goblet Squat 2×8 (3-2-1-0) | **Goblet Squat with 2 s bottom pause** (deeper, to depth the athlete can hold neutral) | **P4**, P5 | Builds force capacity *at* the low position the approach is meant to reach |
| C2 | Trap-Bar Deadlift 2×6 | **Trap-Bar Deadlift**, kept (Wed/Fri) | P5 | General hip/knee extensor force for the upward push |
| C3 | none | **Slow Eccentric Step-Down** (3 s down, Mon) | **P2** | Controlled eccentric knee-extensor strength for braking, bodyweight for youth |
| C4 | none | **Adult only: Heavy Slow Calf Raise** (3 s up / 3 s down) | Tendon capacity (Achilles) | Achilles protection for a masters athlete playing weekly games |
| D | Dead Bug + Side Plank (every day) | **Dead Bug + Side Plank** (Wed/Fri only) | Core link (support) | Kept but moved off Brake Day to fit the time budget |
| Test | none | **Jump-and-Reach Test** (Wk 1 + Wk 4: Fri youth, Wed adult) | Measures P1–P8 outcome | Real centimetres for the Program Map, not just sets done |

---

## 3. Upgraded Block 1: session templates (base = Youth)

Contacts (`c`) count one per landing/plant rep, consistent with the current `data.js` convention, so the pain gate, Amber −50% and growth deload −35% all apply automatically.

### MON · BRAKE (Shock Absorbers + Braking) · ≈22 min

| Order | Exercise | Sets × Target | Rest | c/set | Cue (<60 chars) | Solves |
|---|---|---|---|---|---|---|
| 0 | Approach Footwork Walk-Through | 2 × 3 each order | 30 s | 0 | Long last step, front foot lands ahead of hips. | P3, P6 |
| 1 | Penultimate Plant & Stick | 3 × 3 (alternate R-L / L-R) | 60 s | 3 | Plant, sink hips, freeze 2s. Chest up, knees out. | P2, P3, P4, P6 |
| 2 | Box Drop to Stick *(Wk 1–2 only; Wk 3–4 → 4th set of #1)* | 2 × 4 | 60 s | 4 | Step off, land quiet, freeze 3s, knees over toes. | P2 |
| 3 | Ankle Pogo Hops | 2 × 10 | 45 s | 10 | Stiff knees, quick bounce off your toes. | P5 |
| 4A | Goblet Squat, 2 s pause | 2 × 8 | → 4B | 0 | Sit low, pause 2s, drive up. 2-3 reps in tank. | P4, P5 |
| 4B | Slow Eccentric Step-Down (15–20 cm) | 2 × 5 / leg | 60 s | 0 | 3s down, heel taps floor, knee tracks toes. | P2 |
| 5A | Bilateral Wall Sit | 2 × 40 s | → 5B | 0 | Thighs level, heels flat, back on wall. Breathe. | Tendon base |
| 5B | Bent-Knee SL Calf Hold | 2 × 30 s / leg | 30 s | 0 | Hands on wall, knee bent, heel half up. Hold still. | Tendon base |

### WED · APPROACH (Bounce + Approach) · ≈22 min

| Order | Exercise | Sets × Target | Rest | c/set | Cue | Solves |
|---|---|---|---|---|---|---|
| 0 | Approach Footwork (jog-through) | 2 × 3 each order | 30 s | 0 | Speed up into the last two steps. Stay tall. | P1, P3, P6 |
| 1 | Ankle Pogo Hops | 2 × 10 | 45 s | 10 | Stiff knees, quick bounce off your toes. | P5 |
| 2 | Sub-Max Approach Jump & Reach | 3 × 3 (alternate order) | 75 s | 3 | Plant ahead, sink, then drive up through both legs. | P1, P3, P5, P8 |
| 3 | Ball Gather → 2-Foot Plant & Stick | 2 × 3 | 60 s | 3 | Dribble, gather, two-foot plant, freeze 2s. | P7, P2 |
| 4A | Trap-Bar Deadlift | 2 × 6 | → 4B | 0 | Push the floor away, hips and chest rise together. | P5 |
| 4B | Split-Stance Plant Iso | 2 × 20 s / side | 45 s | 0 | Front foot ahead, hips low, push both feet down. | P3, P4 |
| 5A | Dead Bug | 2 × 8 | → 5B | 0 | Low back flat, reach long, breathe out. | Core |
| 5B | Side Plank | 2 × 20 s / side | 30 s | 0 | Hips stacked and high, glutes tight. | Core |

### FRI · LINK IT (put the chain together) · ≈22 min

| Order | Exercise | Sets × Target | Rest | c/set | Cue | Solves |
|---|---|---|---|---|---|---|
| 0 | Approach Footwork (jog-through) | 1 × 3 each order | 30 s | 0 | Speed up into the last two steps. Stay tall. | P3, P6 |
| 1 | Penultimate Plant & Stick | 2 × 3 | 60 s | 3 | Plant, sink hips, freeze 2s. Chest up, knees out. | P2, P3, P4 |
| 2 | Sub-Max Approach Jump & Reach *(Wk 1 & 4: replaced by Test)* | 3 × 3 | 75 s | 3 | Plant ahead, sink, then drive up through both legs. | P1, P5, P8 |
| 3 | Ankle Pogo Hops | 2 × 10 | 45 s | 10 | Stiff knees, quick bounce off your toes. | P5 |
| 4A | Goblet Squat, 2 s pause | 2 × 8 | → 4B | 0 | Sit low, pause 2s, drive up. 2-3 reps in tank. | P4 |
| 4B | Trap-Bar Deadlift | 2 × 5 | 60 s | 0 | Push the floor away, hips and chest rise together. | P5 |
| 5A | Bent-Knee SL Calf Hold | 2 × 30 s / leg | → 5B | 0 | Hands on wall, knee bent, heel half up. Hold still. | Tendon base |
| 5B | Side Plank | 2 × 20 s / side | 30 s | 0 | Hips stacked and high, glutes tight. | Core |

### Jump-and-Reach Test (Wk 1 Fri baseline, Wk 4 Fri retest)
Gated: **Pain Green and no growth deload**, otherwise postponed to the next session.

| Measure | Protocol | Logged as |
|---|---|---|
| Standing reach | Side-on to wall, flat feet, one arm fully up | `reach` cm |
| Standing jump-and-reach | Best of 3, 60 s rest | `standTouch` cm → `standJump = standTouch − reach` |
| Approach jump-and-reach | Best of 3 from the athlete's current speed stage, 90 s rest | `appTouch` cm → `appJump = appTouch − reach` |
| Dunk gap | `320 − appTouch` (305 cm rim + ~15 cm clearance) | Shown in Program Map |

---

## 4. Week-by-week progression

### 4.1 Progression gate (applies to both profiles)
Before an athlete moves up a **speed stage**, the last Plant & Stick set must meet all three conditions (one-tap check in the Player):
1. **Every rep stuck clean**: frozen 2 s, no extra step, knees tracking toes.
2. **Pain ≤ 2** (Green).
3. **No growth deload** active, and the day's allowance is **FULL or MOD** (§6.10).

Fail any one → **repeat the current stage** next session. Speed is earned, never scheduled.

### 4.2 Youth (13, growing)

| Week | Theme (Program Map) | Speed stage | Plant & Stick | Approach Jump | Ball drill | Strength |
|---|---|---|---|---|---|---|
| **1** | **Learn the Plant** | Walk-in, 1 step | 3×3 Mon, 2×3 Fri | 2×3 @ ~70% from 1 step (Wed); **Fri = baseline test** | Walk dribble → plant & stick | Learn positions; RPE ≤ 6.5 |
| **2** | **Own the Brake** | Jog, 2 steps | 3×4 Mon, 2×4 Fri | 3×3 @ ~75%, 2 steps | Jog dribble → plant & stick | +2 kg if all reps at top of range |
| **3** | **Add Speed** | Controlled jog, 3 steps (≈6/10 effort) | 4×3 Mon (drop-stick removed), 2×4 Fri | 3×3 @ ~80%, 3 steps; **1 set with ball** | 3-step gather → plant → **jump with ball** (2×2) | Same rule |
| **4** | **Lock It In + Retest** | Hold Wk 3 stage | 2×3 (−25% volume) | 2×3 @ ~85% Wed; **Fri = retest** | 2×2 with ball | Hold loads, crisp reps |

**Youth safety rules (beyond existing guardrails)**
- **Tendons and growth plates first.** Muscle can outpace tendon in growing athletes, and **tendons adapt more slowly than muscle**. So eccentric work stays **bodyweight and tempo-controlled** (step-downs unloaded, 15–20 cm step) for all of Block 1.
- **Speed cap:** no faster than a controlled 3-step jog (≈6/10) in Block 1. Full-speed approaches wait for Block 2.
- **Max intent** is limited to the 2 test days (3 attempts each). Everything else is sub-max.
- **Growth deload active** (≥0.5 cm/month): existing −35% contacts **plus** the speed stage freezes at its current level, and tests are postponed.
- **Knee or heel pain at the bony bump** (below the kneecap = Osgood-Schlatter area; back of heel = Sever's area), even at 1–2/10 that lasts into the next morning → treat as **Amber** for that session: no approach jumps, Plant & Stick at walk speed only.
- **Weekly contact ceiling:** ≈110. The app should warn if moved sessions push 2 jump days within 48 h (existing `rollPlan` warning).
- Recovery targets stay as in the current guardrails (sleep 8.5–9.5 h, protein ~1.4–1.6 g/kg).

### 4.3 Adult / Masters (39, weekly games)

**Why different:** Achilles ruptures are most common in men aged 20–39 and rising fastest at 40–59, mostly during recreational sport, with basketball the leading cause. Older tendons also recover more slowly between hard eccentric sessions. The adult rules therefore focus on **where the braking load sits relative to games** and on **calf/Achilles capacity**.

**Weekly layout (example: game on Saturday)**, same Mon/Wed/Fri slots:

| Day | Session | Distance from game | Content rule |
|---|---|---|---|
| Sun | Rest | 24 h post-game | Walk/mobility only |
| **Mon** | **BRAKE**, the heaviest eccentric day | 48 h post · 5 days pre | Full Brake Day + heavy slow calf raises |
| Tue | Rest | | |
| **Wed** | **APPROACH** | 72 h pre-game | Full Approach Day, plant volume ≤ 12 |
| Thu | Rest | | |
| **Fri** | **LINK IT → PRIMER variant** | 24 h pre-game | **No drop-sticks, step-downs, max intent or pogos.** Isometrics + 2×2 sub-max approach jumps + 1×3 plant & stick at jog. ≈15 min |
| **Sat** | **GAME** | | |

This table is just one example. Game days are **flexible and can be several per week**. The **Dynamic Scheduling Engine (§6.10)** places and scales every session around whatever games are logged. The rule of thumb is: the day before a game is **Primer** at most, and the day after a game is **Iso-only**.

| Week | Theme | Speed stage | Plant & Stick | Approach Jump | Eccentric / Tendon |
|---|---|---|---|---|---|
| **1** | **Learn the Plant** | Jog, 2 steps | 3×3 Mon | 2×3 @ ~75%; **Wed = baseline test** (not Fri: game proximity) | Step-downs BW; **calf raise 3×8 (3 s up / 3 s down)** Mon & Wed |
| **2** | **Own the Brake** | 3 steps, controlled | 3×4 Mon | 3×3 @ ~80% | Step-downs + light DBs (2×5–8 kg) if Green; calf raise +load |
| **3** | **Add Speed** | 3 steps @ ~85% | 3×4 Mon, cap 12 plants/session | 3×3 @ 85%; with-ball set | Step-downs loaded; calf raise progresses only if no next-morning stiffness |
| **4** | **Lock It In + Retest** | Hold | 2×3 | 2×3 @ 90%; Wed retest (not Fri, game proximity) | −25% volume, hold loads |

**Adult safety rules**
- **Longer warm-up (+3 min):** calf raises 2×15, ankle rocks, A-skips, 2 build-up jogs. This is why adult sessions run ≈25 min.
- **Next-morning check (adult-specific):** Achilles or patellar tendon stiffness ≥ 3/10, or stiffness lasting > 30 min after getting up → **Amber** for the next session.
- **Pogos:** 2×8 from Wk 1, never on Primer days; stop at any Achilles "tightness".
- **Never two eccentric-heavy days back to back**, counting games as eccentric-heavy.
- **No max-intent jumping within 48 h before a game**; tests run only on a `FULL` day (§6.10).

---

## 5. Equipment swaps (Basic track: DB & bands)

| Advanced | Basic |
|---|---|
| Kettlebell Goblet Squat (pause) | DB Goblet Squat (pause) |
| Trap-Bar Deadlift | DB Suitcase / DB Deadlift |
| 14–16" box (Drop to Stick) | 12–14" step |
| Basketball (Ball Gather) | Same; any ball if no court (walk-through speed only) |

New drills need only floor space, a 15–20 cm step and a ball. All run in both tracks, so session keys stay identical in `DATA` and `DATA_BASIC`.

---

## 6. App integration plan

### 6.1 What stays untouched (invariants)
- Session IDs `P1-W1-Mon` … `P1-W4-Fri`; localStorage keys `dunk_v1_<slug>_<track>`, `dunk_athlete_name`, `dunk_track`, `haydyn_dunk_v1`.
- Pain gate (`lock: "gate"` on any `c > 0` exercise), Amber −50%, growth deload −35%, extra-hold rule.
- Offline-first, cues < 60 chars, `DEMO_MATCH` ids must exist in `DEMO_MAP`.
- Block 2, Phase 2 and the Wk 7+ Max Rim Touch rule (`o === "2A"`) are not touched in this change.

### 6.2 New athlete profile (no new localStorage key)
- Store in the existing per-athlete state JSON: `S.settings.profile = "youth" | "adult"` (default `"youth"` for existing saves, including Haydyn).
- Game days (any profile, any number): recurring weekdays `S.settings.games = ["Wed","Sat"]` plus one-off dates `S.settings.gameDates = ["2027-01-09"]` and skipped dates `S.settings.noGame = ["2027-01-16"]` (bye weeks). Set in Settings (multi-select chips) and from a **"Game on…"** quick action on Home.
- Welcome flow and Settings get one new choice: **"Who's training? Youth (growing) · Adult"**.

### 6.3 New state fields (backward-compatible, default `[]` / `{}` like `heights`)
```js
tests:  [ { d:"2027-01-08", reach:226, standTouch:255, appTouch:262, wk:1 } ],
stage:  { plant: 1 },          // earned speed stage 1-4 (walk, jog, 2-step, 3-step)
clean:  { "P1-W2-Mon:1": true } // progression-gate tap result per session:exercise
```

### 6.4 New exercise fields in `data.js`
| Field | Meaning | Example |
|---|---|---|
| `ql` | Quality tag for the redesigned Home rows | `"absorb" \| "bounce" \| "engine" \| "core"` |
| `mp` | Mechanical problems solved (for the Guide sheet's "Why this?" line) | `[2,3,4]` |
| `spd` | Uses the earned speed stage | `true` |
| `ball` | With-ball drill (shows a ball chip) | `true` |
| `test` | Renders the Jump-and-Reach test form instead of the set counter | `true` |
| `pf` | Profile overrides, merged before the BW swap | `{ adult: { s:3, t:"8", n:"Heavy Slow Calf Raise" } }` |
| `lc` | Load class for the scheduling engine (§6.10) | `"FULL"` |
| `pre` / `iso` | Variant used when the day's allowance is below `lc` (`PRE_MAP` / iso), like `BW_MAP` | `"plant_jog"` |

**New `o` codes for new drills** (`"0P"`, `"1P"`, `"2J"`, `"3G"`, `"4S"`, `"4I"`, `"5C"`, `"T1"`), so they never inherit sets saved under old codes. Kept exercises keep their old `o` codes where unchanged (e.g. goblet squat `3A`), so history and `lastKg` carry over.

### 6.5 Logic changes in `app.js`
1. **`effEx(sid, ex)`**: apply `ex.pf[profile]` → day-allowance variant (§6.10) → BW swap, in that order. Everything downstream already reads `exInfo()`.
2. **`allowance(date)`** (§6.10): returns the day's load ceiling (`FULL` / `MOD` / `PRIMER` / `ISO` / `NONE`). `effEx` swaps any exercise whose load class is above the ceiling to its `pre` / `iso` variant, or skips it.
3. **`speedStage()`**: `min(weekStage[week], S.stage.plant)`, frozen if `deload().active`. Shown as a chip ("Stage 2 · Jog, 2 steps") and substituted into the target text.
4. **Progression gate tap**: after the last set of Plant & Stick: "All reps stuck clean? ✓ / ✗". ✓ with Green and no deload → `S.stage.plant++` (max = week cap).
5. **Test view** (`ex.test`): 3 number inputs (reach, standing touch, approach touch), computes the jumps and dunk gap, writes to `S.tests`. Locked unless Green and no deload (reuse `lock` logic).
6. **Mins chip**: `def.mins` per profile (`22` youth / `25` adult / `15` primer).
7. **Program Map** (from the UX canvas): meters read sets per `ql`; the header shows the latest `appJump` and **Dunk gap**; week themes come from §4.

### 6.6 Content assets to add
| Asset | Needed for | Note |
|---|---|---|
| `DEMO_MAP` entries + 3-step 1-rep guides | Footwork, Plant & Stick, Approach Jump & Reach, Ball Gather, Step-Down, Split-Stance Iso, Heavy Slow Calf Raise, Test | Required: a `DEMO_MATCH` id missing from `DEMO_MAP` throws. Video URLs TBC; guide text can ship first |
| `img/sheet_3.jpeg` (3×3 sprite) | plant_stick, approach_footwork, ball_gather, step_down, split_iso, calf_raise, jump_reach_test | Letter-badge fallback works until art exists; draw in the new black/gold style |
| `img/sheet_1.jpeg`, `img/sheet_2.jpeg` redraw | All existing exercise pictures | Decision 17 Dec 2026: redraw in black/gold (black ground, gold/bone line figures), same 3×3 layout so cell indexes stay |
| `MAXJ`-style test copy | Test screen | Short, calm wording; youth: "This is a check, not a contest." |

### 6.7 Migration: not needed
The app has never been released, so no saved progress needs protecting. Rewrite Block 1 data freely, with no `DATA_V1`, no legacy review views and no `o`-code reuse constraints. The storage key names and session IDs stay as listed in §6.1 so the rest of the codebase keeps working. Every athlete starts at **Speed Stage 1** and takes the baseline test in Week 1.

### 6.8 Example `data.js` entry (P1-W3-Mon, Advanced)
```js
{
  key: "P1-W3-Mon", phase: "Phase 1", block: "Block 1", week: 3, day: "Mon",
  mins: 22, title: "Brake Day", theme: "Add Speed", pc: 32,
  note: "Brake forward speed: plant, sink, stick.",
  ex: [
    { o:"0P", g:"A", ss:false, n:"Approach Footwork Walk-Through", s:2, t:"3", u:"reps", r:30, c:0,
      l:"BW", tp:"Skill", q:"Long last step, front foot lands ahead of hips.", cat:"jump",
      ql:"bounce", mp:[3,6], spd:true },
    { o:"1P", g:"B", ss:false, n:"Penultimate Plant & Stick", s:4, t:"3", u:"reps", r:60, c:3,
      l:"BW", tp:"Stick 2s", q:"Plant, sink hips, freeze 2s. Chest up, knees out.", cat:"plyo",
      ql:"absorb", mp:[2,3,4,6], spd:true,
      pf:{ adult:{ s:4, t:"3" } }, pre:"plant_jog" },
    { o:"2A", g:"B", ss:false, n:"Low-Amplitude Ankle Pogo Hops", s:2, t:"10", u:"reps", r:45, c:10,
      l:"BW", tp:"Reactive", q:"Stiff knees, quick bounce off your toes.", cat:"plyo",
      ql:"bounce", mp:[5], pf:{ adult:{ t:"8" } }, pre:"skip" },
    { o:"3A", g:"C", ss:true, n:"Kettlebell Goblet Squat (2s pause)", s:2, t:"8", u:"reps", r:0, c:0,
      l:"12-16", tp:"3-2-1-0", q:"Sit low, pause 2s, drive up. 2-3 reps in tank.", cat:"squat",
      ql:"engine", mp:[4,5] },
    { o:"4S", g:"C", ss:true, n:"Slow Eccentric Step-Down", s:2, t:"5", u:"reps", per:"leg", r:60, c:0,
      l:"BW", tp:"3s down", q:"3s down, heel taps floor, knee tracks toes.", cat:"squat",
      ql:"absorb", mp:[2], pf:{ adult:{ l:"2x6-8" } }, pre:"skip" },
    { o:"1A", g:"D", ss:true, n:"Bilateral Wall Sit Isometric", s:2, t:"40", u:"sec", r:0, c:0,
      l:"BW", tp:"Iso", q:"Thighs level, heels flat, back on wall. Breathe.", cat:"iso", ql:"absorb" },
    { o:"1B", g:"D", ss:true, n:"Bent-Knee Single-Leg Calf Isometric", s:2, t:"30", u:"sec", per:"leg",
      r:30, c:0, l:"BW", tp:"Iso", q:"Hands on wall, knee bent, heel half up. Hold still.", cat:"iso",
      ql:"absorb", pf:{ adult:{ n:"Heavy Slow Calf Raise", s:3, t:"8", u:"reps", tp:"3-0-3-0",
      q:"3s up, 3s down, full range. Stop if Achilles tight." } } }
  ],
  eq: "Kettlebell · 15-20 cm step · Basketball · Wall"
}
```

### 6.9 Build order (for the later plan)
1. Profile setting + state fields (no visible change yet).
2. `effEx` profile/game-proximity layering + unit checks for Amber/deload scaling on new `c > 0` drills.
3. Rewrite `P1-W1…W4` in `DATA` and `DATA_BASIC` (12 sessions × 2 tracks).
4. Speed stage + progression-gate tap.
5. **Dynamic Scheduling Engine** (§6.10): game-day settings, `allowance()`, the placement search and the week planner. Build and test it before the Test view, because tests depend on FULL days.
6. Test view + `S.tests` + Program Map dunk gap.
7. `DEMO_MAP` guides; sprite sheet 3 and the black/gold redraw of sheets 1–2 later.
8. Black/gold restyle (separate change, per the UX canvas).

### 6.10 Dynamic Scheduling Engine (flexible, multiple game days)

**Goal:** the athlete logs any number of game days. The engine decides **when** each session happens and **how hard** it can be, without the athlete planning anything. It replaces the fixed "Fri = Primer" idea and extends the existing `rollPlan()` (weekdays are suggestions; ≥2 days between sessions; never before today).

#### A. Load classes
Every exercise gets a load class `lc`; every day gets an allowance. An exercise runs as written only if `lc ≤ allowance`.

| `lc` | Meaning | Examples |
|---|---|---|
| `ISO` (1) | Holds, core, no impact | Wall Sit, Calf Hold, Split-Stance Iso, Dead Bug, Side Plank |
| `PRIMER` (2) | Low-volume, sub-max, low eccentric | Footwork, pogos ≤2×8, ≤2×2 sub-max approach jumps, 1×3 plant & stick at jog |
| `MOD` (3) | Normal plyo and strength, no high eccentric | Approach Jump & Reach (sub-max), Ball Gather, Goblet Squat, Deadlift |
| `FULL` (4) | High eccentric / max intent | Plant & Stick at stage speed, Box Drop to Stick, loaded Step-Downs, **tests** |

#### B. Day allowance (calendar days; the most restrictive rule wins)

| Day relative to the nearest game | Allowance |
|---|---|
| Game day | `NONE` (no session; a pinned one shows a warning) |
| Day after a game (G+1) | `ISO` |
| Day before a game (G−1) | `PRIMER` |
| Two days before a game (G−2) | `MOD` |
| ≥3 days before the next game **and** ≥2 days after the last game | `FULL` |
| Growth deload active (youth) | cap at `MOD` for jump drills (existing −35% still applies) |
| Pain Amber / Red | Existing rules apply on top (−50% contacts / no jumping) |

#### C. Placing sessions (extends `rollPlan()`)
For each unfinished session in program order:
1. **Earliest legal day** = max(today, previous session + 2 days), skipping `NONE` days.
2. **Look-ahead for fit:** each session has an *ideal* class (Brake = `FULL`, Approach = `MOD`, Link It = `MOD`, Test = `FULL`). Search up to **2 days later** for a day whose allowance meets the ideal. If one exists, use the earliest such day. Otherwise use the day with the **highest allowance** in that window (earliest on ties) and **scale down** (step D).
3. **Swap within the week:** if the next two sessions of the same program week fit better in reverse order (e.g. Approach fits a `MOD` day and Brake fits the following `FULL` day), swap them. Only within one program week, so progression order holds.
4. **Weekly density cap:** in any rolling 7 days, games + `MOD`/`FULL` sessions ≤ 4. If over, the extra session becomes a `PRIMER` or `ISO` day, or rolls to the next week. Example: 3 games in a week → at most 1 `MOD`/`FULL` session that week.
5. **Pins still win:** a session the athlete moves by hand (`overrides`) stays where it is, but it is scaled to that day's allowance and flagged if the allowance is below ideal.

#### D. Scaling a session down
`effEx()` applies, per exercise: if `lc > allowance` → use its `pre` variant (if `allowance ≥ PRIMER`) or its `iso` variant (if `allowance = ISO`), else skip it. Session `mins` is recomputed from the exercises that remain. The Today card shows why: e.g. **"Game tomorrow · Primer version (15 min)"**.

#### E. Progression and tests under the engine
- **Speed-stage progression** only counts on days with allowance `FULL` or `MOD` (replaces "no game within 48 h").
- **Tests** (Wk 1 baseline / Wk 4 retest) need a `FULL` day plus Green and no deload. The engine places the test on the first `FULL` day of that week; if there is none, it moves to the next week and the Program Map shows "Test moved: no full day this week".
- A week with **no `FULL` day** counts as completed when its sessions are done at any allowance. The speed stage simply doesn't advance.

#### F. Examples (adult, sessions on Mon/Wed/Fri by default)

| Games | Engine result |
|---|---|
| Sat | Mon FULL (Brake) · Wed FULL (Approach) · Fri PRIMER (Link It scaled) |
| Wed + Sat | Mon MOD (G−2): Approach swapped in first · Thu is G+1 (ISO), so Brake goes to Fri PRIMER, scaled · Link It rolls into the start of next week. The stage can only advance on Mon |
| Tue + Thu + Sat | No MOD/FULL day exists (every day is G−1 or G+1). Mon PRIMER, Wed/Fri ISO; stage holds; tests move to the next week |
| None this week | Standard Mon FULL / Wed FULL / Fri FULL |

#### G. Pure functions to unit-test
`gameSet(rangeStart, rangeEnd)` · `allowance(date)` · `placeSessions(queue, today)` · `scaleSession(def, allowance)` · `weekDensity(date)`. All are deterministic from state, with nothing new stored beyond the game settings. Test them with the four example weeks above plus a pinned-session case.

---

## 7. Decisions (17 Dec 2026)
1. **Session length:** ≈22 min accepted (adult ≈25 min with longer warm-up; Primer ≈15 min).
2. **Past sessions / migration:** not relevant. The app is unreleased, so there's no migration (§6.7).
3. **Game days:** flexible and can be several per week. Handled by the Dynamic Scheduling Engine (§6.10), for both profiles.
4. **Exercise art:** redraw all sprite sheets in black/gold (not gold-ringed navy art).
5. **Ball drills during "zero basketball" Phase 1:** default kept at walk/jog pace on any flat surface (footwork with a ball, not court play). Change only if the athlete has no ball or no safe space.

### Build decisions for §6.9 step 3 (17 Dec 2026)
6. **`pre` / `iso` are `PRE_MAP` ids** (as in §6.8), resolved by `effEx`. Variants: `plant_jog` (1×3 easy pace, PRIMER), `approach_primer` (2×2 @ ~70%, PRIMER), `pogo_primer` (2×8, PRIMER), `split_iso` and `calf_hold` (ISO). No variant (`null` or absent) = skipped that day; `"skip"` is not used.
7. **Adult test on Wednesday by profile override:** Wk 1/4 Wed `2J` becomes the test for adults (`pf.adult`); Fri `T1` becomes a sub-max approach jump for adults. The engine's "first `FULL` day" rule (§6.10 E) may relocate it later.
8. **Adult Wed calf raise (`5C`):** youth get a Bent-Knee Calf Hold 2×30 s/leg in that slot (ISO); adults the Heavy Slow Calf Raise 3×8, `lc MOD`, `iso calf_hold`. The Mon `1B` calf hold carries the same adult override.
9. **Youth Wk 2 Fri pogos 2×8** so the week stays ≤ 110 contacts (101 · 108 · 102 · 88 for Wk 1–4).
10. **Basic track = Advanced** volumes and engine fields; only the §5 equipment swaps differ.
11. **Pogos on PRIMER days:** youth get `pogo_primer` (2×8); adults skip them (`pf.adult.pre = null`), per §4.3.
12. **Adult Wed plant volume ≤ 12:** the adult ball drill (`3G`) runs 1 set.
13. **New-drill demos:** 1-rep guide text only (`u: ""`); the Player shows no Demo pill until a URL exists. `sl` is not used in Block 1 (no single-leg contacts).

### Build decisions for §6.9 step 4 (17 Dec 2026)
14. **Stage labels** (`STAGES`): 1 Walk-in, 1 step · 2 Jog, 2 steps · 3 Controlled 3-step · 4 3-step game pace · 5 Full approach (doc 03 §4.1). Week caps come from session `stageCap`; sessions without one don't cap.
15. **The tap** sits on drills flagged `gate: "stick"` (Plant & Stick, Mon + Fri), after the last set, and is hidden when the drill is scaled (Primer/Iso) or BW-swapped. The Player stays on the drill until it is answered; unanswered taps also show on the finish screen.
16. **A raise applies from the next session** (later drills in the same session keep the old stage). One raise per session:exercise; ✗ after ✓ undoes it, so a mis-tap can't speed anyone up.
17. **✓ that doesn't qualify** (not Green, deload, below `MOD` day, or at the week cap) is still logged in `S.clean`, and the card says why the stage holds.

### Build decisions for §6.9 step 5 (17 Dec 2026)
18. **Ideal class** comes from the session title (`IDEAL` in data.js: Brake `FULL`, Approach / Link It `MOD`, Micro A `FULL`, Micro B `PRIMER`); a session whose exercises include a test (after the profile override) aims for `FULL`.
19. **Earliest legal day also respects the slot day**: each place in program order keeps its weekday as a floor (max(today, previous + 2 days, slot day)), so a week without games stays Mon / Wed / Fri instead of drifting to every 2nd day. A swapped session takes the earlier slot.
20. **Swap rule**: the reverse order wins only if it gives more sessions at their ideal, or as many with higher ceilings in total.
21. **Density cap**: an over-cap session drops to `PRIMER` (it is not rolled to the next week); the look-ahead may then pick a later day that fits.
22. **A session keeps the ceiling it started at** (`S.ran`, stamped at the first logged set, cleared if every set is undone), so it never rescales half-way, and a finished session reviews as it ran. If it is continued on a later day, today's allowance still caps it. Sessions finished before the engine count as `FULL`.
23. **Starting early** (before the planned day) runs at today's allowance, with a toast. Begin is refused on a game day; a session pinned on a game day shows "Move day" instead.
24. **Minutes when scaled**: the warm-up (6 min youth / 9 adult) is kept and the rest scales with the estimated work + rest time of the moves that remain (adult Primer ≈ 15 min).
25. **Game days UI**: one sheet (weekly chips + the next 3 weeks; tap a date for a one-off game or a bye) opened from Home "Game on…" and Settings. One-offs and byes older than 14 days are pruned. Profile and game days are shared by both gear tracks. The "Who's training?" choice is in Welcome and Settings.
26. **Growth deload** caps jump drills (`c > 0`) at `MOD` inside `effEx`; the −35 % contacts still apply.
27. **Deferred to step 6 (Test view)**: moving a test to the next week when that week has no `FULL` day (§6.10 E) and the "Test moved" note. Until then the test session aims for a `FULL` day, and on a lower day the test drill is skipped.

### Build decisions for §6.9 step 6 (17 Dec 2026)
28. **Test form** replaces the set dots on a `test` drill: standing reach (pre-filled from the last test), standing touch and approach touch (best of 3 each), saved with **Save Test**. Reach 100–300 cm; both touches must be ≥ reach. Saving logs the drill's sets, so the session can complete. Youth heading: "This is a check, not a contest."
29. **Gate**: the pain check comes first (as for any jump); then the test is locked unless Green and no growth deload (lock `test`, never overridable). A locked or skipped (below `FULL`) test doesn't block finishing the session.
30. **Test moved** (§6.10 E, replaces decision 27): a test checkpoint session finished without its test leaves the test **owed**; it rides along (drill `o: "TX"`, block T) on the next unfinished session that runs on a `FULL` day, in any week. Home says "Week N test moved here"; the Progress card says "Test moved". A later checkpoint (Wk 4, Wk 8) supersedes an owed earlier one.
31. **Record**: `S.tests` entries `{d, reach, standTouch, appTouch, wk, sid, at}` (`sid` = checkpoint session, `at` = session it was taken in); re-saving the same checkpoint replaces it. **Dunk gap** = 320 − best approach touch ever, shown with best touch, latest approach jump and cm gained since the first test (Progress tab until the Program Map arrives).

---

## 8. Evidence notes and limits
- Mechanical targets come from **Liu & Zaferiou (2025)**: correlational, adult sample. They tell us *what* to train, not proven doses for 13-year-olds.
- Youth dosing is deliberately conservative. Tendons adapt more slowly than muscle, and muscle–tendon imbalance during growth is linked to tendon pain (Mersmann et al., 2017; a 2021 trial of functional high-load exercise in 12–14-year-old handball players).
- Eccentric training in youth athletes improved strength, jump, sprint and change-of-direction measures (Bright et al., 2023, systematic review), which supports *controlled* eccentric braking work at this age.
- Adult rules reflect Achilles rupture epidemiology: basketball is the leading cause, most cases are in men aged 20–40, and the incidence is rising in 40–59-year-olds (US emergency-department data, PMC6259075).
- Not medical advice. Persistent pain, limping or swelling → stop jumping and see a sports physiotherapist (existing Red rule).

### References
- Liu JM, Zaferiou A. Front Sports Act Living. 2025;7:1597058. doi:10.3389/fspor.2025.1597058
- Mersmann F, Bohm S, Arampatzis A. Imbalances in the development of muscle and tendon as risk factor for tendinopathies in youth athletes. Front Physiol. 2017;8:987. doi:10.3389/fphys.2017.00987
- Functional high-load exercise and patellar tendon pain in adolescent male handball players (12–14 y). 2021. PMC7987778
- Bright TE, et al. Building for the future: eccentric resistance training in youth athletes. Sports Med. 2023;53:1219–1254. doi:10.1007/s40279-023-01843-y
- Epidemiology of Achilles tendon ruptures in the United States (NEISS). PMC6259075
