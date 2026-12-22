# 04 · Phase 2 Upgrade Spec: In-Season "Keep the Bounce"
**Program:** Dunk Plan · Phase 2 (in-season, repeating weekly)
**Builds on:** `01` (mechanics) · `02` (profiles, Dynamic Scheduling Engine §6.10) · `03` (speed stages 4–5, Plant & Go, gated Max Touch, `touches`)
**Status:** Approved 17 Dec 2026 (see §7). Implemented 17 Dec 2026 (§6.5 steps 1–6; build decisions in §7.4).
**Amended by:** spec 14 (22 Dec 2026): Micro A is shown as "Full Workout", Micro B as "Pre-Practice".
**Date:** 17 Dec 2026

> **Amended by spec 13 (21 Dec 2026, implemented): core movements.** Exercises are grouped as 11 movements + the Jump Test with variants under one record; Swing is retired from Micro B; Micro A Hinge / Single-Leg Squat goes to 3 sets. See `13_core_movements.md`.

> **Amended by spec 09 (18 Dec 2026): no form-only drills.** Plant-Position Iso, Drop to Stick and In-Place Snap-Down to Stick are retired; every skill rep is the whole jump (see `09_no_form_only_drills.md`).

> **Amended by spec 07 (18 Dec 2026): one exercise per movement.** Exercise names in this spec that §3 of spec 07 merges (e.g. Approach Footwork, Plant & Stick, Plant & Go, Sub-Max / 2-Foot Approach Jump & Reach → **Approach Jump**; Ball Gather drills → **Approach Jump with Ball**) are one exercise; youth, adult, week, light-day and no-equipment differences become a **Modify line** (`md`), not a new name. Micro A = Approach Jump (alt + max weeks); Micro B = Approach Jump with Ball + 1-Foot Approach Jump. The adult Achilles rule scales Approach Jump to sub-max; the monthly check replaces Approach Jump. **Built 18 Dec 2026:** names and o-codes in the tables below are pre-merge history; spec 07 §3 (names) and §4 (approach rows) plus `data.js` are the reference.

---

## 0. Summary

In season, games and practices supply most of the jumping. Phase 2 has one job: **keep what Phase 1 built** (approach speed, braking, average force, tendon capacity) **without adding fatigue before games.**

The upgraded Phase 2:

1. **Keeps the two sessions and their IDs:** `P2-Micro_A` and `P2-Micro_B` (runtime `P2-W<n>-Micro_A/B`), ≈13–15 min each.
2. **Gives each a clear job:** **Micro A = KEEP THE ENGINE** (the one real session of the week, on the day furthest from games). **Micro B = PRIME** (short, pre-practice or day-before-game).
3. **Carries the Phase 1 chain forward:** Plant & Go stays every week; **Max Touch every second week** (both profiles) when gated, with extra sub-max approach jumps in the weeks between; ball work stays in Micro B.
4. **Lets the Scheduling Engine run the week:** it now also knows **practice days**, so a schedule like "practice Wed + Fri, games Sat + Sun" (the current default) or any other mix places and scales automatically.
5. **Adds a monthly check:** a short jump-and-reach retest every 4 in-season weeks on a `FULL` day, so the Program Map keeps showing the dunk gap during the season.
6. **Holds safety rules over performance:** youth growth deload, pain location gates and adult Achilles checks all carry over. A hard cap on "hard days" protects the week.

---

## 1. What Phase 2 must preserve (from doc 01's problems)

| # | Quality | Minimum weekly dose to keep it | Where |
|---|---|---|---|
| P1 | Controllable approach speed | ≥1 set of approach jumps at the athlete's earned stage | Micro A (Plant & Go / Max Touch), Micro B (sub-max) |
| P2 | Braking / 2nd-leg block | ≥1 set of Plant & Go | Micro A |
| P3 | Anterior first-foot plant | Footwork each session | Both |
| P4 | Low bottom position | 1 single-leg depth strength exercise | Micro A (RFESS / split squat) |
| P5 | High average force | 1 heavy lift + max-intent jumps when gated | Micro A |
| P6 | Both legs | Alternate leg order; 1-foot jumps in Micro B | Both |
| P7 | Force with ball | Ball gather jump | Micro B |
| P8 | Max-height practice | **Max Touch set**: every 2nd week, both profiles (gated); sub-max approach set in between | Micro A |
| Tendon | Calf / patellar capacity | Isometric or heavy slow calf work twice a week | Both |

---

## 2. Side-by-side: Old Phase 2 vs Upgraded Phase 2

| | **Old Phase 2** | **Upgraded Phase 2** |
|---|---|---|
| Sessions | Micro A (Tue), Micro B (Fri, pre-practice), 13 min each | Micro A + Micro B, ≈13–15 min, **placed by the engine** around games and practices |
| Schedule | Fixed: Mon rest · Tue A · Wed practice · Thu rest · Fri B + practice · Sat/Sun games | Default stays the same; any game/practice pattern supported |
| Approach work | Micro B: sub-max 3-step jump 2×3 | Micro A: **Plant & Go** + gated **Max Touch**; Micro B: sub-max 1-foot + 2-foot approach |
| Braking | None | Plant & Go every week |
| Ball | None | Micro B: Ball Gather → Jump & Reach |
| Strength | Trap-bar DL (A), KB swing (B) | RFESS or Trap-bar DL (A, alternating weeks), KB swing (B) |
| Tendon | Wall sit + pogo (A), calf hold (B) | Calf hold (youth) / heavy slow calf raise (adult) in A; calf hold in B; pogo only in A, low volume |
| Testing | None | Monthly jump-and-reach check + every Max Touch logged |
| Practice days | Fixed in the data | User-set; engine-aware |

### Drill mapping

| Old | Upgraded | Solves |
|---|---|---|
| Micro A: Wall Sit + Ankle Pogo | **Approach Footwork** + **Plant & Go 2×3** (+ Pogo 1×10 if `FULL`) | P1, P2, P3, P5 |
| Micro A: Trap-Bar Deadlift | **Trap-Bar DL 2×4** (odd weeks) / **RFESS 2×5** (even weeks) | P4, P5 |
| Micro A: Side Plank | **Side Plank** or **Pallof Hold** (alternating) | Core |
| none | **Max Rim/Target Touch 1×3** (gated, `FULL` day) | P1, P5, P8 |
| none | **Calf Hold** (youth) / **Heavy Slow Calf Raise** (adult) | Tendon |
| Micro B: Bent-Knee Calf Hold | **Bent-Knee Calf Hold 1×30 s/leg** | Tendon |
| Micro B: Sub-max 3-step approach jump | **Footwork with dribble** → **2-Foot sub-max approach 2×2** + **1-Foot approach 1×2/leg** | P1, P3, P6 |
| none | **Ball Gather → 2-Foot Jump & Reach 1×2** | P7 |
| Micro B: KB Swing / Pull-through | **KB Swing 2×6** (fast, light) | P5 |

---

## 3. Session templates

### MICRO A · KEEP THE ENGINE (ideal `FULL`, minimum `MOD`) · ≈15 min youth / ≈17 min adult

| Order | Exercise | Sets × Target | Rest | c/set | `lc` | Cue (<60 chars) |
|---|---|---|---|---|---|---|
| 0 | Approach Footwork, game pace | 1 × 3 each order | 30 s | 0 | PRIMER | Rhythm first: long last step, foot lands ahead. |
| 1 | Plant & Go (2-foot) | 2 × 3 | 75 s | 3 | FULL | Plant, sink, then drive up hard. Reach high. |
| 2 | **Max Rim/Target Touch** (gated, Max week) · else **2-Foot Approach Jump ~85%** | 1 × 3 · else 2 × 3 | 120 s · 75 s | 3 | FULL · MOD | Full run, plant ahead, sink, explode. Reach! |
| 3 | Ankle Pogo Hops (only on `FULL` days) | 1 × 10 | 45 s | 10 | MOD | Stiff knees, quick bounce off your toes. |
| 4A | Trap-Bar DL (odd wks) / RFESS (even wks) | 2 × 4 / 2 × 5 per leg | → 4B | 0 | MOD | Push the floor away, hips and chest rise together. |
| 4B | Calf Hold (youth) / Heavy Slow Calf Raise (adult) | 2 × 30 s/leg / 3 × 8 | 45 s | 0 | ISO / MOD | Hands on wall, knee bent, heel half up. Hold still. |
| 5 | Side Plank (odd) / Pallof Hold (even) | 1 × 30 s / side | 0 | 0 | ISO | Hips stacked and high, glutes tight. |

On a `MOD` day the engine scales: Plant & Go → sub-max approach jump (no stick, 80%), Max Touch and Pogo removed.

### MICRO B · PRIME (`PRIMER`) · ≈13 min, ideally right before practice or the day before a game

| Order | Exercise | Sets × Target | Rest | c/set | `lc` | Cue |
|---|---|---|---|---|---|---|
| 0 | Approach Footwork with dribble | 1 × 3 each order | 30 s | 0 | PRIMER | Dribble in, gather on the long step. Eyes up. |
| 1 | 2-Foot Approach Jump, sub-max (~80%) | 2 × 2 | 60 s | 2 | PRIMER | Plant ahead, sink, then drive up through both legs. |
| 2 | 1-Foot Approach Jump, sub-max | 1 × 2 / leg | 45 s | 2 | PRIMER | Last step quick, drive knee up, reach high. |
| 3 | Ball Gather → 2-Foot Jump & Reach (~80%) | 1 × 2 | 45 s | 2 | PRIMER | Gather, plant ahead, sink, rise with the ball. |
| 4 | Russian KB Swing (light, fast) | 2 × 6 | 30 s | 0 | PRIMER | Snap hips forward, arms loose. Power from glutes. |
| 5 | Bent-Knee SL Calf Hold | 1 × 30 s / leg | 0 | 0 | ISO | Hands on wall, knee bent, heel half up. Hold still. |

Total jump contacts in Micro B ≈ 12: deliberately low, because practice follows.

### 8-min Holds routine (overloaded weeks)
Offered when §4.2 step 5 applies, or whenever the engine scales a session to `ISO`. Optional, logged like a session (`P2-W<n>-Holds`, runtime only).

| Order | Exercise | Sets × Target | Rest | `lc` | Cue |
|---|---|---|---|---|---|
| 1 | Bilateral Wall Sit | 2 × 40 s | 30 s | ISO | Thighs level, heels flat, back on wall. Breathe. |
| 2 | Bent-Knee SL Calf Hold | 2 × 30 s / leg | 20 s | ISO | Hands on wall, knee bent, heel half up. Hold still. |
| 3 | Split-Stance Plant Iso | 1 × 20 s / side | 20 s | ISO | Front foot ahead, hips low, push both feet down. |
| 4 | Side Plank | 1 × 20 s / side | 0 | ISO | Hips stacked and high, glutes tight. |

### Monthly check (every 4th in-season week)
Replaces Micro A item 2 (Max Touch) on that week's first `FULL` day: **standing reach · standing jump-and-reach · approach jump-and-reach** (best of 3), same protocol as doc 02 §3. The Program Map plots it alongside the Phase 1 tests and `touches`. No `FULL` day that week → moves to the next week.

---

## 4. Scheduling: engine additions

### 4.1 Practice days as load events
New setting `S.settings.practices = ["Wed","Fri"]` (+ one-off `practiceDates`, `noPractice`), set the same way as games.

| Day relative to a practice | Allowance effect |
|---|---|
| Practice day | Extra session allowed only if `PRIMER` and done **before** practice (Micro B). Otherwise `NONE`. |
| Day after practice (P+1) | Cap at `MOD` |
| Game rules (doc 02 §6.10 B) | Unchanged and still win when stricter |

### 4.2 In-season placement
1. **Micro A** → the day with the **highest allowance** in the week (prefer `FULL`; earliest on ties), at least 2 days after Micro B.
2. **Micro B** → the **last practice day before the next game** (done pre-practice), else the G−1 day (`PRIMER`), else any `PRIMER`+ day ≥2 days from Micro A.
3. **Hard-day cap:** games + practices + `MOD`/`FULL` sessions ≤ **5 per rolling 7 days** (youth and adult). Over the cap → Micro A scales to `PRIMER`/`ISO` (holds + footwork) for that week.
4. **Rest day:** at least **1 day per week with nothing scheduled** (no game, practice or session). The engine never places a session there; the default is the day after the last game of the week.
5. **No placement possible** (e.g. games Tue/Thu/Sat + practices Mon/Wed/Fri) → the app shows "Full week: holds only" and offers the **8-min Holds routine** (§3).

### 4.3 Default week (current schedule) under the engine

| Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|
| Rest (G+1) | **Micro A** (`FULL`: ≥2 days post-game, 4 days pre-game) | Practice | Rest (P+1 → no session needed) | **Micro B** pre-practice + Practice | Game | Game |

Same outcome as today's fixed schedule, but it now adapts when games or practices move.

### 4.4 Athlete override (load management)
Athletes can always override the engine's **load-management** decisions: a scaled-down session ("Game tomorrow · Primer version"), the hard-day cap, the rest-day guard, or a placement warning. The Today card shows **"Do full session anyway"**; tapping it asks once ("Load warning: <reason>. Continue?") and then runs the unscaled session.

- **Every override is logged:** `S.overrideLog = [{ d, sid, rule, from, to, profile }]` (e.g. `rule:"G-1"`, `from:"PRIMER"`, `to:"FULL"`). The Program Map shows a small ⚠ on that day, and Settings → History lists them.
- **Not overridable (safety, unchanged):** Pain **Red** (no jumping), the pain check before jump drills, the growth-spurt deload, and the gates on **tests and Max Touch** (Stage 5 + Green + no deload). An override can raise the *load class*; it cannot unlock a gated max or skip a safety rule.
- Applies to all phases (Block 1, Block 2, Phase 2), because it is an engine-level feature (doc 02 §6.10).

---

## 5. Profile differences

### Youth (13, growing)
- **Max Touch every second in-season week** ("Max weeks": season weeks 2, 4, 6 …), only with Stage 5, Pain Green, no growth deload and a `FULL` day; 1×3 touches. If a Max week has no `FULL` day it moves to the next week, then the cycle continues from there. Non-Max weeks keep momentum with 2×3 sub-max approach jumps (~85%).
- **Adults:** same every-second-week Max weeks as youth (decision 17 Dec 2026), plus the 48 h no-max-before-a-game rule (doc 03).
- **Growth deload** (≥0.5 cm/month) → Micro A runs at `MOD` for 2 weeks (no Max Touch, no Pogo), with contacts −35% (existing rule).
- **Pain location** (doc 03 §6.5): knee bump or heel pain lasting into the next morning → Micro A becomes holds + strength only that week; Micro B jumps drop to footwork only.
- **Height log monthly** stays (drives deload). The monthly check is a good moment to prompt it.
- **Sleep and recovery** guardrails stay (8.5–9.5 h).

### Adult / Masters (39)
- **Micro A ≥3 days before any game** for Max Touch (engine: `FULL` already guarantees this).
- **Heavy Slow Calf Raise 3×8 in Micro A every week**, not optional: in season, game load alone is the Achilles risk.
- **Achilles morning check** before Micro A; stiffness ≥3/10 → Plant & Go and Max Touch become sub-max approach jumps.
- **Warm-up +2 min** before Micro A (calf raises, ankle rocks, build-up jogs).
- Two games in 2 days (e.g. Sat + Sun) → the following G+1 **and** G+2 days cap at `ISO` / `MOD`.

---

## 6. App integration (additions to docs 02–03)

### 6.1 Invariants
`P2-Micro_A`, `P2-Micro_B` and runtime `P2-W<n>-Micro_A/B` unchanged. Pain gate, Amber, deload, offline-first and <60-character cues unchanged. Unreleased app, so no migration.

### 6.2 Data
- Rewrite `P2-Micro_A` / `P2-Micro_B` in `DATA` and `DATA_BASIC` per §3, with `lc`, `pre`/`iso`, `pf` (adult), `max`/`mx`, `touch`, `ql`, `mp`, `sl`, `foot` fields as defined in docs 02–03.
- Alternating content uses the existing `wk` override, keyed by **parity** for Phase 2: `alt:{ odd:{…}, even:{…} }` (Trap-bar DL ↔ RFESS; Side Plank ↔ Pallof).
- Replace the fixed Phase 2 rows in `schedule` with **defaults** the engine reads: games `["Sat","Sun"]`, practices `["Wed","Fri"]`, rest-day preference `"Mon"`.

### 6.3 State
```js
settings: { ..., practices:["Wed","Fri"], practiceDates:[], noPractice:[] }
checks:   [ { d:"2027-04-02", wk:4, reach:230, standTouch:262, appTouch:279 } ]  // or reuse tests[] with kind:"monthly"
```

### 6.4 Logic
1. **`allowance(date)`**: add the practice rules (§4.1); the most restrictive rule still wins.
2. **`placeWeekP2(weekStart)`**: in-season placement (§4.2), returning `{ microA:date, microB:date, scaledTo }`. Replaces `rollPlan()`'s fixed weekday offsets for Phase 2 only.
3. **Hard-day counter** `hardDays(date)` (§4.2 step 3) and the **rest-day guard**.
4. **Monthly check** every 4th Phase 2 week on the first `FULL` day; prompt a height entry at the same time.
5. **Program Map, in-season view:** week strip shows game (●) / practice (◐) / session (★) icons; header shows "Season week N · best touch · dunk gap".
6. **Override + log** (§4.4): `overrideSession(sid, date)` sets a per-session `force` flag, writes `S.overrideLog`, and `effEx()` skips day-allowance scaling for that session only. Safety gates still apply.
7. **Max-week counter** (youth): `isMaxWeek(seasonWeek)`; the cycle shifts if a Max week had no `FULL` day.
8. **Phase switch:** after `P1-W8` the app enters Phase 2 automatically (existing). Settings also gets **"Season started early → switch to in-season now"**, which keeps earned speed stages.

### 6.5 Build order (after docs 02 and 03)
1. Practice-day settings + `allowance()` practice rules.
2. `placeWeekP2()` + hard-day cap + rest-day guard (unit-test with: default week; games Sat only; games Tue/Sat; games Tue/Thu/Sat + practices Mon/Wed/Fri; double-header Sat/Sun).
3. Rewrite Micro A/B data (both tracks) with parity alternation.
4. Monthly check + height prompt.
5. In-season Program Map view + "Switch to in-season" setting.
6. Override flow + `overrideLog` + History list; 8-min Holds routine.

---

## 7. Decisions (17 Dec 2026)
1. **Default in-season pattern:** games Sat + Sun, practices Wed + Fri as defaults; athletes can edit them.
2. **Max Touch in season:** every second week (Max weeks) for **both** youth and adults, with sub-max approach jumps in between to keep momentum (adults changed from weekly, 17 Dec 2026).
3. **Overloaded weeks:** offer the 8-min Holds routine. Athletes may override any load-management warning; every override is logged (§4.4). Safety gates are not overridable.

---

### 7.4 Build decisions (17 Dec 2026, implementation)
- **Micro A never goes on a practice day** (only a pre-practice primer fits there). A week with no non-practice, non-rest day at `PRIMER`+ is a **full week**: Micro A/B are flagged "Full week: holds only", Home shows the Holds card, and the week counts as finished when it ends.
- **Ankle Pogo** carries `lc: FULL` with no variant, so it runs only on `FULL` days as §3 says (the table's `MOD` would have kept it on `MOD` days).
- **Micro A item 2 has no primer variant:** on a `PRIMER`/`ISO`-capped Micro A it drops out (holds + footwork, §4.2 step 3). Plant & Go → `go_submax` (MOD) → `split_iso`.
- **Max-week cycle:** a past Max week whose Micro A logged neither a max set, a `FULL` ceiling nor a monthly check moves the next Max week to the following week. Future weeks assume the normal cycle.
- **Monthly check** = Micro A item 2 swapped for `MONTHLY_EX` (o `TM`) on a `FULL` day from season week 4, every 4 weeks; stored in `tests[]` with `kind:"monthly"` and `wk` = season week. Optional height field when a height is due.
- **Override:** `S.force[sid] = {d}` lifts the ceiling to `FULL` for today only; `S.ran` stamps the engine's raw ceiling, so Max Touch and tests still read the real day. Not offered on game days or when the session is already `FULL`.
- **Adult double-header G+2 = MOD** is an engine-wide rule (all phases). With the default Sat + Sun games, adults therefore run Micro A at `MOD` and never reach Max Touch in those weeks (the doc 03 "2+ games in the week" rule already blocks it); Max weeks apply in weeks with ≤ 1 game.
- Defaults (games Sat + Sun, practices Wed + Fri) are seeded once on entering Phase 2, only into empty lists.

## 8. Evidence notes and limits
- Phase 2 keeps the qualities that best separated high jumpers in **Liu & Zaferiou (2025)** (adult, correlational, two-foot running jumps). The maintenance doses here are a coaching judgement, not values from that study.
- Low in-season dosing reflects the youth tendon-adaptation and adult Achilles-risk evidence summarised in doc 02 §8.
- Not medical advice. Persistent pain, limping or swelling → stop jumping and see a sports physiotherapist (existing Red rule).
