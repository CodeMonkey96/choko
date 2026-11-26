import { test } from "node:test";
import assert from "node:assert/strict";
import { loadScript, memoryStorage } from "./harness.mjs";

// A pretend Choko server: stores every run it receives (it does NOT de-duplicate,
// so these tests catch the outbox sending something twice).
function fakeServer() {
  const runs = [];
  let mode = "online"; // "online" | "offline" | "error"
  return {
    runs,
    goOffline() { mode = "offline"; },
    goOnline() { mode = "online"; },
    fail() { mode = "error"; },
    async send(run) {
      await new Promise((r) => setTimeout(r, 5)); // a real upload takes a moment
      if (mode === "offline") throw new TypeError("Failed to fetch");
      if (mode === "error") return { ok: false, status: 500 };
      runs.push(JSON.parse(JSON.stringify(run))); // what actually arrives over HTTP
      return { ok: true, status: 201 };
    },
  };
}

const LERATO = { id: "prof-lerato-0000001", code: "FIN89", name: "Lerato" };
const SIPHO = { id: "prof-sipho-00000001", code: "FIN89", name: "Sipho" };

function outbox({ server, storage = memoryStorage(), player = () => LERATO } = {}) {
  const { window } = loadScript("public/choko-runs.js");
  return window.ChokoRunOutbox.create({ send: (run) => server.send(run), storage, player });
}

test("a run finished online reaches the server once, credited to the learner who played", async () => {
  const server = fakeServer();
  const runs = outbox({ server });

  await runs.finish("bank-match", { score: 42, level: "middle" });

  assert.equal(server.runs.length, 1);
  const [sent] = server.runs;
  assert.equal(sent.game, "bank-match");
  assert.equal(sent.profile_id, "prof-lerato-0000001");
  assert.equal(sent.class_code, "FIN89");
  assert.equal(sent.name, "Lerato");
  assert.deepEqual(sent.data, { score: 42, level: "middle" });
  assert.match(sent.run_id, /^[A-Za-z0-9_-]{8,64}$/);
});

test("a run finished offline is kept and reaches the server once when back online", async () => {
  const server = fakeServer();
  const runs = outbox({ server });

  server.goOffline();
  await runs.finish("jse-climb", { score: 7 });
  assert.equal(server.runs.length, 0);

  server.goOnline();
  await runs.flush();
  await runs.flush();
  assert.equal(server.runs.length, 1);
  assert.equal(server.runs[0].game, "jse-climb");
});

test("an offline run stays credited to the learner who played after Switch player", async () => {
  const server = fakeServer();
  let current = LERATO;
  const runs = outbox({ server, player: () => current });

  server.goOffline();
  await runs.finish("bank-match", { score: 30 });
  current = SIPHO;            // someone else signs in on the same phone
  server.goOnline();
  await runs.flush();

  assert.deepEqual(server.runs.map(r => [r.profile_id, r.name]), [["prof-lerato-0000001", "Lerato"]]);
});

test("overlapping flushes and later page loads never send a run twice", async () => {
  const server = fakeServer();
  const storage = memoryStorage();
  const page1 = outbox({ server, storage });

  server.goOffline();
  await page1.finish("bank-match", { score: 1 });
  await page1.finish("jse-climb", { score: 2 });
  server.goOnline();
  await Promise.all([page1.flush(), page1.flush(), page1.flush()]);   // load + online event + finish at once

  const page2 = outbox({ server, storage });                          // the learner opens another game
  await page2.flush();

  assert.deepEqual(server.runs.map(r => r.game).sort(), ["bank-match", "jse-climb"]);
});

test("a run finished while another upload is running is still sent straight away", async () => {
  const server = fakeServer();
  const runs = outbox({ server });

  server.goOffline();
  await runs.finish("bank-match", { score: 1 });
  server.goOnline();
  const earlier = runs.flush();                       // e.g. the page-load flush, still uploading
  await runs.finish("jse-climb", { score: 2 });
  await earlier;

  assert.deepEqual(server.runs.map(r => r.game).sort(), ["bank-match", "jse-climb"]);
});

test("a failed upload keeps the run, and the retry gets it there once", async () => {
  const server = fakeServer();
  const runs = outbox({ server });

  server.fail();                                     // server answers 500
  await runs.finish("bank-match", { score: 5 });
  assert.equal(server.runs.length, 0);

  server.goOnline();
  await runs.flush();
  await runs.flush();
  assert.equal(server.runs.length, 1);
});

// ---- wired into a real game page: Run outbox + money engine + profile module, in page order ----
function gamePage(profile) {
  const posted = [];
  let online = true;
  const storage = memoryStorage({ finlit_profile: JSON.stringify(profile) });
  const fetch = async (url, opt = {}) => {
    await new Promise((r) => setTimeout(r, 1));
    if (!online) throw new TypeError("Failed to fetch");
    if (url === "/api/runs" && (opt.method || "").toUpperCase() === "POST") {
      posted.push(JSON.parse(opt.body));
      return { ok: true, status: 201, json: async () => ({ ok: true }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };   // rewards, activity…: not part of these tests
  };
  const globals = { localStorage: storage, fetch, navigator: { onLine: true } };
  let { window } = loadScript("public/choko-runs.js", { globals });
  loadScript("public/finlit-money.js", { window });
  loadScript("public/finlit-profile.js", { window });
  return {
    window, posted,
    goOffline() { online = false; },
    goOnline() { online = true; },
    switchPlayer(p) { storage.setItem("finlit_profile", JSON.stringify(p)); },
  };
}

test("Bank Match's save goes through the Run outbox and keeps the learner who played", async () => {
  const page = gamePage(LERATO);
  page.goOffline();
  page.window.FL.saveRun("bank-match", { name: "Lerato", score: 12, level: "middle" });
  await page.window.ChokoRuns.flush();
  page.switchPlayer(SIPHO);
  page.goOnline();
  await page.window.ChokoRuns.flush();

  assert.equal(page.posted.length, 1);
  assert.equal(page.posted[0].game, "bank-match");
  assert.equal(page.posted[0].profile_id, "prof-lerato-0000001");
  assert.match(page.posted[0].run_id, /^[A-Za-z0-9_-]{8,64}$/);
});

test("syncing one learner's run doesn't wipe the next learner's saved game", async () => {
  const page = gamePage(LERATO);
  page.goOffline();
  page.window.FL.saveRun("bank-match", { name: "Lerato", score: 12 });
  await page.window.ChokoRuns.flush();

  page.switchPlayer(SIPHO);
  page.window.localStorage.setItem(page.window.FinLitProfile.saveKey("bank-match"),
                                   JSON.stringify({ at: 1, state: { month: 4 } }));   // Sipho is mid-game
  page.goOnline();
  await page.window.ChokoRuns.flush();

  assert.equal(page.posted.length, 1);
  assert.equal(page.window.FinLitProfile.hasSave("bank-match"), true);
});
