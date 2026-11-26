/* Choko · me.html (script 1) · © Choko. All rights reserved. */
(async function(){
const app=document.getElementById("app"), P=FinLitProfile, t=window.FLT||(s=>s);
const p=P.get();
if(!p){ location.replace("index.html?next=me.html"); return; }
const GN={"budget-month":"💰 Budget","budget-year":"📅 The Year","scam-spotter":"🕵️ Scam Spotter","bank-match":"🏦 Bank Match","jse-climb":"📈 JSE Climb"};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
if(p.offline){ app.innerHTML=`<section class="card"><h1>${esc(p.name)}</h1><p class="muted">${t("Connect to the Choko server to see your level, badges and certificate.")}</p></section>`; return; }
let r=null; try{ const res=await fetch("/api/rewards?profile_id="+encodeURIComponent(p.id)); if(res.ok) r=await res.json(); }catch(e){}
if(!r){ app.innerHTML=`<section class="card"><h1>${esc(p.name)}</h1><p class="muted">${t("Couldn't load your profile right now. Try again when you're online.")}</p></section>`; return; }
try{ localStorage.setItem("finlit_rewards_"+p.id, JSON.stringify({level:r.level, badges:r.badges.filter(b=>b.got).map(b=>b.id)})); }catch(e){}
const span=r.nextLevel?r.nextLevel-r.levelFloor:1, pct=r.nextLevel?Math.round((r.xp-r.levelFloor)/span*100):100;
const got=r.badges.filter(b=>b.got).length;
app.innerHTML=`<section class="card fade"><div class="hero">
    <div class="ring" style="--p:${pct}"><div><div><small>${t("LEVEL")}</small><b>${r.level}</b></div></div></div>
    <div><h1 style="margin:0">${esc(r.name)}</h1><p style="margin:2px 0"><b>${esc(t(r.levelName))}</b></p>
      <p class="muted">${esc(r.className||r.ageLabel)}${r.school?" · "+esc(r.school):""} · ${esc(r.code)}</p>
      <p class="muted">⭐ ${r.xp} XP${r.nextLevel?` · ${r.nextLevel-r.xp} ${t("XP to the next level")}`:` · ${t("Top level reached!")}`}</p></div></div>
    <div class="fl-bar" style="margin-top:12px"><i style="width:${pct}%;background:var(--good)"></i></div></section>
  <section class="card"><div class="stats"><div><b>${r.finished}</b>${t("games finished")}</div><div><b>${got}/${r.badges.length}</b>${t("badges")}</div><div><b>${r.days}</b>${t("days played")}</div></div></section>
  <section class="card"><h2>🏅 ${t("My badges")}</h2><div class="badges">${r.badges.map(b=>`<div class="badge ${b.got?"got":""}"><div class="ic">${b.ic}</div><b>${esc(t(b.name))}</b><span>${b.got?"✓ "+t("Unlocked"):esc(t(b.desc))}</span></div>`).join("")}</div></section>
  <section class="card"><h2>🎮 ${t("My games")}</h2>${Object.keys(GN).map(g=>{ const x=r.games[g]; return `<div class="gl"><span>${GN[g]}</span><span class="muted">${x?`${t("played")} ${x.plays}× · ${t("best")} ${x.best}`:`<a href="${({"budget-month":"data-airtime-budget.html","budget-year":"money-year.html","scam-spotter":"scam-spotter.html","bank-match":"bank-match.html","jse-climb":"jse-climb.html"})[g]}">${t("Play now →")}</a>`}</span></div>`; }).join("")}</section>
  <section class="card"><h2>🎓 ${t("My certificate")}</h2>
    ${r.finished?`<p class="muted">${t("Print or save your certificate and show your family!")}</p><a class="btn primary" style="text-decoration:none;display:inline-block" href="certificate.html?p=${encodeURIComponent(p.id)}">${t("Open my certificate")}</a>`
      :`<p class="muted">${t("Finish your first game to unlock your certificate.")}</p>`}</section>
  <section class="card" id="stars"></section>
  <section class="card" id="notebook"><h2>📓 ${t("My money notebook")}</h2><p class="muted">${t("Loading…")}</p></section>`;
if(window.FLLearn){ const LS=await FLLearn.state(), Q=FLLearn.QUESTS;
  document.getElementById("stars").innerHTML=`<h2>⭐ ${t("Quest stars")}: ${LS.done.length} / ${FLLearn.TOTAL}</h2><p class="muted">${t("One star for every game and playground you finish.")}</p><a class="btn" style="text-decoration:none;display:inline-block" href="map.html">🗺️ ${t("Open the quest map")}</a>`;
  const nb=document.getElementById("notebook");
  nb.innerHTML=`<h2>📓 ${t("My money notebook")}</h2>`+(LS.notes.length?LS.notes.map(x=>`<div class="gl" style="display:block"><b style="font-size:.8rem;color:var(--muted)">${esc((Q[x.key]||{}).n||"")} · ${new Date(x.at).toLocaleDateString("en-ZA",{day:"numeric",month:"short"})}</b><div data-no-i18n>${esc(x.text)}</div></div>`).join("")+`<button class="btn" id="printNb">🖨 ${t("Print my notebook")}</button>`
    :`<p class="muted">${t("After each game or playground, write down what you found out. Your notes are saved here.")}</p>`);
  const pb=document.getElementById("printNb"); if(pb) pb.onclick=()=>print();
  if(location.hash==="#notebook") nb.scrollIntoView(); }
})();
