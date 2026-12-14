// Real-browser checks: starts server.py on a temporary database and drives headless Chrome
// through the DevTools protocol. Needs Google Chrome (or set CHROME=/path/to/chrome) and Node 22+;
// no npm installs.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function findChrome() {
  const candidates = [process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
  return candidates.find((p) => existsSync(p)) || null;
}

async function waitFor(fn, ms = 10000) {
  const end = Date.now() + ms;
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch (e) {}
    if (Date.now() > end) throw new Error("timed out");
    await sleep(150);
  }
}

export async function startChoko() {
  const dir = mkdtempSync(join(tmpdir(), "choko-browser-"));
  const port = 8800 + Math.floor(Math.random() * 600);
  const base = `http://127.0.0.1:${port}`;
  const server = spawn("python3", ["server.py", "--port", String(port)], {
    cwd: ROOT, stdio: "ignore",
    env: { ...process.env, MM_DB_PATH: join(dir, "test.db"), MM_ADMIN_PASSWORD: "browser-test-password-1", MM_SUDO_2FA: "0" },
  });
  await waitFor(async () => (await fetch(base + "/api/health")).ok);
  // demo codes aren't seeded any more: give these tests the one fixed class code they rely on (page.signIn's default)
  spawnSync("python3", ["server.py", "set-code", "FIN89", "middle"], {
    cwd: ROOT, env: { ...process.env, MM_DB_PATH: join(dir, "test.db") },
  });

  const dport = 9400 + Math.floor(Math.random() * 500);
  const chrome = spawn(findChrome(), ["--headless=new", "--no-sandbox", "--disable-gpu",
    `--remote-debugging-port=${dport}`, `--user-data-dir=${join(dir, "chrome")}`, "about:blank"], { stdio: "ignore" });
  const target = await waitFor(async () =>
    (await (await fetch(`http://127.0.0.1:${dport}/json/list`)).json()).find((t) => t.type === "page"));
  const sock = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { sock.onopen = r; sock.onerror = j; });

  let id = 0; const pending = new Map(); const errors = [];
  sock.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  };
  const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
  await cdp("Runtime.enable"); await cdp("Page.enable"); await cdp("Network.enable");

  const page = {
    base, errors,
    async eval(expression) {
      const m = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || "eval failed");
      return m.result?.result?.value;
    },
    async open(path) { await cdp("Page.navigate", { url: base + path }); await sleep(300); await waitFor(() => page.eval("document.readyState==='complete'")); await sleep(500); },
    waitFor: (expr, ms) => waitFor(() => page.eval(expr), ms),
    async offline(on) { await cdp("Network.emulateNetworkConditions", { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); },
    // join through the welcome page's API and sign the learner in on this device, as index.html does
    async signIn(name, code = "FIN89", pin = "4817") {
      const j = await page.eval(`fetch("/api/join",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({code:${JSON.stringify(code)},name:${JSON.stringify(name)},pin:${JSON.stringify(pin)},grade:9,age_years:14})}).then(r=>r.json())`);
      await page.eval(`localStorage.setItem("finlit_profile", ${JSON.stringify(JSON.stringify({ ...j, offline: false }))});
        localStorage.setItem("moneymoves_server_origin", location.origin); true`);
      return j;
    },
    async runs(game) {   // what a facilitator sees, through the API
      const login = await fetch(base + "/api/login", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "browser-test-password-1" }) });
      const cookie = login.headers.get("set-cookie").split(";")[0];
      return (await (await fetch(base + "/api/runs?game=" + game, { headers: { cookie } })).json()).runs;
    },
    async close() { try { sock.close(); } catch (e) {} chrome.kill(); server.kill(); await sleep(300); rmSync(dir, { recursive: true, force: true }); },
  };
  return page;
}

// Budget and Scam Spotter end with a final quiz. Jump to its last question through the game's own
// save/restore, answer, and press Next like a learner: that finishes the game and saves the run.
export async function finishQuizGame(page, { questions, patch = "", state = "st.S" }) {
  // state: where the game keeps its state inside what FinLitGame.save() returns
  await page.waitFor("window.FinLitGame && document.getElementById('app').innerHTML.length > 0");
  await page.eval(`(() => {
    const st = FinLitGame.save();
    const S = ${state};
    S.screen = "postquiz"; S.qi = ${questions} - 1;
    S.pre = Array(${questions}).fill(0); S.post = Array(${questions}).fill(0);
    ${patch}
    FinLitGame.restore(st); return true; })()`);
  await page.waitFor("!!document.getElementById('qnext')");
  await page.eval("document.getElementById('qnext').click(); true");
  await page.waitFor("/Before/.test(document.getElementById('app').textContent)");
}

// The Year keeps its own saved year (it doesn't use FinLitGame.save). Play into month 1 through the real
// buttons, fast-forward the saved year to the end of month 12, then Continue → next month → final quiz.
const clickId = (page, id) => page.eval(`(() => { const b = document.getElementById(${JSON.stringify(id)}); if (!b) return false; b.click(); return true; })()`);
async function answerQuiz(page) {
  for (let i = 0; i < 20; i++) {
    const q = await page.eval("(document.querySelector('[data-q]')||{}).textContent || null");
    if (q === null) return;                                // no question on screen: the quiz is over
    await page.eval("document.querySelector('[data-q]').click(); true");
    await page.waitFor("!!document.getElementById('qnext')");
    await clickId(page, "qnext");
    await page.waitFor(`(document.querySelector('[data-q]')||{}).textContent !== ${JSON.stringify(q)} || !document.querySelector('[data-q]')`);
  }
}
// the saved year on this device, found by its shape (not by storage key)
export const findYearSave = `(() => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i);
  try { const v = JSON.parse(localStorage.getItem(k)); if (v && v.v === 2 && v.charId !== undefined && v.month) return k; } catch (e) {} }
  return null; })()`;
export async function startYear(page) {
  await page.waitFor("!!document.getElementById('toSetup')");
  await clickId(page, "toSetup");
  await page.waitFor("!!document.getElementById('toQuiz')");
  await clickId(page, "toQuiz");
  await answerQuiz(page);                                  // the warm-up quiz, then month 1 starts
  await page.waitFor(findYearSave);
}
export async function finishYear(page, { beforeFinalQuiz } = {}) {
  await startYear(page);
  await page.open("/index.html");                          // leave first: leaving saves the year again
  await page.eval(`(() => { const k = ${findYearSave}; const s = JSON.parse(localStorage.getItem(k));
    s.month = 12; s.screen = "monthEnd";
    s.m.report = { rep: [], goalNotes: [], cOk: null, st: [], nStars: 0 };   // the month report endMonth() builds
    s.history = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, nw: 0, happy: s.happy, income: 0 }));
    s.stars = Array(12).fill(0);
    localStorage.setItem(k, JSON.stringify(s)); return true; })()`);
  await page.open("/money-year.html");
  await page.waitFor("!!document.getElementById('resume')");
  await clickId(page, "resume");
  await page.waitFor("!!document.getElementById('nextMonth')");
  await clickId(page, "nextMonth");
  await page.waitFor("!!document.getElementById('toPost')");
  await clickId(page, "toPost");
  if (beforeFinalQuiz) await beforeFinalQuiz();
  await answerQuiz(page);                                  // the final quiz; its last Next saves the run
  await page.waitFor("!document.getElementById('qnext')");
}
