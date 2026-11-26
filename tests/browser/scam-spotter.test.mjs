import { test } from "node:test";
import assert from "node:assert/strict";
import { findChrome, finishQuizGame, startChoko } from "./harness.mjs";

const skip = findChrome() ? false : "Google Chrome not found (set CHROME=/path/to/chrome)";

// a game needs at least one message in its deck for the end-of-game score
const finishScam = (page) => finishQuizGame(page, { questions: 5, state: "st", patch: "if(!S.deck||!S.deck.length) S.deck=[{}];" });

test("Scam Spotter: a game finished offline syncs once, credited to the learner who played", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    const sipho = await page.signIn("Sipho");
    const lerato = await page.signIn("Lerato");
    await page.open("/scam-spotter.html");
    await page.offline(true);
    await finishScam(page);

    // Still offline, Sipho takes the phone (he joined on this device before, so his profile is here)
    await page.eval(`localStorage.setItem("finlit_profile", ${JSON.stringify(JSON.stringify({ ...sipho, offline: false }))}); true`);
    await page.offline(false);
    await page.open("/scam-spotter.html");     // the next page load sends what's queued
    await new Promise((r) => setTimeout(r, 2500));

    const runs = await page.runs("scam-spotter");
    assert.deepEqual(runs.map((r) => r.profile_id), [lerato.id]);
    assert.equal(page.errors.length, 0, page.errors.join("\n"));
  } finally {
    await page.close();
  }
});

test("Scam Spotter: a game finished online is saved once, and staff are sent to the Facilitator page", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    const thandi = await page.signIn("Thandi");
    await page.open("/scam-spotter.html");
    await finishScam(page);
    await new Promise((r) => setTimeout(r, 1500));
    await page.open("/scam-spotter.html");     // a reload must not send it again
    await new Promise((r) => setTimeout(r, 1500));

    const runs = await page.runs("scam-spotter");
    assert.deepEqual(runs.map((r) => r.profile_id), [thandi.id]);

    await page.eval("document.getElementById('dashLink').click(); true");
    await page.waitFor("location.pathname === '/facilitator.html'");
    assert.equal(page.errors.length, 0, page.errors.join("\n"));
  } finally {
    await page.close();
  }
});
