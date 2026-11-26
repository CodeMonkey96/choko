/* Choko Run outbox: the one way a finished game reaches the server.
   A game calls ChokoRuns.finish(game, data) once, when the game is over. */
(function(){
const QUEUE_KEY = "choko_run_outbox_v1";

function newRunId(){
  const a = "abcdefghijklmnopqrstuvwxyz0123456789"; let s = "r-";
  for (let i = 0; i < 20; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}

function create({ send, storage, player }){
  const read = () => { try { return JSON.parse(storage.getItem(QUEUE_KEY) || "[]"); } catch (e) { return []; } };
  const write = (q) => { try { storage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch (e) {} };

  let flushing = null;   // only one flush at a time; callers during a flush share it
  function flush(){
    if (!flushing) flushing = sendQueued().finally(() => { flushing = null; });
    return flushing;
  }

  async function sendQueued(){
    const tried = new Set();
    let run;
    // keep going until every queued run has been tried once, including runs added while uploading
    while ((run = read().find(r => !tried.has(r.run_id)))) {
      tried.add(run.run_id);
      let res;
      try { res = await send(run); } catch (e) { return; }   // offline: keep everything for the next flush
      if (res && res.ok) write(read().filter(r => r.run_id !== run.run_id));
    }
  }

  async function finish(game, data){
    const p = player() || {};
    const run = { run_id: newRunId(), game, name: (data && data.name) || p.name || "",
                  profile_id: p.id || "", class_code: p.code || "", finished_at: new Date().toISOString(), data };
    write(read().concat([run]));
    await flush();
    return run.run_id;
  }

  return { finish, flush };
}

window.ChokoRunOutbox = { create };

/* This page's outbox: sends with the page's fetch, keeps runs in localStorage, and stamps the learner
   signed in when the game finishes (finlit-profile.js, read at finish time). */
const page = create({
  send: (run) => window.fetch("/api/runs", { method: "POST", credentials: "same-origin",
                                             headers: { "Content-Type": "application/json" }, body: JSON.stringify(run) }),
  storage: window.localStorage,
  player: () => (window.FinLitProfile ? window.FinLitProfile.get() : null),
});
window.ChokoRuns = page;
page.flush();
window.addEventListener("online", () => page.flush());
})();
