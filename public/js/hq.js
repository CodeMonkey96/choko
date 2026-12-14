/* Choko · hq.html (script 1) · © Choko. All rights reserved. */
(function(){
const app=document.getElementById('app');
const GN={"budget-month":"Budget","budget-year":"The Year","scam-spotter":"Scam Spotter","bank-match":"Bank Match","jse-climb":"JSE Climb"};
const AGE={junior:"Gr 4–7",middle:"Gr 8–9",senior:"Gr 10–12"};
let SEC=null, TFA=null, ME=null, D=null, err='', sel=null, SEL=null, timer=null, umsg=null, smsg=null;
/* 2026 public school terms (DBE calendar). Add next year's terms when they're published. */
const TERMS=[['Term 1 2026','2026-01-14','2026-03-27'],['Term 2 2026','2026-04-08','2026-06-26'],['Term 3 2026','2026-07-21','2026-09-23'],['Term 4 2026','2026-10-06','2026-12-09'],['Term 1 2027','2027-01-13','2027-03-19']];
let RANGE={p:'all',from:'',to:''}; try{ RANGE=Object.assign(RANGE,JSON.parse(localStorage.getItem('choko_hq_range')||'{}')); }catch(e){}
const ymd=d=>d.toISOString().slice(0,10);
function rangeDates(){
  const t=new Date(), day=86400e3;
  if(RANGE.p==='today') return [ymd(t),ymd(t)];
  if(RANGE.p==='7') return [ymd(new Date(t-6*day)),ymd(t)];
  if(RANGE.p==='30') return [ymd(new Date(t-29*day)),ymd(t)];
  if(RANGE.p==='term'){ const now=ymd(t); const cur=TERMS.find(x=>x[1]<=now&&now<=x[2])||TERMS.filter(x=>x[2]<now).pop()||TERMS[0]; return [cur[1],cur[2],cur[0]]; }
  if(RANGE.p==='custom') return [RANGE.from,RANGE.to];
  return ['',''];
}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const when=t=>{ if(!t) return ''; const d=new Date(t); return d.toLocaleDateString('en-ZA',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('en-ZA',{hour:'2-digit',minute:'2-digit'}); };
const ago=t=>{ if(!t) return ''; const s=(Date.now()-new Date(t))/1000; return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':Math.round(s/86400)+' d ago'; };
const mins=s=>s?(s<60?s+'s':Math.round(s/60)+' min'):'–';
async function api(path,opt){
  const r=await fetch(path,Object.assign({credentials:'same-origin',headers:{'Content-Type':'application/json'}},opt||{}));
  let j=null; try{ j=await r.json(); }catch(e){}
  if(!r.ok){ const e=new Error((j&&j.error)||r.statusText); e.status=r.status; throw e; }
  return j;
}
async function load(){ const [f,t]=rangeDates(); try{ D=await api('/api/sudo/overview?from='+encodeURIComponent(f||'')+'&to='+encodeURIComponent(t||'')); err=''; try{ SEC=await api('/api/sudo/audit'); }catch(e){ SEC=null; } }catch(e){ if(e.status===401||e.status===403){ ME=null; err=e.status===403?'This account is not a sudo user.':''; } else err='Could not load data.'; } }

function setup2fa(){
  return `<div class="login card" style="max-width:520px"><h1 style="margin-top:0">🔐 Turn on two-factor login</h1>
    <p class="muted">HQ can see every learner's data, so it needs a second lock: a 6-digit code from an app on your phone, as well as your password.</p>
    ${!TFA?`<ol class="muted" style="line-height:1.6"><li>Install <b>Google Authenticator</b> or <b>Microsoft Authenticator</b> on your phone.</li><li>Press the button below to get your setup key.</li></ol>
      <button class="primary" id="tfa-start" style="width:100%">Get my setup key</button>`
    :`<ol class="muted" style="line-height:1.6"><li>In the app, tap <b>+</b> → <b>Scan a QR code</b> and scan this:</li></ol>
      ${(function(){ try{ return window.ChokoQR?`<div style="display:flex;justify-content:center;padding:6px 0;background:#fff;border-radius:10px">${window.ChokoQR.toSVG(TFA.uri,{moduleSize:6})}</div>`:""; }catch(e){ return ""; } })()}
      <p class="muted" style="font-size:.85rem">Can't scan? Tap <b>Enter a setup key</b> instead. Account name: <b>Choko</b>. Key:</p>
      <div style="font-family:ui-monospace,monospace;font-size:1.15rem;background:#0B1222;border:1px solid var(--line);border-radius:10px;padding:12px;letter-spacing:.06em;word-break:break-all;user-select:all">${esc(TFA.secret)}</div>
      <p class="muted" style="font-size:.8rem">Type of key: <b>Time based</b>. Keep this key private; don't screenshot it into a shared album.</p>
      <ol start="3" class="muted"><li>Type the 6-digit code the app shows:</li></ol>
      <input id="tfa-code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123 456" aria-label="Two-factor authentication code" style="font-size:1.4rem;letter-spacing:.2em;text-align:center">
      <button class="primary" id="tfa-ok" style="width:100%;margin-top:6px">Turn on two-factor</button>`}
    ${err?`<p class="err">${esc(err)}</p>`:''}<p style="margin-top:12px"><button id="logout2">Log out</button></p></div>`;
}
function security(){
  if(!SEC) return '';
  const no2=SEC.accounts.filter(a=>!a.two_factor), bad=a=>/fail|locked|blocked/.test(a);
  return `<div class="card"><h2>🛡️ Security</h2><p class="sub">Every sign-in, admin change, export and deletion is recorded here (kept for about a year).</p>
    <div class="kpis"><div class="kpi"><div class="v ${SEC.fails24h>10?'bad':''}">${SEC.fails24h}</div><div class="l">Failed sign-ins, last 24 h</div></div>
      <div class="kpi"><div class="v ${no2.length?'bad':'good'}">${SEC.accounts.length-no2.length}/${SEC.accounts.length}</div><div class="l">Active accounts with two-factor</div></div></div>
    ${no2.length?`<p class="muted">Without two-factor: ${no2.map(a=>esc(a.username)+(a.role==='sudo'?' (HQ!)':'')).join(', ')}. Facilitators can be asked to turn it on; HQ accounts must.</p>`:''}
    <div class="tw" style="max-height:380px"><table data-t="audit"><tr><th>When</th><th data-f>Who</th><th data-f>Action</th><th>What</th><th data-f>IP</th><th>Detail</th></tr>
    ${SEC.log.map(a=>`<tr><td data-v="${esc(a.at)}">${when(a.at)}</td><td>${esc(a.actor)}</td><td>${bad(a.action)?`<span class="bad">${esc(a.action)}</span>`:esc(a.action)}</td><td>${esc(a.target)}</td><td>${esc(a.ip)}</td><td style="white-space:normal">${esc(a.detail)}</td></tr>`).join('')||'<tr class="empty"><td colspan="6" class="muted">Nothing logged yet.</td></tr>'}</table></div></div>`;
}
function login(){
  return `<div class="login card"><h1 style="margin-top:0">Choko HQ</h1><p class="muted">Sudo access only.</p>
    <input id="u" placeholder="Username" autocomplete="username" aria-label="Username"><input id="p" type="password" placeholder="Password" autocomplete="current-password" aria-label="Password">
    ${err?`<p class="err">${esc(err)}</p>`:''}<button class="primary" id="go" style="width:100%;margin-top:6px">Log in</button></div>`;
}
function kpis(){
  const P=D.players, now=Date.now(), day=86400e3;
  const act1=P.filter(p=>now-new Date(p.last_seen)<day).length, act7=P.filter(p=>now-new Date(p.last_seen)<7*day).length;
  const opens=P.reduce((a,p)=>a+p.opens,0), fin=D.runs.filter(r=>r.profile_id).length;
  const secs=P.reduce((a,p)=>a+(p.secs||0),0);
  const pr=D.runs.filter(r=>r.profile_id), shark=pr.filter(r=>r.data.usedShark).length;
  const hs=pr.map(r=>r.data.health).filter(v=>typeof v==='number');
  const k=[['Players',P.length],['Active today',act1],['Active 7 days',act7],['Games opened',opens],['Games finished',fin],
    ['Finish rate',opens?Math.round(fin/opens*100)+'%':'–'],['Avg time / player',P.length?mins(Math.round(secs/P.length)):'–'],
    ['Avg health',hs.length?Math.round(hs.reduce((a,b)=>a+b,0)/hs.length):'–'],['Used a loan shark',pr.length?Math.round(shark/pr.length*100)+'%':'–'],
    ['All results',D.runs.length],
    ['Came back another day',D.retention&&D.retention.d1[1]?pct(D.retention.d1[0],D.retention.d1[1])+` <small style="font-size:.8rem;color:var(--muted)">${D.retention.d1[0]}/${D.retention.d1[1]}</small>`:'–'],
    ['Notebook notes',D.learn?D.learn.notes:'–'],['Free hints used',D.learn?D.learn.hints:'–'],
    ['Playgrounds finished',D.learn?Object.values(D.learn.playgrounds||{}).reduce((a,b)=>a+b,0):'–'],
    ['Came back after a week',D.retention&&D.retention.w1[1]?pct(D.retention.w1[0],D.retention.w1[1])+` <small style="font-size:.8rem;color:var(--muted)">${D.retention.w1[0]}/${D.retention.w1[1]}</small>`:'–']];
  return `<div class="kpis">${k.map(x=>`<div class="kpi"><div class="v">${x[1]}</div><div class="l">${x[0]}</div></div>`).join('')}</div>`;
}
function daily(){
  const d=D.daily.slice().reverse(), max=Math.max(1,...d.map(x=>x.players));
  return `<div class="card"><h2>Active players per day <span class="muted">(last ${d.length} days with activity)</span></h2>
    ${d.length?`<div class="bars">${d.map(x=>`<div style="height:${x.players/max*100}%" title="${x.day}: ${x.players} players, ${x.events} events"><span>${x.day.slice(8)}</span></div>`).join('')}</div><div style="height:18px"></div>`:'<p class="muted">No activity yet.</p>'}</div>`;
}
function gamesTable(){
  const rows=Object.keys(GN).map(g=>{ const a=D.games.find(x=>x.game===g)||{}; const rs=D.runs.filter(r=>r.game===g);
    const sc=rs.map(r=>typeof r.data.score==='number'?r.data.score:r.data.shield).filter(v=>typeof v==='number');
    const hs=rs.map(r=>r.data.health).filter(v=>typeof v==='number');
    return {g,opens:a.opens||0,exits:a.exits||0,resumes:a.resumes||0,fin:a.finishes||0,all:rs.length,
      score:sc.length?Math.round(sc.reduce((x,y)=>x+y,0)/sc.length):'–',health:hs.length?Math.round(hs.reduce((x,y)=>x+y,0)/hs.length):'–',
      shark:rs.length?Math.round(rs.filter(r=>r.data.usedShark).length/rs.length*100)+'%':'–'}; });
  return `<div class="card"><h2>Games</h2><div class="tw"><table data-t="games"><tr><th>Game</th><th>Opened</th><th>Saved & exited</th><th>Resumed</th><th>Finished</th><th>Finish rate</th><th>Avg score</th><th>Avg health</th><th>Loan shark</th></tr>
    ${rows.map(r=>`<tr><td><b>${GN[r.g]}</b></td><td>${r.opens}</td><td>${r.exits}</td><td>${r.resumes}</td><td>${r.fin}</td><td>${r.opens?Math.round(r.fin/r.opens*100)+'%':'–'}</td><td>${r.score}</td><td>${r.health}</td><td>${r.shark}</td></tr>`).join('')}</table></div></div>`;
}
function groupsTable(){
  return `<div class="card"><h2>Group codes</h2><div class="tw"><table data-t="groups"><tr><th>Code</th><th>Class</th><th data-f>Grade</th><th data-f>School</th><th data-f>Facilitator</th><th>Players</th><th>Finished</th><th>Avg health</th></tr>
    ${D.groups.map(g=>{ const ps=D.players.filter(p=>p.group_code===g.code); const rs=D.runs.filter(r=>r.class_code===g.code); const hs=rs.map(r=>r.data.health).filter(v=>typeof v==='number');
      return `<tr><td><b>${esc(g.code)}</b></td><td>${esc(g.name||'')}</td><td>${g.label}</td><td>${esc(g.school||'')}</td><td data-fv="${esc(g.owner||'')}" data-v="${esc(g.owner||'')}"><select class="mv" data-code="${esc(g.code)}">${g.owner?'':'<option value="">(nobody)</option>'}${D.users.filter(u=>u.active).map(u=>`<option ${u.username===g.owner?'selected':''}>${esc(u.username)}</option>`).join('')}</select></td><td>${ps.length}</td><td>${rs.length}</td><td>${hs.length?Math.round(hs.reduce((a,b)=>a+b,0)/hs.length):'–'}</td></tr>`; }).join('')||'<tr class="empty"><td colspan="8" class="muted">No classes yet.</td></tr>'}</table></div>
    ${smsg&&smsg.k==='g'?`<p class="${smsg.ok?'good':'bad'}">${esc(smsg.t)}</p>`:''}<p class="muted">Pick a name in the Facilitator column to move a class to someone else. Change a code: <code>python3 server.py set-code NEWCODE junior</code></p></div>`;
}
function playersTable(){
  const P=D.players, day=86400e3, now=Date.now();
  const act=t=>{ const d=now-new Date(t); return d<day?'Today':d<7*day?'This week':d<30*day?'This month':'Inactive 30+ days'; };
  return `<div class="card"><h2>Players (${P.length}) <span class="muted">· click a player for their full history</span></h2>
    <div class="tw"><table data-t="players" data-sort="6" data-dir="-1"><tr><th>Name</th><th data-f>Group</th><th data-f>Band</th><th data-f>Grade</th><th data-f>Age</th><th>Joined</th><th>Last seen</th><th data-f>Active</th><th>Opened</th><th>Finished</th><th>Exits</th><th>Time</th></tr>
    ${P.map(p=>`<tr class="click" data-p="${p.id}"><td><b>${esc(p.name)}</b></td><td>${esc(p.group_code)}</td><td>${AGE[p.age]||''}</td><td>${p.grade||'–'}</td><td>${p.age_years||'–'}</td><td data-v="${esc(p.created_at)}">${when(p.created_at)}</td><td data-v="${esc(p.last_seen)}">${ago(p.last_seen)}</td><td>${act(p.last_seen)}</td><td>${p.opens}</td><td>${p.finishes}</td><td>${p.exits}</td><td data-v="${p.secs||0}">${mins(p.secs)}</td></tr>`).join('')||'<tr class="empty"><td colspan="12" class="muted">No players yet.</td></tr>'}</table></div></div>`;
}
function detail(){
  if(!SEL) return '';
  const p=SEL.player;
  return `<div class="card detail"><div class="row" style="justify-content:space-between"><h2>${esc(p.name)} · ${esc(p.group_code)}</h2><div class="row"><button id="pinr" class="mini">Reset PIN</button><button id="delp" class="mini" style="border-color:var(--red);color:var(--red)">Delete this learner's data</button><button id="close">Close</button></div></div>
    <p class="muted">Grade ${p.grade||'–'} · age ${p.age_years||'–'} · joined ${when(p.created_at)} · last seen ${ago(p.last_seen)}</p>
    <div class="cols"><div><h2>Results</h2><div class="tw"><table data-t="pruns"><tr><th data-f>Game</th><th>Score</th><th>Health</th><th>Credit</th><th data-f>Shark</th><th>When</th></tr>
      ${SEL.runs.map(r=>`<tr><td>${GN[r.game]||r.game}</td><td>${r.data.score??r.data.shield??''}</td><td>${r.data.health??''}</td><td>${r.data.credit??''}</td><td>${r.data.usedShark?'<span class="bad">Yes</span>':'No'}</td><td data-v="${esc(r.created_at)}">${when(r.created_at)}</td></tr>`).join('')||'<tr class="empty"><td colspan="6" class="muted">No finished games yet.</td></tr>'}</table></div></div>
    <div><h2>Activity</h2><div class="tw"><table data-t="pact"><tr><th>When</th><th data-f>What</th><th data-f>Game</th><th>Detail</th></tr>${SEL.activity.map(a=>`<tr><td data-v="${esc(a.at)}">${when(a.at)}</td><td data-fv="${a.type}"><span class="pill t-${a.type}">${a.type}</span></td><td>${GN[a.game]||''}</td><td class="muted">${a.detail.secs?mins(a.detail.secs):''}${a.detail.score!=null?' score '+a.detail.score:''}${a.detail.returning?' returning':''}</td></tr>`).join('')}</table></div></div></div></div>`;
}
function feed(){
  return `<div class="card"><h2>Live activity <span class="muted">(latest ${D.activity.length}, refreshes every 30s)</span></h2><div class="tw"><table data-t="feed"><tr><th>When</th><th data-f>Player</th><th data-f>Group</th><th data-f>What</th><th data-f>Game</th><th>Detail</th></tr>
    ${D.activity.map(a=>`<tr class="click" data-p="${a.profile_id}"><td data-v="${esc(a.at)}">${ago(a.at)}</td><td>${esc(a.name||'?')}</td><td>${esc(a.group_code||'')}</td><td data-fv="${a.type}"><span class="pill t-${a.type}">${a.type}</span></td><td>${GN[a.game]||''}</td><td class="muted">${a.detail.secs?mins(a.detail.secs):''}${a.detail.score!=null?' score '+a.detail.score:''}${a.detail.closed?' (closed app)':''}</td></tr>`).join('')||'<tr class="empty"><td colspan="6" class="muted">Nothing yet.</td></tr>'}</table></div></div>`;
}
function accounts(){
  return `<div class="card"><h2>Staff accounts</h2><div class="tw"><table data-t="users"><tr><th>Username</th><th data-f>Role</th><th data-f>School</th><th>Classes</th><th>Created</th><th data-f>Status</th><th></th></tr>${D.users.map(u=>`<tr class="${u.active?'':'off'}"><td>${esc(u.username)}</td><td data-fv="${u.role}">${u.role==='sudo'?'<span class="pill" style="background:#713F12">sudo</span>':'facilitator'}</td><td>${esc(u.school||'')}</td><td>${D.groups.filter(g=>g.owner===u.username).length}</td><td data-v="${esc(u.created_at)}">${when(u.created_at)}</td><td>${u.active?'<span class="good">Active</span>':'<span class="bad">Switched off</span>'}</td><td>${u.username===ME.username?'<span class="muted">you</span>':`<button class="mini tog" data-u="${esc(u.username)}" data-a="${u.active?0:1}">${u.active?'Switch off':'Switch on'}</button>`}</td></tr>`).join('')}</table></div>
    <h2 style="margin-top:14px">Reset a password</h2>
    <div class="row"><select id="pu" aria-label="Account to reset the password for" style="flex:1;min-width:120px;font:inherit;padding:9px 11px;border-radius:10px;border:1px solid var(--line);background:#0B1222;color:var(--ink)">${D.users.map(u=>`<option>${esc(u.username)}</option>`).join('')}</select><input id="pp" type="password" placeholder="New password (10+)" aria-label="New password" style="flex:1;min-width:120px"><button class="primary" id="setpw">Set</button></div>
    ${smsg&&smsg.k==='u'?`<p class="${smsg.ok?'good':'bad'}">${esc(smsg.t)}</p>`:''}
    <p class="muted">A new password logs them out everywhere. Tell them the new one in person or by phone. Switching an account off stops them logging in; their classes and results stay.</p>
    <h2 style="margin-top:14px">Add a facilitator</h2>
    <div class="row"><input id="nu" placeholder="Username" aria-label="Username" style="flex:1;min-width:120px"><input id="np" type="password" placeholder="Password (10+)" aria-label="Password" style="flex:1;min-width:120px"><input id="ns" placeholder="School" aria-label="School" style="flex:1;min-width:120px"><button class="primary" id="addu">Add</button></div>
    ${umsg?`<p class="${umsg.ok?'good':'bad'}">${esc(umsg.t)}</p>`:''}
    <p class="muted">They log in on the Facilitator page and create their own classes from templates. Sudo: <code>python3 server.py add-sudo NAME</code></p></div>`;
}
/* ---------- shared maths ---------- */
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const r0=v=>v==null?'–':Math.round(v);
const pct=(n,d)=>d?Math.round(n/d*100)+'%':'–';
const sgn=(v,unit,good)=>{ if(v==null) return '–'; const x=Math.round(v*10)/10; const cls=x===0?'':((x>0)===(good!==false)?'up':'down'); return `<span class="${cls}">${x>0?'+':''}${x}${unit||''}</span>`; };
const scoreOf=r=>typeof r.data.score==='number'?r.data.score:(typeof r.data.shield==='number'?r.data.shield:null);
const quizTot=r=>(r.data.qz&&r.data.qz.length)||(r.data.preA&&r.data.preA.length)||0;
const quizPct=(r,w)=>{ const t=quizTot(r); return t&&typeof r.data[w]==='number'?r.data[w]/t*100:null; };
/* first try vs latest try, per player and game */
function pairs(runs){
  const by={}; runs.filter(r=>r.profile_id).slice().sort((a,b)=>a.created_at<b.created_at?-1:1).forEach(r=>{ (by[r.profile_id+'|'+r.game]=by[r.profile_id+'|'+r.game]||[]).push(r); });
  return Object.values(by).filter(a=>a.length>1).map(a=>({game:a[0].game,pid:a[0].profile_id,code:a[0].class_code,first:a[0],last:a[a.length-1],tries:a.length}));
}
function impactStats(runs){
  const P=pairs(runs), nums=(f)=>P.map(f).filter(v=>v!=null&&!isNaN(v));
  const h=nums(p=>typeof p.first.data.health==='number'&&typeof p.last.data.health==='number'?p.last.data.health-p.first.data.health:null);
  const s=nums(p=>scoreOf(p.first)!=null&&scoreOf(p.last)!=null?scoreOf(p.last)-scoreOf(p.first):null);
  const sk=P.filter(p=>'usedShark' in p.first.data&&'usedShark' in p.last.data);
  const q=runs.filter(r=>quizPct(r,'pre')!=null&&quizPct(r,'post')!=null);
  return {pairs:P.length, players:new Set(P.map(p=>p.pid)).size, hFirst:avg(nums(p=>p.first.data.health)), hLast:avg(nums(p=>p.last.data.health)), hGain:avg(h), hBetter:h.length?h.filter(x=>x>0).length/h.length*100:null,
    sGain:avg(s), sharkFirst:sk.length?sk.filter(p=>p.first.data.usedShark).length/sk.length*100:null, sharkLast:sk.length?sk.filter(p=>p.last.data.usedShark).length/sk.length*100:null,
    qPre:avg(q.map(r=>quizPct(r,'pre'))), qPost:avg(q.map(r=>quizPct(r,'post'))), qN:q.length};
}
/* ---------- 1. learning impact ---------- */
function impact(){
  const all=impactStats(D.runs);
  const rows=Object.keys(GN).map(g=>Object.assign({g},impactStats(D.runs.filter(r=>r.game===g))));
  const k=(v,l,sub)=>`<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div>${sub?`<div class="l" style="margin-top:4px">${sub}</div>`:''}</div>`;
  return `<div class="card"><h2>📈 Learning impact</h2><p class="sub">First try against latest try for every player who played a game more than once, plus quiz scores before and after playing.</p>
    <div class="big3">
      ${k(all.qN?`${r0(all.qPre)}% → ${r0(all.qPost)}%`:'–','Quiz score before → after playing',all.qN?`${sgn(all.qPost-all.qPre,' pts')} over ${all.qN} games`:'')}
      ${k(all.pairs?`${r0(all.hFirst)} → ${r0(all.hLast)}`:'–','Money health, first → latest try',all.pairs?`${sgn(all.hGain,' pts')} · ${r0(all.hBetter)}% improved`:'')}
      ${k(all.sharkFirst!=null?`${r0(all.sharkFirst)}% → ${r0(all.sharkLast)}%`:'–','Used a loan shark, first → latest',all.sharkFirst!=null?sgn(all.sharkLast-all.sharkFirst,' pts',false):'')}
      ${k(all.players||0,'Players who replayed',`${all.pairs} game repeats`)}
    </div>
    <div class="tw"><table data-t="impact"><tr><th>Game</th><th>Replays</th><th>Quiz before</th><th>Quiz after</th><th>Quiz gain</th><th>Health first</th><th>Health latest</th><th>Health gain</th><th>% improved</th><th>Score gain</th><th>Shark first</th><th>Shark latest</th></tr>
    ${rows.map(r=>`<tr><td><b>${GN[r.g]}</b></td><td>${r.pairs}</td><td>${r.qN?r0(r.qPre)+'%':'–'}</td><td>${r.qN?r0(r.qPost)+'%':'–'}</td><td data-v="${r.qN?r.qPost-r.qPre:''}">${r.qN?sgn(r.qPost-r.qPre,' pts'):'–'}</td><td>${r0(r.hFirst)}</td><td>${r0(r.hLast)}</td><td data-v="${r.hGain??''}">${sgn(r.hGain)}</td><td>${r.hBetter==null?'–':r0(r.hBetter)+'%'}</td><td data-v="${r.sGain??''}">${sgn(r.sGain)}</td><td>${r.sharkFirst==null?'–':r0(r.sharkFirst)+'%'}</td><td>${r.sharkLast==null?'–':r0(r.sharkLast)+'%'}</td></tr>`).join('')}</table></div></div>`;
}
/* ---------- 2. where learners get stuck ---------- */
function stuck(){
  const Q={}; D.runs.forEach(r=>(r.data.qz||[]).forEach(x=>{ const k=r.game+'|'+x.q; const o=Q[k]||(Q[k]={g:r.game,q:x.q,n:0,pre:0,post:0}); o.n++; if(!x.pre) o.pre++; if(!x.post) o.post++; }));
  const qs=Object.values(Q).sort((a,b)=>b.post/b.n-a.post/a.n||b.pre/b.n-a.pre/a.n);
  const ss=D.runs.filter(r=>r.game==='scam-spotter'), SC={};
  ss.forEach(r=>(r.data.wrong||[]).forEach(w=>{ const m=String(w).match(/^(.*): scam missed$/); if(m){ SC[m[1]]=(SC[m[1]]||0)+1; } }));
  const scams=Object.entries(SC).sort((a,b)=>b[1]-a[1]);
  const yr=D.runs.filter(r=>r.game==='budget-year'&&Array.isArray(r.data.hByMonth)&&r.data.hByMonth.length);
  const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const lvl=M.map((_,i)=>avg(yr.map(r=>r.data.hByMonth[i]).filter(v=>typeof v==='number')));
  const drop=M.map((_,i)=>{ const d=yr.map(r=>i&&typeof r.data.hByMonth[i]==='number'&&typeof r.data.hByMonth[i-1]==='number'?r.data.hByMonth[i]-r.data.hByMonth[i-1]:null).filter(v=>v!=null); return {avg:avg(d),fell:d.length?d.filter(x=>x<0).length/d.length*100:null,n:d.length}; });
  const worst=drop.reduce((w,d,i)=>d.avg!=null&&(w<0||d.avg<drop[w].avg)?i:w,-1);
  const EV={};
  D.runs.filter(r=>r.game==='budget-year'&&r.data.ev).forEach(r=>Object.entries(r.data.ev).forEach(([id,L])=>{ const o=EV[id]||(EV[id]={id,t:(r.data.evT&&r.data.evT[id])||id,seen:0,wrong:0}); o.seen+=L[0]||0; o.wrong+=L[1]||0; }));
  const evs=Object.values(EV).filter(e=>e.seen>=1).sort((a,b)=>b.wrong/b.seen-a.wrong/a.seen);
  const meter=v=>`<span class="meter"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></span>${Math.round(v)}%`;
  return `<div class="card"><h2>🧩 Where learners get stuck</h2><p class="sub">Use this to decide what to teach next and which parts of the games need work.</p>
    <h3>Predictions: what learners guessed before playing</h3>
    ${predTable()}
    <h3>Quiz questions most missed</h3>
    ${qs.length?`<div class="tw" style="max-height:340px"><table data-t="quizq"><tr><th data-f>Game</th><th>Question</th><th>Answered</th><th>Wrong before</th><th>Wrong after</th></tr>
      ${qs.map(o=>`<tr><td>${GN[o.g]||o.g}</td><td style="white-space:normal;min-width:260px">${esc(o.q)}</td><td>${o.n}</td><td data-v="${o.pre/o.n*100}">${meter(o.pre/o.n*100)}</td><td data-v="${o.post/o.n*100}">${meter(o.post/o.n*100)}</td></tr>`).join('')}</table></div>`:'<p class="muted">No quiz answers recorded yet in this date range. They are saved from now on for Budget, The Year and Scam Spotter.</p>'}
    <div class="cols"><div><h3>Scams that fool players (Scam Spotter)</h3>
      ${scams.length?`<div class="tw" style="max-height:300px"><table data-t="scams"><tr><th>Message from</th><th>Times fooled</th><th>Share of games</th></tr>${scams.map(([f,n])=>`<tr><td>${esc(f)}</td><td>${n}</td><td data-v="${n/ss.length*100}">${meter(n/ss.length*100)}</td></tr>`).join('')}</table></div>`:'<p class="muted">No missed scams yet.</p>'}</div>
    <div><h3>The Year: decisions most often got wrong</h3>
      ${evs.length?`<div class="tw" style="max-height:300px"><table data-t="decisions"><tr><th>Situation</th><th>Times seen</th><th>Not the smart choice</th></tr>${evs.map(e=>`<tr><td style="white-space:normal">${esc(e.t)}</td><td>${e.seen}</td><td data-v="${e.wrong/e.seen*100}">${meter(e.wrong/e.seen*100)}</td></tr>`).join('')}</table></div>`:'<p class="muted">No decisions recorded yet.</p>'}</div></div>
    <h3>The Year: money health at the end of each month</h3>
    ${yr.length?`<div class="mbars">${lvl.map((v,i)=>`<div class="${i===worst?'worst':''}" style="height:${v==null?0:Math.max(2,v)}%" title="${M[i]}: average health ${r0(v)}${drop[i].avg!=null?`, change ${Math.round(drop[i].avg)}, ${Math.round(drop[i].fell)}% of players lost health`:''}"><b>${r0(v)}</b><span>${M[i]}</span></div>`).join('')}</div>
      <p class="muted">${worst>=0?`Biggest drop: <b class="bad">${M[worst]}</b> (average ${Math.round(drop[worst].avg)} health, ${Math.round(drop[worst].fell)}% of players lost health that month). `:''}Based on ${yr.length} finished years.</p>`:'<p class="muted">No finished years with monthly health yet. This is saved from now on.</p>'}
  </div>`;
}
function predTable(){
  const P=(D.learn&&D.learn.predict)||{}, Lr=window.FLLearn, ids=Object.keys(P);
  if(!ids.length||!Lr) return '<p class="muted">No predictions yet. Learners make one before each game and playground from now on.</p>';
  const meterG=v=>`<span class="meter"><i style="width:${Math.max(0,Math.min(100,v))}%;background:var(--green)"></i></span>${Math.round(v)}%`;
  return `<div class="tw" style="max-height:340px"><table data-t="predict"><tr><th data-f>Quest</th><th>Question</th><th>Guesses</th><th>Guessed right</th><th>Most common wrong guess</th></tr>
    ${ids.map(id=>{ const o=P[id], q=Lr.PREDICT[id]||{q:id,o:[]}, wrong=Object.entries(o.choices||{}).filter(([c])=>+c!==q.a).sort((a,b)=>b[1]-a[1])[0];
      return `<tr><td>${esc((Lr.QUESTS[id]||{}).n||id)}</td><td style="white-space:normal;min-width:240px">${esc(q.q)}</td><td>${o.n}</td><td data-v="${o.right/o.n*100}">${meterG(o.right/o.n*100)}</td><td style="white-space:normal">${wrong?esc(q.o[+wrong[0]]||'?')+` <span class="muted">(${wrong[1]})</span>`:'–'}</td></tr>`; }).join('')}</table></div>`;
}
/* ---------- 3. school and class comparison ---------- */
function compare(){
  const R=D.retention_by_group||{};
  const stat=(codes)=>{ const ps=D.players.filter(p=>codes.includes(p.group_code)); const rs=D.runs.filter(r=>codes.includes(r.class_code));
    const opens=ps.reduce((a,p)=>a+p.opens,0), fin=ps.reduce((a,p)=>a+p.finishes,0); const im=impactStats(rs);
    const ret=codes.reduce((a,c)=>{ const x=R[c]; if(x){ a[0]+=x.d1[0]; a[1]+=x.d1[1]; } return a; },[0,0]);
    return {players:ps.length, opens, fin, fr:opens?fin/opens*100:null, health:avg(rs.map(r=>r.data.health).filter(v=>typeof v==='number')), gain:im.hGain, qgain:im.qN?im.qPost-im.qPre:null, ret:ret[1]?ret[0]/ret[1]*100:null}; };
  const cls=D.groups.map(g=>Object.assign({g},stat([g.code])));
  const schools={}; D.groups.forEach(g=>{ const k=g.school||'(no school)'; (schools[k]=schools[k]||[]).push(g.code); });
  const sch=Object.entries(schools).map(([k,codes])=>Object.assign({k,classes:codes.length},stat(codes)));
  const cells=x=>`<td>${x.players}</td><td data-v="${x.fr??''}">${x.fr==null?'–':Math.round(x.fr)+'%'}</td><td>${r0(x.health)}</td><td data-v="${x.gain??''}">${sgn(x.gain)}</td><td data-v="${x.qgain??''}">${sgn(x.qgain,' pts')}</td><td data-v="${x.ret??''}">${x.ret==null?'–':Math.round(x.ret)+'%'}</td>`;
  const hd='<th>Players</th><th>Finish rate</th><th>Avg health</th><th>Health gain</th><th>Quiz gain</th><th>Came back</th>';
  return `<div class="card"><h2>🏫 School and class comparison</h2><p class="sub">Click a heading to rank. Health gain is first try to latest try; quiz gain is before to after playing; came back is players who returned on another day.</p>
    <h3>Schools</h3><div class="tw"><table data-t="schools" data-sort="4" data-dir="-1"><tr><th>School</th><th>Classes</th>${hd}</tr>${sch.map(x=>`<tr><td><b>${esc(x.k)}</b></td><td>${x.classes}</td>${cells(x)}</tr>`).join('')}</table></div>
    <h3>Classes</h3><div class="tw"><table data-t="classes" data-sort="6" data-dir="-1"><tr><th>Code</th><th>Class</th><th data-f>School</th><th data-f>Grade</th>${hd}</tr>${cls.map(x=>`<tr><td><b>${esc(x.g.code)}</b></td><td>${esc(x.g.name||'')}</td><td>${esc(x.g.school||'')}</td><td>${x.g.label}</td>${cells(x)}</tr>`).join('')}</table></div></div>`;
}
/* ---------- 5. drop-off ---------- */
function dropoff(){
  const rows=(D.dropoff||[]).slice().sort((a,b)=>b.players-a.players);
  const started={}; rows.forEach(r=>started[r.game]=r.of);
  const quit={}; rows.forEach(r=>quit[r.game]=(quit[r.game]||0)+r.players);
  return `<div class="card"><h2>🚪 Drop-off: where players stop</h2><p class="sub">Players whose last visit to a game ended without finishing it, and the spot they left from. "Before the first save" means they opened the game and never got going.</p>
    <div class="kpis">${Object.keys(GN).map(g=>`<div class="kpi"><div class="v">${started[g]?pct(quit[g]||0,started[g]):'–'}</div><div class="l">${GN[g]}: didn't finish (${quit[g]||0} of ${started[g]||0})</div></div>`).join('')}</div>
    ${rows.length?`<div class="tw" style="max-height:360px"><table data-t="dropoff" data-sort="2" data-dir="-1"><tr><th data-f>Game</th><th>Stopped at</th><th>Players</th><th>Share of starters</th></tr>
      ${rows.map(r=>`<tr><td>${GN[r.game]||r.game}</td><td>${esc(r.where)}</td><td>${r.players}</td><td data-v="${r.of?r.players/r.of*100:0}"><span class="meter"><i style="width:${r.of?r.players/r.of*100:0}%"></i></span>${pct(r.players,r.of)}</td></tr>`).join('')}</table></div>`:'<p class="muted">Nobody has dropped out in this date range.</p>'}</div>`;
}
/* ---------- date range ---------- */
function rangeBar(){
  const [f,t,label]=rangeDates();
  const b=(k,l)=>`<button data-r="${k}" class="${RANGE.p===k?'on':''}">${l}</button>`;
  return `<div class="range"><b style="margin-right:4px">📅</b>${b('all','All time')}${b('today','Today')}${b('7','Last 7 days')}${b('30','Last 30 days')}${b('term','This term')}${b('custom','Custom')}
    ${RANGE.p==='custom'?`<input type="date" id="rf" value="${esc(RANGE.from)}"> to <input type="date" id="rt" value="${esc(RANGE.to)}"><button id="rgo" class="primary mini">Apply</button>`:''}
    <span class="muted" style="margin-left:auto">${f||t?`${label?label+': ':''}${f||'start'} → ${t||'today'}`:'Showing everything'}</span></div>`;
}
function dash(){
  return `<header><h1><img src="brand/icon.svg" alt="">Choko HQ</h1><div class="row"><span class="muted">${esc(ME.username)} (sudo)</span>
    <button id="refresh">↻ Refresh</button><a class="btn" href="/api/sudo/activity.csv">⬇ Activity CSV</a><a class="btn" href="/api/runs.csv">⬇ Results CSV</a><button id="logout">Log out</button></div></header>
    ${rangeBar()}${err?`<p class="err">${esc(err)}</p>`:''}${kpis()}${detail()}${impact()}${stuck()}${compare()}${dropoff()}${daily()}${gamesTable()}${groupsTable()}${accounts()}${security()}${playersTable()}${feed()}`;
}
/* ---- sortable, filterable tables: click a header to sort; search box + dropdown filters; CSV of what you see ---- */
const TS={};
const cellV=c=>c?(c.dataset.v!=null?c.dataset.v:c.textContent.trim()):'';
const cellF=c=>c?(c.dataset.fv!=null?c.dataset.fv:c.textContent.trim()):'';
const sortKeyOf=c=>{ const v=cellV(c); if(v===''||v==='–') return null; const n=v.replace(/[%,\s]|min$|s$/g,''); if(/^-?\d+(\.\d+)?$/.test(n)){ let x=parseFloat(n); if(/min$/.test(v)) x*=60; return x; } return v.toLowerCase(); };
function enhanceTables(){
  app.querySelectorAll('table[data-t]').forEach(tb=>{
    const id=tb.dataset.t, st=TS[id]||(TS[id]={q:'',f:{},s:tb.dataset.sort!=null?+tb.dataset.sort:null,d:+(tb.dataset.dir||1)});
    const head=tb.rows[0], ths=[...head.cells], body=[...tb.rows].slice(1).filter(r=>!r.classList.contains('empty'));
    if(!body.length) return;
    const bar=document.createElement('div'); bar.className='tbar';
    let h=`<input class="tq" data-t="${id}" placeholder="Search…" aria-label="Search this table" value="${esc(st.q)}">`;
    ths.forEach((th,i)=>{ if(th.dataset.f==null) return;
      const vals=[...new Set(body.map(r=>cellF(r.cells[i])))].filter(v=>v!=='').sort((a,b)=>a.localeCompare(b));
      if(st.f[i]&&!vals.includes(st.f[i])) delete st.f[i];
      h+=`<select data-i="${i}" class="${st.f[i]?'on':''}"><option value="">${esc(th.textContent)}: all</option>${vals.map(v=>`<option value="${esc(v)}" ${st.f[i]===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`; });
    h+=`<button class="tclear">Clear</button><button class="tcsv">⬇ CSV</button><span class="tcount muted"></span>`;
    bar.innerHTML=h; (tb.closest('.tw')||tb).before(bar);
    const apply=()=>{
      const q=st.q.toLowerCase(); let shown=0;
      let rows=body;
      if(st.s!=null){ const i=st.s; rows=body.slice().sort((a,b)=>{ const x=sortKeyOf(a.cells[i]), y=sortKeyOf(b.cells[i]);
        if(x===null&&y===null) return 0; if(x===null) return 1; if(y===null) return -1;
        return (typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y)))*st.d; }); }
      const parent=head.parentNode;
      rows.forEach(r=>{ const ok=(!q||r.textContent.toLowerCase().includes(q))&&Object.entries(st.f).every(([i,v])=>!v||cellF(r.cells[i])===v);
        r.style.display=ok?'':'none'; if(ok) shown++; parent.appendChild(r); });
      ths.forEach((th,i)=>{ th.classList.toggle('asc',st.s===i&&st.d===1); th.classList.toggle('desc',st.s===i&&st.d===-1); });
      bar.querySelector('.tcount').textContent=shown===body.length?`${body.length} rows`:`${shown} of ${body.length}`;
      bar.querySelectorAll('select').forEach(s=>s.classList.toggle('on',!!s.value));
    };
    ths.forEach((th,i)=>th.onclick=()=>{ if(st.s===i) st.d=-st.d; else { st.s=i; const k=body.map(r=>sortKeyOf(r.cells[i])).find(v=>v!==null); st.d=typeof k==='number'||/^\d{4}-\d\d-\d\d/.test(String(k))?-1:1; } apply(); });
    bar.querySelector('.tq').oninput=e=>{ st.q=e.target.value; apply(); };
    bar.querySelectorAll('select').forEach(s=>s.onchange=()=>{ st.f[s.dataset.i]=s.value; apply(); });
    bar.querySelector('.tclear').onclick=()=>{ st.q=''; st.f={}; bar.querySelector('.tq').value=''; bar.querySelectorAll('select').forEach(s=>s.value=''); apply(); };
    bar.querySelector('.tcsv').onclick=()=>{
      const cq=v=>{ if(/^[=+\-@\t\r]/.test(v)) v="'"+v; return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; };
      const lines=[ths.map(t=>cq(t.textContent.trim())).join(',')].concat([...tb.rows].slice(1).filter(r=>!r.classList.contains('empty')&&r.style.display!=='none').map(r=>[...r.cells].map(c=>cq(c.textContent.trim())).join(',')));
      const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+lines.join('\n')],{type:'text/csv'})); a.download=`choko-${id}-${new Date().toISOString().slice(0,10)}.csv`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); };
    apply();
  });
}
function render(){
  const $=id=>document.getElementById(id);
  if(ME&&ME.need_2fa){
    app.innerHTML=setup2fa();
    $('logout2').onclick=async()=>{ try{ await api('/api/logout',{method:'POST',body:'{}'}); }catch(e){} ME=null; TFA=null; render(); };
    if($('tfa-start')) $('tfa-start').onclick=async()=>{ try{ TFA=await api('/api/2fa/setup',{method:'POST',body:'{}'}); err=''; }catch(e){ err=e.message; } render(); };
    if($('tfa-ok')){ const ok=async()=>{ try{ await api('/api/2fa/enable',{method:'POST',body:JSON.stringify({code:$('tfa-code').value})}); TFA=null; err=''; await boot(); }catch(e){ err=e.message; render(); } };
      $('tfa-ok').onclick=ok; $('tfa-code').onkeydown=e=>{ if(e.key==='Enter') ok(); }; $('tfa-code').focus(); }
    return;
  }
  app.innerHTML=ME&&D?dash():login();
  if(!(ME&&D)){
    const go=async()=>{ err=''; try{ await ChokoLogin($('u').value.trim(),$('p').value); await boot(); }
      catch(e){ err=e.status===429?'Too many tries. Wait 5 minutes.':e.status===0?'':e.status===401&&/code|expired/.test(e.message)?e.message:'Wrong username or password.'; render(); } };
    $('go').onclick=go; $('p').onkeydown=e=>{ if(e.key==='Enter') go(); }; return;
  }
  $('refresh').onclick=async()=>{ await load(); if(SEL) await openPlayer(SEL.player.id,true); render(); };
  $('logout').onclick=async()=>{ try{ await api('/api/logout',{method:'POST',body:'{}'}); }catch(e){} ME=null; D=null; SEL=null; clearInterval(timer); render(); };
  app.querySelectorAll('[data-p]').forEach(tr=>tr.onclick=()=>openPlayer(tr.dataset.p));
  if($('pinr')) $('pinr').onclick=async()=>{ const p=SEL.player; if(!confirm(`Reset ${p.name}'s PIN? They choose a new one next time they join.`)) return;
    try{ await api('/api/reset-pin',{method:'POST',body:JSON.stringify({profile_id:p.id})}); alert('PIN reset.'); }catch(e){ alert('Could not reset: '+e.message); } };
  if($('delp')) $('delp').onclick=async()=>{ const p=SEL.player;
    if(!confirm(`Permanently delete ${p.name} (${p.group_code}) and all their results, notes and activity?\n\nUse this when a parent or school asks for the data to be removed. It can't be undone.`)) return;
    try{ await api('/api/sudo/delete-player',{method:'POST',body:JSON.stringify({profile_id:p.id})}); SEL=null; await load(); }catch(e){ alert('Could not delete: '+e.message); } render(); };
  enhanceTables();
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=async()=>{ RANGE.p=b.dataset.r; if(RANGE.p==='custom'&&!RANGE.from){ RANGE.from=ymd(new Date(Date.now()-29*864e5)); RANGE.to=ymd(new Date()); }
    try{ localStorage.setItem('choko_hq_range',JSON.stringify(RANGE)); }catch(e){} await load(); render(); });
  const rgo=$('rgo'); if(rgo) rgo.onclick=async()=>{ RANGE.from=$('rf').value; RANGE.to=$('rt').value; if(RANGE.from&&RANGE.to&&RANGE.from>RANGE.to){ const x=RANGE.from; RANGE.from=RANGE.to; RANGE.to=x; }
    try{ localStorage.setItem('choko_hq_range',JSON.stringify(RANGE)); }catch(e){} await load(); render(); };
  const post=(u,b)=>api(u,{method:'POST',body:JSON.stringify(b)});
  app.querySelectorAll('.tog').forEach(b=>b.onclick=async()=>{ const on=b.dataset.a==='1';
    if(!on&&!confirm('Switch off '+b.dataset.u+'? They will be logged out and can\'t log in until you switch them back on.')) return;
    try{ await post('/api/sudo/user-active',{username:b.dataset.u,active:on}); smsg={k:'u',ok:true,t:b.dataset.u+(on?' can log in again.':' is switched off.')}; await load(); }catch(e){ smsg={k:'u',ok:false,t:e.message}; } render(); });
  $('setpw').onclick=async()=>{ try{ await post('/api/sudo/user-password',{username:$('pu').value,password:$('pp').value}); smsg={k:'u',ok:true,t:'New password set for '+$('pu').value+'.'}; }catch(e){ smsg={k:'u',ok:false,t:e.message}; } render(); };
  app.querySelectorAll('select.mv').forEach(sl=>{ sl.onclick=e=>e.stopPropagation(); sl.onchange=async()=>{ if(!sl.value) return;
    try{ await post('/api/sudo/group-owner',{code:sl.dataset.code,username:sl.value}); smsg={k:'g',ok:true,t:'Class '+sl.dataset.code+' now belongs to '+sl.value+'.'}; await load(); }catch(e){ smsg={k:'g',ok:false,t:e.message}; } render(); }; });
  const c=$('close'); if(c) c.onclick=()=>{ SEL=null; render(); };
  $('addu').onclick=async()=>{ try{ await api('/api/sudo/users',{method:'POST',body:JSON.stringify({username:$('nu').value.trim(),password:$('np').value,school:$('ns').value.trim()})});
      umsg={ok:true,t:'Facilitator added.'}; await load(); }catch(e){ umsg={ok:false,t:e.message}; } render(); };
}
async function openPlayer(id,quiet){ try{ SEL=await api('/api/sudo/player?id='+encodeURIComponent(id)); }catch(e){ SEL=null; } if(!quiet){ render(); window.scrollTo({top:0,behavior:'smooth'}); } }
async function boot(){
  try{ ME=await api('/api/me'); }catch(e){ ME=null; }
  if(ME && ME.role!=='sudo'){ err='This account is not a sudo user.'; ME=null; try{ await api('/api/logout',{method:'POST',body:'{}'}); }catch(e){} }
  if(ME && ME.need_2fa && ME.has_2fa){ err='Please sign in again with your two-factor code.'; ME=null; try{ await api('/api/logout',{method:'POST',body:'{}'}); }catch(e){} }
  if(ME && ME.need_2fa){ render(); return; }
  if(ME){ await load(); clearInterval(timer); timer=setInterval(async()=>{ if(document.hidden||!ME) return; const y=window.scrollY, ae=document.activeElement, ft=ae&&ae.classList&&ae.classList.contains('tq')?ae.dataset.t:null, pos=ft?ae.selectionStart:0; await load(); render(); window.scrollTo(0,y); if(ft){ const n=app.querySelector('.tq[data-t="'+ft+'"]'); if(n){ n.focus(); n.setSelectionRange(pos,pos); } } },30000); }
  render();
}
boot();
})();
