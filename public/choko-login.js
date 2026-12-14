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
    ov.style.cssText=("position:fixed;inset:0;background:rgba(10,15,30,.6);z-index:200;display:grid;place-items:center;padding:16px;font-family:Nunito,system-ui,sans-serif");
    ov.innerHTML=`<div role="dialog" aria-modal="true" data-is="s8">
      <h2 data-is="s9">🔐 Two-factor code</h2>
      <p data-is="s10">Open your authenticator app and type the 6-digit code for <b>Choko</b>.</p>
      <input id="cl-code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123 456" aria-label="Two-factor authentication code"
        data-is="s11">
      <p id="cl-err" data-is="s12"></p>
      <div data-is="s13">
        <button id="cl-x" data-is="s14">Cancel</button>
        <button id="cl-ok" data-is="s15">Sign in</button></div></div>`;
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
    ov.style.cssText=("position:fixed;inset:0;background:rgba(10,15,30,.6);z-index:200;display:grid;place-items:center;padding:16px;font-family:Nunito,system-ui,sans-serif");
    ov.innerHTML=`<div role="dialog" aria-modal="true" data-is="s16">${html}</div>`;
    document.body.appendChild(ov); return ov; };
  return new Promise(async res=>{
    let key; try{ key=await post("/api/2fa/setup",{}); }catch(e){ const o=box(`<p>${e.message}</p><button id="x" data-is="s17">OK</button>`); o.querySelector("#x").onclick=()=>{ o.remove(); res(false); }; return; }
    let qr=""; try{ qr=window.ChokoQR?window.ChokoQR.toSVG(key.uri,{moduleSize:6}):""; }catch(e){}
    const o=box(`<h2 data-is="s18">🔐 Turn on two-factor</h2>
      <ol data-is="s19"><li>Install Google Authenticator or Microsoft Authenticator.</li><li>Tap <b>+</b> → <b>Scan a QR code</b> and scan this:</li></ol>
      ${qr?`<div data-is="s20">${qr}</div>`:""}
      <p data-is="s21">Can't scan? Tap <b>Enter a setup key</b> instead, name it <b>Choko</b>, time based, and type this key:</p>
      <div data-is="s22">${key.secret}</div>
      <p data-is="s23">3. Type the 6-digit code the app shows:</p>
      <input id="c" inputmode="numeric" maxlength="7" placeholder="123 456" aria-label="Two-factor authentication code" data-is="s24">
      <p id="e" data-is="s25"></p>
      <div data-is="s26"><button id="x" data-is="s17">Cancel</button><button id="ok" data-is="s27">Turn on</button></div>`);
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
