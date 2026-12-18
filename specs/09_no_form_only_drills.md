# 09 · No Form-Only Drills: Every Skill Rep Is the Whole Movement

**Status:** Approved by owner 18 Dec 2026 ("Delete Drop to Stick") · **built 18 Dec 2026**. §6 records where the build differs from the draft.
**Amends:** specs 02, 03, 04 (session tables), 05 (demo register), 06 (§2 rows), 07 (§3 catalogue), 08 (`LIB` entries).

---

## 1. Principle (owner, 18 Dec 2026)

> **No "form" work cut off from the full movement.** Following the ecological, constraints-led approach (Gray; Sarama),
> movement is not stored as "muscle memory" and rehearsed in parts. Every drill meant to improve the jump is the jump:
> run in, plant, take off, land. What changes from rep to rep is the **constraint** (speed stage, effort, height, landing goal,
> ball in hand, one or two feet), never the removal of the take-off.

Test for every exercise:

| Kind | Allowed? | Rule |
|---|---|---|
| **Skill / coordination drill** (claims to teach the plant, penultimate step, landing, gather) | Only if it contains the whole action: approach or drop → take-off → flight → landing | A drill that stops before the take-off, holds a jump position still, or mimics it without jumping is removed |
| **Constraint on a full jump** ("stick the landing 2 s", "small jump", "walk-in", "~70%") | Yes | It is a task constraint on the real movement, not a part of it |
| **Capacity work** (strength, tendon holds, core) | Yes, see §5 decision | Trains tissue and force, not technique. Its copy must not claim to teach the jump pattern |

## 2. Audit of the current program (data.js, both tracks)

Spec 07 already removed Approach Footwork, Penultimate Plant & Stick and Ball Gather → Stick (now Approach Jump / Approach Jump with Ball).
What remains that fails §1:

| # | Item | Where | Why it fails | Change |
|---|---|---|---|---|
| F1 | **Plant-Position Iso** | B1 Wed Wk 1–4, B2 Wed Wk 5 (loaded), Holds routine (H3), and `split_iso` = the ISO-day stand-in for every Approach Jump | A still hold of the plant position, sold as fixing P3/P4: form with no jump | **Remove** the exercise. Session rows deleted; Holds keeps Wall Sit, Calf Hold, Side Plank; AJ `iso: null` (on a holds-only day the AJ is skipped, the session's other holds remain) |
| F2 | **Drop to Stick** (box/step drop, land, freeze 3 s) | B1 Mon Wk 1–2 (youth + adult), B2 Mon Wk 5 (youth; adults already rebound) | Landing practice with no take-off: half of the stretch-shortening action | **Replace with Rebound Jump** (drop, land, jump straight up, land). Wk 1–2 Modify · This week: *Instead of a full rebound, a small hop up and land quiet.* Heights: youth 20 cm (existing ≤ 20 cm cap), adult 30 cm. Same sets and contacts (2×4, `c: 4`), `lc: FULL`, pain gate unchanged |
| F3 | **In-Place Snap-Down to Stick** | No-equipment swap for Drop to Stick | Pure landing-position drill, no jump | **Remove** with F2 (Rebound Jump uses a step, which the Basic track already has; no swap needed) |
| F4 | Approach Jump guide Setup: *"walk the first rep through"* | `DEMO_MAP["Approach Jump"].set` | A rehearsal rep without the jump | Setup becomes *"Mark a take-off spot. Start at your stage distance."* Stage 1 (walk-in) still exists and still jumps |
| F5 | Adult warm-up **A-skips** | `pf.adult.note` on 48 sessions | A sprint-form drill, decomposed from running | Note becomes *"+3 min warm-up: calf raises 2×15, ankle rocks, 10 pogo hops, 2 easy approach jumps."* (the 2 easy jumps carry no logged contacts, same as the old build-up jogs) |
| F6 | Week 1 copy: theme **"Learn the Plant"**, goal *"Learn the plant positions at walk speed"*, changes *"Walk-in plants"*, court *"A two-foot stop you can hold"* | `theme` (Wk 1 sessions), `WEEKS[1]` | Frames Week 1 as learning positions instead of jumping | Theme **"Walk-In Jumps"** · goal *"Jump from a walk-in, plant ahead and land quiet"* · changes *"Walk-in approach jumps at ~70%, landing stuck 2 s. Baseline jump test."* · court *"A take-off you can control, every time"* |

**Pass (kept as is):** Approach Jump, Approach Jump with Ball, 1-Foot Approach Jump, 1-Foot Gather Layup Jump, Pogo Hops, Rebound Jump,
Single-Leg Lateral Bound to Stick, Broad Jump to Stick, Jump-and-Reach Test, Max Touch (all full jumps; "stick" is a landing constraint).

## 3. Catalogue effect

27 names → **24** (Plant-Position Iso, Drop to Stick, In-Place Snap-Down to Stick removed). Demo ids drop accordingly; sprite cells stay in the sheets unused.

## 4. Build plan (after go)

1. `data.js` both tracks: F1–F6 above; `PRE_MAP.split_iso` removed; `BW_MAP.snap` + `BW_MATCH` drop row removed; `DEMO_MAP`/`DEMO_MATCH`/`LIB` entries removed;
   Rebound Jump rows in Wk 1–2 carry `md` and `ql: "bounce"`. Session `mins` unchanged except B1 Wed (−2) and Holds (8 → 7).
2. `app.js`: remove any special-casing of the removed names (search `Plant-Position`, `split_iso`, `snap`, `Drop to Stick`).
3. Tests: retired names absent; no row's `iso` points to a missing `PRE_MAP` id; per-session contacts ≤ before; pain gate on every `c > 0` row;
   new check: no exercise with `c: 0` carries `mp` 3 or 4 alone (position-only claims).
4. Specs 02–08 get an amendment note pointing here; spec 06 rows for the removed drills marked retired; `CLAUDE.md`, `ARCHITECTURE.md`, `sw.js VERSION`.
5. Verify: tests green; Player at phone width for B1 Mon Wk 1 (Rebound Jump with Modify), B1 Wed Wk 1, a Holds day; offline.

## 5. Decisions

1. **Capacity work stays?** Proposed **yes**: Wall Sit, Bent-Knee Calf Hold, Heavy Slow Calf Raise, Eccentric Calf Lower, Slow Eccentric Step-Down,
   Goblet Squat, Deadlift, Split Squat, Swing, core holds. They load tendons and build force (the Achilles / Osgood-Schlatter safety case in CLAUDE.md §1),
   they don't claim to teach coordination. Their guides lose any "this is your plant position" wording.
2. **Drop to Stick → Rebound Jump in Block 1** raises landing-to-take-off demand slightly in Wk 1–2. Kept safe by the small-hop Modify line, 20 cm youth cap,
   unchanged contacts and the pain gate. Alternative: delete the row instead (Approach Jump already lands every rep).

**Made (18 Dec 2026):** 1 → yes, capacity work stays. 2 → **delete** Drop to Stick (no Rebound Jump swap in Block 1).

## 6. Build record (18 Dec 2026)

- **F2 as decided:** Drop to Stick rows deleted from B1 Mon Wk 1–2 (both tracks); session `pc` 37 → 29 (Wk 1), 40 → 32 (Wk 2);
  box / step-bench dropped from those sessions' equipment line. B2 Mon Wk 5: the row is now **Rebound Jump** (30 cm) for adults, as before,
  and `pf.youth {off: true}` for youth (youth start Rebound Jumps in Wk 6 as planned).
- **F1:** 17 Plant-Position Iso rows removed (B1 Wed Wk 1–4, B2 Wed Wk 5–8, Holds H3); B1 Wed Deadlift is no longer a superset (`ss: false`).
  Every Approach Jump `iso` is `null`: on a holds-only or capped day the jump drops out and the session's holds remain. Holds `mins` 8 → 7.
- Session `mins` otherwise unchanged (they are rounded estimates).
- Library: 30 → 27 entries. Tests: `data.test.html` 39/39 (retired names and `A-skips` checked absent), `engine.test.html` 278/278.
- The draft §4.3 "no c:0 row with only mp 3/4" check was not added: with Plant-Position Iso gone no row matches, and the retired-names check covers it.
- `tests/videos.html` still lists old candidate clips for the retired names (review tool only; no effect on the app).
