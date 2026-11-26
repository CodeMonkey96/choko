/* Choko · scam-spotter.html (script 2) · © Choko. All rights reserved. */
(function(){
/* ---------- content (fictional brands only) ---------- */
const MSGS = [
  {ch:'SMS', from:'SunBank', av:'#F2A20C', sub:'+27 63 912 4471', scam:1, loss:1500,
   body:'SunBank ALERT: Your account has been BLOCKED due to suspicious activity. Verify within 2 hours or lose access: <span class="lnk">sunbank-secure-verify.net</span> Enter your card number & PIN to unlock.',
   flags:['Pressure to act fast ("within 2 hours")','The link is not the bank\'s real website','Asks for your PIN. A real bank never will','Sent from an ordinary cellphone number'],
   tip:'Got a scary message from your bank? Don\'t click. Open the official bank app or call the number on the back of your card.'},
  {ch:'SMS', from:'NetCell', av:'#3BA7FF', sub:'NetCell', scam:0,
   body:'NetCell: You have used 80% of your 1GB data bundle. Dial *135# to check your balance or buy more.',
   green:['Just information, nothing to click','Doesn\'t ask for personal details or money','Tells you to use the network\'s own USSD code'],
   tip:'Real service messages inform you. They don\'t rush you into clicking links or sharing details.'},
  {ch:'WhatsApp', from:'+27 71 555 0192', av:'#9AA0A6', sub:'Not in your contacts', scam:1, loss:300,
   body:'Hey it\'s me 😩 my phone fell in the toilet, this is my new number. Please send me R300 urgently, I\'ll pay you back tonight. Don\'t call, I can\'t talk right now.',
   flags:['Unknown number pretending to be someone you know','Urgent request for money','"Don\'t call" stops you checking','Never says their name'],
   tip:'Before you send money, call the person on their OLD number, or ask a question only they would know.'},
  {ch:'Instagram', from:'glowup.brand.official', av:'#E1306C', sub:'Direct message', scam:1, loss:199,
   body:'Congrats!! 🎉 You\'ve been selected as a Brand Ambassador! Free products + R5,000/month. Just pay a R199 registration fee for your starter kit. Limited spots!!',
   flags:['You never applied','You must pay to "earn"','Too good to be true','Fake scarcity ("Limited spots")'],
   tip:'Real jobs and sponsorships pay you, not the other way round.'},
  {ch:'WhatsApp', from:'Mr Dlamini (Gr 10 class)', av:'#0E9F8E', sub:'School group · saved contact', scam:0,
   body:'Reminder Grade 10s: excursion permission slips are due Friday. Bring the R50 deposit to the school office. Questions? Ask me in class.',
   green:['From a known, saved contact','You pay in person at the school office','No link and no pressure'],
   tip:'Paying in person at a known place is much safer than sending money to a number.'},
  {ch:'SMS', from:'SunBank', av:'#F2A20C', sub:'SunBank', scam:0,
   body:'SunBank: R120.00 paid to Corner Spaza with card ending 4417 on 17/11 at 14:32. Not you? Call the number on the back of your card.',
   green:['Tells you what happened, doesn\'t ask for anything','Sends you to the number on YOUR card, not a link','Matches a purchase you could check'],
   tip:'Transaction alerts are useful. If one looks wrong, use the number on the back of your card.'},
  {ch:'Phone call', from:'Unknown caller', av:'#9AA0A6', sub:'Call transcript', scam:1, loss:2000,
   body:'"Hello, this is the SunBank fraud department. We\'ve stopped a suspicious payment on your account. To cancel it, please read me the OTP we just sent to your phone."',
   flags:['Asks for your OTP. Never share it with anyone','They called you out of the blue','Uses fear to make you act'],
   tip:'An OTP is like a key to your account. Banks will NEVER ask you to read it out.'},
  {ch:'TikTok', from:'@richlife_forex_king', av:'#111111', sub:'Comment reply', scam:1, loss:500,
   body:'Send me R500 and I\'ll turn it into R5,000 in 48 hours 💰📈 100% guaranteed. Check my screenshots, my students are all winning!',
   flags:['"Guaranteed" huge returns','Pressure from flashy screenshots','You send money to a stranger'],
   tip:'Real investing grows slowly and always has some risk. "Guaranteed" fast money is a trap.'},
  {ch:'SMS', from:'ShopLane Delivery', av:'#FF6B4A', sub:'+27 60 404 1188', scam:1, loss:850,
   body:'ShopLane: Your parcel is on hold. Pay R25.50 customs fee within 24h or it will be returned: <span class="lnk">shoplane-parcels.info/pay</span>',
   flags:['Did you even order something?','A small fee to get your card details','Strange link and a deadline'],
   tip:'Small "fees" are a trick to get your card details. Check your order in the shop\'s official app.'},
  {ch:'SMS', from:'ShopLane', av:'#FF6B4A', sub:'ShopLane', scam:0,
   body:'ShopLane: Your order #SL20931 is ready to collect at Pick-Up Point 24, Matlosana Mall. Bring your ID. Collection code: 4821.',
   green:['Matches something you ordered','No payment and no link','Collect in person with your ID'],
   tip:'Legit messages match something you actually did, like placing an order.'},
  {ch:'Email', from:'Bursary Office 2026', av:'#7B61FF', sub:'bursaryoffice.awards2026@gmail.com', scam:1, loss:1000,
   body:'Dear Student, you have been AWARDED a R40,000 study bursary! To receive the funds, reply with a copy of your ID and your bank account details, plus a R150 admin fee.',
   flags:['You never applied','Official organisations don\'t use free email addresses','Asks for ID and bank details','Fee to receive "free" money'],
   tip:'Real bursaries have an application process. Check on the organisation\'s official website.'},
  {ch:'WhatsApp', from:'Mama ❤️', av:'#13A35B', sub:'Saved contact', scam:0,
   body:'Sent you R100 for taxi money this week. Check your account and let me know it came through. Don\'t spend it all on chips 😄',
   green:['Your mom\'s saved number','She is sending money, not asking for it','You can check your own account'],
   tip:'Always double-check the money in your own banking app, not a screenshot someone sends you.'}
];

const FIND = [
  {from:'SunBank Support', ch:'SMS', av:'#F2A20C', sub:'+27 82 300 6619', segs:[
    ['URGENT!!! ',1,'Shouting and urgency to make you panic'],
    ['Your SunBank account will be CLOSED in 24 hours. ',1,'Threat with a deadline'],
    ['To keep it open, ',0],
    ['click sunbank-verify.net ',1,'Fake link, not the bank\'s real site'],
    ['and enter your card number and PIN. ',1,'No real bank asks for your PIN'],
    ['Kind regards, SunBank Team.',0]]},
  {from:'Career Opportunities', ch:'WhatsApp', av:'#9AA0A6', sub:'Not in your contacts', segs:[
    ['Hi dear! ',1,'Generic greeting. They don\'t know your name'],
    ['We saw your CV online ',1,'You never sent them a CV'],
    ['and you qualify for a work-from-home typing job. ',0],
    ['Earn R15,000 a month, no interview needed! ',1,'Too good to be true'],
    ['Just pay R299 for your starter pack ',1,'Paying to get a job'],
    ['to e-wallet 072 555 0143. ',1,'Payment to a personal cellphone number'],
    ['Start Monday.',0]]},
  {from:'NetCell Mega Draw', ch:'SMS', av:'#3BA7FF', sub:'+27 74 118 2290', segs:[
    ['Congratulations! ',0],
    ['You are the lucky winner of a new phone in the NetCell Mega Draw ',1,'A competition you never entered'],
    ['for being a loyal customer. ',0],
    ['To claim, reply with your ID number ',1,'Asks for personal information'],
    ['within 1 hour ',1,'Rushing you'],
    ['or the prize goes to the next winner. ',0],
    ['T&Cs apply.',0]]}
];

const QUIZ = [
  {q:'Will your bank ever ask you for your PIN or OTP?', o:['Yes, to verify it\'s you','Only over the phone','Never','Only by SMS'], a:2},
  {q:'A new number says "it\'s me, I lost my phone, send R300 urgently". What should you do first?', o:['Send it, they\'re family','Call them on their old number to check','Send half','Ask for a photo'], a:1},
  {q:'A job asks you to pay a "registration fee" before you start. That is…', o:['Normal for good jobs','A red flag for a scam','A tax','A deposit you get back'], a:1},
  {q:'What\'s the safest way to check a scary message from your bank?', o:['Click the link in the SMS','Reply to the SMS','Use the official app or the number on the back of your card','Forward it to friends'], a:2},
  {q:'Which of these is a common sign of a scam?', o:['A receipt for something you bought','Pressure to act within minutes','A message from a saved contact','A delivery you were expecting'], a:1}
];

/* ---------- state ---------- */
let S;
function fresh(){ S={fl:null,cash:0,lendNeed:0,diff:'easy',find:FIND,screen:'home',name:'',pre:[],post:[],qi:0,deck:[],mi:0,answer:null,correct:0,lost:0,saved:0,streak:0,best:0,falseAlarm:0,missed:0,results:[],fi:0,taps:new Set(),checked:false,found:0,totalFlags:0,wrongTaps:0}; }
fresh();
const $=s=>document.querySelector(s), app=$('#app');
const R=n=>'R'+Math.round(n).toLocaleString('en-ZA');
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function scoreOf(arr){return arr.reduce((a,v,i)=>a+(v===QUIZ[i].a?1:0),0);}
const KEY='moneymoves_scam_runs_v1';
function loadRuns(){try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return [];}}
function saveRun(r){try{const a=loadRuns();a.push(r);localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}}
function clearRuns(){try{localStorage.removeItem(KEY);}catch(e){}}

function phone(m, bodyHTML){
  return `<div class="phone"><div class="screen">
    <div class="bar-top"><div class="avatar" style="background:${m.av}">${esc(m.from.replace(/[^A-Za-z0-9+]/g,'').charAt(0)||'?')}</div>
      <div class="who"><b>${esc(m.from)}</b><span>${esc(m.sub)}</span></div><span class="chan">${m.ch}</span></div>
    <div class="msgs"><div class="bubble">${bodyHTML}<span class="time">${m.ch==='Phone call'?'Call · 0:42':'14:3'+(S.mi%10)}</span></div></div>
  </div></div>`;
}
function hud(){
  return `<div class="hud"><div><div class="v">${S.correct}/${S.mi+(S.answer!==null?1:0)}</div><div class="l">Correct</div></div>
    <div><div class="v">🔥 ${S.streak}</div><div class="l">Streak</div></div>
    <div><div class="v" style="color:${S.lost?'var(--bad)':'var(--good)'}">${R(S.lost)}</div><div class="l">Lost to scams</div></div>${S.fl?`<div><div class="v">${R(S.cash)}</div><div class="l">Pocket money</div></div>`:''}</div>`;
}

const V={
home(){return `<section class="card hero fade"><div class="blob"></div><div class="blob2"></div>
  <span class="pill">${({easy:'Easy',medium:'Medium',hard:'Hard'})[window.FinLitProfile?FinLitProfile.diff('scam-spotter'):'easy']} · 8 minutes</span>
  <h1>Scam Spotter</h1>
  <p>Messages are coming in. Some are real, some are scams trying to steal your money. Can you tell which is which before your cash disappears?</p></section>
  <section class="card fade"><h3>What's your name?</h3>
  <input type="text" id="nm" placeholder="e.g. Sipho" maxlength="24" value="${esc(S.name)}">
  <p class="muted small" style="margin-top:10px"><b>Round 1:</b> Legit or scam? ${(DIFFS[window.FinLitProfile?FinLitProfile.diff('scam-spotter'):'easy']||DIFFS.easy).msgs} messages${(window.FinLitProfile&&FinLitProfile.diff('scam-spotter')==='hard')?', 15 seconds each':''}.<br><b>Round 2:</b> Tap the red flags.<br>Plus a quick quiz before and after.</p>
  <button class="btn primary block" id="start">Let's go →</button></section>`;},
quiz(){
  const which=S.screen==='prequiz'?'pre':'post';
  return FLQuiz.html({which, quiz:QUIZ, qi:S.qi, answers:S[which]});
},
round1(){
  const m=S.deck[S.mi];
  let bottom;
  if(S.answer===null){
    bottom=`${DC().timer?`<div class="sstimer"><i id="tbar"></i><span id="tleft">${DC().timer}s</span></div>`:''}
      ${DC().clue?'<p class="muted small" style="margin:0 0 8px">💡 Check: who sent it? Is there a strange link? Are they rushing you, or asking for money, a PIN or an OTP?</p>':''}
      <div class="row"><button class="btn legit" data-a="0">✅ Legit</button><button class="btn scam" data-a="1">🚩 Scam</button></div>`;
  } else {
    const right=S.answer===m.scam;
    const head = right ? (m.scam?`Nice catch! That was a scam. You kept ${R(m.loss)} safe.`:'Correct, that one was legit.')
                       : (m.scam?`Oh no, that was a scam! You lost ${R(m.loss)}.`:'Actually, that one was legit. Being too suspicious can make you miss real messages too.');
    bottom=`<div class="verdict ${right?'ok':'no'}">${head}</div>
      <b>${m.scam?'Red flags:':'Why it\'s legit:'}</b>
      <ul class="flags ${m.scam?'':'green'}">${(m.scam?m.flags:m.green).map(f=>`<li>${f}</li>`).join('')}</ul>
      <div class="tip"><b>💡 Tip:</b> ${m.tip}</div>
      <button class="btn teal block" id="next">${S.mi<S.deck.length-1?'Next message →':'On to round 2 →'}</button>`;
  }
  return `<section class="fade">${hud()}<span class="tag">Round 1 · Message ${S.mi+1} of ${S.deck.length}</span>
    <div class="progress"><i style="width:${S.mi/S.deck.length*100}%"></i></div>
    <h2>Legit or scam?</h2>${phone(m,m.body)}</section><section class="card fade" id="ans">${bottom}</section>`;},
intro2(){return `<section class="card hero fade"><div class="blob"></div><span class="pill">Round 2</span><h1>Find the red flags</h1>
  <p>All three of these are scams. Tap every part of the message that gives it away, then press <b>Check</b>. Careful: tapping innocent parts costs points.</p></section>
  <button class="btn primary block" id="go2">Start round 2 →</button>`;},
round2(){
  const m=S.find[S.fi];
  const body=m.segs.map((s,i)=>{
    let c='seg';
    if(S.checked){ if(s[1]&&S.taps.has(i))c+=' hit'; else if(s[1])c+=' miss'; else if(S.taps.has(i))c+=' false'; }
    else if(S.taps.has(i)) c+=' on';
    return `<span class="${c}" data-s="${i}">${esc(s[0])}</span>`;}).join('');
  const nFlags=m.segs.filter(s=>s[1]).length;
  let bottom;
  if(!S.checked){
    bottom=`<p class="muted small">Tapped: ${S.taps.size}. This message has <b>${nFlags}</b> red flags.</p>
      <button class="btn primary block" id="check" ${S.taps.size?'':'disabled'}>Check →</button>`;
  } else {
    const hit=m.segs.filter((s,i)=>s[1]&&S.taps.has(i)).length, wrong=[...S.taps].filter(i=>!m.segs[i][1]).length;
    bottom=`<div class="verdict ${hit===nFlags&&!wrong?'ok':'no'}">You found ${hit} of ${nFlags} red flags${wrong?` and tapped ${wrong} innocent ${wrong>1?'parts':'part'}`:''}.</div>
      <div class="legend"><span><i style="background:#D5F2E1;box-shadow:0 0 0 2px var(--good)"></i>Found</span><span><i style="background:#FFF1C9;box-shadow:0 0 0 2px var(--sun)"></i>Missed</span><span><i style="background:#FDECEC"></i>Not a red flag</span></div>
      <ul class="flags">${m.segs.filter(s=>s[1]).map(s=>`<li><b>"${esc(s[0].trim())}"</b>: ${s[2]}</li>`).join('')}</ul>
      <button class="btn teal block" id="next2">${S.fi<S.find.length-1?'Next message →':'See results →'}</button>`;
  }
  return `<section class="fade"><span class="tag">Round 2 · ${S.fi+1} of ${S.find.length}</span>
    <div class="progress"><i style="width:${S.fi/S.find.length*100}%"></i></div><h2>Tap the red flags</h2>
    ${phone(m,body)}</section><section class="card fade">${bottom}</section>`;},
results(){
  const acc=Math.round(S.correct/S.deck.length*100), flagPct=Math.round(S.found/Math.max(1,S.totalFlags)*100);
  const shield=Math.max(0,Math.min(100,Math.round(acc*0.6+flagPct*0.4-S.wrongTaps*3)));
  S.shield=shield;
  const level=shield>=85?'Scam Buster 🦸':shield>=65?'Sharp Eye 👀':'Rookie 🐣';
  const b=[
    {i:'🛡️',t:'Untouchable',d:'Lost R0 to scams',on:S.lost===0},
    {i:'🔥',t:'On Fire',d:'Streak of 5 or more',on:S.best>=5},
    {i:'⚖️',t:'Fair Judge',d:'Didn\'t flag any real message as a scam',on:S.falseAlarm===0},
    {i:'🔍',t:'Detective',d:'Found 80%+ of red flags',on:flagPct>=80},
    {i:'🎯',t:'Precise',d:'No innocent taps in round 2',on:S.wrongTaps===0}
  ];
  return `<section class="card hero fade"><div class="blob"></div><div class="blob2"></div><span class="pill">Results</span>
    <h1>${level}</h1><div class="big">${shield}<span style="font-size:1.2rem"> / 100 Scam Shield</span></div>
    <p style="margin-top:10px">${S.name?esc(S.name)+', you':'You'} kept <b>${R(S.saved)}</b> safe and lost <b>${R(S.lost)}</b> to scams.</p></section>
  <section class="card fade"><div class="kpis">
    <div class="kpi"><div class="v">${S.correct}/${S.deck.length}</div><div class="l">Messages judged right</div></div>
    <div class="kpi"><div class="v">${S.missed}</div><div class="l">Scams that got you</div></div>
    <div class="kpi"><div class="v">${S.falseAlarm}</div><div class="l">Real messages you flagged</div></div>
    <div class="kpi"><div class="v">${S.found}/${S.totalFlags}</div><div class="l">Red flags found</div></div></div></section>
  <section class="card fade"><h3>Badges</h3><div class="badges">${b.map(x=>`<div class="badge ${x.on?'':'off'}"><div class="b">${x.i}</div><div class="t">${x.t}</div><div class="d">${x.d}</div></div>`).join('')}</div></section>
  <section class="card fade"><h3>The 4 golden rules</h3><ul class="flags green">
    <li>Never share your PIN, password or OTP. Not with anyone.</li>
    <li>Slow down. Scammers rush you on purpose.</li>
    <li>Check through official channels: the app, or the number on your card.</li>
    <li>If you have to pay to get paid, it's a scam.</li></ul>
    <button class="btn primary block" id="toPost" style="margin-top:8px">Final quiz →</button></section>`;},
summary(){
  const pre=scoreOf(S.pre), post=scoreOf(S.post);
  return `<section class="card fade"><span class="tag">Your learning</span>
  <h2>${post>pre?`You improved by ${post-pre} ${post-pre===1?'answer':'answers'}! 🚀`:post===QUIZ.length?'Perfect score! 🏆':'Nice work!'}</h2>
  <div class="cmp"><span>Before</span><div class="bar"><i style="width:${pre/QUIZ.length*100}%;background:var(--muted)"></i></div><b>${pre}/${QUIZ.length}</b></div>
  <div class="cmp"><span>After</span><div class="bar"><i style="width:${post/QUIZ.length*100}%;background:var(--violet)"></i></div><b>${post}/${QUIZ.length}</b></div></section>
  <section class="card fade"><h3>The answers</h3>${QUIZ.map((q,i)=>`<p><b>${i+1}. ${q.q}</b><br>${S.post[i]===q.a?'✅':'❌'} ${q.o[q.a]}</p>`).join('')}</section>
  <div class="row"><button class="btn primary" id="again">Play again</button><button class="btn ghost" id="toDash">Facilitator view</button></div>`;},
dash(){
  const runs=loadRuns(), n=runs.length;
  const avg=f=>n?runs.reduce((a,r)=>a+f(r),0)/n:0;
  const pre=avg(r=>r.pre)/QUIZ.length*100, post=avg(r=>r.post)/QUIZ.length*100;
  // most-missed messages
  const miss={}; runs.forEach(r=>(r.wrong||[]).forEach(t=>miss[t]=(miss[t]||0)+1));
  const top=Object.entries(miss).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return `<section class="card fade"><span class="tag">Facilitator view · prototype</span><h2>Scam Spotter impact</h2>
  <p class="muted small">${API?'Results from every device that played through the server.':'Plays saved on this device only. A real version would combine results across a class or school.'}</p>
  ${!n?'<div class="tip">No plays recorded yet. Finish a game to see results here.</div>':`<div class="kpis">
    <div class="kpi"><div class="v">${n}</div><div class="l">Completed plays</div></div>
    <div class="kpi"><div class="v">${Math.round(pre)}% → ${Math.round(post)}%</div><div class="l">Avg quiz score, before → after</div></div>
    <div class="kpi"><div class="v">${Math.round(avg(r=>r.acc))}%</div><div class="l">Avg message accuracy</div></div>
    <div class="kpi"><div class="v">${avg(r=>r.missed).toFixed(1)}</div><div class="l">Avg scams fallen for</div></div>
    <div class="kpi"><div class="v">${avg(r=>r.falseAlarm).toFixed(1)}</div><div class="l">Avg real messages flagged</div></div>
    <div class="kpi"><div class="v">${Math.round(avg(r=>r.shield))}</div><div class="l">Avg Scam Shield</div></div></div>`}</section>
  ${n?`<section class="card fade"><h3>Most-missed messages</h3>
    ${top.length?`<table><thead><tr><th>Message</th><th>Times wrong</th></tr></thead><tbody>${top.map(t=>`<tr><td>${esc(t[0])}</td><td>${t[1]}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">Nobody got any wrong. Impressive!</p>'}
    <p class="muted small" style="margin-top:10px">Use this to choose what to discuss in class.</p></section>
  <section class="card fade"><h3>Recent plays</h3><table><thead><tr><th>Name</th><th>Quiz</th><th>Accuracy</th><th>Shield</th></tr></thead><tbody>
    ${runs.slice(-10).reverse().map(r=>`<tr><td>${esc(r.name||'—')}</td><td>${r.pre} → ${r.post}</td><td>${r.acc}%</td><td>${r.shield}</td></tr>`).join('')}</tbody></table></section>`:''}
  <div class="row"><button class="btn primary" id="again">${n?'New player':'Start a game'}</button>${n?'<button class="btn ghost" id="clear">Clear data</button>':''}</div>`;}
};


/* ---------- storage + facilitator login ----------
   Served by server.py  -> results go to the shared database; login is checked on the server.
   Opened any other way -> offline demo: results stay in this browser, demo login below. */
const GAME_ID='scam-spotter';
const DEMO_USER='admin', DEMO_PASS='p4ssw0rd'; // offline demo only; the server has its own users
let API=false, AUTH=false, ME='', loginErr='', REMOTE=[], dashMsg='';
const _localLoad=loadRuns, _localSave=saveRun;
function _localClear(){ try{ localStorage.removeItem(KEY); }catch(e){} }
async function api(path,opt){
  const r=await fetch(path,Object.assign({credentials:'same-origin',headers:{'Content-Type':'application/json'}},opt||{}));
  let j=null; try{ j=await r.json(); }catch(e){}
  if(!r.ok){ const err=new Error((j&&j.error)||r.statusText); err.status=r.status; throw err; }
  return j;
}
loadRuns=function(){ return API?REMOTE:_localLoad(); };
const OUTBOX='moneymoves_outbox_v1';
function onServerOrigin(){ try{ return localStorage.getItem('moneymoves_server_origin')===location.origin; }catch(e){ return false; } }
function queueOut(r){ try{ const q=JSON.parse(localStorage.getItem(OUTBOX)||'[]'); q.push({game:GAME_ID,name:r.name||'',data:r}); localStorage.setItem(OUTBOX,JSON.stringify(q)); }catch(e){} }
async function flushOutbox(){
  let q=[]; try{ q=JSON.parse(localStorage.getItem(OUTBOX)||'[]'); }catch(e){}
  if(!q.length) return; const keep=[];
  for(const it of q){ try{ await api('/api/runs',{method:'POST',body:JSON.stringify(it)}); }catch(e){ keep.push(it); } }
  try{ localStorage.setItem(OUTBOX,JSON.stringify(keep)); }catch(e){}
}
saveRun=function(r){
  if(!API){ _localSave(r); if(onServerOrigin()) queueOut(r); return; }   // offline on our server: upload later
  api('/api/runs',{method:'POST',body:JSON.stringify({game:GAME_ID,name:r.name||'',data:r})})
    .catch(()=>{ _localSave(r); queueOut(r); });
};
async function refreshRuns(){
  if(!API||!AUTH) return;
  try{ const j=await api('/api/runs?game='+GAME_ID); REMOTE=j.runs.map(x=>Object.assign({},x.data,{name:x.name})); dashMsg=''; }
  catch(e){ if(e.status===401){ AUTH=false; loginErr='Your session ended. Please log in again.'; } else dashMsg='Could not load results from the server.'; }
}
function clearAllRuns(){
  if(!API){ _localClear(); render(); return; }
  api('/api/runs?game='+GAME_ID,{method:'DELETE'}).then(()=>{ REMOTE=[]; render(); })
    .catch(e=>{ dashMsg='Could not clear results: '+e.message; render(); });
}
(async()=>{
  try{
    const ctl=new AbortController(); const tm=setTimeout(()=>ctl.abort(),2500);
    const r=await fetch('/api/health',{signal:ctl.signal,credentials:'same-origin'}); clearTimeout(tm);
    const j=await r.json(); API=!!(j&&j.app==='moneymoves');
  }catch(e){ API=false; }
  if(API){ try{ localStorage.setItem('moneymoves_server_origin',location.origin); }catch(e){} flushOutbox(); try{ const me=await api('/api/me'); AUTH=true; ME=me.username; await refreshRuns(); }catch(e){} if(S.screen==='dash') render(); }
})();
const _dashView=V.dash;
V.dash=function(){
  if(!AUTH) return `<section class="card fade" style="max-width:420px;margin:0 auto">
    <span class="tag">Facilitator view</span><h2>Log in</h2>
    <p class="muted small">For teachers and programme staff only.${API?'':' <b>Offline demo mode.</b>'}</p>
    <form id="loginForm" autocomplete="off">
      <label class="small" style="font-weight:800" for="lu">Username</label>
      <input type="text" id="lu" autocapitalize="off" spellcheck="false" style="margin:4px 0 12px">
      <label class="small" style="font-weight:800" for="lp">Password</label>
      <input type="password" id="lp" style="margin:4px 0 12px;width:100%;padding:12px 14px;border-radius:12px;border:2px solid var(--line);font:inherit;font-weight:700">
      ${loginErr?`<div class="warn" style="margin:0 0 12px">${loginErr}</div>`:''}
      <button class="btn teal block" type="submit">Log in →</button>
    </form>
    <p style="text-align:center;margin-top:12px"><button class="linkbtn" id="loginBack">← Back to the game</button></p>
  </section>`;
  const banner = API
    ? `<div class="tip small" style="margin:0 0 12px">🟢 Connected to the Choko server · signed in as <b>${esc(ME)}</b> · results from every device. <a href="/api/runs.csv?game=${GAME_ID}">Download CSV</a></div>`
    : (onServerOrigin()
        ? `<div class="warn small" style="margin:0 0 12px">📴 You're offline. Showing plays from this device. New results will upload when the server is reachable again.</div>`
        : `<div class="warn small" style="margin:0 0 12px">Offline demo mode: showing plays from this device only. Run server.py to collect results from every device.</div>`);
  return banner + (dashMsg?`<div class="warn" style="margin:0 0 12px">${esc(dashMsg)}</div>`:'') + _dashView()
    + `<p style="text-align:center;margin-top:12px"><button class="linkbtn" id="logout">Log out</button></p>`;
};
app.addEventListener('submit',async e=>{
  if(e.target.id!=='loginForm') return;
  e.preventDefault();
  const u=(document.getElementById('lu').value||'').trim(), p=document.getElementById('lp').value||'';
  if(API){
    try{ const j=await api('/api/login',{method:'POST',body:JSON.stringify({username:u,password:p})}); AUTH=true; ME=j.username; loginErr=''; await refreshRuns(); }
    catch(err){ loginErr = err.status===429 ? 'Too many attempts. Wait 5 minutes and try again.' : 'Wrong username or password.'; }
  } else {
    if(u===DEMO_USER && p===DEMO_PASS){ AUTH=true; ME=u; loginErr=''; } else loginErr='Wrong username or password.';
  }
  render(); if(!AUTH){ const el=document.getElementById('lp'); el&&el.focus(); }
});
app.addEventListener('click',e=>{
  const t=e.target.closest('button'); if(!t) return;
  if(t.id==='logout'){ if(API) api('/api/logout',{method:'POST'}).catch(()=>{}); AUTH=false; ME=''; REMOTE=[]; loginErr=''; render(); }
  if(t.id==='loginBack'){ loginErr=''; S.screen='home'; render(); }
  if(t.id==='toDash' && API && AUTH) refreshRuns().then(()=>{ if(S.screen==='dash') render(); });
});
document.getElementById('dashLink').addEventListener('click',()=>{ if(API&&AUTH) refreshRuns().then(()=>{ if(S.screen==='dash') render(); }); });

function render(){ clearInterval(tick); const v=(S.screen==='prequiz'||S.screen==='postquiz')?'quiz':S.screen; app.innerHTML=V[v](); window.scrollTo({top:0,behavior:'smooth'}); afterRender(); startTick(); }
/* Hard: 15 seconds per message. Running out of time counts as falling for it. */
function startTick(){
  if(S.screen!=='round1'||S.answer!==null||!DC().timer||document.querySelector('.flh-modal,.fln-modal')) return;
  let left=DC().timer; const bar=$('#tbar'), lab=$('#tleft');
  tick=setInterval(()=>{ left--; if(lab) lab.textContent=left+'s'; if(bar) bar.style.width=(left/DC().timer*100)+'%';
    if(left<=0){ clearInterval(tick); const m=S.deck[S.mi]; const b=document.querySelector(`[data-a="${m.scam?0:1}"]`); if(b) b.click(); } },1000);
}

/* ---------- Choko health bar, credit score and lenders ----------
   You start with R2,000 pocket money. Scams take it; scams that steal your PIN or OTP also hurt your credit
   (criminals open accounts in your name). Run out and the lenders come knocking. */
/* difficulty, set by the facilitator per group (default easy) */
const DIFFS={
  easy:  {msgs:8,  find:2, pocket:2500, clue:true,  timer:0},
  medium:{msgs:12, find:3, pocket:2000, clue:false, timer:0},
  hard:  {msgs:12, find:3, pocket:1500, clue:false, timer:15}
};
const DC=()=>DIFFS[S.diff]||DIFFS.easy;
let POCKET=2000, tick=null;
function baseHealth(){
  const answered=S.mi+(S.answer!==null?1:0), acc=answered?S.correct/answered:1;
  return Math.max(0,Math.min(100, Math.max(0,S.cash)/POCKET*60 + acc*40));
}
function afterRender(){
  if(typeof FLH==='undefined') return;
  FLH.update(S.fl, baseHealth(), !!S.fl && ['round1','intro2','round2','results'].includes(S.screen));
  if(S.fl && S.lendNeed>0){
    FLH.lend(S.fl, S.lendNeed, {alt:'Ask your family to cover it (no interest, but they\'re not happy)'}).then(r=>{
      if(!r) return;
      const need=S.lendNeed; S.lendNeed=0;
      S.cash += r.type==='alt' ? need : r.amount;
      if(r.type==='alt') S.fl.missed++;
      render();
    });
  }
}
function loseToScam(m){
  if(!S.fl) return;
  S.cash-=m.loss;
  if(/\b(PIN|OTP)\b/.test(m.body)){ S.fl.credit=Math.max(300,S.fl.credit-60); }
  if(S.cash<0) S.lendNeed=Math.ceil(-S.cash);
}
function payDebts(){
  if(!S.fl||!S.fl.debts.length) return;
  FLH.service(S.fl, ()=>Math.max(0,S.cash), n=>{ S.cash-=n; });
}
function go(s){S.screen=s;render();}

app.addEventListener('click',e=>{
  const seg=e.target.closest('.seg');
  if(seg && S.screen==='round2' && !S.checked){ const i=+seg.dataset.s; S.taps.has(i)?S.taps.delete(i):S.taps.add(i); render(); return; }
  const t=e.target.closest('button'); if(!t) return;
  if(t.id==='start'){ S.name=($('#nm').value||'').trim(); S.qi=0; go('prequiz'); return; }
  if(t.dataset.q!==undefined){ const w=S.screen==='prequiz'?'pre':'post'; if(S[w][S.qi]===undefined){S[w][S.qi]=+t.dataset.q; render();} return; }
  if(t.id==='qnext'){
    if(S.qi<QUIZ.length-1){S.qi++;render();return;}
    if(S.screen==='prequiz'){ S.diff=window.FinLitProfile?FinLitProfile.diff('scam-spotter'):'easy'; POCKET=DC().pocket; S.deck=shuffle(MSGS).slice(0,DC().msgs); S.find=FIND.slice(0,DC().find); S.mi=0; S.fl=(typeof FLH!=='undefined')?FLH.wallet(POCKET):null; S.cash=POCKET; go('round1'); }
    else { record(); go('summary'); }
    return;
  }
  if(t.dataset.a!==undefined && S.answer===null){
    const m=S.deck[S.mi]; S.answer=+t.dataset.a;
    const right=S.answer===m.scam;
    if(right){ S.correct++; S.streak++; S.best=Math.max(S.best,S.streak); if(m.scam) S.saved+=m.loss; }
    else { S.streak=0; S.results.push(m.from+': '+(m.scam?'scam missed':'real message flagged')); if(m.scam){S.lost+=m.loss; S.missed++; loseToScam(m);} else S.falseAlarm++; }
    render();
    if(!right){ const a=$('#ans'); a&&a.classList.add('shake'); }
    return;
  }
  if(t.id==='next'){ S.answer=null; payDebts(); if(S.mi<S.deck.length-1){S.mi++; render();} else go('intro2'); return; }
  if(t.id==='go2'){ S.fi=0; S.taps=new Set(); S.checked=false; go('round2'); return; }
  if(t.id==='check'){
    const m=S.find[S.fi]; S.checked=true;
    m.segs.forEach((s,i)=>{ if(s[1]){S.totalFlags++; if(S.taps.has(i)) S.found++;} else if(S.taps.has(i)) S.wrongTaps++; });
    render(); return;
  }
  if(t.id==='next2'){ if(S.fi<S.find.length-1){S.fi++; S.taps=new Set(); S.checked=false; render();} else go('results'); return; }
  if(t.id==='toPost'){ S.qi=0; go('postquiz'); return; }
  if(t.id==='again'){ const n=S.name; fresh(); S.name=n; go('home'); return; }
  if(t.id==='toDash'){ go('dash'); return; }
  if(t.id==='clear'){ clearAllRuns(); return; }
});
function record(){
  saveRun({name:S.name,pre:scoreOf(S.pre),post:scoreOf(S.post),acc:Math.round(S.correct/S.deck.length*100),
    missed:S.missed,falseAlarm:S.falseAlarm,difficulty:S.diff||'easy',shield:S.shield||0,wrong:S.results.slice(),qz:QUIZ.map((q,i)=>({q:q.q,pre:S.pre[i]===q.a,post:S.post[i]===q.a})),at:Date.now(),lost:S.lost,...(typeof FLH!=='undefined'?FLH.summary(S.fl, baseHealth()):{})});
}
/* save / resume (used by finlit-profile.js for the Back button) */
window.FinLitGame={
  where:()=>({prequiz:'Quiz before',round1:'Round 1: messages',intro2:'Round 2: intro',round2:'Round 2: find the clues',results:'Results',postquiz:'Quiz after'}[S.screen]||S.screen),
  inProgress:()=>!['home','summary','dash','login'].includes(S.screen),
  save:()=>Object.assign(JSON.parse(JSON.stringify(Object.assign({},S,{taps:[],find:[]}))),{taps:[...S.taps]}),
  restore:st=>{ S=st; S.taps=new Set(st.taps||[]); S.find=FIND.slice(0,(DIFFS[S.diff]||DIFFS.easy).find); POCKET=(DIFFS[S.diff]||DIFFS.easy).pocket; render(); }
};
$('#dashLink').addEventListener('click',()=>go('dash'));
render();
})();
