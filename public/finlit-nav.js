/* Choko burger menu + age-group theme.
   Every page includes this file. It adds the ☰ menu (all games, Facilitator, brand page, age switch)
   and applies the Choko logo plus the colours and shapes for the chosen age group:
   junior = Grade 4–7, middle = Grade 8–9, senior = Grade 10–12. The choice is remembered in this browser. */
(function(){
/* One brand palette for everyone (navy, green, gold on cream). Age groups only change the feel:
   shapes, type and one accent colour for tags and links. */
const BRAND={"--bg":"#FFF8EC","--ink":"#14213D","--muted":"#5A6378","--line":"#F0E6D2","--teal":"#0D7F3F","--sun":"#FFC233","--good":"#12A150","--coral":"#FF6B4A"};
const THEMES={
  junior:{label:"Grade 4–7", vars:Object.assign({},BRAND,{"--violet":"#1A7FC4"})},
  middle:{label:"Grade 8–9", vars:Object.assign({},BRAND,{"--violet":"#0D7F3F"})},
  senior:{label:"Grade 10–12", vars:Object.assign({},BRAND,{"--violet":"#8A6A10"})}
};
const THEME_CSS=`
.fl-wordmark{height:26px;width:auto;display:block}@media(max-width:480px){.fl-wordmark{height:22px}}
.brand .dot.fl-logo img{width:100%;height:100%;display:block}
.age-junior .card,.age-junior a.game,.age-junior .choice,.age-junior .kpi,.age-junior .fl-lender{border-radius:22px!important}
.age-junior .btn{border-radius:16px!important}
.age-junior{font-size:17px}
.age-junior .tag,.age-junior .pill{background:#E3F1FB!important}
.age-middle .card,.age-middle a.game,.age-middle .choice,.age-middle .kpi,.age-middle .fl-lender{border-radius:8px!important}
.age-middle .btn{border-radius:6px!important;text-transform:uppercase;letter-spacing:.03em}
.age-middle h1{font-style:italic;text-transform:uppercase;letter-spacing:-.01em}
.age-middle .tag,.age-middle .pill{border-radius:4px!important;background:#E2F3E8!important}
.age-senior,.age-senior input,.age-senior button{font-family:Inter,"Helvetica Neue",system-ui,sans-serif}
.age-senior h1,.age-senior h2,.age-senior h3,.age-senior .brand,.age-senior .fl-big,.age-senior .big{font-family:Inter,"Helvetica Neue",system-ui,sans-serif!important;font-weight:600!important;letter-spacing:-.02em}
.age-senior .card,.age-senior a.game,.age-senior .choice,.age-senior .kpi,.age-senior .fl-lender{border-radius:12px!important;box-shadow:none!important;border:1px solid var(--line)}
.age-senior .btn{border-radius:10px!important}
.age-senior .tag,.age-senior .pill{background:#FBF1D6!important}
.fln-ages{display:flex;gap:6px;flex-wrap:wrap;margin:4px 6px 10px}
.fln-ages button{font:inherit;font-size:.8rem;font-weight:800;border:2px solid #E4DCCB;background:#fff;border-radius:99px;padding:6px 10px;cursor:pointer;color:#1D1B2F}
.fln-ages button.on{background:#1D1B2F;color:#fff;border-color:#1D1B2F}
.fln-lbl{font-size:.72rem;font-weight:800;color:#6B6880;text-transform:uppercase;letter-spacing:.05em;margin:12px 6px 2px}
.fln-back{position:fixed;top:12px;left:12px;z-index:60;height:44px;min-width:44px;padding:0 12px;border-radius:14px;border:0;background:#fff;color:#14213D;font:inherit;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 2px 0 #F0E6D2,0 6px 18px rgba(20,33,61,.15)}
.has-back .flh{padding-left:96px}
.wrap>.brand,.wrap>.top{min-height:44px;margin-top:-8px;display:flex!important;align-items:center;justify-content:center;box-sizing:border-box;padding-left:56px!important;padding-right:56px!important}
.wrap>.brand a{justify-content:center}
.wrap>.top>:not(.brand){display:none}
.wrap>.top .brand{margin:0;padding:0!important}
.wrap>.brand{margin-bottom:14px}
@media(max-width:520px){.fln-back .t{display:none}.has-back .flh{padding-left:56px}}
#dashLink{display:none!important}
.fln-modal{position:fixed;inset:0;background:rgba(20,33,61,.55);z-index:80;display:grid;place-items:center;padding:16px}
.fln-box{background:#fff;border-radius:20px;max-width:420px;width:100%;padding:20px;color:#14213D;font-family:Nunito,system-ui,sans-serif}
.fln-box h2{font-family:"Baloo 2",Nunito,sans-serif;margin:0 0 6px;font-size:1.45rem}
.fln-box p{margin:0 0 14px;color:#3D4659}
.fln-actions{display:flex;gap:8px;flex-wrap:wrap}
.fln-mbtn{font:inherit;font-weight:800;border:2px solid #F0E6D2;background:#fff;color:#14213D;border-radius:12px;padding:11px 16px;cursor:pointer;flex:1}
.fln-mbtn.primary{background:#0D7F3F;border-color:#0D7F3F;color:#fff}
.fln-playing{background:#E2F3E8;border-radius:12px;padding:10px 12px;margin:8px 0;font-weight:700}
.fln-install{display:block;width:100%;margin:10px 0;font:inherit;font-weight:800;font-size:1rem;border:0;border-radius:14px;padding:12px;background:#14213D;color:#fff;cursor:pointer}
.fln-install small{display:block;font-weight:600;font-size:.78rem;opacity:.8}
.fln-ioshint{background:#fff;border:2px dashed #F0E6D2;border-radius:12px;padding:10px 12px;margin:10px 0;font-size:.9rem}`;
function getAge(){ try{ const p=JSON.parse(localStorage.getItem("finlit_profile")||"null"); if(p&&THEMES[p.age]) return p.age; const a=localStorage.getItem("finlit_age"); return THEMES[a]?a:"middle"; }catch(e){ return "middle"; } }
function applyTheme(age){
  if(!THEMES[age]) age="middle";
  const root=document.documentElement;
  Object.entries(THEMES[age].vars).forEach(([k,v])=>root.style.setProperty(k,v));
  document.body.classList.remove("age-junior","age-middle","age-senior"); document.body.classList.add("age-"+age);
  // the brand mark: elephant + "Choko" in the chalk lettering
  document.querySelectorAll(".brand").forEach(b=>{ if(b.dataset.logo) return; b.dataset.logo="1"; const host=b.querySelector("a")||b; host.innerHTML=`<img src="brand/logo.svg" alt="Choko" class="fl-wordmark">`; });
  const link=(rel,href,extra)=>{ let l=document.querySelector(`link[rel="${rel}"]`); if(!l){ l=document.createElement("link"); l.rel=rel; document.head.appendChild(l); } l.href=href; if(extra) Object.assign(l,extra); };
  link("icon","brand/icon.svg",{type:"image/svg+xml"});
  link("manifest","manifest.webmanifest");
  link("apple-touch-icon","brand/icon-180.png");
  let tc=document.querySelector('meta[name="theme-color"]'); if(!tc){ tc=document.createElement("meta"); tc.name="theme-color"; document.head.appendChild(tc); }
  tc.content=THEMES[age].vars["--bg"];
  document.querySelectorAll(".fln-ages button").forEach(b=>b.classList.toggle("on",b.dataset.age===age));
  document.dispatchEvent(new CustomEvent("finlit-age",{detail:age}));
}
/* ---------- installable app ("Add to home screen") + offline ---------- */
let installEvt=null;
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); installEvt=e; document.dispatchEvent(new Event("finlit-installable")); });
const standalone=()=>window.matchMedia&&matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
window.FinLitInstall={
  mount(el){
    if(!el || standalone()) return;
    const T=(s)=>window.FLT?FLT(s):s;
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    const draw=()=>{
      if(installEvt) el.innerHTML=`<button class="fln-install">${T("📲 Install Choko")}<small>Works offline · uses very little data</small></button>`;
      else if(ios) el.innerHTML=`<p class="fln-ioshint">📲 <b>Install Choko:</b> tap <b>Share</b> <span aria-hidden="true">⬆️</span> then <b>Add to Home Screen</b>.</p>`;
      else el.innerHTML="";
      const b=el.querySelector(".fln-install");
      if(b) b.onclick=async()=>{ installEvt.prompt(); try{ await installEvt.userChoice; }catch(e){} installEvt=null; draw(); };
    };
    draw(); document.addEventListener("finlit-installable",draw);
  }
};
if("serviceWorker" in navigator && /^https?:/.test(location.protocol) && !/hq\.html$/.test(location.pathname)){
  window.addEventListener("load",()=>{ fetch("/api/health").then(r=>r.json()).then(j=>{ if(j.app==="moneymoves"){ try{ localStorage.setItem("moneymoves_server_origin",location.origin); }catch(e){} navigator.serviceWorker.register("sw.js").catch(()=>{}); } }).catch(()=>{ if(navigator.serviceWorker.controller) return; }); });
}

window.FinLitTheme={ get:getAge, set(age){ try{ localStorage.setItem("finlit_age",age); }catch(e){} applyTheme(age); }, themes:THEMES };
const LINKS=[
  ["index.html","🏠","Home"],
  ["map.html","🗺️","Quest map"],
  ["playground.html","🧪","Playgrounds"],
  ["data-airtime-budget.html","💰","Budget"],
  ["money-year.html","📅","The Year"],
  ["scam-spotter.html","🕵️","Scam Spotter"],
  ["bank-match.html","🏦","Bank Match"],
  ["jse-climb.html","📈","JSE Climb"],
  ["facilitator.html","🧑‍🏫","Facilitator"],
  ["lessons.html","📚","Lesson packs"],
  ["brand.html","🎨","Brand & colours"]
];
const css=`
.top,.brand{padding-right:56px}
.fln-btn{position:fixed;top:12px;right:12px;z-index:60;width:44px;height:44px;border-radius:14px;border:0;background:#1D1B2F;color:#fff;font-size:22px;cursor:pointer;box-shadow:0 6px 18px rgba(29,27,47,.25)}
.fln-shade{position:fixed;inset:0;background:rgba(29,27,47,.45);z-index:61;opacity:0;pointer-events:none;transition:opacity .2s}
.fln-shade.open{opacity:1;pointer-events:auto}
.fln-menu{position:fixed;top:0;right:0;bottom:0;width:min(290px,82vw);background:#FFF6E9;z-index:62;transform:translateX(100%);transition:transform .25s;padding:18px 14px;font-family:Nunito,system-ui,sans-serif;box-shadow:-10px 0 30px rgba(29,27,47,.2);overflow:auto}
.fln-menu.open{transform:none}
.fln-menu h3{font-family:"Baloo 2",Nunito,sans-serif;margin:4px 6px 12px;font-size:1.3rem;color:#1D1B2F}
.fln-menu a{display:flex;gap:10px;align-items:center;padding:12px;border-radius:12px;text-decoration:none;color:#1D1B2F;font-weight:800;margin-bottom:4px}
.fln-menu a:hover{background:#fff}
.fln-menu a.on{background:#fff;box-shadow:inset 4px 0 0 #0E9F8E}
.fln-menu .sep{height:1px;background:#EDE4D3;margin:8px 6px}
@media (prefers-reduced-motion:reduce){.fln-menu,.fln-shade{transition:none}}`;
const T=(s,...v)=>window.FLT?FLT(s,...v):s;
function init(){
  const st=document.createElement("style"); st.textContent=css+THEME_CSS; document.head.appendChild(st);
  const here=(location.pathname.split("/").pop()||"index.html");
  const btn=document.createElement("button"); btn.className="fln-btn"; btn.setAttribute("aria-label","Menu"); btn.setAttribute("aria-expanded","false"); btn.textContent="☰";
  const shade=document.createElement("div"); shade.className="fln-shade";
  const menu=document.createElement("nav"); menu.className="fln-menu"; menu.setAttribute("aria-label","Choko games");
  let prof=null; try{ prof=JSON.parse(localStorage.getItem("finlit_profile")||"null"); }catch(e){}
  menu.innerHTML=`<h3>Choko</h3>${prof?`<div class="fln-lbl">${T("Playing as")}</div><p style="margin:2px 6px 8px;font-weight:800;color:#14213D">${String(prof.name).replace(/[<>&]/g,"")} · ${prof.code}</p><a href="me.html" class="${here==="me.html"?"on":""}"><span>🏆</span>${T("My profile & badges")}</a><div class="sep"></div>`:""}`
    +(window.FLI18N?`<div class="fln-lbl">🌍 ${T("Language")}</div><div style="margin:0 6px 8px">${FLI18N.picker()}</div>`:"")
    +LINKS.map(([h,i,t],k)=>`${k===LINKS.length-2?'<div class="sep"></div>':''}<a href="${h}" class="${h===here?"on":""}"><span>${i}</span>${T(t)}</a>`).join("");
  const toggle=open=>{ menu.classList.toggle("open",open); shade.classList.toggle("open",open); btn.textContent=open?"✕":"☰"; btn.setAttribute("aria-expanded",open); };
  btn.onclick=()=>toggle(!menu.classList.contains("open"));
  shade.onclick=()=>toggle(false);
  document.addEventListener("keydown",e=>{ if(e.key==="Escape") toggle(false); });
  document.body.append(shade, menu, btn);
  if(window.FLI18N) FLI18N.bindPicker(menu);
  if(here!=="index.html" && here!==""){
    const back=document.createElement("button"); back.className="fln-back"; back.setAttribute("aria-label","Back"); back.innerHTML='←<span class="t"> '+T("Back")+'</span>';
    back.onclick=()=>{ if(window.FinLitProfile && window.FinLitProfile.onBack) window.FinLitProfile.onBack(); else location.href="index.html"; };
    document.body.appendChild(back); document.body.classList.add("has-back");
  }
  applyTheme(getAge());
}
if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();
