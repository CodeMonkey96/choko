/* Choko learning layer, shared by the games, the playgrounds and the quest map.
   - Tlou the elephant: the guide who gives free hints (no points lost, ever)
   - Predict → Try → Sum up: a quick guess before playing, then the answer, "just remember this" and "the idea behind it"
   - Money notebook: learners write what they found out; saved to their profile
   - Quests and stars: one star per game or playground finished, shown on the quest map
   - Term courses: which quests a class focuses on each school term
   Loaded automatically by finlit-profile.js on game pages; included directly on map.html and playground.html. */
(function(){
if(window.FLLearn) return;
const L={};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
L.esc=esc;
L.GUIDE="Tlou";   // "elephant" in Setswana and Sepedi
L.GUIDE_IMG="brand/mark.svg";

/* ---------------- quests: the 5 games and 5 playgrounds, grouped into halls ---------------- */
L.QUESTS={
  "budget-month":{n:"Budget",ic:"💰",type:"game",href:"data-airtime-budget.html",d:"Plan a month of pocket money, data and airtime."},
  "budget-year":{n:"The Year",ic:"📅",type:"game",href:"money-year.html",d:"Twelve months of income, prices, goals and surprises."},
  "scam-spotter":{n:"Scam Spotter",ic:"🕵️",type:"game",href:"scam-spotter.html",d:"Spot the fake SMSes, WhatsApps and emails."},
  "bank-match":{n:"Bank Match",ic:"🏦",type:"game",href:"bank-match.html",d:"Match each person to the right bank product."},
  "jse-climb":{n:"JSE Climb",ic:"📈",type:"game",href:"jse-climb.html",d:"Invest over many years and ride the ups and downs."},
  "pg-data":{n:"Data deals",ic:"📶",type:"playground",href:"playground.html?p=data",d:"Which way of buying data costs least for how much you use?"},
  "pg-savings":{n:"Grow your savings",ic:"🌱",type:"playground",href:"playground.html?p=savings",d:"See small monthly savings grow with interest."},
  "pg-interest":{n:"Borrowing costs",ic:"🦈",type:"playground",href:"playground.html?p=interest",d:"Mashonisa against a registered lender, month by month."},
  "pg-fees":{n:"Bank fees",ic:"💳",type:"playground",href:"playground.html?p=fees",d:"Fixed monthly fee or pay as you use?"},
  "pg-invest":{n:"Stay invested",ic:"🧗",type:"playground",href:"playground.html?p=invest",d:"What happens if you sell when the market crashes?"}
};
L.HALLS=[
  {n:"Hall 1 · Everyday budgeting",ic:"🧾",q:["pg-data","budget-month","budget-year"]},
  {n:"Hall 2 · Saving and banking",ic:"🏦",q:["pg-savings","pg-fees","bank-match"]},
  {n:"Hall 3 · Debt and scams",ic:"🛡️",q:["pg-interest","scam-spotter"]},
  {n:"Hall 4 · Investing",ic:"📈",q:["pg-invest","jse-climb"]}
];
L.TOTAL=Object.keys(L.QUESTS).length;

/* ---------------- term courses per grade band (DBE 2026 term dates) ---------------- */
L.TERMS=[["T1","Term 1","2026-01-14","2026-03-27"],["T2","Term 2","2026-04-08","2026-06-26"],["T3","Term 3","2026-07-21","2026-09-23"],["T4","Term 4","2026-10-06","2026-12-09"]];
L.COURSES={
  junior:{T1:{n:"Needs, wants and budgets",q:["pg-data","budget-month"]},T2:{n:"Saving and banks",q:["pg-savings","bank-match"]},
          T3:{n:"Staying safe with money",q:["scam-spotter","pg-interest"]},T4:{n:"Plan a whole year",q:["budget-year","pg-fees"]}},
  middle:{T1:{n:"Budgeting for real life",q:["pg-data","budget-month","budget-year"]},T2:{n:"Banks, fees and saving",q:["bank-match","pg-fees","pg-savings"]},
          T3:{n:"Debt and scams",q:["pg-interest","scam-spotter"]},T4:{n:"First steps in investing",q:["pg-invest","jse-climb"]}},
  senior:{T1:{n:"Money for a year",q:["budget-year","pg-data"]},T2:{n:"Credit and debt",q:["pg-interest","bank-match","pg-fees"]},
          T3:{n:"Protect yourself",q:["scam-spotter","pg-savings"]},T4:{n:"Investing and building wealth",q:["jse-climb","pg-invest"]}}
};
L.currentTerm=()=>{ const d=new Date().toISOString().slice(0,10); const t=L.TERMS.find(x=>x[2]<=d&&d<=x[3])||L.TERMS.filter(x=>x[3]<d).pop()||L.TERMS[0]; return t[0]; };
L.course=(age,term)=>{ const c=L.COURSES[age]||L.COURSES.middle; const k=term&&c[term]?term:L.currentTerm(); return Object.assign({term:k,termName:(L.TERMS.find(t=>t[0]===k)||[])[1]},c[k]); };

/* ---------------- predict → try → sum up content ---------------- */
L.PREDICT={
  "budget-month":{q:"You get R500 for the month. If you spend R20 a day on snacks, how much is left for everything else after 30 days?",
    o:["About R380","About R200","About R100","Nothing. You'd run out"],a:3,
    ans:"R20 a day for 30 days is R600. That's more than the whole R500, so you'd run out before the month ends.",
    remember:"Small daily spends add up. Multiply by 30 before you say yes.",
    idea:"A budget works when you look at the month, not the moment. Spending that feels tiny (R10, R20) becomes the biggest line in the budget once it happens every day. Plan fixed costs (data, transport) first, then decide what's left for fun."},
  "budget-year":{q:"A mashonisa lends you R500 at 50% interest a month. You don't pay anything for 3 months. About how much do you owe?",
    o:["About R650","About R1,250","About R1,690","About R2,500"],a:2,
    ans:"Interest is added on top of interest: R500 → R750 → R1,125 → R1,688. After 3 months you owe more than three times what you borrowed.",
    remember:"With loan sharks the interest grows on the interest. Borrow from a registered lender, and pay back fast.",
    idea:"This is compound interest working against you. Each month the 50% is worked out on the new, bigger balance. Registered lenders in South Africa must follow the National Credit Act, which caps interest and fees. Mashonisas don't, and they may take your bank card or ID, which is illegal."},
  "scam-spotter":{q:"Which message is most likely a scam?",
    o:["\"Your order is on its way. Track it in the app.\"","\"Your SASSA grant is blocked. Reply with your PIN to fix it.\"","\"Reminder: sports day is on Friday.\"","\"Mom: please buy bread on your way home.\""],a:1,
    ans:"A real bank or SASSA never asks for your PIN or OTP. Pressure (\"blocked\", \"urgent\") plus a request for secret details is the biggest warning sign.",
    remember:"Nobody real ever needs your PIN or OTP. Urgent + secret = scam.",
    idea:"Scammers use pressure to stop you thinking: fear (your account is blocked), greed (you won R5,000) or kindness (a friend in trouble). Slow down, don't click the link, and check by contacting the company or person on a number you already know."},
  "bank-match":{q:"A savings account pays 6% interest a year. You put in R1,000 and leave it. About how much do you have after one year?",
    o:["About R1,006","About R1,060","About R1,600","Still R1,000"],a:1,
    ans:"6% of R1,000 is R60, so you'd have about R1,060. Leave it longer and the interest starts earning interest too.",
    remember:"Interest is a percentage of what you have. Leave savings alone and they grow by themselves.",
    idea:"Banks pay you interest because they lend your money to others. Different accounts suit different people: a fee-free account for everyday spending, a savings or notice account for money you won't touch, and a fixed deposit for money you can lock away for longer."},
  "jse-climb":{q:"Your shares fall 20% in one bad year. Over many years, what usually works out better?",
    o:["Sell everything so you don't lose more","Hold on and keep investing every month","Move it all into one company","Stop investing for good"],a:1,
    ans:"Markets go up and down, but over long periods they have tended to recover. People who sell in a crash lock in the loss and often miss the recovery. This is history, not a promise.",
    remember:"Time in the market beats timing the market. Spread your money, and don't panic-sell.",
    idea:"A share is a small piece of a company. Prices swing with the news, but over many years they follow how well companies do. Spreading money across many companies (like an index fund on the JSE) lowers the risk of one bad company hurting you, and low fees leave more for you."},
  "pg-data":{q:"You use about 3 GB of data a month. Which is cheapest?",o:["Out-of-bundle airtime","Daily bundles","Weekly 1 GB bundles","One monthly bundle"],a:3},
  "pg-savings":{q:"Save R100 every month for 5 years at 8% interest a year. About how much will you have?",o:["About R6,000","About R7,300","About R10,000","About R20,000"],a:1},
  "pg-interest":{q:"Borrow R1,000. A mashonisa charges 50% a month and a registered lender about 5%. After 3 months, how much MORE do you owe the mashonisa?",o:["About R150","About R1,000","About R2,200","About R3,400"],a:2},
  "pg-fees":{q:"You use your card about 8 times a month. Which account is cheaper?",o:["Fixed R99 a month (unlimited)","Pay as you use (R5 a month + R7 per use)","They cost the same"],a:1},
  "pg-invest":{q:"The market crashes 30% in year 4. Anele sells and waits 2 years before buying back. Sizwe stays invested. Who has more after 10 years?",o:["Anele","Sizwe","They end up the same"],a:1}
};
L.HINTS={
  "budget-month":["Pay the things you must pay first: transport and data. Then split the rest.","Check the price per GB. Bigger bundles are usually cheaper per GB.","Keep a little in savings for surprises. Something always comes up."],
  "budget-year":["Before saying yes to something monthly, multiply it by 12.","A small emergency fund stops you needing a loan shark.","Goals with a due month: work out how much to put away each month."],
  "scam-spotter":["Look for pressure words: urgent, blocked, today only, you've won.","Check the sender. A real company doesn't use a random cellphone number.","Never share a PIN, OTP or password. Not even with 'the bank'."],
  "bank-match":["Ask: is this person spending the money soon, or saving it for later?","Monthly fees matter more when you don't have much money.","Borrowing? A registered lender beats a mashonisa every time."],
  "jse-climb":["Spread your money across different sectors.","Fees and lots of trading eat your returns.","Crashes happen. Panic-selling makes them hurt more."]
};
L.PG_TEXT={
  "pg-data":{remember:"Work out the price per GB. Bigger bundles are usually cheaper per GB, but only if you'll use the data.",
    idea:"Out-of-bundle data is charged at the highest rate. Small daily bundles feel cheap but cost more per GB. A monthly bundle is cheapest per GB when you actually use most of it. Buying too big a bundle that expires is also money lost."},
  "pg-savings":{remember:"Start early and keep going. Interest earns interest, so time does most of the work.",
    idea:"This is compound interest working for you. Each month you earn interest on your savings plus the interest already added. The longer you leave it, the faster it grows. A higher rate helps, but starting earlier helps more."},
  "pg-interest":{remember:"The interest rate per MONTH matters. 50% a month is not like 50% a year. It's far, far more.",
    idea:"Registered lenders must follow the National Credit Act, which caps interest and fees and gives you rights. Loan sharks charge whatever they like, every month, and the debt snowballs. If you must borrow, borrow little, from a registered lender, and pay back fast."},
  "pg-fees":{remember:"Pick an account that fits how you use it. Few transactions? Pay as you use. Many? A fixed fee can win.",
    idea:"Banks charge either a fixed monthly fee (with transactions included) or a small base fee plus a charge per transaction. The break-even point is where both cost the same. Check your bank statement to see how many transactions you really make."},
  "pg-invest":{remember:"Selling in a crash turns a paper loss into a real one. Stay invested and keep fees low.",
    idea:"When prices fall, your monthly amount buys more shares at a lower price. When the market recovers, those cheap shares grow. Investors who sell and wait often buy back at higher prices. These numbers are made up to show the idea; real markets carry no guarantees."}
};
L.EDU_NOTE="Choko is for learning. It isn't financial advice, and all banks, prices and returns in the games are made up.";

/* ---------------- styles ---------------- */
const css=`
.tl-ov{position:fixed;inset:0;background:rgba(20,33,61,.55);z-index:90;display:grid;place-items:center;padding:14px;overflow:auto}
.tl-box{background:#fff;border-radius:22px;max-width:520px;width:100%;padding:20px;color:#14213D;font-family:Nunito,system-ui,sans-serif;box-shadow:0 20px 50px rgba(20,33,61,.3);max-height:92vh;overflow:auto}
.tl-head{display:flex;gap:12px;align-items:center;margin-bottom:10px}
.tl-head img{width:54px;height:54px;flex:none;background:#E9F7EF;border-radius:16px;padding:6px}
.tl-head small{display:block;font-weight:800;color:#12A150;text-transform:uppercase;font-size:.7rem;letter-spacing:.06em}
.tl-head h2{font-family:"Baloo 2",Nunito,sans-serif;margin:0;font-size:1.3rem;line-height:1.15}
.tl-q{font-weight:800;font-size:1.05rem;margin:6px 0 12px}
.tl-opts{display:grid;gap:8px}
.tl-opts button{font:inherit;text-align:left;padding:12px 14px;border-radius:14px;border:2px solid #E4DCCB;background:#FFFBF4;cursor:pointer;font-weight:700;color:#14213D}
.tl-opts button:hover{border-color:#12A150}
.tl-opts button.right{border-color:#12A150;background:#E9F7EF}
.tl-opts button.wrong{border-color:#E5484D;background:#FDECEC}
.tl-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}
.tl-btn{font:inherit;font-weight:800;border:0;border-radius:14px;padding:11px 16px;cursor:pointer;background:#F3EEE3;color:#14213D}
.tl-btn.primary{background:#12A150;color:#fff}
.tl-res{border-radius:14px;padding:10px 12px;margin:8px 0;font-weight:700}
.tl-res.ok{background:#E9F7EF;color:#0B6B35}.tl-res.no{background:#FFF4DA;color:#7A4B00}
.tl-rem{background:#14213D;color:#FFF8EC;border-radius:16px;padding:12px 14px;margin:10px 0}
.tl-rem small{display:block;color:#FFC233;font-weight:800;text-transform:uppercase;font-size:.68rem;letter-spacing:.06em;margin-bottom:3px}
.tl-idea{border:2px dashed #E4DCCB;border-radius:14px;padding:4px 12px;margin:10px 0}
.tl-idea summary{cursor:pointer;font-weight:800;padding:8px 0}
.tl-idea p{margin:0 0 10px;line-height:1.5}
.tl-note textarea{width:100%;box-sizing:border-box;min-height:70px;font:inherit;border:2px solid #E4DCCB;border-radius:14px;padding:10px;resize:vertical}
.tl-note label{font-weight:800;display:block;margin:10px 0 6px}
.tl-skip{font-size:.8rem;color:#6B6880;text-align:center;margin-top:8px}
.tl-star{font-size:2.2rem;text-align:center;animation:tlpop .6s ease}
@keyframes tlpop{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.25)}100%{transform:scale(1);opacity:1}}
.tl-ask{position:fixed;left:12px;bottom:12px;z-index:59;display:flex;align-items:center;gap:6px;border:0;border-radius:99px;background:#fff;color:#14213D;font:inherit;font-weight:800;padding:6px 14px 6px 6px;box-shadow:0 2px 0 #F0E6D2,0 6px 18px rgba(20,33,61,.18);cursor:pointer}
.tl-ask img{width:34px;height:34px;background:#E9F7EF;border-radius:50%;padding:3px}
.tl-bub{position:fixed;left:12px;bottom:64px;z-index:59;max-width:320px;background:#fff;color:#14213D;border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(20,33,61,.22);font-family:Nunito,system-ui,sans-serif;animation:tlpop .25s ease}
.tl-bub b{color:#12A150}
.tl-bub .x{float:right;border:0;background:none;font-size:1.1rem;cursor:pointer;color:#6B6880}
.tl-bub .more{font:inherit;font-weight:800;border:0;background:#F3EEE3;border-radius:10px;padding:6px 10px;margin-top:8px;cursor:pointer}
@media print{.tl-ask,.tl-bub{display:none}}
@media (prefers-reduced-motion:reduce){.tl-star,.tl-bub{animation:none}}`;
function addCss(){ if(document.getElementById("tl-css")) return; const s=document.createElement("style"); s.id="tl-css"; s.textContent=css; document.head.appendChild(s); }

/* ---------------- tiny modal ---------------- */
function modal(html,bind){
  addCss();
  return new Promise(res=>{
    const ov=document.createElement("div"); ov.className="tl-ov"; ov.innerHTML=`<div class="tl-box" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(ov);
    const done=v=>{ ov.remove(); res(v); };
    bind(ov.querySelector(".tl-box"),done);
  });
}
const head=(kicker,title)=>`<div class="tl-head"><img src="${L.GUIDE_IMG}" alt=""><div><small>${esc(kicker)}</small><h2>${title}</h2></div></div>`;

/* ---------------- profile + server helpers ---------------- */
const prof=()=>{ try{ return window.FinLitProfile?FinLitProfile.get():JSON.parse(localStorage.getItem("finlit_profile")||"null"); }catch(e){ return null; } };
function log(type,game,detail){
  if(window.FinLitProfile&&FinLitProfile.log) return FinLitProfile.log(type,game,detail);
  const p=prof(); if(!p||!p.id||p.offline) return;
  fetch("/api/activity",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({profile_id:p.id,type,game:game||"",detail:detail||{}}),keepalive:true}).catch(()=>{});
}
const LKEY="choko_learn_local";
function local(){ try{ return JSON.parse(localStorage.getItem(LKEY)||'{"done":[],"notes":[]}'); }catch(e){ return {done:[],notes:[]}; } }
function saveLocal(x){ try{ localStorage.setItem(LKEY,JSON.stringify(x)); }catch(e){} }
L.markDone=(id)=>{ const x=local(); if(!x.done.includes(id)){ x.done.push(id); saveLocal(x); } };
L.addNote=(key,text)=>{ const x=local(); x.notes.unshift({key,text,at:new Date().toISOString()}); x.notes=x.notes.slice(0,200); saveLocal(x);
  log("note",L.QUESTS[key]&&L.QUESTS[key].type==="game"?key:"",{key,text:text.slice(0,600)}); };
/* stars, notes and course: from the server when online, merged with this device's copy */
L.state=async()=>{
  const p=prof(), x=local(); let s={done:[],notes:[],course:"",age:p&&p.age||"middle"};
  if(p&&p.id&&!p.offline){ try{ const r=await fetch("/api/learn?profile_id="+encodeURIComponent(p.id)); if(r.ok) s=Object.assign(s,await r.json()); }catch(e){} }
  const done=[...new Set([...(s.done||[]),...x.done])].filter(id=>L.QUESTS[id]);
  const seen=new Set((s.notes||[]).map(n=>n.key+"|"+n.text));
  const notes=(s.notes||[]).concat(x.notes.filter(n=>!seen.has(n.key+"|"+n.text))).sort((a,b)=>a.at<b.at?1:-1);
  return {done,notes,course:s.course||"",age:s.age||(p&&p.age)||"middle"};
};

/* ---------------- predict (before) ---------------- */
L.predict=async(id,opts)=>{
  const P_=L.PREDICT[id]; if(!P_) return null;
  const choice=await modal(`${head("Predict first · "+(L.QUESTS[id]||{}).n,"What do you think?")}
    <p class="tl-q">${esc(P_.q)}</p><div class="tl-opts">${P_.o.map((o,i)=>`<button data-i="${i}">${esc(o)}</button>`).join("")}</div>
    <p class="tl-skip">No points to lose. Just guess, then ${opts&&opts.after||"play to find out"}.</p>`,
    (box,done)=>box.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>done(+b.dataset.i)));
  const right=choice===P_.a;
  try{ sessionStorage.setItem("tl_pred_"+id,JSON.stringify({choice,at:Date.now()})); }catch(e){}
  log("predict",L.QUESTS[id]&&L.QUESTS[id].type==="game"?id:"",{id,choice,right});
  return {choice,right};
};
L.getPrediction=id=>{ try{ return JSON.parse(sessionStorage.getItem("tl_pred_"+id)||"null"); }catch(e){ return null; } };

/* ---------------- sum up (after) ---------------- */
L.sumUp=async(id,extra)=>{
  const P_=L.PREDICT[id]||{}, T=Object.assign({},P_,L.PG_TEXT[id]||{},extra||{}), pred=L.getPrediction(id);
  const q=L.QUESTS[id]||{n:id};
  const res=pred&&P_.o?`<div class="tl-res ${pred.choice===P_.a?"ok":"no"}">${pred.choice===P_.a?"✓ Your prediction was right!":"Your guess: "+esc(P_.o[pred.choice])}<br><span style="font-weight:600">${esc(T.ans||("The answer: "+P_.o[P_.a]))}</span></div>`:"";
  const firstStar=!local().done.includes(id);
  L.markDone(id);
  if(q.type==="playground") log("quest","",{quest:id});
  await modal(`${head("Sum up · "+q.n,firstStar?"⭐ Star collected!":"Nice work!")}
    ${firstStar?`<div class="tl-star">⭐</div>`:""}${res}
    ${T.remember?`<div class="tl-rem"><small>Just remember this</small>${esc(T.remember)}</div>`:""}
    ${T.idea?`<details class="tl-idea"><summary>💡 The idea behind it</summary><p>${esc(T.idea)}</p></details>`:""}
    <div class="tl-note"><label for="tl-note">📓 What did you find out? (saved in your money notebook)</label><textarea id="tl-note" maxlength="600" placeholder="e.g. I'll check the price per GB before buying data"></textarea></div>
    <div class="tl-btns"><a class="tl-btn" href="map.html" style="text-decoration:none">🗺️ Quest map</a><button class="tl-btn primary" id="tl-ok">Save & close</button></div>`,
    (box,done)=>{ box.querySelector("#tl-ok").onclick=()=>{ const t=box.querySelector("#tl-note").value.trim(); if(t) L.addNote(id,t); done(true); }; });
  try{ sessionStorage.removeItem("tl_pred_"+id); }catch(e){}
};

/* ---------------- Ask Tlou: free hints ---------------- */
L.mountGuide=(id)=>{
  const tips=L.HINTS[id]; if(!tips||document.querySelector(".tl-ask")) return; addCss();
  let i=0, bub=null;
  const b=document.createElement("button"); b.className="tl-ask"; b.innerHTML=`<img src="${L.GUIDE_IMG}" alt="">Ask ${L.GUIDE}`; b.setAttribute("aria-label","Ask "+L.GUIDE+" for a hint");
  const show=()=>{ if(bub) bub.remove(); bub=document.createElement("div"); bub.className="tl-bub";
    bub.innerHTML=`<button class="x" aria-label="Close">×</button><b>${L.GUIDE}'s tip ${i+1}/${tips.length}</b><div style="margin-top:4px">${esc(tips[i])}</div><button class="more">Another tip</button><div class="tl-skip" style="text-align:left">Hints are free. You never lose points.</div>`;
    document.body.appendChild(bub);
    bub.querySelector(".x").onclick=()=>{ bub.remove(); bub=null; };
    bub.querySelector(".more").onclick=()=>{ i=(i+1)%tips.length; show(); };
    log("hint",id,{n:i+1}); };
  b.onclick=()=>{ if(bub){ bub.remove(); bub=null; } else show(); };
  document.body.appendChild(b);
};

window.FLLearn=L;
})();
