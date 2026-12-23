// Screen checks for spec 10 (Today · Plan · Week · Me) at 390×844, and spec 12 (workout mode) on the Fold cover screen.
// ONLY=<regex> runs the groups whose name matches (with its own PORT, several can run side by side).
// Usage: node tools/screens.js   (serves the repo root on port 8766 itself; exits 1 on any failure)
const { spawn } = require("child_process");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const PORT = +process.env.PORT || 8766;
const BASE = `http://127.0.0.1:${PORT}`;
const MON = "2026-12-14"; // a Monday; the clock is fixed to it at 09:00
let fails = 0;

function check(name, ok, info) {
  console.log((ok ? "PASS " : "FAIL ") + name + (ok || info === undefined ? "" : " → " + JSON.stringify(info)));
  if (!ok) fails++;
}

async function waitForServer(url, tries = 50) {
  for (let i = 0; i < tries; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("server did not start on " + url);
}

// A fresh athlete onboarded through the first-open screens (spec 16); the clock fixed to `date` 09:00.
async function athlete(browser, profile, track, date = MON, viewport = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  page.on("pageerror", (e) => check("no page error", false, e.message));
  await page.route(/youtube|ytimg/, (r) => r.abort());
  await page.clock.setFixedTime(new Date(date + "T09:00:00"));
  await page.goto(BASE + "/index.html?test");
  await page.click('[data-act="welnext"]');
  await page.fill("#welName", profile === "adult" ? "Alex" : "Sam");
  await page.click(`[data-act="weltrack"][data-t="${track}"]`);
  await page.click(`[data-act="welprof"][data-p="${profile}"]`);
  await page.click('[data-act="start"]');
  await page.waitForTimeout(200);
  return { ctx, page };
}

// Patch the saved state and re-render (ui changes optional).
const patch = (page, st, ui) =>
  page.evaluate(
    ([st, ui]) => {
      const D = window.__dunk;
      D.setState(Object.assign(D.getState(), st || {}));
      Object.assign(D.ui, { view: "home", focus: null }, ui || {});
      D.render();
    },
    [st, ui],
  );
const noScroll = (page) => page.evaluate(() => document.scrollingElement.scrollHeight <= 844);
// spec 18: the banner's picture is loaded, starts at the top of the screen and is as wide as the column, with the title on it.
const banner = (page, img) =>
  page.evaluate(async (img) => {
    const b = document.querySelector(".ban"), im = b && b.querySelector(".ban-art"), h = b && b.querySelector("h1");
    if (!h || !im.src.endsWith("/" + img + ".jpg") || !(await im.decode().then(() => im.naturalWidth > 0, () => false))) return false;
    const r = b.getBoundingClientRect(), t = h.getBoundingClientRect(), m = document.querySelector("#main").getBoundingClientRect();
    return r.top + scrollY === 0 && Math.abs(r.width - m.width) < 1 && t.top >= r.top && t.bottom <= r.bottom;
  }, img);
const ctaCount = (page) => page.locator(".cta").count();
const text = (page, sel) => page.locator(sel).first().innerText();

async function todayChecks(browser, profile, track) {
  const tag = profile + "·" + track;
  const { ctx, page } = await athlete(browser, profile, track);
  // workout, fresh
  const want = await page.evaluate(() => {
    const D = window.__dunk, it = D.curItems()[0], def = D.runDef(it.sid);
    return { sid: it.sid, gear: D.gearList(it.sid), groups: D.todayGroups(it.sid).length, title: def.title };
  });
  check(tag + " workout: no scroll", await noScroll(page));
  check(tag + " workout: hero banner (spec 18)", await banner(page, "hero_today"));
  check(tag + " workout: one .cta", (await ctaCount(page)) === 1, await ctaCount(page));
  const chips = await page.locator(".td-gear .chip").allInnerTexts();
  check(tag + " workout: gear chips = gearList", JSON.stringify(chips.map((x) => x.trim().toLowerCase())) === JSON.stringify(want.gear.map((x) => x.toLowerCase())), [chips, want.gear]);
  check(tag + " workout: group rows = warm-up + todayGroups", (await page.locator(".td-groups li").count()) === want.groups + 1);
  check(tag + " workout: title", (await text(page, ".td-title")).trim() === want.title.toUpperCase(), await text(page, ".td-title"));
  check(tag + " workout: LET'S GO", (await text(page, ".cta")).trim() === "LET'S GO", await text(page, ".cta"));
  // one set logged → KEEP GOING
  await page.evaluate((sid) => {
    const D = window.__dunk, o = D.runDef(sid).ex[0].o, s = D.getState();
    s.sets[sid] = { [o]: [Date.now()] };
    D.setState(s);
    D.render();
  }, want.sid);
  check(tag + " started: KEEP GOING", (await text(page, ".cta")).trim() === "KEEP GOING", await text(page, ".cta"));
  await patch(page, { sets: {} });
  // ribbon → Plan
  await page.click(".td-ribbon");
  check(tag + " ribbon opens Plan", (await page.evaluate(() => window.__dunk.ui.view)) === "program");
  await patch(page, {});
  // Begin → straight into the workout, nothing in between (spec 15)
  await page.click(".cta");
  await page.waitForTimeout(200);
  check(tag + " LET'S GO → Player, no sheet", (await page.evaluate(() => window.__dunk.ui.view + "," + !!window.__dunk.ui.sheet)) === "player,false");
  // done session, focused → REVIEW
  await patch(page, { done: { [want.sid]: MON } }, { focus: want.sid });
  check(tag + " done: REVIEW", (await text(page, ".cta")).trim() === "REVIEW", await text(page, ".cta"));
  check(tag + " done: Next line", /Next: /.test(await page.locator("#main").innerText()));
  // rest day (Monday done, next workout later)
  await patch(page, { done: { [want.sid]: MON } });
  const rest = await page.locator("#main").innerText();
  check(tag + " rest: REST DAY + NEXT WORKOUT", /REST DAY/.test(rest) && /NEXT WORKOUT/.test(rest), rest.slice(0, 200));
  check(tag + " rest: its own hero banner (spec 18)", await banner(page, "hero_rest"));
  check(tag + " rest: no scroll, one .cta", (await noScroll(page)) && (await ctaCount(page)) === 1);
  // game day
  await patch(page, { done: {}, settings: Object.assign(await page.evaluate(() => window.__dunk.getState().settings), { gameDates: [MON] }) });
  const game = await page.locator("#main").innerText();
  check(tag + " game: GAME DAY", /GAME DAY/.test(game), game.slice(0, 200));
  check(tag + " game: hero banner (spec 18)", await banner(page, "hero_today"));
  check(tag + " game: no scroll", await noScroll(page));
  await page.click(".cta");
  check(tag + " game: START IT TODAY opens the Player", (await page.evaluate(() => window.__dunk.ui.view)) === "player");
  // week done
  await patch(page, { settings: Object.assign(await page.evaluate(() => window.__dunk.getState().settings), { gameDates: [] }), done: Object.fromEntries((await page.evaluate(() => window.__dunk.curItems().map((x) => x.sid))).map((s) => [s, MON])) });
  const wd = await page.locator("#main").innerText();
  check(tag + " week done: WEEK DONE + START WEEK 2", /WEEK DONE/.test(wd) && /START WEEK 2/.test(await text(page, ".cta")), wd.slice(0, 200));
  await ctx.close();
}

// spec 11: day stepper (look back, look ahead, back to Today, start early).
async function dayChecks(browser) {
  let { ctx, page } = await athlete(browser, "youth", "basic");
  check("stepper: two arrows, ‹ disabled on the first day", (await page.locator(".td-step").count()) === 2 && (await page.locator('.td-step[data-k="-1"]').isDisabled()));
  await page.click('.td-step[data-k="1"]');
  check("stepper › : PLANNED stop, said once (spec 14 §5.11)", !/PLANNED/i.test(await text(page, ".td-eb")) && /PLANNED/i.test(await text(page, ".td-date")), await text(page, ".td-top"));
  check("planned: TODAY pill and LET'S GO", (await page.locator(".td-back").count()) === 1 && (await text(page, ".cta")).trim() === "LET'S GO");
  check("planned: no scroll", await noScroll(page));
  await page.click(".td-back");
  check("TODAY pill → today", (await page.evaluate(() => window.__dunk.ui.day)) === null && (await text(page, ".cta")).trim() === "LET'S GO");
  await page.click('.td-step[data-k="1"]');
  await page.click('#dock [data-v="home"]');
  check("dock Today → today", (await page.evaluate(() => window.__dunk.ui.day)) === null);
  await ctx.close();
  // Tuesday, Monday's workout done yesterday: rest today
  ({ ctx, page } = await athlete(browser, "youth", "basic", "2026-12-15"));
  await patch(page, { weekStart: "2026-12-14", done: { "P1-W1-Mon": "2026-12-14" } });
  check("rest day: REST DAY", /REST DAY/.test(await page.locator("#main").innerText()));
  await page.click('.td-step[data-k="-1"]');
  check("‹ : DONE stop with REVIEW", /DONE/i.test(await text(page, ".td-date")) && (await text(page, ".cta")).trim() === "REVIEW", await text(page, ".td-top"));
  check("done stop: no scroll", await noScroll(page));
  await page.click(".td-back");
  await page.click(".td-next");
  check("next workout card → planned stop", /PLANNED/i.test(await text(page, ".td-date")));
  await page.click(".cta");
  await page.waitForTimeout(200);
  check("a planned workout the day after another starts at once", (await page.evaluate(() => window.__dunk.ui.view + "," + !!window.__dunk.ui.sheet)) === "player,false");
  await ctx.close();
}

// spec 15: from Plan, any week's workout → any exercise → Next through a rest → back on that workout.
async function openChecks(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic");
  const ui = () => page.evaluate(() => { const D = window.__dunk; return { v: D.ui.view, sid: (D.ui.pl || {}).sid, idx: (D.ui.pl || {}).idx, wk: D.getState().week }; });
  await page.click('#dock [data-v="program"]');
  await page.click("details.pl-blk-d > summary");
  await page.click('.pl-day[data-sid="P1-W6-Wed"]');
  check("Plan → a Week 6 workout in Week 1: its page, no scroll", /LAYUP DAY/.test(await page.locator("#main").innerText()) && (await noScroll(page)));
  await page.locator(".td-ex").nth(1).click();
  let s = await ui();
  check("tap an exercise → Player on it, plan stays in Week 1", s.v === "player" && s.sid === "P1-W6-Wed" && s.idx === 1 && s.wk === 1, s);
  await page.click("#plBar .bar-p");
  check("rest running", (await page.locator("#tmr").count()) === 1);
  await page.click(".bar-n");
  s = await ui();
  check("Next during a rest → next exercise, rest gone", s.idx === 2 && (await page.locator("#tmr").count()) === 0, s);
  await page.locator("input.srow-kg").fill("7");
  check("Next and the main button are both on screen", (await page.locator(".bar-n").isVisible()) && (await page.locator(".bar-p").isVisible()));
  await page.click(".pl-back");
  check("leaving keeps the workout to resume", (await text(page, ".cta")).trim() === "KEEP GOING" && /LAYUP DAY/.test(await page.locator("#main").innerText()));
  await page.click('#dock [data-v="program"]');
  await page.click("details.pl-next > summary");
  await page.click('.pl-day[data-sid="P2-W1-Micro_A"]');
  check("Plan → in-season Full Workout from Phase 1", /FULL WORKOUT/.test(await page.locator("#main").innerText()));
  await page.evaluate(() => { const D = window.__dunk; D.switchToSeason(); D.ui.view = "program"; D.render(); });
  await page.locator("button.sm-d").nth(3).click();
  check("season map star opens its workout", (await ui()).v === "home" && (await page.locator('.cta[data-act="begin"]').count()) === 1);
  await ctx.close();
}

// spec 10 §7: Plan opens on the active program.
async function planChecks(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic");
  await patch(page, {}, { view: "program" });
  check("Plan: hero banner (spec 18)", await banner(page, "hero_plan"));
  const act = await text(page, ".pl-active");
  check("Plan: active Phase 1 card", /PHASE 1/.test(act) && /PRE-SEASON/.test(act), act.slice(0, 120));
  check("Plan: 8 week rows", (await page.locator(".pl-wk").count()) === 8, await page.locator(".pl-wk").count());
  check("Plan: next program row, collapsed (spec 14 §5.6)", /IN-SEASON/i.test(await text(page, ".pl-next")) && !(await page.locator("details.pl-next[open]").count()));
  check("Plan: other block collapsed, no Day-by-day link", (await page.locator("details.pl-blk-d:not([open])").count()) === 1 && !/Day-by-day/i.test(await page.locator("#main").innerText()));
  const all = await page.locator("#main").innerText();
  check("Plan: no height or recovery cards", !/Height tracker|Recovery targets/i.test(all));
  check("Plan: tracking section", (await page.locator(".pl-track").count()) === 1);
  await page.locator(".pl-wk").first().click();
  check("Plan: week row opens Week 1", (await page.evaluate(() => [window.__dunk.ui.view, window.__dunk.ui.wk].join())) === "planweek,1");
  await page.evaluate(() => { const D = window.__dunk; D.switchToSeason(); D.ui.view = "program"; D.render(); });
  check("Plan (season): active card is in-season", /IN-SEASON/.test(await text(page, ".pl-active")));
  check("Plan (season): Phase 1 completed card", /COMPLETED · PHASE 1 · PRE-SEASON/.test(await page.locator("#main").innerText()));
  await ctx.close();
}

// spec 10 §8: Week detail.
async function weekChecks(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic", "2026-12-15");
  await patch(page, { done: { "P1-W1-Mon": MON } }, { view: "program" });
  await page.locator(".pl-wk").first().click();
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/week.png", fullPage: true });
  const rows = await page.locator(".pw-row").allInnerTexts();
  const want = await page.evaluate(() => window.__dunk.curItems().map((it) => it.def.sub));
  check("Week: 3 workout rows", rows.length === 3, rows.length);
  check("Week: row sublines = date + the day's sub-line (spec 14 §5.8)", want.every((w, k) => rows[k] && rows[k].includes(w)) && /Mon/.test(rows[0] || ""), [rows, want]);
  check("Week: unlock milestone", /Move up to jog-in speed/.test(await page.locator("#main").innerText()));
  await page.locator(".pw-more > summary").click();
  const more = await text(page, ".pw-more");
  check("Week: more about this week", /What changes/i.test(more) && /On court/i.test(more));
  await page.click(".pw-back");
  check("Week: back to Plan", (await page.evaluate(() => window.__dunk.ui.view)) === "program");
  // Review Focus 2: Monday done, Tuesday clock, open Wednesday → Today shows that workout, not the rest day.
  await page.locator(".pl-wk").first().click();
  await page.click(".pw-row-on");
  const td = await page.locator("#main").innerText();
  check("Week: next workout opens on its own page", (await page.evaluate(() => window.__dunk.ui.view)) === "home" && /RUN-UP DAY/.test(td) && !/REST DAY/.test(td) && (await ctaCount(page)) === 1, td.slice(0, 160));
  await ctx.close();
}

// Review Focus 1: the longest Todays (adult · Advanced). Each case sets the week, games and
// focus, then Today must fit 390×844 with ≤ 4 gear chips and one gold button.
async function longestToday(browser) {
  const { ctx, page } = await athlete(browser, "adult", "advanced");
  const cases = [
    { tag: "P1 week 1 Brake, game Wed", season: false, week: 1, game: 2, focus: null },
    { tag: "P2 Micro A, game in 2 days, focused", season: true, week: 1, game: 2, focus: "Micro_A" },
    { tag: "P2 week 5 monthly check, focused", season: true, week: 5, game: null, focus: "Micro_A" },
    { tag: "P2 week 5 monthly check, focused, game tomorrow (Next up link)", season: true, week: 5, game: 1, focus: "Micro_A" },
  ];
  for (const c of cases) {
    await page.evaluate((c) => {
      const D = window.__dunk;
      if (c.season && D.getState().phase !== "Phase 2") D.switchToSeason();
      const s = D.getState();
      s.week = c.week;
      s.done = {};
      s.force = {};
      s.settings.games = [];
      s.settings.practices = [];
      s.settings.practiceDates = [];
      s.settings.gameDates = c.game === null ? [] : [D.addDays(D.today(), c.game)];
      D.setState(s);
      Object.assign(D.ui, { view: "home", focus: c.focus ? "P2-W" + c.week + "-" + c.focus : null });
      D.render();
    }, c);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/longest-" + c.week + (c.season ? "p2" : "p1") + ".png" });
    check("longest Today (" + c.tag + "): no scroll", await noScroll(page), await page.evaluate(() => document.scrollingElement.scrollHeight));
    check("longest Today (" + c.tag + "): ≤ 4 gear chips", (await page.locator(".td-gear .chip").count()) <= 4, await page.locator(".td-gear .chip").allInnerTexts());
    check("longest Today (" + c.tag + "): one .cta", (await ctaCount(page)) === 1, await ctaCount(page));
  }
  await ctx.close();
}

// Library entry → "In your program" row opens that workout (spec 15 §4).
async function libWeekCheck(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic");
  await patch(page, {}, { view: "library" });
  await page.locator('[data-act="libopen"]').first().click();
  await page.locator(".lib-more-d > summary").click();
  await page.locator(".lib-srow").first().click();
  check("Library: In your program row opens that workout", (await page.evaluate(() => window.__dunk.ui.view)) === "home" && (await page.locator('.cta[data-act="begin"]').count()) === 1);
  await ctx.close();
}

async function meChecks(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic");
  await patch(page, {}, { view: "settings" });
  const all = await page.locator("#main").innerText();
  check("Me: heading ME", /^\s*ME\b/.test(all), all.slice(0, 40));
  const order = ["Games & practices", "Height tracker", "Recovery tips", "Advanced"].map((h) => all.toUpperCase().lastIndexOf(h.toUpperCase()));
  check("Me: sections in order (spec 14 §5.3)", order.every((x, k) => x >= 0 && (k === 0 || x > order[k - 1])), order);
  check("Me: at most one gold button", (await page.locator("#main .bg-gold, #main .btn-p, #main .cta").count()) <= 1);
  await page.locator(".me-adv > summary").click();
  const adv = await page.locator(".me-adv").innerText();
  check("Me: Advanced holds position, backup and erase", ["Program position", "Backup", "Erase all data"].every((h) => adv.toUpperCase().includes(h.toUpperCase())), adv.slice(0, 120));
  check("Me: no games summary", /No games set · No practices set/.test(all));
  await page.evaluate(() => { const D = window.__dunk; D.switchToSeason(); D.ui.view = "settings"; D.render(); });
  check("Me: in-season summary", /Games Sat, Sun · Practice Wed, Fri/.test(await page.locator("#main").innerText()));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/me.png", fullPage: true });
  await page.locator('.me-games [data-act="games"]').click();
  check("Me: Edit opens the games sheet", !(await page.locator("#sheet").getAttribute("class")).includes("hidden"));
  await ctx.close();
}

// spec 12: workout mode at the Fold7 cover screen (344×882 CSS px ≈ 904×2316 physical) and a normal phone.
async function playerChecks(browser, vp) {
  const tag = vp.width + "×" + vp.height;
  const { ctx, page } = await athlete(browser, "youth", "basic", MON, vp);
  const M = "P1-W1-Mon";
  await page.evaluate(([M, d]) => {
    const D = window.__dunk, S = D.getState();
    D.setState(S);
    const ix = D.runDef(M).ex.findIndex((e) => e.o === "AJ");
    D.ui.pl = { sid: M, idx: ix, fin: false };
    D.ui.view = "player";
    D.render();
  }, [M, MON]);
  const box = (sel) => page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, h: r.height, w: r.width }; }, sel);
  const label = () => page.evaluate(() => document.querySelector("#plBar .bar-p").textContent);
  const setsDone = () => page.evaluate((M) => ((window.__dunk.getState().sets[M] || {}).AJ || []).filter(Boolean).length, M);
  check(tag + " player: page does not scroll", await page.evaluate((h) => document.scrollingElement.scrollHeight <= h, vp.height));
  const v = await box("#pv .yt-wrap");
  const minH = vp.height >= 880 ? 400 : 360; // spec 12 §2.3: min(52dvh, 100dvh − 480px); the old 16:9 slot was 176–219px
  check(tag + " player: Short slot is 9:16 and ≥ " + minH + "px tall", v && v.h >= minH && Math.abs(v.w / v.h - 9 / 16) < 0.02, v);
  const bt = await box("#plBar .bar-p");
  check(tag + " player: button ≥ 48px and on screen", bt && bt.h >= 48 && bt.b <= vp.height, bt);
  const sc = await box(".pl-scroll");
  check(tag + " player: set rows visible above the button", sc && sc.h >= 100 && sc.b <= bt.t, sc);
  check(tag + " player: label Complete Set 1", (await label()) === "Complete Set 1", await label());
  await page.evaluate(() => { const b = () => document.querySelector("#plBar .bar-p"); b().click(); b().click(); });
  check(tag + " player: double tap logs one set", (await setsDone()) === 1, await setsDone());
  check(tag + " player: resting → Complete Set 2 + rest strip, video shrinks (spec 15 §5)", (await label()) === "Complete Set 2" && (await page.locator("#tmr").count()) === 1 && (await page.evaluate(() => document.body.classList.contains("pl-rest"))), await label());
  check(tag + " player: still no page scroll while resting", await page.evaluate((h) => document.scrollingElement.scrollHeight <= h, vp.height));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/player_" + tag + "_rest.png" });
  await page.locator('#toast [data-act="plundo"]').click();
  check(tag + " player: Undo clears the set and the rest", (await setsDone()) === 0 && (await label()) === "Complete Set 1" && (await page.locator("#tmr").count()) === 0);
  await page.evaluate(() => (document.querySelector("#pv iframe").__mark = 1));
  await page.locator(".pl-exp").click();
  const fv = await box("#pv");
  check(tag + " player: Expand fills the screen, same iframe", fv && fv.h >= vp.height - 1 && (await page.evaluate(() => document.querySelector("#pv iframe").__mark === 1)), fv);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/player_" + tag + "_full.png" });
  await page.locator(".pv-x").click();
  check(tag + " player: close returns", (await page.locator("#pv.pv-full").count()) === 0 && (await page.evaluate(() => document.querySelector("#pv iframe").__mark === 1)));
  check(tag + " player: How to do it closed", (await page.locator("#sheet .gsteps").count()) === 0);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/player_" + tag + ".png" });
  await page.locator(".how-t").click();
  check(tag + " player: How to do it opens as a sheet, no Setup (spec 14 §5.4)", (await page.locator("#sheet .gsteps").count()) === 1 && !/Setup/.test(await page.locator("#sheet").innerText()));
  await page.locator('#sheet .sh-x').click();
  await page.locator(".pl-more").click();
  check(tag + " player: ⋯ menu lists every exercise", (await page.locator('#sheet [data-act="plgo"]').count()) === (await page.evaluate((M) => window.__dunk.runDef(M).ex.length, M)));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/player_" + tag + "_how.png" });
  await ctx.close();
}

// spec 16: first open → Welcome → Set up your plan → Today.
async function welcomeChecks(browser, vp) {
  const tag = "welcome " + vp.width + ": ";
  const open = async (date) => {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: process.env.SHOT ? 2 : 1 });
    const page = await ctx.newPage();
    page.setDefaultTimeout(4000);
    page.on("pageerror", (e) => check(tag + "no page error", false, e.message));
    await page.route(/youtube|ytimg/, (r) => r.abort());
    await page.clock.setFixedTime(new Date(date + "T09:00:00"));
    await page.goto(BASE + "/index.html?test");
    return { ctx, page };
  };
  const shot = async (page, n, full) => process.env.SHOT && page.screenshot({ path: `${process.env.SHOT}/wel_${vp.width}_${n}.png`, fullPage: !!full });
  const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  const inView = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, sel);
  const settings = (page) => page.evaluate(() => window.__dunk.getState().settings);
  const saved = (page, k) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), k);

  let { ctx, page } = await open("2026-12-16"); // a Wednesday
  check(tag + "first open is Welcome, dock hidden", (await page.locator('[data-act="welnext"]').count()) === 1 && !(await page.locator("#dock").isVisible()));
  check(tag + "one gold button, on screen without scrolling", (await page.locator(".cta:not(.cta-2)").count()) === 1 && (await inView(page, '[data-act="welnext"]')));
  const titles = await page.locator(".wel-tl b").allTextContents();
  const want = await page.evaluate(() => DATA_BASIC.sessions.filter((x) => x.week === 1 && x.phase === "Phase 1").map((x) => x.title));
  check(tag + "timeline = Week 1 from data, with You play", want.length === 3 && want.every((x) => titles.includes(x)) && titles.includes("You play"), titles);
  check(tag + "no sideways scroll", !(await sideways(page)));
  await shot(page, "1"); await shot(page, "1_full", true);
  await page.evaluate(() => scrollTo(0, 9999));
  await page.click('[data-act="welnext"]');
  check(tag + "Setup opens at the top", (await page.evaluate(() => scrollY)) === 0 && !(await page.locator("#dock").isVisible()));
  await shot(page, "2_full", true);
  await page.click('[data-act="start"]');
  check(tag + "Start without a name stays and focuses the name", (await page.evaluate(() => window.__dunk.ui.view + "," + document.activeElement.id)) === "welcome,welName" && (await text(page, "#welErr")) === "Enter your first name");
  await page.fill("#welName", "Sam");
  await page.click('[data-act="welback"]');
  await page.click('[data-act="welnext"]');
  check(tag + "Back keeps the name", (await page.inputValue("#welName")) === "Sam");
  for (const x of ["games:Sun", "games:Sat", "practices:Tue", "practices:Thu", "practices:Tue"]) {
    const [k, d] = x.split(":");
    await page.click(`[data-act="welday"][data-k="${k}"][data-d="${d}"]`);
  }
  await page.locator('[data-act="welstart"]').nth(1).click();
  const small = await page.evaluate(() => [...document.querySelectorAll("#main button")].filter((b) => b.getBoundingClientRect().height < 44).length);
  check(tag + "every setup button is 44 px or taller", small === 0, small);
  check(tag + "Setup: one gold button, no sideways scroll", (await page.locator(".cta:not(.cta-2)").count()) === 1 && !(await sideways(page)));
  await shot(page, "2_filled", true);
  await page.click('[data-act="start"]');
  const st = await settings(page);
  check(tag + "game and practice days saved, Mon to Sun", st.games.join() === "Sat,Sun" && st.practices.join() === "Thu", [st.games, st.practices]);
  const td = await text(page, "#main");
  check(tag + "next-week start: countdown and first workout, dock back", /First workout in \d days/.test(td) && /LANDING DAY/i.test(td) && !/REST DAY/i.test(td) && (await page.locator("#dock").isVisible()), td.slice(0, 200));
  if (vp.width === 390) check(tag + "first look: no scroll, one gold button", (await noScroll(page)) && (await ctaCount(page)) === 1);
  await shot(page, "3");
  await page.reload();
  check(tag + "next open goes straight to Today", (await page.evaluate(() => window.__dunk.ui.view)) === "home");
  // the saved athlete comes back through Welcome (this phone forgot who was last): their choices stay
  await page.evaluate(() => { const k = "dunk_v1_sam_basic", s = JSON.parse(localStorage.getItem(k)); s.settings.profile = "adult"; localStorage.setItem("dunk_v1_sam_advanced", JSON.stringify(s)); localStorage.removeItem(k); localStorage.removeItem("dunk_athlete_name"); localStorage.removeItem("dunk_track"); });
  await page.reload();
  await page.click('[data-act="welnext"]');
  await page.fill("#welName", "Sam");
  await page.click('[data-act="start"]');
  const back = await saved(page, "dunk_v1_sam_advanced");
  check(tag + "returning athlete: same gear track, profile and games", (await page.evaluate(() => localStorage.getItem("dunk_track"))) === "advanced" && back.settings.profile === "adult" && back.settings.games.join() === "Sat,Sun", back.settings);
  await ctx.close();

  ({ ctx, page } = await open("2026-12-16"));
  await page.click('[data-act="welnext"]');
  await page.click('[data-act="welprof"][data-p="adult"]');
  await page.click('[data-act="weltrack"][data-t="advanced"]');
  await page.click('[data-act="welskip"]');
  const sk = await saved(page, "dunk_v1_athlete_basic");
  check(tag + "Skip: Athlete, Basic, Youth, this week, no games", sk && sk.started && sk.weekStart === "2026-12-14" && sk.settings.profile === "youth" && !sk.settings.games.length, sk && sk.settings);
  check(tag + "Skip: Today, with the workout ready", (await text(page, ".cta")).trim() === "LET'S GO");
  await page.evaluate(() => (window.confirm = () => true));
  await page.click('#dock [data-v="settings"]');
  await page.locator("details.me-adv > summary").click();
  await page.click('[data-act="reset"]');
  check(tag + "Erase all data returns to Welcome", (await page.locator('[data-act="welnext"]').count()) === 1 && !(await page.locator("#dock").isVisible()));
  await ctx.close();
}

// spec 17: Today → warm-up → first set → pair → weight → leave and reload → test → finish → Road to the dunk.
async function checklistChecks(browser, vp) {
  const tag = "checklist " + vp.width + ": ";
  const { ctx, page } = await athlete(browser, "youth", "basic", MON, vp);
  const shot = async (n, full) => process.env.SHOT && page.screenshot({ path: `${process.env.SHOT}/chk_${vp.width}_${n}.png`, fullPage: !!full });
  const st = () => page.evaluate(() => window.__dunk.getState());
  const pl = () => page.evaluate(() => { const p = window.__dunk.ui.pl; return p && { idx: p.idx, wu: !!p.wu, fin: !!p.fin, sid: p.sid }; });
  const primary = async () => { await page.clock.setFixedTime(new Date(Date.parse(await page.evaluate(() => new Date().toISOString())) + 1000)); await page.click("#plBar .bar-p"); };
  await shot("today");
  check(tag + "Today: warm-up is row 1, with minutes", /WARM-UP/i.test(await text(page, ".td-groups li")) && /6 min/.test(await text(page, ".td-groups li")));
  check(tag + "Today: sets × reps on every exercise", (await page.locator(".td-ex .td-ex-n").count()) === (await page.locator(".td-ex").count()));
  await page.click(".cta");
  check(tag + "LET'S GO opens the warm-up", (await text(page, ".pl-name")).toUpperCase() === "WARM-UP" && (await page.locator(".srow").count()) === 5);
  await shot("warmup");
  check(tag + "warm-up: page does not scroll", await page.evaluate((h) => document.scrollingElement.scrollHeight <= h, vp.height));
  await page.locator(".srow").nth(1).click();
  await page.locator(".srow").nth(1).click();
  check(tag + "a warm-up line ticks and unticks", (await st()).warm.on.join("") === "00000", (await st()).warm);
  for (let k = 0; k < 5; k++) await primary();
  check(tag + "last line ticked → exercise 1", !(await pl()).wu && (await pl()).idx === 0 && /Next: Approach Jump/.test(await page.locator("#toast").innerText()));
  // to the squat pair
  await page.locator(".pl-more").click();
  await shot("more");
  check(tag + "⋯ shows warm-up and doses", /Warm-up/.test(await text(page, "#sheet")) && (await page.locator("#sheet .sh-dose").count()) === 7);
  await page.locator('#sheet [data-act="plgo"]').nth(2).click();
  check(tag + "no weight yet: empty box", (await page.inputValue(".srow-kg")) === "" && (await page.getAttribute(".srow-kg", "placeholder")) === "kg");
  check(tag + "pair line", /Pair with Step-Down: swap after each set/.test(await text(page, ".pl-pair")));
  await shot("pair");
  await page.fill(".srow-kg", "8");
  await primary();
  check(tag + "the switch names the next exercise", /Next: Step-Down/.test(await page.locator("#toast").innerText()) && /STEP-DOWN/i.test(await text(page, ".pl-name")));
  await shot("switch");
  await primary();
  check(tag + "back on the squat, last weight filled in, resting", (await page.inputValue(".srow-kg")) === "8" && (await page.locator("#tmr").count()) === 1);
  await page.reload();
  await page.click(".cta");
  check(tag + "after a reload: same exercise, rest still running", (await pl()).idx === 2 && (await page.locator("#tmr").count()) === 1 && /0:[0-5]\d|1:00/.test(await text(page, "#tmrTxt")), await pl());
  await primary();
  check(tag + "completing saves the weight shown", (await st()).kg["P1-W1-Mon"]["3A"].join() === "8,8", (await st()).kg);
  await page.click(".pl-back");
  // test day
  await page.evaluate(() => { const D = window.__dunk; D.stopTimer(); D.begin("P1-W1-Fri", D.runDef("P1-W1-Fri").ex.findIndex((e) => e.test)); });
  await shot("test");
  await page.fill("#tReach", "205"); await page.fill("#tStand", "233"); await page.fill("#tApp", "241");
  await primary();
  const res = await text(page, ".tst-r");
  check(tag + "test result stays, with the goal", /TOUCH 241 CM/i.test(res) && /Goal 320 cm · 79 cm to go/.test(res) && (await text(page, ".bar-p")).trim().toUpperCase() === "NEXT EXERCISE", res);
  await shot("result");
  await page.click('[data-act="tedit"]');
  check(tag + "a saved test opens again with its numbers", (await page.inputValue("#tApp")) === "241" && (await page.inputValue("#tStand")) === "233");
  await page.fill("#tApp", "");
  await primary();
  check(tag + "an empty height says what is missing", /Fill in all three heights/.test(await page.locator("#toast").innerText()));
  await page.fill("#tApp", "243");
  await primary();
  const ts = (await st()).tests;
  check(tag + "corrected test: one record, new number, error gone", ts.length === 1 && ts[0].appTouch === 243 && /TOUCH 243/i.test(await text(page, ".tst-r")) && !(await page.locator("#toast").innerText()), ts);
  await page.evaluate(() => { const D = window.__dunk, S = D.getState(), id = "P1-W1-Fri"; S.sets[id] = S.sets[id] || {}; D.runDef(id).ex.forEach((e) => { const i = D.exInfo(id, e); S.sets[id][e.o] = Array(i.n).fill(i.cps || 1); }); const l = D.runDef(id).ex.length - 1, e = D.runDef(id).ex[l]; S.sets[id][e.o][0] = 0; D.stopTimer(); D.begin(id, l); D.completeSet(); });
  const fin = await page.locator("#main").innerText();
  check(tag + "finish: next workout + day, and the test", /NEXT WORKOUT/i.test(fin) && /DAY · \w+DAY/i.test(fin) && /TOUCH 243 CM/i.test(fin) && !(await page.locator("#toast").innerText()), fin.slice(0, 200));
  await shot("finish", true);
  // four weeks in, a retest
  await page.evaluate(() => {
    const D = window.__dunk, S = D.getState(), P1 = DATA_BASIC.sessions.filter((x) => x.phase === "Phase 1").slice(0, 12);
    const T = (d, wk, ap, sid) => ({ d, reach: 205, standTouch: ap - 8, appTouch: ap, wk, sid, at: sid });
    S.sets = {}; S.kg = {}; S.done = {}; S.logMeta = {}; S.ran = {};
    P1.forEach((x, n) => { const d = D.addDays("2026-11-16", n * 2 + Math.floor(n / 3)); S.done[x.key] = d; S.sets[x.key] = {}; S.kg[x.key] = {}; x.ex.forEach((e) => { S.sets[x.key][e.o] = Array(e.s).fill(e.c || 1); if (/\d/.test(e.l)) S.kg[x.key][e.o] = Array(e.s).fill(String(6 + n)); }); });
    S.tests = [T("2026-11-20", 1, 241, "P1-W1-Fri"), T("2026-12-11", 4, 246, "P1-W4-Fri")];
    S.week = 5; S.stage = { plant: 3 }; S.weekStart = "2026-12-14";
    D.setState(S); D.ui.day = null; D.ui.focus = null; D.ui.pl = null; D.ui.view = "home"; D.render();
  });
  await page.click(".td-ribbon");
  await shot("road");
  await shot("plan_full", true);
  const rd = await text(page, ".rd");
  check(tag + "Road: now, goal, start, change", /TOUCH 246 CM/i.test(rd) && /GOAL 320 CM/i.test(rd) && /Started at 241/.test(rd) && /5 cm closer since 20 Nov/.test(rd) && /74 cm to go/.test(rd), rd);
  const dock = await page.evaluate(() => document.querySelector("#dock").getBoundingClientRect().top);
  const nxB = await page.evaluate(() => document.querySelector(".rd-nx").getBoundingClientRect().bottom);
  const w8B = await page.evaluate(() => [...document.querySelectorAll(".rd-list li")].find((x) => /Week 8 retest/.test(x.innerText)).getBoundingClientRect().bottom);
  check(tag + "Road: next step and Week 8 retest on screen without scrolling", nxB < dock && w8B < dock, [nxB, w8B, dock]);
  check(tag + "Plan: lift line", /Squat/i.test(await text(page, ".lf")) && /6 → 17 kg since 16 Nov/.test(await text(page, ".lf")), await text(page, ".lf"));
  check(tag + "Plan: finished weeks are 100%", (await page.locator(".qm-h").allInnerTexts()).every((x) => /100%/.test(x)), await page.locator(".qm-h").allInnerTexts());
  check(tag + "Plan: no sideways scroll", !(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  // spec 19: the heights have their own card; the longest day name fits
  check(tag + "Milestones: right after the Road, dunk first", await page.evaluate(() => { const m = document.querySelector(".rd").nextElementSibling; return m.classList.contains("ms") && [...m.querySelectorAll(".ms-cm b")].map((x) => x.textContent).join() === "320,305,290" && /Dunk/.test(m.querySelector("li").innerText); }));
  check(tag + "Milestones: best touch, nothing clipped", /246 cm/.test(await text(page, ".ms-you")) && (await page.evaluate(() => [...document.querySelectorAll(".ms, .ms *")].every((e) => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === "inline"))));
  const chips = await page.evaluate(() => [...document.querySelectorAll(".pl-blk-d")].forEach((d) => (d.open = true)) || [...document.querySelectorAll(".pl-day")].filter((e) => /Record Max Jump/.test(e.innerText)).map((e) => { const R = e.parentElement.getBoundingClientRect().right; return e.scrollWidth <= e.clientWidth && [...e.parentElement.children].every((c) => c.getBoundingClientRect().right <= R + 1); }));
  check(tag + "Plan: Record Max Jump chips fit", chips.length === 3 && chips.every(Boolean), chips);
  await page.locator('.rd-list button:has-text("Week 8 retest")').click();
  check(tag + "Today: Record Max Jump fits", await page.evaluate(() => { const e = document.querySelector(".td-title"), r = document.createRange(); r.selectNodeContents(e); return document.documentElement.scrollWidth <= innerWidth && r.getClientRects().length === 1 && r.getBoundingClientRect().right <= e.getBoundingClientRect().right; }));
  check(tag + "Road: a test opens its workout", /RECORD MAX JUMP/i.test(await text(page, ".td-title")));
  await ctx.close();
}

// spec 17 §6: every workout, both ages and gear tracks, fits one screen from Today or Plan.
async function fitChecks(browser) {
  for (const vp of [{ width: 390, height: 844 }, { width: 344, height: 882 }]) for (const [p, t] of [["youth", "basic"], ["youth", "advanced"], ["adult", "basic"], ["adult", "advanced"]]) {
    const { ctx, page } = await athlete(browser, p, t, MON, vp);
    const bad = await page.evaluate(() => {
      const D = window.__dunk, out = [];
      DATA.sessions.map((s) => s.key.replace("P2-", "P2-W1-")).concat("P2-W1-Holds").forEach((k) => {
        D.openDay(k);
        D.render();
        const h = document.scrollingElement.scrollHeight;
        const card = document.querySelector(".td-groups"), R = card.getBoundingClientRect().right;
        const wide = [...card.querySelectorAll(".td-gm, .td-ex")].some((e) => e.getBoundingClientRect().right > R); // clipped, not scrolled
        if (h > innerHeight || wide) out.push(k + " " + h + (wide ? " wide" : ""));
      });
      return out;
    });
    check(p + "·" + t + ": every workout page fits " + vp.width + "×" + vp.height, !bad.length, bad);
    await ctx.close();
  }
}

// spec 10 §11: the new screens open with the network off (service worker cache, no ?test).
async function offlineChecks(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => check("offline: no page error", false, e.message));
  await page.route(/youtube|ytimg/, (r) => r.abort());
  await page.clock.setFixedTime(new Date(MON + "T09:00:00"));
  await page.goto(BASE + "/index.html");
  await page.evaluate(() => navigator.serviceWorker.ready);
  // spec 16: a first open with no network still gets Welcome, both images included
  await page.reload();
  await ctx.setOffline(true);
  await page.reload();
  const art = () => page.evaluate(async () => {
    const im = document.querySelector(".wel-art");
    return im.decode().then(() => im.naturalWidth > 0, () => false);
  });
  check("offline: Welcome opens with its image", (await page.locator('[data-act="welnext"]').count()) === 1 && (await art()));
  await page.click('[data-act="welnext"]');
  check("offline: Setup opens with its image", await art());
  await page.click('[data-act="welback"]');
  await ctx.setOffline(false);
  await page.click('[data-act="welnext"]');
  await page.fill("#welName", "Sam");
  await page.click('[data-act="weltrack"][data-t="basic"]');
  await page.click('[data-act="welprof"][data-p="youth"]');
  await page.click('[data-act="start"]');
  await page.reload();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await ctx.setOffline(true);
  await page.reload();
  check("offline: page served by the service worker", await page.evaluate(() => !!navigator.serviceWorker.controller));
  check("offline: Today renders with one button", (await page.locator("#main .cta:not(.cta-2)").count()) === 1);
  check("offline: Today banner (spec 18)", await banner(page, "hero_today"));
  await page.click('#dock [data-v="program"]');
  check("offline: Plan banner (spec 18)", await banner(page, "hero_plan"));
  await page.locator(".pl-wk").first().click();
  check("offline: Week detail banner (spec 18)", await banner(page, "hero_plan"));
  await page.click('#dock [data-v="library"]');
  check("offline: Videos banner (spec 18)", await banner(page, "hero_welcome"));
  await page.click('#dock [data-v="program"]');
  check("offline: Plan opens", (await page.locator(".pl-active").count()) === 1);
  await page.click('#dock [data-v="settings"]');
  check("offline: Me banner (spec 18)", await banner(page, "hero_rest"));
  check("offline: Me opens", /^\s*ME\b/.test(await page.locator("#main").innerText()));
  await ctx.close();
}

(async () => {
  const srv = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
  try {
    await waitForServer(BASE + "/");
    const browser = await chromium.launch();
    const phone = { width: 390, height: 844 }, fold = { width: 344, height: 882 };
    const groups = {
      welcome390: () => welcomeChecks(browser, phone),
      welcome344: () => welcomeChecks(browser, fold),
      todayYouth: () => todayChecks(browser, "youth", "basic"),
      todayAdult: () => todayChecks(browser, "adult", "advanced"),
      longest: () => longestToday(browser),
      open: () => openChecks(browser),
      day: () => dayChecks(browser),
      plan: () => planChecks(browser),
      week: () => weekChecks(browser),
      me: () => meChecks(browser),
      lib: () => libWeekCheck(browser),
      player344: () => playerChecks(browser, fold),
      player390: () => playerChecks(browser, phone),
      checklist390: () => checklistChecks(browser, phone),
      checklist344: () => checklistChecks(browser, fold),
      fit: () => fitChecks(browser),
      offline: () => offlineChecks(browser),
    };
    const only = new RegExp(process.env.ONLY || "");
    for (const k of Object.keys(groups)) if (only.test(k)) await groups[k]();
    await browser.close();
  } catch (e) {
    check("screens ran", false, String(e && e.message ? e.message.split("\n")[0] : e));
  } finally {
    srv.kill();
  }
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
