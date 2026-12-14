import { test } from "node:test";
import assert from "node:assert/strict";
import { findChrome, startChoko } from "./harness.mjs";

const skip = findChrome() ? false : "Google Chrome not found (set CHROME=/path/to/chrome)";

test("Welcome page: a new learner picks grade and age next to their name, and HQ sees them", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    await page.eval(`document.getElementById("code").value="FIN89"; document.getElementById("goCode").click(); true`);
    await page.waitFor(`!!document.getElementById("grade")`);
    // only Grade 8 and 9 for a Grade 8–9 class
    assert.deepEqual(await page.eval(`[...document.querySelectorAll("#grade option")].map(o=>o.value).filter(Boolean)`), ["8", "9"]);
    // without grade and age it asks for them
    await page.eval(`document.getElementById("nm2").value="Naledi"; document.getElementById("goName").click(); true`);
    await page.waitFor(`document.querySelector(".err") && /grade and age/.test(document.querySelector(".err").textContent)`);
    assert.equal(await page.eval(`document.getElementById("nm2").value`), "Naledi");
    await page.eval(`document.getElementById("grade").value="9"; document.getElementById("ageY").value="15"; document.getElementById("goName").click(); true`);
    await page.waitFor(`!!document.querySelector("[data-pk]")`);
    for (const pass of [1, 2]) {
      for (const k of "4817") {
        await page.eval(`document.querySelector('[data-pk="${k}"]').click(); true`);
        await new Promise((r) => setTimeout(r, 60));
      }
      await new Promise((r) => setTimeout(r, 600));   // the page checks the PIN after a short pause
    }
    await page.waitFor(`JSON.parse(localStorage.getItem("finlit_profile")||"{}").grade===9`);
    const players = await page.eval(`fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({username:"admin",password:"browser-test-password-1"})}).then(()=>fetch("/api/sudo/overview")).then(r=>r.json()).then(d=>d.players)`);
    assert.deepEqual(players.map((p) => [p.name, p.grade, p.age_years]), [["Naledi", 9, 15]]);
    assert.deepEqual(page.errors, []);
  } finally {
    await page.close();
  }
});

test("Welcome page: a device that checked a code online can still join it offline; a code it never checked can't", { skip }, async () => {
  const page = await startChoko();
  try {
    await page.open("/index.html");
    await page.eval(`document.getElementById("code").value="FIN89"; document.getElementById("goCode").click(); true`);
    await page.waitFor(`!!document.getElementById("grade")`);   // accepted online, and now remembered on this device
    await page.eval(`document.getElementById("backCode").click(); true`);
    await page.waitFor(`!!document.getElementById("code")`);

    await page.offline(true);
    await page.eval(`document.getElementById("code").value="FIN89"; document.getElementById("goCode").click(); true`);
    await page.waitFor(`!!document.getElementById("grade")`);   // still gets in, offline, because this device remembered it
    await page.eval(`document.getElementById("backCode").click(); true`);
    await page.waitFor(`!!document.getElementById("code")`);

    await page.eval(`document.getElementById("code").value="NEVERSEEN1"; document.getElementById("goCode").click(); true`);
    await page.waitFor(`document.querySelector(".err")`);
    assert.match(await page.eval(`document.querySelector(".err").textContent`), /doesn't work/);
  } finally {
    await page.offline(false);
    await page.close();
  }
});
