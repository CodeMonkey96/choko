/* Choko · playground.html (script 1) · © Choko. All rights reserved. */
(function(){
const L=FLLearn, esc=L.esc, app=document.getElementById("app");
document.getElementById("edu").textContent=L.EDU_NOTE;
const R=v=>"R"+Math.round(v).toLocaleString("en-ZA");
const id=new URLSearchParams(location.search).get("p");
const PID=id?"pg-"+id:null;

/* ---------- the five models (made-up but realistic numbers) ---------- */
const M={
  data:{defaults:{gb:3},
    ctl:[["gb","Data you use a month",0.5,10,0.5,v=>v+" GB"]],
    calc:s=>{ const g=s.gb; return [
      ["Out-of-bundle airtime",g*250,"R250 per GB"],
      ["Daily 100 MB bundles (R12)",Math.ceil(g*10)*12,"R120 per GB"],
      ["Weekly 1 GB bundles (R59)",Math.ceil(g)*59,"R59 per GB"],
      ["Monthly 5 GB bundle (R149)",Math.ceil(g/5)*149,"about R30 per GB if you use it all"]]; },
    view:(s,rows)=>{ const min=Math.min(...rows.map(r=>r[1])), max=Math.max(...rows.map(r=>r[1]));
      return out(rows.map(r=>[r[0],R(r[1]),r[1]===min?"best":r[1]===max?"worst":"",r[2]]))+bars(rows.map(r=>[r[0].split(" (")[0],r[1]]),min)
        +say(`At ${s.gb} GB, the cheapest is ${esc(rows.find(r=>r[1]===min)[0])}.`)+say(s.gb<2?"Notice: if you use very little, a big bundle can be a waste.":`Out-of-bundle costs ${Math.round(rows[0][1]/min)}× more.`); }},
  savings:{defaults:{m:100,y:5,r:8},
    ctl:[["m","Save every month",20,500,10,v=>R(v)],["y","For how long",1,15,1,v=>v+(v>1?" years":" year")],["r","Interest per year",0,12,0.5,v=>v+"%"]],
    calc:s=>{ let bal=0, put=0; const pts=[[0,0,0]]; for(let i=1;i<=s.y*12;i++){ bal=bal*(1+s.r/100/12)+s.m; put+=s.m; if(i%12===0) pts.push([i/12,put,bal]); } return {bal,put,pts}; },
    view:(s,c)=>out([["You put in",R(c.put)],["With interest",R(c.bal),"best"],["Interest earned",R(c.bal-c.put)]])
      +line(c.pts.map(p=>p[0]),[["Under the mattress",c.pts.map(p=>p[1]),"#B3AA98"],["Savings with interest",c.pts.map(p=>p[2]),"#12A150"]],"years")
      +say(`Interest added ${R(c.bal-c.put)} for free. Try making the time longer instead of the amount bigger. Which grows it more?`)},
  interest:{defaults:{a:1000,n:3},
    ctl:[["a","You borrow",200,3000,100,v=>R(v)],["n","Months without paying",1,6,1,v=>v+(v>1?" months":" month")]],
    calc:s=>{ const sh=[s.a], rg=[s.a]; for(let i=1;i<=s.n;i++){ sh.push(sh[i-1]*1.5); rg.push(rg[i-1]*1.05); } return {sh,rg}; },
    view:(s,c)=>out([["Registered lender (5%/month)",R(c.rg[s.n]),"best"],["Mashonisa (50%/month)",R(c.sh[s.n]),"worst"],["Extra to the mashonisa",R(c.sh[s.n]-c.rg[s.n])]])
      +line(c.sh.map((_,i)=>i),[["Mashonisa",c.sh,"#E5484D"],["Registered lender",c.rg,"#12A150"]],"months")
      +say(`After ${s.n} month${s.n>1?"s":""} you'd owe the mashonisa ${(c.sh[s.n]/s.a).toFixed(1)}× what you borrowed. Rates here are simplified to show the idea.`)},
  fees:{defaults:{n:8},
    ctl:[["n","Card swipes, withdrawals and payments a month",0,40,1,v=>v]],
    calc:s=>({fixed:99,payg:5+7*s.n,curve:Array.from({length:41},(_,i)=>5+7*i)}),
    view:(s,c)=>{ const be=Math.ceil((99-5)/7); return out([["Fixed fee account",R(c.fixed),c.fixed<=c.payg?"best":""],["Pay as you use",R(c.payg),c.payg<c.fixed?"best":""],["Break-even",be+" uses"]])
      +line(Array.from({length:41},(_,i)=>i),[["Pay as you use",c.curve,"#FF6B4A"],["Fixed R99",c.curve.map(()=>99),"#14213D"]],"uses a month",s.n)
      +say(c.payg<c.fixed?`At ${s.n} uses, pay as you use saves you ${R(c.fixed-c.payg)} a month. That's ${R((c.fixed-c.payg)*12)} a year.`:`At ${s.n} uses, the fixed fee saves you ${R(c.payg-c.fixed)} a month. Above ${be} uses, fixed wins.`); }},
  invest:{defaults:{m:200,fee:1,mode:"stay"},
    ctl:[["m","Invest every month",50,1000,50,v=>R(v)],["fee","Yearly fees",0,3,0.25,v=>v+"%"]],
    tog:["mode",[["stay","Sizwe: stays invested"],["sell","Anele: sells in the crash"]]],
    calc:s=>{ const yr=[8,12,6,-30,15,20,10,9,11,7]; const run=(sell)=>{ let inv=0, cash=0; const pts=[0];
        for(let y=0;y<10;y++){ const mr=Math.pow((1+yr[y]/100)*(1-s.fee/100),1/12)-1; const out=sell&&(y===4||y===5);
          for(let m=0;m<12;m++){ if(out){ cash+=s.m; } else { if(cash){ inv+=cash; cash=0; } inv=inv*(1+mr)+s.m; } }
          if(sell&&y===3){ cash+=inv; inv=0; } pts.push(inv+cash); } return pts; };
      return {stay:run(false),sell:run(true),put:s.m*120}; },
    view:(s,c)=>{ const me=c[s.mode]; return out([["Put in over 10 years",R(c.put)],["Sizwe (stayed)",R(c.stay[10]),s.mode==="stay"?"best":""],["Anele (sold, waited 2 years)",R(c.sell[10]),s.mode==="sell"?"worst":""]])
      +line(c.stay.map((_,i)=>i),[["Sizwe: stayed invested",c.stay,"#12A150"],["Anele: sold in the crash",c.sell,"#E5484D"]],"years")
      +say(`Year 4 is a 30% crash. Anele sold at the bottom and missed the two best years after it. ${s.fee>=2?"High fees also eat a big slice. Try lowering them.":"Now try pushing the fees up to 3%."}`); }}
};

/* ---------- little charts ---------- */
function out(cells){ return `<div class="out">${cells.map(c=>`<div class="${c[2]||""}"><small>${esc(c[0])}</small><b>${c[1]}</b>${c[3]?`<div class="muted" style="font-size:.75rem">${esc(c[3])}</div>`:""}</div>`).join("")}</div>`; }
function bars(rows,min){ const W=560,H=40*rows.length+10, mx=Math.max(...rows.map(r=>r[1]))||1;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cost comparison">${rows.map((r,i)=>{ const w=Math.max(4,(W-270)*r[1]/mx);
    return `<text x="0" y="${i*40+25}" font-size="15" font-weight="700" fill="#14213D">${esc(r[0])}</text><rect x="190" y="${i*40+8}" width="${w}" height="24" rx="6" fill="${r[1]===min?"#12A150":"#FFB4A3"}"/><text x="${196+w}" y="${i*40+25}" font-size="15" font-weight="800" fill="#14213D">${R(r[1])}</text>`; }).join("")}</svg>`; }
function line(xs,series,xl,mark){ const W=560,H=230,pl=58,pr=12,pt=12,pb=34; const all=series.flatMap(s=>s[1]); const mx=Math.max(...all,1)*1.08, mn=Math.min(0,...all);
  const X=i=>pl+(W-pl-pr)*i/(xs.length-1||1), Y=v=>pt+(H-pt-pb)*(1-(v-mn)/(mx-mn||1));
  const ticks=[0,.25,.5,.75,1].map(t=>mn+(mx-mn)*t);
  const step=Math.max(1,Math.ceil(xs.length/10));
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chart">
    ${ticks.map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#F0E6D2"/><text x="${pl-6}" y="${Y(v)+4}" font-size="11" text-anchor="end" fill="#5A6378">${R(v)}</text>`).join("")}
    ${xs.map((x,i)=>i%step===0||i===xs.length-1?`<text x="${X(i)}" y="${H-16}" font-size="11" text-anchor="middle" fill="#5A6378">${x}</text>`:"").join("")}
    <text x="${(pl+W)/2}" y="${H-2}" font-size="11" text-anchor="middle" fill="#5A6378">${esc(xl)}</text>
    ${mark!=null?`<line x1="${X(mark)}" x2="${X(mark)}" y1="${pt}" y2="${H-pb}" stroke="#FFC233" stroke-width="3" stroke-dasharray="4 4"/>`:""}
    ${series.map(s=>`<polyline fill="none" stroke="${s[2]}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" points="${s[1].map((v,i)=>X(i)+","+Y(v)).join(" ")}"/>`).join("")}
  </svg><div class="muted" style="display:flex;gap:14px;flex-wrap:wrap;font-size:.8rem">${series.map(s=>`<span><b style="color:${s[2]}">━</b> ${esc(s[0])}</span>`).join("")}</div>`; }
function say(html){ return `<div class="say"><img src="${L.GUIDE_IMG}" alt=""><div><b>${L.GUIDE}:</b> <span>${html}</span></div></div>`; }

/* ---------- pages ---------- */
let S=null, step="predict", ST={done:[]};
function listView(){
  const ids=Object.keys(L.QUESTS).filter(k=>L.QUESTS[k].type==="playground");
  return `<section class="card"><span class="tag">What-if playgrounds</span><h1>Try it and see</h1>
    <p class="muted">Short experiments. Guess first, move the sliders, then sum up and collect a ⭐. Reset and try again as often as you like.</p></section>
    <div class="pgs">${ids.map(k=>{ const q=L.QUESTS[k]; return `<a class="pg" href="${q.href}"><span class="st">${ST.done.includes(k)?"⭐":"☆"}</span><div class="ic">${q.ic}</div><h2>${esc(q.n)}</h2><p class="muted">${esc(q.d)}</p></a>`; }).join("")}</div>
    <p style="margin-top:14px"><a class="btn" href="map.html" style="text-decoration:none;display:inline-block">🗺️ Quest map</a></p>`;
}
function pgView(){
  const q=L.QUESTS[PID], m=M[id], c=m.calc(S);
  const stp=(n,k)=>`<span class="${step===k?"on":(["predict","try","sum"].indexOf(step)>["predict","try","sum"].indexOf(k)?"done":"")}">${n}</span>`;
  return `<section class="card"><a href="playground.html" class="muted">← All playgrounds</a>
    <div style="display:flex;gap:10px;align-items:center;margin-top:6px"><div style="font-size:2.2rem">${q.ic}</div><div><h1 style="font-size:1.8rem;margin:0">${esc(q.n)}</h1><p class="muted">${esc(q.d)}</p></div></div>
    <div class="steps" style="margin-top:12px">${stp("1 · Predict","predict")}${stp("2 · Try","try")}${stp("3 · Sum up","sum")}</div>
    ${m.tog?`<div class="tog">${m.tog[1].map(([v,l])=>`<button data-tog="${v}" class="${S[m.tog[0]]===v?"on":""}">${esc(l)}</button>`).join("")}</div>`:""}
    ${m.ctl.map(([k,l,mn,mx,st,f])=>`<div class="ctl"><label for="c_${k}">${esc(l)} <b id="v_${k}">${f(S[k])}</b></label><input type="range" id="c_${k}" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${S[k]}"></div>`).join("")}
    <div id="res">${m.view(S,c)}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="reset">↺ Reset to the start</button><button class="btn primary" id="sum">I've explored. Sum up →</button></div></section>`;
}
function draw(){
  if(!id||!M[id]){ app.innerHTML=listView(); return; }
  app.innerHTML=pgView();
  const m=M[id];
  app.querySelectorAll("input[type=range]").forEach(inp=>inp.oninput=()=>{ S[inp.dataset.k]=+inp.value; if(step==="predict") step="try";
    const ctl=m.ctl.find(c=>c[0]===inp.dataset.k); document.getElementById("v_"+inp.dataset.k).textContent=ctl[5](S[inp.dataset.k]);
    document.getElementById("res").innerHTML=m.view(S,m.calc(S)); app.querySelectorAll(".steps span").forEach((s,i)=>s.className=i===0?"done":i===1?"on":""); });
  app.querySelectorAll("[data-tog]").forEach(b=>b.onclick=()=>{ S[m.tog[0]]=b.dataset.tog; step="try"; draw(); });
  document.getElementById("reset").onclick=()=>{ S=Object.assign({},m.defaults); step="try"; draw(); };
  document.getElementById("sum").onclick=async()=>{ step="sum"; draw(); await L.sumUp(PID); ST=await L.state(); step="try"; draw(); };
}
(async function(){
  ST=await L.state();
  if(id&&M[id]){ S=Object.assign({},M[id].defaults); document.title=L.QUESTS[PID].n+" – Choko"; draw();
    if(!L.getPrediction(PID)){ await L.predict(PID,{after:"move the sliders to find out"}); } step="try"; draw(); }
  else draw();
})();
})();
