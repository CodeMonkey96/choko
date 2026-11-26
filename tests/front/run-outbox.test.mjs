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

function outbox({ server, storage = memoryStorage(), player = () => LERATO, onFinish } = {}) {
  const { window } = loadScript("public/choko-runs.js");
  return window.ChokoRunOutbox.create({ send: (run) => server.send(run), storage, player, onFinish });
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
  const posted = [], requests = [];
  let online = true;
  const storage = memoryStorage({ finlit_profile: JSON.stringify(profile) });
  const fetch = async (url, opt = {}) => {
    await new Promise((r) => setTimeout(r, 1));
    if (!online) throw new TypeError("Failed to fetch");
    requests.push(String(url).split("?")[0]);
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
    window, posted, requests, fetch,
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

// ---- ticket 08: runs left in the old shared queue by the previous version ----
const OLD_QUEUE = "moneymoves_outbox_v1";
const oldItems = () => JSON.stringify([
  { game: "budget-month", name: "", data: { score: 3, at: 1 } },
  { game: "scam-spotter", name: "Naledi", data: { acc: 80, at: 2 } },
]);

test("runs left in the old queue are each sent once, unattributed, and the old queue is emptied", async () => {
  const server = fakeServer();
  const storage = memoryStorage({ [OLD_QUEUE]: oldItems() });
  const runs = outbox({ server, storage, player: () => SIPHO });   // whoever is signed in now didn't play them

  await runs.flush();
  await runs.flush();

  assert.deepEqual(server.runs.map(r => [r.game, r.profile_id]).sort(), [["budget-month", ""], ["scam-spotter", ""]]);
  assert.equal(server.runs.find(r => r.game === "scam-spotter").name, "Naledi");
  assert.ok(server.runs.every(r => /^[A-Za-z0-9_-]{8,64}$/.test(r.run_id)));
  assert.equal(storage.getItem(OLD_QUEUE), null);
});

test("moving the old queue is safe if the page reloads half-way", async () => {
  const server = fakeServer();
  const storage = memoryStorage({ [OLD_QUEUE]: oldItems() });
  server.goOffline();
  outbox({ server, storage });                       // first load moves the runs …
  storage.setItem(OLD_QUEUE, oldItems());            // … but the page closed before the old queue was cleared
  const again = outbox({ server, storage });         // next load
  server.goOnline();
  await again.flush();

  assert.equal(server.runs.length, 2);
});

// ---- ticket 09: what happens when a game finishes, once, at finish time ----
test("each finish is reported once, with whether it reached the server; later syncs report nothing", async () => {
  const server = fakeServer();
  const finished = [];
  const runs = outbox({ server, onFinish: (run, info) => finished.push(info.uploaded.then((ok) => [run.game, ok])) });

  await runs.finish("bank-match", { score: 1 });          // online
  server.goOffline();
  await runs.finish("jse-climb", { score: 2 });           // offline
  server.goOnline();
  await runs.flush();                                     // the queued JSE Climb run goes now

  assert.deepEqual(await Promise.all(finished), [["bank-match", true], ["jse-climb", false]]);
  assert.equal(server.runs.length, 2);
});

test("on a game page, fetch is the page's own and badges are checked once per finished game", async () => {
  const page = gamePage(LERATO);
  assert.equal(page.window.fetch, page.fetch, "fetch was replaced");

  page.goOffline();
  page.window.FL.saveRun("bank-match", { name: "Lerato", score: 4 });   // finished offline: nothing to check yet
  await page.window.ChokoRuns.flush();
  page.goOnline();
  await page.window.ChokoRuns.flush();                                  // queued run sent later
  page.window.FL.saveRun("jse-climb", { name: "Lerato", score: 5 });    // finished online
  await page.window.ChokoRuns.flush();
  await new Promise((r) => setTimeout(r, 600));   // the badge check waits a moment after a finish

  assert.equal(page.posted.length, 2);
  assert.equal(page.requests.filter((u) => u === "/api/rewards").length, 1);
});

test("finishing a game clears that learner's saved game", async () => {
  const page = gamePage(LERATO);
  const key = page.window.FinLitProfile.saveKey("bank-match");
  page.window.localStorage.setItem(key, JSON.stringify({ at: 1, state: { month: 9 } }));
  page.window.FL.saveRun("bank-match", { name: "Lerato", score: 6 });
  await page.window.ChokoRuns.flush();
  assert.equal(page.window.FinLitProfile.hasSave("bank-match"), false);
});

test("a run finished just as an empty upload is wrapping up is still sent straight away", async () => {
  const server = fakeServer();
  const runs = outbox({ server });
  const pageLoad = runs.flush();                        // nothing queued yet
  const done = runs.finish("bank-match", { score: 8 }); // finished in the same moment
  await Promise.all([pageLoad, done]);
  assert.equal(server.runs.length, 1);
});

test("a slow upload doesn't hold up what happens at finish", async () => {
  let release;
  const slow = { runs: [], send: () => new Promise((r) => { release = () => r({ ok: true, status: 201 }); }) };
  const reported = [];
  const { window } = loadScript("public/choko-runs.js");
  const runs = window.ChokoRunOutbox.create({ send: slow.send, storage: memoryStorage(), player: () => LERATO,
                                              onFinish: (run) => reported.push(run.game) });

  const done = runs.finish("bank-match", { score: 9 });
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(reported, ["bank-match"]);            // reported while the upload is still going
  release(); await done;
});
