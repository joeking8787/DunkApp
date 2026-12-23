# 18 · Hero Banners

**Status:** Built 23 Dec 2026 on the owner's request ("Add the following images to the DunkApp and place them as hero banners for the welcome screen, 'today' screen and Plan screen"). The decisions in §6 are Claude's calls. Extended the same day on the owner's request ("Add the attached image for Rest Day", "Add the remaining artwork to the other pages after that. then merge"): a rest-day picture, and banners on Set up your plan, Week detail, Videos and Me.
**Amends:** spec 10 §6.1–6.2 and §7 (Today and Plan start with a banner), §8 (Week detail starts with a banner), spec 08 (so does the Videos list), spec 16 §4, §5 and §7 (new Welcome and Setup images), spec 05 §2.1 (the three pictures bring navy and orange; the UI itself stays black and gold).

## 1. Goal

Every main screen opens on the owner's artwork, and Today still fits one screen with no scroll.

## 2. Which picture goes where

| Screen | Picture | File |
|---|---|---|
| Welcome | One-hand dunk in front of the sun | `img/hero_welcome.jpg` (replaces the drawn one) |
| Today | Dribble toward the hoop | `img/hero_today.jpg` |
| Today, on a rest day | Noodles on the bench, thumbs up | `img/hero_rest.jpg` |
| Plan and Week detail | Two hands at the rim | `img/hero_plan.jpg` |
| Set up your plan | Dribble toward the hoop | `img/hero_today.jpg` (the drawn `hero_setup.jpg` is retired) |
| Videos | One-hand dunk | `img/hero_welcome.jpg` |
| Me | Noodles on the bench | `img/hero_rest.jpg` |

No banner on the workout player, a video's own page or the finish screen: the video or the result leads there.

## 3. Layout

1. **Welcome:** as spec 16 §4, with a square picture so the whole dunk shows. `Get started` stays pinned.
2. **Today:** the banner runs to the screen edges behind the date row and the title block. The context ribbon moves from above the title to just under the banner.
   - The banner **takes only the room the workout leaves over** (up to 380 px), so a long workout gets a shorter banner and nothing scrolls.
   - Same banner on every Today page: workout, planned, done, first look, holds, rest day, game day, week done. Only the rest day has its own picture. The moon, ball and star icons go: the picture does their job. Their titles move to the left, like a workout's.
3. **Plan:** a 240 px banner with `PLAN` on it, above Road to the dunk.
4. **Week detail:** at least 270 px, with the way back, the week, its name and its goal on the picture. It grows if the goal is long.
5. **Videos and Me:** 200 px with the title, so search and the profile stay near the top.
6. **Set up your plan:** as spec 16 §5, with the wide picture.
7. Pictures fade to ink under the title. On Today and Week detail the top edge is darkened too, so the top row reads against the light.
8. Pictures are decoration: empty `alt`. If one is missing, the ink background and the text still work.

## 4. Art

JPEGs, 1200 px wide, ≤ 120 KB each, cropped from the owner's originals (left, top, right, bottom in original pixels):

| File | Original | Crop | Size |
|---|---|---|---|
| `hero_welcome.jpg` | DunkApp1, 1728×2304 | 0, 300, 1728, 2028 | 1200×1200 |
| `hero_today.jpg` | DunkApp2, 2688×1512 | 230, 100, 2470, 1420 | 1200×707 |
| `hero_plan.jpg` | DunkApp3, 1728×2304 | 0, 380, 1728, 1460 | 1200×750 |
| `hero_rest.jpg` | DunkApp4-rest-day, 2688×1512 | 0, 0, 2472, 1456 | 1200×707 |

All four are in `sw.js` `FILES`; `VERSION` bumped.

## 5. Tests

`tools/screens.js`: the banner's picture loads, starts at the top edge, fills the column and holds the title on Today (workout, rest, game), Plan, Week detail, Videos and Me, also offline. The existing one-screen checks cover every workout at 390×844 and 344×882.

## 6. Decisions

| # | Decision | Why |
|---|---|---|
| D1 | One-hand dunk → Welcome, dribble → Today, two-hand dunk → Plan | Welcome shows the goal, Today is the work, Plan holds the Road to the dunk. The wide picture suits Today's short banner |
| D2 | Today's banner flexes instead of having a fixed height | Today must fit one screen (spec 10 §3) |
| D3 | The ribbon sits under the banner | Above the title it would cover the athlete |
| D4 | Four pictures cover eight screens; no picture shows on two neighbouring tabs | The owner supplied four. Week detail belongs to Plan, so it shares its picture |
| D5 | Game day keeps the dribble | The bench picture says rest |
