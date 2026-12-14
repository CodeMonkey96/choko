/* Choko staff sign-in, shared by the facilitator page, the pilot report and HQ.
   ChokoLogin(username, password) resolves when signed in. If the account has two-factor turned on,
   it asks for the 6-digit code from the authenticator app first. Rejects with an Error whose
   .message is safe to show and .status is the HTTP status. */
(function(){
async function post(path, body){
  const r=await fetch(path,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  let j=null; try{ j=await r.json(); }catch(e){}
  if(!r.ok){ const e=new Error((j&&j.error)||r.statusText); e.status=r.status; throw e; }
  return j||{};
}
function codeDialog(submit){
  return new Promise((res,rej)=>{
    const ov=document.createElement("div");
    ov.setAttribute("style","position:fixed;inset:0;background:rgba(10,15,30,.6);z-index:200;display:grid;place-items:center;padding:16px;font-family:Nunito,system-ui,sans-serif");
    ov.innerHTML=`<div role="dialog" aria-modal="true" style="background:#fff;color:#14213D;border-radius:18px;max-width:360px;width:100%;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.3)">
      <h2 style="margin:0 0 6px;font-size:1.2rem">🔐 Two-factor code</h2>
      <p style="margin:0 0 12px;color:#5A6378">Open your authenticator app and type the 6-digit code for <b>Choko</b>.</p>
      <input id="cl-code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123 456" aria-label="Two-factor authentication code"
        style="width:100%;box-sizing:border-box;font:inherit;font-size:1.6rem;letter-spacing:.2em;text-align:center;padding:10px;border:2px solid #E4DCCB;border-radius:12px">
      <p id="cl-err" style="color:#C62828;min-height:1.2em;margin:8px 0 0;font-size:.9rem"></p>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">
        <button id="cl-x" style="font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#F3EEE3;cursor:pointer">Cancel</button>
        <button id="cl-ok" style="font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#12A150;color:#fff;cursor:pointer">Sign in</button></div></div>`;
    document.body.appendChild(ov);
    const inp=ov.querySelector("#cl-code"), errEl=ov.querySelector("#cl-err"); inp.focus();
    let busy=false;
    const ok=async()=>{ if(busy) return; busy=true; errEl.textContent="";
      try{ const r=await submit(inp.value); ov.remove(); res(r); }
      catch(e){ if(e.fatal){ ov.remove(); rej(e); } else { errEl.textContent=e.message; inp.select(); } }
      busy=false; };
    ov.querySelector("#cl-ok").onclick=ok; inp.onkeydown=e=>{ if(e.key==="Enter") ok(); };
    ov.querySelector("#cl-x").onclick=()=>{ ov.remove(); const e=new Error("Sign-in cancelled."); e.status=0; rej(e); };
  });
}
/* Turn on two-factor for the signed-in account (facilitators can do this themselves). */
window.ChokoSetup2FA=function(){
  const box=(html)=>{ const ov=document.createElement("div");
    ov.setAttribute("style","position:fixed;inset:0;background:rgba(10,15,30,.6);z-index:200;display:grid;place-items:center;padding:16px;font-family:Nunito,system-ui,sans-serif");
    ov.innerHTML=`<div role="dialog" aria-modal="true" style="background:#fff;color:#14213D;border-radius:18px;max-width:420px;width:100%;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.3)">${html}</div>`;
    document.body.appendChild(ov); return ov; };
  return new Promise(async res=>{
    let key; try{ key=await post("/api/2fa/setup",{}); }catch(e){ const o=box(`<p>${e.message}</p><button id="x" style="font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#F3EEE3">OK</button>`); o.querySelector("#x").onclick=()=>{ o.remove(); res(false); }; return; }
    let qr=""; try{ qr=window.ChokoQR?window.ChokoQR.toSVG(key.uri,{moduleSize:6}):""; }catch(e){}
    const o=box(`<h2 style="margin:0 0 6px">🔐 Turn on two-factor</h2>
      <ol style="padding-left:18px;line-height:1.6;color:#5A6378"><li>Install Google Authenticator or Microsoft Authenticator.</li><li>Tap <b>+</b> → <b>Scan a QR code</b> and scan this:</li></ol>
      ${qr?`<div style="display:flex;justify-content:center;padding:6px 0">${qr}</div>`:""}
      <p style="color:#5A6378;font-size:.9rem">Can't scan? Tap <b>Enter a setup key</b> instead, name it <b>Choko</b>, time based, and type this key:</p>
      <div style="font-family:ui-monospace,monospace;background:#F3EEE3;border-radius:10px;padding:10px;word-break:break-all;user-select:all">${key.secret}</div>
      <p style="color:#5A6378">3. Type the 6-digit code the app shows:</p>
      <input id="c" inputmode="numeric" maxlength="7" placeholder="123 456" aria-label="Two-factor authentication code" style="width:100%;box-sizing:border-box;font:inherit;font-size:1.4rem;text-align:center;letter-spacing:.2em;padding:8px;border:2px solid #E4DCCB;border-radius:12px">
      <p id="e" style="color:#C62828;min-height:1.2em;font-size:.9rem"></p>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button id="x" style="font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#F3EEE3">Cancel</button><button id="ok" style="font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;background:#12A150;color:#fff">Turn on</button></div>`);
    o.querySelector("#x").onclick=()=>{ o.remove(); res(false); };
    o.querySelector("#ok").onclick=async()=>{ try{ await post("/api/2fa/enable",{code:o.querySelector("#c").value}); o.remove(); res(true); }catch(e){ o.querySelector("#e").textContent=e.message; } };
  });
};
window.ChokoLogin=async function(username,password){
  const r=await post("/api/login",{username,password});
  if(!r.need_2fa) return r;
  return codeDialog(async code=>{
    try{ return await post("/api/login/2fa",{ticket:r.ticket,code}); }
    catch(e){ if(e.status===401&&/expired/.test(e.message)) e.fatal=true; throw e; }
  });
};
})();
