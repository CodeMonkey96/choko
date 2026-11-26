/* Choko · certificate.html (script 1) · © Choko. All rights reserved. */
document.getElementById("printBtn").onclick=()=>print();
document.getElementById("backLink").onclick=e=>{ if(history.length>1){ e.preventDefault(); history.back(); } };
(async function(){
if(window.FLI18N&&FLI18N.ready) await FLI18N.ready;
const T=window.FLT||((s,...v)=>s.replace(/\{(\d)\}/g,(m,i)=>v[+i]));
const pid=new URLSearchParams(location.search).get("p")||"";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const el=document.getElementById("c");
let r=null; try{ const res=await fetch("/api/rewards?profile_id="+encodeURIComponent(pid)); if(res.ok) r=await res.json(); }catch(e){}
if(!r){ el.innerHTML="<p>Couldn't load this certificate. Open it while connected to the Choko server.</p>"; return; }
const badges=r.badges.filter(b=>b.got);
const date=new Date().toLocaleDateString("en-ZA",{day:"numeric",month:"long",year:"numeric"});
document.title=`Choko certificate – ${r.name}`;
el.innerHTML=`<div><img class="logo" src="brand/logo.svg" alt="Choko"><h1>Certificate of Achievement</h1><p class="sub">Money skills for life</p></div>
  <div><p class="sub">This certifies that</p><div class="name">${esc(r.name)}</div>
    <p class="why">${T("completed {0} Choko money game{1}, earned {2} badge{3} and {4} XP, and reached",`<b>${r.finished}</b>`,r.finished===1?"":"s",`<b>${badges.length}</b>`,badges.length===1?"":"s",`<b>${r.xp}</b>`)}</p>
    <span class="lvl">Level ${r.level} · ${esc(r.levelName)}</span></div>
  <div class="badges">${badges.slice(0,8).map(b=>`<span><i>${b.ic}</i>${esc(b.name)}</span>`).join("")||'<span style="width:auto;font-size:4mm">Keep playing to earn badges!</span>'}</div>
  <div class="foot"><div class="sig">Facilitator</div><div class="seal">Choko<br>${new Date().getFullYear()}</div>
    <div class="sig">${esc(r.className||r.ageLabel)}${r.school?" · "+esc(r.school):""}<br>${date}</div></div>`;
})();
