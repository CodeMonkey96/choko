/* Choko · data-airtime-budget.html (script 2) · © Choko. All rights reserved. */
(function(){
let ALLOWANCE = 700, GOAL = 300, WEEKS = 4, TAXI = 50, LUNCH = 40, HINTS = true;
/* difficulty, set by the facilitator per group (default easy) */
const DIFFS = {
  easy:  {ALLOWANCE:800, GOAL:250, TAXI:45, LUNCH:35, HINTS:true},
  medium:{ALLOWANCE:700, GOAL:300, TAXI:50, LUNCH:40, HINTS:true},
  hard:  {ALLOWANCE:650, GOAL:350, TAXI:55, LUNCH:45, HINTS:false}
};
function applyDiff(d){
  const c=DIFFS[d]||DIFFS.easy; ({ALLOWANCE,GOAL,TAXI,LUNCH,HINTS}=c);
  if(S){ S.diff=DIFFS[d]?d:'easy'; if(S.screen==='home'||S.screen==='prequiz'){ const each=ALLOWANCE/5; Object.keys(S.jars).forEach(k=>S.jars[k]=each); } }
}
const JARS = [
  {k:'transport', n:'Taxi',     ic:'🚕', c:'#3BA7FF', hint:'Taxi to school: about R50 a week'},
  {k:'data',      n:'Data',     ic:'📶', c:'#7B61FF', hint:'Data & airtime for the month'},
  {k:'food',      n:'Food',     ic:'🍔', c:'#FF6B4A', hint:'School lunch: about R40 a week'},
  {k:'savings',   n:'Savings',  ic:'🎯', c:'#13A35B', hint:'School trip goal: R'+GOAL},
  {k:'fun',       n:'Fun',      ic:'🎉', c:'#FFC93C', hint:'Hanging out, treats, extras'}
];
const DATA_PLANS = [
  {id:'monthly', t:'Monthly bundle: 4GB for R169', sub:'Pay once in week 1 · ≈ R42 per GB', first:169, weekly:0, happy:0},
  {id:'weekly',  t:'Weekly bundle: 1GB for R59',  sub:'Pay every week · R59 per GB (R236 for the month)', first:59, weekly:59, happy:0},
  {id:'daily',   t:'Daily bundles: 100MB for R10', sub:'About R70 a week · ≈ R100 per GB, and you often run short', first:70, weekly:70, happy:-4},
  {id:'airtime', t:'No bundle, just load airtime', sub:'Out-of-bundle rates · roughly R500 per GB, burns fast', first:120, weekly:120, happy:-8}
];
const QUIZ = [
  {q:'Which way of buying data usually costs the least per GB?', o:['Out-of-bundle airtime','Small daily bundles','A bigger monthly bundle','They all cost the same'], a:2},
  {q:'An SMS says you won R5,000 but you must send R50 airtime first. What is it?', o:['A lucky break','A scam','A bank promotion','A competition entry fee'], a:1},
  {q:'What is an emergency fund?', o:['Money for shopping sales','Money set aside for surprises like a broken phone','A loan from a friend','Your monthly data budget'], a:1},
  {q:'You save R30 every week for 10 weeks. How much do you have?', o:['R130','R300','R3,000','R40'], a:1},
  {q:'"Buy now, pay later" means…', o:['The item is free','You are borrowing and must pay it back','The shop gives you a discount','You pay less in total'], a:1}
];

/* ---------- events ---------- */
const EVENTS = {
  mall:{ic:'🎬', tag:'Social', title:'Mall plans', text:'Your friends are going to the mall on Saturday: movie, food and arcade.', tip:'Fun belongs in a budget. When you plan for it, you can enjoy it without stress.', ch:[
    {t:'Go all in', s:'Movie, food and arcade: R150', run:()=>{spend('fun',150); mood(15); return 'Best day ever… and R150 is gone.';}},
    {t:'Just the movie', s:'R60', smart:1, run:()=>{spend('fun',60); mood(10); return 'You had fun and kept R90 in your pocket.';}},
    {t:'Suggest soccer at the park instead', s:'Free', smart:1, run:()=>{mood(6); return 'Free fun still counts. Not everyone came, but your money stayed put.';}} ]},
  scam:{ic:'📱', tag:'Scam alert', title:'"Congrats! You WON R5,000!"', text:'An SMS says you won R5,000. To claim it, send R50 airtime to the number.', tip:'If you have to pay to receive a prize, it\'s a scam. Real prizes never ask for money first.', ch:[
    {t:'Send the R50 airtime', s:'Worth a try?', run:()=>{spend('data',50); mood(-8); return 'No prize ever came. It was a scam, and your R50 is gone.';}},
    {t:'Ignore and delete it', s:'', smart:1, run:()=>{F.scam=1; return 'Good call. That number was a scammer.';}},
    {t:'Warn your group chat', s:'', smart:1, run:()=>{F.scam=1; mood(3); return 'Hero move. Two friends had received the same SMS.';}} ]},
  taxi:{ic:'🚕', tag:'Prices', title:'Taxi fares went up', text:'Fares are up R2 a trip. That\'s an extra R20 this week.', tip:'Prices go up over time (that\'s inflation). Leaving a little buffer in each jar helps.', ch:[
    {t:'Pay the extra R20', s:'', run:()=>{spend('transport',20); return 'Paid. Your taxi jar took the knock.';}},
    {t:'Walk on dry days', s:'Saves the R20, but you\'re tired', smart:1, run:()=>{mood(-5); return 'Long walks, but your money stayed in the jar.';}} ]},
  gogo:{ic:'🎁', tag:'Income', title:'Birthday money from Gogo', text:'Gogo sends you R100 for your birthday!', tip:'Unexpected money is a great chance to boost savings. Splitting it lets you enjoy some and save some.', ch:[
    {t:'Spend it all on fun', s:'+R100 fun', run:()=>{add('fun',100); mood(8); return 'Treat yourself! Your fun jar is happy.';}},
    {t:'Split it 50/50', s:'+R50 fun, +R50 savings', smart:1, run:()=>{add('fun',50); add('savings',50); mood(5); return 'Best of both. The trip just got closer.';}},
    {t:'Save it all', s:'+R100 savings', smart:1, run:()=>{add('savings',100); mood(2); return 'Big jump towards the school trip!';}} ]},
  borrow:{ic:'🤝', tag:'Friends', title:'Your cousin needs a loan', text:'Your cousin asks to borrow R80 "until month-end".', tip:'Only lend money you can afford not to get back.', ch:[
    {t:'Lend R80', s:'', run:()=>{spend('fun',80); add('fun',40); return 'At month-end your cousin paid back only R40. Lesson learnt.';}},
    {t:'Lend R40, what you can spare', s:'', smart:1, run:()=>{spend('fun',40); add('fun',40); mood(3); return 'Your cousin paid it back. Fair and safe.';}},
    {t:'Say no, kindly', s:'', run:()=>{mood(-3); return 'Awkward for a day, but your budget is safe.';}} ]},
  bnpl:{ic:'👟', tag:'Credit', title:'Sneakers: buy now, pay later', text:'The sneakers you want are R600. The shop offers "R0 today, then R40 a week for 4 months" (that\'s R640 in total).', tip:'"Buy now, pay later" is borrowing. Check the total you\'ll pay and whether future-you can afford the instalments.', ch:[
    {t:'Sign up, get them today', s:'R40 a week from your fun jar', run:()=>{F.bnpl=1; mood(15); return 'Fresh kicks! But R40 leaves your fun jar every week from now on, and you\'ll still owe money after this month.';}},
    {t:'Save up for them instead', s:'', smart:1, run:()=>{mood(-2); return 'Not today, but no debt follows you around.';}},
    {t:'Skip them', s:'', smart:1, run:()=>{mood(-4); return 'Your old sneakers will do for now.';}} ]},
  crack:{ic:'📵', tag:'Emergency', title:'Cracked phone screen', text:'You dropped your phone and the screen cracked.', tip:'An emergency fund is money set aside for surprises like this. Even R10 a week adds up.', ch:[
    {t:'Fix it at the mall: R200', s:'', run:()=>{spend('fun',200); mood(2); return 'Good as new, but R200 hurts.';}},
    {t:'Local repair shop: R120', s:'Shop around', smart:1, run:()=>{spend('fun',120); mood(2); return 'Fixed for less. Shopping around saved you R80.';}},
    {t:'Live with the crack', s:'Free', run:()=>{mood(-6); return 'It works… mostly. You squint a lot.';}} ]},
  job:{ic:'🧽', tag:'Earn', title:'Side hustle: washing cars', text:'A neighbour offers R120 to wash three cars on Saturday.', tip:'Earning more is the other half of budgeting. Small hustles add up.', ch:[
    {t:'Take the job, save the money', s:'+R120 savings', smart:1, run:()=>{add('savings',120); mood(-2); return 'Tired arms, fuller savings jar!';}},
    {t:'Take the job, spend the money', s:'+R120 fun', run:()=>{add('fun',120); mood(4); return 'Hard work, and money to enjoy.';}},
    {t:'Skip it and rest', s:'', run:()=>{mood(3); return 'A chilled Saturday.';}} ]},
  stream:{ic:'📺', tag:'Data', title:'Data running low', text:'You binged a series and your data is almost finished. It\'s only Wednesday.', tip:'Out-of-bundle rates cost far more than bundles. Free Wi-Fi at school or the library is your friend.', ch:[
    {t:'Buy a small top-up: 250MB for R29', s:'', run:()=>{spend('data',29); return 'Back online, R29 poorer.';}},
    {t:'Use free Wi-Fi at school or the library', s:'Free', smart:1, run:()=>{F.wifi=1; mood(-2); return 'A bit of planning, zero cost.';}},
    {t:'Keep streaming on airtime', s:'Out of bundle', run:()=>{spend('data',60); mood(2); return 'Out-of-bundle rates ate R60 in two episodes!';}} ]},
  tuck:{ic:'🍫', tag:'Habits', title:'New snacks at the tuck shop', text:'The tuck shop has new snacks. Buying every day adds R50 this week.', tip:'Small daily spends add up. R10 a day is about R200 a month.', ch:[
    {t:'Treat yourself every day', s:'R50', run:()=>{spend('food',50); mood(5); return 'Delicious. Your food jar is feeling it.';}},
    {t:'Just once this week', s:'R10', smart:1, run:()=>{spend('food',10); mood(2); return 'A treat, without the damage.';}},
    {t:'Pack snacks from home', s:'Free', smart:1, run:()=>{return 'Smart. Home snacks cost you nothing.';}} ]},
  stokvel:{ic:'👥', tag:'Saving', title:'Friends start a savings club', text:'Your friends start a mini-stokvel: everyone puts in R30 a week and you keep each other on track.', tip:'Saving with others (like a stokvel) keeps you accountable.', ch:[
    {t:'Join: R30 a week from fun into savings', s:'', smart:1, run:()=>{F.stokvel=1; mood(4); return 'You\'re in! From now on R30 a week moves from your fun jar into savings.';}},
    {t:'Not now', s:'', run:()=>{return 'Maybe next time.';}} ]},
  ponzi:{ic:'📈', tag:'Scam alert', title:'"Double your money in a week!"', text:'A guy on TikTok says: "Invest R100 today, get R200 next week. Guaranteed!"', tip:'"Guaranteed" quick doubling is a red flag. Real investments grow slowly and carry risk.', ch:[
    {t:'Invest R100', s:'', run:()=>{spend('fun',100); mood(-6); return 'His account vanished, and so did your R100.';}},
    {t:'Report and block him', s:'', smart:1, run:()=>{F.scam=1; return 'Spotted it! That was a scam.';}} ]}
};
const MUST = ['scam','stream','bnpl'];
const OTHERS = ['mall','taxi','gogo','borrow','crack','job','tuck','stokvel','ponzi'];

/* ---------- state ---------- */
let S, F;
function fresh(){
  S = {screen:'home', name:'', pre:[], post:[], qi:0, picked:null, jars:{transport:140,data:140,food:140,savings:140,fun:140},
       happy:60, week:1, step:'costs', events:[], ei:0, plan:null, outcome:null, raided:0, owed:0, smart:0, choices:0, notes:[], fl:null, lendNeed:0};
  F = {scam:0,bnpl:0,stokvel:0,wifi:0};
}
fresh();
applyDiff(window.FinLitProfile?FinLitProfile.diff("budget-month"):"easy");
const $ = s=>document.querySelector(s);
const app = $('#app');
const R = n => 'R'+Math.round(n).toLocaleString('en-ZA');
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function mood(d){S.happy=Math.max(0,Math.min(100,S.happy+d));}
function add(k,a){S.jars[k]+=a;}
function spend(k,amt){
  let need = amt;
  const take = j=>{const t=Math.min(S.jars[j],need); S.jars[j]-=t; need-=t; return t;};
  take(k);
  if(need<=0) return;
  const order = ['fun','food','data','transport'].filter(j=>j!==k);
  for(const j of order){ if(need<=0) break; const t=take(j); if(t>0) S.notes.push(`Your ${label(k)} jar ran dry, so ${R(t)} came out of ${label(j)}.`); }
  if(need>0 && k!=='savings'){ const t=take('savings'); if(t>0){S.raided+=t; S.notes.push(`Ouch, ${R(t)} came out of your savings to cover ${label(k)}.`);} }
  if(need>0){
    if(S.fl){ S.lendNeed+=need; return; }   // the lender pop-up opens after this screen draws
    S.owed+=need; mood(-10); S.notes.push(`You ran out of money and had to borrow ${R(need)} from a friend.`);
  }
}
function label(k){return JARS.find(j=>j.k===k).n.toLowerCase();}

/* ---------- storage (local, best-effort) ---------- */
const KEY='moneymoves_runs_v1';
function loadRuns(){try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return [];}}
function saveRun(r){try{const a=loadRuns();a.push(r);localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}}
function clearRuns(){try{localStorage.removeItem(KEY);}catch(e){}}

/* ---------- views ---------- */
function jarsHTML(){
  const max = Math.max(250,...Object.values(S.jars));
  return `<div class="jars">${JARS.map(j=>`<div class="jar" id="jar-${j.k}"><div class="fill" style="background:${j.c};height:${Math.min(100,S.jars[j.k]/max*100)}%"></div><div class="ic">${j.ic}</div><div class="nm">${j.n}</div><div class="amt">${R(S.jars[j.k])}</div></div>`).join('')}</div>
  <div class="meters">
    <div class="meter"><div class="lbl"><span>🎯 Trip goal</span><span>${R(S.jars.savings)} / ${R(GOAL)}</span></div><div class="bar"><i style="width:${Math.min(100,S.jars.savings/GOAL*100)}%;background:var(--good)"></i></div></div>
    <div class="meter"><div class="lbl"><span>😊 Happiness</span><span>${S.happy}</span></div><div class="bar"><i style="width:${S.happy}%;background:${S.happy>=50?'var(--sun)':'var(--coral)'}"></i></div></div>
  </div>`;
}
function notesHTML(){ if(!S.notes.length) return ''; const h=S.notes.map(n=>`<div class="warn">${n}</div>`).join(''); S.notes=[]; return h; }

const V = {
home(){
  return `<section class="card hero fade"><div class="blob"></div><div class="blob2"></div>
    <span class="pill">${({easy:'Easy',medium:'Medium',hard:'Hard'})[S.diff||'easy']} · 10 minutes</span>
    <h1>Budget</h1>
    <p>You get <b>${R(ALLOWANCE)}</b> for the month. Can you get through 4 weeks of taxis, data, lunch and life,<br>and still save <b>${R(GOAL)}</b> for the school trip?</p>
  </section>
  <section class="card fade">
    <h3>What's your name?</h3>
    <input type="text" id="nm" placeholder="e.g. Lerato" maxlength="24" value="${esc(S.name)}">
    <p class="muted small" style="margin-top:10px">First a 5-question warm-up quiz, then the game, then the same quiz again to see what you've learnt.</p>
    <button class="btn primary block" id="start">Let's go →</button>
  </section>`;
},
quiz(){
  const which=S.screen==='prequiz'?'pre':'post';
  return FLQuiz.html({which, quiz:QUIZ, qi:S.qi, answers:S[which]});
},
setup(){
  const tot = Object.values(S.jars).reduce((a,b)=>a+b,0);
  const left = ALLOWANCE - tot;
  return `<section class="card fade">
    <span class="tag">Plan your month</span>
    <h2>Split your ${R(ALLOWANCE)} into jars</h2>
    <p class="muted">R500 pocket money + R200 from helping at your aunt's spaza. Every rand needs a job.</p>
    ${JARS.map(j=>`<div class="alloc">
      <div class="ic">${j.ic}</div>
      <div><b>${j.n}</b><div class="hint">${j.hint}</div>
        <input type="range" min="0" max="${ALLOWANCE}" step="10" value="${S.jars[j.k]}" data-r="${j.k}"></div>
      <div class="stepper"><button data-m="${j.k}" aria-label="less">−</button><span>${R(S.jars[j.k])}</span><button data-p="${j.k}" aria-label="more">+</button></div>
    </div>`).join('')}
    <div class="total ${left===0?'ok':'no'}"><span>${left===0?'✓ Every rand has a job':left>0?'Still to allocate':'Over budget by'}</span><span>${left===0?R(ALLOWANCE):R(Math.abs(left))}</span></div>
    ${HINTS?'':'<!--'}<div class="tip"><b>Hint:</b> Taxi is about ${R(TAXI*WEEKS)} and lunch about ${R(LUNCH*WEEKS)} for the month. Life will throw surprises at you too.</div>${HINTS?'':'-->'}
    <button class="btn primary block" id="plan" ${left!==0?'disabled':''}>Start week 1 →</button>
  </section>`;
},
week(){
  let body='';
  if(S.step==='data'){
    body = `<span class="tag">Week 1 · Data plan</span><h2>How will you buy data this month?</h2>
      <p class="muted">You need about 1GB a week for school groups, music and WhatsApp.</p>
      ${DATA_PLANS.map(p=>`<button class="choice" data-plan="${p.id}">${p.t}<span class="sub">${p.sub}</span></button>`).join('')}`;
  } else if(S.step==='costs'){
    const items=[['🚕 Taxi to school',TAXI],['🍔 School lunch',LUNCH]];
    const plan=DATA_PLANS.find(p=>p.id===S.plan);
    if(S.week>1 && plan && plan.weekly) items.push(['📶 '+(plan.id==='weekly'?'Weekly data bundle':plan.id==='daily'?'Daily data bundles':'Airtime for data'),plan.weekly]);
    if(F.bnpl) items.push(['👟 Sneaker instalment',40]);
    if(F.stokvel) items.push(['👥 Stokvel (moves to savings)',30]);
    body = `<span class="tag">Week ${S.week} of ${WEEKS}</span><h2>This week's regular costs</h2>
      <ul class="costs">${items.map(i=>`<li><span>${i[0]}</span><span>${R(i[1])}</span></li>`).join('')}</ul>
      <button class="btn teal block" id="pay">Pay & continue →</button>`;
  } else if(S.step==='event'){
    const e=EVENTS[S.events[S.ei]];
    if(!S.outcome){
      body = `<div class="row" style="align-items:center;gap:14px"><div class="event-ic">${e.ic}</div><div><span class="tag">Week ${S.week} · ${e.tag}</span><h2 style="margin-top:6px">${e.title}</h2></div></div>
        <p>${e.text}</p>${e.ch.map((c,i)=>`<button class="choice" data-c="${i}">${c.t}${c.s?`<span class="sub">${c.s}</span>`:''}</button>`).join('')}`;
    } else {
      body = `<div class="row" style="align-items:center;gap:14px"><div class="event-ic">${e.ic}</div><div><span class="tag">Week ${S.week} · ${e.tag}</span><h2 style="margin-top:6px">${e.title}</h2></div></div>
        <div class="outcome"><b>What happened:</b> ${S.outcome}</div>
        <div class="tip"><b>💡 Money tip:</b> ${e.tip}</div>
        <button class="btn teal block" id="enext">Continue →</button>`;
    }
  }
  return `<section class="card fade">${jarsHTML()}</section>${notesHTML()}<section class="card fade">${body}</section>`;
},
results(){
  const b = badges();
  const got = b.filter(x=>x.on).length;
  const score = Math.min(100, Math.round(Math.min(S.jars.savings/GOAL,1)*50 + S.happy*0.2 + got*5));
  S.score=score;
  const reached = S.jars.savings>=GOAL;
  return `<section class="card hero fade"><div class="blob"></div><div class="blob2"></div>
    <span class="pill">Month complete</span>
    <h1>${reached?'Trip booked! 🎉':'So close…'}</h1>
    <p>${reached?`${S.name||'You'} saved ${R(S.jars.savings)} and made the school trip.`:`You saved ${R(S.jars.savings)} of ${R(GOAL)}. Try a different plan next time!`}</p>
    <div class="big">${score}<span style="font-size:1.2rem"> / 100 Money Score</span></div>
  </section>
  <section class="card fade">${jarsHTML()}
    ${S.raided?`<div class="warn">You dipped into savings ${R(S.raided)} to cover other jars.</div>`:''}
    ${S.owed?`<div class="warn">You ended the month owing a friend ${R(S.owed)}.</div>`:''}
    ${F.bnpl?`<div class="warn">You'll still owe instalments on the sneakers for months after this one (R640 in total).</div>`:''}
  </section>
  <section class="card fade"><h3>Badges (${got}/${b.length})</h3>
    <div class="badges">${b.map(x=>`<div class="badge ${x.on?'':'off'}"><div class="b">${x.i}</div><div class="t">${x.t}</div><div class="d">${x.d}</div></div>`).join('')}</div>
  </section>
  <section class="card fade"><h3>One last thing</h3><p>Take the 5-question quiz again to see how much you've learnt.</p>
    <button class="btn primary block" id="toPost">Final quiz →</button></section>`;
},
summary(){
  const pre = scoreOf(S.pre), post = scoreOf(S.post);
  return `<section class="card fade">
    <span class="tag">Your learning</span>
    <h2>${post>pre?`You improved by ${post-pre} ${post-pre===1?'answer':'answers'}! 🚀`:post===QUIZ.length?'Perfect score! 🏆':'Nice work!'}</h2>
    <div class="cmp"><span>Before</span><div class="bar"><i style="width:${pre/QUIZ.length*100}%;background:var(--muted)"></i></div><b>${pre}/${QUIZ.length}</b></div>
    <div class="cmp"><span>After</span><div class="bar"><i style="width:${post/QUIZ.length*100}%;background:var(--teal)"></i></div><b>${post}/${QUIZ.length}</b></div>
  </section>
  <section class="card fade"><h3>The answers</h3>
    ${QUIZ.map((q,i)=>`<p><b>${i+1}. ${q.q}</b><br>${S.post[i]===q.a?'✅':'❌'} ${q.o[q.a]}</p>`).join('')}
  </section>
  <div class="row"><button class="btn primary" id="again">Play again</button><button class="btn ghost" id="toDash">Facilitator view</button></div>`;
},
dash(){
  const runs = loadRuns();
  const n = runs.length;
  const avg = f=> n? runs.reduce((a,r)=>a+f(r),0)/n : 0;
  const pct = f=> n? Math.round(runs.filter(f).length/n*100) : 0;
  const pre = avg(r=>r.pre)/QUIZ.length*100, post = avg(r=>r.post)/QUIZ.length*100;
  const qStats = QUIZ.map((q,i)=>({q:q.q, pre:pct(r=>r.preA&&r.preA[i]===q.a), post:pct(r=>r.postA&&r.postA[i]===q.a)}));
  return `<section class="card fade">
    <span class="tag">Facilitator view · prototype</span>
    <h2>Impact dashboard</h2>
    <p class="muted small">${API?'Results from every device that played through the server.':'Plays saved on this device only. In a real product this would roll up a whole class, school or programme for impact reporting.'}</p>
    ${n===0?'<div class="tip">No plays recorded yet. Finish a game to see results here.</div>':`
    <div class="kpis">
      <div class="kpi"><div class="v">${n}</div><div class="l">Completed plays</div></div>
      <div class="kpi"><div class="v">${Math.round(pre)}% → ${Math.round(post)}%</div><div class="l">Avg quiz score, before → after</div></div>
      <div class="kpi"><div class="v">${pct(r=>r.goal)}%</div><div class="l">Reached savings goal</div></div>
      <div class="kpi"><div class="v">${pct(r=>r.plan==='monthly')}%</div><div class="l">Chose cheapest data per GB</div></div>
      <div class="kpi"><div class="v">${pct(r=>r.scam)}%</div><div class="l">Spotted a scam</div></div>
      <div class="kpi"><div class="v">${pct(r=>!r.bnpl)}%</div><div class="l">Avoided buy-now-pay-later</div></div>
    </div>`}
  </section>
  ${n?`<section class="card fade"><h3>Correct answers by question</h3>
    ${qStats.map((s,i)=>`<p class="small" style="margin:12px 0 4px"><b>Q${i+1}.</b> ${s.q}</p>
      <div class="cmp"><span>Before</span><div class="bar"><i style="width:${s.pre}%;background:var(--muted)"></i></div><b>${s.pre}%</b></div>
      <div class="cmp"><span>After</span><div class="bar"><i style="width:${s.post}%;background:var(--teal)"></i></div><b>${s.post}%</b></div>`).join('')}
  </section>
  <section class="card fade"><h3>Recent plays</h3>
    <table><thead><tr><th>Name</th><th>Quiz</th><th>Saved</th><th>Score</th></tr></thead><tbody>
    ${runs.slice(-10).reverse().map(r=>`<tr><td>${esc(r.name||'—')}</td><td>${r.pre} → ${r.post}</td><td>${R(r.saved)}</td><td>${r.score}</td></tr>`).join('')}
    </tbody></table></section>`:''}
  <div class="row"><button class="btn primary" id="again">${n?'New player':'Start a game'}</button>${n?'<button class="btn ghost" id="clear">Clear data</button>':''}</div>`;
}
};

function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function scoreOf(arr){return arr.reduce((a,v,i)=>a+(v===QUIZ[i].a?1:0),0);}
function badges(){
  return [
    {i:'🎯', t:'Goal Getter', d:'Saved '+R(GOAL)+' for the trip', on:S.jars.savings>=GOAL},
    {i:'📶', t:'Data Smart', d:'Picked the cheapest data per GB', on:S.plan==='monthly'},
    {i:'🕵️', t:'Scam Spotter', d:'Didn\'t fall for a scam', on:!!F.scam},
    {i:'🛡️', t:'Debt Dodger', d:'Skipped buy-now-pay-later', on:!F.bnpl},
    {i:'🔒', t:'Savings Safe', d:'Never raided savings', on:S.raided===0},
    {i:'😊', t:'Living Well', d:'Kept happiness at 50+', on:S.happy>=50}
  ];
}


/* ---------- storage + facilitator login ----------
   Served by server.py  -> results go to the shared database; login is checked on the server.
   Opened any other way -> offline demo: results stay in this browser, demo login below. */
const GAME_ID='budget-month';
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

function render(){
  const v = S.screen==='prequiz'||S.screen==='postquiz' ? 'quiz' : S.screen;
  app.innerHTML = V[v]();
  window.scrollTo({top:0,behavior:'smooth'});
  afterRender();
}

/* ---------- Choko health bar, credit score and lenders ---------- */
function baseHealth(){
  return Math.max(0,Math.min(100, Math.min(S.jars.savings/GOAL,1)*50 + S.happy*0.3 + 20 - S.owed/ALLOWANCE*60 - S.raided/ALLOWANCE*40));
}
function afterRender(){
  if(typeof FLH==='undefined') return;
  FLH.update(S.fl, baseHealth(), !!S.fl && (S.screen==='week'||S.screen==='results'));
  if(S.fl && S.lendNeed>0 && S.screen==='week'){
    FLH.lend(S.fl, S.lendNeed, {alt:'Borrow from a friend instead (no interest, but you owe them and it strains the friendship)'}).then(r=>{
      if(!r) return;
      const need=S.lendNeed; S.lendNeed=0;
      if(r.type==='alt'){ S.owed+=need; mood(-10); S.notes.push(`You borrowed ${R(need)} from a friend.`); }
      else { const extra=r.amount-need; if(extra>0) S.jars.fun+=extra;
        S.notes.push(r.type==='bank'?`🏦 The bank lent you ${R(r.amount)}. Pay it back on time to build your credit score.`:`🦈 A mashonisa lent you ${R(r.amount)}. 30% of it gets added every week until it's paid.`); }
      render();
    });
  }
}
function payDebts(){
  if(!S.fl || !S.fl.debts.length) return;
  const order=['fun','food','data','transport','savings'];
  const avail=()=>order.reduce((a,k)=>a+Math.max(0,S.jars[k]),0);
  const pay=n=>{ for(const k of order){ const t=Math.min(Math.max(0,S.jars[k]),n); S.jars[k]-=t; n-=t; if(n<=0) break; } };
  FLH.service(S.fl, avail, pay).forEach(l=>S.notes.push(l));
}
function go(s){S.screen=s;render();}

/* ---------- flow ---------- */
function startWeek(){
  S.step = (S.week===1) ? 'data' : 'costs';
  render();
}
function payCosts(){
  if(S.week>1) payDebts();
  spend('transport',TAXI); spend('food',LUNCH);
  const plan=DATA_PLANS.find(p=>p.id===S.plan);
  if(S.week>1 && plan.weekly){ spend('data',plan.weekly); mood(plan.happy/2); }
  if(F.bnpl) spend('fun',40);
  if(F.stokvel){ const t=Math.min(30,S.jars.fun); S.jars.fun-=t; S.jars.savings+=t; if(t<30) S.notes.push('Your fun jar couldn\'t cover the full stokvel payment this week.'); }
  S.step='event'; S.outcome=null; render();
}
function nextEvent(){
  S.outcome=null;
  const perWeek=2;
  if(S.ei % perWeek === perWeek-1){
    S.ei++;
    if(S.week>=WEEKS){ finish(); return; }
    S.week++; S.step='costs'; render(); return;
  }
  S.ei++; render();
}
function finish(){ if(S.lendNeed>0){ S.owed+=S.lendNeed; S.notes.push(`You ended the month ${R(S.lendNeed)} short and had to borrow it from a friend.`); S.lendNeed=0; } S.screen='results'; render(); }
function record(){
  saveRun({name:S.name, pre:scoreOf(S.pre), post:scoreOf(S.post), preA:S.pre.slice(), postA:S.post.slice(),
    qz:QUIZ.map((q,i)=>({q:q.q,pre:S.pre[i]===q.a,post:S.post[i]===q.a})), saved:S.jars.savings, goal:S.jars.savings>=GOAL, difficulty:S.diff||'easy', plan:S.plan, scam:!!F.scam, bnpl:!!F.bnpl, score:S.score||0, at:Date.now(), ...(typeof FLH!=='undefined'?FLH.summary(S.fl, baseHealth()):{})});
}

app.addEventListener('click',e=>{
  const t=e.target.closest('button'); if(!t) return;
  if(t.id==='start'){ S.name=($('#nm').value||'').trim(); applyDiff(window.FinLitProfile?FinLitProfile.diff('budget-month'):'easy'); S.qi=0; go('prequiz'); return; }
  if(t.dataset.q!==undefined){
    const which=S.screen==='prequiz'?'pre':'post';
    if(S[which][S.qi]===undefined){ S[which][S.qi]=+t.dataset.q; render(); }
    return;
  }
  if(t.id==='qnext'){
    if(S.qi<QUIZ.length-1){ S.qi++; render(); return; }
    if(S.screen==='prequiz'){ go('setup'); } else { record(); go('summary'); }
    return;
  }
  if(t.dataset.m){ const k=t.dataset.m; S.jars[k]=Math.max(0,S.jars[k]-10); render(); return; }
  if(t.dataset.p){ const k=t.dataset.p; S.jars[k]=Math.min(ALLOWANCE,S.jars[k]+10); render(); return; }
  if(t.id==='plan'){
    S.events = shuffle(MUST.concat(shuffle(OTHERS).slice(0,WEEKS*2-MUST.length)));
    S.ei=0; S.week=1; S.fl=(typeof FLH!=='undefined')?FLH.wallet(ALLOWANCE):null; go('week'); startWeek(); return;
  }
  if(t.dataset.plan){
    S.plan=t.dataset.plan; const p=DATA_PLANS.find(x=>x.id===S.plan);
    spend('data',p.first); mood(p.happy);
    if(S.plan==='monthly') S.notes.push('Paid R169 once. That covers your data for the whole month.');
    S.step='costs'; render(); return;
  }
  if(t.id==='pay'){ payCosts(); return; }
  if(t.dataset.c!==undefined && !S.outcome){
    const e=EVENTS[S.events[S.ei]]; const c=e.ch[+t.dataset.c];
    S.choices++; if(c.smart) S.smart++;
    S.outcome=c.run(); render(); return;
  }
  if(t.id==='enext'){ nextEvent(); return; }
  if(t.id==='toPost'){ S.qi=0; go('postquiz'); return; }
  if(t.id==='again'){ const n=S.name; fresh(); S.name=n; go('home'); return; }
  if(t.id==='toDash'){ go('dash'); return; }
  if(t.id==='clear'){ clearAllRuns(); return; }
});
app.addEventListener('input',e=>{
  const k=e.target.dataset && e.target.dataset.r; if(!k) return;
  S.jars[k]=+e.target.value;
  // update only the numbers to keep the slider usable while dragging
  const row=e.target.closest('.alloc'); row.querySelector('.stepper span').textContent=R(S.jars[k]);
  const tot=Object.values(S.jars).reduce((a,b)=>a+b,0), left=ALLOWANCE-tot;
  const el=app.querySelector('.total'); el.className='total '+(left===0?'ok':'no');
  el.innerHTML=`<span>${left===0?'✓ Every rand has a job':left>0?'Still to allocate':'Over budget by'}</span><span>${left===0?R(ALLOWANCE):R(Math.abs(left))}</span>`;
  $('#plan').disabled = left!==0;
});
/* save / resume (used by finlit-profile.js for the Back button) */
window.FinLitGame={
  where:()=>S.screen==='week'?'Week '+S.week:({prequiz:'Quiz before',setup:'Choosing a plan',postquiz:'Quiz after'}[S.screen]||S.screen),
  inProgress:()=>!['home','summary','dash','login'].includes(S.screen),
  save:()=>({S:JSON.parse(JSON.stringify(S)), F:JSON.parse(JSON.stringify(F))}),
  restore:st=>{ S=st.S; F=st.F; const sc=S.screen; S.screen='x'; applyDiff(S.diff||'easy'); S.screen=sc; render(); },
  onDifficulty:d=>{ if(S.screen==='home'){ applyDiff(d); render(); } }
};
$('#dashLink').addEventListener('click',()=>go('dash'));
render();
})();
