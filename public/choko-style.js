/* Choko · choko-style.js · loaded first on every page.
   The Content-Security-Policy has no 'unsafe-inline' for styles, so the browser ignores style="" attributes
   and <style> tags. This file puts those styles back in a way the policy allows (CSSOM):
   - data-is="sN"  -> a fixed style from the list below (only these exact styles can ever be applied)
   - data-sv="..." -> a computed style (bar widths, colours); only the properties in SV_PROPS are applied,
                      and only plain values (numbers, %, colours, var(--x)); url(), escapes etc. are refused
   - ChokoCSS.add(id, css) -> adds a stylesheet from a script (replaces document.createElement("style"))
   New code: put styles in a .css file or a class. Do not add style="" or <style> back. */
(function(){
"use strict";
const IS={
  s1:"background:#14213D;color:#fff",
  s2:"background:#12A150;color:#fff",
  s3:"background:#FFC233;color:#14213D",
  s4:"background:#1A7FC4;color:#fff",
  s5:"background:#FFF8EC;color:#14213D",
  s6:"margin-top:12px",
  s7:"width:100%;max-width:520px;margin-top:12px;border-radius:12px",
  s8:"background:#fff;color:#14213D;border-radius:18px;max-width:360px;width:100%;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.3)",
  s9:"margin:0 0 6px;font-size:1.2rem",
  s10:"margin:0 0 12px;color:#5A6378",
  s11:"width:100%;box-sizing:border-box;font:inherit;font-size:1.6rem;letter-spacing:.2em;text-align:center;padding:10px;border:2px solid #E4DCCB;border-radius:12px",
  s12:"color:#C62828;min-height:1.2em;margin:8px 0 0;font-size:.9rem",
  s13:"display:flex;gap:8px;justify-content:flex-end;margin-top:10px",
  s14:"font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#F3EEE3;cursor:pointer",
  s15:"font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#12A150;color:#fff;cursor:pointer",
  s16:"background:#fff;color:#14213D;border-radius:18px;max-width:420px;width:100%;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.3)",
  s17:"font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#F3EEE3",
  s18:"margin:0 0 6px",
  s19:"padding-left:18px;line-height:1.6;color:#5A6378",
  s20:"display:flex;justify-content:center;padding:6px 0",
  s21:"color:#5A6378;font-size:.9rem",
  s22:"font-family:ui-monospace,monospace;background:#F3EEE3;border-radius:10px;padding:10px;word-break:break-all;user-select:all",
  s23:"color:#5A6378",
  s24:"width:100%;box-sizing:border-box;font:inherit;font-size:1.4rem;text-align:center;letter-spacing:.2em;padding:8px;border:2px solid #E4DCCB;border-radius:12px",
  s25:"color:#C62828;min-height:1.2em;font-size:.9rem",
  s26:"display:flex;gap:8px;justify-content:flex-end",
  s27:"font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#12A150;color:#fff",
  s28:"text-align:center;margin-top:24px",
  s29:"flex:.7",
  s30:"color:#6B6880",
  s31:"font-weight:600",
  s32:"text-decoration:none",
  s33:"margin-top:4px",
  s34:"text-align:left",
  s35:"margin-top:10px",
  s36:"margin:2px 6px 8px;font-weight:800;color:#14213D",
  s37:"margin:0 6px 8px",
  s38:"text-decoration:none;display:inline-block",
  s39:"align-items:center",
  s40:"flex:1",
  s41:"margin-top:8px",
  s42:"width:auto;font-size:4mm",
  s43:"align-items:center;gap:14px",
  s44:"margin-top:6px",
  s45:"font-size:1.2rem",
  s46:"margin-bottom:14px",
  s47:"--c:var(--ink)",
  s48:"margin:12px 0 14px",
  s49:"cursor:default",
  s50:"background:#C9D3E6",
  s51:"background:#12A150",
  s52:"background:#14213D",
  s53:"background:#E5484D",
  s54:"background:#FFC233",
  s55:"font-size:.85rem",
  s56:"padding:4px 8px",
  s57:"text-decoration:none;padding:6px 10px",
  s58:"margin-left:auto",
  s59:"text-align:center",
  s60:"letter-spacing:.08em",
  s61:"max-width:520px",
  s62:"margin-top:0",
  s63:"line-height:1.6",
  s64:"width:100%",
  s65:"display:flex;justify-content:center;padding:6px 0;background:#fff;border-radius:10px",
  s66:"font-family:ui-monospace,monospace;font-size:1.15rem;background:#0B1222;border:1px solid var(--line);border-radius:10px;padding:12px;letter-spacing:.06em;word-break:break-all;user-select:all",
  s67:"font-size:.8rem",
  s68:"font-size:1.4rem;letter-spacing:.2em;text-align:center",
  s69:"width:100%;margin-top:6px",
  s70:"max-height:380px",
  s71:"white-space:normal",
  s72:"font-size:.8rem;color:var(--muted)",
  s73:"height:18px",
  s74:"justify-content:space-between",
  s75:"border-color:var(--red);color:var(--red)",
  s76:"background:#713F12",
  s77:"margin-top:14px",
  s78:"flex:1;min-width:120px;font:inherit;padding:9px 11px;border-radius:10px;border:1px solid var(--line);background:#0B1222;color:var(--ink)",
  s79:"flex:1;min-width:120px",
  s80:"max-height:340px",
  s81:"white-space:normal;min-width:260px",
  s82:"max-height:300px",
  s83:"white-space:normal;min-width:240px",
  s84:"max-height:360px",
  s85:"margin-right:4px",
  s86:"margin:10px 0 0",
  s87:"text-align:center;margin-top:10px",
  s88:"font-size:.85rem;text-align:center",
  s89:"text-align:center;margin-top:6px",
  s90:"margin-left:4px",
  s91:"--c:#FFC233",
  s92:"--c:#12A150",
  s93:"text-align:center;font-size:.8rem;margin-top:18px",
  s94:"width:100%;max-width:420px;height:auto",
  s95:"display:flex;justify-content:space-between;align-items:flex-start;gap:8px",
  s96:"margin:6px 0 0",
  s97:"font-size:.78rem",
  s98:"font-size:1.4rem",
  s99:"margin-top:18px",
  s100:"margin:0",
  s101:"margin:2px 0",
  s102:"display:block",
  s103:"color:var(--coral)",
  s104:"color:var(--bad);font-weight:800",
  s105:"font-weight:800",
  s106:"margin:4px 0 10px",
  s107:"margin:4px 0 12px;text-transform:uppercase",
  s108:"margin:12px 0;align-items:center",
  s109:"flex:none",
  s110:"color:var(--good);font-weight:800;margin-top:4px",
  s111:"text-transform:uppercase",
  s112:"align-items:center;justify-content:space-between;margin:6px 0",
  s113:"color:var(--violet)",
  s114:"align-items:center;gap:14px;flex-wrap:nowrap",
  s115:"margin:-4px 0 8px",
  s116:"font-weight:800;color:var(--coral)",
  s117:"font-size:2rem",
  s118:"margin-top:12px;align-items:center",
  s119:"background:var(--teal)",
  s120:"background:var(--sun)",
  s121:"font-size:.75rem",
  s122:"display:flex;gap:14px;flex-wrap:wrap;font-size:.8rem",
  s123:"display:flex;gap:10px;align-items:center;margin-top:6px",
  s124:"font-size:2.2rem",
  s125:"font-size:1.8rem;margin:0",
  s126:"display:flex;gap:6px;flex-wrap:wrap;margin-top:8px",
  s127:"color:#C2410C;font-weight:800",
  s128:"font-weight:600;color:#5A6378;font-size:12px",
  s129:"margin:3mm 0 0",
  s130:"margin:0 0 8px",
  s131:"background:#D5F2E1;box-shadow:0 0 0 2px var(--good)",
  s132:"background:#FFF1C9;box-shadow:0 0 0 2px var(--sun)",
  s133:"background:#FDECEC",
  s134:"text-align:center;font-size:.8rem;margin-top:16px"
};
const SV_PROPS=new Set(["width","height","left","background","color","flex","animation-delay","--c","--p"]);
const SAFE_VALUE=/^[-#%.,()\w\s]*$/;

function decls(text){ // "a:b;c:d" -> [["a","b"],["c","d"]]
  return String(text).split(";").map(d=>{ const i=d.indexOf(":"); return i<1?null:[d.slice(0,i).trim().toLowerCase(), d.slice(i+1).trim()]; }).filter(Boolean);
}
function put(el,prop,val,force){
  if(!val) return;
  const imp=/!important$/i.test(val); if(imp) val=val.replace(/\s*!important$/i,"");
  if(!force && el.style.getPropertyValue(prop)) return; // script already set it after render: keep the script's value
  el.style.setProperty(prop,val,imp?"important":"");
}
function apply(el,force){
  const k=el.getAttribute("data-is");
  if(k && IS[k]) decls(IS[k]).forEach(([p,v])=>put(el,p,v,force));
  const sv=el.getAttribute("data-sv");
  if(sv) decls(sv).forEach(([p,v])=>{ if(SV_PROPS.has(p) && SAFE_VALUE.test(v) && !/url\s*\(|expression/i.test(v)) put(el,p,v,force); });
}
function scan(root){
  if(!root || root.nodeType!==1) return;
  if(root.hasAttribute("data-is")||root.hasAttribute("data-sv")) apply(root,false);
  root.querySelectorAll("[data-is],[data-sv]").forEach(el=>apply(el,false));
}
new MutationObserver(ms=>{
  for(const m of ms){
    if(m.type==="attributes") apply(m.target,true);
    else m.addedNodes.forEach(scan);
  }
}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["data-is","data-sv"]});
if(document.readyState!=="loading") scan(document.documentElement);

/* Stylesheets built by scripts */
const added={};
function add(id,css){
  if(id){ if(added[id]) return; added[id]=1; }
  try{ if("adoptedStyleSheets" in document && window.CSSStyleSheet && CSSStyleSheet.prototype.replaceSync){
    const sh=new CSSStyleSheet(); sh.replaceSync(css); document.adoptedStyleSheets=[...document.adoptedStyleSheets,sh]; return; } }catch(e){}
  try{ // older browsers (e.g. iOS < 16.4): a same-origin blob: stylesheet, allowed by style-src blob:
    const l=document.createElement("link"); l.rel="stylesheet"; l.href=URL.createObjectURL(new Blob([css],{type:"text/css"})); (document.head||document.documentElement).appendChild(l); return; }catch(e){}
  const s=document.createElement("style"); s.textContent=css; (document.head||document.documentElement).appendChild(s);
}
window.ChokoCSS={add, apply:scan};
})();
