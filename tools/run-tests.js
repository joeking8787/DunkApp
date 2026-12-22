// Headless runner for tests/engine.test.html and tests/data.test.html, plus a page-scroll check.
// Usage: node tools/run-tests.js   (serves the repo root on port 8765 itself; exits 1 on any failure)
const { spawn } = require("child_process");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const PORT = 8765;
const PAGES = ["engine", "data"];
const fs = require("fs");

// CLAUDE.md "Invariants": every class written in app.js markup has a rule in styles.css.
function cssClassCheck() {
  const app = fs.readFileSync(path.join(ROOT, "app.js"), "utf8"),
    css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8"),
    seen = new Set();
  for (const m of app.matchAll(/class="([^"]*)"/g)) {
    // Template parts become "§"; a token touching one is built at runtime and skipped.
    const v = m[1].replace(/\$\{[^}]*\}/g, "§").replace(/\$\{.*$/, "§");
    v.split(/\s+/).forEach((c) => /^[a-z][\w:/.-]*$/.test(c) && seen.add(c));
  }
  // A class counts when ".name" appears in the CSS, not followed by more name characters.
  const has = (c) => {
    const sel = "." + c.replace(/[:/.]/g, (m) => "\\" + m);
    for (let i = css.indexOf(sel); i >= 0; i = css.indexOf(sel, i + 1)) if (!/[\w-]/.test(css[i + sel.length] || "")) return true;
    return false;
  };
  const miss = [...seen].filter((c) => !has(c));
  console.log(`css ${seen.size - miss.length} passed, ${miss.length} failed`);
  miss.forEach((c) => console.log("  no rule for class " + c));
  return miss.length;
}

async function waitForServer(url, tries = 50) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("server did not start on " + url);
}

// Page scrolling (bug: mouse-wheel and thumb scrolls often did nothing). A long screen must move on the
// first wheel and on the first touch swipe, at phone width.
async function scrollCheck(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  await page.route(/youtube|ytimg/, (r) => r.abort());
  await page.goto(`http://127.0.0.1:${PORT}/index.html?test`);
  await page.fill("#welName", "Sam");
  await page.click('[data-act="weltrack"][data-t="basic"]');
  await page.click('[data-act="welprof"][data-p="youth"]');
  await page.click('[data-act="start"]');
  await page.waitForTimeout(200);
  await page.click('#dock [data-v="library"]');
  await page.waitForTimeout(200);
  const tall = await page.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
  const top = () => page.evaluate(() => { scrollTo(0, 0); return new Promise((r) => setTimeout(r, 100)); });
  const y = () => page.evaluate(() => scrollY);
  const res = [];
  res.push(["screen is taller than the phone", tall > 200, tall]);
  await top();
  await page.mouse.move(195, 420);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(500);
  const wy = await y();
  res.push(["one mouse-wheel turn scrolls the page", wy > 0, wy]);
  await top();
  const cdp = await ctx.newCDPSession(page);
  console.log("DIAG", JSON.stringify(await page.evaluate(() => {
    const el = document.elementFromPoint(195, 600), chain = [];
    for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e); chain.push(`${e.tagName}#${e.id}.${e.className} ov=${c.overflowX}/${c.overflowY} ta=${c.touchAction} ob=${c.overscrollBehaviorY} pos=${c.position}`); }
    return chain;
  })));
  await cdp.send("Input.synthesizeScrollGesture", { x: 195, y: 600, yDistance: -400, gestureSourceType: "touch", speed: 1200 });
  await page.waitForTimeout(500);
  const ty = await y();
  for (const opt of [{ hasTouch: true }, { hasTouch: true, isMobile: true }]) {
    const c3 = await browser.newContext({ viewport: { width: 390, height: 844 }, ...opt });
    const p2 = await c3.newPage();
    await p2.setContent('<meta name="viewport" content="width=device-width"><div style="height:3000px">tall</div>');
    const c2 = await c3.newCDPSession(p2);
    await c2.send("Input.synthesizeScrollGesture", { x: 195, y: 600, yDistance: -400, gestureSourceType: "touch", speed: 1200 });
    await p2.waitForTimeout(500);
    const a = await p2.evaluate(() => scrollY);
    await p2.evaluate(() => scrollTo(0, 0));
    const tp = (y) => [{ x: 195, y, id: 1 }];
    await c2.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: tp(600) });
    for (let k = 1; k <= 10; k++) await c2.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: tp(600 - k * 40) });
    await c2.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await p2.waitForTimeout(500);
    const b = await p2.evaluate(() => scrollY);
    console.log("DIAG control", JSON.stringify(opt), "synth", a, "dispatch", b);
    await c3.close();
  }
  res.push(["one thumb swipe scrolls the page", ty > 0, ty]);
  await ctx.close();
  const bad = res.filter((r) => !r[1]);
  console.log(`scroll ${res.length - bad.length} passed, ${bad.length} failed`);
  bad.forEach((r) => console.log(`  ${r[0]} (got ${r[2]})`));
  return bad.length;
}

(async () => {
  const srv = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
  let failed = cssClassCheck() ? 1 : 0;
  try {
    await waitForServer(`http://127.0.0.1:${PORT}/`);
    const browser = await chromium.launch();
    for (const name of PAGES) {
      const page = await browser.newPage();
      const errs = [];
      page.on("pageerror", (e) => errs.push(e.message));
      await page.goto(`http://127.0.0.1:${PORT}/tests/${name}.test.html?test`);
      const ok = await page.waitForFunction(() => window.__result, null, { timeout: 30000 }).then(() => true, () => false);
      if (!ok) {
        failed++;
        console.log(`${name} did not finish${errs.length ? ": " + errs.join(" | ") : ""}`);
        continue;
      }
      const [res, bad] = await page.evaluate(() => [window.__result, [...document.querySelectorAll(".bad")].map((e) => e.textContent)]);
      console.log(`${name} ${res.pass} passed, ${res.fail} failed`);
      bad.forEach((b) => console.log("  " + b));
      errs.forEach((e) => console.log("  page error: " + e));
      if (res.fail || errs.length) failed++;
    }
    if (await scrollCheck(browser)) failed++;
    await browser.close();
  } finally {
    srv.kill();
  }
  process.exit(failed ? 1 : 0);
})();
