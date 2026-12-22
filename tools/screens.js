// Screen checks for spec 10 (Today · Plan · Week · Me) at 390×844, and spec 12 (workout mode) on the Fold cover screen.
// Usage: node tools/screens.js   (serves the repo root on port 8766 itself; exits 1 on any failure)
const { spawn } = require("child_process");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const PORT = 8766;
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

// A fresh athlete onboarded through the welcome sheet; the clock fixed to `date` 09:00.
async function athlete(browser, profile, track, date = MON, viewport = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  page.on("pageerror", (e) => check("no page error", false, e.message));
  await page.route(/youtube|ytimg/, (r) => r.abort());
  await page.clock.setFixedTime(new Date(date + "T09:00:00"));
  await page.goto(BASE + "/index.html?test");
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
  check(tag + " workout: one .cta", (await ctaCount(page)) === 1, await ctaCount(page));
  const chips = await page.locator(".td-gear .chip").allInnerTexts();
  check(tag + " workout: gear chips = gearList", JSON.stringify(chips.map((x) => x.trim().toLowerCase())) === JSON.stringify(want.gear.map((x) => x.toLowerCase())), [chips, want.gear]);
  check(tag + " workout: group rows = todayGroups", (await page.locator(".td-groups li").count()) === want.groups);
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
  // Begin → pain check before the first jump
  await page.click(".cta");
  await page.waitForTimeout(200);
  check(tag + " LET'S GO → pain check", /Pain check/.test(await page.locator("#sheet").innerText()));
  await page.evaluate(() => document.querySelector('#sheet [data-act="close"]') && document.querySelector('#sheet [data-act="close"]').click());
  // done session, focused → REVIEW
  await patch(page, { done: { [want.sid]: MON } }, { focus: want.sid });
  check(tag + " done: REVIEW", (await text(page, ".cta")).trim() === "REVIEW", await text(page, ".cta"));
  check(tag + " done: Next line", /Next: /.test(await page.locator("#main").innerText()));
  // rest day (Monday done, next workout later)
  await patch(page, { done: { [want.sid]: MON } });
  const rest = await page.locator("#main").innerText();
  check(tag + " rest: REST DAY + NEXT WORKOUT", /REST DAY/.test(rest) && /NEXT WORKOUT/.test(rest), rest.slice(0, 200));
  check(tag + " rest: no scroll, one .cta", (await noScroll(page)) && (await ctaCount(page)) === 1);
  // game day
  await patch(page, { done: {}, settings: Object.assign(await page.evaluate(() => window.__dunk.getState().settings), { gameDates: [MON] }) });
  const game = await page.locator("#main").innerText();
  check(tag + " game: GAME DAY", /GAME DAY/.test(game), game.slice(0, 200));
  check(tag + " game: no scroll", await noScroll(page));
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
  check("planned: TODAY pill, no gold button", (await page.locator(".td-back").count()) === 1 && (await page.locator("#main .cta:not(.cta-2)").count()) === 0);
  check("planned: no scroll", await noScroll(page));
  check("planned: today's workout comes first", /One workout a day/.test(await page.locator("#main").innerText()));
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
  check("planned: DO IT TODAY", (await text(page, ".cta-2")).trim() === "DO IT TODAY", await page.locator("#main").innerText());
  await page.click(".cta-2");
  await page.waitForTimeout(150);
  check("DO IT TODAY after a workout yesterday → sheet", /Workout yesterday/.test(await page.locator("#sheet").innerText()));
  await page.click('#sheet [data-full="1"]');
  await page.waitForTimeout(200);
  check("Full session: override logged, Player open", (await page.evaluate(() => [window.__dunk.getState().overrideLog.length, window.__dunk.ui.view].join())) === "1,player");
  await ctx.close();
  // lighter day: Tuesday, game tomorrow (Wed), Monday done yesterday
  ({ ctx, page } = await athlete(browser, "adult", "advanced", "2026-12-15"));
  const st1 = await page.evaluate(() => window.__dunk.getState().settings);
  await patch(page, { weekStart: "2026-12-14", done: { "P1-W1-Mon": "2026-12-14" }, settings: Object.assign({}, st1, { gameDates: ["2026-12-16"] }) });
  const k = await page.evaluate(() => { const D = window.__dunk, ds = D.dayStops(); return ds.stops.findIndex((x, i) => i > ds.at && D.canStartEarly(x.sid)); });
  await page.evaluate((k) => { const D = window.__dunk, s = D.dayStops().stops[k]; D.ui.day = { sid: s.sid, d: s.d }; D.render(); }, k);
  if ((await page.locator(".cta-2").count()) === 1) {
    await page.click(".cta-2");
    await page.waitForTimeout(150);
    const sh = await page.locator("#sheet").innerText();
    check("lighter day → Lighter version / Full session", /Lighter version/.test(sh) && /Full session/.test(sh), sh.slice(0, 200));
    await page.click('#sheet [data-act="earlygo"]:not([data-full])');
    await page.waitForTimeout(200);
    check("Lighter version: Player, no override", (await page.evaluate(() => [window.__dunk.getState().overrideLog.length, window.__dunk.ui.view].join())) === "0,player");
  } else check("lighter day: DO IT TODAY shown", false, await page.locator("#main").innerText());
  await ctx.close();
}

// spec 10 §6.5–6.6: context line + override from Today, never past a safety gate.
async function lineChecks(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic");
  const sid = await page.evaluate(() => window.__dunk.curItems()[0].sid);
  const st = await page.evaluate(() => window.__dunk.getState().settings);
  await patch(page, { settings: Object.assign({}, st, { gameDates: ["2026-12-15"] }) });
  check("game tomorrow: scaled line", (await page.locator(".td-line.td-scaled").count()) === 1);
  await page.click('[data-act="force"]');
  await page.click('#sheet [data-act="forcego"]');
  await page.waitForTimeout(200);
  check("override from Today is logged", (await page.evaluate(() => window.__dunk.getState().overrideLog.length)) === 1);
  await patch(page, { settings: Object.assign({}, st, { gameDates: ["2026-12-15"] }), force: {}, overrideLog: [], pain: { [sid]: { v: 6, d: MON } } });
  check("Red pain: red line, no override", (await page.locator(".td-line.td-red").count()) === 1 && (await page.locator('[data-act="force"]').count()) === 0);
  await ctx.close();
}

// spec 10 §7: Plan opens on the active program.
async function planChecks(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic");
  await patch(page, {}, { view: "program" });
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
  check("Week: unlock milestone", /Unlock jog-in speed/.test(await page.locator("#main").innerText()));
  await page.locator(".pw-more > summary").click();
  const more = await text(page, ".pw-more");
  check("Week: more about this week", /What changes/i.test(more) && /On court/i.test(more));
  await page.click(".pw-back");
  check("Week: back to Plan", (await page.evaluate(() => window.__dunk.ui.view)) === "program");
  // Review Focus 2: Monday done, Tuesday clock, open Wednesday → Today shows that workout, not the rest day.
  await page.locator(".pl-wk").first().click();
  await page.click(".pw-row-on");
  const td = await page.locator("#main").innerText();
  check("Week: next workout opens on Today", (await page.evaluate(() => window.__dunk.ui.view)) === "home" && /RUN-UP DAY/.test(td) && !/REST DAY/.test(td) && (await ctaCount(page)) === 1, td.slice(0, 160));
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

// Library entry → "Used in" week row opens Week detail (spec 10 §8 replaces the week sheet).
async function libWeekCheck(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic");
  await patch(page, {}, { view: "library" });
  await page.locator('[data-act="libopen"]').first().click();
  await page.locator('[data-act="libweek"]').first().click();
  const st = await page.evaluate(() => [window.__dunk.ui.view, window.__dunk.ui.sheet && window.__dunk.ui.sheet.type]);
  check("Library: Used-in week opens Week detail", st[0] === "planweek" && !st[1] && (await page.locator(".pw-row").count()) > 0, st);
  await ctx.close();
}

async function meChecks(browser) {
  const { ctx, page } = await athlete(browser, "youth", "basic");
  await patch(page, {}, { view: "settings" });
  const all = await page.locator("#main").innerText();
  check("Me: heading ME", /^\s*ME\b/.test(all), all.slice(0, 40));
  const order = ["Games & practices", "Height tracker", "Recovery tips", "Advanced"].map((h) => all.toUpperCase().indexOf(h.toUpperCase()));
  check("Me: sections in order (spec 14 §5.3)", order.every((x, k) => x >= 0 && (k === 0 || x > order[k - 1])), order);
  check("Me: at most one gold button", (await page.locator("#main .bg-gold, #main .btn-p, #main .cta").count()) <= 1);
  await page.locator(".me-adv > summary").click();
  const adv = await page.locator(".me-adv").innerText();
  check("Me: Advanced holds position, history, backup and erase", ["Program position", "History", "Backup", "Erase all data"].every((h) => adv.toUpperCase().includes(h.toUpperCase())), adv.slice(0, 120));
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
    S.pain[M] = { v: 0, d };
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
  check(tag + " player: resting → Skip rest + rest strip, video shrinks (spec 14 §5.5)", (await label()) === "Skip rest" && (await page.locator("#tmr").count()) === 1 && (await page.evaluate(() => document.body.classList.contains("pl-rest"))), await label());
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
  await page.locator('#sheet [data-act="close"]').first().click();
  await page.locator(".pl-more").click();
  check(tag + " player: ⋯ menu has Skip this exercise", (await page.locator('#sheet [data-act="plskip"]').count()) === 1);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "/player_" + tag + "_how.png" });
  await ctx.close();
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
  await page.click('#dock [data-v="program"]');
  check("offline: Plan opens", (await page.locator(".pl-active").count()) === 1);
  await page.click('#dock [data-v="settings"]');
  check("offline: Me opens", /^\s*ME\b/.test(await page.locator("#main").innerText()));
  await ctx.close();
}

(async () => {
  const srv = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
  try {
    await waitForServer(BASE + "/");
    const browser = await chromium.launch();
    await todayChecks(browser, "youth", "basic");
    await todayChecks(browser, "adult", "advanced");
    await longestToday(browser);
    await lineChecks(browser);
    await dayChecks(browser);
    await planChecks(browser);
    await weekChecks(browser);
    await meChecks(browser);
    await libWeekCheck(browser);
    await playerChecks(browser, { width: 344, height: 882 });
    await playerChecks(browser, { width: 390, height: 844 });
    await offlineChecks(browser);
    await browser.close();
  } catch (e) {
    check("screens ran", false, String(e && e.message ? e.message.split("\n")[0] : e));
  } finally {
    srv.kill();
  }
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
