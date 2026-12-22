# 08 · Video Library

> **Amended by spec 13 (21 Dec 2026, implemented): core movements.** Exercises are grouped as 11 movements + the Jump Test with variants under one record; the Library lists 11 movements + the Jump Test, each with variant chips; `LIB` folds into `MOVES`; Swing, Dead Bug, Single-Leg Good Morning and Hanging Knee Raise retire. See `13_core_movements.md`.

> **Amended by spec 09 (18 Dec 2026): no form-only drills.** Plant-Position Iso, Drop to Stick and In-Place Snap-Down to Stick are retired; every skill rep is the whole jump (see `09_no_form_only_drills.md`).

**Status:** Draft 18 Dec 2026 · **approved by owner 18 Dec 2026** ("Approve all proposals as written, build it"): D1–D9 as proposed · **built 18 Dec 2026** (§13 build record).
**Amended by:** spec 14 (22 Dec 2026): the entry shows today's Modify line and the guide first, the rest under "More about this move"; the filter sheet keeps Type and Equipment.
**Builds on:** spec 05 §3.7 (video slot), §7.6 (guide format), §8 (offline) · spec 06 (purpose, P1–P8) · spec 07 (one exercise per movement, Modify lines).
**Replaces for athletes:** nothing. `tests/videos.html` stays a dev page (§8).

---

## 1. Goal

The athlete can open every demo in the app on its own, outside a workout: search it, browse it, filter it by what it builds,
which muscles it works and what gear it needs, and watch it next to its guide.

Why: teenagers learn a movement by copying it (spec 05 §3.7). Today a demo is only reachable from inside a session, on the day it is
programmed. Athletes want to look ahead ("what is a Rebound Jump?"), check form before practice, or rewatch a drill on a rest day.

**Non-goals.** The Library does not start, log or schedule work (§6). No new exercises, no new videos, no network search,
no YouTube thumbnails, no comments or ratings.

## 2. What an entry is

- **One entry = one exercise** (spec 07): the name the program uses, one guide, its clips. Versions (youth, adult, light day,
  no equipment, max week, this week) are **Modify lines** inside the entry, never separate entries.
- **Every `DEMO_MAP` id is reachable** (owner requirement). Each id belongs to exactly one entry, in one of three roles:
  - **Demo:** the entry's main clip (`DEMO_MATCH` first id).
  - **Clip:** a second clip of the same exercise: the gear-track clip from `dm` (Deadlift → Dumbbell Suitcase Deadlift,
    Swing → Banded Pull-Through) and the `· Explainer` ids.
  - **Extra:** a demo no program row uses today. It gets its own entry, marked *Extra · not in your program*.
- Result today: **30 entries** (22 program exercises + 5 named no-equipment swaps + 3 extras) holding **32 demo ids + 5 explainers**.
  Named no-equipment swaps (Glute Bridge March, Broad Jump to Stick, Single-Leg Good Morning, Tall-Kneeling Press-Out, Snap-Down to Stick)
  are separate entries because spec 07 §3 keeps them as separate movements.

## 3. Tags

Six tag groups. Two are hand-set (muscle, equipment: they are not in the data today); the rest are **derived** from the program data,
so a tag can never drift from what the program actually does.

| Group | Values (athlete label) | Source | Filter |
|---|---|---|---|
| **Quality** | Shock Absorbers · Bounce · Engine · Core Link | derived: `ql` of the exercise's rows (`QUAL`); extras: `LIB.ql` | yes |
| **Muscle** | Calves & Achilles · Quads & knees · Glutes & hips · Hamstrings · Core | hand: `LIB.mg` (1–3, main first) | yes |
| **Equipment** | No equipment · Wall · Step or box · Kettlebell · Dumbbell · Band · Trap bar · Basketball · Pull-up bar | hand: `LIB.eq` (per gear track where they differ; empty = No equipment) | yes |
| **Type** | Jump · Strength · Hold · Test | derived: `test` → Test; any row `c > 0` → Jump; `tp: "Iso"` / `u: "sec"` → Hold; else Strength | yes |
| **Fixes** | P1 Speed control · P2 Brake · P3 Plant ahead · P4 Sink low · P5 Drive up · P6 Either leg · P7 With the ball · P8 Max height | derived: union of `mp` over the rows; Test excluded (it measures, it doesn't train) | yes |
| **Where** | Block 1 · Block 2 · In-season · Holds · No-equipment swap · Extra | derived: sessions, `HOLDS`, `MONTHLY_EX`, `BW_MAP`, `PRE_MAP`, `alt` | yes |

Shown on the entry but not filters: **Foot** (1-foot / 2-foot from `foot`), **Profile** ("Adults" when only `pf.adult` names it;
"Youth version" when a youth Modify line exists), **Gear track** (Advanced / Basic clip), **Pain check** (any `c > 0`), **Explainer** badge.

A toggle **In my program** (off by default) narrows the list to entries the athlete's profile and gear track actually schedule.

## 4. Data model

### 4.1 New constants in `data.js`
```js
/* Video Library (spec 08): hand-set tags per exercise name. Everything else is derived in app.js libIndex(). */
const MG = { calves: "Calves & Achilles", quads: "Quads & knees", glutes: "Glutes & hips", hams: "Hamstrings", core: "Core" };
const EQ = { wall: "Wall", step: "Step or box", kb: "Kettlebell", db: "Dumbbell", band: "Band", trapbar: "Trap bar", ball: "Basketball", bar: "Pull-up bar" };
const MP = { 1: { n: "Speed control", t: "An approach speed you can still plant from" }, /* … 2–8 from spec 01 §4 / spec 06 §1 */ };
const LIB = {
  "Approach Jump": { mg: ["quads", "glutes", "calves"], eq: [], why: "The whole jump: long low last step, plant ahead, sink, drive up hard.",
                     al: ["plant and stick", "plant and go", "footwork", "max touch", "jump and reach", "penultimate"] },
  "Deadlift":      { mg: ["glutes", "hams", "quads"], eq: { advanced: ["trapbar", "kb"], basic: ["db"] }, why: "…",
                     clips: [["Trap-Bar Deadlift", "Trap bar"], ["Dumbbell Suitcase Deadlift", "Dumbbell"]] },
  "Hanging Knee Raise": { extra: true, ql: "core", mp: [], mg: ["core"], eq: ["bar"], why: "…" },
  // …one key per entry in §5
};
```
| Field | Rule |
|---|---|
| key | The exercise name exactly as the program uses it (`n`), or the `DEMO_MAP` id for an extra. |
| `mg` | 1–3 keys of `MG`, main muscle first. |
| `eq` | Array of `EQ` keys, or `{ advanced, basic }` when the gear tracks differ. Empty array = No equipment. Required gear only (a reach target is optional). |
| `why` | One athlete line, ≤ 90 chars, from the spec 06 purpose column. |
| `al` | Optional search aliases, lowercase: the names spec 07 merged away, plus common words (bulgarian, rdl, pogo). |
| `clips` | Optional `[demoId, label]` list when the entry has more than one demo clip; order = switch order. The athlete's track clip is selected first. |
| `extra`, `ql`, `mp` | Only for extras (no program row to derive from). |

Why a separate `LIB` and not new fields on `DEMO_MAP`: `DEMO_MAP` is keyed by **clip**, the Library by **exercise**
(Deadlift has two clips, every jump has an explainer). Keeping hand tags on the exercise means one place to edit, and derived tags stay
derived. `DEMO_MAP` and `DEMO_MATCH` are unchanged.

### 4.2 Data fixes needed first (small, in the §10 step 1 commit)
1. **Named BW swaps get `ql` and `mp`** in `BW_MAP` (from spec 06): they have none today, so they could not be filtered.
2. **One quality per exercise:** Approach Jump rows carry both `absorb` (Block 1 Brake Day, inherited from Plant & Stick) and `bounce`.
   Proposal: set every Approach Jump row to `bounce` (Decision D4). The Home quality rows for Brake Day then list it under Bounce.
3. **Swing's second id** (`KB / DB RDL`) is a different movement shown as a second tab on Swing. Proposal: drop it from Swing's
   `DEMO_MATCH` row and list it as an extra (Decision D3), per spec 07's one-movement rule.

### 4.3 Derived index (`app.js`)
`libIndex()` builds the entries once per render of the Library (30 items, cheap) from `LIB`, `DATA`, `DATA_BASIC`, `PRE_MAP`, `BW_MAP`,
`HOLDS`, `MONTHLY_EX`, `DEMO_MATCH`, using the **same** `demoIds()` the Player uses. Each entry:
`{ name, ids: [{id, lab}], expl, ql, mp[], type, foot, mg[], eq[], where[], sessions: [{sid, week, title}], mds: [{why, t}], jump, adultOnly, tracks[] }`.
- `mds` are collected from the rows' `md` with the spec 07 reason labels, **for the athlete's profile and gear track only**
  (youth sees Youth safety lines, adults see Adult lines), de-duplicated by text.
- Exposed on the `?test` hook as `libIndex` and `libSearch`.

### 4.4 Per-athlete state
**None required.** Search text, filters and scroll position live in `ui` (memory) and reset on reload. No new localStorage keys.
If the owner wants favourites (D6), they go inside the state JSON as `S.lib = { fav: [names] }`, never a new key.

## 5. Entries and proposed tags (for approval)

Q: A = Shock Absorbers · B = Bounce · E = Engine · C = Core Link. Equipment "Adv / Basic" only where the tracks differ.
Where: B1 / B2 = Block 1 / 2, IS = In-season (Micro A/B), H = Holds, M = Monthly check.

### 5.1 Program exercises (22)
| # | Entry | Clips | Q | Muscle | Equipment | Type · foot | Fixes | Where | Modify lines the athlete may see |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Approach Jump | Demo + Explainer | B (D4) | quads, glutes, calves | none | Jump · 2 | P1 P2 P3 P4 P5 P6 P8 | B1 B2 IS | Youth safety (Wk 1–2 small jump + stick) · Adult (Achilles ≥ 3 → sub-max) · This week · Light day · Max week (gated) |
| 2 | Approach Jump with Ball | Demo + Explainer | B | quads, glutes, calves | ball | Jump · 2 | P2 P5 P7 | B1 B2 IS | This week (Wk 1–2 stick) · Light day · Max week |
| 3 | 1-Foot Approach Jump | Demo + Explainer | B | glutes, quads, calves | none | Jump · 1 | P1 P3 P6 P8 | B2 IS | Light day |
| 4 | 1-Foot Gather Layup Jump | Demo + Explainer | B | glutes, quads, calves | ball | Jump · 1 | P6 P7 P8 | B2 | – |
| 5 | Jump-and-Reach Test | Demo + Explainer | B | quads, glutes, calves | wall | Test · 2 | – | B1 (Wk 1, 4) B2 (Wk 8) M | Adult (tests on Wed) |
| 6 | Pogo Hops | Demo | B | calves | none | Jump · 2/1 | P5 P6 | B1 B2 IS | Youth safety / Wk 1–4 (low hops) · Block 2 (one leg) · Light day |
| 7 | Rebound Jump | Demo | B | quads, glutes, calves | step | Jump · 2 | P2 P5 | B2 | Youth safety (20 cm) · Adult (30 cm) |
| 8 | Drop to Stick | Demo | A | quads, glutes | step | Jump · 2 | P2 | B1 B2 | Youth safety (20 cm max) · Adult · No equipment → *Snap-Down to Stick* |
| 9 | Lateral Bound to Stick | Demo | A | glutes, quads, calves | none | Jump · 1 | P2 P6 | B2 | – |
| 10 | Slow Eccentric Step-Down | Demo | A | quads, glutes | step | Strength | P2 | B1 | Adult |
| 11 | Plant-Position Iso | Demo | A | quads, glutes | none (Block 2: db) | Hold | P3 P4 | B1 B2 H | Block 2 (add dumbbells or backpack) · Light day (instead of jumping) |
| 12 | Wall Sit | Demo | A | quads | wall | Hold | P4 | B1 B2 H | Progression (one leg) |
| 13 | Bent-Knee Calf Hold | Demo | A | calves | wall | Hold | – | B1 B2 IS H | Light day (instead of calf raises) |
| 14 | Heavy Slow Calf Raise | Demo | A | calves | step, db | Strength | – | B1 B2 IS | **Adults only** (youth do the Calf Hold) |
| 15 | Eccentric Calf Lower | Demo | A | calves | step | Strength | – | B2 | Adult · No equipment |
| 16 | Goblet Squat | Demo | E | quads, glutes | Adv kb / Basic db | Strength | P4 P5 | B1 | No equipment (hands at chest, pause 3 s) |
| 17 | Deadlift | Trap bar · Dumbbell | E | glutes, hams, quads | Adv trapbar, kb / Basic db | Strength | P5 | B1 B2 IS | No equipment → *Glute Bridge March* |
| 18 | Split Squat | Demo | E | quads, glutes | step, db | Strength | P3 P4 P6 | B2 IS (even weeks) | No equipment |
| 19 | Swing | Kettlebell · Band | E | glutes, hams | Adv kb / Basic db, band | Strength | P5 | B2 IS | Light day (light, fast) · No equipment → *Broad Jump to Stick* |
| 20 | Dead Bug | Demo | C | core | none | Strength | – | B1 B2 | – |
| 21 | Side Plank | Demo | C | core, glutes | none | Hold | – | B1 B2 IS H | – |
| 22 | Band Pallof Press Hold | Demo | C | core | band | Hold | – | B2 | No equipment → *Tall-Kneeling Press-Out* |

### 5.2 Named no-equipment swaps (5)
| # | Entry | Swap for | Q | Muscle | Equipment | Type | Fixes | Note |
|---|---|---|---|---|---|---|---|---|
| 23 | Glute Bridge March | Deadlift | E | glutes, hams, core | none | Strength | P5 | |
| 24 | Broad Jump to Stick | Swing | B | quads, glutes, calves | none | Jump · 2 | P2 P5 | Pain check applies (`c > 0`) |
| 25 | Snap-Down to Stick | Drop to Stick | A | quads, glutes | none | Jump · 2 | P2 | Pain check applies |
| 26 | Tall-Kneeling Press-Out | Band Pallof Press Hold | C | core | none | Hold | – | |
| 27 | Single-Leg Good Morning | (RDL: no program row today) | E | hams, glutes | none | Strength | P5 | Unreachable in the program today → shown as Extra (D2) |

### 5.3 Extras (3 demo ids with no program row)
| # | Entry | Q | Muscle | Equipment | Type | Fixes |
|---|---|---|---|---|---|---|
| 28 | KB / DB RDL | E | hams, glutes | kb or db | Strength | P5 |
| 29 | Single-Leg RDL | E | hams, glutes | none | Strength | P5 |
| 30 | Hanging Knee Raise | C | core | bar | Strength | – |

### 5.4 Why lines (≤ 90 chars, drafted from spec 06)
| Entry | Why |
|---|---|
| Approach Jump | The whole jump: long low last step, plant ahead, sink, drive up hard. |
| Approach Jump with Ball | The same jump with the ball in your hands, like a gather to the rim. |
| 1-Foot Approach Jump | Layup-style take-off off one foot, trained on both legs. |
| 1-Foot Gather Layup Jump | One-foot take-off with the ball, like a game layup. |
| Jump-and-Reach Test | Measures reach and jump so you can see the centimetres you gain. |
| Pogo Hops | Springy ankles and a tougher Achilles from small, quick hops. |
| Rebound Jump | Land, sink a little, drive up again: power with a bend, not stiff legs. |
| Drop to Stick | Teaches your legs to catch a landing with knees over toes. |
| Lateral Bound to Stick | One-leg landing control sideways, each leg. |
| Slow Eccentric Step-Down | Slow one-leg lowering that builds braking strength safely. |
| Plant-Position Iso | Holds the plant position low and strong. |
| Wall Sit | A knee-friendly hold that loads the thigh and kneecap tendon. |
| Bent-Knee Calf Hold | Keeps the calf and Achilles strong with the knee bent. |
| Heavy Slow Calf Raise | Slow, heavy raises that build Achilles tendon capacity. |
| Eccentric Calf Lower | Slow lowering that toughens the Achilles. |
| Goblet Squat | Strength at the bottom of the squat, paused so you can't bounce. |
| Deadlift | Hip and leg strength with a safe back position. |
| Split Squat | One-leg strength in a split stance, like the plant. |
| Swing | A fast hip snap, the same drive you use to jump. |
| Dead Bug | Keeps your trunk steady while arms and legs move. |
| Side Plank | Side-trunk strength that keeps your hips level when you land. |
| Band Pallof Press Hold | Resists twisting so force passes from legs to the ball. |
| Glute Bridge March | Hip strength and pelvis control with no weights. |
| Broad Jump to Stick | Jump forward hard, then control the landing. |
| Snap-Down to Stick | A fast drop into a strong landing position, no jump. |
| Tall-Kneeling Press-Out | Trunk control while your arms push out. |
| Single-Leg Good Morning | Hamstring and hip-hinge strength on one leg, no weights. |
| KB / DB RDL | Hamstring and hip-hinge strength with a weight. |
| Single-Leg RDL | One-leg hinge for hamstrings and balance. |
| Hanging Knee Raise | Lower-abs strength from a hanging position. |

## 6. Safety

- **Watch only.** The Library has no Start, Begin, log, kg input or progression tap. Work starts only from Home or the Program Map,
  so the pain check, Amber/Red scaling, growth deload, speed stages and the Max Touch / test gates cannot be bypassed from here.
- **Pain check note** on every entry with a jump (`c > 0`): "In a workout, the pain check comes first."
- **Pain Red:** jump entries show a red banner with words, "Pain Red · no jumping until a physio clears you. Watch only." The video still plays.
- **Max week** Modify line always carries its gate: "Unlocks with Stage 5, Green pain, no growth deload, on a full day."
- **Youth:** adult-only entries (Heavy Slow Calf Raise) show an **Adults** chip and the line "Youth: do the Bent-Knee Calf Hold instead."
- Copy never promises a dunk or height gains (CLAUDE.md §1).

## 7. Screens (390×844, spec 05 tokens)

### 7.1 Navigation
Dock becomes four tabs: **Home · Program · Videos · Settings** (new stroke icon `play`: rounded rectangle + triangle).
Screen title is "Video Library". The dock hides in the Player, as today. `ui.view = "library"`, detail `ui.view = "libent"`.
Why a tab and not a link inside Program: the owner asked for direct access; four tabs fit 390 px at the current 22 px icon size.

### 7.2 List
1. Header: `VIDEO LIBRARY` (Barlow 800) · count `30 VIDEOS` (ash) · offline pill "Offline · guides only" when `navigator.onLine === false`.
2. **Search field** (sticky under the header): glass, gold focus ring, placeholder "Search drills, muscles, gear", clear `×`.
3. **Quick chips** (one scrolling row): the four quality chips (icon + name) · `Filters (n)` button · `In my program` toggle.
4. Active filters as removable gold-outline chips, then `Clear all`.
5. Results. No search: grouped by quality in `QUAL` order, section headers with the quality's one-line court meaning.
   With search: one flat list, ranked.
   **Row** (64 px): exercise art (sprite cell / letter badge: offline-safe, no YouTube thumbnails) · name (Inter 600) ·
   second line: type · equipment icons · `Explainer` badge · gold dot + "This week" when the current program week uses it.
6. Empty state: "No video matches “x”." + `Clear filters`.

**Search:** client-side, case- and punctuation-insensitive; words AND-ed; fields = name, aliases, quality, muscle, equipment, type, P labels.
Rank: name starts with > name contains > alias > tag. Instant (no debounce needed for 30 entries).

**Filter sheet** (bottom sheet, existing component): groups Quality · Muscle · Equipment · Type · Fixes (P1–P8 with labels) · Where,
each value a chip with its count. OR within a group, AND across groups. Footer button `Show n videos` (gold). Values with 0 results are dimmed, not hidden.

### 7.3 Detail
1. Header: `‹` back to the list (keeps search, filters, scroll) · entry name.
2. **Video slot**: the Player's slot (spec 05 §3.7), shared code: 16:9, Demo autoplays muted and loops, Explainer waits for a tap,
   offline → exercise art + "Video needs internet · Guide works offline", no `u` → art. Switch under it lists the entry's clips:
   `DEMO | EXPLAINER`, or `TRAP BAR | DUMBBELL`, `KETTLEBELL | BAND` (athlete's track first). "Open in YouTube" link when online.
3. Quality eyebrow · name · chips: type · foot · equipment (athlete's track) · Adults / Extra when relevant.
4. **Why** line (bone, Inter 400).
5. **Guide**, inline (not a sheet), same order as the Guide sheet (spec 05 §7.6): Modify rows for this athlete (reason label + text) ·
   Setup · steps · Key cue · Avoid · Next.
6. **Works** (muscle chips) · **Fixes** (P chips; tap shows the one-line meaning from `MP`).
7. **In your program**: rows "Week 3 · Wed · Approach Day" (max 6, then "+ n more"); tap opens that week's sheet on the Program Map.
   Extras: "Not in your program right now." Swaps: "Used instead of Deadlift in Bodyweight mode."
8. Safety lines from §6 where they apply.

## 8. Links to and from the Library

| From | To | How |
|---|---|---|
| Dock | List | Videos tab |
| Program Map quality meter | List filtered by that quality | tap the meter |
| Week detail sheet | List filtered "Where = that week" | link "Videos for this week" |
| Guide sheet opened **outside** an active workout (Today card / week sheet "View") | Detail | link "Open in Video Library ›" |
| Player finish screen | Detail | each exercise name |
| Detail "In your program" | Week detail sheet | tap a row |
| Player **during** a workout | – | no link: the video and Guide are already on screen; leaving would break the workout clock |

## 9. What ships vs what stays dev-only

| Ships (app) | Stays dev-only (`tests/videos.html`) |
|---|---|
| Browse, search, filters, detail, video slot, guides, Modify lines | Match / Partial / Wrong marks and notes |
| Tags from `LIB` + derived index | Key `dunk_dev_video_review` (the app never reads it) |
| Offline behaviour | Candidate videos (Isaiah Rivera, Good Drill) and their tabs |
| | Export / Copy JSON / Clear marks, start/end seconds readout |

`tests/videos.html` stays out of `sw.js` `FILES`. Optional (§10 step 8): it shows each entry's tags read-only so the owner can check tags while reviewing videos.

## 10. Implementation order (each step one commit, `spec08 §x`)

1. `spec08 §4`: `MG`, `EQ`, `MP`, `LIB` (30 entries per §5); `ql`/`mp` on named `BW_MAP` swaps; D3/D4 data fixes if approved.
2. `spec08 §11`: `data.test.html` checks (below).
3. `spec08 §4.3`: `libIndex()` + `libSearch()` in `app.js`, `?test` hook, `engine.test.html` checks.
4. `spec08 §7.3`: extract the Player video slot into a shared function (no behaviour change; Player checked at 390 px).
5. `spec08 §7.1–7.2`: Videos tab, list, search, filter sheet, `play` / `search` / `filter` icons, styles in `styles.css`.
6. `spec08 §7.3`: detail view.
7. `spec08 §8`: links from Program Map, week sheet, Guide sheet, finish screen.
8. `spec08 §9`: optional tag column in `tests/videos.html`; `ARCHITECTURE.md`, `CLAUDE.md` (nav, invariants), this spec's build record; `sw.js` `VERSION`.

## 11. Tests

**`tests/data.test.html`**
- Every program exercise name (session rows, `pf`/`wk`/`alt`/`mx` names, `PRE_MAP`, named `BW_MAP` swaps, `HOLDS`, `MONTHLY_EX`) has a `LIB` entry;
  every `LIB` key is such a name or has `extra: true`.
- Every non-explainer `DEMO_MAP` id belongs to exactly one entry (demo, clip or extra); every explainer attaches to an entry; every `clips` id resolves.
- Every entry: 1–3 `mg` from `MG`; `eq` values from `EQ` (per track when an object; both tracks present); `why` present and ≤ 90 chars;
  `al` lowercase, unique, not another entry's name; extras have `ql` in `QUAL` and `mp` within 1–8.
- One quality per exercise: all rows with the same `n` share one `ql` (fails today on Approach Jump until D4).
- Named `BW_MAP` swaps have `ql` and `mp`.
- Every `DEMO_MATCH` id resolves (existing check, kept).

**`tests/engine.test.html`**
- `libIndex()` returns 30 entries; every entry has a quality, a type, ≥ 1 muscle, and at least one id.
- Youth: Approach Jump shows a Youth safety Modify line and no Adult line; adult: the reverse. Heavy Slow Calf Raise is `adultOnly`.
- Jump entries (`c > 0`) have `jump: true`; Test is excluded from Fixes.
- `libSearch("plant")` finds Approach Jump (alias); `libSearch("bulgarian")` finds Split Squat; quality Engine + equipment Dumbbell on Basic
  returns Goblet Squat, Deadlift, Split Squat, Swing.
- Deadlift on Basic selects the Dumbbell clip first.

**Manual (390 px, network on and off):** list, search, filter sheet, detail with Explainer switch, offline slot, Pain Red banner,
links from Program Map and week sheet, Player unchanged.

## 12. Decisions (approved 18 Dec 2026: every proposal as written)

| # | Question | Proposal |
|---|---|---|
| D1 | Tab label | **Videos** (screen title "Video Library"). Alternative: "Library". |
| D2 | Demos no program row uses (KB / DB RDL, Single-Leg RDL, Hanging Knee Raise; Single-Leg Good Morning is unreachable because no RDL row exists) | Show them as **Extras** (owner asked for the whole library). Alternative: delete them from `DEMO_MAP`. |
| D3 | Swing shows `KB / DB RDL` as a second tab | Remove it from Swing (different movement, spec 07); it becomes an Extra. |
| D4 | Approach Jump carries two qualities (Absorbers on B1 Brake Day, Bounce elsewhere) | All rows **Bounce**: one quality per exercise. |
| D5 | Equipment vocabulary | Owner's list + **Pull-up bar** (Hanging Knee Raise only). No "hoop": a reach target is optional. |
| D6 | Favourites / "watched" | Not in v1. If wanted: `S.lib.fav` inside the state JSON. |
| D7 | Youth see adult-only entries | Yes, with an **Adults** chip and the youth alternative (watch-only, no risk). |
| D8 | Muscle groups | Five: Calves & Achilles · Quads & knees · Glutes & hips · Hamstrings · Core. |
| D9 | Per-athlete Modify lines | Show only the athlete's profile and gear track; no "show all versions" toggle. |

## 13. Build record (18 Dec 2026)
Built in commits `spec08 §4` … `spec08 §9`. Where the build differs from the draft above, the build wins and this list is the reference:
- **Type is derived, not hand-set:** `test` → Test; any `c > 0` → Jump; every row in seconds (`u: "sec"`) → Hold; else Strength.
  So **Tall-Kneeling Press-Out** is Strength (reps), not Hold as §5.2 said; Dead Bug, Glute Bridge March and the extras are Strength.
- **Entry keys are the program's names** (e.g. *Slow Eccentric Step-Down (15-20 cm)*, *Bent-Knee Single-Leg Calf Isometric*,
  *Pallof Press Isometric Hold*, *Explosive Broad Jump to Stick*); the list shows them without the bracket part, as the Player does.
- **Adult Approach Jump line:** the Achilles sub-max rule is runtime logic, not a data `md`, so the Library adds it for adults as
  *Modify · Adult: Instead of a hard drive, a smooth jump at about 80% if your Achilles is stiff (3+).*
- **Light-day lines** come from each row's `pre`/`iso` variant, so Approach Jump can show two (Primer ~70 %, sub-max ~80 %).
- **Plant-Position Iso** equipment is "No equipment" (Block 2 dumbbells are a Modify line), as in §5.1.
- **Links (§8):** the Guide sheet only opens inside the Player today, so its "Open in Video Library" link shows only when no workout is
  running; the finish screen lists the session's exercises under "Watch again". Quality meters on the Program Map are buttons.
- **Video slot:** `videoSlot()` is shared; the Player's clip switch grew to any number of tabs (`pv-tabs` grid columns auto).
- `tests/videos.html`: each card shows its Library entry and tags; the stale "3-Step Approach Max Jump" reference (spec 07 dropped it) is gone.
- Tests: `data.test.html` 39/39 (9 new: Library entry per name, entry is program or extra, demo ownership, explainers, ids resolve,
  tag values, one quality per exercise, BW swap ql/mp, MP labels); `engine.test.html` 278/278 (30 new: index, Modify lines per profile,
  clips per track, search, filters, list/sheet/detail render, watch-only, Pain Red banner, offline, adult-only note).
  Checked at 375 px: list, search typing, filter sheet, detail (Approach Jump, Deadlift clip switch), Program Map meters, week-sheet link.
