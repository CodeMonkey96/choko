/* Choko · map.html (script 1) · © Choko. All rights reserved. */
(async function(){
const L=FLLearn, esc=L.esc, app=document.getElementById("app"), P=window.FinLitProfile;
document.getElementById("edu").textContent=L.EDU_NOTE;
const p=P&&P.get();
if(!p){ location.replace("index.html?next=map.html"); return; }
const ST=await L.state();
const course=L.course(ST.age||p.age,ST.course);
const n=ST.done.length, all=n>=L.TOTAL;
const stop=k=>{ const q=L.QUESTS[k], d=ST.done.includes(k), f=course.q.includes(k);
  return `<a class="stop ${d?"done":""} ${f&&!d?"focus":""}" href="${q.href}"><div class="ic">${q.ic}</div><div><div class="kind">${q.type==="game"?"Game":"Playground"}${f?`<span class="pill">This term</span>`:""}</div><h3>${esc(q.n)}</h3><div class="muted" style="font-size:.85rem">${esc(q.d)}</div></div><div class="st" title="${d?"Star collected":"Not yet"}">${d?"⭐":"☆"}</div></a>`; };
const notes=ST.notes.slice(0,6);
app.innerHTML=`<section class="card"><span class="tag">Quest map</span><h1>Hi ${esc(p.name)}, collect all the stars</h1>
    <p class="muted">Every game and playground you finish gives you a ⭐. Go in order, or start anywhere. Replay as often as you like, and ask ${L.GUIDE} for free hints.</p>
    <div class="stars"><div class="big">⭐ ${n} / ${L.TOTAL}</div><div class="bar"><i style="width:${n/L.TOTAL*100}%"></i></div></div></section>
  ${all?`<section class="card cert"><h2>🎓 You collected every star!</h2><p>Your certificate is ready.</p><a class="btn primary" style="text-decoration:none;display:inline-block" href="certificate.html?p=${encodeURIComponent(p.id)}">Get my certificate</a></section>`:""}
  <div class="course"><small>${esc(course.termName)} · your class course</small><h2>${esc(course.n)}</h2>
    <div><span>Focus on:</span> ${course.q.map(k=>`<span>${L.QUESTS[k].ic} ${esc(L.QUESTS[k].n)}${ST.done.includes(k)?" ⭐":""}</span>`).join(" · ")}</div></div>
  ${L.HALLS.map(h=>`<div class="hall"><span style="font-size:1.4rem">${h.ic}</span><h2>${esc(h.n)}</h2><span class="muted">${h.q.filter(k=>ST.done.includes(k)).length}/${h.q.length}</span></div><div class="path">${h.q.map(stop).join("")}</div>`).join("")}
  <section class="card" style="margin-top:18px"><h2>📓 My money notebook</h2>
    ${notes.length?notes.map(x=>`<div class="note"><small>${esc((L.QUESTS[x.key]||{}).n||"Note")} · ${new Date(x.at).toLocaleDateString("en-ZA",{day:"numeric",month:"short"})}</small><div data-no-i18n>${esc(x.text)}</div></div>`).join("")+`<a href="me.html#notebook">See all notes →</a>`
      :`<p class="muted">After each game or playground you can write down what you found out. Your notes show up here.</p>`}</section>`;
})();
