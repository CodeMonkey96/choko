import { test } from "node:test";
import assert from "node:assert/strict";
import { findChrome, finishQuizGame, startChoko } from "./harness.mjs";

const skip = findChrome() ? false : "Google Chrome not found (set CHROME=/path/to/chrome)";

const finishBudget = (page) => finishQuizGame(page, { questions: 5 });

test("Budget: a game finished offline syncs once, credited to the learner who played", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    const sipho = await page.signIn("Sipho");
    const lerato = await page.signIn("Lerato");
    await page.open("/data-airtime-budget.html");
    await page.offline(true);
    await finishBudget(page);

    // Still offline, Sipho takes the phone (he joined on this device before, so his profile is here)
    await page.eval(`localStorage.setItem("finlit_profile", ${JSON.stringify(JSON.stringify({ ...sipho, offline: false }))}); true`);
    await page.offline(false);
    await page.open("/data-airtime-budget.html");     // the next page load sends what's queued
    await new Promise((r) => setTimeout(r, 2500));

    const runs = await page.runs("budget-month");
    assert.deepEqual(runs.map((r) => r.profile_id), [lerato.id]);
    assert.equal(page.errors.length, 0, page.errors.join("\n"));
  } finally {
    await page.close();
  }
});

test("Budget: a game finished online is saved once, and staff are sent to the Facilitator page", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    const thandi = await page.signIn("Thandi");
    await page.open("/data-airtime-budget.html");
    await finishBudget(page);
    await new Promise((r) => setTimeout(r, 1500));
    await page.open("/data-airtime-budget.html");     // a reload must not send it again
    await new Promise((r) => setTimeout(r, 1500));

    const runs = await page.runs("budget-month");
    assert.deepEqual(runs.map((r) => r.profile_id), [thandi.id]);

    await page.eval("document.getElementById('dashLink').click(); true");
    await page.waitFor("location.pathname === '/facilitator.html'");
    assert.equal(page.errors.length, 0, page.errors.join("\n"));
  } finally {
    await page.close();
  }
});

const sumUpShowing = "/Sum up/.test(document.body.textContent)";

test("Budget: the sum-up card shows when a learner finishes, not when an old run syncs later", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    await page.signIn("Lerato");
    await page.open("/data-airtime-budget.html");
    await page.offline(true);
    await finishBudget(page);
    await page.waitFor(sumUpShowing, 5000);            // shown at finish, even offline

    await page.offline(false);
    await page.open("/data-airtime-budget.html");      // the queued run is sent on this page load
    await new Promise((r) => setTimeout(r, 2500));
    assert.equal((await page.runs("budget-month")).length, 1);
    assert.equal(await page.eval(sumUpShowing), false, "sum-up card shown again for the old run");
  } finally {
    await page.close();
  }
});
