# 12 · Workout Mode: Video First, Sets as Rows, One Thumb Button

> **Amended by spec 17 (23 Dec 2026, implemented): workout checklists.** The heading is the name on Today, a switch names the next exercise, the weight shown is saved, and the test result stays until Next.

**Status:** Approved by the owner 21 Dec 2026 (brief "Part 2: Dedicated workout mode: redesign"; layout **Option A, video first**, chosen in chat). · built 21 Dec 2026
**Amended by:** spec 14 (22 Dec 2026): How to do it opens as a sheet; Skip exercise sits in a ⋯ menu; while resting the button reads Skip rest and the video shrinks.
**Amended by:** spec 15 (22 Dec 2026): no locked states; `Next` always sits beside the primary button; Skip rest is back in the timer strip; `⋯` lists every exercise.
**Amends:** spec 05 §3.6 (Player v2) and §3.7 (video-first Player); CLAUDE.md §7 (Player). The Video Library (spec 08) and every other screen are unchanged.

---

## 1. Why (owner, 21 Dec 2026)

Primary device: Samsung Galaxy Z Fold7 **folded** (cover screen, ≈344×882 CSS px). Problems on that screen:

1. The 9:16 YouTube Short sits in a 16:9 box (176 px tall at 344 px wide), so the athlete is about 99 px wide: too small to follow.
2. YouTube's overlay (title, play button) covers much of the demo.
3. The primary actions get buried under text.

Goal: a dedicated workout screen in the spirit of common lifting-log apps. The athlete mostly logs sets and moves on, one-handed, glancing.

## 2. Layout (top to bottom, the Player fills exactly one screen)

The Player is a fixed-height column (`100dvh` minus the button bar). **The page never scrolls**; only the set area scrolls when it overflows.

```
┌────────────────────────────┐
│ ✕  POGO HOPS          ⏸0:42│  1. header 44px
│ EXERCISE 3 OF 8 ▬▬▬━━▬▬▬▬▬ │  2. progress (tap a segment to jump)
│ ┌───────┬────────────┬─────┐│
│ │       │  9:16 demo │     ││  3. video slot
│ └───────┴────────────┴─────┘│
│ Stiff knees, bounce off… [⤢]│  4. one-line cue + expand
│ How to do it ▾  STAGE 2 [BW]│  5. collapsed guide + chips
│                             │  6. set rows (scroll area)
│ ✓ 1   5 reps/leg            │
│ ● 2   5 reps/leg   [kg__]   │
│ ○ 3   5 reps/leg            │
│ REST 0:38 ▓▓░  −15 +15 Skip │  7. timer strip (only while counting)
│┌──────────────────────────┐ │
││      COMPLETE SET 2      │ │  8. primary button (fixed, 64px)
│└──────────────────────────┘ │
└────────────────────────────┘
```

1. **Header:** `✕` exit (44px) · exercise name (Barlow 800, one line, ellipsis) · clock with pause. The quality eyebrow and the session title leave the Player (Today and Plan show them).
2. **Progress:** "Exercise n of N" in words plus the existing tappable segments.
3. **Video slot:** shaped by the clip.
   - A **vertical clip** (URL contains `/shorts/`, or `DEMO_MAP[id].ar === "9:16"`) gets a 9:16 box, centred, height `min(52dvh, 100dvh − 480px)`, never wider than the column. At 344×882 that is ≈402×226 px (was 176×99); at 390×844 ≈364×205.
   - A **landscape clip** keeps full-width 16:9.
   - `DEMO | EXPLAINER` switch under the video, as before, only when an explainer exists.
   - Offline / no link: the exercise art at the same size, as before.
4. **Cue row:** the one-line cue (`q`, ellipsis) and an **Expand** button (44px). Expand shows the video full-screen (our own overlay on black, close `✕` top-right, Esc closes).
   It moves the same element, so the video does not reload. Changing exercise closes it.
5. **How to do it ▾:** collapsed by default. Opens inline: Modify lines, Setup, steps, Key cue, Avoid, Next (the Guide body), On court, and Skip exercise. The Guide sheet itself stays for the Today/Plan/Week screens.
6. **Set rows:** the `How to do it ▾` row also carries up to two chips and the BW toggle; then one row per set (the current row scrolls into view by itself):
   - done: green check, dimmed, tap to undo · current: gold border, target in Barlow, kg input when loaded · upcoming: ash ring.
   - target text = reps or seconds, `/leg` or `/side`, tempo, target load.
   - The test form, the progression tap, the Max Touch aim line and the best-touch input sit in this area where they sat before.
7. **Timer strip:** replaces the 150px ring. Shows only while resting or holding: label (`REST`, `HOLD · SIDE 1`, `SWITCH SIDES`), digits, a thin progress line.
   Rest has `−15s · +15s · Skip`. Holds have no extra buttons (the primary button is Stop). The strip never covers the set rows: it takes its own row.
8. **Primary button:** fixed at the bottom, full width, 64px, thumb-reachable.

## 3. Primary button labels

| State | Label | Action |
|---|---|---|
| Reps set open | `Complete Set n` | log set n, start the prescribed rest |
| Timed hold open | `Start hold · Set n` | start the hold |
| Holding / switching sides | `Stop` | end the hold early (the set counts) |
| All sets done, more exercises | `Next exercise` | next open exercise |
| Last open set of the workout | `Finish workout` | log it, finish screen |
| Test form | `Save test` | as before |
| Any state | `Next` / `Finish` (second button) | next exercise, whatever is open or resting |

**Rest never blocks.** While resting, the button shows the next action (normally `Complete Set n+1`). Tapping it ends the rest and does that action.
`Skip rest` moves into the strip.

## 4. No accidental double-taps

- The primary button and the set rows ignore a tap within **600 ms** of the previous one.
- After a set is logged from the primary button, a toast shows **"Set n done · Undo"** for 5 s. Undo clears that set, returns to that exercise and stops the rest that started.
  Undo is not offered when the set finished the workout (the finish screen opens).
- Tapping a done row still undoes it (unchanged).

## 5. YouTube embed (Player only)

The Player's Demo embed adds `controls=0&disablekb=1&fs=0&iv_load_policy=3` to the existing `rel=0&playsinline=1` (+ autoplay/mute/loop or the loop window).
The Explainer keeps controls (it is played with sound). The Video Library is unchanged.

**What YouTube does not let us remove** (and its terms forbid covering): the title and channel bar (on load, pause and tap), the YouTube logo /
"Watch on YouTube" link, the "More videos" panel on pause, the large play button when the device blocks autoplay, and "Video unavailable" when embedding is off.
`modestbranding` has had no effect since 2023. With `controls=0` a tap on the Demo pauses or plays it, and the Demo cannot be unmuted (it is a silent loop).

## 6. Unchanged

The scheduling engine, saved data and localStorage keys,
the workout clock, pause overlay, wake lock, beeps and vibration, the finish screen, the Video Library and every other screen, colours and type.

## 7. Tests

- `tests/engine.test.html`: new labels, rest does not replace the action, Demo params, vertical slot class, set rows.
- `tools/screens.js`: the Player at **344×882** (Fold cover) and 390×844: no page scroll, Short slot ≥ 400 / 360 px tall, button ≥ 48 px and on screen,
  label `Complete Set 1` → `Complete Set 2`, rest strip appears, double-tap logs one set, Undo clears it, Expand/close keeps the same iframe.

## 8. Decisions

1. Option A (video first) over B (log first with a small preview): owner, 21 Dec 2026.
2. No poster/tap-to-load: the Demo keeps autoplaying muted (spec 05 §3.7). It hides nothing that autoplay does not already avoid.
3. The ring timer goes; the strip carries rest and holds.
4. The last set of the workout has no Undo toast (the finish screen opens straight away).
