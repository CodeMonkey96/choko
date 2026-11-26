import { test } from "node:test";
import assert from "node:assert/strict";
import { findChrome, startChoko } from "./harness.mjs";

const skip = findChrome() ? false : "Google Chrome not found (set CHROME=/path/to/chrome)";

// Jump Budget to the last question of the final quiz through the game's own save/restore,
// then press Next like a learner would. That finishes the game and saves the run.
async function finishBudget(page) {
  await page.waitFor("window.FinLitGame && document.getElementById('app').innerHTML.length > 0");
  await page.eval(`(() => {
    const st = FinLitGame.save();
    const n = 5;   // Budget's final quiz has 5 questions
    st.S.screen = "postquiz"; st.S.qi = n - 1;
    st.S.pre = [0,0,0,0,0]; st.S.post = [0,0,0,0,0];
    FinLitGame.restore(st); return true; })()`);
  await page.waitFor("!!document.getElementById('qnext')");
  await page.eval("document.getElementById('qnext').click(); true");
  await page.waitFor("/Before/.test(document.getElementById('app').textContent)");
}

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
