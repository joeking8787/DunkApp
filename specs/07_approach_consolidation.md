# 07 · Approach Consolidation: One Whole Movement

**Status:** merge approved by owner 18 Dec 2026 · implementation plan below **awaiting go** · amends specs 02, 03, 04, 05, 06

---

## 1. Why

Approach Footwork, Plant & Stick, Plant & Go, Sub-Max / 2-Foot Approach Jump & Reach, Ball Gather → Plant & Stick and
Ball Gather → Jump are one end-to-end movement (run-up → two-foot plant → stop or jump). To a 13-year-old they look the same,
and most sessions repeat 2–3 of them back to back.

Ecological dynamics favours **task simplification over task decomposition**: keep the whole run-up-and-jump and make it easier
(slower run-up, lower effort, a landing goal) rather than practising its parts in isolation. The program already does this with
earned speed stages, so the separate part-drills are unnecessary in an app.

The mechanics they targeted stay as **constraints inside the whole movement**: braking (P2) and plant position (P3, P4) become the
"sink and stick" landing goal and the week's focus cue; ball in hand (P7) stays as its own variant.

## 2. The new approach family

| New exercise | Replaces | Varies by (constraints) | Demo |
|---|---|---|---|
| **Approach Jump** (`o: "AJ"`) | Approach Footwork (all 4 versions), Penultimate Plant & Stick, Plant & Go (2-foot), Sub-Max / 2-Foot Approach Jump & Reach, 3-Step Approach Jump to Stick | Speed stage 1–5 (earned, unchanged) · effort (`tp`): Easy + stick → ~70–85% → Max Touch (gated `mx`) · week focus (`q`) | zoV-kYEF3DY (owner pick) + current explainer |
| **Approach Jump with Ball** (`o: "AB"`) | Ball Gather → 2-Foot Plant & Stick, Ball Gather → Jump with Ball, Ball Gather → 2-Foot Jump & Reach, Approach Footwork with Dribble | Same constraints, ball in hand: Wk 1–2 stick the landing, then jump with the ball | 6VMbfA3XF1o + explainer cM76MnUy8Do |
| **Plant-Position Iso** (`o: "4I"`) | Split-Stance Plant Iso, Loaded Plant-Position Iso | Bodyweight in Block 1, dumbbells/backpack in Block 2 (`l`) | zoq3_Evm0Uk |

**Unchanged, separate:** 1-Foot Approach Jump, 1-Foot Gather Layup Jump (different take-off), Jump-and-Reach Test and Monthly Check
(measurement), all non-approach drills.

**Walk-through:** no longer an exercise. Guide step 1 of Approach Jump: "First rep of set 1: walk it through, no jump."

**Constraint wording (one exercise, changing goal):**

| When | `tp` (shown as the target) | `q` (week focus, < 60 chars) |
|---|---|---|
| Block 1 Mon (Brake) | Easy · stick 2s | Sink into the plant, small jump, land and freeze. |
| Block 1 Wed (Approach) | ~70 → 85% by week | Plant ahead, sink, then drive up through both legs. |
| Block 1 Fri (Link It) | ~75% · stick 2s | Whole chain: plant, sink, jump, land and freeze. |
| Block 2 Mon (Brake & Bounce) | Drive hard | Plant, sink, then drive up hard. Reach high. |
| Block 2 Wed (Launch) | ~80–85% / Max Touch (Wk 7–8, gated) | Plant ahead, sink, then drive up through both legs. |
| Phase 2 | as today's 2T / Plant & Go rows | as today |

## 3. Session changes (youth base; adult `pf` and Basic track follow the same rows)

Contacts: one per jump, as now. **No session's jump contacts go up.** Every row keeps `c > 0`, so the pain gate, Amber −50 %,
growth deload −35 % and youth caps apply unchanged.

| Session | Now | After |
|---|---|---|
| B1 Mon | 0P Footwork 2×3 · 1P Plant & Stick 3×3 (Wk 2 3×4, Wk 3 4×3, Wk 4 2×3) | **AJ** same sets/reps as 1P, `gate: "aj"` (progression tap), `lc: FULL`, `pre/iso` as 1P |
| B1 Wed | 0P · 2J Sub-Max Jump 2–3×3 · 3G Ball Gather → Stick / Jump 2×2–3 | **AJ** = 2J rows (adult Wk 1 test `pf` kept) · **AB** = 3G rows |
| B1 Fri | 0P · 1P 2×3–4 · 2J 3×3 (Wk 1/4: Test) | **AJ** 3×3 ~75 % stick (≤ the 1P+2J total) · Wk 1/4: **AJ** 2×3 easy, then Test |
| B2 Mon | 0P · 1G Plant & Go 2–3×3 | **AJ** = 1G rows, `gate: "aj"` |
| B2 Wed | 0P · 1F · 2T 2–3×3 (+ `max`/`mx` Wk 7–8) | 1F · **AJ** = 2T rows incl. `max`, `touch`, `mx` |
| B2 Fri | 0P dribble · 1B Ball Gather Jump 3×2 (+ max Wk 7) · 1L | **AB** = 1B rows incl. max · 1L |
| P2 Micro A | 0P · 1G · 2T (alt / max weeks) | **AJ** = 2T row with `alt` and max weeks; 1G sets folded in so contacts ≤ now |
| P2 Micro B | 0P dribble · 2T 2×2 · 1F · 1B 1×2 | **AB** 2×2 (primer) · 1F |

## 4. Code plan (end to end)

### 4.1 `data.js` (both `DATA` and `DATA_BASIC`)
1. Replace the rows in §3 for all 24 Phase 1 sessions and Micro A/B; session keys unchanged.
2. `PRE_MAP`: replace `plant_jog`, `approach_primer`, `go_primer`, `go_submax`, `gather_primer` with
   `aj_primer` (PRIMER, jog-in ~70 %), `aj_submax` (MOD, no tap, used by MOD days and the adult Achilles rule), `ab_primer`.
3. `DEMO_MAP`: new ids **Approach Jump** and **Approach Jump with Ball** (guide in the spec 05 §7.6 format; `nx` holds the stage rule);
   rename the plant iso id to **Plant-Position Iso**; drop Approach Footwork, Plant & Stick, Plant & Go, Ball Gather,
   3-Step Approach Jump to Stick and their explainers that no longer have a demo. Max Touch keeps its own video as the `max` demo.
4. `DEMO_MATCH`: rows for the new names; `BW_MAP`/`BW_MATCH` checked for any old name.
5. `STAGE_HOW`: wording checked against the single exercise (walk-through rep).
6. Sprites: Approach Jump → sheet 3 (2,0); with Ball → sheet 3 (1,1); Plant-Position Iso → sheet 3 (1,2).

### 4.2 `app.js`
1. Progression tap: `gate === "stick" || "go"` → `gate === "aj"`; one tap text:
   "Every plant ahead, sunk, landed quiet?" / "Frozen or quiet landing, no extra step, knees over toes."
2. Adult Achilles rule (`effEx`): `p.gate === "go"` → `"aj"`; scales to `aj_submax`.
3. Monthly check swap: `x.o === "2T"` → `"AJ"`.
4. Youth heel-week rule: footwork exception no longer needed (comment + check).
5. `demoIds()`: max version still returns the Max Touch demo.
6. Home card / Program Map lists pick up the new names automatically; check quality rows (`ql`: AJ `bounce`, Mon AJ `absorb`).

### 4.3 Tests
- `data.test.html`: 16 Block 1 stick gates → count of `gate: "aj"` rows; drop the `0P` contact exemption; update the NEW-demo list and the Block 2 tap test.
- `engine.test.html`: retarget ≈ 48 checks from `1P` / `1G` / `0P` / `2T` to `AJ` / `AB` (stage carry, tap, clean/undo, deload scaling,
  Achilles sub-max, monthly swap, heel-week, Micro A/B, max gating).
- New: no session lists two approach-family exercises except a warm-up AJ before a Test; per-session jump contacts ≤ the pre-merge totals.

### 4.4 Docs and UI assets
- Specs 02 §3–§4, 03, 04 tables and the §4.1 gate wording ("last Approach Jump set"); 05 §7.6 guide table and §7.7 Shorts register; 06 rows merged.
- `CLAUDE.md` §2/§7 ("progression tap after Approach Jump"), `ARCHITECTURE.md`.
- `tests/videos.html`: move the Plant & Stick / Approach Footwork candidates to Approach Jump.
- `sw.js` `VERSION` bump.

### 4.5 Verification
Data 24/24 and engine tests green; Player walk-through of B1 Mon Wk 1, B2 Wed Wk 7 (max gate), Micro A max week at 390 px;
pain gate fires on AJ/AB; Amber/deload scaling; override cannot unlock Max Touch; cues < 60 chars; every DEMO id resolves; offline.

## 5. Safety note
Plant & Stick never left the ground; its replacement in Weeks 1–2 is an **easy small jump with a stuck landing**. Landing load rises slightly
per rep, so the Wk 1–2 effort is capped at "Easy" and every landing counts as a contact. Youth Stage 3 cap in Block 1, the growth-deload
stage freeze and Max Touch gates are unchanged.
