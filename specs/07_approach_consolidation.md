# 07 · One Exercise per Movement: Consolidation and Modify Lines

> **Amended by spec 12 (21 Dec 2026, approved, not built): core movements.** Exercises are grouped as 10 movements + the Jump Test with variants under one record; §3's catalogue is grouped one level up: exercises of the same movement become variants (`mv`/`vr`) of 10 movements + the Jump Test; Swing and Dead Bug are retired. See `12_core_movements.md`.

> **Amended by spec 09 (18 Dec 2026): no form-only drills.** Plant-Position Iso, Drop to Stick and In-Place Snap-Down to Stick are retired; every skill rep is the whole jump (see `09_no_form_only_drills.md`).

**Status:** Principle and approach merge approved by owner 18 Dec 2026 · **built 18 Dec 2026** (owner: "Build it"). §7 lists where the build differs from the first draft.
**Amends:** specs 02, 03, 04 (exercise names in the session tables), 05 §7.6 (guide format), 06 (§2 rows).
Where those specs name an exercise listed in the left column of §3, read the right column.

---

## 1. Design principle (owner, 18 Dec 2026)

> **One exercise per movement.** If two entries are the same end-to-end movement and use the same demo video, they are **one exercise**:
> one name, one demo, one guide. What differs between athletes, weeks, gear tracks or days is shown as a **Modify line**
> at the top of the guide ("Modify for youth safety: instead of X, do Y"), never as a new exercise.

Why:
- **Athletes:** a 13-year-old should not see "Plant & Stick", "Plant & Go" and "Approach Jump & Reach" as three things to learn.
  Practising the whole movement and changing its constraints (speed, effort, landing goal) is how skills transfer
  (ecological dynamics: task simplification over task decomposition).
- **Database:** fewer names, demos and guides to keep correct. Today ≈ 50 names cover ≈ 24 movements.

**A separate exercise is justified only when** the movement itself changes (different take-off or body position, iso hold vs full range,
a different implement path), the goal changes (ball in hand = P7; a measurement test), or the demo video must differ.
Dose, height, load, speed, effort, gear track, profile, week and engine scaling (Primer / sub-max / bodyweight) are **never** reasons
for a new name.

## 2. The Modify line

| Field | Rule |
|---|---|
| `md` (new) | Text of the modification, on the override that causes it: base row (that week's own change), `pf.youth` / `pf.adult`, `PRE_MAP` entry, `BW_MAP` entry, `mx`, `alt`. Format: **"Instead of …, …"**, ≤ 90 chars, one action. |
| `off` (new) | `true` on a profile override drops the row for that profile (adults: W1/W4 Fri Test row, since they test on Wed). |
| `dm` (new) | Demo id override when one exercise uses a different implement per gear track (Basic Deadlift → Dumbbell Suitcase Deadlift clip, Basic Swing → Banded Pull-Through clip). Name and guide stay the same. |
| Reason label | Set by the app from where `md` came from: **Youth safety** (`pf.youth`), **Adult** (`pf.adult`), **This week** (base row or `alt`), **Light day** (`pre`/`iso`, engine scaling), **No equipment** (bodyweight swap), **Max week** (`mx`). The app keeps them as `mds: [{why, t}]` through every layer. |
| Where it shows | Guide sheet: first row, above Setup ("Modify · Youth safety: Instead of a full jump, small jump and freeze the landing 2 s."). Player: one line under the target. Several reasons can stack, one row each. |
| What overrides may still change | `s`, `t`, `u`, `r`, `c`, `sl`, `l`, `tp`, `q`, `lc`, `gate`, `max`, `touch`, `test`. **Not `n`** and not the demo, unless the row is listed as a separate movement in §3. |

Examples:
- Approach Jump, youth Block 1: *Modify · Youth safety: Instead of a full jump, small jump and freeze the landing 2 s.*
- Approach Jump, game tomorrow: *Modify · Light day: Instead of full speed, jog in and jump at about 70%.*
- Drop to Stick, youth: *Modify · Youth safety: Instead of a 35–40 cm box, step off 20 cm max.*
- Goblet Squat, no kettlebell: *Modify · No equipment: Instead of holding a weight, hands at chest and pause 3 s.*
- Approach Jump, Wk 7–8 gated: *Modify · Max week: Instead of ~85%, full run and touch the highest target you can.*

## 3. Catalogue after consolidation

| Exercise (one name, one demo) | Absorbs today's names / variants | Becomes a Modify line |
|---|---|---|
| **Approach Jump** | Approach Footwork (Walk-Through, Jog-Through, game pace) · Penultimate Plant & Stick · Plant & Go (2-foot) · Sub-Max Approach Jump & Reach · 2-Foot Approach Jump & Reach · 3-Step Approach Jump to Stick · Max Rim/Target Touch · primers `plant_jog`, `approach_primer`, `go_primer`, `go_submax` | Youth safety (small jump + stick, Block 1 Wk 1–2) · Light day (jog, ~70%) · Adult Achilles ≥3 (sub-max) · Max week (Max Touch, gated, touch input) · first rep walk-through is guide step 1 |
| **Approach Jump with Ball** | Approach Footwork with Dribble · Ball Gather → 2-Foot Plant & Stick · Ball Gather → Jump with Ball · Ball Gather → 2-Foot Jump & Reach · Max Ball Gather Jump & Touch · `gather_primer` | Week 1–2 (stick the landing) · Light day · Max week |
| **1-Foot Approach Jump** | 1-Foot Approach Jump & Reach · `onefoot_primer` | Light day |
| **1-Foot Gather Layup Jump** | (unchanged) | – |
| **Pogo Hops** | Ankle Pogo Hops · Low-Amplitude Ankle Pogo Hops · Single-Leg Pogo Hops · `pogo_primer` | Youth safety / Week 1–4 (low hops) · Block 2 (one leg, `sl`) · Light day |
| **Drop to Stick** | Box Drop to Stick (14–16 in / 20 cm) · Step Drop to Stick (20 cm) · Step/Bench Drop to Stick (12–14 in) | Height in the target line (`tp`) per gear track · Youth safety (20 cm max) |
| **Rebound Jump** | Low Box Rebound Jump (20 / 30 cm) · Low Step Rebound Jump (20 / 30 cm) | Youth safety (20 cm) · Adult (30 cm) |
| **Plant-Position Iso** | Split-Stance Plant Iso · Loaded Plant-Position Iso (DBs / backpack) · `split_iso` | Block 2 (add dumbbells or backpack) |
| **Wall Sit** | Bilateral Wall Sit Isometric · Single-Leg Wall Sit Isometric | Progression (one leg) |
| **Eccentric Calf Lower** | Eccentric Heel Drop on Step · Bodyweight SL Eccentric Calf Lower (BW swap) | No equipment |
| **Goblet Squat** | Kettlebell / Dumbbell Goblet Squat (2 s pause) · Tempo Squat with 3 s Pause (BW swap) | Gear track (load line only) · No equipment |
| **Deadlift** | Trap-Bar Deadlift (or Elevated KB) · Dumbbell Suitcase Deadlift (Elevated) | Gear track (load line only) |
| **Split Squat** | Rear-Foot Elevated Split Squat · Dumbbell Bulgarian Split Squat · Split Squat / Reverse Lunge (BW swap) | Gear track · No equipment |
| **Swing** | Russian Kettlebell Swing (+ light, fast) · Dumbbell Swing (or Banded Pull-Through) | Gear track · Light day (light, fast) |
| **Jump-and-Reach Test** | Jump-and-Reach Retest · Monthly Jump-and-Reach Check | Retest / Monthly (copy only) |

**Kept as separate exercises (movement or goal differs):** Bent-Knee Calf Hold (iso) and Heavy Slow Calf Raise (adult, full range) ·
Slow Eccentric Step-Down · Single-Leg Lateral Bound to Stick · Broad Jump to Stick · Glute Bridge March · Single-Leg Good Morning ·
Pallof Press Hold · Tall-Kneeling Press-Out · Dead Bug · Side Plank. Bodyweight swaps whose movement differs from the loaded exercise
(Glute Bridge March for Deadlift, Broad Jump to Stick for Swing, Single-Leg Good Morning, Tall-Kneeling Press-Out, In-Place Snap-Down to Stick for Drop to Stick) stay named swaps.

Result: **≈ 50 names → 25 exercises**, ≈ 45 demo ids → ≈ 25.

## 4. Session changes from the approach merge

Contacts: one per jump, as now; **no session's jump contacts go up**. Every jump row keeps `c > 0`, so the pain gate, Amber −50 %,
growth deload −35 % and youth caps apply unchanged.

| Session | Now | After |
|---|---|---|
| B1 Mon | Footwork 2×3 · Plant & Stick 3×3 (Wk 2 3×4, Wk 3 4×3, Wk 4 2×3) | **Approach Jump**, Plant & Stick's sets, `gate: "aj"`, `lc: FULL`; Modify · Youth safety Wk 1–2 |
| B1 Wed | Footwork · Sub-Max Jump & Reach 2–3×3 · Ball Gather 2×2–3 | **Approach Jump** (Sub-Max rows; adult Wk 1 test `pf` kept) · **Approach Jump with Ball** |
| B1 Fri | Footwork · Plant & Stick 2×3–4 · Sub-Max Jump 3×3 (Wk 1/4: Test) | **Approach Jump** 3×3 `MOD` (stick goal, `gate: "aj"`) · Wk 1/4: Approach Jump 2×3, then Test (youth); adults get the sub-max dose on the AJ row (`pf.adult`) and the Test row is `off` (they test on Wed) |
| B2 Mon | Footwork · Plant & Go 2–3×3 | **Approach Jump**, Plant & Go's rows, `gate: "aj"` |
| B2 Wed | Footwork · 1-Foot · 2-Foot Jump & Reach (+ Max Touch Wk 7–8) | 1-Foot Approach Jump · **Approach Jump** with `max`/`touch`/`mx` (Modify · Max week) |
| B2 Fri | Footwork with Dribble · Ball Gather Jump (+ max Wk 7) · 1-Foot Gather Layup | **Approach Jump with Ball** (incl. max) · 1-Foot Gather Layup Jump |
| P2 Micro A | Footwork · Plant & Go · 2-Foot Jump (alt, max weeks) | **Approach Jump** 3×3 `FULL` (`pre: aj_submax`, `iso: split_iso`, `mx` on Max weeks; contacts ≤ now) |
| P2 Micro B | Footwork with Dribble · 2-Foot 2×2 · 1-Foot · Ball Gather 1×2 | **Approach Jump with Ball** 2×2 · 1-Foot Approach Jump |

Other sessions keep their structure; only names and Modify lines change (§3).

## 5. Build plan (end to end, after go)

### 5.1 `data.js` (both `DATA` and `DATA_BASIC`)
1. Rename every row to its §3 exercise; remove `n` from `pf`, `wk`, `alt`, `mx`, `PRE_MAP` and same-movement `BW_MAP` entries; add `md`.
2. Approach rows per §4 (`o: "AJ"`, `"AB"`); session keys unchanged.
3. `PRE_MAP`: one entry per exercise that needs a light version (`aj_primer`, `aj_submax`, `ab_primer`, `onefoot_primer`, `pogo_primer`, `split_iso`, `calf_hold`), dose + `md` only.
4. `BW_MAP`: same-movement swaps become dose + `md`; different-movement swaps keep their own name and demo.
5. `DEMO_MAP` / `DEMO_MATCH`: one demo id per §3 exercise; retired ids removed; Max Touch uses the Approach Jump demo
   (the separate max-effort clip is dropped; Approach Jump keeps its own Explainer).
6. Sprites: Approach Jump sheet 3 (2,0); with Ball sheet 3 (1,1); Plant-Position Iso sheet 3 (1,2); others keep their cells.

### 5.2 `app.js`
1. Guide sheet: new first row **Modify · <reason>** for every `md` in effect (profile, week, scaling, BW swap, max); Player: one line under the target.
2. Scaling (`withAllowance`, `withBW`, `withProfile`, `withAlt`): keep the base `n`; carry `md` plus a reason tag.
3. Progression tap: `gate === "stick" || "go"` → `"aj"`, one question ("Every plant ahead, sunk, landed quiet?").
4. Adult Achilles rule: `gate === "aj"` → `aj_submax`. Monthly check swap: `o === "2T"` → `"AJ"`. Heel-week footwork exception removed.
5. Home Today card, Program Map and week sheet list exercise names once per session (no duplicates).

### 5.3 Tests
- `data.test.html`: no `n` in any override except listed different-movement swaps; every `md` starts "Instead of" and is ≤ 90 chars;
  one demo id per exercise name; Block 1/2 `gate: "aj"` counts; per-session jump contacts ≤ the pre-merge totals;
  no session holds two rows of the same exercise except a warm-up Approach Jump before a Test.
- `engine.test.html`: retarget ≈ 48 checks from `1P` / `1G` / `0P` / `2T` / `1B` to `AJ` / `AB`; new checks that scaling keeps the name and adds a Modify line.

### 5.4 Docs, assets, verification
- Specs 02–06 already carry an amendment note pointing here; their tables are rewritten in the same commits as the data.
- `CLAUDE.md`, `ARCHITECTURE.md`, `tests/videos.html` (candidates move to the merged ids), `sw.js` `VERSION`.
- Verify: tests green; Player at 390 px for B1 Mon Wk 1 (youth Modify line), B2 Wed Wk 7 (Max week), a Light-day session, a no-equipment swap;
  pain gate on AJ/AB; Amber/deload scaling; override cannot unlock Max Touch; cues < 60 chars; every DEMO id resolves; offline.

## 6. Safety note
Plant & Stick never left the ground. For youth in Block 1 Wk 1–2 the Approach Jump carries *Modify · Youth safety: small jump, freeze the landing 2 s*,
so landing load stays low and every landing counts as a contact. The youth Stage 3 cap, growth-deload stage freeze, pain gate and Max Touch gates are unchanged.
A Modify line never removes a safety rule; it only describes the dose the engine already sets.

## 7. Build record (18 Dec 2026)
Built in commit `a2cc9f7` (`spec07 §5`). Where the build differs from the draft above, the build wins and this list is the reference:
- **Snap-Down** stays a named BW swap for Drop to Stick (different movement: no drop), not a Modify line.
- **Max Touch clip** dropped; Max Touch shows the Approach Jump demo with *Modify · Max week*.
- **`dm`** demo override on Basic Deadlift and Swing rows (same exercise, different implement clip).
- **Single-Leg Pogo** and **Single-Leg Wall Sit** demos dropped; the one-leg version is a Modify line on Pogo Hops / Wall Sit.
- **W1/W4 Fri, adults:** `pf.adult` gives the AJ row the sub-max dose; the Test row is `pf.adult {off: true}`.
- **B1 Fri W2/W3** merged Approach Jump is 3×3 `MOD`; **Micro A** Approach Jump is 3×3 `FULL`.
- Reason label for a base-row `md` is **This week**.
- Result: 27 exercise names in data (25 + Heavy Slow Calf Raise and Bent-Knee calf iso kept apart), 32 demo ids + 5 explainers.
- Tests: `data.test.html` 30/30 (new: no same-movement rename, Modify format, no duplicate names per session, contacts ≤ pre-merge,
  Approach Jump tap per session, retired names gone); `engine.test.html` 248/248. Player and Guide checked at phone width (youth Wk 1 Modify line).
