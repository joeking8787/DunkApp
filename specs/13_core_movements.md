# 13 · Core Movements: 11 + 1, Variants Under One Record

> **Amended by spec 17 (23 Dec 2026, implemented): workout checklists.** The workout heading shows the variant's Today name (Deadlift); records stay per movement. History moved from Me to Plan.

**Status:** Approved by owner 21 Dec 2026 ("Approve and update specs") · **implemented 21 Dec 2026** (build record §10).
**Source:** `docs/program-review.md` (evidence review, 21 Dec 2026): inventory, determinant mapping, evidence table, verdicts and volume tables. This spec keeps only what the build needs; the review holds the reasoning and citations.
**Amends:** 02, 03, 04 (session tables: Swing and Dead Bug removed, strength sets raised), 05 (art and demo rows for retired names), 06 (§2 rows; Reed citation), 07 (§3 catalogue), 08 (Library entries).
Where those specs name an exercise in the left column of §3, read the right column.

---


> **Amended by spec 15 (22 Dec 2026, implemented): open workouts.** No row carries a pain, growth, day or max condition any more. See `15_open_workouts.md`.

## 1. Principle

Spec 07 made **one exercise per movement**. This spec goes one level up: a **movement** is the record athletes train, log and track. What used to be separate exercises of the same movement become **variants** (`vr`) of one movement (`mv`):

- a **variant** is a progression, regression, equipment swap or task constraint (ball, box height, contraction mode) of the same movement;
- a variant can have its own name suffix, demo clip, unit and load column;
- logs, history, last load and progress live **per movement**, broken down by variant.

Spec 07's Modify lines (`md`) stay: they explain *why* a variant or dose is in effect today (youth, adult, no equipment, max week).

## 2. Evidence basis (summary)

| Change | Why | Key sources (full table: review §4.1) |
|---|---|---|
| Ball and layup drills become variants | The ball is a task constraint; running-jump predictors were the same with and without a ball | Liu 2025 |
| Three calf exercises become one | Tendon stiffness adapts to load intensity, not contraction type | Bohm 2015 (MA) |
| Step-down joins split squat | Eccentric regression of the same single-leg pattern | Bright 2023 (SR) |
| Broad jump joins lateral bound | Bilateral → unilateral jump-and-stick progression | Petushek 2019 (MA) |
| Swing cut | Weak, mixed jump evidence; covered by jumps (power) and deadlift (strength) | Lake 2012 (small RCT); Young 2006 |
| Dead Bug cut, Pallof becomes a variant | Core training: marginal performance benefit | Reed 2012 (SR) |
| Strength sets raised | Strength was under-dosed; strength links to jump height and lower injury risk | Lesinski 2016 (MA); Suchomel 2016; Lauersen 2014 (MA) |
| No jump contact changed | Youth Phase 1 = 744 contacts, within the < 900 band linked to CMJ gains | Chen 2023 (MA); R-C 2022 (MA) |

## 3. Catalogue

| `mv` | Movement (athlete name) | Variants (`vr`: label) | Absorbs today's names | Quality |
|---|---|---|---|---|
| `approach` | **Approach Jump** | `std`: — · `ball`: with ball · `max`: Max Touch | Approach Jump · Approach Jump with Ball | Bounce |
| `onefoot` | **1-Foot Approach Jump** | `std`: — · `ball`: layup gather | 1-Foot Approach Jump · 1-Foot Gather Layup Jump | Bounce |
| `pogo` | **Pogo Hops** | `two`: two feet · `one`: one foot | Pogo Hops | Bounce |
| `rebound` | **Rebound Jump** | `std`: — (box height is a dose: 20 / 30 cm) | Rebound Jump | Bounce |
| `bound` | **Bound & Stick** | `broad`: broad jump · `lateral`: lateral, one leg | Single-Leg Lateral Bound to Stick · Explosive Broad Jump to Stick | Shock Absorbers |
| `squat` | **Squat** | `goblet`: goblet · `bw`: bodyweight tempo | Goblet Squat (+ BW swap) | Engine |
| `slsquat` | **Single-Leg Squat** | `stepdown`: eccentric step-down · `split`: split squat (BW / DB / RFE as load) | Slow Eccentric Step-Down (15–20 cm) · Split Squat | Engine |
| `hinge` | **Hinge** | `trapbar`: trap-bar deadlift · `suitcase`: DB suitcase deadlift · `bridge`: glute bridge march · `rdl`: RDL (Library only) | Deadlift · Glute Bridge March · KB / DB RDL · Single-Leg RDL | Engine |
| `wallsit` | **Wall Sit** | `two`: two legs · `one`: one leg | Wall Sit | Shock Absorbers |
| `calf` | **Calf Raise** | `hold`: bent-knee hold · `ecc`: eccentric lower · `heavy`: heavy slow raise | Bent-Knee Single-Leg Calf Isometric · Eccentric Calf Lower · Heavy Slow Calf Raise | Shock Absorbers |
| `trunk` | **Trunk Hold** | `side`: side plank · `pallof`: Pallof hold · `pressout`: press-out (no band) | Side Plank · Pallof Press Isometric Hold · Tall-Kneeling Press-Out | Core Link |
| `test` | **Jump Test** (assessment) | `std` · `monthly` | Jump-and-Reach Test | — |

**Retired:** Swing (all tracks: KB swing, DB swing, banded pull-through) · Dead Bug · Single-Leg Bodyweight Good Morning (unreachable `BW_MAP` entry) · Hanging Knee Raise (Library extra).

**Variant rules**
- `n` on a row is no longer free text: the display name is `MOVES[mv].n`, and the Player subtitle is the variant label when it has one ("Hinge · Trap-bar deadlift").
- `md` keeps its spec 07 format ("Instead of …, …", ≤ 90 chars). A change of `vr` caused by a profile, week, light day or missing gear carries an `md`.
- Units: a variant may change `u` (`calf.hold` is seconds; `calf.heavy` is reps). A movement's history shows each variant in its own unit.
- Dose fields are per row, never per movement: `c`, `sl`, `lc`, `pre`, `iso`, `gate`, `max`, `touch`, `test`. Every jump row keeps `c > 0`.

## 4. Session changes

Session keys and contacts are unchanged. Rows are renamed to their §3 movement and variant.

| Session | Change | Minutes |
|---|---|---|
| B1 Mon (W1–4) | Squat (`3A`) **2 → 3 sets from Wk 3** | +~1.5 (Wk 3–4) |
| B1 Wed (W1–4) | Dead Bug (`3B`) removed · Hinge (`4A`) **2 → 3 sets from Wk 2** | ≈ 0 |
| B1 Fri (W1–4) | Rename only | 0 |
| B2 Mon (W5–8) | Rename only | 0 |
| B2 Wed (W5–8) | Swing (`3K`) removed · **Squat `goblet` 2 × 6–8** added as new `o: "3Q"` (load column as B1 goblet; Basic DB) | ≈ 0 |
| B2 Fri (W5–8) | Dead Bug (`5D`) removed · Hinge (`4A`) **2 → 3 sets** | ≈ 0 |
| Micro A | Hinge / Single-Leg Squat alternation (`4A`) **2 → 3 sets** | +~1 |
| Micro B | Swing (`3K`) removed | −~2 (13 → ~11) |
| Holds routine | Rename only (Wall Sit, Calf Raise · hold, Trunk Hold · side plank) | 0 |

`mins` per session is recomputed in the build; no session may exceed its current `mins` by more than 2.

**Youth and adult defaults** (dose stays in each row and `pf`):
- Strength: youth 2–3 sets at RPE 6.5–7.5 (existing guardrail; add load only when every rep is clean). Adults 3 sets at RPE 7–8. Extra sets, not heavier loads, for youth.
- Calf Raise: youth `hold` in Block 1 and `ecc` in Block 2; adults `heavy` every week, `hold` on light days (`iso: "calf_hold"` unchanged).
- Bound & Stick: `lateral` in Block 2 (as now). `broad` is a regression shown in the Library; placement in Block 1 is open (D4).

Weekly volume before/after per quality: review §6.3. Phase 1 contacts: youth 744, adult 654, unchanged.

## 5. Data model

### 5.1 Exercise rows (`DATA`, `DATA_BASIC`, `PRE_MAP`, `BW_MAP`, `HOLDS`, `MONTHLY_EX`)
- Add `mv` and `vr` to every row. Overrides (`pf`, `alt`, `mx`, `PRE_MAP`, `BW_MAP`) may set `vr` and, for different-movement alternations (Micro A `alt.even`), `mv`.
- `n` is removed from rows and overrides; the app derives it from `MOVES`.
- `BW_MAP` becomes variant swaps: `hinge` → `{ vr: "bridge" }`, `press` → `{ vr: "pressout" }`, `squat` → `{ vr: "bw" }`, `lunge` / `calf` → dose + `md` only. `BW_MATCH` keys on `mv`, not name regexes. The `broad` and `goodmorning` entries are removed.

### 5.2 Movement catalogue (new constant in `data.js`)
```js
const MOVES = {
  hinge: { n: "Hinge", ql: "engine", cat: "hinge", mg: ["glutes", "hams", "quads"], why: "…",
    vr: {
      trapbar:  { l: "Trap-bar deadlift",   dm: "Trap-Bar Deadlift",          eq: ["trapbar", "kb"] },
      suitcase: { l: "DB suitcase deadlift", dm: "Dumbbell Suitcase Deadlift", eq: ["db"] },
      bridge:   { l: "Glute bridge march",  dm: "Glute Bridge March",          eq: [], u: "reps", per: "leg" },
      rdl:      { l: "RDL", dm: "KB / DB RDL", eq: ["kb", "db"], lib: true },   // Library only
    } },
  // … one entry per §3 movement
};
```
- `LIB` (spec 08) folds into `MOVES` (`mg`, `eq`, `why`, `al` per movement; `eq` and `dm` per variant). `DEMO_MATCH` keys on `mv:vr`.
- Every `DEMO_MAP` id belongs to exactly one variant; every variant used by a program row has a demo.

### 5.3 State (inside the existing state JSON; no new localStorage keys)
| Field | Shape | Rule |
|---|---|---|
| `logMeta` (new) | `{ "<sid>:<o>": { mv, vr, d } }` | Stamped at the first logged set of a row, with the movement and variant actually done (after profile, `alt`, engine and BW layers). Never rewritten afterwards. |
| `sets`, `kg`, `clean`, `bw` | unchanged (`sid` + `o`) | Still the source of truth for what was done. |
| `lastKg` | key **`"mv:vr"`** (was `ex.n`) | A trap-bar load never prefills a suitcase deadlift. |
| `touches` | `+ mv` | Best touch per movement and variant (`approach`, `approach:ball`). |

### 5.4 Pure functions
- `moveOf(sid, ex)` → `{ mv, vr, n, label }` from the effective row (`effEx`).
- `historyOf(mv)` → `[{ d, sid, o, vr, sets, kg, contacts }]` from `logMeta` + `sets` + `kg`, newest first.
- `bestOf(mv, vr)` → best load (strength), longest hold (iso), best touch (`approach`), weekly contacts (jumps).

### 5.5 Migration
The app is unreleased (CLAUDE.md §6), so no production data moves. For test devices and imported backups, `normalize()`:
1. backfills `logMeta` for every `sets[sid][o]` without one by resolving the row with the saved profile, gear track and season-week parity;
2. maps old `lastKg` names to `mv:vr` with a fixed table and drops the old keys (Swing and Dead Bug entries are dropped);
3. logs on retired rows (`3K` Swing, `3B`/`5D` Dead Bug) stay in `sets` and count as done, with `logMeta.mv = "retired"` so history ignores them.
Backups gain `logMeta`; older backups go through the same backfill.

## 6. UI impact

| Screen | Change |
|---|---|
| Player | Title = movement; subtitle = variant label; demo from the variant's `dm`; Modify line unchanged; kg placeholder from `lastKg[mv:vr]`. |
| Today | Groups, gear chips and minutes unchanged in form; names shorten to movement names. |
| Plan · Week detail | Exercise names once per session (movement names). |
| Videos | 11 entries + the Jump Test (was 27 + 3 extras). Detail shows variant chips, each with its own clip and gear; filters work per variant. |
| Me · History | New **By movement** list: last done, best (load / hold / touch), contacts per week; tapping a movement lists its sessions with the variant done. |

## 7. Build plan (after go)

1. `data.js`: `MOVES`; `mv`/`vr` on every row and override; remove `n`; §4 session changes on both tracks; `BW_MAP`/`BW_MATCH` per §5.1; `LIB` folded into `MOVES`; retired demos removed.
2. `app.js`: name from `moveOf`; `logMeta` stamp; `lastKg` re-key; `historyOf`/`bestOf`; `normalize()` backfill; Library from `MOVES`; Me → History by movement.
3. `sw.js` `VERSION` bump; `ARCHITECTURE.md`; `CLAUDE.md` §5–§6.
4. Spec tables in 02–04 and 06–08 rewritten in the same commits as the data (their amendment notes point here now).

Commits name this spec (e.g. `spec13 §5.3: logMeta`).

## 8. Tests

- `data.test.html`: every row has `mv` in `MOVES` and `vr` in `MOVES[mv].vr`; no `n` on rows; no session holds two rows of the same `mv` (except the warm-up Approach Jump before a Jump Test); no Swing, Dead Bug, Good Morning or Hanging Knee Raise anywhere; per-session jump contacts equal the pre-change totals; every jump row `c > 0`; every variant used has a demo; cues < 60 chars; `md` format as spec 07.
- `engine.test.html`: `historyOf` totals equal the per-session logs; `logMeta` is stamped once and survives a profile or track change; `lastKg` keyed `mv:vr`; backfill resolves `pf.adult` (calf `heavy`) and Micro A `alt.even` (`slsquat`) correctly; 
- Screens (390 px, network off): Player B1 Wed Wk 2 (Hinge 3 sets, no Dead Bug), B2 Wed Wk 6 (Squat in Swing's place), adult calf `heavy` and light-day `hold`; Videos detail with variant chips; Me → History by movement.

## 9. Decisions

- **Decided 21 Dec 2026 (owner):** the 10 + 1 movement list and the verdicts in review §5, including the session changes in §4 (strength sets raised; sessions may run up to ~2 min longer).
- **Decided 21 Dec 2026:** Reed 2012 citation corrected in spec 06.
- **Open D3:** Nordic hamstring variant under Hinge (review Q3). Recommendation: not now.
- **Open D4:** Bound & Stick `broad` in Block 1 Fri in place of one pogo set, for athletes with a previous ankle sprain (review Q4). Recommendation: yes for that group.
- **Open D5:** adults-only light loaded jump as a Squat power variant (review Q5). Recommendation: optional.
- **D6:** closed by spec 15 (no prompts in front of a workout).
- **Open D7:** verify the six unverified spec 06 references (Byrne, Cormie, Alfredson, Beyer, Rio, Hewett) before release.
- **Open D8:** professional review of youth doses (spec 06 §6), still the most important open item.

## 10. Build record (21 Dec 2026)

Built as specified, with these as-built notes:

- **Number:** drafted as spec 12; renumbered **13** when merging `main`, which had landed `12_workout_mode.md` first. Commits before the merge say `spec12`.
- **Count:** the §3 catalogue has **11 movements + Jump Test** (the draft title said "10 + 1"; the table always had 11). `MOVES` follows the table.
- **Player:** with spec 12 workout mode the variant label sits in the header's "Exercise n of N" line, and the current set row's kg placeholder reads `lastKg["mv:vr"]`.
- **Same movement twice in a session:** Block 1 Wed Wk 1–4 runs Approach Jump `std` and `ball` in one session, so the §8 rule is applied as "no two rows with the same `mv` **and** `vr`" (per profile and odd/even week).
- **Extra Library-only variant:** `hinge.slrdl` (Single-Leg RDL) keeps its existing clip under Hinge next to `rdl`.
- **Max Touch:** `approach.max` has no clip of its own and shows the `std` demo; ball max rows keep `vr: "ball"`.
- **Step-Down quality:** the step-down rows now carry Engine (the movement's quality), not Shock Absorbers.
- **Backfill (§5.5):** runs lazily inside `historyOf(mv)` (it needs the profile/allowance layering, which `normalize()` cannot call), then freezes like any stamp. `logMeta` also covers a monthly check or carried test that ran in a session.
- **Fix found while building:** Block 1 Wed Hinge had `r: 0` without a superset partner; now `r: 90`.
- **Minutes:** Block 1 Mon Wk 3–4 23 (adult 26); Micro A 16 (adult 18); Micro B 11 (adult 13).
- **Removed constants:** `DEMO_MATCH`, `LIB`, `TODAY_N` (replaced by `MOVES`); `BW_MATCH` is `["mv:vr", BW_MAP key]`.
- **Tests:** data 44/44, css 293/293, engine 360/361; the one failure ("scaled session today offers 'Do full session anyway'") also fails on the pre-build commit and depends on today's date, so it is outside this spec. Screen checks (`tools/screens.js`, incl. offline) all pass.

