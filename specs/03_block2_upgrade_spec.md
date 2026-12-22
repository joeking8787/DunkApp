# 03 · Block 2 Upgrade Spec: Launch (Weeks 5–8)
**Program:** Dunk Plan · Phase 1 · Block 2 (Weeks 5–8)
**Builds on:** `01_liu_scientific_synthesis.md` (mechanics) · `02_block1_upgrade_spec.md` (Block 1, profiles, Dynamic Scheduling Engine)
**Status:** Approved 17 Dec 2026 (see §7). Built 17 Dec 2026 (§6.8 steps 1–6; sprites pending).
**Amended by:** spec 14 (22 Dec 2026): session titles are now Quick Jump Day, Layup Day, Ball Day (Test Day in week 8).
**Date:** 17 Dec 2026

> **Amended by spec 13 (21 Dec 2026, implemented): core movements.** Exercises are grouped as 11 movements + the Jump Test with variants under one record; Swing and Dead Bug are retired; B2 Wed gets a Squat in Swing's slot and B2 Fri Hinge goes to 3 sets. See `13_core_movements.md`.

> **Amended by spec 09 (18 Dec 2026): no form-only drills.** Plant-Position Iso, Drop to Stick and In-Place Snap-Down to Stick are retired; every skill rep is the whole jump (see `09_no_form_only_drills.md`).

> **Amended by spec 07 (18 Dec 2026): one exercise per movement.** Exercise names in this spec that §3 of spec 07 merges (e.g. Approach Footwork, Plant & Stick, Plant & Go, Sub-Max / 2-Foot Approach Jump & Reach → **Approach Jump**; Ball Gather drills → **Approach Jump with Ball**) are one exercise; youth, adult, week, light-day and no-equipment differences become a **Modify line** (`md`), not a new name. Plant & Go's progression tap moves to Approach Jump; Max Touch becomes the gated max effort of Approach Jump (Modify · Max week), gates unchanged. **Built 18 Dec 2026:** names and o-codes in the tables below are pre-merge history; spec 07 §3 (names) and §4 (approach rows) plus `data.js` are the reference.

---

## 0. Summary

Block 1 taught the **pre-take-off chain** at controlled speed: plant ahead, brake, sink, stick. Block 2 turns that chain into **jumping**:

```
Block 1: approach → plant → brake → STICK                 (control)
Block 2: approach → plant → brake → LAUNCH (and reach high) (conversion)
```

The upgraded Block 2:

1. **Keeps the weekly skeleton**: 3 sessions in Mon/Wed/Fri slots, placed and scaled by the **Dynamic Scheduling Engine** (doc 02 §6.10). No engine changes are needed, only new data.
2. **Gives each day a job:** **Mon = BRAKE & BOUNCE**, **Wed = LAUNCH**, **Fri = GAME SPEED** (with ball). The current Mon and Wed are identical.
3. **Progresses week by week:** **5 One-Leg Takeoff → 6 Build the Approach → 7 Max Rim Touch → 8 Peak Week + Retest**. These match the week names already on the Program Map design.
4. **Replaces "stick" with "go":** the plant now flows straight into a jump (P2 braking → P5 upward force).
5. **Adds both take-off styles:** two-foot (studied by Liu) and one-foot/layup (common for dunks, but *not* in the Liu data, so treated as skill practice).
6. **Makes max jumps a gated reward**, not a week number: max rim touches unlock from earned **Speed Stage 5**, Pain Green, no deload and a `FULL` day.
7. **Ends with a Week 8 retest**, so the Program Map shows real change against the Week 1 baseline.

---

## 1. Mechanical problems: Block 2 targets (from doc 01)

| # | Problem | Block 1 got to… | Block 2 takes it to… |
|---|---|---|---|
| **P1** | Controllable approach speed | Controlled 3-step jog (youth ≈6/10) | **Game-pace 3-step → full 4–5-step approach**, earned |
| **P2** | Braking, 2nd-leg block | Brake and **stick** | Brake and **redirect up** with no pause (Plant & Go, Rebound Jumps) |
| **P3** | First foot planted ahead | Rehearsed at low speed | Holds at game speed, both take-off styles |
| **P4** | Low bottom position | Strength at depth (pause squat, iso) | Single-leg depth strength (RFESS) + loaded plant iso |
| **P5** | High average force on the way up | Strength base | **Maximal-intent jumps** after the brake; cue "drive hard", never "be quick" |
| **P6** | Both legs plant/block | Alternate leg order | Alternate order **plus** single-leg take-offs and lateral bounds on both legs |
| **P7** | Force with ball | Gather → plant → stick (jump Wk 3) | Gather → jump & reach with ball every Fri; one-foot gather layups |
| **P8** | Specific max-height practice | Sub-max only (+ 2 tests) | **Max rim/target touches** Wk 7–8, logged every time |

> Liu found contact time was **not** related to jump height; average force was. So Block 2 cues are "**sink, then drive hard**", never "get off the ground fast". That's the opposite of many generic plyometric programs.

---

## 2. Side-by-side: Old Block 2 vs Upgraded Block 2

### 2.1 Structure

| | **Old Block 2** | **Upgraded Block 2** |
|---|---|---|
| Sessions/week | 3 (Mon/Wed/Fri) | 3, placed and scaled by the Scheduling Engine |
| Day themes | Mon = Wed; Fri swaps SL Pogo → Lateral Bound | Mon **BRAKE & BOUNCE** · Wed **LAUNCH** · Fri **GAME SPEED** |
| Week-to-week change | None (Wk 5 = Wk 8) except Max Rim Touch in Wk 7–8 | Speed stage, intent and volume progress weekly; Wk 8 tapers + retests |
| Session length | 20 min | Youth ≈ 22 min · Adult ≈ 25 min · Primer ≈ 15 min |
| Approach jumps | 2×3 "Penultimate-to-Stick" @80–85%, every session | Plant & Go (2-foot) + 1-foot Approach Jump + 2-foot Approach/Max Touch; speed earned |
| Reactive work | SL Pogo 2×10/leg (20 contacts/set) Mon/Wed | Low Box Rebound Jump (Wk 6+) + reduced SL Pogo; "drive hard" cue |
| With-ball work | **None** | Every Fri: Ball Gather → Jump & Reach; one-foot gather layup jumps |
| Max jumps | Wk 7–8, replaces exercise `o:"2A"` if Green and no deload | Gated by **Stage 5 + Green + no deload + `FULL` day**; best touch logged |
| Testing | None | **Wk 8 retest** (same protocol as Wk 1/4) |
| Youth heel/tendon care | 6–8 kg eccentric heel drop from Wk 5, no extra gate | BW in Wk 5, ≤4 kg from Wk 6 only if no heel pain |
| Problems covered | P1 (partly), P5, P6 (partly) | P1–P8 all covered |

### 2.2 Drill-by-drill mapping

| Slot | **Old exercise** | **Upgraded exercise** | Solves | Why |
|---|---|---|---|---|
| Prep | none | **Approach Footwork at game pace** (+ ball on Fri) | P1, P3, P6 | Grooves rhythm at the new speed before any jump |
| A | SL Wall Sit 2×35 s | **SL Wall Sit** (kept, Mon) + **Loaded Plant-Position Iso** (Wed) | P3, P4, tendon | Keeps the tendon hold; loads the exact plant stance |
| B1 | SL Pogo Hops 2×10/leg | **SL Pogo Hops** 2×8/leg (youth) / 2×6 (adult), Mon only | P5, P6 | Same quality, about half the single-leg ankle volume (Sever's / Achilles care) |
| B2 | 3-Step Penultimate-to-Stick 2×3 | **Plant & Go** (approach → plant → brake → jump & reach) | **P1, P2, P3, P5** | Converts Block 1's stick into a jump, with the brake still visible |
| B3 | none (Fri: Lateral Bound) | **Low Box Rebound Jump** (Wk 6+; Wk 5 = Drop to Stick) | **P2, P5** | Brake vertical speed and turn it straight into upward force |
| B4 | none | **1-Foot Approach Jump & Reach** (layup take-off), both legs | P1, P3, P6, P8 | The other dunk take-off; skill practice (outside Liu's data) |
| B5 | Max Rim Touch Wk 7–8 (`2A` swap) | **2-Foot Approach Jump & Reach → Max Rim/Target Touch** (gated) | **P1, P5, P8** | Max intent only when earned; every best touch logged |
| B6 | Lateral Bound to Stick (Fri) | **SL Lateral Bound to Stick** (kept, Fri) | P2, P6 | Single-leg braking in the frontal plane |
| B7 | none | **Ball Gather → 2-Foot Jump & Reach** + **1-Foot Gather Layup Jump** (Fri) | **P7**, P8 | Force production with busy arms, both take-off styles |
| C1 | RFESS 2×6 | **RFESS** (kept, Mon) | P3, P4 | Single-leg strength at depth, the low plant position |
| C2 | KB Swing 2×10 | **KB Swing** (kept, Wed) | P5 | Fast hip extension for the upward push |
| C3 | none | **Trap-Bar Deadlift** 2×5 (Fri) | P5 | Keeps heavy bilateral force in the week |
| D1 | Weighted Eccentric Heel Drop 6–8 kg | **Eccentric Heel Drop**: youth BW→≤4 kg gated; adult loaded + **Heavy Slow Calf Raise** | Tendon (Achilles) | Profile-specific tendon load |
| D2 | Pallof Press Hold | **Pallof Press Hold** (kept) + Dead Bug (Fri) | Core | Unchanged purpose |
| Test | none | **Jump-and-Reach Retest** (Wk 8) | Outcome | Shows change from Wk 1 baseline and Wk 4 |

---

## 3. Upgraded Block 2: session templates (base = Youth, ≈22 min)

Contacts (`c`) = one per landing or take-off rep, so the pain gate, Amber −50% and growth deload −35% apply automatically. `lc` = load class used by the Scheduling Engine (doc 02 §6.10).

### MON · BRAKE & BOUNCE

| Order | Exercise | Sets × Target | Rest | c/set | `lc` | Cue (<60 chars) | Solves |
|---|---|---|---|---|---|---|---|
| 0 | Approach Footwork, game pace | 1 × 3 each order | 30 s | 0 | PRIMER | Rhythm first: long last step, foot lands ahead. | P1, P3, P6 |
| 1 | Plant & Go (2-foot) | 3 × 3 (alternate order) | 75 s | 3 | FULL | Plant, sink, then drive up hard. Reach high. | P1, P2, P3, P5 |
| 2 | Drop to Stick (Wk 5) → Low Box Rebound Jump (Wk 6+) | 2 × 4 | 60 s | 4 | FULL | Land, sink a little, drive straight up hard. | P2, P5 |
| 3 | SL Pogo Hops | 2 × 8 / leg | 45 s | 16 | MOD | Stiff ankle, bounce tall. Stop if heel hurts. | P5, P6 |
| 4A | Rear-Foot Elevated Split Squat | 2 × 6 / leg | → 4B | 0 | MOD | Torso tall, sink deep, drive through front foot. | P3, P4 |
| 4B | Eccentric Heel Drop (profile-gated load) | 2 × 6 / leg | 60 s | 0 | MOD | Up on 2 feet, lower on 1 over 3s. | Tendon |
| 5A | SL Wall Sit | 2 × 30 s / leg | → 5B | 0 | ISO | Thigh level, hips square, one foot up. | Tendon, P4 |
| 5B | Pallof Press Hold | 2 × 30 s / side | 30 s | 0 | ISO | Press out, resist the twist, stay square. | Core |

### WED · LAUNCH

| Order | Exercise | Sets × Target | Rest | c/set | `lc` | Cue | Solves |
|---|---|---|---|---|---|---|---|
| 0 | Approach Footwork, game pace | 1 × 3 each order | 30 s | 0 | PRIMER | Rhythm first: long last step, foot lands ahead. | P1, P3 |
| 1 | 1-Foot Approach Jump & Reach (layup take-off) | 2 × 3 / leg | 60 s | 3 | MOD | Last step quick, drive knee up, reach high. | P1, P3, P6, P8 |
| 2 | 2-Foot Approach Jump & Reach → **Max Rim/Target Touch** (when gated) | 3 × 3 sub-max · **Max: 2 × 3, 2 min rest** | 75 s / 120 s | 3 | MOD / **FULL** (max) | Full run, plant ahead, sink, explode. Reach! | P1, P5, P8 |
| 3 | Russian KB Swing | 2 × 10 | 45 s | 0 | MOD | Snap hips forward, arms loose. Power from glutes. | P5 |
| 4 | Loaded Plant-Position Iso (DBs) | 2 × 20 s / side | 45 s | 0 | ISO | Front foot ahead, hips low, push both feet down. | P3, P4 |
| 5 | Side Plank | 2 × 20 s / side | 30 s | 0 | ISO | Hips stacked and high, glutes tight. | Core |

### FRI · GAME SPEED (with ball)

| Order | Exercise | Sets × Target | Rest | c/set | `lc` | Cue | Solves |
|---|---|---|---|---|---|---|---|
| 0 | Approach Footwork with dribble | 1 × 3 each order | 30 s | 0 | PRIMER | Dribble in, gather on the long step. Eyes up. | P1, P7 |
| 1 | Ball Gather → 2-Foot Jump & Reach *(Wk 8 FULL day: replaced by Retest)* | 3 × 2 | 75 s | 2 | MOD (FULL Wk 7–8) | Gather, plant ahead, sink, rise with the ball. | P7, P2, P5 |
| 2 | 1-Foot Gather Layup Jump | 2 × 2 / leg | 60 s | 2 | MOD | Gather, last step, knee up, ball high. | P7, P6, P8 |
| 3 | SL Lateral Bound to Stick | 2 × 4 / leg | 45 s | 8 | MOD | Bound sideways, land on one foot, freeze 2s. | P2, P6 |
| 4A | Trap-Bar Deadlift | 2 × 5 | → 4B | 0 | MOD | Push the floor away, hips and chest rise together. | P5 |
| 4B | Bent-Knee SL Calf Hold | 2 × 30 s / leg | 45 s | 0 | ISO | Hands on wall, knee bent, heel half up. Hold still. | Tendon |
| 5 | Dead Bug | 2 × 8 | 30 s | 0 | ISO | Low back flat, reach long, breathe out. | Core |

### Week 8 Retest
Same protocol as doc 02 §3 (standing reach · standing jump-and-reach · approach jump-and-reach, best of 3). It runs on the first `FULL` day of Week 8 with Pain Green and no deload. In Week 8 the approach test uses the athlete's **current earned stage** (full approach if Stage 5). The Program Map shows **Δ standing jump, Δ approach jump and the new dunk gap** against Week 1 and Week 4.

---

## 4. Week-by-week progression

### 4.1 Speed stages (extends doc 02)

| Stage | Approach | Earned by |
|---|---|---|
| 1 | Walk-in, 1 step | Start |
| 2 | Jog, 2 steps | Clean stick session (doc 02 gate) |
| 3 | Controlled 3-step (≈6/10) | Clean stick session |
| **4** | **3-step at game pace (≈8/10)** | Clean session of **Plant & Go**: every rep planted ahead, no stutter step, landing quiet, Green |
| **5** | **Full approach, 4–5 steps, max intent** | Clean Plant & Go at Stage 4 on a `FULL` or `MOD` day, Green, no deload |

The progression tap moves from Plant & Stick (Block 1) to **Plant & Go** in Block 2: "Every plant ahead, no stutter, landed quiet? ✓ / ✗".

### 4.2 Youth (13, growing)

| Week | Theme | Stage cap | Plant & Go | Rebound | Approach jumps | Ball (Fri) | Tendon load |
|---|---|---|---|---|---|---|---|
| **5** | **One-Leg Takeoff** | 4 | 3×3 | Drop to Stick 2×4 (20 cm) | 1-foot 2×3/leg @ ~75%; 2-foot 3×3 @ ~80% | 3×2 gather jump, sub-max | Heel drop **BW** |
| **6** | **Build the Approach** | 4 | 3×3 | **Rebound 2×4 from 20 cm** | 1-foot @ ~80%; 2-foot @ ~85% | 3×2 | Heel drop ≤4 kg **if no heel pain** in Wk 5 |
| **7** | **Max Rim Touch** | **5** (if earned) | 2×3 | Rebound 2×4 | **Max Touch 2×3** (Wed, if gated), else 3×3 @ 85% | 2-foot with ball at max intent if gated | Hold |
| **8** | **Peak Week + Retest** | 5 | 2×2 (−30% volume) | 1×4 | Max Touch 1×3, then **Retest** on the `FULL` day | 2×2 | Hold |

**Youth safety rules (in addition to doc 02 §4.2)**
- **Max intent is earned:** Max Touch needs Stage 5 **and** Green **and** no growth deload **and** a `FULL` day. Otherwise the app shows the sub-max version and the note "Earn the max: one more clean Plant & Go."
- **At most one max-intent session per week** and **6 max touches per session** (2×3). Each touch gets a full 2-minute rest.
- **Rebound box ≤ 20 cm** for all of Block 2. Never "as fast as possible": cue "sink a little, drive hard".
- **Single-leg contact cap** ≈ 40 per session (pogos + bounds + 1-foot jumps). Ankle and heel growth plates take most of the load there.
- **Heel pain (Sever's area) or below-kneecap pain (Osgood-Schlatter area)** at any level that lasts into the next morning → Amber, SL Pogo removed, heel drops back to BW for 1 week.
- **Weekly contact ceiling ≈ 120** (more high-intensity contacts than Block 1, so the ceiling rises only slightly).

### 4.3 Adult / Masters (39, games)

| Week | Theme | Stage cap | Plant & Go | Rebound | Approach jumps | Tendon / eccentric |
|---|---|---|---|---|---|---|
| **5** | **One-Leg Takeoff** | 5 (if earned in Block 1, else 4) | 3×3 | Rebound 2×4 from **30 cm** | 1-foot 2×3/leg @ 85%; 2-foot 3×3 @ 85% | Heavy Slow Calf Raise 3×8 + loaded heel drop |
| **6** | **Build the Approach** | 5 | 3×3 | 2×5 | 2-foot @ 90% | +load if no next-morning stiffness |
| **7** | **Max Rim Touch** | 5 | 2×3 | 2×4 | **Max Touch 2×3** on a `FULL` day only | Hold |
| **8** | **Peak Week + Retest** | 5 | 2×2 | 1×4 | Max 1×3 → **Retest** (first `FULL` day) | −30% volume |

**Adult safety rules (in addition to doc 02 §4.3)**
- Max Touch and Rebound Jumps are `FULL`, so the engine **never** places them within 2 days before a game.
- **Achilles check before every Max Touch session:** next-morning stiffness ≥3/10, or any calf "tightness" on the warm-up calf raises, → sub-max version that day.
- **SL Pogo 2×6/leg**, Mon only, never on Primer days.
- **No max sessions in a week with ≥2 games.** The density cap usually enforces this already; it is listed here as an explicit rule.

---

## 5. Equipment swaps (Basic track)

| Advanced | Basic |
|---|---|
| RFESS with KBs | DB Split Squat / Bulgarian with DBs |
| Russian KB Swing | Banded Pull-Through or DB Swing |
| Trap-Bar Deadlift | DB Deadlift / Suitcase |
| Rebound box 20 / 30 cm | Stair step or bench of the same height |
| Loaded Plant-Position Iso (DBs) | Same with DBs or a loaded backpack |
| Hoop / backboard target | Wall target: tape or a hanging object at reach + goal height |

**Target for Max Touch:** without a hoop, use a wall mark or a hanging object set at **best previous touch + 2–5 cm**. The app suggests the height from `S.tests` and the last logged touches.

---

## 6. App integration (additions to doc 02 §6)

### 6.1 Invariants
Same as doc 02 §6.1: session IDs `P1-W5-Mon` … `P1-W8-Fri` stay the same; the pain gate, Amber, deload, offline-first and <60-character cue rules are unchanged. The app is unreleased, so there's no migration.

### 6.2 Remove the old Max Rim Touch hook
- Delete the special case in `exInfo()`: `max = dd.week >= 7 && ex.o === "2A" && lv === "green" && !deload().active`. Retire `MAXJ` or keep it only as copy text.
- Replace it with a data flag: exercises with **`max:true`** become the max version when **`speedStage() >= 5` && level Green && !deload && allowance(date) === FULL && week ≥ 7**. Otherwise they render their sub-max fields.

### 6.3 New / extended data fields
| Field | Meaning | Example |
|---|---|---|
| `max` | Has a gated max-intent version (`mx` holds its overrides) | `max:true, mx:{ n:"Max Rim/Target Touch", s:2, r:120, q:"Full run, plant ahead, sink, explode. Reach!" }` |
| `foot` | Take-off style for display and contact caps | `"1"` \| `"2"` |
| `sl` | Single-leg contacts (counts toward the youth ≈40/session cap) | `true` |
| `wk` | Week-specific overrides inside a shared template | `{ 5:{ n:"Drop to Stick" }, 6:{ n:"Low Box Rebound Jump" } }` |
| `gate` | Extra profile gate, e.g. youth heel-drop load | `{ youth:{ maxKg:4, needNoHeelPain:true } }` |
| `touch` | Shows a "Best touch (cm)" input after the last set → `S.touches` | `true` |

### 6.4 New state (backward-compatible, default `[]`)
```js
touches: [ { d:"2027-02-03", sid:"P1-W7-Wed", cm:268, foot:"2", ball:false } ]
```
The Program Map plots `touches` between tests, so Weeks 7–8 show a live "best touch" line next to the dunk gap.

### 6.5 Logic changes
1. **`speedStage()`**: allow stages 4–5. The week caps live in data (`stageCap` per week and profile). The progression tap uses the **Plant & Go** criteria (§4.1).
2. **`exInfo()`**: max gating as in §6.2; the youth **single-leg contact cap** trims the last single-leg sets first when the session's `sl` contacts exceed 40.
3. **Heel-pain gate:** the Pain sheet gets an optional **location** chip (Knee bump · Heel · Achilles · Other). Heel or Knee bump at ≥1 that lasts into the next morning → Amber rules as in §4.2. This is stored with the pain entry (`S.pain[sid].loc`).
4. **Target height helper:** Max Touch shows "Aim: 2–5 cm above your best (X cm)", computed from `S.tests` and `S.touches`.
5. **Retest in Week 8:** same Test view as doc 02; the Program Map adds Δ values against Weeks 1 and 4.

### 6.6 Content assets
| Asset | For |
|---|---|
| `DEMO_MAP` + 3-step guides | Plant & Go, Low Box Rebound Jump, 1-Foot Approach Jump, 1-Foot Gather Layup Jump, Ball Gather Jump, Loaded Plant-Position Iso, Max Rim/Target Touch |
| Sprite cells (sheet 3/4) | plant_go, rebound_jump, one_foot_jump, gather_layup, max_touch |
| Copy | "Earn the max" note; target-height helper; Week 8 results screen |

### 6.7 Example `data.js` entry (P1-W7-Wed, Advanced, youth base)
```js
{
  key:"P1-W7-Wed", phase:"Phase 1", block:"Block 2", week:7, day:"Wed",
  mins:22, title:"Launch", theme:"Max Rim Touch", pc:21,
  stageCap:{ youth:5, adult:5 },
  ex:[
    { o:"0P", g:"A", ss:false, n:"Approach Footwork (game pace)", s:1, t:"3", u:"reps", r:30, c:0,
      l:"BW", tp:"Skill", q:"Rhythm first: long last step, foot lands ahead.", cat:"jump",
      ql:"bounce", mp:[1,3], spd:true, lc:"PRIMER" },
    { o:"1F", g:"B", ss:false, n:"1-Foot Approach Jump & Reach", s:2, t:"3", u:"reps", per:"leg",
      r:60, c:3, l:"BW", tp:"85%", q:"Last step quick, drive knee up, reach high.", cat:"jump",
      ql:"bounce", mp:[1,3,6,8], spd:true, foot:"1", sl:true, lc:"MOD", pre:"onefoot_primer" },
    { o:"2T", g:"B", ss:false, n:"2-Foot Approach Jump & Reach", s:3, t:"3", u:"reps", r:75, c:3,
      l:"BW", tp:"85%", q:"Plant ahead, sink, then drive up through both legs.", cat:"jump",
      ql:"bounce", mp:[1,5,8], spd:true, foot:"2", lc:"MOD", touch:true,
      max:true, mx:{ n:"Max Rim/Target Touch", s:2, r:120, tp:"100%", lc:"FULL",
      q:"Full run, plant ahead, sink, explode. Reach!" } },
    { o:"3K", g:"C", ss:false, n:"Russian Kettlebell Swing", s:2, t:"10", u:"reps", r:45, c:0,
      l:"16-20", tp:"Explosive", q:"Snap hips forward, arms loose. Power from glutes.",
      cat:"hinge", ql:"engine", mp:[5], lc:"MOD", pre:"skip" },
    { o:"4I", g:"D", ss:false, n:"Loaded Plant-Position Iso", s:2, t:"20", u:"sec", per:"side",
      r:45, c:0, l:"2x6-10", tp:"Iso", q:"Front foot ahead, hips low, push both feet down.",
      cat:"iso", ql:"absorb", mp:[3,4], lc:"ISO" },
    { o:"5S", g:"D", ss:false, n:"Side Plank", s:2, t:"20", u:"sec", per:"side", r:30, c:0,
      l:"BW", tp:"Iso", q:"Hips stacked and high, glutes tight.", cat:"core", ql:"core", lc:"ISO" }
  ],
  eq:"Hoop or wall target · Kettlebell (16–20 kg) · Dumbbells"
}
```

### 6.8 Build order (after doc 02's)
1. Data: rewrite `P1-W5…W8` in `DATA` and `DATA_BASIC` (12 sessions × 2 tracks).
2. Remove the `o === "2A"` max hook; add `max` / `mx` gating.
3. Stages 4–5 and the Plant & Go progression tap.
4. `touches` logging + target-height helper.
5. Pain location chip + heel/knee gate; youth single-leg contact cap.
6. Week 8 retest + Program Map Δ view.
7. Demo guides and sprites.

---

## 7. Decisions (17 Dec 2026)
1. **One-foot take-offs:** included (1-Foot Approach Jump & Reach, 1-Foot Gather Layup Jump), treated as skill practice outside Liu's two-foot data.
2. **Max Touch target:** hoop/backboard when available, otherwise a wall mark or hanging target at best touch + 2–5 cm. Default accepted.
3. **Phase 2:** written as `04_phase2_upgrade_spec.md`.

### Build decisions for §6.8 (17 Dec 2026)
4. **Data shape:** Block 2 sessions are written out per week (like Block 1), so the `wk` field isn't used. Titles **Brake & Bounce** (ideal `FULL`), **Launch** and **Game Speed** (ideal `MOD`; `FULL` in Wk 7–8 because they hold a max drill). Basic = Advanced except equipment names/loads (§5).
5. **Contacts:** `c` counts both legs for per-leg drills (SL Pogo 8/leg = 16; 1-Foot Approach 3/leg = 6, not 3 as in the §3 table), so the pain scaling and caps see real totals. Youth weeks: 100 · 100 · 97 · 88 (≤ 120); single-leg per session ≤ 32 (≤ 40).
6. **Wed calf slot:** youth Bent-Knee Calf Hold / adult Heavy Slow Calf Raise 3×8 added to Launch (as Block 1 decision 8), so adults keep heavy calf work weekly.
7. **Week 8 retest:** youth on Fri (replaces Ball Gather, per §3), adults on Wed (replaces the 2-foot jump, as Block 1 decision 7); the adult Fri Ball Gather stays and can be the week's max. The "Test moved" carry (spec 02 decision 30) covers a missed retest.
8. **Max gate** (§6.2) adds: at most **one max session per program week for both profiles** (the second shows sub-max), and adults get sub-max in a week with ≥ 2 games. The max version is never shown on a scaled or BW-swapped drill. Not overridable.
9. **Touches:** the best-touch input shows only after the last set of an *active* max drill (sub-max jumps aren't logged), one entry per session:drill (re-saving replaces). Dunk gap uses the best of tests and touches.
10. **Pain location:** chips appear for pain 1–4. Youth heel or knee-bump pain ≥ 1 counts as Amber (the app can't tell if it lasted overnight, so it errs safe); for 7 days SL Pogos are removed and gated heel drops return to BW. Achilles/Other follow the normal 0–10 levels (adult Achilles ≥ 3 is already Amber → no max).
11. **Youth single-leg cap:** trims whole sets from the last single-leg drills in session order until Σ ≤ 40 (can trim a drill to 0 sets).
12. **Δ view:** the Progress card shows Δ standing and approach jump of the latest test against Wk 1 and Wk 4 until the Program Map arrives. Max Touch uses the existing approach-max video; other new drills ship guide text only.

---

## 8. Evidence notes and limits
- Two-foot mechanics (approach speed, anterior plant, braking, ascent distance, average force) come from **Liu & Zaferiou (2025)**: correlational, adults, two-foot running jumps only.
- **One-foot take-offs are not covered by that study.** They're included as sport-specific skill practice, with conservative single-leg volume for youth.
- The "drive hard, not fast" cue follows the finding that contact duration did not correlate with jump height while average force did.
- Youth and adult tendon rules carry over from doc 02 §8 (tendons adapt more slowly than muscle in growing athletes; Achilles rupture risk in recreational basketball).
- Not medical advice. Persistent pain, limping or swelling → stop jumping and see a sports physiotherapist (existing Red rule).
