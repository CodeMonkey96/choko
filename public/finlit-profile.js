/* Choko player profiles + game saving.
   - The welcome page (index.html) creates a profile from a group code + first name.
   - Every game page sets window.FINLIT_GAME = "<game id>" and includes this file after finlit-nav.js.
   - Each game defines window.FinLitGame = { inProgress(), save(), restore(state) }.
   This file then: sends players without a profile to the welcome page, fills in their name, locks the level
   to their group, logs activity (open / exit / resume / finish), and saves the game when they press Back. */
(function(){
const KEY="finlit_profile";
const P={};
P.get=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)||"null"); }catch(e){ return null; } };
P.set=p=>{ try{ localStorage.setItem(KEY,JSON.stringify(p)); }catch(e){} };
P.clear=()=>{ try{ localStorage.removeItem(KEY); }catch(e){} };
P.saveKey=(game,p)=>"finlit_save:"+((p||P.get()||{}).id||"anon")+":"+game;
/* Difficulty for a game, set by the facilitator per group code (default: easy) */
P.DIFF_LABEL={easy:"Easy",medium:"Medium",hard:"Hard"};
P.diff=game=>{ const p=P.get(); const d=p&&p.diff&&p.diff[game]; return ["easy","medium","hard"].includes(d)?d:"easy"; };
P.refresh=async()=>{ const p=P.get(); if(!p||p.offline) return p;
  try{ const r=await fetch("/api/code?code="+encodeURIComponent(p.code)); if(r.ok){ const g=await r.json(); p.diff=g.diff; p.age=g.age; p.label=g.label; P.set(p); } }catch(e){}
  return P.get(); };
P.hasSave=game=>{ try{ return !!localStorage.getItem(P.saveKey(game)); }catch(e){ return false; } };

/* Activity log. Fails quietly when offline: the game still works. */
P.log=(type,game,detail,beacon)=>{
  const p=P.get(); if(!p||!p.id||p.offline) return;
  const body=JSON.stringify({profile_id:p.id,type,game:game||"",detail:detail||{}});
  try{
    if(beacon && navigator.sendBeacon){ navigator.sendBeacon("/api/activity", new Blob([body],{type:"application/json"})); return; }
    fetch("/api/activity",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body,keepalive:true}).catch(()=>{});
  }catch(e){}
};

/* Every finished game posts to /api/runs. Add the player's profile so results link to them,
   and clear their saved game because it's finished. */
const _fetch=window.fetch.bind(window);
let flushing=false, sumUpDone=false;
/* the learning layer (Tlou, predict, sum up, notebook) */
const learnReady=new Promise(res=>{
  if(window.FLLearn) return res(window.FLLearn);
  const add=()=>{ const s=document.createElement("script"); s.src="finlit-learn.js"; s.onload=()=>res(window.FLLearn); s.onerror=()=>res(null); document.head.appendChild(s); };
  if(document.head) add(); else document.addEventListener("DOMContentLoaded",add);
});
window.fetch=function(url,opt){
  let isRun=false, sumUpNow=false;
  try{
    if(typeof url==="string" && url.indexOf("/api/runs")===0 && opt && (opt.method||"").toUpperCase()==="POST" && opt.body){
      const p=P.get(), b=JSON.parse(opt.body);
      if(p && p.id && !p.offline && !b.profile_id){ b.profile_id=p.id; b.class_code=p.code; if(!b.name) b.name=p.name; }   // a run from the Run outbox already names who played
      if(b.game && (!b.profile_id || !p || b.profile_id===p.id)){ try{ localStorage.removeItem(P.saveKey(b.game)); }catch(e){} }   // only the player who finished it
      isRun=!!(p && p.id && !p.offline);
      if(!flushing && b.game && b.game===GAME && !sumUpDone){ sumUpNow=true; sumUpDone=true; }
      opt=Object.assign({},opt,{body:JSON.stringify(b)});
    }
  }catch(e){}
  const pr=_fetch(url,opt);
  if(sumUpNow){ learnReady.then(L=>L&&L.sumUp(GAME)).catch(()=>{}).then(()=>{ if(isRun) pr.then(r=>{ if(r.ok) P.checkRewards(); }).catch(()=>{}); }); }
  else if(isRun) pr.then(r=>{ if(r.ok) setTimeout(P.checkRewards,400); }).catch(()=>{});
  return pr;
};

/* After a finished game: celebrate new badges and level-ups */
P.checkRewards=async()=>{
  const p=P.get(); if(!p||p.offline) return;
  let r; try{ const res=await _fetch("/api/rewards?profile_id="+encodeURIComponent(p.id)); if(!res.ok) return; r=await res.json(); }catch(e){ return; }
  const key="finlit_rewards_"+p.id; let old=null; try{ old=JSON.parse(localStorage.getItem(key)||"null"); }catch(e){}
  const now=r.badges.filter(b=>b.got).map(b=>b.id);
  try{ localStorage.setItem(key,JSON.stringify({level:r.level,badges:now})); }catch(e){}
  const fresh=r.badges.filter(b=>b.got && !(old&&old.badges||[]).includes(b.id));
  const up=old ? r.level>old.level : r.level>1;
  if(!fresh.length && !up) return;
  const T=window.FLT||(s=>s);
  const lines=(up?[`⬆️ <b>${T("Level")} ${r.level}: ${T(r.levelName)}</b>`]:[]).concat(fresh.map(b=>`${b.ic} <b>${T(b.name)}</b> <span style="color:#5A6378">${T(b.desc)}</span>`));
  const go=await P.modal(up?T("Level up! 🎉"):T("New badge! 🏅"), lines.join("<br>")+`<br><br>⭐ ${r.xp} XP`,
    [{label:T("See my profile"),kind:"primary",value:true},{label:T("Keep playing"),value:false}]);
  if(go) location.href="me.html";
};

/* ---------- pop-up ---------- */
P.modal=(title,text,buttons)=>new Promise(res=>{
  const m=document.createElement("div"); m.className="fln-modal";
  m.innerHTML=`<div class="fln-box" role="dialog" aria-modal="true"><h2>${title}</h2><p>${text}</p>
    <div class="fln-actions">${buttons.map((b,i)=>`<button class="fln-mbtn ${b.kind||""}" data-i="${i}">${b.label}</button>`).join("")}</div></div>`;
  document.body.appendChild(m);
  m.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ m.remove(); res(buttons[+b.dataset.i].value); });
});

/* ---------- game pages ---------- */
const GAME=window.FINLIT_GAME;
const T=(s,...v)=>window.FLT?FLT(s,...v):s;
const NAMES={"budget-month":"Budget","budget-year":"The Year","scam-spotter":"Scam Spotter","bank-match":"Bank Match","jse-climb":"JSE Climb"};
const opened=Date.now();
let leaving=false;
const secs=()=>Math.round((Date.now()-opened)/1000);
const G=()=>window.FinLitGame||{};
const where=()=>{ try{ return G().where?String(G().where()).slice(0,40):""; }catch(e){ return ""; } };
const playing=()=>{ try{ return !!(G().inProgress&&G().inProgress()); }catch(e){ return false; } };

function saveNow(){
  if(!G().save) return false;
  try{ const st=G().save(); if(st==null) return true; localStorage.setItem(P.saveKey(GAME),JSON.stringify({at:Date.now(),state:st})); return true; }catch(e){ return false; }
}

P.onBack=async()=>{
  if(!GAME || !playing()){ leaving=true; location.href="index.html"; return; }
  const go=await P.modal(T("Leaving the game?"),T("You're about to exit {0}. Your game will be saved, so you can carry on later from the same spot.",`<b>${T(NAMES[GAME]||"this game")}</b>`),
    [{label:T("Save & exit"),kind:"primary",value:true},{label:T("Keep playing"),value:false}]);
  if(!go) return;
  saveNow(); P.log("exit",GAME,{secs:secs(),saved:true,where:where()}); leaving=true;
  location.href="index.html";
};

/* Fill in the player's name and lock the level to their group, on whatever screen the game draws */
function personalise(){
  const p=P.get(); if(!p) return;
  const app=document.getElementById("app"); if(!app) return;
  const nm=app.querySelector("#nm");
  if(nm && !nm.dataset.fl){
    nm.dataset.fl="1"; nm.value=p.name; nm.dispatchEvent(new Event("input",{bubbles:true}));
    nm.style.display="none";
    const prev=nm.previousElementSibling; if(prev && /name/i.test(prev.textContent)) prev.style.display="none";
    const note=document.createElement("p"); note.className="fln-playing"; note.innerHTML=`👋 ${T("Playing as")} <b>${p.name.replace(/[<>&]/g,"")}</b> · ${p.code}`;
    nm.parentNode.insertBefore(note,nm);
  }
  const cc=app.querySelector("#cc");
  if(cc && !cc.dataset.fl){ cc.dataset.fl="1"; cc.value=p.code; cc.dispatchEvent(new Event("input",{bubbles:true})); cc.dispatchEvent(new Event("change",{bubbles:true})); cc.style.display="none"; const lb=cc.previousElementSibling; if(lb && lb.tagName==="LABEL") lb.style.display="none"; }
  app.querySelectorAll("[data-level]").forEach(b=>{ if(b.dataset.level!==p.age) b.style.display="none"; });
}

async function initGame(){
  const p=P.get();
  if(!p){ location.replace("index.html?next="+encodeURIComponent(location.pathname.split("/").pop())); return; }
  if(window.FinLitTheme && p.age) FinLitTheme.set(p.age);
  P.refresh().then(()=>{ try{ window.FinLitGame&&FinLitGame.onDifficulty&&FinLitGame.onDifficulty(P.diff(GAME)); }catch(e){} });
  const app=document.getElementById("app");
  if(app){ new MutationObserver(personalise).observe(app,{childList:true,subtree:true}); personalise(); }
  P.log("open",GAME,{});
  P.flush();
  // offer to continue a saved game
  let saved=null, resumed=false; try{ saved=JSON.parse(localStorage.getItem(P.saveKey(GAME))||"null"); }catch(e){}
  if(saved && saved.state && G().restore){
    const when=new Date(saved.at).toLocaleString("en-ZA",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
    const cont=await P.modal(T("Welcome back! 👋"),T("You have a saved game of {0} from {1}. Carry on where you left off?",`<b>${T(NAMES[GAME])}</b>`,when),
      [{label:T("Continue"),kind:"primary",value:true},{label:T("Start over"),value:false}]);
    if(cont){ resumed=true; try{ G().restore(saved.state); P.log("resume",GAME,{}); }catch(e){ console.warn("restore failed",e); } }
    else { P.log("restart",GAME,{}); }
    try{ localStorage.removeItem(P.saveKey(GAME)); }catch(e){}
  }
  // Tlou: free hints, plus a quick prediction before a fresh game (predict → play → sum up)
  learnReady.then(async L=>{ if(!L) return; L.mountGuide(GAME); if(!resumed && !L.getPrediction(GAME)) await L.predict(GAME); });
  // closing the tab or switching apps mid-game also saves
  window.addEventListener("pagehide",()=>{ if(leaving) return; if(playing()){ saveNow(); P.log("exit",GAME,{secs:secs(),saved:true,closed:true,where:where()},true); } });
}

/* Results finished while offline wait in an outbox; send them when the server is reachable again */
P.flush=async()=>{
  let q=[]; try{ q=JSON.parse(localStorage.getItem("moneymoves_outbox_v1")||"[]"); }catch(e){}
  if(!q.length||!navigator.onLine) return;
  const keep=[]; flushing=true;
  for(const it of q){ try{ const r=await window.fetch("/api/runs",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(it)}); if(!r.ok&&r.status>=500) keep.push(it); }catch(e){ keep.push(it); } }
  flushing=false;
  try{ localStorage.setItem("moneymoves_outbox_v1",JSON.stringify(keep)); }catch(e){}
};
window.addEventListener("online",()=>P.flush());
window.FinLitProfile=P;
if(GAME){ if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initGame); else initGame(); }
})();
