/* Choko · jse-climb.html (script 2) · © Choko. All rights reserved. */
const GAME_ID='jse-climb', R=FL.R, T=(s,...v)=>window.FLT?FLT(s,...v):s;

/* Fictional companies, so nobody mistakes the game for real share tips */
const COMPANIES = [
  {id:"MINE", n:"Highveld Platinum", sector:"Mining",   price:120, vol:0.18, div:0.04},
  {id:"SHOP", n:"Kasi Mart Retail",  sector:"Retail",   price:85,  vol:0.10, div:0.03},
  {id:"TEL",  n:"Ubuntu Mobile",     sector:"Telecoms", price:60,  vol:0.09, div:0.05},
  {id:"BANK", n:"Rand Trust Bank",   sector:"Banking",  price:150, vol:0.11, div:0.05},
  {id:"SUN",  n:"Karoo Solar",       sector:"Energy",   price:40,  vol:0.22, div:0.00},
  {id:"FOOD", n:"Limpopo Farms",     sector:"Food",     price:70,  vol:0.08, div:0.03}
];
const CRASH = {t:"Market crash: panic selling around the world", fx:{Mining:-.20,Retail:-.15,Telecoms:-.12,Banking:-.18,Energy:-.20,Food:-.10}, hint:"Storm clouds over global markets…"};
const RECOVERY = {t:"Recovery! Investors come back", fx:{Mining:.14,Retail:.13,Telecoms:.10,Banking:.16,Energy:.16,Food:.10}, hint:"Sunshine after the storm?"};
const NEWS = [
  {t:"Load-shedding returns at Stage 6", fx:{Energy:.25,Retail:-.10,Food:-.05}, hint:"Something about electricity…"},
  {t:"Platinum prices hit a 5-year high", fx:{Mining:.25}, hint:"Metal prices are moving…"},
  {t:"Reserve Bank cuts interest rates", fx:{Retail:.10,Banking:-.05,Telecoms:.05}, hint:"Watch the Reserve Bank…"},
  {t:"The rand weakens sharply against the dollar", fx:{Mining:.12,Retail:-.08,Food:.05}, hint:"Currency news is coming…"},
  {t:"Drought hits the northern provinces", fx:{Food:-.20,Retail:-.05}, hint:"The weather matters this year…"},
  {t:"Data prices are cut by the regulator", fx:{Telecoms:-.15}, hint:"Your data bill is in the news…"},
  {t:"Record festive-season spending", fx:{Retail:.15,Banking:.05}, hint:"Shoppers are busy…"},
  {t:"New solar farm contracts awarded", fx:{Energy:.20}, hint:"Government tenders are out…"},
  {t:"A bank is fined for reckless lending", fx:{Banking:-.15}, hint:"A regulator is unhappy…"},
  {t:"A quiet year on the JSE", fx:{}, hint:"Nothing obvious… or is there?"}
];
/* Research desk: what each (made-up) company does and what tends to move it */
const PROFILE = {
  MINE:{about:"Digs platinum out of the ground near Rustenburg and sells it overseas in US dollars.",
        up:["Metal prices rise","The rand gets weaker (its dollars buy more rand)","Markets recover after a crash"],
        down:["Global market crashes","Metal prices fall"]},
  SHOP:{about:"A chain of township supermarkets and spaza wholesalers. Sells everyday groceries and clothes.",
        up:["Shoppers spend more (festive season)","Interest rates are cut, so people have more to spend"],
        down:["Load-shedding closes shops early","Drought pushes food prices up","A weak rand makes imported goods dearer"]},
  TEL:{about:"A mobile network selling airtime, data and phone contracts to millions of customers.",
        up:["Interest rates are cut","People use more data every year"],
        down:["The regulator forces data prices down"]},
  BANK:{about:"A bank that takes deposits, gives home and car loans, and runs cards and accounts.",
        up:["People and businesses borrow and spend more","Markets recover after a crash"],
        down:["Fines for reckless lending","Big market crashes","Interest rate cuts squeeze what it earns on loans"]},
  SUN:{about:"A young company building solar farms in the Karoo. Growing fast, pays no dividend yet.",
        up:["Load-shedding gets worse (more demand for solar)","Government awards solar contracts"],
        down:["Global crashes hit young, risky companies hardest"]},
  FOOD:{about:"Grows maize, citrus and vegetables in Limpopo and sells them here and overseas.",
        up:["A weak rand (exports earn more)","Good rains and harvests"],
        down:["Drought","Load-shedding at packhouses"]}
};
const RESEARCH_FEE = 50;   // Hard: research reports cost money, like real analyst reports
const ROUNDS = {easy:6, medium:8, hard:10};   // years per game, by the facilitator's difficulty
/* Life still happens while you invest: if all your money is in shares, a surprise bill brings the lenders */
const BILLS = [
  {t:"Your phone screen cracks", amt:1}, {t:"School trip deposit is due", amt:1.2}, {t:"Family emergency: Gogo needs help", amt:1.6},
  {t:"Laptop for school breaks", amt:2}
];
const BILL_SIZE = {junior:800, middle:1500, senior:2500};

let S, W;
function start(level, name){
  const diff=window.FinLitProfile?FinLitProfile.diff(GAME_ID):"easy";
  const news=NEWS.slice().sort(()=>Math.random()-.5);
  news.splice(1+Math.floor(Math.random()*(ROUNDS[diff]-3)),0,CRASH,RECOVERY); // a crash always comes, then a recovery
  W = FL.wallet(level, 10000, diff);
  S = {screen:"play", level, diff, name, round:0, rounds:ROUNDS[diff], news,
       cos:COMPANIES.map(c=>({...c,last:c.price})), hold:{}, lerato:{}, sold:[], trades:0, fees:0, fb:null, need:0, panic:0,
       hist:{}, past:[], paid:{}, researched:0, researchSpent:0};
  COMPANIES.forEach(c=>{ S.hist[c.id]=[c.price]; });
  S.cos.forEach(c=>{ S.hold[c.id]=0; S.lerato[c.id]=(10000/6)/c.price; });
  render();
}
const fee = () => Math.round(10*FL.cfg(S.level,S.diff).fee);
const lot = () => ({junior:500, middle:1000, senior:1000})[S.level];
const shares = () => S.cos.reduce((a,c)=>a+S.hold[c.id]*c.price,0);
const lerato = () => S.cos.reduce((a,c)=>a+S.lerato[c.id]*c.price,0);
const sectors = () => S.cos.filter(c=>S.hold[c.id]>0).length;
const debt = () => W.debts.reduce((a,d)=>a+d.balance,0);
const netWorth = () => W.cash+shares()-debt();
const rank = v => v>=16000?"🏆 Fund Manager":v>=12500?"📊 Analyst":"🌱 Rookie";

function buy(id){
  const c=S.cos.find(x=>x.id===id), amt=lot(), f=fee();
  if (W.cash < amt+f){ FL.toast("Not enough cash for that. Sell something, or wait for next year."); return; }
  W.cash-=amt+f; S.fees+=f; S.hold[id]+=amt/c.price; S.trades++;
  if (W.debts.length) FL.toast("⚠️ You're investing borrowed money. If prices fall, you still owe the full loan.");
  render();
}
function sell(id){
  const c=S.cos.find(x=>x.id===id); if(!S.hold[id]) return;
  const f=fee(); W.cash+=S.hold[id]*c.price-f; S.fees+=f; S.trades++;
  const panic=c.price<c.last; if(panic){ S.panic++; W.knocks++; }
  S.sold.push({id, units:S.hold[id], price:c.price, round:S.round, panic});
  S.hold[id]=0; render();
}
/* Sell shares (biggest holding first) to pay a bill instead of borrowing */
function sellToCover(){
  const f=fee();
  for (const c of S.cos.slice().sort((a,b)=>S.hold[b.id]*b.price-S.hold[a.id]*a.price)){
    if (W.cash>=0) break;
    if (!S.hold[c.id]) continue;
    const needUnits=Math.min(S.hold[c.id], (-W.cash+f)/c.price);
    W.cash+=needUnits*c.price-f; S.fees+=f; S.trades++; S.hold[c.id]-=needUnits;
    if (S.hold[c.id]*c.price<1) S.hold[c.id]=0;
  }
  if (W.cash<0){ S.need=Math.ceil(-W.cash); FL.toast("Still short. Borrow or cut back."); }
  else { S.need=0; FL.toast("Shares sold to pay the bill. No debt, but less invested."); if(S.round>=S.rounds){ finish(); return; } }
  render();
}
function advance(){
  const L=FL.cfg(S.level,S.diff), n=S.news[S.round], divs=[];
  S.cos.forEach(c=>{
    c.last=c.price;
    const noise=(Math.random()*2-1)*c.vol*L.vol*0.5;
    c.price=Math.max(5, c.price*(1+0.06+(n.fx[c.sector]||0)*L.vol+noise)); // markets tend to rise over the years
    const d=S.hold[c.id]*c.price*c.div; if(d>0){ S.hold[c.id]+=d/c.price; divs.push(`${c.n} ${R(d)}`); }
    S.lerato[c.id]*=1+c.div;
    if(S.hist){ (S.hist[c.id]=S.hist[c.id]||[]).push(c.price); }
  });
  if(S.past) S.past.push({year:S.round+1, t:n.t, fx:n.fx, moves:Object.fromEntries(S.cos.map(c=>[c.id,(c.price-c.last)/c.last]))});
  let msg=`📰 <b>${T(n.t)}</b>`;
  if (divs.length) msg+=`<br>💰 Dividends reinvested: ${divs.join(", ")}`;
  if (n.t===CRASH.t) msg+= sectors()>=4 ? `<br>🛡️ You held ${sectors()} sectors, which softened the crash. That's diversification.` : `<br>😬 Few sectors means the crash hit you hard. Spread your money out!`;
  if (n.t===RECOVERY.t && S.sold.some(s=>s.panic)) msg+=`<br>📈 Prices bounced back. Shares sold in the crash missed this.`;
  S.sold.filter(s=>s.round===S.round).forEach(s=>{
    const c=S.cos.find(x=>x.id===s.id), diff=(c.price-s.price)*s.units;
    if (diff>0) msg+=`<br>🤔 What if you'd held ${c.n}? You'd have ${R(diff)} more.${s.panic?" Selling when prices drop locks in the loss.":""}`;
  });
  if (S.round>0 && Math.random()<({easy:0.3,medium:0.4,hard:0.55})[S.diff||"easy"]){
    const b=BILLS[Math.floor(Math.random()*BILLS.length)], amt=Math.round(BILL_SIZE[S.level]*b.amt/10)*10;
    W.cash-=amt; msg+=`<br>🧾 <b>Life happens:</b> ${b.t}. That's ${R(amt)}.${W.cash<0?" You don't have enough cash. An emergency fund would have helped!":""}`;
  }
  const log=FL.serviceDebts(W); if(log.length) msg+=`<br><span class="muted">${log.join("<br>")}</span>`;
  S.fb=msg; S.round++;
  S.need = W.cash<0 ? Math.ceil(-W.cash) : 0;
  if (S.round>=S.rounds && !S.need) finish(); else render();
}
function finish(){
  const nw=netWorth(), h=FL.health(W,shares()), beat=nw>lerato();
  S.screen="end";
  const score=Math.max(0,Math.round((nw-10000)/100 + h/2 + (beat?25:0) + sectors()*3 - S.panic*5));
  S.score=score;
  FL.saveRun(GAME_ID,{name:S.name, level:S.level, difficulty:S.diff||"easy", score, health:h, credit:W.credit, nw:Math.round(nw), lerato:Math.round(lerato()),
    beatLerato:beat, researched:S.researched||0, researchSpent:S.researchSpent||0, trades:S.trades, fees:S.fees, sectors:sectors(), panicSells:S.panic, usedShark:W.sharkUsed, usedBank:W.bankUsed,
    rounds:S.rounds, date:new Date().toISOString()});
  render();
}

/* ---------- research desk: deeper on Easy, thinner on Medium, paid and bare on Hard ---------- */
function spark(arr){
  if(!arr||arr.length<2) return `<p class="muted">${T("Price history starts after the first year.")}</p>`;
  const W_=300,H_=90,mx=Math.max(...arr),mn=Math.min(...arr),X=i=>8+(W_-16)*i/(arr.length-1),Y=v=>8+(H_-24)*(1-(v-mn)/((mx-mn)||1));
  return `<svg viewBox="0 0 ${W_} ${H_}" style="width:100%;max-width:420px;height:auto" role="img" aria-label="${T("Price history")}">
    <polyline fill="none" stroke="${arr[arr.length-1]>=arr[0]?"#12A150":"#E5484D"}" stroke-width="3" stroke-linejoin="round" points="${arr.map((v,i)=>X(i)+","+Y(v)).join(" ")}"/>
    ${arr.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="#14213D"/><text x="${X(i)}" y="${H_-2}" font-size="9" text-anchor="middle" fill="#5A6378">${i===0?T("Start"):T("Y{0}",i)}</text>`).join("")}
  </svg><p class="muted" style="font-size:.8rem">${T("Start")} ${R(arr[0])} → ${T("now")} ${R(arr[arr.length-1])}</p>`;
}
function research(id){
  const c=S.cos.find(x=>x.id===id), pr=PROFILE[id], d=S.diff||"easy";
  if(d==="hard" && !(S.paid&&S.paid[id]===S.round)){
    if(W.cash<RESEARCH_FEE){ FL.toast(T("Research costs {0}. You don't have enough cash.",R(RESEARCH_FEE))); return; }
    if(!confirm(T("A research report on {0} costs {1} this year. Buy it?",c.n,R(RESEARCH_FEE)))) return;
    W.cash-=RESEARCH_FEE; S.fees+=0; S.researchSpent=(S.researchSpent||0)+RESEARCH_FEE; S.paid=S.paid||{}; S.paid[id]=S.round;
  }
  S.researched=(S.researched||0)+1;
  const past=(S.past||[]).slice().reverse();
  const own=(S.hold[id]||0)*c.price, risk=c.vol>0.15?T("High"):c.vol>0.1?T("Medium"):T("Low");
  const move=m=>m==null?"":`<b class="${m>=0?"up":"down"}">${m>=0?"▲":"▼"}${d==="easy"?" "+Math.abs(m*100).toFixed(0)+"%":""}</b>`;
  const next=S.news[S.round], nx=next&&next.fx?next.fx[c.sector]||0:0;
  const html=`<div class="rs-ov" role="dialog" aria-modal="true"><div class="rs-box card">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><span class="tag">🔍 ${T("Research desk")} · ${FL.DIFF[d].label}</span><h2 style="margin:6px 0 0">${c.n}</h2><span class="sector">${T(c.sector)}</span></div><button class="btn ghost" id="rsx" aria-label="${T("Close")}">✕</button></div>
    <p>${T(pr.about)}</p>
    ${d!=="hard"?`<div class="rs-facts"><div><small>${T("Price")}</small><b>${R(c.price)}</b></div><div><small>${T("Dividend")}</small><b>${(c.div*100).toFixed(0)}%</b></div><div><small>${T("Risk")}</small><b>${risk}</b></div><div><small>${T("You own")}</small><b>${R(own)}</b></div></div>`
      :`<div class="rs-facts"><div><small>${T("Price")}</small><b>${R(c.price)}</b></div><div><small>${T("You own")}</small><b>${R(own)}</b></div></div>`}
    <h3>📈 ${T("Price history")}</h3>${spark(S.hist&&S.hist[id])}
    ${d==="easy"?`<h3>🧭 ${T("What tends to move it")}</h3><div class="rs-two"><div><b class="up">▲ ${T("Good news for it")}</b><ul>${pr.up.map(x=>`<li>${T(x)}</li>`).join("")}</ul></div><div><b class="down">▼ ${T("Bad news for it")}</b><ul>${pr.down.map(x=>`<li>${T(x)}</li>`).join("")}</ul></div></div>`
      :d==="medium"?`<h3>🧭 ${T("What tends to move it")}</h3><p class="muted">${T(pr.up[0])} ▲ · ${T(pr.down[0])} ▼</p>`:""}
    <h3>📰 ${T("Past news")}</h3>
    ${past.length?`<ul class="rs-news">${past.map(p=>`<li><span class="muted">${T("Year {0}",p.year)}</span> ${FL.esc(T(p.t))} ${d!=="hard"?move(p.moves&&p.moves[id]):""}</li>`).join("")}</ul>
      ${d==="hard"?`<p class="muted" style="font-size:.8rem">${T("On Hard you work out yourself how each headline affected this company.")}</p>`:""}`:`<p class="muted">${T("No news yet. Come back after the first year.")}</p>`}
    ${d==="easy"&&next?`<div class="hint">🔮 ${T("Next headline for this company:")} <b class="${nx>0?"up":nx<0?"down":""}">${nx>0?T("probably good ▲"):nx<0?T("probably bad ▼"):T("probably no big effect")}</b></div>`:""}
    <p class="muted" style="font-size:.78rem">${T("Made-up company for learning. Real research also looks at profits, debt and management, and past prices never promise future ones.")}</p>
    <button class="btn primary" id="rsok">${T("Back to trading")}</button></div></div>`;
  const host=document.createElement("div"); host.innerHTML=html; document.body.appendChild(host);
  const close=()=>{ host.remove(); render(); };
  host.querySelector("#rsx").onclick=close; host.querySelector("#rsok").onclick=close;
  host.querySelector(".rs-ov").onclick=e=>{ if(e.target.classList.contains("rs-ov")) close(); };
}

function render(){
  const app=document.getElementById("app");
  if(!S || S.screen==="home"){
    const best=FL.bestScore(GAME_ID);
    app.innerHTML=`<section class="card fade"><span class="tag">Investing · 12 min</span><h1>${T("JSE Climb")}</h1>
      <p>${T("You get <b>R10,000</b> to invest in six (made-up) South African companies. Each round is one year. News moves prices, dividends pay you, and every trade costs a fee.")}</p>
      <p>${T("Can you beat <b>Lazy Lerato</b>, who just buys a bit of everything and never sells?")}</p>
      <p class="muted">Life still happens while you invest: surprise bills can arrive any year. Your financial health and credit score count too. Borrowing to invest is risky, and loan sharks never sleep.</p>
      ${best?`<p class="muted">🏅 Your best score: ${best}</p>`:""}
      <input type="text" id="nm" placeholder="Your first name or nickname" aria-label="Your first name or nickname" maxlength="24">
      <h3>Your level</h3>${FL.levelPicker(GAME_ID)}</section>`;
    app.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>{ if(window.FinLitTheme) FinLitTheme.set(b.dataset.level); start(b.dataset.level, document.getElementById("nm").value.trim()); });
    if(window.FinLitTheme) app.querySelectorAll("[data-level]").forEach(b=>{ if(b.dataset.level===FinLitTheme.get()) b.style.borderColor="var(--teal)"; });
    return;
  }
  const L=FL.cfg(S.level,S.diff), sv=shares(), nw=netWorth(), lv=lerato();
  if(S.screen==="end"){
    const beat=nw>lv;
    app.innerHTML=FL.walletHTML(W,sv,"Shares")+`<section class="card fade"><h1>${rank(nw)}</h1>
      <div class="race"><div><div class="fl-lbl">You</div><div class="fl-big">${R(nw)}</div></div><div><div class="fl-lbl">😴 Lazy Lerato</div><div class="fl-big">${R(lv)}</div></div></div>
      <p style="margin-top:10px">${beat?"🎉 You beat Lerato! Most players don't.":"Lerato wins. That's the big lesson: spreading your money out and holding usually beats trading a lot."}</p>
      <p>Score <b>${S.score}</b> · Trades ${S.trades} · Fees paid ${R(S.fees)} · Panic sells ${S.panic}</p>
      ${W.sharkUsed?`<p class="fb bad">You borrowed from a mashonisa. Borrowing to invest can wipe you out when markets fall.</p>`:""}
      <button class="btn primary" id="again">Play again</button>${S.level!=="senior"?`<button class="btn" id="up">Try the next level ⬆️</button>`:""}<a class="btn ghost" href="index.html" style="text-decoration:none;display:inline-block">All games</a></section>`;
    document.getElementById("again").onclick=()=>start(S.level,S.name);
    const up=document.getElementById("up"); if(up) up.onclick=()=>{ const nx=S.level==="junior"?"middle":"senior"; if(window.FinLitTheme) FinLitTheme.set(nx); start(nx,S.name); };
    FL.bind(app,()=>W,render);
    return;
  }
  const next=S.news[S.round];
  app.innerHTML = FL.walletHTML(W,sv,"Shares") + (S.need?FL.offersHTML(W,S.need, sv>0?`<button class="btn primary" id="cover">Sell shares to cover it</button>`:""):"") +
    `<section class="card"><span class="tag">${T("Year {0} of {1}",Math.min(S.round+1,S.rounds),S.rounds)}</span><span class="tag">${L.label} · ${FL.DIFF[S.diff||"easy"].label}</span><span class="tag">${rank(nw)}</span><span class="tag">Sectors ${sectors()}/6</span>
    ${S.fb?`<div class="fb fade">${S.fb}</div>`:""}
    ${next?`<div class="hint">🔮 <b>${T("Next headline:")}</b> <span class="lock">${FL.esc(T(next.t))}</span><br><span class="muted">${S.diff==="hard"?"No hints on Hard. Read the market yourself!":T("Hint:")+" <span>"+next.hint+"</span>"}</span></div>`:""}
    <table><tr><th>${T("Company")}</th><th>${T("Price")}</th><th>${T("You own")}</th><th></th></tr>
    ${S.cos.map(c=>{const ch=(c.price-c.last)/c.last*100; return `<tr><td><b>${c.n}</b><br><span class="sector">${c.sector}</span>
      ${L.hints?`<br><span class="muted" style="font-size:.78rem">Dividend ${(c.div*100).toFixed(0)}% · risk ${c.vol>0.15?"high":c.vol>0.1?"medium":"low"}</span>`:""}
      <br><button class="btn ghost rs" data-research="${c.id}">🔍 ${T("Research")}${S.diff==="hard"&&!(S.paid&&S.paid[c.id]===S.round)?` · ${R(RESEARCH_FEE)}`:""}</button></td>
      <td>${R(c.price)}<br>${S.round?`<span class="${ch>=0?"up":"down"}">${ch>=0?"▲":"▼"} ${Math.abs(ch).toFixed(0)}%</span>`:""}</td>
      <td>${R(S.hold[c.id]*c.price)}</td>
      <td><button class="btn primary" data-buy="${c.id}">${T("Buy {0}",R(lot()))}</button>${S.hold[c.id]?`<button class="btn ghost" data-sell="${c.id}">${T("Sell all")}</button>`:""}</td></tr>`}).join("")}
    </table>
    <p class="muted">${T("Each trade costs {0}. 😴 Lazy Lerato is on {1}.",R(fee()),R(lv))}${L.hints?" <span>Tip: owning 4 or more sectors protects you when one sector has bad news.</span>":""}</p>
    <button class="btn primary" id="adv" ${S.need?"disabled":""}>${S.round>=S.rounds?T("See results"):T("Next year →")}</button></section>`;
  app.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>buy(b.dataset.buy));
  app.querySelectorAll("[data-research]").forEach(b=>b.onclick=()=>research(b.dataset.research));
  app.querySelectorAll("[data-sell]").forEach(b=>b.onclick=()=>sell(b.dataset.sell));
  const cov=document.getElementById("cover"); if(cov) cov.onclick=sellToCover;
  const adv=document.getElementById("adv"); if(adv) adv.onclick=()=>{ if(S.round>=S.rounds) finish(); else advance(); };
  FL.bind(app,()=>W,render,()=>{ S.need=0; });
}
/* save / resume (used by finlit-profile.js for the Back button) */
window.FinLitGame={
  where:()=>S?"Year "+Math.min(S.round+1,S.rounds):"",
  inProgress:()=>!!S && S.screen==="play",
  save:()=>({S, W}),
  restore:st=>{ S=st.S; W=st.W; render(); }
};
render();
