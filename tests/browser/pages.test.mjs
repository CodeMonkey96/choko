import { test } from "node:test";
import assert from "node:assert/strict";
import { findChrome, startChoko } from "./harness.mjs";

const skip = findChrome() ? false : "Google Chrome not found (set CHROME=/path/to/chrome)";
const PAGES = ["/index.html", "/data-airtime-budget.html", "/money-year.html", "/scam-spotter.html", "/bank-match.html",
  "/jse-climb.html", "/me.html", "/map.html", "/playground.html", "/facilitator.html", "/lessons.html", "/report.html", "/hq.html"];

test("every page loads from the server without script errors", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    await page.signIn("Lerato");
    for (const p of PAGES) {
      page.errors.length = 0;
      await page.open(p);
      assert.equal(await page.eval("document.body && document.body.innerHTML.length > 100"), true, `${p} is empty`);
      assert.deepEqual(page.errors, [], `${p} threw`);
    }
  } finally {
    await page.close();
  }
});
