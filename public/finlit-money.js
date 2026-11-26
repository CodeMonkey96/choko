/* Choko shared money engine
   Financial health bar, credit score and lenders (bank vs mashonisa), used by every game that includes this file.
   Also: grade levels, saving results to the Choko server (with offline outbox), and small UI helpers. */
(function(){
const FL = {};

/* ---------- grade levels: difficulty ---------- */
FL.LEVELS = {
  junior:{label:"Grade 4–7", short:"Junior", rounds:6,  scale:0.1, hints:true,  fee:0.5, vol:0.6, credit:650, bankRate:0.03,  sharkRate:0.30},
  middle:{label:"Grade 8–9", short:"Middle", rounds:9,  scale:0.4, hints:true,  fee:1,   vol:1,   credit:620, bankRate:0.025, sharkRate:0.30},
  senior:{label:"Grade 10–12", short:"Senior", rounds:12, scale:1, hints:false, fee:1.2, vol:1.3, credit:600, bankRate:0.02,  sharkRate:0.30}
};

/* ---------- difficulty: set by the facilitator per group, separate from age ---------- */
FL.DIFF = {
  easy:  {label:"Easy",   rounds:6,  hints:true,  fee:0.5, vol:0.6, credit:670, bankRate:0.03,  sharkRate:0.25},
  medium:{label:"Medium", rounds:9,  hints:true,  fee:1,   vol:1,   credit:630, bankRate:0.025, sharkRate:0.30},
  hard:  {label:"Hard",   rounds:12, hints:false, fee:1.3, vol:1.4, credit:590, bankRate:0.02,  sharkRate:0.35}
};
/* age group decides amounts and content; difficulty decides rounds, hints, fees, swings and lenders */
FL.cfg = (age, diff) => { const A=FL.LEVELS[age]||FL.LEVELS.middle, D=FL.DIFF[diff]||FL.DIFF.easy;
  return Object.assign({}, A, D, {age, diff:FL.DIFF[diff]?diff:"easy", label:A.label, diffLabel:D.label}); };

const T=(s,...v)=>window.FLT?FLT(s,...v):s;
FL.R = n => (n<0?"−":"") + "R" + Math.abs(Math.round(n)).toLocaleString("en-ZA");
FL.clamp = (v,a,b) => Math.max(a, Math.min(b, v));
FL.esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- wallet ---------- */
FL.wallet = (level, startCash, diff) => ({level, diff:diff||"easy", cash:startCash, start:startCash, credit:FL.cfg(level,diff).credit,
  debts:[], health:60, missed:0, knocks:0, sharkUsed:false, bankUsed:false});

/* Health = net worth vs start + credit score − loan-shark debt − missed payments − costly decisions (knocks) */
FL.health = (w, extraAssets=0) => {
  const debt = w.debts.reduce((s,d)=>s+d.balance,0);
  const net = w.cash + extraAssets - debt;
  const netScore = FL.clamp(net / w.start * 50, 0, 60);
  const creditScore = FL.clamp((w.credit-300)/550*30, 0, 30);
  const shark = w.debts.some(d=>d.shark) ? 15 : 0;
  w.health = Math.round(FL.clamp(netScore + creditScore + 10 - shark - w.missed*5 - (w.knocks||0)*4, 0, 100));
  return w.health;
};

/* Each round: interest accrues and an instalment is due */
FL.serviceDebts = w => {
  const R = FL.R, log = [];
  w.debts.forEach(d=>{
    // banks charge interest on what you still owe; the mashonisa charges a flat rate on what you first borrowed
    const interest = d.shark ? d.principal*d.rate : d.balance*d.rate; d.balance += interest;
    const due = Math.min(d.balance, d.instalment);
    if (w.cash >= due){
      w.cash -= due; d.balance -= due;
      if (!d.shark) w.credit = FL.clamp(w.credit+8, 300, 850);
      log.push(`${d.lender}: paid ${R(due)} (of which ${R(interest)} was interest).`);
    } else {
      w.missed++;
      if (d.shark){ const pen=d.principal*0.10; d.balance+=pen;
        log.push(`⚠️ You missed the mashonisa. ${R(pen)} penalty added, and they want your bank card as "security".`); }
      else { w.credit = FL.clamp(w.credit-45, 300, 850); log.push(`⚠️ You missed a bank instalment. Credit score −45.`); }
    }
  });
  w.debts = w.debts.filter(d=>d.balance>1);
  return log;
};

FL.offers = (w, need) => {
  const L = FL.cfg(w.level, w.diff), amt = Math.ceil(Math.max(need, w.start*0.2)/10)*10, list = [];
  if (w.credit>=580 && w.health>=35)
    list.push({lender:"🏦 Bank loan", shark:false, amount:amt, rate:L.bankRate, instalment:amt/6+amt*L.bankRate,
      note:`${(L.bankRate*100).toFixed(1)}% interest a month, paid back over 6 rounds. The bank checks your credit score first. Paying on time builds your credit.`});
  else
    list.push({lender:"🏦 Bank loan", declined:true, amount:amt,
      note:`Declined. Your credit score (${w.credit}) or financial health is too low. Banks check that you can afford to pay it back.`});
  list.push({lender:"🦈 Mashonisa (loan shark)", shark:true, amount:amt, rate:L.sharkRate, instalment:amt*0.5,
    note:`Cash right now, no questions. ${L.sharkRate*100}% of the loan added EVERY round. Never builds your credit, and missing a payment gets ugly.`});
  return list;
};

FL.borrow = (w, o) => {
  w.cash += o.amount;
  w.debts.push({lender:o.lender, shark:o.shark, balance:o.amount, principal:o.amount, rate:o.rate, instalment:o.instalment});
  if (o.shark) w.sharkUsed = true; else { w.bankUsed = true; w.credit = FL.clamp(w.credit-10, 300, 850); }
};

FL.repayAll = w => {
  for (const d of w.debts){ const p=Math.min(w.cash,d.balance); w.cash-=p; d.balance-=p; if(!d.shark && d.balance<1) w.credit=FL.clamp(w.credit+20,300,850); }
  w.debts = w.debts.filter(d=>d.balance>1);
};

FL.cutBack = w => { w.cash = Math.max(w.cash,0); w.missed++; };

/* ---------- UI pieces ---------- */
FL.walletHTML = (w, extraAssets=0, extraLabel="") => {
  const R=FL.R, h=FL.health(w, extraAssets);
  const col = h>=70?"var(--good)":h>=40?"var(--sun)":"var(--coral)";
  const mood = h>=70?"💪 "+T("Strong"):h>=40?"😐 "+T("Shaky"):"🚨 "+T("In trouble");
  const cc = w.credit>=670?"var(--good)":w.credit>=580?"var(--sun)":"var(--coral)";
  const debt = w.debts.reduce((s,d)=>s+d.balance,0);
  return `<section class="card fl-wallet">
    <div class="fl-row">
      <div class="fl-stat"><div class="fl-lbl">❤️ ${T("Financial health")}</div><div class="fl-big">${h}<small>/100</small> <span class="fl-mood">${mood}</span></div>
        <div class="fl-bar"><i style="width:${h}%;background:${col}"></i></div></div>
      <div class="fl-stat"><div class="fl-lbl">📊 ${T("Credit score")}</div><div class="fl-big" style="color:${cc}">${w.credit}</div>
        <div class="fl-bar"><i style="width:${(w.credit-300)/5.5}%;background:${cc}"></i></div></div>
    </div>
    <div class="fl-row" style="margin-top:10px">
      <div class="fl-stat"><div class="fl-lbl">${T("Cash")}</div><div class="fl-big">${R(w.cash)}</div></div>
      ${extraLabel?`<div class="fl-stat"><div class="fl-lbl">${T(extraLabel)}</div><div class="fl-big">${R(extraAssets)}</div></div>`:""}
      <div class="fl-stat"><div class="fl-lbl">${T("Debt")}</div><div class="fl-big" style="${debt>0?"color:var(--coral)":""}">${R(debt)}</div></div>
    </div>
    ${w.debts.map(d=>`<div class="fl-debt">${d.lender}: you owe ${R(d.balance)} · ${R(d.instalment)} due each round</div>`).join("")}
    ${debt>0?`<button class="btn ghost" data-fl="repay">${T("Pay off debt now")}</button>`:""}
  </section>`;
};

FL.offersHTML = (w, need, extra="") => `<section class="card fl-offer"><h2>💸 ${T("You're short by {0}",FL.R(need))}</h2>
  <p class="muted">${T("Two lenders are knocking…")}</p>
  ${FL.offers(w,need).map((o,i)=>`<div class="fl-lender ${o.shark?"shark":""}">
    <b>${T(o.lender.slice(3))!==o.lender.slice(3)?o.lender.slice(0,3)+T(o.lender.slice(3)):o.lender}</b> · ${FL.R(o.amount)}<p class="muted">${o.note}</p>
    ${o.declined?"":`<button class="btn ${o.shark?"bad":"primary"}" data-fl="borrow" data-i="${i}" data-need="${need}">${T("Borrow")}</button>`}
  </div>`).join("")}
  ${extra}<button class="btn ghost" data-fl="cut">${T("Don't borrow, cut back instead (health drops)")}</button></section>`;

/* Wire wallet/offer buttons. onChange re-renders the game. */
FL.bind = (root, getWallet, onChange, onBorrow) => {
  root.querySelectorAll("[data-fl]").forEach(b=>b.onclick=()=>{
    const w=getWallet(), a=b.dataset.fl;
    if (a==="repay") FL.repayAll(w);
    if (a==="cut") FL.cutBack(w);
    if (a==="borrow"){ const o=FL.offers(w,+b.dataset.need)[+b.dataset.i]; FL.borrow(w,o);
      FL.toast(o.shark?"🦈 The mashonisa smiles…":"🏦 Loan approved. Pay on time to build your credit!"); }
    if (onBorrow && (a==="borrow"||a==="cut")) onBorrow();
    onChange();
  });
};

FL.toast = msg => {
  let t=document.getElementById("fl-toast");
  if(!t){ t=document.createElement("div"); t.id="fl-toast"; document.body.appendChild(t); }
  t.textContent=msg; t.classList.add("show"); clearTimeout(FL._tt); FL._tt=setTimeout(()=>t.classList.remove("show"),2400);
};

FL.levelPicker = (game) => { const d=(window.FinLitProfile&&game)?FinLitProfile.diff(game):"easy", D=FL.DIFF[d];
  return `<div class="fl-levels">${Object.entries(FL.LEVELS).map(([k,v])=>
  `<button class="choice" data-level="${k}"><b>${v.label} · ${D.label}</b><span class="sub">${D.rounds} rounds · ${D.hints?"hints on":"no hints"} · set by your facilitator</span></button>`).join("")}</div>`; };

/* ---------- saving results (same server + offline outbox as the other Choko games) ---------- */
const OUTBOX='moneymoves_outbox_v1';
function onServerOrigin(){ try{ return localStorage.getItem('moneymoves_server_origin')===location.origin; }catch(e){ return false; } }
function queueOut(item){ try{ const q=JSON.parse(localStorage.getItem(OUTBOX)||'[]'); q.push(item); localStorage.setItem(OUTBOX,JSON.stringify(q)); }catch(e){} }
FL.saveRun = (game, run) => {
  const item = {game, name:run.name||'', data:run};
  try{ const k='finlit_runs_'+game, a=JSON.parse(localStorage.getItem(k)||'[]'); a.push(run); localStorage.setItem(k,JSON.stringify(a)); }catch(e){}
  if(window.ChokoRuns){ window.ChokoRuns.finish(game, run); return; }   // the Run outbox (choko-runs.js) sends it
  fetch('/api/runs',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(item)})
    .then(r=>{ if(!r.ok) throw 0; }).catch(()=>{ if(onServerOrigin()) queueOut(item); });
};
FL.bestScore = game => { try{ return Math.max(0,...JSON.parse(localStorage.getItem('finlit_runs_'+game)||'[]').map(r=>r.score||0)); }catch(e){ return 0; } };

window.FL = FL;
})();
