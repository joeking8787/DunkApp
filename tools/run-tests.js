// Headless runner for tests/engine.test.html and tests/data.test.html.
// Usage: node tools/run-tests.js   (serves the repo root on port 8765 itself; exits 1 on any failure)
const { spawn } = require("child_process");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const PORT = 8765;
const PAGES = ["engine", "data"];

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

(async () => {
  const srv = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
  let failed = 0;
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
    await browser.close();
  } finally {
    srv.kill();
  }
  process.exit(failed ? 1 : 0);
})();
