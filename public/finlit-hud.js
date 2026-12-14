/* Choko HUD: adds the financial health bar, credit score and lender pop-up to Budget, The Year and Scam Spotter.
   (Bank Match and JSE Climb use finlit-money.js, which builds the same bar into the page.) The wallet (w) lives in the game's own state, so saves and rewinds keep it.

   FLH.wallet(start)                    new wallet for a game (credit 650, no debts)
   FLH.update(w, base, visible)         redraw the bar. base = the game's own 0–100 measure of how well you're doing
   FLH.lend(w, need, {alt})             pop-up: bank / mashonisa / alt option. Resolves {type:'bank'|'shark'|'alt', amount}
   FLH.service(w, available, pay)       each round: interest + instalments. available() = cash the player can use, pay(n) takes it
   FLH.summary(w, base)                 numbers to save with a game result
*/
(function(){
const T=(s,...v)=>window.FLT?FLT(s,...v):s;
const R = n => (n<0?"−":"")+"R"+Math.abs(Math.round(n)).toLocaleString("en-ZA");
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const FLH = {};

const css = `
.flh{position:sticky;top:0;z-index:20;background:rgba(255,246,233,.96);backdrop-filter:blur(6px);padding:8px 56px 10px 0;margin:-4px 0 10px;border-bottom:1px solid #EDE4D3}
.flh[hidden]{display:none}
.flh .row{display:flex;gap:12px;align-items:center}
.flh .st{flex:1;min-width:0}
.flh .lb{display:flex;justify-content:space-between;font-size:.72rem;font-weight:800;color:#6B6880;text-transform:uppercase;letter-spacing:.04em}
.flh .bar{height:10px;background:#F1EADC;border-radius:99px;overflow:hidden;margin-top:3px}
.flh .bar i{display:block;height:100%;border-radius:99px;transition:width .5s,background .5s}
.flh .debt{font-size:.78rem;font-weight:800;color:#E5484D;margin-top:4px}
.flh-modal{position:fixed;inset:0;background:rgba(29,27,47,.55);z-index:70;display:grid;place-items:center;padding:14px}
.flh-box{background:#fff;border-radius:20px;max-width:460px;width:100%;padding:18px;max-height:92vh;overflow:auto;font-family:Nunito,system-ui,sans-serif;color:#1D1B2F}
.flh-box h2{font-family:"Baloo 2",Nunito,sans-serif;margin:0 0 4px;font-size:1.4rem}
.flh-box p{margin:.3em 0}
.flh-l{border:2px solid #EDE4D3;border-radius:14px;padding:12px;margin:10px 0}
.flh-l.shark{border-color:#FF6B4A;background:#FFF3F0}
.flh-l .m{color:#6B6880;font-size:.88rem}
.flh-b{font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;margin-top:8px;cursor:pointer;background:#0E9F8E;color:#fff}
.flh-b.bad{background:#FF6B4A}.flh-b.alt{background:#fff;border:2px solid #EDE4D3;color:#1D1B2F;width:100%}
`;
function ensure(){
  if (document.getElementById("flh")) return;
  (window.ChokoCSS?ChokoCSS.add:(i,c)=>{const s=document.createElement("style");s.textContent=c;document.head.appendChild(s);})("flh-css",css);
  const bar=document.createElement("div"); bar.className="flh"; bar.id="flh"; bar.hidden=true;
  const app=document.getElementById("app");
  app.parentNode.insertBefore(bar, app);
}

FLH.wallet = start => ({start, credit:650, debts:[], missed:0, sharkUsed:false, bankUsed:false, health:60});

const debtOf = w => w.debts.reduce((a,d)=>a+d.balance,0);
FLH.health = (w, base) => {
  const credit=(w.credit-300)/550*30;
  const shark=w.debts.some(d=>d.shark)?15:0;
  const debt=Math.min(20, debtOf(w)/Math.max(1,w.start)*20);
  w.health=Math.round(clamp(clamp(base,0,100)*0.55 + credit + 15 - shark - w.missed*5 - debt, 0, 100));
  return w.health;
};

FLH.update = (w, base, visible=true) => {
  ensure();
  const el=document.getElementById("flh");
  if (!w || !visible){ el.hidden=true; return; }
  const h=FLH.health(w, base), col=h>=70?"#22A06B":h>=40?"#FFC93C":"#FF6B4A";
  const mood=h>=70?"💪 "+T("Strong"):h>=40?"😐 "+T("Shaky"):"🚨 "+T("In trouble");
  const cc=w.credit>=670?"#22A06B":w.credit>=580?"#FFC93C":"#FF6B4A";
  const d=debtOf(w);
  el.hidden=false;
  el.innerHTML=`<div class="row">
    <div class="st"><div class="lb"><span>❤️ ${T("Financial health")}</span><span>${h}/100 ${mood}</span></div><div class="bar"><i data-sv="width:${h}%;background:${col}"></i></div></div>
    <div class="st" data-is="s29"><div class="lb"><span>📊 ${T("Credit")}</span><span data-sv="color:${cc}">${w.credit}</span></div><div class="bar"><i data-sv="width:${(w.credit-300)/5.5}%;background:${cc}"></i></div></div>
  </div>${d>0?`<div class="debt">${w.debts.map(x=>`${x.lender}: owe ${R(x.balance)}`).join(" · ")}</div>`:""}`;
};

FLH.lend = (w, need, opts={}) => new Promise(resolve=>{
  ensure();
  if (document.querySelector(".flh-modal")) return resolve(null);
  const amt=Math.max(opts.min||100, Math.ceil(need/10)*10), rate=0.03, shark=0.30;
  const bankOk=w.credit>=580 && w.health>=35;
  const m=document.createElement("div"); m.className="flh-modal";
  m.innerHTML=`<div class="flh-box" role="dialog" aria-modal="true">
    <h2>💸 ${T("You're short by {0}",R(need))}</h2><p class="m" data-is="s30">${T("Two lenders are knocking…")}</p>
    <div class="flh-l"><b>🏦 ${T("Bank loan")}</b> · ${R(amt)}
      <p class="m">${bankOk?T("{0} interest a month, paid back in 4 parts. The bank checks your credit first. Paying on time raises your credit score.",(rate*100)+"%")
        :T("Declined. Your credit score ({0}) or financial health is too low. Banks check that you can afford it.",w.credit)}</p>
      ${bankOk?`<button class="flh-b" data-t="bank">${T("Borrow from the bank")}</button>`:""}</div>
    <div class="flh-l shark"><b>🦈 ${T("Mashonisa (loan shark)")}</b> · ${R(amt)}
      <p class="m">${T("Cash now, no questions. 30% of the loan added every round. Never helps your credit, and missing a payment gets ugly.")}</p>
      <button class="flh-b bad" data-t="shark">${T("Take the mashonisa's cash")}</button></div>
    ${opts.alt?`<button class="flh-b alt" data-t="alt">${opts.alt}</button>`:""}
  </div>`;
  document.body.appendChild(m);
  m.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{
    const t=b.dataset.t; m.remove();
    if (t==="bank"){ w.debts.push({lender:"🏦 Bank", shark:false, balance:amt, principal:amt, rate, instalment:Math.ceil(amt/4+amt*rate)}); w.bankUsed=true; w.credit=clamp(w.credit-10,300,850); }
    if (t==="shark"){ w.debts.push({lender:"🦈 Mashonisa", shark:true, balance:amt, principal:amt, rate:shark, instalment:Math.ceil(amt*0.5)}); w.sharkUsed=true; }
    resolve({type:t, amount:t==="alt"?0:amt});
  });
});

FLH.service = (w, available, pay) => {
  const log=[];
  w.debts.forEach(d=>{
    const interest = d.shark ? d.principal*d.rate : d.balance*d.rate;
    d.balance += interest;
    const due=Math.min(d.balance, d.instalment);
    if (available() >= due){
      pay(due); d.balance-=due;
      if(!d.shark) w.credit=clamp(w.credit+10,300,850);
      log.push(`${d.lender}: you paid ${R(due)} (${R(interest)} of it was interest).`);
    } else {
      w.missed++;
      if (d.shark){ const pen=d.principal*0.10; d.balance+=pen; log.push(`⚠️ You couldn't pay the mashonisa. ${R(pen)} penalty added, and now they want your bank card as "security".`); }
      else { w.credit=clamp(w.credit-45,300,850); log.push(`⚠️ You missed a bank payment. Your credit score dropped by 45.`); }
    }
  });
  w.debts=w.debts.filter(d=>d.balance>1);
  return log;
};

FLH.summary = (w, base) => w ? ({health:FLH.health(w,base), credit:w.credit, debtLeft:Math.round(debtOf(w)), usedShark:w.sharkUsed, usedBank:w.bankUsed, missedPayments:w.missed}) : {};

window.FLH = FLH;
})();
