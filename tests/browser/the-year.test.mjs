import { test } from "node:test";
import assert from "node:assert/strict";
import { findChrome, findYearSave, finishYear, startChoko, startYear } from "./harness.mjs";

const skip = findChrome() ? false : "Google Chrome not found (set CHROME=/path/to/chrome)";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const signInHere = (page, learner) =>
  page.eval(`localStorage.setItem("finlit_profile", ${JSON.stringify(JSON.stringify({ ...learner, offline: false }))}); true`);

test("The Year: a year finished offline syncs once, credited to the learner who played", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    const sipho = await page.signIn("Sipho");
    const lerato = await page.signIn("Lerato");
    await page.open("/money-year.html");
    await finishYear(page, { beforeFinalQuiz: () => page.offline(true) });

    await signInHere(page, sipho);                    // still offline: Sipho takes the phone
    await page.offline(false);
    await page.open("/money-year.html");
    await wait(2500);

    const runs = await page.runs("budget-year");
    assert.deepEqual(runs.map((r) => r.profile_id), [lerato.id]);
    assert.equal(page.errors.length, 0, page.errors.join("\n"));
  } finally {
    await page.close();
  }
});

test("The Year: a year finished online is saved once, and staff are sent to the Facilitator page", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    const thandi = await page.signIn("Thandi");
    await page.open("/money-year.html");
    await finishYear(page);
    await wait(1500);
    await page.open("/money-year.html");
    await wait(1500);

    const runs = await page.runs("budget-year");
    assert.deepEqual(runs.map((r) => r.profile_id), [thandi.id]);

    await page.eval("document.getElementById('dashLink').click(); true");
    await page.waitFor("location.pathname === '/facilitator.html'");
    assert.equal(page.errors.length, 0, page.errors.join("\n"));
  } finally {
    await page.close();
  }
});

test("The Year: each learner only sees their own year in progress", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    const sipho = await page.signIn("Sipho");
    const lerato = await page.signIn("Lerato");
    await page.open("/money-year.html");
    await startYear(page);                             // Lerato is in month 1
    await page.open("/index.html");

    await signInHere(page, sipho);
    await page.open("/money-year.html");
    assert.equal(await page.eval("!!document.getElementById('resume')"), false, "Sipho was offered Lerato's year");

    await signInHere(page, lerato);
    await page.open("/money-year.html");
    assert.equal(await page.eval("!!document.getElementById('resume')"), true, "Lerato lost her year");
  } finally {
    await page.close();
  }
});

test("The Year: a year saved before this update is offered only to the learner it belongs to", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    const sipho = await page.signIn("Sipho");
    const lerato = await page.signIn("Lerato");
    await page.open("/money-year.html");
    await startYear(page);
    await page.open("/index.html");
    // put Lerato's year back where the previous version kept it: one saved year per device
    await page.eval(`(() => { const k = ${findYearSave}; const v = localStorage.getItem(k); localStorage.removeItem(k);
      localStorage.setItem("moneymoves_year_save_v2", v); return true; })()`);

    await signInHere(page, sipho);
    await page.open("/money-year.html");
    assert.equal(await page.eval("!!document.getElementById('resume')"), false, "Sipho was offered Lerato's year");

    await signInHere(page, lerato);
    await page.open("/money-year.html");
    assert.equal(await page.eval("!!document.getElementById('resume')"), true, "Lerato lost her year");
  } finally {
    await page.close();
  }
});
