/* Choko · bank-match.html (script 2) · © Choko. All rights reserved. */
const GAME_ID='bank-match', R=FL.R, T=(s,...v)=>window.FLT?FLT(s,...v):s;

/* Products unlock by grade: juniors get 4, seniors get all 9 */
const PRODUCTS = {
  transaction:{n:"Transaction account", ic:"💳", fee:60, info:"Your everyday account to get paid and pay. Little or no interest."},
  savings:{n:"Savings account", ic:"🐷", fee:0, info:"Earns some interest. You can take money out any time."},
  notice:{n:"Notice deposit", ic:"⏳", fee:0, info:"Better interest. You must give 32 days' notice to take money out."},
  fixed:{n:"Fixed deposit", ic:"🔒", fee:0, info:"Locked away for a set time for the best interest. Penalty if you break it early."},
  tfsa:{n:"Tax-free savings", ic:"🛡️", fee:0, info:"Growth is tax-free. Up to R36,000 a year. Best for long-term goals."},
  credit:{n:"Credit card", ic:"💳", fee:50, info:"Borrow now, pay later. Interest-free only if you pay it all back each month."},
  overdraft:{n:"Overdraft", ic:"📉", fee:70, info:"A short-term buffer on your account. Expensive if you use it for long."},
  loan:{n:"Personal loan", ic:"📄", fee:69, info:"A fixed amount with fixed instalments. For planned big costs."},
  funeral:{n:"Funeral cover", ic:"🕊️", fee:0, info:"A small monthly premium that pays out quickly for funeral costs."}
};
const BY_LEVEL = {
  junior:["transaction","savings","fixed","credit"],
  middle:["transaction","savings","notice","fixed","credit","overdraft"],
  senior:["transaction","savings","notice","fixed","tfsa","credit","overdraft","loan","funeral"]
};

/* best = right answer, ok = acceptable, gain = reward for best pick (scaled by level), bad = specific penalties */
const EVENTS = [
  {ic:"💼", t:"You got your first pay from a weekend job.", cash:4000, best:"transaction", ok:["savings"], gain:150,
   why:"Pay goes into a transaction account. Then move some into savings straight away."},
  {ic:"💃", t:"You want to save for the matric dance in 10 months.", cash:0, best:"notice", ok:["fixed","savings"], gain:180,
   why:"A notice deposit earns more than ordinary savings, and the 32-day wait stops impulse spending."},
  {ic:"👵", t:"Gogo gives you money and says: \"Don't touch it for 5 years.\"", cash:5000, best:"tfsa", ok:["fixed"], gain:400,
   why:"Long-term money grows tax-free in a tax-free savings account. A fixed deposit is fine too."},
  {ic:"📵", t:"Your phone is stolen. A new one costs money today.", cash:-2500, best:"savings", ok:["credit"], gain:150,
   why:"An emergency fund in savings means no interest. A credit card is OK only if you pay it all back next month."},
  {ic:"👟", t:"You want new sneakers, but you only have a third of the price.", cash:0, best:"savings", ok:[], gain:120,
   bad:{credit:-350,overdraft:-300,loan:-400}, why:"Save up first. Borrowing for wants is how debt traps start."},
  {ic:"🕊️", t:"Your family wants cover in case someone passes away.", cash:0, best:"funeral", ok:[], gain:300,
   why:"Funeral cover pays out fast, so families don't have to run to a loan shark."},
  {ic:"📱", t:"Where should your money sit day to day for airtime, taxis and lunch?", cash:-200, best:"transaction", ok:["savings"], gain:100,
   why:"A transaction account on a cheap fee plan. Always check the monthly fee."},
  {ic:"💰", t:"You have money you won't need for exactly 12 months.", cash:10000, best:"fixed", ok:["notice","tfsa"], gain:800,
   why:"Known time + no need to touch it = fixed deposit for the best interest."},
  {ic:"🎓", t:"Your aunt needs money for a course that will raise her salary.", cash:0, best:"loan", ok:[], gain:500,
   why:"A personal loan with fixed instalments suits a planned investment in yourself."},
  {ic:"⏰", t:"Payday is 3 days away and your account is short for a debit order.", cash:-300, best:"overdraft", ok:["credit"], gain:120,
   why:"A small overdraft for a few days beats a bounced debit order, which hurts your credit score."}
];

let S, W;
function start(level, name){
  const diff=window.FinLitProfile?FinLitProfile.diff(GAME_ID):"easy";
  const L=FL.cfg(level,diff), prods=BY_LEVEL[level];
  W = FL.wallet(level, Math.round(6000*L.scale+2000), diff);
  let deck = EVENTS.filter(e=>prods.includes(e.best)).sort(()=>Math.random()-.5);
  while(deck.length<L.rounds) deck=deck.concat(deck.slice().sort(()=>Math.random()-.5));
  S = {screen:"play", level, diff, name, prods, deck:deck.slice(0,L.rounds), round:0, streak:0, best:0, score:0,
       cards:new Set(), sipho:0, fb:null, need:0, matches:0};
  render();
}

function choose(pid){
  const L=FL.cfg(S.level,S.diff), e=S.deck[S.round], s=L.scale, fee=PRODUCTS[pid].fee*L.fee;
  W.cash += e.cash*s - fee;
  let cls, msg, d;
  if (pid===e.best){
    S.streak++; S.best=Math.max(S.best,S.streak); S.matches++;
    const mult=S.streak>=3?2:1; d=e.gain*s*mult; W.cash+=d; S.score+=10*mult; S.cards.add(pid); cls="good";
    msg=`${T("<b>✅ Great match!</b>")} ${T(e.why)} <b>+${R(d)}</b>${mult>1?` ${T("🔥 Streak bonus ×2!")}`:S.streak===2?` · ${T("One more for a streak bonus!")}`:""}`;
  } else if (e.ok.includes(pid)){
    S.streak=0; d=e.gain*s*0.4; W.cash+=d; S.score+=4; S.cards.add(pid); cls="warn";
    msg=`${T("<b>👍 Not bad.</b>")} ${T("So close: a <b>{0}</b> would have earned {1} more.",T(PRODUCTS[e.best].n),R(e.gain*s*0.6))} ${T(e.why)}`;
  } else {
    S.streak=0; d=((e.bad&&e.bad[pid])||-250)*s*(S.diff==="hard"?1.5:1); W.cash+=d; W.knocks++; cls="bad";
    if (["credit","overdraft","loan"].includes(pid)) W.credit=FL.clamp(W.credit-20,300,850);
    msg=`${T("<b>❌ Costly.</b>")} ${T("That choice cost {0}. Best pick: <b>{1}</b>.",R(-d),T(PRODUCTS[e.best].n))} ${T(e.why)}`;
  }
  if (fee>0) msg+=`<br><span class="muted">${T("💧 Fee leak: {0} in bank fees this month.",R(fee))}</span>`;
  S.sipho += (400+S.round*150)*s;
  const log=FL.serviceDebts(W); if(log.length) msg+=`<br><span class="muted">${log.join("<br>")}</span>`;
  S.fb={cls,msg}; S.round++;
  S.need = W.cash<0 ? Math.ceil(-W.cash) : 0;
  render();
}

function next(){ S.fb=null; if(S.round>=S.deck.length) finish(); else render(); }

function finish(){
  const h=FL.health(W), ratio=S.matches/S.deck.length;
  const stars = ratio>=0.7 && h>=60 ? 3 : ratio>=0.4 && h>=40 ? 2 : 1;
  S.screen="end"; S.stars=stars;
  FL.saveRun(GAME_ID,{name:S.name, level:S.level, difficulty:S.diff||"easy", score:S.score, health:h, credit:W.credit, cash:Math.round(W.cash),
    debt:Math.round(W.debts.reduce((a,d)=>a+d.balance,0)), stars, matches:S.matches, rounds:S.deck.length,
    bestStreak:S.best, cards:S.cards.size, usedShark:W.sharkUsed, usedBank:W.bankUsed, date:new Date().toISOString()});
  render();
}

function render(){
  const app=document.getElementById("app");
  if(!S || S.screen==="home"){
    const best=FL.bestScore(GAME_ID);
    app.innerHTML=`<section class="card fade"><span class="tag">Banking · 10 min</span><h1>${T("Bank Match")}</h1>
      <p>${T("Life throws a money moment at you every month. Pick the right <b>bank product</b> to earn more, pay less, and keep your <b>financial health</b> and <b>credit score</b> strong.")}</p>
      <p class="muted">${T("Run out of money and lenders appear: the bank (only if your credit is good) or the mashonisa (always). Choose wisely.")}</p>
      ${best?`<p class="muted">🏅 Your best score: ${best}</p>`:""}
      <input type="text" id="nm" placeholder="Your first name or nickname" aria-label="Your first name or nickname" maxlength="24">
      <h3>${T("Your level")}</h3>${FL.levelPicker(GAME_ID)}</section>`;
    app.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>{ if(window.FinLitTheme) FinLitTheme.set(b.dataset.level); start(b.dataset.level, document.getElementById("nm").value.trim()); });
    if(window.FinLitTheme) app.querySelectorAll("[data-level]").forEach(b=>{ if(b.dataset.level===FinLitTheme.get()) b.style.borderColor="var(--teal)"; });
    return;
  }
  const L=FL.cfg(S.level,S.diff);
  if(S.screen==="end"){
    app.innerHTML=FL.walletHTML(W)+`<section class="card fade"><h1>${T("Year complete!")} ${"⭐".repeat(S.stars)}${"☆".repeat(3-S.stars)}</h1>
      <p>Score <b>${S.score}</b> · Perfect matches ${S.matches}/${S.deck.length} · Best streak ${S.best} · Cards ${S.cards.size}/${S.prods.length}</p>
      <div class="sipho"><span class="ic">🤑</span><p>${T("Meanwhile <b>Spend-it Sipho</b> ended the year owing {0}.",`<b class="down">${R(S.sipho)}</b>`)}</p></div>
      ${W.sharkUsed?`<p class="fb bad">You borrowed from a mashonisa. In real life that debt can follow you for years. Next time, try building an emergency fund first.</p>`:""}
      ${S.cards.size<S.prods.length?`<p class="muted">🔒 ${S.prods.length-S.cards.size} product cards still to collect…</p>`:`<p class="fb good">🏆 Full collection!</p>`}
      <button class="btn primary" id="again">${T("Play again")}</button>${S.level!=="senior"?`<button class="btn" id="up">${T("Try the next level ⬆️")}</button>`:""}<a class="btn ghost" href="index.html" style="text-decoration:none;display:inline-block">${T("All games")}</a></section>`;
    document.getElementById("again").onclick=()=>start(S.level,S.name);
    const up=document.getElementById("up"); if(up) up.onclick=()=>{ const nx=S.level==="junior"?"middle":"senior"; if(window.FinLitTheme) FinLitTheme.set(nx); start(nx,S.name); };
    FL.bind(app,()=>W,render);
    return;
  }
  const e=S.deck[Math.min(S.round,S.deck.length-1)];
  let body;
  if (S.need){ body=""; }
  else if (S.fb){
    body=`<div class="fb ${S.fb.cls} fade">${S.fb.msg}</div><button class="btn primary" id="next">${S.round>=S.deck.length?T("See results"):T("Next month →")}</button>`;
  } else {
    body=`<div class="fl-row" style="align-items:center"><span class="event-ic">${e.ic}</span><h2 style="flex:1">${T(e.t)}</h2></div>
      ${e.cash?`<p class="muted">${e.cash>0?"💰 "+T("Money in"):"💸 "+T("Money out")}: ${R(Math.abs(e.cash*L.scale))}</p>`:""}
      ${L.hints?`<p class="muted">${T("💡 Is this a need, a want, or a long-term goal? Tap a card.")}</p>`:""}
      <div class="prods">${S.prods.map(p=>`<button class="prod" data-p="${p}"><span class="ic">${PRODUCTS[p].ic}</span> <b>${T(PRODUCTS[p].n)}</b>
        <small>${L.hints?T(PRODUCTS[p].info)+" ":""}${PRODUCTS[p].fee?T("Fee {0}",R(PRODUCTS[p].fee*L.fee)):T("No fee")}</small></button>`).join("")}</div>`;
  }
  app.innerHTML = FL.walletHTML(W) + (S.need?FL.offersHTML(W,S.need):"") +
    `<section class="card"><span class="tag">${T("Month {0} of {1}",Math.min(S.round+(S.fb?0:1),S.deck.length),S.deck.length)}</span><span class="tag">${L.label} · ${T(FL.DIFF[S.diff||"easy"].label)}</span>${S.streak>=2?`<span class="tag">🔥 Streak ${S.streak}</span>`:""}
    ${body}</section>
    <section class="card"><div class="fl-lbl">${T("Product cards")}</div><div class="cards">${S.prods.map(p=>`<span class="${S.cards.has(p)?"got":""}">${PRODUCTS[p].ic} ${T(PRODUCTS[p].n)}</span>`).join("")}</div>
    <div class="sipho" style="margin-top:8px"><span class="ic">🤑</span><p class="muted">${T("Rival: <b>Spend-it Sipho</b> owes {0} and counting…",R(S.sipho))}</p></div></section>`;
  app.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>choose(b.dataset.p));
  const n=document.getElementById("next"); if(n) n.onclick=next;
  FL.bind(app,()=>W,render,()=>{ S.need=0; });
}
/* save / resume (used by finlit-profile.js for the Back button) */
window.FinLitGame={
  where:()=>S?"Round "+Math.min(S.round+1,S.deck.length):"",
  inProgress:()=>!!S && S.screen==="play",
  save:()=>({S:Object.assign({},S,{cards:[...S.cards]}), W}),
  restore:st=>{ S=st.S; S.cards=new Set(st.S.cards||[]); W=st.W; render(); }
};
render();
