/* Choko Run outbox: the one way a finished game reaches the server.
   A game calls ChokoRuns.finish(game, data) once, when the game is over. */
(function(){
const QUEUE_KEY = "choko_run_outbox_v1";

function newRunId(){
  const a = "abcdefghijklmnopqrstuvwxyz0123456789"; let s = "r-";
  for (let i = 0; i < 20; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}

/* The previous version queued unsent runs under one shared key, without saying who played. */
const OLD_QUEUE_KEY = "moneymoves_outbox_v1";
function hash(s){ let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

function create({ send, storage, player, onFinish }){
  const read = () => { try { return JSON.parse(storage.getItem(QUEUE_KEY) || "[]"); } catch (e) { return []; } };
  const write = (q) => { try { storage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch (e) {} };

  /* Move runs from the old queue into this one, once. They're sent unattributed (no learner): the queue never
     recorded who played, and guessing would credit whoever is signed in now. Each gets an id made from its
     content and place, so moving it again after an interrupted page load can't queue or send it twice. */
  (function moveOldQueue(){
    let old; try { old = JSON.parse(storage.getItem(OLD_QUEUE_KEY) || "[]"); } catch (e) { old = []; }
    if (!Array.isArray(old) || !old.length) return;
    const q = read(), have = new Set(q.map(r => r.run_id));
    old.forEach((it, i) => {
      if (!it || !it.game) return;
      const run_id = "m-" + hash(JSON.stringify(it)) + "-" + i;
      if (!have.has(run_id)) q.push({ run_id, game: it.game, name: it.name || "", profile_id: "", class_code: "",
                                      finished_at: "", data: it.data || {} });
    });
    write(q);
    try { storage.removeItem(OLD_QUEUE_KEY); } catch (e) {}
  })();

  // Only one flush at a time. A call that arrives during a flush shares it, and makes it go round once more
  // when done, so a run queued in that moment (even as an empty pass is finishing) is still sent now.
  let flushing = null, again = false;
  function flush(){
    if (flushing) { again = true; return flushing; }
    flushing = (async () => { do { again = false; await sendQueued(); } while (again); })()
      .finally(() => { flushing = null; });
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
    const uploading = flush();
    // Report the finish once, straight away (never for a run sent later from the queue), with a promise
    // of whether this upload got the run to the server, so a slow connection holds nothing up.
    const uploaded = uploading.then(() => !read().some(r => r.run_id === run.run_id), () => false);
    if (onFinish) { try { onFinish(run, { uploaded }); } catch (e) {} }
    await uploading;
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
  // clear the saved game, show the sum-up card and check for new badges (finlit-profile.js)
  onFinish: (run, info) => { if (window.FinLitProfile && window.FinLitProfile.finished) window.FinLitProfile.finished(run, info); },
});
window.ChokoRuns = page;
page.flush();
window.addEventListener("online", () => page.flush());
})();
