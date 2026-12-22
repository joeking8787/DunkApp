// Headless runner for tests/engine.test.html and tests/data.test.html.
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
    await browser.close();
  } finally {
    srv.kill();
  }
  process.exit(failed ? 1 : 0);
})();
