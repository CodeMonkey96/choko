/* Choko fun quiz: one look for the warm-up and final quiz in Budget, The Year and Scam Spotter.
   It styles itself for the player's age group (Grade 4–7, 8–9 or 10–12).
   The game keeps its own logic: answer buttons carry data-q, the next button is #qnext.
   Warm-up answers are not revealed (so we can measure learning); the final quiz reveals each answer. */
(function(){
const css=`
.flq{position:relative;overflow:hidden}
.flq-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}
.flq-badge{font-weight:800;font-size:.78rem;padding:4px 10px;border-radius:99px;background:#14213D;color:#fff;letter-spacing:.03em}
.flq-xp{font-weight:800;font-size:.85rem;color:#14213D;background:#FFC233;padding:4px 10px;border-radius:99px}
.flq-path{display:flex;gap:6px;margin:0 0 14px}
.flq-path i{flex:1;height:10px;border-radius:99px;background:#F0E6D2;transition:background .3s}
.flq-path i.done{background:#12A150}.flq-path i.now{background:#FFC233;animation:flqPulse 1s infinite alternate}
.flq-guide{display:flex;gap:10px;align-items:flex-start;margin-bottom:12px}
.flq-guide .av{font-size:2.2rem;line-height:1;animation:flqBob 2s ease-in-out infinite}
.flq-bubble{background:#FFF8EC;border:2px solid #F0E6D2;border-radius:16px;padding:8px 12px;font-weight:700;position:relative}
.flq h2{font-size:1.35rem;margin:4px 0 14px}
.flq-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(max-width:420px){.flq-grid{grid-template-columns:1fr}}
.flq-opt{font:inherit;font-weight:800;text-align:left;border:0;border-radius:16px;padding:14px;min-height:64px;cursor:pointer;color:#fff;display:flex;gap:10px;align-items:center;box-shadow:0 4px 0 rgba(0,0,0,.18);transition:transform .08s}
.flq-opt:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.18)}
.flq-opt .sh{flex:none;width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.25);display:grid;place-items:center;font-size:1.05rem}
.flq-opt:disabled{cursor:default}
.flq-opt.dim{opacity:.35}
.flq-opt.pick{outline:4px solid #14213D;outline-offset:2px}
.flq-opt.right{outline:4px solid #12A150;outline-offset:2px;opacity:1}
.flq-opt.wrong{outline:4px solid #E5484D;outline-offset:2px;opacity:1}
.flq-react{margin:14px 0 4px;padding:12px 14px;border-radius:14px;font-weight:800;animation:flqPop .35s ease}
.flq-react.ok{background:#E3F6EC;color:#0D6B37}.flq-react.no{background:#FFF1EE;color:#B4301F}.flq-react.lock{background:#EEF2FB;color:#14213D}
.flq-next{font:inherit;font-weight:800;font-size:1.05rem;width:100%;margin-top:10px;border:0;border-radius:14px;padding:14px;background:#0D7F3F;color:#fff;cursor:pointer}
.flq-foot{color:#5A6378;font-size:.85rem;margin-top:10px}
.flq-burst{position:absolute;inset:0;pointer-events:none}
.flq-burst span{position:absolute;bottom:-10px;font-size:1.6rem;animation:flqUp 1.4s ease-out forwards}
@keyframes flqUp{to{transform:translateY(-420px) rotate(220deg);opacity:0}}
@keyframes flqPop{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}
@keyframes flqBob{50%{transform:translateY(-4px) rotate(-4deg)}}
@keyframes flqPulse{to{opacity:.55}}
.age-junior .flq h2{font-size:1.45rem}
.age-junior .flq-opt{border-radius:22px;font-size:1.05rem}
.age-middle .flq-opt{border-radius:8px;text-transform:none}
.age-middle .flq-badge{background:#0D7F3F;font-style:italic;text-transform:uppercase}
.age-senior .flq-opt{border-radius:12px;box-shadow:none;border:2px solid transparent}
.age-senior .flq-guide .av{animation:none}
@media (prefers-reduced-motion:reduce){.flq-burst,.flq-guide .av,.flq-path i.now{animation:none!important}.flq-burst{display:none}}`;
(window.ChokoCSS?ChokoCSS.add:(i,c)=>{const s=document.createElement("style");s.textContent=c;document.head.appendChild(s);})("flq-css",css);

const COLORS={junior:["#1A7FC4","#2BA84A","#FF7A1A","#7A4DD8"], middle:["#0D7F3F","#14213D","#1A7FC4","#B4581A"], senior:["#14213D","#0D7F3F","#2F4B7C","#8A6A10"]};
const SHAPES={junior:["▲","◆","●","■"], middle:["A","B","C","D"], senior:["1","2","3","4"]};
const GUIDE={
  junior:{av:"🪙", name:"Coinzi", pre:["Coinzi wants to know what you think!","Ooh, a tricky one! What do you reckon?","Go with your gut!","You're doing great. Next one!","Last one! Make it count!"],
          post:["Round two! Show Coinzi what you learnt!","You've got this!","Think back to the game…","Almost there!","Final question, superstar!"]},
  middle:{av:"⚡", name:"Quick-fire", pre:["Warm-up round. No pressure, just vibes.","Trust your instincts.","Halfway. Keep it moving.","Nearly done!","Last one. Lock it in."],
          post:["Final round. Prove the level-up.","Combo time: keep the streak alive.","You saw this in the game…","Two to go.","Boss question!"]},
  senior:{av:"📈", name:"Money IQ", pre:["Quick check before you start.","Answer like it's your own money.","Think about real life.","Nearly there.","Final question."],
          post:["Let's see how much you picked up.","Apply what you just did in the game.","Think it through.","One more after this.","Last one: finish strong."]}
};
const LOCKED=["Locked in! 🔒 We'll reveal the answers at the end 👀","Locked in! ✨ Big brain energy.","Answer saved! 🔒 No peeking.","Locked in! 🎯 On to the next one.","Done! 🔒 Now let's play!"];
const RIGHT=["Yes! 🎉 That's right!","Spot on! 💪","Correct! 🔥 You're on a roll!","Nailed it! ⭐","Money brain unlocked! 🧠"];
const WRONG=["Not quite, but now you know! 💡","Close one! The green answer is right. 👆","Oops! Remember this one for real life. 💡","Good try! Check the green answer. 👆"];
const pick=(a,i)=>a[i%a.length];
const T=(s,...v)=>window.FLT?FLT(s,...v):s;
const age=()=>{ try{ return (window.FinLitTheme&&FinLitTheme.get())||"middle"; }catch(e){ return "middle"; } };

window.FLQuiz={
  /* which: 'pre' | 'post', quiz: [{q,o,a}], qi: question index, answers: the game's answer array for this quiz */
  html({which, quiz, qi, answers}){
    const A=age(), q=quiz[qi], ans=answers[qi], done=ans!==undefined, post=which==="post", total=quiz.length;
    const g=GUIDE[A], cols=COLORS[A], sh=SHAPES[A];
    const correctSoFar=post?answers.reduce((n,v,i)=>n+(v!==undefined&&v===quiz[i].a?1:0),0):0;
    let streak=0; if(post){ for(let i=qi;i>=0;i--){ if(answers[i]!==undefined&&answers[i]===quiz[i].a) streak++; else if(answers[i]!==undefined) break; } }
    const xp=post?correctSoFar*20:answers.filter(v=>v!==undefined).length*10;
    const title=T(post?(A==="junior"?"Final quiz":A==="middle"?"Final round":"Final check"):(A==="junior"?"Warm-up game":A==="middle"?"Warm-up round":"Warm-up check"));
    const right=done&&post&&ans===q.a;
    const react=!done?"":post?(right?`<div class="flq-react ok">${pick(RIGHT,qi)}${streak>=2?` 🔥 ${streak} in a row!`:""}</div>`:`<div class="flq-react no">${pick(WRONG,qi)}</div>`)
      :`<div class="flq-react lock">${pick(LOCKED,qi)}</div>`;
    const burst=right?`<div class="flq-burst">${Array.from({length:14},(_,k)=>`<span data-sv="left:${(k*7+5)%96}%;animation-delay:${(k%5)*0.06}s">${["🎉","⭐","💰","✨","🪙"][k%5]}</span>`).join("")}</div>`:"";
    return `<section class="card flq fade">${burst}
      <div class="flq-top"><span class="flq-badge">${title} · ${qi+1}/${total}</span><span class="flq-xp">${post?"⭐":"⚡"} ${xp} XP</span></div>
      <div class="flq-path">${quiz.map((_,i)=>`<i class="${i<qi||(i===qi&&done)?"done":i===qi?"now":""}"></i>`).join("")}</div>
      <div class="flq-guide"><span class="av" aria-hidden="true">${g.av}</span><div class="flq-bubble">${pick(post?g.post:g.pre,qi)}</div></div>
      <h2>${q.q}</h2>
      <div class="flq-grid">${q.o.map((o,i)=>{
        let c="flq-opt";
        if(done){ if(post){ if(i===q.a) c+=" right"; else if(i===ans) c+=" wrong"; else c+=" dim"; } else { c+= i===ans?" pick":" dim"; } }
        return `<button class="${c}" data-q="${i}" ${done?"disabled":""} data-sv="background:${cols[i%4]}"><span class="sh">${sh[i%4]}</span><span>${o}</span></button>`; }).join("")}</div>
      ${react}
      ${done?`<button class="flq-next" id="qnext">${T(qi<total-1?"Next question →":post?"See my results 🏆":"Start the game 🚀")}</button>`
            :`<p class="flq-foot">${T(post?"Tap your answer. We'll show you straight away.":"Just guess! Warm-up answers don't count against you.")}</p>`}
    </section>`;
  }
};
})();
