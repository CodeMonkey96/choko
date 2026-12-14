/* Choko · index.html (script 1) · © Choko. All rights reserved. */
(function(){
const P=FinLitProfile, app=document.getElementById('app'), T=(s,...v)=>window.FLT?FLT(s,...v):s;
const LABEL={junior:'Grade 4–7',middle:'Grade 8–9',senior:'Grade 10–12'};
// Codes this device has checked with the server before (code -> age group), so offline joining only
// works for a class this device actually saw was real at least once - never a guessed/shared code.
function knownCodes(){ try{ return JSON.parse(localStorage.getItem('choko_known_codes')||'{}'); }catch(e){ return {}; } }
function rememberCode(code,age){ try{ const k=knownCodes(); k[code]=age; localStorage.setItem('choko_known_codes',JSON.stringify(k)); }catch(e){} }
const GAMES=[
  {id:'budget-month',href:'data-airtime-budget.html',ic:'💰',n:'Budget',tag:'1 month · 10 min',d:'Split your pocket money into jars and survive four weeks of surprises.',c:'var(--teal)'},
  {id:'budget-year',href:'money-year.html',ic:'📅',n:'The Year',tag:'12 months · play over time',d:'Changing income, rising prices, investing, scams and two big goals.',c:'var(--coral)'},
  {id:'scam-spotter',href:'scam-spotter.html',ic:'🕵️',n:'Scam Spotter',tag:'8 min',d:'Legit or scam? Then tap the red flags.',c:'var(--violet)'},
  {id:'bank-match',href:'bank-match.html',ic:'🏦',n:'Bank Match',tag:'10 min',d:'Pick the right bank product for each life moment. Keep your health and credit strong.',c:'var(--sun)'},
  {id:'jse-climb',href:'jse-climb.html',ic:'📈',n:'JSE Climb',tag:'12 min',d:'Grow R10,000 in shares. Can you beat Lazy Lerato?',c:'var(--violet)'}
];
const next=new URLSearchParams(location.search).get('next');
const qpCode=(new URLSearchParams(location.search).get('code')||'').trim().toUpperCase().slice(0,12);
let step=P.get()?'games':'code', group=null, err='', busy=false, codeVal=qpCode;
const GRADES={junior:[4,5,6,7],middle:[8,9],senior:[10,11,12]}, AGE_MIN=8, AGE_MAX=21;
let pinGrade='', pinAge='';
let pinName='', pin={mode:'create',kind:'digits',stage:'first',val:'',first:''};
const PICS=['🐘','🦁','🦒','🦓','🐢','🦜','⚽','🎵','🌻'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hasSave(g){ if(g.id==='budget-year'){ try{ return !!localStorage.getItem('moneymoves_year_save_v2'); }catch(e){ return false; } } return P.hasSave(g.id); }

function view(){
  if(step==='code') return `<h1>${T('Welcome to Choko!')}</h1><p class="muted">${T('Money games for South African learners.')}</p><p class="muted" style="font-size:.8rem">${T("For learning only. Not financial advice.")}</p>
    <p class="muted" style="margin:10px 0 0">🌍 ${T('Language')}</p>${FLI18N.picker()}
    <div class="step"><div class="dots"><i class="on"></i><i></i></div><h2>${T('Enter your game code')}</h2>
    <p class="muted">${T('Your teacher or facilitator will give it to you.')}</p>
    <input class="code" id="code" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="e.g. FIN89" aria-label="${T('Game code')}" value="${esc(codeVal)}">
    ${err?`<p class="err">${err}</p>`:''}<button class="go" id="goCode">${T('Next →')}</button></div>`;
  if(step==='name') return `<h1>${T('Nice! 🎉')}</h1><p class="muted">${T("You're in the {0} group ({1}).",`<b>${group.label}</b>`,esc(group.code))}</p>
    <div class="step"><div class="dots"><i class="on"></i><i class="on"></i></div><h2>${T("What's your first name?")}</h2>
    <p class="muted">${T('Use your first name or a nickname. Use the same one next time to keep your progress.')}</p>
    <div class="who-row"><input id="nm2" maxlength="24" autocomplete="off" placeholder="e.g. Lerato" aria-label="${T('Your first name or nickname')}" value="${esc(pinName)}">
      <label>${T('Grade')}<select id="grade"><option value="">–</option>${(GRADES[group.age]||[]).map(g=>`<option value="${g}" ${String(g)===pinGrade?'selected':''}>${g}</option>`).join('')}</select></label>
      <label>${T('Age')}<select id="ageY"><option value="">–</option>${Array.from({length:AGE_MAX-AGE_MIN+1},(_,i)=>AGE_MIN+i).map(a=>`<option value="${a}" ${String(a)===pinAge?'selected':''}>${a}</option>`).join('')}</select></label></div>
    ${err?`<p class="err">${err}</p>`:''}<button class="go" id="goName">${T("Let's play →")}</button>
    <p style="text-align:center;margin-top:10px"><button class="link" id="backCode">${T('← Different code')}</button></p></div>`;
  if(step==='pin'){
    const pics=pin.kind==='pictures', need=pics?3:4, n=pics?pin.val.length-(pin.val?1:0):pin.val.length;
    const title=pin.mode==='enter'?T('Enter your secret PIN'):pin.stage==='first'?(pics?T('Choose 3 secret pictures'):T('Choose a secret 4-number PIN')):T('Do it once more to check');
    const help=pin.mode==='enter'?T('Hi {0}! Type the PIN you chose so nobody else can play as you.',esc(pinName))
      :pin.stage==='first'?(pics?T('Pick 3 pictures in an order you will remember. Keep them secret: they stop other people using your name.'):T('Pick 4 numbers you will remember. Keep them secret: they stop other people using your name.')):T('Choose the same again.');
    const slots=pics?[0,1,2].map(i=>`<span class="pslot">${pin.val[i+1]?PICS[+pin.val[i+1]-1]:''}</span>`).join(''):[0,1,2,3].map(i=>`<span class="pdot ${i<n?'on':''}"></span>`).join('');
    const pad=pics?`<div class="ppad">${PICS.map((e,i)=>`<button class="pkey pic" data-pk="${i+1}" aria-label="picture ${i+1}">${e}</button>`).join('')}</div>`
      :`<div class="ppad">${[1,2,3,4,5,6,7,8,9].map(d=>`<button class="pkey" data-pk="${d}">${d}</button>`).join('')}<span></span><button class="pkey" data-pk="0">0</button><button class="pkey" data-pk="del" aria-label="delete">⌫</button></div>`;
    return `<h1>🔐 ${title}</h1><p class="muted">${help}</p>
      <div class="step"><div class="pslots">${slots}</div>${pad}
      ${pics?`<p style="text-align:center"><button class="link" data-pk="del">${T('↺ Start again')}</button></p>`:''}
      ${err?`<p class="err">${err}</p>`:''}
      <p class="muted" style="font-size:.85rem;text-align:center">${T('Forgot it? Your teacher can reset it.')}</p>
      <p style="text-align:center;margin-top:6px"><button class="link" id="backName">${T('← Not {0}?',esc(pinName))}</button></p></div>`;
  }
  const p=P.get();
  return `<div class="who"><div><h1>${T('Hi {0}! 👋',esc(p.name))}</h1><p class="muted">${T('{0} · code {1}. Pick a game.',p.label,esc(p.code))}</p></div>
    <button class="link" id="switch">${T('Not {0}? Switch player',esc(p.name))}</button></div>
    <div id="installBox"></div>
    <div class="grid">${GAMES.map(g=>`<a class="game" href="${g.href}" style="--c:${g.c}"><div class="ic">${g.ic}</div><h2>${T(g.n)}${hasSave(g)?`<span class="cont">${T('▶ Continue')}</span>`:''}</h2><span class="tag">${g.tag}</span><span class="tag" style="margin-left:4px">${({easy:'🟢 ',medium:'🟡 ',hard:'🔴 '})[P.diff(g.id)]+T(({easy:'Easy',medium:'Medium',hard:'Hard'})[P.diff(g.id)])}</span><p>${T(g.d)}</p></a>`).join('')}</div>
    <div class="explore"><span>${T('Explore and practise')}</span></div>
    <div class="grid" style="margin-top:6px"><a class="game" href="map.html" style="--c:#FFC233"><div class="ic">🗺️</div><h2>${T('Quest map')}</h2><span class="tag">⭐ ${T('Collect all the stars')}</span><p>${T('See every game and playground, your stars and what your class is doing this term.')}</p></a>
      <a class="game" href="playground.html" style="--c:#12A150"><div class="ic">🧪</div><h2>${T('What-if playgrounds')}</h2><span class="tag">${T('2 minutes each')}</span><p>${T('Guess, move the sliders and see what happens to interest, savings, data and fees.')}</p></a></div>
    <p class="muted" style="text-align:center;font-size:.8rem;margin-top:18px">${T("Choko is for learning. It isn't financial advice, and all banks, prices and returns in the games are made up.")}</p>`;
}
function render(){
  app.innerHTML=view();
  const $=id=>document.getElementById(id);
  FLI18N.bindPicker(app,render);
  if(window.FinLitInstall) FinLitInstall.mount(document.getElementById('installBox'));
  if(step==='code'){ const i=$('code'); i.focus(); i.onkeydown=e=>{ if(e.key==='Enter') checkCode(); }; $('goCode').onclick=checkCode; }
  if(step==='name'){ const i=$('nm2'); i.focus(); i.onkeydown=e=>{ if(e.key==='Enter') join(); }; $('goName').onclick=join; $('backCode').onclick=()=>{ step='code'; err=''; render(); }; }
  if(step==='pin'){
    app.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>pinKey(b.dataset.pk));
    $('backName').onclick=()=>{ step='name'; err=''; pinName=''; pinGrade=''; pinAge=''; render(); };
    document.onkeydown=e=>{ if(step!=='pin') return; if(/^[0-9]$/.test(e.key)&&pin.kind==='digits') pinKey(e.key); else if(e.key==='Backspace') pinKey('del'); };
  }
  if(step==='games'){ $('switch').onclick=()=>{ P.log('leave','',{}); P.clear(); step='code'; render(); }; }
}
async function checkCode(){
  if(busy) return; const code=document.getElementById('code').value.trim().toUpperCase();
  codeVal=code;
  if(!code){ err=T('Type the code first.'); return render(); }
  busy=true; err='';
  try{
    const r=await fetch('/api/code?code='+encodeURIComponent(code));
    if(r.status===404){ err=T("That code doesn't work. Check it with your teacher."); }
    else if(r.status===429){ err='Too many tries. Wait a minute.'; }
    else if(r.ok){ group=await r.json(); rememberCode(group.code,group.age); step='name'; }
    else throw 0;
  }catch(e){
    const known=knownCodes()[code];
    if(known){ group={code,age:known,label:LABEL[known],offline:true}; step='name'; }
    else err=T("That code doesn't work. Check it with your teacher.");
  }
  busy=false; render();
}
async function joinCall(body){
  const r=await fetch('/api/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  let j={}; try{ j=await r.json(); }catch(e){}
  return {status:r.status,ok:r.ok,j};
}
async function join(){
  if(busy) return; const name=document.getElementById('nm2').value.trim();
  pinGrade=document.getElementById('grade').value; pinAge=document.getElementById('ageY').value; pinName=name;
  if(!name){ err=T('Type your name first.'); return render(); }
  if(!pinGrade||!pinAge){ err=T('Choose your grade and age.'); return render(); }
  const ga={grade:+pinGrade,age_years:+pinAge};
  busy=true; err='';
  if(group.offline){ busy=false; return finish({id:'local-'+Math.random().toString(36).slice(2,12),name,code:group.code,age:group.age,label:group.label,...ga,offline:true}); }
  let r=null;
  try{ r=await joinCall({code:group.code,name,...ga}); }
  catch(e){ busy=false; return finish({id:'local-'+Math.random().toString(36).slice(2,12),name,code:group.code,age:group.age,label:group.label,...ga,offline:true}); }
  busy=false;
  if(r.status===404){ err=T('That code has stopped working. Ask your teacher.'); step='code'; return render(); }
  if(r.status===429){ err=T('Too many tries. Wait a minute.'); return render(); }
  if(r.j.error==='bad_grade'||r.j.error==='bad_age'||r.j.error==='need_grade_age'){ err=T('Choose your grade and age.'); return render(); }
  if(!r.ok||!r.j.need_pin){ err=T("Couldn't sign you in. Try again."); return render(); }
  pinName=name; pin={mode:r.j.mode,kind:r.j.kind,stage:'first',val:'',first:''}; step='pin'; render();
}
function pinKey(k){
  if(busy) return; err='';
  const pics=pin.kind==='pictures', need=pics?3:4;
  if(k==='del'){ pin.val=pics?'':pin.val.slice(0,-1); return render(); }
  if(pics){ if(!pin.val) pin.val='p'; if(pin.val.length<=need) pin.val+=k; }
  else if(pin.val.length<need) pin.val+=k;
  const done=pics?pin.val.length===need+1:pin.val.length===need;
  render();
  if(done) setTimeout(pinDone,180);
}
async function pinDone(){
  if(pin.mode==='create'&&pin.stage==='first'){ pin.first=pin.val; pin.val=''; pin.stage='confirm'; return render(); }
  if(pin.mode==='create'&&pin.val!==pin.first){ err=T("They didn't match. Let's choose again."); pin.stage='first'; pin.val=''; pin.first=''; return render(); }
  busy=true;
  let r=null; try{ r=await joinCall({code:group.code,name:pinName,pin:pin.val,grade:+pinGrade,age_years:+pinAge}); }catch(e){ busy=false; err=T("Couldn't connect. Try again."); pin.val=''; return render(); }
  busy=false; pin.val='';
  if(r.ok&&r.j.id) return finish(r.j);
  if(r.status===401) err=T('Wrong PIN. {0} tries left.',r.j.left);
  else if(r.status===423) err=T('Too many wrong tries. Ask your teacher to reset your PIN, or wait {0} minutes.',r.j.minutes||15);
  else if(r.j.error==='weak_pin'){ err=T('That PIN is too easy to guess. Choose another one.'); pin.stage='first'; pin.first=''; }
  else if(r.status===429) err=T('Too many tries. Wait a minute.');
  else err=T("Couldn't sign you in. Try again.");
  render();
}
function finish(prof){
  if(!prof.diff && group.diff) prof.diff=group.diff;
  P.set(prof); FinLitTheme.set(prof.age); busy=false; document.onkeydown=null;
  if(next && /^[a-z-]+\.html$/.test(next)){ location.href=next; return; }
  step='games'; render();
}
render();
if(P.get()) P.refresh().then(p=>{ if(p&&step==='games') render(); });
})();
fetch('/api/health').then(r=>r.json()).then(j=>{
  const ok=j.app==='moneymoves';
  document.getElementById('st').textContent=ok?'🟢 Connected: results are saved to the Choko database. This page now also works offline.':'Offline mode';
  if(ok){ try{ localStorage.setItem('moneymoves_server_origin',location.origin);}catch(e){} if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{}); }
}).catch(()=>{document.getElementById('st').textContent='📴 Offline: you can still play. Results are saved on this device and upload when you\'re back online.';});
