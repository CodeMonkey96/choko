/* Choko · facilitator.html (script 1) · © Choko. All rights reserved. */
(function(){
const GAMES=[
  {id:"budget-month", n:"Budget", ic:"💰", c:"var(--teal)", local:"moneymoves_runs_v1",
   cols:[["Score",d=>d.score],["Saved",d=>R(d.saved)],["Goal",d=>yn(d.goal)],["Data plan",d=>d.plan],["Quiz",quiz]]},
  {id:"budget-year", n:"The Year", ic:"📅", c:"var(--coral)", local:"moneymoves_year_runs_v2",
   cols:[["Score",d=>d.score],["Net worth",d=>R(d.nw)],["Stars",d=>d.stars],["Character",d=>d.character],["Mode",d=>d.mode],["Quiz",quiz]]},
  {id:"scam-spotter", n:"Scam Spotter", ic:"🕵️", c:"var(--violet)", local:"moneymoves_scam_runs_v1",
   cols:[["Accuracy",d=>pct(d.acc)],["Shield",d=>d.shield],["Lost to scams",d=>R(d.lost||0)],["Scams missed",d=>d.missed],["Quiz",quiz]]},
  {id:"bank-match", n:"Bank Match", ic:"🏦", c:"var(--sun)", local:"finlit_runs_bank-match",
   cols:[["Level",lvl],["Score",d=>d.score],["Stars",d=>d.stars],["Right picks",d=>`${d.matches}/${d.rounds}`],["Best streak",d=>d.bestStreak]]},
  {id:"jse-climb", n:"JSE Climb", ic:"📈", c:"var(--violet)", local:"finlit_runs_jse-climb",
   cols:[["Level",lvl],["Score",d=>d.score],["Net worth",d=>R(d.nw)],["Beat Lerato",d=>yn(d.beatLerato)],["Panic sells",d=>d.panicSells],["Fees",d=>R(d.fees)]]}
];
/* every game now saves these, so they show for all games (blank for older results) */
const MONEY_COLS=[["❤️ Health",d=>d.health==null?"":`<span class="${d.health<40?"bad":d.health>=70?"ok":""}">${d.health}</span>`],
  ["📊 Credit",d=>d.credit==null?"":d.credit],["Loan shark",d=>d.usedShark==null?"":d.usedShark?'<span class="bad">Yes</span>':"No"],
  ["Bank loan",d=>d.usedBank==null?"":d.usedBank?"Yes":"No"],["Debt left",d=>d.debtLeft==null?(d.debt==null?"":R(d.debt)):R(d.debtLeft)]];

const DEMO_USER="admin", DEMO_PASS="p4ssw0rd"; // offline demo only; the server checks its own users
let pinMsg='', ME2FA=null, API=false, AUTH=false, ME="", err="", RUNS=[], GROUPS=[], TEMPLATES=[], ROLE="", newTpl="", SUM=null, tab="dash", sel="all", klass="", q="", saved="";
const app=document.getElementById("app");
function R(n){ return n==null||isNaN(n)?"":(n<0?"−":"")+"R"+Math.abs(Math.round(n)).toLocaleString("en-ZA"); }
function yn(v){ return v==null?"":v?"✅":"❌"; }
function pct(v){ return v==null?"":v+"%"; }
function quiz(d){ return d.pre==null?"":`${d.pre} → ${d.post}`; }
function lvl(d){ return ({junior:"Gr 4–7",middle:"Gr 8–9",senior:"Gr 10–12"})[d.level]||""; }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function when(r){ const t=r.created_at||r.data.date||r.data.at; if(!t) return ""; const d=new Date(t); return isNaN(d)?"":d.toLocaleDateString("en-ZA",{day:"numeric",month:"short"})+" "+d.toLocaleTimeString("en-ZA",{hour:"2-digit",minute:"2-digit"}); }
async function api(path,opt){
  const r=await fetch(path,Object.assign({credentials:"same-origin",headers:{"Content-Type":"application/json"}},opt||{}));
  let j=null; try{ j=await r.json(); }catch(e){}
  if(!r.ok){ const e=new Error((j&&j.error)||r.statusText); e.status=r.status; throw e; }
  return j;
}
function localRuns(){
  const out=[];
  GAMES.forEach(g=>{ try{ JSON.parse(localStorage.getItem(g.local)||"[]").forEach(d=>out.push({game:g.id,name:d.name||"",class_code:d.classCode||"",data:d})); }catch(e){} });
  return out;
}
async function load(){
  if(API){ try{ const me=await api("/api/me"); ME2FA=!!me.has_2fa; }catch(e){} }
  if(API){ try{ const g=await api("/api/groups"); GROUPS=g.groups; TEMPLATES=g.templates; ROLE=g.me.role; }catch(e){ GROUPS=[]; } }
  if(API){ try{ SUM=await api("/api/staff/summary"); }catch(e){ SUM=null; } }
  if(API){ try{ RUNS=(await api("/api/runs")).runs; }catch(e){ if(e.status===401){ AUTH=false; err="Your session ended. Please log in again."; } else err="Couldn't load results from the server."; } }
  else RUNS=localRuns();
}

function loginView(){
  return `<section class="card fade"><span class="tag">Teachers & facilitators</span><h1>Facilitator view</h1>
    <p class="muted">Log in to see results from every Choko game in one place.</p>
    ${API?"":`<div class="banner off">📴 Not connected to the Choko server, so this shows results saved in this browser only. Start the server with <b>python3 server.py</b> to see every device.</div>`}
    <input type="text" id="u" placeholder="Username" autocomplete="username" aria-label="Username">
    <input type="password" id="p" placeholder="Password" autocomplete="current-password" aria-label="Password">
    ${err?`<p class="err">${esc(err)}</p>`:""}
    <button class="btn primary" id="login">Log in</button></section>`;
}
function rowsFor(gid){
  return RUNS.filter(r=>(gid==="all"||r.game===gid)
    && (!klass || (r.class_code||"").toUpperCase()===klass)
    && (!q || (r.name||"").toLowerCase().includes(q)));
}
function sc(d){ return typeof d.score==="number"?d.score:(typeof d.shield==="number"?d.shield:null); }
function avg(a){ return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null; }
function resultsView(){
  const games=GAMES.map(g=>{ const rs=rowsFor(g.id), scs=rs.map(r=>sc(r.data)).filter(v=>typeof v==="number"), hs=rs.map(r=>r.data.health).filter(v=>typeof v==="number");
    const sh=rs.filter(r=>r.data.usedShark).length;
    return {g, n:rs.length, score:avg(scs), health:avg(hs), shark:rs.length?Math.round(sh/rs.length*100):0}; });
  const all=rowsFor("all");
  const cur=GAMES.find(g=>g.id===sel);
  const list=rowsFor(sel).slice().reverse();
  const cols=cur?cur.cols:[["Game",r=>""]];
  const table=list.length?`<div class="tw"><table><tr><th>Player</th><th>Class</th>${cur?"":"<th>Game</th><th>Score</th>"}${cur?cols.map(c=>`<th>${c[0]}</th>`).join(""):""}${MONEY_COLS.map(c=>`<th>${c[0]}</th>`).join("")}<th>When</th></tr>
    ${list.map(r=>{ const d=r.data||{}, g=GAMES.find(x=>x.id===r.game)||{};
      return `<tr><td><b>${esc(r.name)||"<span class='muted'>(no name)</span>"}</b></td><td>${esc(r.class_code||d.classCode||"")}</td>
      ${cur?cur.cols.map(c=>`<td>${c[1](d)??""}</td>`).join(""):`<td>${g.ic||""} ${esc(g.n||r.game)}</td><td>${sc(d)??""}</td>`}
      ${MONEY_COLS.map(c=>`<td>${c[1](d)}</td>`).join("")}<td class="muted">${when(r)}</td></tr>`; }).join("")}</table></div>`
    :`<p class="muted">No results yet${klass||q?" for this filter":""}.</p>`;
  return `
    <section class="card"><h1>Results: all games</h1>
      <div class="filters"><input type="text" id="cls" placeholder="Class code e.g. GR10A" aria-label="Filter by class code" value="${esc(klass)}"><input type="text" id="q" placeholder="Search a name" aria-label="Search a name" value="${esc(q)}">
      <button class="btn" id="refresh">↻ Refresh</button>${API&&ROLE==="sudo"?`<a class="btn" style="text-decoration:none" href="/api/runs.csv${sel!=="all"?"?game="+sel:""}">⬇ Download CSV${cur?" ("+esc(cur.n)+")":" (all games)"}</a>`:""}</div>
      ${err?`<p class="err">${esc(err)}</p>`:""}
    </section>
    <div class="kpis" style="margin-bottom:14px">
      <div class="kpi ${sel==="all"?"on":""}" data-g="all" style="--c:var(--ink)"><div class="l">All games</div><div class="v">${all.length}</div><div class="l">results</div></div>
      ${games.map(x=>`<div class="kpi ${sel===x.g.id?"on":""}" data-g="${x.g.id}" style="--c:${x.g.c}"><div class="l">${x.g.ic} ${x.g.n}</div><div class="v">${x.n}</div>
        <div class="l">${x.n?`Avg score ${x.score??"–"} · ❤️ ${x.health??"–"}${x.shark?` · 🦈 ${x.shark}%`:""}`:"No results yet"}</div></div>`).join("")}
    </div>
    <section class="card"><h2>${cur?cur.ic+" "+cur.n:"Latest results"}</h2>
      <p class="muted">❤️ Health and 📊 credit come from the shared health bar. 🦈 shows the share of players who borrowed from a loan shark: a good class discussion starter.</p>
      ${table}</section>
`;
}

const DL={easy:"🟢 Easy",medium:"🟡 Medium",hard:"🔴 Hard"};
const QUIZ_GAMES=["budget-month","budget-year","scam-spotter"];
function bars(items,max,fmt){ max=Math.max(1,max); return `<div class="hb">${items.map(x=>`<div class="hbr"><span class="hbl">${x.l}</span><span class="hbt">${(x.v||[]).map((v,k)=>`<i style="width:${v/max*100}%;background:${x.c[k]}" title="${v}"></i>`).join("")}</span><span class="hbv">${fmt?fmt(x):x.v.join(" / ")}</span></div>`).join("")}</div>`; }
function dashboardView(){
  const inG=c=>!klass||c===klass;
  const runs=RUNS.filter(r=>inG((r.class_code||"").toUpperCase()));
  const players=(SUM?SUM.players:[]).filter(p=>inG(p.group_code));
  const now=Date.now(), day=864e5;
  const act1=players.filter(p=>now-new Date(p.last_seen)<day).length, act7=players.filter(p=>now-new Date(p.last_seen)<7*day).length;
  const hs=runs.map(r=>r.data.health).filter(v=>typeof v==="number");
  const shark=runs.length?Math.round(runs.filter(r=>r.data.usedShark).length/runs.length*100):0;
  const qr=runs.filter(r=>typeof r.data.pre==="number"&&typeof r.data.post==="number");
  const gain=qr.length?(qr.reduce((a,r)=>a+(r.data.post-r.data.pre),0)/qr.length):null;
  const kp=[["👥 Players",players.length],["🟢 Active today",act1],["📅 Active this week",act7],["🏁 Games finished",runs.length],
    ["❤️ Avg health",hs.length?avg(hs):"–"],["🦈 Used a loan shark",runs.length?shark+"%":"–"],["🧠 Quiz gain",gain==null?"–":(gain>=0?"+":"")+gain.toFixed(1)+" / 5"]];
  // learning: warm-up vs final quiz
  const learn=QUIZ_GAMES.map(id=>{ const g=GAMES.find(x=>x.id===id), rs=qr.filter(r=>r.game===id);
    return {l:`${g.ic} ${g.n}`, v:rs.length?[+(rs.reduce((a,r)=>a+r.data.pre,0)/rs.length).toFixed(1), +(rs.reduce((a,r)=>a+r.data.post,0)/rs.length).toFixed(1)]:[0,0], n:rs.length, c:["#C9D3E6","#12A150"]}; });
  // games: opened vs finished
  const fun=(SUM?SUM.funnel:[]).filter(f=>inG(f.group_code));
  const play=GAMES.map(g=>{ const f=fun.filter(x=>x.game===g.id); const o=f.reduce((a,x)=>a+x.opens,0), fi=runs.filter(r=>r.game===g.id).length;
    return {l:`${g.ic} ${g.n}`, v:[o,fi], c:["#C9D3E6","#14213D"]}; });
  // health bands
  const band=[hs.filter(h=>h<40).length, hs.filter(h=>h>=40&&h<70).length, hs.filter(h=>h>=70).length];
  // learners who need attention
  const latest={}; runs.forEach(r=>{ const k=(r.name||"").toLowerCase()+"|"+r.class_code; if(!latest[k]||new Date(r.created_at)>new Date(latest[k].created_at)) latest[k]=r; });
  const flags=[];
  Object.values(latest).forEach(r=>{ if(typeof r.data.health==="number"&&r.data.health<40) flags.push([r.name,r.class_code,`❤️ Health ${r.data.health} in ${(GAMES.find(g=>g.id===r.game)||{}).n||r.game}`]);
    if(r.data.usedShark) flags.push([r.name,r.class_code,`🦈 Borrowed from a loan shark in ${(GAMES.find(g=>g.id===r.game)||{}).n||r.game}`]); });
  players.forEach(p=>{ if(p.opens>=2&&p.finishes===0) flags.push([p.name,p.group_code,`🚪 Opened ${p.opens} games, finished none`]);
    if(now-new Date(p.last_seen)>7*day) flags.push([p.name,p.group_code,`💤 Not seen for ${Math.round((now-new Date(p.last_seen))/day)} days`]); });
  const recent=(SUM?SUM.recent:[]).filter(a=>inG(a.group_code)).slice(0,12);
  const VERB={join:"joined",open:"opened",exit:"saved & left",resume:"continued",finish:"finished",restart:"restarted",leave:"switched player"};
  return `<div class="chips"><button class="chip ${!klass?"on":""}" data-k="">All groups</button>${GROUPS.map(g=>`<button class="chip ${klass===g.code?"on":""}" data-k="${esc(g.code)}">${esc(g.code)} · ${esc(g.name||g.label)}</button>`).join("")}</div>
    <div class="kpis" style="margin:12px 0 14px">${kp.map(k=>`<div class="kpi" style="cursor:default"><div class="l">${k[0]}</div><div class="v">${k[1]}</div></div>`).join("")}</div>
    <div class="dgrid">
      <section class="card"><h2>🧠 What they learnt</h2><p class="muted">Average warm-up vs final quiz score (out of 5).</p>
        ${qr.length?bars(learn,5,x=>x.n?`${x.v[0]} → <b>${x.v[1]}</b>`:"no data"):'<p class="muted">Shows once learners finish Budget, The Year or Scam Spotter.</p>'}
        <p class="legend"><i style="background:#C9D3E6"></i>Warm-up <i style="background:#12A150"></i>Final</p></section>
      <section class="card"><h2>🎮 Games played</h2><p class="muted">Times opened vs finished.</p>
        ${bars(play,Math.max(...play.map(x=>Math.max(...x.v))),x=>`${x.v[0]} / <b>${x.v[1]}</b>`)}
        <p class="legend"><i style="background:#C9D3E6"></i>Opened <i style="background:#14213D"></i>Finished</p></section>
      <section class="card"><h2>❤️ Financial health</h2><p class="muted">Health at the end of each finished game.</p>
        ${hs.length?`<div class="stack">${[["#E5484D","In trouble (under 40)"],["#FFC233","Shaky (40–69)"],["#12A150","Strong (70+)"]].map((c,k)=>band[k]?`<i style="flex:${band[k]};background:${c[0]}" title="${c[1]}: ${band[k]}"></i>`:"").join("")}</div>
        <p class="legend"><i style="background:#E5484D"></i>Under 40: ${band[0]} <i style="background:#FFC233"></i>40–69: ${band[1]} <i style="background:#12A150"></i>70+: ${band[2]}</p>`:'<p class="muted">No finished games yet.</p>'}</section>
      <section class="card"><h2>🚩 Needs attention</h2>
        ${flags.length?`<ul class="flags">${flags.slice(0,10).map(f=>`<li><b>${esc(f[0])}</b> <span class="muted">${esc(f[1])}</span><br>${f[2]}</li>`).join("")}</ul>${flags.length>10?`<p class="muted">+${flags.length-10} more</p>`:""}`:'<p class="muted">Nobody flagged right now. 👍</p>'}</section>
    </div>
    <section class="card"><h2>🏆 Learner progress</h2><p class="muted">Levels and badges come from every game a learner finishes. Print a certificate to hand out.</p>${pinMsg?`<p class="ok">${esc(pinMsg)}</p>`:""}<p class="muted" style="font-size:.85rem">🔐 Each learner has a secret PIN (Grade 4–7: three pictures) so nobody can play as someone else. If a learner forgets it or it gets locked after 5 wrong tries, press Reset.</p>
      ${players.length?`<div class="tw"><table><tr><th>Learner</th><th>Class</th><th>Grade</th><th>Age</th><th>Level</th><th>XP</th><th>Badges</th><th>Finished</th><th>Last seen</th><th>PIN</th><th></th></tr>
      ${players.slice().sort((a,b)=>(b.xp||0)-(a.xp||0)).map(p=>`<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.group_code)}</td><td>${p.grade||"–"}</td><td>${p.age_years||"–"}</td><td>${p.level||1} · ${esc(p.levelName||"")}</td><td>${p.xp||0}</td><td>🏅 ${p.badges||0}</td><td>${p.finishes}</td><td class="muted">${when({created_at:p.last_seen,data:{}})}</td>
        <td>${p.locked?'<span class="bad">🔒 Locked</span> ':p.has_pin?'✅ ':'<span class="muted">Not set</span> '}${p.has_pin||p.locked?`<button class="btn ghost" style="padding:4px 8px" data-pinreset="${esc(p.id)}" data-pinname="${esc(p.name)}">Reset</button>`:""}</td>
        <td>${p.finishes?`<a class="btn" style="text-decoration:none;padding:6px 10px" target="_blank" href="certificate.html?p=${encodeURIComponent(p.id)}">🎓 Certificate</a>`:""}</td></tr>`).join("")}</table></div>`:'<p class="muted">No learners yet.</p>'}</section>
    <section class="card"><h2>⏱️ Recent activity</h2>${recent.length?`<ul class="feed">${recent.map(a=>`<li><b>${esc(a.name)}</b> ${VERB[a.type]||a.type} ${a.game?((GAMES.find(g=>g.id===a.game)||{}).n||a.game):""} <span class="muted">· ${esc(a.group_code)} · ${when({created_at:a.at,data:{}})}</span></li>`).join("")}</ul>`:'<p class="muted">No activity yet.</p>'}</section>`;
}
function courseSel(gr){
  if(!window.FLLearn) return "";
  const C=FLLearn.COURSES[gr.age]||FLLearn.COURSES.middle, now=FLLearn.course(gr.age,"");
  return `<select data-course="${esc(gr.code)}" title="Which quests this class focuses on"><option value="">Follow the school calendar (now ${esc(now.termName)}: ${esc(now.n)})</option>${FLLearn.TERMS.map(t=>`<option value="${t[0]}" ${gr.course===t[0]?"selected":""}>${t[1]}: ${esc(C[t[0]].n)}</option>`).join("")}</select>`;
}
function codesView(){
  if(!API) return `<section class="card"><p class="muted">Start the Choko server to manage classes.</p></section>`;
  const ages=[["junior","Grade 4–7"],["middle","Grade 8–9"],["senior","Grade 10–12"]];
  return `<section class="card"><h2>➕ New class</h2>
    <p class="muted">Pick a ready-made template. You get a code to give your learners straight away, and you can change any game's difficulty afterwards.</p>
    <div class="tpls">${ages.map(([a,l])=>`<div><h3>${l}</h3>${TEMPLATES.filter(x=>x.age===a).map(x=>`<button class="tpl ${newTpl===x.id?"on":""}" data-tpl="${x.id}"><b>${({easy:"🟢",medium:"🟡",hard:"🔴"})[x.level]} ${esc(x.name.replace(l+" ",""))}</b><span>${esc(x.desc)}</span></button>`).join("")}</div>`).join("")}</div>
    ${newTpl?`<div class="newrow"><input type="text" id="cname" maxlength="40" placeholder="Class name, e.g. Grade 7B" aria-label="Class name"><input type="text" id="cschool" maxlength="60" placeholder="School (optional)" aria-label="School (optional)"><button class="btn primary" id="create">Create class</button></div>`:""}
    ${saved?`<p class="ok">✓ ${saved}</p>`:""}</section>
  <section class="card"><h2>🔑 ${ROLE==="sudo"?"All classes":"My classes"} (${GROUPS.length})</h2>
    ${GROUPS.length?`<div class="classlist">${GROUPS.map(gr=>`<div class="classrow">
      <div class="cc-head">
        <div><span class="cc-code">${esc(gr.code)}</span><b>${esc(gr.name||gr.label)}</b>
          <div class="muted cc-meta">${esc(gr.label)}${gr.school?" · "+esc(gr.school):""}${ROLE==="sudo"&&gr.owner?" · "+esc(gr.owner):""}</div>
        </div>
        <span class="tag">👥 ${gr.players}</span>
      </div>
      <div class="cc-row">${courseSel(gr)}</div>
      <div class="cc-settings">
        <span class="cc-diff" data-tip="Set all games"><span aria-hidden="true">⚙️</span><select data-code="${esc(gr.code)}" data-game="*" aria-label="Set difficulty for all games"><option value="">Set all…</option>${Object.entries(DL).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></span>
        ${GAMES.map(g=>`<span class="cc-diff" data-tip="${esc(g.n)}"><span aria-hidden="true">${g.ic}</span><select data-code="${esc(gr.code)}" data-game="${g.id}" aria-label="${esc(g.n)} difficulty">${Object.entries(DL).map(([k,v])=>`<option value="${k}" ${(gr.difficulty||{})[g.id]===k?"selected":""}>${v}</option>`).join("")}</select></span>`).join("")}
      </div>
      <div class="cc-actions"><button class="btn" data-print="${esc(gr.code)}">🖨 Code card</button>${ROLE==="sudo"?` <button class="btn ghost" data-del="${esc(gr.code)}">Delete</button>`:""}</div>
    </div>`).join("")}</div>`
    :`<p class="muted">No classes yet. Create one above.</p>`}
    <h3>Term courses</h3>
    <p class="muted">Each class follows a course for the school term: a few games and playgrounds to focus on. Learners see it on their quest map, with those stops marked "This term". By default it follows the 2026 school calendar; pick a term to override it.</p>
    <h3>What the difficulty changes</h3>
    <ul class="muted">
      <li><b>Easy:</b> fewer rounds, hints on, more money to start, gentler fees and lenders.</li>
      <li><b>Medium:</b> the standard game.</li>
      <li><b>Hard:</b> more rounds, no hints, tighter money, bigger market swings, tougher lenders. Scam Spotter gives 15 seconds per message.</li>
    </ul></section>`;
}
function printCode(code){
  const g=GROUPS.find(x=>x.code===code); if(!g) return;
  const w=window.open("","_blank"); if(!w) return;
  const joinUrl=`${location.origin}/?code=${encodeURIComponent(code)}`;
  let qr=""; try{ qr=window.ChokoQR?window.ChokoQR.toSVG(joinUrl,{moduleSize:6}):""; }catch(e){}
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Choko code ${esc(code)}</title><style>body{font-family:Nunito,Arial,sans-serif;text-align:center;color:#14213D;padding:40px}img{height:60px}.c{font-size:96px;font-weight:900;letter-spacing:.12em;margin:20px 0;border:6px dashed #12A150;border-radius:24px;padding:20px}.s{font-size:22px}.qr{margin:10px auto}.qr svg{display:block;margin:0 auto}@media print{button{display:none}}</style></head><body>
    <img src="${location.origin}/brand/logo.svg" alt="Choko"><h1>${esc(g.name||g.label)}</h1>
    ${qr?`<div class="qr">${qr}</div><p class="s">Scan with a phone camera, or:</p>`:""}
    <p class="s">1. Open <b>${esc(location.host)}</b><br>2. Type this code, then your first name</p><div class="c">${esc(code)}</div><p class="s">${esc(g.label)}${g.school?" · "+esc(g.school):""}</p><button id="pr">Print</button></body></html>`);
  w.document.close();
  const pb=w.document.getElementById("pr"); if(pb) pb.onclick=()=>w.print();
}
function dashView(){
  return `${API?`<div class="banner on">🟢 Connected to the Choko server · signed in as <b>${esc(ME)}</b></div>`
               :`<div class="banner off">📴 Offline demo: results saved in this browser only.</div>`}
    <div class="tabs">${[["dash","📊 Dashboard"],["results","📋 Results"],["codes","🔑 My classes"]].map(x=>`<button class="tab ${tab===x[0]?"on":""}" data-tab="${x[0]}">${x[1]}</button>`).join("")}
      <a class="tab" href="report.html" target="_blank" style="text-decoration:none">📄 Pilot report</a><a class="tab" href="lessons.html" target="_blank" style="text-decoration:none">📚 Lesson packs</a>
      <button class="btn" id="refresh" style="margin-left:auto">↻ Refresh</button></div>
    ${tab==="dash"?dashboardView():tab==="codes"?codesView():resultsView()}
    <p style="text-align:center">${API&&ME2FA===false?`<button class="btn ghost" id="tfa">🔐 Turn on two-factor login</button> `:API&&ME2FA?`<span class="muted">🔐 Two-factor is on</span> `:""}<button class="btn ghost" id="logout">Log out</button></p>`;
}
function render(){
  app.innerHTML=AUTH?dashView():loginView();
  const $=id=>document.getElementById(id);
  if(!AUTH){
    const go=async()=>{
      const u=$("u").value.trim(), p=$("p").value; err="";
      if(API){ try{ await ChokoLogin(u,p); AUTH=true; ME=u; await load(); }
               catch(e){ err=e.status===429?"Too many tries. Wait 5 minutes and try again.":e.status===0?"":/code|expired|switched off/.test(e.message)?e.message:"Wrong username or password."; } }
      else if(u===DEMO_USER&&p===DEMO_PASS){ AUTH=true; ME=u; await load(); } else err="Wrong username or password.";
      render();
    };
    $("login").onclick=go; $("p").onkeydown=e=>{ if(e.key==="Enter") go(); };
    return;
  }
  app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{ tab=b.dataset.tab; saved=""; render(); });
  app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ klass=b.dataset.k; render(); });
  app.querySelectorAll("[data-pinreset]").forEach(b=>b.onclick=async()=>{
    if(!confirm(`Reset ${b.dataset.pinname}'s PIN? Next time they join with their name, they choose a new PIN. Do this only with the learner in front of you.`)) return;
    try{ await api("/api/reset-pin",{method:"POST",body:JSON.stringify({profile_id:b.dataset.pinreset})}); pinMsg=`✓ ${b.dataset.pinname}'s PIN was reset. They choose a new one next time they join.`; await load(); }
    catch(e){ pinMsg="Couldn't reset the PIN: "+e.message; }
    render(); });
  app.querySelectorAll("[data-g]").forEach(k=>k.onclick=()=>{ sel=k.dataset.g; render(); });
  app.querySelectorAll("select[data-code]").forEach(s=>s.onchange=async()=>{
    if(!s.value) return;
    try{ const r=await api("/api/groups/difficulty",{method:"POST",body:JSON.stringify({code:s.dataset.code,game:s.dataset.game,level:s.value})});
      const g=GROUPS.find(x=>x.code===s.dataset.code); if(g) g.difficulty=r.difficulty;
      saved=esc(`${s.dataset.code}: ${s.dataset.game==="*"?"all games":(GAMES.find(x=>x.id===s.dataset.game)||{}).n} set to ${DL[s.value].slice(3)}`);
      if(s.dataset.game==="*") await load(); }
    catch(e){ saved=""; err="Couldn't save the difficulty."; }
    render(); });
  app.querySelectorAll("select[data-course]").forEach(s=>s.onchange=async()=>{
    try{ await api("/api/groups/course",{method:"POST",body:JSON.stringify({code:s.dataset.course,course:s.value})});
      const g=GROUPS.find(x=>x.code===s.dataset.course); if(g) g.course=s.value;
      saved=esc(`${s.dataset.course}: course set to ${s.options[s.selectedIndex].text}`); }
    catch(e){ saved=""; err="Couldn't save the course."; }
    render(); });
  app.querySelectorAll("[data-tpl]").forEach(b=>b.onclick=()=>{ newTpl=b.dataset.tpl; saved=""; render(); const n=$("cname"); if(n) n.focus(); });
  if($("create")) $("create").onclick=async()=>{
    try{ const r=await api("/api/groups",{method:"POST",body:JSON.stringify({template:newTpl,name:$("cname").value,school:$("cschool").value})});
      newTpl=""; await load(); saved=`Class created. Give your learners the code <b style="letter-spacing:.08em">${r.code}</b>.`; }
    catch(e){ err="Couldn't create the class: "+e.message; }
    render(); };
  app.querySelectorAll("[data-print]").forEach(b=>b.onclick=()=>printCode(b.dataset.print));
  app.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{
    if(!confirm(`Delete class ${b.dataset.del}? Learners won't be able to join with this code any more. Their past results stay.`)) return;
    try{ await api("/api/groups?code="+encodeURIComponent(b.dataset.del),{method:"DELETE"}); await load(); saved=`Class ${b.dataset.del} deleted.`; }catch(e){ err="Couldn't delete: "+e.message; }
    render(); });
  if($("cls")) $("cls").onchange=e=>{ klass=e.target.value.trim().toUpperCase(); render(); };
  if($("q")) $("q").oninput=e=>{ q=e.target.value.trim().toLowerCase(); const pos=e.target.selectionStart; render(); const n=$("q"); n.focus(); n.setSelectionRange(pos,pos); };
  $("refresh").onclick=async()=>{ err=""; await load(); render(); };
  if($("tfa")) $("tfa").onclick=async()=>{ if(await ChokoSetup2FA()){ ME2FA=true; render(); } };
  $("logout").onclick=async()=>{ if(API){ try{ await api("/api/logout",{method:"POST",body:"{}"}); }catch(e){} } AUTH=false; ME=""; RUNS=[]; render(); };
}
(async()=>{
  try{ const h=await api("/api/health"); API=h.app==="moneymoves"; }catch(e){ API=false; }
  if(API){ try{ const me=await api("/api/me"); AUTH=true; ME=me.username; await load(); }catch(e){} }
  render();
})();
})();
