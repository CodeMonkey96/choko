// Real-browser checks: starts server.py on a temporary database and drives headless Chrome
// through the DevTools protocol. Needs Google Chrome (or set CHROME=/path/to/chrome) and Node 22+;
// no npm installs.
import { spawn } from "node:child_process";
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
    env: { ...process.env, MM_DB_PATH: join(dir, "test.db"), MM_ADMIN_PASSWORD: "browser-test-password-1" },
  });
  await waitFor(async () => (await fetch(base + "/api/health")).ok);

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
        body:JSON.stringify({code:${JSON.stringify(code)},name:${JSON.stringify(name)},pin:${JSON.stringify(pin)}})}).then(r=>r.json())`);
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
