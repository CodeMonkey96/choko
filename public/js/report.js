/* Choko · report.html (script 1) · © Choko. All rights reserved. */
(async function(){
const app=document.getElementById("app");
const GN={"budget-month":"💰 Budget","budget-year":"📅 The Year","scam-spotter":"🕵️ Scam Spotter","bank-match":"🏦 Bank Match","jse-climb":"📈 JSE Climb"};
const QUIZ=["budget-month","budget-year","scam-spotter"];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const pct=(n,d)=>d?Math.round(n/d*100):0;
async function api(path,opt){ const r=await fetch(path,Object.assign({credentials:"same-origin",headers:{"Content-Type":"application/json"}},opt||{})); let j=null; try{ j=await r.json(); }catch(e){} if(!r.ok){ const e=new Error((j&&j.error)||r.statusText); e.status=r.status; throw e; } return j; }
let PFOR="", PBY="", G,RUNS,SUM,school=new URLSearchParams(location.search).get("school")||"";
async function load(){ G=await api("/api/groups"); RUNS=(await api("/api/runs")).runs; SUM=await api("/api/staff/summary"); }
document.addEventListener("submit",e=>{ if(e.target.matches("form[data-nosubmit]")) e.preventDefault(); });  // buttons below handle the click; never reload the page
function login(msg){
  app.innerHTML=`<form class="login" data-nosubmit><h1>Choko pilot report</h1><p>Log in with your facilitator account.</p><input id="u" placeholder="Username" aria-label="Username" autocomplete="username"><input id="p" type="password" placeholder="Password" aria-label="Password" autocomplete="current-password">${msg?`<p data-is="s127">${msg}</p>`:""}<button type="button" id="go">Log in</button></form>`;
  const go=async()=>{ try{ await ChokoLogin(document.getElementById("u").value.trim(),document.getElementById("p").value); await load(); draw(); }catch(e){ login(e.status===429?"Too many tries. Wait a few minutes.":e.status===0?"":/code|expired/.test(e.message)?e.message:"Wrong username or password."); } };
  document.getElementById("go").onclick=go; document.getElementById("p").onkeydown=e=>{ if(e.key==="Enter") go(); };
}
function draw(){
  const schools=[...new Set(G.groups.map(g=>g.school).filter(Boolean))];
  const codes=G.groups.filter(g=>!school||g.school===school).map(g=>g.code);
  const runs=RUNS.filter(r=>codes.includes(r.class_code));
  const players=SUM.players.filter(p=>codes.includes(p.group_code));
  const dates=runs.map(r=>r.created_at).concat(players.map(p=>p.created_at)).filter(Boolean).sort();
  const fmt=d=>d?new Date(d).toLocaleDateString("en-ZA",{day:"numeric",month:"short",year:"numeric"}):"–";
  const opens=players.reduce((a,p)=>a+p.opens,0), hours=players.reduce((a,p)=>a+(p.secs||0),0)/3600;
  // learning
  const q=runs.filter(r=>QUIZ.includes(r.game)&&typeof r.data.pre==="number"&&typeof r.data.post==="number");
  const pre=avg(q.map(r=>r.data.pre)), post=avg(q.map(r=>r.data.post));
  const improved=q.filter(r=>r.data.post>r.data.pre).length;
  const learn=QUIZ.map(g=>{ const x=q.filter(r=>r.game===g); return {g,n:x.length,pre:avg(x.map(r=>r.data.pre)),post:avg(x.map(r=>r.data.post))}; }).filter(x=>x.n);
  // behaviour change: each learner's first vs latest finished game
  const byP={}; runs.forEach(r=>{ const k=r.profile_id||(r.name+"|"+r.class_code); (byP[k]=byP[k]||[]).push(r); });
  const multi=Object.values(byP).filter(a=>a.length>=2).map(a=>a.sort((x,y)=>new Date(x.created_at)-new Date(y.created_at)));
  const fl=(f)=>({first:avg(multi.map(a=>f(a[0])).filter(v=>v!=null)), last:avg(multi.map(a=>f(a[a.length-1])).filter(v=>v!=null))});
  const H=fl(r=>typeof r.data.health==="number"?r.data.health:null);
  const C=fl(r=>typeof r.data.credit==="number"?r.data.credit:null);
  const shF=pct(multi.filter(a=>a[0].data.usedShark||a[0].data.shark).length,multi.length), shL=pct(multi.filter(a=>a[a.length-1].data.usedShark||a[a.length-1].data.shark).length,multi.length);
  const scam=Object.values(byP).map(a=>a.filter(r=>r.game==="scam-spotter")).filter(a=>a.length>=2);
  const scF=avg(scam.map(a=>a[0].data.acc)), scL=avg(scam.map(a=>a[a.length-1].data.acc));
  const goalRuns=runs.filter(r=>r.game==="budget-month"), goalRate=pct(goalRuns.filter(r=>r.data.goal).length,goalRuns.length);
  const badges=players.reduce((a,p)=>a+(p.badges||0),0);
  const d=(a,b,unit="",good="up")=>{ if(a==null||b==null) return '<span data-is="s23">not enough data yet</span>'; const diff=b-a; const cls=(diff>=0)===(good==="up")?"up":"down"; return `${Math.round(a)}${unit} → <b class="${cls}">${Math.round(b)}${unit}</b> <span class="${cls}">(${diff>=0?"+":""}${Math.round(diff)}${unit})</span>`; };
  const gain=pre!=null?Math.round((post-pre)/5*100):null;
  const lead=q.length?`After playing, learners' quiz scores rose from <b>${Math.round(pre/5*100)}%</b> to <b>${Math.round(post/5*100)}%</b>${gain>0?` (+${gain} percentage points)`:""}, and <b>${pct(improved,q.length)}%</b> of quiz attempts improved.`:`Learners have started playing. Quiz results appear once they finish Budget, The Year or Scam Spotter.`;
  app.innerHTML=`<div class="bar"><select id="sch"><option value="">All my classes</option>${schools.map(s=>`<option ${s===school?"selected":""}>${esc(s)}</option>`).join("")}</select>
    <button id="printBtn">🖨 Print / save as PDF</button><span id="pmsg" class="pmsg"></span><a href="facilitator.html">← Facilitator</a></div>
  <div class="page">
    <header><div><img src="brand/logo.svg" alt="Choko"><h1>Pilot results: ${esc(school||"all classes")}</h1>
      <div data-is="s23">${fmt(dates[0])} – ${fmt(dates[dates.length-1])} · ${codes.length} class${codes.length===1?"":"es"}</div></div>
      <div class="meta"><label>Prepared for: <input class="who" id="pfor" placeholder="e.g. Absa" value="${esc(PFOR)}"></label><br><label>Prepared by: <input class="who" id="pby" placeholder="Your name" value="${esc(PBY)}"></label><br>${fmt(new Date().toISOString())}</div></header>
    <p class="lead">${lead}</p>
    <div class="kpis">${[["Learners",players.length],["Games finished",runs.length],["Games opened",opens],["Finish rate",pct(runs.length,opens)+"%"],["Hours played",hours.toFixed(1)],["Badges earned",badges]].map(k=>`<div class="kpi"><b>${k[1]}</b><span>${k[0]}</span></div>`).join("")}</div>
    <div class="two">
      <div><h2>🧠 Knowledge: warm-up vs final quiz</h2>
        ${learn.length?`<div class="bars">${learn.map(x=>`<div class="r"><span>${GN[x.g]}</span><span class="t"><i data-sv="width:${x.pre/5*100}%;background:#C9D3E6"></i><i data-sv="width:${x.post/5*100}%;background:#12A150"></i></span><span class="v">${Math.round(x.pre/5*100)}% → ${Math.round(x.post/5*100)}%</span></div>`).join("")}</div>
        <div class="legend"><i data-is="s50"></i>Warm-up<i data-is="s51"></i>Final quiz</div>`:'<p data-is="s23">No quiz results yet.</p>'}</div>
      <div><h2>🎮 Engagement by game</h2><div class="bars">${Object.keys(GN).map(g=>{ const o=SUM.funnel.filter(f=>codes.includes(f.group_code)&&f.game===g).reduce((a,f)=>a+f.opens,0), f=runs.filter(r=>r.game===g).length, mx=Math.max(1,...Object.keys(GN).map(x=>SUM.funnel.filter(y=>codes.includes(y.group_code)&&y.game===x).reduce((a,y)=>a+y.opens,0)));
        return `<div class="r"><span>${GN[g]}</span><span class="t"><i data-sv="width:${o/mx*100}%;background:#C9D3E6"></i><i data-sv="width:${f/mx*100}%;background:#14213D"></i></span><span class="v">${o} / ${f}</span></div>`; }).join("")}</div>
        <div class="legend"><i data-is="s50"></i>Opened<i data-is="s52"></i>Finished</div></div>
    </div>
    <h2>📈 Behaviour change <span data-is="s128">(${multi.length} learners who finished 2+ games: their first vs latest game)</span></h2>
    <div class="chg">
      <div>❤️ Financial health<br>${d(H.first,H.last)}</div>
      <div>📊 Credit score<br>${d(C.first,C.last)}</div>
      <div>🦈 Borrowed from a loan shark<br>${multi.length?d(shF,shL,"%","down"):d(null,null)}</div>
      <div>🕵️ Scam-spotting accuracy<br>${d(scF,scL,"%")}</div>
    </div>
    <p data-is="s129">🎯 <b>${goalRate}%</b> of Budget games reached the savings goal${goalRuns.length?` (${goalRuns.length} games)`:""}. · 🔁 <b>${players.filter(p=>p.finishes>=2).length}</b> learners came back for more than one game. · 💾 <b>${players.reduce((a,p)=>a+p.exits,0)}</b> games were saved and continued later.</p>
    <h2>💬 What teachers and learners said</h2>
    <div class="quote" contenteditable="true">Click here to add a quote from a teacher or learner before printing.</div>
    <div class="foot">Source: Choko app records. Learners are identified by first name only. Results are from in-game choices and quizzes, not formal assessments. Health and credit are game measures that model real money habits. Choko games use made-up companies and products; nothing here is financial advice.</div>
  </div>`;
  const pf=document.getElementById("pfor"), pb=document.getElementById("pby"), msg=document.getElementById("pmsg");
  pf.oninput=()=>{ PFOR=pf.value; pf.classList.remove("bad"); msg.textContent=""; };
  pb.oninput=()=>{ PBY=pb.value; pb.classList.remove("bad"); msg.textContent=""; };
  document.getElementById("printBtn").onclick=()=>{
    const miss=[[pf,"who it's prepared for"],[pb,"who prepared it"]].filter(([el])=>!el.value.trim());
    miss.forEach(([el])=>el.classList.add("bad"));
    if(miss.length){ msg.textContent="Fill in "+miss.map(m=>m[1]).join(" and ")+" before printing."; miss[0][0].focus(); return; }
    print();
  };
  document.getElementById("sch").onchange=e=>{ school=e.target.value; history.replaceState(null,"",school?"?school="+encodeURIComponent(school):"report.html"); draw(); };
}
try{ await api("/api/me"); await load(); draw(); }catch(e){ login(""); }
})();
